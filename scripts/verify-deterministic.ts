/**
 * Run: npx --yes tsx scripts/verify-deterministic.ts
 */
import {
  ADVISOR_QA_FIXTURES,
  advisorFixtureHref,
  advisorFixtureScoreInput,
  advisorFixtureSearch,
} from "../lib/advisor-fixtures";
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

for (const fixture of ADVISOR_QA_FIXTURES) {
  const input = advisorFixtureScoreInput(fixture);
  const first = scoreDeterministic(input);
  const second = scoreDeterministic(input);
  const advisor = scoreSiteSync({
    site_coordinates: { lat: fixture.lat, lng: fixture.lng },
    sector: fixture.sector,
    providers: fixture.providers,
    autonomy_level: fixture.autonomy,
    operation_criticality: fixture.criticality,
  });
  const { score, grade } = first.resilience_signature;
  if (score !== fixture.expect.score || grade !== fixture.expect.grade) {
    throw new Error(
      `[${fixture.id}] expected ${fixture.expect.score} · ${fixture.expect.grade}, got ${score} · ${grade}`
    );
  }
  if (
    second.resilience_signature.score !== score ||
    second.resilience_signature.grade !== grade ||
    advisor.resilience_signature.score !== score ||
    advisor.resilience_signature.grade !== grade ||
    advisor.score_composition?.final_score !== first.score_composition.final_score
  ) {
    throw new Error(`[${fixture.id}] Advisor headline split or non-repeatable result`);
  }
  if (first.connectivity_options.length !== fixture.expect.optionCount) {
    throw new Error(
      `[${fixture.id}] expected ${fixture.expect.optionCount} ranked options, got ${first.connectivity_options.length}`
    );
  }
  if (first.risk_factors.length < fixture.expect.minRisks) {
    throw new Error(
      `[${fixture.id}] expected at least ${fixture.expect.minRisks} risks, got ${first.risk_factors.length}`
    );
  }
  if (first.score_composition.layers.length !== 2) {
    throw new Error(`[${fixture.id}] expected two-layer composition`);
  }
  const search = advisorFixtureSearch(fixture);
  if (!search.includes(`lat=${fixture.lat}`) || !search.includes("providers=")) {
    throw new Error(`[${fixture.id}] share query drifted: ${search}`);
  }
  if (fixture.id === "empty" && !search.includes("providers=none")) {
    throw new Error("[empty] share query must encode providers=none");
  }
  if (fixture.id === "dense") {
    const headline = first.intelligence?.recommendation.headline ?? "";
    if (!headline.includes("All catalog paths already selected")) {
      throw new Error(`[dense] expected exhausted-catalog headline, got ${headline}`);
    }
  }
  console.log(`QA ${fixture.id}: ${score} · ${grade} — ${advisorFixtureHref(fixture)}`);
}

console.log("All deterministic sanity cases passed.");
