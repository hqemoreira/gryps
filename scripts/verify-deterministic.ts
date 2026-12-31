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
import { EXAMPLE_SIGNATURES } from "../lib/example-signatures";
import {
  parseFmiSimpleObservations,
  parseNoaaPlanetaryKp,
  parseSmhiLatestHour,
  parseVedurHourObservations,
  parseVedurStations,
  weatherFactFromMetForecast,
  weatherFactFromObservations,
  weatherFactFromSmhi,
  weatherFactFromVedur,
} from "../lib/adjacent-environment";
import { applyAdjacentEnvironment } from "../lib/site-posture";
import { postureFromInputs } from "../lib/attach-derived";
import { abbreviateResult } from "../lib/abbreviate-result";
import {
  catalogConfidenceLabel,
  localizeBand,
  localizeBestIfCondition,
  localizeEnvironmentTheme,
  localizeBestFor,
  advisorFormAutonomyLabel,
  advisorFormCriticalityLabel,
  advisorFormSectorLabel,
  localizeHeadline,
  localizeOptionField,
  localizeOverallScoreExplanation,
  localizePriority,
  localizeRecommendation,
  localizeRecommendationWhy,
  localizeScoreExplanation,
  localizeSecondaryReason,
  localizeSignatureSummary,
  localizeTradeOff,
} from "../lib/rank-copy";
import {
  localizeEvidenceAssumption,
  localizeEvidenceChainSummary,
  localizeEvidenceLimitation,
} from "../lib/evidence-copy";
import { coordsInNordicEnvelope } from "../lib/nordic-envelope";
import { RESEARCH_LIBRARY, getResearchEntry } from "../lib/research-library";
import { SEED_SITES } from "../lib/seed-sites";
import { localizePostureNote } from "../lib/posture-copy";
import {
  buildComparisonRows,
  exportAssessmentMarkdown,
  groupAssessmentsBySite,
  type SavedResearchAssessment,
} from "../lib/research-workspace";
import { HOME_EXAMPLE_CARDS } from "../lib/home-example-cards";
import { capacityStatusLabel } from "../lib/capacity-status";
import { FOOTER_GROUPS, IA_MODES, labelFor } from "../lib/ia-nav";
import { retrieveChunks, retrievalReply } from "../lib/mimir/retrieve";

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

const postureCase = scoreDeterministic({
  lat: 67,
  lng: 26,
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy: "remote-operated",
  criticality: "high",
});
if (
  postureCase.resilience_signature.score !== 83 ||
  postureCase.resilience_signature.grade !== "B"
) {
  throw new Error("Homepage mining profile drifted from 83 · B");
}
if (!postureCase.posture || postureCase.posture.pairs.length !== 1) {
  throw new Error("Expected one path-independence pair for Starlink + Iridium");
}
if (postureCase.posture.unknown_count < 1) {
  throw new Error("Default posture must keep independence cells unknown");
}
const abbreviatedPosture = postureFromInputs({
  lat: 67,
  lng: 26,
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy_level: "remote-operated",
  operation_criticality: "high",
});
if (abbreviatedPosture.pairs.length !== 1 || abbreviatedPosture.unknown_count < 1) {
  throw new Error("Abbreviated saves must still rebuild path-independence posture from inputs");
}
const abbreviatedRanked = abbreviateResult(postureCase);
if (!abbreviatedRanked.ranked_options?.length) {
  throw new Error("Abbreviated Signature must include ranked connectivity options");
}
if (abbreviatedRanked.resilience_signature.score !== 83) {
  throw new Error("Abbreviated ranking payload must keep the Model v0.4 score");
}
if ((abbreviatedRanked.ranked_options?.length ?? 0) < 2) {
  throw new Error("Homepage mining profile must expose more than the Ranked #1 option");
}
if (postureCase.evidence?.chain.some((step) => step.sourceIds.includes("model-v03"))) {
  throw new Error("Evidence chain still cites model-v03");
}
if (postureCase.evidence?.sources.some((s) => s.id === "bittimittari")) {
  throw new Error("Ad-hoc Advisor evidence must not attach Bittimittari from latitude alone");
}
if (!postureCase.posture.survey_gaps.some((gap) => gap.includes("were not retrieved"))) {
  throw new Error("Sync posture must keep weather series unretrieved until a named fetch runs");
}

const fmiFixture = `
<BsWfs:BsWfsElement>
  <gml:pos>67.36663 26.62901 </gml:pos>
  <BsWfs:Time>2026-12-29T10:00:00Z</BsWfs:Time>
  <BsWfs:ParameterName>t2m</BsWfs:ParameterName>
  <BsWfs:ParameterValue>-2.5</BsWfs:ParameterValue>
</BsWfs:BsWfsElement>
<BsWfs:BsWfsElement>
  <gml:pos>67.36663 26.62901 </gml:pos>
  <BsWfs:Time>2026-12-29T10:00:00Z</BsWfs:Time>
  <BsWfs:ParameterName>ws_10min</BsWfs:ParameterName>
  <BsWfs:ParameterValue>4.2</BsWfs:ParameterValue>
</BsWfs:BsWfsElement>
<BsWfs:BsWfsElement>
  <gml:pos>67.13910 26.89692 </gml:pos>
  <BsWfs:Time>2026-12-29T10:00:00Z</BsWfs:Time>
  <BsWfs:ParameterName>t2m</BsWfs:ParameterName>
  <BsWfs:ParameterValue>-1.0</BsWfs:ParameterValue>
</BsWfs:BsWfsElement>
`;
const parsedFmi = parseFmiSimpleObservations(fmiFixture);
const weatherFact = weatherFactFromObservations(
  parsedFmi,
  67.0,
  26.0,
  "https://opendata.fmi.fi/wfs"
);
if (!weatherFact || weatherFact.station_lat !== 67.1391 || weatherFact.temperature_c !== -1) {
  throw new Error("FMI fixture parse must pick the nearest station snapshot");
}
const kpFact = parseNoaaPlanetaryKp([
  { time_tag: "2026-12-29T03:00:00", Kp: 3.67 },
  { time_tag: "2026-12-29T06:00:00", Kp: 4.0 },
]);
if (!kpFact || kpFact.kp !== 4) {
  throw new Error("NOAA Kp parse must take the latest planetary index");
}
const withEnv = applyAdjacentEnvironment(postureCase.posture, {
  weather: weatherFact,
  space_weather: kpFact,
  icing: {
    status: "unavailable",
    note: "Icing observations were not retrieved.",
  },
  retrieved_at: "2026-12-29T10:00:00.000Z",
});
if (withEnv.environment?.weather.temperature_c !== -1) {
  throw new Error("Adjacent environment must attach to posture");
}
if (postureCase.resilience_signature.score !== 83) {
  throw new Error("Attaching adjacent environment must not be able to change the score path");
}

const smhiTemp = parseSmhiLatestHour({
  station: [
    {
      key: "25080",
      name: "Kiruna",
      latitude: 67.8565,
      longitude: 20.2937,
      value: [{ date: 1798538400000, value: "0.3" }],
    },
    {
      key: "188790",
      name: "Abisko Aut",
      latitude: 68.3538,
      longitude: 18.8164,
      value: [{ date: 1798538400000, value: "1.0" }],
    },
  ],
});
const smhiFact = weatherFactFromSmhi(
  smhiTemp,
  [
    {
      key: "25080",
      name: "Kiruna",
      lat: 67.8565,
      lng: 20.2937,
      time: "2026-12-29T10:00:00.000Z",
      value: 2.1,
    },
  ],
  [],
  67.85,
  20.22,
  "https://opendata-download-metobs.smhi.se/"
);
if (!smhiFact || smhiFact.station_name !== "Kiruna" || smhiFact.temperature_c !== 0.3) {
  throw new Error("SMHI fixture parse must pick the nearest Swedish station");
}

const vedurFact = weatherFactFromVedur(
  parseVedurStations([
    { station: 1473, name: "Straumsvík", lat: 64.0438, lon: -22.0404 },
    { station: 1, name: "Reykjavík", lat: 64.1289, lon: -21.9082 },
  ]),
  parseVedurHourObservations([
    { station: 1473, name: "Straumsvík", time: "2026-12-29T11:00:00", t: -1.2, f: 4.4, r: 0 },
    { station: 1, name: "Reykjavík", time: "2026-12-29T11:00:00", t: -0.8, f: 3.1, r: 0 },
  ]),
  64.15,
  -21.95,
  "https://api.vedur.is/weather/observations/aws/hour/latest"
);
if (!vedurFact || vedurFact.station_name !== "Reykjavík" || vedurFact.temperature_c !== -0.8) {
  throw new Error("Vedur fixture parse must pick the nearest Icelandic station");
}

const metFact = weatherFactFromMetForecast(
  {
    properties: {
      timeseries: [
        {
          time: "2026-12-29T10:00:00Z",
          data: {
            instant: { details: { air_temperature: 3.4, wind_speed: 0.8 } },
            next_1_hours: { details: { precipitation_amount: 0 } },
          },
        },
      ],
    },
  },
  68.15,
  13.6,
  "https://api.met.no/weatherapi/locationforecast/2.0/compact"
);
if (!metFact || metFact.kind !== "forecast" || metFact.temperature_c !== 3.4) {
  throw new Error("MET Locationforecast fixture must be labeled as a forecast");
}

const sharedPower = scoreDeterministic({
  lat: 67,
  lng: 26,
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy: "remote-operated",
  criticality: "high",
  shared_power: "yes",
});
if (sharedPower.resilience_signature.score !== 83) {
  throw new Error("Continuity facts must not change the Model v0.4 score");
}
const powerCell = sharedPower.posture?.pairs[0]?.cells.find((c) => c.level === "power");
if (powerCell?.status !== "evidenced-shared") {
  throw new Error("Operator shared_power=yes must mark power as evidenced-shared");
}

const geoPolar = scoreDeterministic({
  lat: 75,
  sector: "maritime",
  providers: ["inmarsat"],
  autonomy: "remote-operated",
  criticality: "standard",
});
if (!geoPolar.risk_factors.some((r) => r.label === "GEO unusable above 72°N")) {
  throw new Error("GEO-only site above 72°N must show the distinct GEO unusable risk");
}

const exampleLocks: Record<string, { score: number; grade: string }> = {
  "maritime-offshore": { score: 41, grade: "D" },
  "mining-autonomous": { score: 75, grade: "B" },
  "forestry-mixed": { score: 46, grade: "D" },
  "iceland-autonomous-fleet": { score: 78, grade: "B" },
};
for (const ex of EXAMPLE_SIGNATURES) {
  const live = scoreDeterministic({
    lat: ex.input.lat,
    lng: ex.input.lng,
    sector: ex.input.sector,
    autonomy: ex.input.autonomy_level,
    criticality: ex.input.operation_criticality,
    current_setup: ex.input.current_setup,
  });
  const lock = exampleLocks[ex.id];
  if (!lock) throw new Error(`No score lock for example ${ex.id}`);
  if (
    live.resilience_signature.score !== lock.score ||
    live.resilience_signature.grade !== lock.grade
  ) {
    throw new Error(
      `[${ex.id}] engine ${live.resilience_signature.score} · ${live.resilience_signature.grade} drifted from ${lock.score} · ${lock.grade}`
    );
  }
}

const miningSummary = postureCase.resilience_signature.summary;
if (localizeSignatureSummary(miningSummary, "en") !== miningSummary) {
  throw new Error("English Signature summary must stay the engine string");
}
const miningSummaryFi = localizeSignatureSummary(miningSummary, "fi");
if (!miningSummaryFi.includes("kaivoskohde") || !miningSummaryFi.includes("83 · B")) {
  throw new Error(`Finnish Signature summary missed the locked mining score: ${miningSummaryFi}`);
}
if (
  localizeBestIfCondition(
    "bandwidth and low latency matter more than independent polar backup",
    "fi"
  ) === "bandwidth and low latency matter more than independent polar backup"
) {
  throw new Error("Finnish best-if copy must not stay English");
}
if (localizeBand("moderate", "fi") !== "kohtalainen" || localizeBand("strong", "en") !== "strong") {
  throw new Error("Layer bands must localize for Finnish and stay English in EN");
}
if (catalogConfidenceLabel(85, "en") !== "catalog confidence 85") {
  throw new Error("Ranked option percents must be labeled as catalog confidence");
}
if (localizeEnvironmentTheme("Arctic mining & extraction", "fi") === "Arctic mining & extraction") {
  throw new Error("Finnish evidence theme must not stay English");
}
const miningWhy = postureCase.intelligence?.recommendation.primary_reason ?? "";
if (!localizeRecommendationWhy(miningWhy, "fi").includes("kaivos")) {
  throw new Error(`Finnish model commentary missed the mining sector: ${miningWhy}`);
}
const miningRec = postureCase.intelligence?.recommendation;
if (!miningRec) throw new Error("Mining run must include a recommendation package");
if (localizeTradeOff(miningRec.trade_offs[0] ?? "", "en") !== miningRec.trade_offs[0]) {
  throw new Error("English trade-offs must stay the engine string");
}
for (const trade of miningRec.trade_offs) {
  if (localizeTradeOff(trade, "fi") === trade) {
    throw new Error(`Finnish trade-off stayed English: ${trade}`);
  }
}
if (localizeHeadline(miningRec.headline, "fi") === miningRec.headline) {
  throw new Error(`Finnish recommendation headline stayed English: ${miningRec.headline}`);
}
if (localizeRecommendation(postureCase.recommendation, "fi") === postureCase.recommendation) {
  throw new Error(`Finnish recommendation stayed English: ${postureCase.recommendation}`);
}
if (localizeOptionField("Clear sky-view assumed", "fi") !== "Selkeä taivasnäkymä oletetaan") {
  throw new Error("Finnish option elevation copy must localize");
}
if (advisorFormSectorLabel("mining", "fi") !== "Kaivostoiminta") {
  throw new Error("Finnish Advisor sector label must localize");
}
if (!coordsInNordicEnvelope(67, 26) || !coordsInNordicEnvelope(78.22, 15.65)) {
  throw new Error("Mining and Svalbard must sit inside the research envelope");
}
if (!coordsInNordicEnvelope(70.48, -21.97) || !coordsInNordicEnvelope(62.01, -6.77)) {
  throw new Error("East Greenland slice and Faroes must sit inside the current envelope");
}
if (
  coordsInNordicEnvelope(64.18, -51.72) ||
  coordsInNordicEnvelope(999, 26) ||
  coordsInNordicEnvelope(67, Number.NaN)
) {
  throw new Error(
    "Nuuk, invalid latitude, and non-finite longitude must stay outside the envelope"
  );
}
const envelopeAssumption =
  "Coordinates are interpreted within the Nordic / Arctic / Iceland research envelope (lat 55–85°, lng −30–40°). Svalbard is inside; Greenland is mostly outside.";
if (!localizeEvidenceAssumption(envelopeAssumption, "fi").includes("Huippuvuoret")) {
  throw new Error("Finnish Signature envelope assumption must name Svalbard");
}
const faroesSeed = SEED_SITES.find((site) => site.slug === "site-34-torshavn-maritime");
const faroesEntry = getResearchEntry("faroese-maritime-torshavn");
if (
  !faroesSeed ||
  !coordsInNordicEnvelope(faroesSeed.lat, faroesSeed.lng) ||
  faroesEntry?.sourceId !== faroesSeed.slug ||
  !RESEARCH_LIBRARY.some((entry) => entry.slug === "faroese-maritime-torshavn")
) {
  throw new Error(
    "Faroes library assessment must resolve to the Tórshavn seed inside the envelope"
  );
}
const faroesScore = scoreSiteSync({
  site_coordinates: { lat: faroesSeed.lat, lng: faroesSeed.lng },
  sector: faroesSeed.sector,
  autonomy_level: faroesSeed.autonomy_level,
  operation_criticality: faroesSeed.operation_criticality,
  current_setup: faroesSeed.current_setup,
});
const faroesRerun = scoreSiteSync({
  site_coordinates: { lat: faroesSeed.lat, lng: faroesSeed.lng },
  sector: faroesSeed.sector,
  autonomy_level: faroesSeed.autonomy_level,
  operation_criticality: faroesSeed.operation_criticality,
  current_setup: faroesSeed.current_setup,
});
if (
  faroesScore.resilience_signature.score !== 83 ||
  faroesScore.resilience_signature.grade !== "B" ||
  faroesRerun.resilience_signature.score !== 83 ||
  faroesRerun.resilience_signature.grade !== "B"
) {
  throw new Error("Faroes Tórshavn Signature must stay 83 · B for the stated seed inputs");
}
const researchNav = IA_MODES.flatMap((mode) => mode.items).find(
  (item) => item.href === "/research"
);
const researchFooter = FOOTER_GROUPS.flatMap((group) => group.items).find(
  (item) => item.href === "/research"
);
if (!researchNav || labelFor(researchNav, "fi") !== "Tutkimuskirjasto") {
  throw new Error("Finnish Explore nav must label the Research Library as Tutkimuskirjasto");
}
if (!researchFooter || labelFor(researchFooter, "fi") !== "Tutkimuskirjasto") {
  throw new Error("Finnish footer must label the Research Library as Tutkimuskirjasto");
}
if (capacityStatusLabel("degraded", "fi") !== "Heikentynyt") {
  throw new Error("Finnish map status labels must localize");
}
if (advisorFormAutonomyLabel("remote-operated", "fi") !== "Etäohjattu") {
  throw new Error("Finnish Advisor autonomy label must localize");
}
if (advisorFormCriticalityLabel("high", "fi") !== "Korkea kriittisyys") {
  throw new Error("Finnish Advisor criticality label must localize");
}
if (localizePriority("deployment_simplicity", "fi") !== "Käyttöönoton yksinkertaisuus") {
  throw new Error("Finnish mission priority labels must localize");
}
if (
  localizePostureNote(
    "LEO/broadband versus LEO/narrowband. Orbit mix is a catalog label, not a site measurement.",
    "fi"
  ) !==
  "LEO/laajakaista vastaan LEO/kapeakaista. Ratayhdistelmä on hakemistonimike, ei kohdemittaus."
) {
  throw new Error("Finnish posture orbit notes must localize catalog class labels");
}
if (localizeBestFor("Maritime GEO primary", "fi") !== "merellinen GEO-pääpolku") {
  throw new Error("Finnish comparison best-for copy must localize title-case catalog phrases");
}
for (const reason of miningRec.secondary_reasons) {
  if (localizeSecondaryReason(reason, "fi") === reason) {
    throw new Error(`Finnish secondary reason stayed English: ${reason}`);
  }
}
for (const expl of postureCase.intelligence?.score_explanations ?? []) {
  if (localizeScoreExplanation(expl.explanation, "fi") === expl.explanation) {
    throw new Error(`Finnish score explanation stayed English: ${expl.explanation}`);
  }
}
const miningOverall = postureCase.intelligence?.overall_score_explanation ?? "";
if (!localizeOverallScoreExplanation(miningOverall, "fi").includes("Resilienssi 83/100")) {
  throw new Error(`Finnish overall score explanation missed the mining score: ${miningOverall}`);
}
for (const step of postureCase.evidence?.chain ?? []) {
  if (localizeEvidenceChainSummary(step.summary, "fi") === step.summary) {
    throw new Error(`Finnish evidence-chain summary stayed English: ${step.summary}`);
  }
}
const miningLimit = postureCase.evidence?.limitations[0] ?? "";
if (localizeEvidenceLimitation(miningLimit, "fi") === miningLimit) {
  throw new Error(`Finnish evidence limitation stayed English: ${miningLimit}`);
}

const miningInputs = {
  lat: 67,
  lng: 26,
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy_level: "remote-operated",
  operation_criticality: "high",
};
const miningRun = scoreSiteSync({
  site_coordinates: { lat: 67, lng: 26 },
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy_level: "remote-operated",
  operation_criticality: "high",
});
const miningSaved: SavedResearchAssessment = {
  id: "mining-a",
  title: "Northern Finland / Lapland — Mining — High Resilience",
  savedAt: miningRun.issuedAt ?? "2026-12-30T00:00:00.000Z",
  depth: "full",
  inputs: miningInputs,
  result: miningRun,
};
const miningExport = exportAssessmentMarkdown(miningSaved);
if (!miningExport.includes("# GRYPS Site Posture")) {
  throw new Error("Mining export must be a Site Posture file");
}
if (!miningExport.includes("83/100 · B")) {
  throw new Error("Mining export must keep the locked 83 · B Signature");
}
if (!miningRun.inputHash || !miningExport.includes(`Input hash: ${miningRun.inputHash}`)) {
  throw new Error("Mining export must carry the Signature input hash");
}
if (!miningExport.includes("## Site posture") || !miningExport.includes("### Survey gaps")) {
  throw new Error("Mining export must include posture, pair table, and survey gaps");
}
if (!miningExport.includes("catalog confidence")) {
  throw new Error("Mining export must label ranked percents as catalog confidence");
}
const miningExportFi = exportAssessmentMarkdown(miningSaved, "fi");
if (!miningExportFi.includes("kaivoskohde") || miningExportFi.includes("Key trade-offs")) {
  throw new Error("Finnish mining export must localize the Signature summary");
}
if (!miningExportFi.includes("Suositus:")) {
  throw new Error("Finnish mining export must localize the recommendation headline");
}
if (
  !miningExportFi.includes("Toimiala: kaivos") ||
  miningExportFi.includes("Duty that must continue during an outage is not stated.")
) {
  throw new Error("Finnish mining export must localize sector and survey gaps");
}
if (!miningExportFi.includes("hakemistossa erillinen")) {
  throw new Error("Finnish mining export must localize posture independence cells");
}
const grouped = groupAssessmentsBySite([
  miningSaved,
  { ...miningSaved, id: "mining-rerun", savedAt: "2026-12-30T01:00:00.000Z" },
  {
    ...miningSaved,
    id: "inari",
    title: "Inari forestry",
    inputs: { ...miningInputs, lat: 68.9, lng: 27.0, sector: "forestry" },
  },
  {
    ...miningSaved,
    id: "hammerfest",
    title: "Hammerfest maritime",
    inputs: { ...miningInputs, lat: 70.7, lng: 23.7, sector: "maritime" },
  },
]);
if (grouped.length !== 3) {
  throw new Error(`Assessments cabinet must group versions by site, got ${grouped.length} groups`);
}
const miningGroup = grouped.find((group) => group.versions.some((row) => row.id === "mining-a"));
if (!miningGroup || miningGroup.versions.length !== 2) {
  throw new Error("Two mining versions of the same site must stay in one cabinet group");
}

const miningPowerRun = scoreSiteSync({
  site_coordinates: { lat: 67, lng: 26 },
  sector: "mining",
  providers: ["starlink", "iridium"],
  autonomy_level: "remote-operated",
  operation_criticality: "high",
  shared_power: "yes",
});
const miningPowerSaved: SavedResearchAssessment = {
  ...miningSaved,
  id: "mining-b",
  inputs: { ...miningInputs, shared_power: "yes" },
  result: miningPowerRun,
};
const movedRows = buildComparisonRows(miningSaved, miningPowerSaved).filter(
  (row) => row.a !== row.b
);
if (!movedRows.some((row) => row.key === "shared")) {
  throw new Error("Compare must show a shared-power fact change after re-run");
}
if (miningPowerRun.resilience_signature.score !== 83) {
  throw new Error("Shared-power posture facts must not change the Model v0.4 mining score");
}

const homeExampleLocks: Record<string, { score: number; grade: string }> = {
  "/research/finnish-arctic-forestry-inari": { score: 75, grade: "B" },
  "/research/norwegian-maritime-energy-hammerfest": { score: 71, grade: "B" },
  "/research/arctic-mining-northern-sweden": { score: 75, grade: "B" },
};
for (const card of HOME_EXAMPLE_CARDS) {
  const lock = homeExampleLocks[card.href];
  if (!lock) throw new Error(`No homepage example lock for ${card.href}`);
  if (card.score !== lock.score || card.grade !== lock.grade) {
    throw new Error(
      `Homepage example ${card.href} drifted to ${card.score} · ${card.grade} from ${lock.score} · ${lock.grade}`
    );
  }
}

const mimirEn = retrieveChunks("What is Model v0.4 two-layer scoring?");
if (mimirEn.confidence === "low" || mimirEn.chunks.length === 0) {
  throw new Error("Mimir retrieval must ground Model v0.4 layer questions");
}
if (!retrievalReply(mimirEn.chunks).includes("/methodology")) {
  throw new Error("Mimir retrieval reply must cite a methodology source");
}
const mimirFi = retrieveChunks("Miksi lievennykseni on heikko?");
if (mimirFi.confidence === "low" || !mimirFi.chunks[0]?.text.toLowerCase().includes("mitigation")) {
  throw new Error("Mimir retrieval must map Finnish mitigation questions onto English materials");
}
const mimirOff = retrieveChunks("Who won the 1998 World Cup?");
if (mimirOff.confidence !== "low") {
  throw new Error("Mimir retrieval must stay low for off-corpus questions");
}

console.log("All deterministic sanity cases passed.");
