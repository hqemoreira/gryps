/**
 * Worst-case Advisor fixtures for polish QA.
 * These are Model v0.4 regression inputs, not measured site surveys.
 * They stay off the hiring homepage; load them by share URL or `npm run test:score`.
 */
import { ADVISOR_PROVIDERS, type ScoreInput } from "@/lib/deterministic-score";

export type AdvisorQaFixtureId = "empty" | "dense" | "edge-lat-min" | "edge-lat-max";

export type AdvisorQaFixture = {
  id: AdvisorQaFixtureId;
  /** Short QA label */
  label: string;
  /** What this case is meant to stress in the Advisor */
  stresses: string;
  lat: number;
  lng: number;
  sector: ScoreInput["sector"];
  autonomy: ScoreInput["autonomy"];
  criticality: ScoreInput["criticality"];
  providers: string[];
  expect: {
    score: number;
    grade: "A" | "B" | "C" | "D" | "F";
    optionCount: number;
    minRisks: number;
  };
};

const ALL_CATALOG_IDS = ADVISOR_PROVIDERS.map((p) => p.id);

export const ADVISOR_QA_FIXTURES: readonly AdvisorQaFixture[] = [
  {
    id: "empty",
    label: "Empty path",
    stresses: "No documented provider, safety-critical autonomy, weak mitigation copy.",
    lat: 68.2,
    lng: 27.4,
    sector: "forestry",
    autonomy: "autonomous",
    criticality: "safety-critical",
    providers: ["none"],
    expect: { score: 15, grade: "F", optionCount: 3, minRisks: 3 },
  },
  {
    id: "dense",
    label: "Dense catalog",
    stresses: "All catalog chips selected, long summary, no unselected ranked backup.",
    lat: 68,
    lng: 27,
    sector: "mining",
    autonomy: "remote-operated",
    criticality: "high",
    providers: [...ALL_CATALOG_IDS],
    expect: { score: 80, grade: "B", optionCount: 0, minRisks: 0 },
  },
  {
    id: "edge-lat-min",
    label: "South bound 55°N",
    stresses: "Nordic latitude floor, longitude west bound, high Conditions points.",
    lat: 55,
    lng: -30,
    sector: "research",
    autonomy: "manual",
    criticality: "standard",
    providers: ["starlink", "iridium"],
    expect: { score: 96, grade: "A", optionCount: 3, minRisks: 0 },
  },
  {
    id: "edge-lat-max",
    label: "Polar bound 85°N",
    stresses: "Nordic latitude ceiling, GEO-only path, harsh Conditions.",
    lat: 85,
    lng: 40,
    sector: "arctic",
    autonomy: "remote-operated",
    criticality: "safety-critical",
    providers: ["inmarsat"],
    expect: { score: 41, grade: "D", optionCount: 3, minRisks: 2 },
  },
];

export function advisorFixtureScoreInput(fixture: AdvisorQaFixture): ScoreInput {
  return {
    lat: fixture.lat,
    lng: fixture.lng,
    sector: fixture.sector,
    autonomy: fixture.autonomy,
    criticality: fixture.criticality,
    providers: fixture.providers,
  };
}

/** Share-link query for `/#advisor`. Empty path uses `providers=none`. */
export function advisorFixtureSearch(fixture: AdvisorQaFixture): string {
  const params = new URLSearchParams({
    lat: String(fixture.lat),
    lng: String(fixture.lng),
    sector: fixture.sector,
    autonomy: fixture.autonomy,
    criticality: fixture.criticality,
    providers: fixture.providers.length ? fixture.providers.join(",") : "none",
  });
  return params.toString();
}

export function advisorFixtureHref(fixture: AdvisorQaFixture): string {
  return `/?${advisorFixtureSearch(fixture)}#advisor`;
}
