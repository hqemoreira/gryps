/**
 * Run: npx --yes tsx scripts/verify-deterministic.ts
 */
import { assertSanityCases, scoreDeterministic } from "../lib/deterministic-score";
import { scoreSiteSync } from "../lib/scoring";

assertSanityCases();

const mixedCase = {
  site_coordinates: { lat: 60, lng: 24 },
  sector: "research",
  providers: ["starlink"],
  autonomy_level: "mixed",
  operation_criticality: "safety-critical",
};
const mixedEngine = scoreDeterministic({
  lat: 60,
  sector: "research",
  providers: ["starlink"],
  autonomy: "mixed",
  criticality: "safety-critical",
});
const mixedAdvisor = scoreSiteSync(mixedCase);
if (
  mixedEngine.resilience_signature.score !== 60 ||
  mixedEngine.resilience_signature.grade !== "C"
) {
  throw new Error(
    `mixed safety-critical single-provider engine drifted: ${mixedEngine.resilience_signature.score} · ${mixedEngine.resilience_signature.grade}`
  );
}
if (
  mixedAdvisor.resilience_signature.score !== mixedEngine.resilience_signature.score ||
  mixedAdvisor.resilience_signature.grade !== mixedEngine.resilience_signature.grade ||
  mixedAdvisor.score_composition?.final_score !== mixedEngine.score_composition.final_score ||
  mixedAdvisor.resilience_signature.summary !== mixedEngine.resilience_signature.summary
) {
  throw new Error(
    `Advisor headline split from engine on mixed case: headline ${mixedAdvisor.resilience_signature.score} · ${mixedAdvisor.resilience_signature.grade}, composition ${mixedAdvisor.score_composition?.final_score}`
  );
}

const samples = [
  scoreDeterministic({
    lat: 71,
    sector: "maritime",
    providers: ["inmarsat"],
    autonomy: "remote-operated",
    criticality: "safety-critical",
  }),
  scoreDeterministic({
    lat: 65,
    sector: "mining",
    providers: ["oneweb", "iridium"],
    autonomy: "autonomous",
    criticality: "safety-critical",
  }),
  scoreDeterministic({
    lat: 68,
    sector: "forestry",
    providers: ["starlink"],
    autonomy: "autonomous",
    criticality: "safety-critical",
    elevation_m: 200,
  }),
  scoreDeterministic({
    lat: 60,
    sector: "research",
    providers: ["starlink", "oneweb", "iridium"],
    autonomy: "manual",
    criticality: "standard",
  }),
];

for (const s of samples) {
  console.log(
    `${s.resilience_signature.score} · ${s.resilience_signature.grade} — ${s.resilience_signature.summary}`
  );
}
console.log("All deterministic sanity cases passed.");
