/**
 * Homepage Research Library examples — scores come from Model v0.4, never hand-tuned grades.
 * Client-safe: seed/example inputs only, no Neon.
 */
import { parseProviders, scoreDeterministic } from "@/lib/deterministic-score";
import { EXAMPLE_SIGNATURES } from "@/lib/example-signatures";
import { SEED_SITES } from "@/lib/seed-sites";

export type HomeExampleCard = {
  href: string;
  placeEn: string;
  placeFi: string;
  lat: string;
  score: number;
  grade: string;
  noteEn: string;
  noteFi: string;
};

function liveScore(input: {
  lat?: number;
  lng?: number;
  sector: string;
  autonomy_level: string;
  operation_criticality: string;
  current_setup?: string;
  providers?: string[];
}): { score: number; grade: string } {
  if (input.lat == null || input.lng == null) {
    throw new Error("Homepage example is missing coordinates");
  }
  const providers = parseProviders({
    sector: input.sector,
    autonomy: input.autonomy_level,
    criticality: input.operation_criticality,
    current_setup: input.current_setup,
    lat: input.lat,
    providers: input.providers,
  }).map((p) => p.id);
  const det = scoreDeterministic({
    lat: input.lat,
    lng: input.lng,
    sector: input.sector,
    autonomy: input.autonomy_level,
    criticality: input.operation_criticality,
    providers,
    current_setup: input.current_setup,
  });
  return {
    score: det.resilience_signature.score,
    grade: det.resilience_signature.grade,
  };
}

function seedBySlug(slug: string) {
  const seed = SEED_SITES.find((s) => s.slug === slug);
  if (!seed) throw new Error(`Homepage example seed missing: ${slug}`);
  return seed;
}

function exampleById(id: string) {
  const ex = EXAMPLE_SIGNATURES.find((e) => e.id === id);
  if (!ex) throw new Error(`Homepage example signature missing: ${id}`);
  return ex;
}

const inari = liveScore(seedBySlug("site-04-inari-forestry-block"));
const hammerfest = liveScore(seedBySlug("site-12-hammerfest-lng-terminal"));
const kiruna = liveScore(exampleById("mining-autonomous").input);

export const HOME_EXAMPLE_CARDS: readonly HomeExampleCard[] = [
  {
    href: "/research/finnish-arctic-forestry-inari",
    placeEn: "INARI · FORESTRY",
    placeFi: "INARI · METSÄ",
    lat: "68.9°N",
    score: inari.score,
    grade: inari.grade,
    noteEn: "Arctic forestry research assessment",
    noteFi: "Arktinen metsätalouden tutkimusarvio",
  },
  {
    href: "/research/norwegian-maritime-energy-hammerfest",
    placeEn: "HAMMERFEST · MARITIME",
    placeFi: "HAMMERFEST · MERI",
    lat: "70.7°N",
    score: hammerfest.score,
    grade: hammerfest.grade,
    noteEn: "High-latitude maritime energy context",
    noteFi: "Korkean leveysasteen merellinen energia",
  },
  {
    href: "/research/arctic-mining-northern-sweden",
    placeEn: "KIRUNA · MINING",
    placeFi: "KIRUNA · KAIVOS",
    lat: "67.9°N",
    score: kiruna.score,
    grade: kiruna.grade,
    noteEn: "Autonomous mining fleet research case",
    noteFi: "Autonomisen kaivoskaluston tutkimustapaus",
  },
];
