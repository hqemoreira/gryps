/**
 * Server-only Research Library resolution.
 * Keep Mistral / Neon / scoring out of client bundles — import this only from
 * Server Components and Route Handlers.
 */
import { EXAMPLE_SIGNATURES } from "@/lib/example-signatures";
import { SEED_SITES } from "@/lib/seed-sites";
import { scoreSiteSync } from "@/lib/scoring";
import { getSiteBySlug } from "@/lib/signatures-db";
import { MODEL_VERSION } from "@/lib/signature-meta";
import { attachDerivedAssessment } from "@/lib/attach-derived";
import { parseProviders } from "@/lib/deterministic-score";
import type { AdvisoryResult, AssessmentInputs } from "@/lib/resilience-colors";
import { getResearchEntry, type ResolvedResearchAssessment } from "@/lib/research-library";

export type { ResolvedResearchAssessment };

/** Attach evidence and posture when older stored/example results lack them. */
export function withEvidence(result: AdvisoryResult, input: AssessmentInputs): AdvisoryResult {
  return attachDerivedAssessment(result, input);
}

function providerIds(input: {
  sector: string;
  autonomy_level: string;
  operation_criticality: string;
  current_setup?: string;
  lat?: number;
  providers?: string[];
}): string[] {
  return parseProviders({
    sector: input.sector,
    autonomy: input.autonomy_level,
    criticality: input.operation_criticality,
    providers: input.providers,
    current_setup: input.current_setup,
    lat: input.lat,
  }).map((p) => p.id);
}

export async function resolveResearchAssessment(
  slug: string
): Promise<ResolvedResearchAssessment | null> {
  const entry = getResearchEntry(slug);
  if (!entry) return null;

  if (entry.source === "example") {
    const ex = EXAMPLE_SIGNATURES.find((e) => e.id === entry.sourceId);
    if (!ex) return null;
    const input = {
      ...ex.input,
      providers: providerIds({
        sector: ex.input.sector,
        autonomy_level: ex.input.autonomy_level,
        operation_criticality: ex.input.operation_criticality,
        current_setup: ex.input.current_setup,
        lat: ex.input.lat,
      }),
    };
    const scored = scoreSiteSync({
      site_coordinates: { lat: ex.input.lat, lng: ex.input.lng },
      sector: ex.input.sector,
      autonomy_level: ex.input.autonomy_level,
      operation_criticality: ex.input.operation_criticality,
      current_setup: ex.input.current_setup,
      providers: input.providers,
    });
    const result = withEvidence(scored, input);
    return {
      entry,
      input,
      result,
      modelVersion: result.modelVersion ?? MODEL_VERSION,
      fromDatabase: false,
    };
  }

  try {
    const row = await getSiteBySlug(entry.sourceId);
    if (row) {
      const input: AssessmentInputs = {
        lat: row.lat,
        lng: row.lng,
        sector: row.sector,
        autonomy_level: row.autonomy_level,
        operation_criticality: row.operation_criticality,
        current_setup: row.current_setup ?? undefined,
        providers: providerIds({
          sector: row.sector,
          autonomy_level: row.autonomy_level,
          operation_criticality: row.operation_criticality,
          current_setup: row.current_setup ?? undefined,
          lat: row.lat,
        }),
      };
      const scored = scoreSiteSync({
        site_coordinates: { lat: row.lat, lng: row.lng },
        sector: row.sector,
        autonomy_level: row.autonomy_level,
        operation_criticality: row.operation_criticality,
        current_setup: row.current_setup ?? undefined,
        providers: input.providers,
      });
      const result = withEvidence(scored, input);
      return {
        entry,
        input,
        result,
        modelVersion: result.modelVersion ?? MODEL_VERSION,
        fromDatabase: true,
      };
    }
  } catch {
    // fall through to deterministic seed score
  }

  const seed = SEED_SITES.find((s) => s.slug === entry.sourceId);
  if (!seed) return null;
  const input: AssessmentInputs = {
    lat: seed.lat,
    lng: seed.lng,
    sector: seed.sector,
    autonomy_level: seed.autonomy_level,
    operation_criticality: seed.operation_criticality,
    current_setup: seed.current_setup,
    providers: providerIds({
      sector: seed.sector,
      autonomy_level: seed.autonomy_level,
      operation_criticality: seed.operation_criticality,
      current_setup: seed.current_setup,
      lat: seed.lat,
    }),
  };
  const result = withEvidence(
    scoreSiteSync({
      site_coordinates: { lat: seed.lat, lng: seed.lng },
      sector: seed.sector,
      autonomy_level: seed.autonomy_level,
      operation_criticality: seed.operation_criticality,
      current_setup: seed.current_setup,
    }),
    input
  );
  return {
    entry,
    input,
    result,
    modelVersion: result.modelVersion ?? MODEL_VERSION,
    fromDatabase: false,
  };
}
