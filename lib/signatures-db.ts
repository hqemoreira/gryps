import { neon } from "@neondatabase/serverless";
import type { AdvisoryResult } from "@/components/ResilienceOutput";
import { SEED_SITES } from "@/lib/seed-sites";
import { SITE_GEOGRAPHY } from "@/lib/site-geography";
import { scoreSiteSync } from "@/lib/scoring";

export type SignatureSiteRow = {
  id: number;
  slug: string;
  name: string;
  lat: number;
  lng: number;
  sector: string;
  autonomy_level: string;
  operation_criticality: string;
  current_setup: string | null;
  output: AdvisoryResult;
  last_scored_at: string;
  // Real-data enrichment layer — see lib/real-data.ts. Nullable: not every
  // site has Finnish (Bittimittari) coverage, and rows created before the
  // enrichment ran will have these as null.
  municipality: string | null;
  country: string | null;
  bittimittari_period: string | null;
  bittimittari_sample_count: number | null;
  bittimittari_median_download_mbps: number | null;
  bittimittari_median_latency_ms: number | null;
  real_world_gap_score: number | null;
  elevation_center_m: number | null;
  elevation_variance_m: number | null;
  terrain_penalty_score: number | null;
  real_data_score: number | null;
};

/** Skip Neon during CI / local builds that only have placeholder connection strings. */
function neonUrlOrNull(): string | null {
  const url = process.env.NEON_DATABASE_URL?.trim();
  if (!url) return null;
  if (/ci:ci@|127\.0\.0\.1|localhost|USER:PASSWORD@HOST/i.test(url)) return null;
  return url;
}

function seedAsRow(seed: (typeof SEED_SITES)[number], id: number): SignatureSiteRow {
  const geo = SITE_GEOGRAPHY[seed.slug];
  return {
    id,
    slug: seed.slug,
    name: seed.name,
    lat: seed.lat,
    lng: seed.lng,
    sector: seed.sector,
    autonomy_level: seed.autonomy_level,
    operation_criticality: seed.operation_criticality,
    current_setup: seed.current_setup,
    output: scoreSiteSync({
      site_coordinates: { lat: seed.lat, lng: seed.lng },
      sector: seed.sector,
      autonomy_level: seed.autonomy_level,
      operation_criticality: seed.operation_criticality,
      current_setup: seed.current_setup,
    }),
    last_scored_at: new Date().toISOString(),
    municipality: geo?.municipality ?? null,
    country: geo?.country ?? null,
    bittimittari_period: null,
    bittimittari_sample_count: null,
    bittimittari_median_download_mbps: null,
    bittimittari_median_latency_ms: null,
    real_world_gap_score: null,
    elevation_center_m: null,
    elevation_variance_m: null,
    terrain_penalty_score: null,
    real_data_score: null,
  };
}

/** Neon rows plus any seed sites that were never inserted. */
function withMissingSeeds(rows: SignatureSiteRow[]): SignatureSiteRow[] {
  if (rows.length === 0) return rows;
  const have = new Set(rows.map((row) => row.slug));
  let nextId = rows.reduce((max, row) => Math.max(max, row.id), 0);
  const extra: SignatureSiteRow[] = [];
  for (const seed of SEED_SITES) {
    if (have.has(seed.slug)) continue;
    nextId += 1;
    extra.push(seedAsRow(seed, nextId));
  }
  return extra.length ? [...rows, ...extra] : rows;
}

export async function getAllSites(): Promise<SignatureSiteRow[]> {
  const url = neonUrlOrNull();
  if (!url) return [];
  const sql = neon(url);
  const rows = await sql`SELECT * FROM signature_sites ORDER BY id ASC`;
  return withMissingSeeds(rows as SignatureSiteRow[]);
}

export async function getSiteBySlug(slug: string): Promise<SignatureSiteRow | null> {
  const url = neonUrlOrNull();
  if (!url) return null;
  const sql = neon(url);
  const rows = await sql`SELECT * FROM signature_sites WHERE slug = ${slug} LIMIT 1`;
  const row = (rows[0] as SignatureSiteRow) ?? null;
  if (row) return row;
  const seed = SEED_SITES.find((s) => s.slug === slug);
  if (!seed) return null;
  return seedAsRow(seed, 0);
}
