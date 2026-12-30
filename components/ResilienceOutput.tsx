"use client";
import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert, AlertTriangle, AlertCircle, ShieldCheck, Download } from "lucide-react";
import {
  gradeColor,
  gradeTextColor,
  type AdvisoryResult,
  type AssessmentInputs,
  type ScoreComposition,
  type ScoreLever,
} from "@/lib/resilience-colors";
import { capNoticesLine } from "@/lib/cap-labels";
import type {
  AdvisorIntelligence,
  ComparisonRow,
  ScoreExplanation,
} from "@/lib/advisor-intelligence";
import type { EvidencePackage } from "@/lib/evidence-model";
import { PRIORITY_LABELS, type AdvisorPriorityId } from "@/lib/advisor-priorities";
import { computeComplianceFlags } from "@/lib/compliance";
import { SitePosturePanel } from "@/components/SitePosturePanel";
import { SiteWhatIf } from "@/components/SiteWhatIf";
import { redundancyTiers } from "@/lib/redundancy-tiers";
import { MODEL_VERSION } from "@/lib/signature-meta";
import {
  GRADE_BANDS_SUMMARY,
  RECOMMENDATION_AI_LABEL,
  SCORING_ENGINE_DISPLAY,
  SCORING_MODEL_LABEL,
} from "@/lib/model-constants";
import { SaveToWorkspace, workspaceSaveNote } from "@/components/SaveToWorkspace";
import { TypeLabel } from "@/components/TypeLabel";
import { IntelligenceDrawer } from "@/components/IntelligenceDrawer";
import { NextStepsLinks } from "@/components/NextStepsLinks";
import { advisorRerunHref } from "@/lib/attach-derived";
import {
  buildAssessmentTitle,
  downloadTextFile,
  exportAssessmentMarkdown,
  slugifyTitle,
} from "@/lib/research-workspace";
import { applyAdjacentEnvironment, type AdjacentEnvironment } from "@/lib/site-posture";
import {
  localizeBand,
  localizeBestFor,
  localizeBestIfCondition,
  localizeCaveat,
  localizeHeadline,
  localizeLeverLabel,
  localizeOptionField,
  localizeOrbitalChar,
  localizeOverallScoreExplanation,
  localizeRankNote,
  localizeRankType,
  localizeRecommendation,
  localizeRecommendationWhy,
  localizeRedundancyCopy,
  localizeRiskDetail,
  localizeRiskLabel,
  localizeScoreExplanation,
  localizeSecondaryReason,
  localizeSeverity,
  localizeSignatureSummary,
  localizeTradeOff,
} from "@/lib/rank-copy";
import {
  localizeEvidenceAssumption,
  localizeEvidenceChainLabel,
  localizeEvidenceChainSummary,
  localizeEvidenceLimitation,
  localizeEvidenceMethodology,
  localizeEvidenceRationale,
  localizeEvidenceSourceTitle,
  localizeEvidenceTheme,
  localizeFreshnessKey,
  localizeFreshnessValue,
  localizeResearchLink,
  localizeSourceAttribution,
} from "@/lib/evidence-copy";

// Re-exported as TYPES only (types are erased at compile time, no client-boundary
// issue). Do NOT re-export gradeColor/gradeTextColor themselves here — a Server
// Component importing them from this "use client" file would hit the same
// "call a client function from the server" build error. Import those two
// directly from @/lib/resilience-colors instead.
export type { AdvisoryResult, AssessmentInputs };

const SEV_COLOR: Record<string, string> = {
  low: "var(--accent-green)",
  medium: "var(--accent-amber)",
  high: "var(--accent-amber)",
  critical: "var(--accent-red)",
};

// Vivid, theme-independent — same pattern as gradeColor(), needed for alpha-blended
// tint backgrounds/borders (string-concatenated hex+alpha), which can't be built
// from a CSS var since its resolved value isn't known at string-concat time.
const SEV_COLOR_VIVID: Record<string, string> = {
  low: "#2ED47A",
  medium: "#D97706",
  high: "#D97706",
  critical: "#EF4444",
};

const SEV_ICON: Record<string, typeof ShieldAlert> = {
  critical: ShieldAlert,
  high: AlertTriangle,
  medium: AlertCircle,
  low: ShieldCheck,
};

// General, publicly-known orbital-class characteristics — deliberately static,
// not model-generated. These are physics/industry-convention reference notes
// about a class of system — not measurements, SLAs, or commitments for any
// named provider. Always shown under "Model commentary / reference".
type OrbitalCharacteristics = { latency: string; reliability: string; hardware: string };

const GEO_CHARS: OrbitalCharacteristics = {
  latency:
    "~500–700 ms round-trip — typical published range for geostationary orbit (~35,800 km); not a site measurement",
  reliability:
    "GEO services are typically designed for continuous coverage within the visible equatorial arc — design intent, not a GRYPS-measured availability rate",
  hardware:
    "Fixed, precisely-aimed dish antenna with clear line-of-sight to the equatorial arc; higher power draw",
};

const POLAR_NARROWBAND_CHARS: OrbitalCharacteristics = {
  latency:
    "~150–300 ms round-trip — typical published range for polar-orbit narrowband; not a site measurement",
  reliability:
    "Polar-orbit narrowband systems are typically designed for high-latitude reach with modest throughput — design intent, not a GRYPS-measured availability rate",
  hardware:
    "Small omnidirectional or low-profile fixed antenna, modest power requirements, no steerable/tracking hardware needed",
};

const LEO_BROADBAND_CHARS: OrbitalCharacteristics = {
  latency:
    "~20–50 ms round-trip — typical published range for broadband LEO (~340–1,200 km); not a site measurement",
  reliability:
    "Broadband LEO systems typically rely on multi-satellite handoff for path continuity — design intent, not a GRYPS-measured availability rate",
  hardware:
    "Compact, often self-orienting phased-array antenna requiring a clear view of the sky; moderate power requirements",
};

const MEO_CHARS: OrbitalCharacteristics = {
  latency:
    "~100–150 ms round-trip — typical published range for medium Earth orbit; not a site measurement",
  reliability:
    "MEO systems are typically positioned between GEO and LEO on latency vs coverage trade-offs — design intent, not a GRYPS-measured availability rate",
  hardware:
    "Steerable/tracking antenna required given the moving orbital path; larger aperture than typical LEO terminals",
};

// Provider-name -> orbital class, for well-known REAL providers whose actual
// architecture is publicly documented and unambiguous. Checked BEFORE the
// type-string fallback below, since provider self-reported "type" field has
// no enum constraint (lib/scoring.ts) and was observed to drift for the same
// provider across queries (Inmarsat labeled GEO in one run, LEO in another,
// within the same session) -- real-world provider identity is the more
// reliable signal we actually have. Substring-matched, lowercase.
const PROVIDER_ORBITAL_CLASS: { match: string; chars: OrbitalCharacteristics }[] = [
  // Geostationary
  { match: "inmarsat", chars: GEO_CHARS },
  { match: "viasat", chars: GEO_CHARS },
  { match: "ses", chars: GEO_CHARS },
  { match: "eutelsat", chars: GEO_CHARS },
  { match: "hughes", chars: GEO_CHARS },
  { match: "intelsat", chars: GEO_CHARS },
  { match: "yahsat", chars: GEO_CHARS },
  { match: "thuraya", chars: GEO_CHARS },
  // Broadband LEO
  { match: "starlink", chars: LEO_BROADBAND_CHARS },
  { match: "oneweb", chars: LEO_BROADBAND_CHARS },
  { match: "telesat", chars: LEO_BROADBAND_CHARS },
  { match: "kuiper", chars: LEO_BROADBAND_CHARS },
  // Polar-orbit narrowband
  { match: "iridium", chars: POLAR_NARROWBAND_CHARS },
  { match: "certus", chars: POLAR_NARROWBAND_CHARS },
  { match: "globalstar", chars: POLAR_NARROWBAND_CHARS },
];

function getOrbitalCharacteristics(type: string, provider: string): OrbitalCharacteristics | null {
  const p = provider.toLowerCase();

  // 1. Known real provider name — trust this over whatever the model self-reports.
  const known = PROVIDER_ORBITAL_CLASS.find((entry) => p.includes(entry.match));
  if (known) return known.chars;

  // 2. Unrecognized provider name (synthetic/generic, e.g. seed-data placeholders,
  //    or a real provider not yet in the table) — fall back to the type string.
  const t = type.toLowerCase();
  if (t.includes("geo") && !t.includes("polar")) return GEO_CHARS;
  if (t.includes("polar")) return POLAR_NARROWBAND_CHARS;
  if (t.includes("leo")) return LEO_BROADBAND_CHARS;
  if (t.includes("meo")) return MEO_CHARS;
  return null; // terrestrial/fiber/microwave options — no orbital class applies
}

type UiLang = "en" | "fi";

const UI = {
  en: {
    downloadPdf: "Download PDF",
    exportMarkdown: "Export markdown",
    rerun: "Re-run on Advisor",
    resilienceScore: "RESILIENCE SCORE",
    resilienceSignature: "RESILIENCE SIGNATURE",
    modelGenerated: `${SCORING_MODEL_LABEL} — illustrative research output, not a coverage guarantee`,
    scoreAuthority: SCORING_MODEL_LABEL,
    recommendationAuthority: RECOMMENDATION_AI_LABEL,
    assessmentInputs: "ASSESSMENT INPUTS",
    assessmentSub: "The deterministic parameters provided for this scoring run.",
    coordinates: "COORDINATES",
    sector: "SECTOR",
    autonomy: "AUTONOMY LEVEL",
    criticality: "CRITICALITY",
    currentSetup: "CURRENT SETUP",
    notSpecified: "Not specified",
    stricter: "stricter threshold applied",
    realData: "REFERENCE DATA",
    realDataSub:
      "Source-backed third-party datasets — not AI-generated, not blended into the Resilience Score above.",
    realWorldGap: "Real-world gap (55%)",
    terrainPenalty: "Terrain penalty (45%)",
    bittiNA: "Not available — Bittimittari (Traficom) covers Finland only",
    demNA: "Not available — EU-DEM has a data gap at this location (likely open water).",
    sources:
      "Real-world speed: Bittimittari (Traficom), licensed under CC BY 4.0 · Terrain: Produced using Copernicus data and information funded by the European Union — EU-DEM layers.",
    complianceLabel: "CONTINUITY QUESTIONS",
    complianceNis2: "NIS2 / Cybersecurity Act — continuity and backup communications",
    complianceCer: "CER — critical-entity continuity questions",
    compliancePass: "PARTIAL",
    complianceFail: "GAP",
    complianceUnknown: "UNKNOWN",
    complianceNote:
      "These are continuity questions, not a legal or NIS2/CER determination. A Signature is not certification.",
    recommendation: "RECOMMENDATION",
    recommendationNote:
      "AI-assisted interpretation of the deterministic assessment (optional prose polish). Does not change score, grade, risks, or ranked providers. Not live network performance or a provider SLA.",
    intelligenceLabel: "ADVISOR RECOMMENDATION",
    intelligenceSub:
      "Structured decision support — top fit, confidence, trade-offs, and alternatives for this mission.",
    primaryReason: "Primary reason",
    secondaryReasons: "Also consider",
    tradeOffs: "Key trade-offs",
    bestIf: "Best if…",
    considerIf: "Consider {provider} if",
    confidenceLevel: "Catalog confidence",
    topProviders: "Top providers",
    comparisonLabel: "PROVIDER COMPARISON",
    comparisonSub: "Concise model bands for the top ranked options — not live RF measurements.",
    colCoverage: "Coverage",
    colLatency: "Latency",
    colResilience: "Resilience",
    colHardware: "Hardware",
    colBestFor: "Best for",
    bandHigh: "High",
    bandMedium: "Medium",
    bandLow: "Low",
    hardwareNote: "Hardware band: High = more complex / demanding; Low = simpler kit.",
    prioritiesApplied: "Mission priorities",
    scoreExplainLabel: "SCORE EXPLAINED",
    scoreExplainSub: "Each major component, with transparent model commentary.",
    overallResilience: "Resilience",
    evidenceLabel: "EVIDENCE CHAIN",
    evidenceSub: "Research → data → scoring → recommendation. Attribution for this Signature.",
    evidenceTheme: "Environment",
    evidenceConfidence: "Assessment confidence",
    evidenceFreshness: "Data freshness",
    evidenceAssumptions: "Assumptions",
    evidenceLimitations: "Limitations",
    evidenceSources: "Sources & attribution",
    evidenceResearch: "Research references",
    evidenceMethod: "Methodology",
    evidenceIndicative:
      "Indicative research intelligence — not procurement advice or a site survey.",
    scoreComposition: "HOW THIS SCORE WAS COMPUTED",
    scoreCompositionSub:
      "Model v0.4 two-layer breakdown (Conditions fixed · Mitigation actionable) before hard caps. Full formula on the methodology page.",
    scoreLayersLabel: "TWO-LAYER BREAKDOWN",
    scoreLayersSub: "Conditions are fixed site attributes. Mitigation reflects operator choices.",
    layerConditions: "Site Conditions",
    layerMitigation: "Mitigation Quality",
    layerFixed: "fixed",
    layerActionable: "actionable",
    pointsEarned: "earned",
    scoreRangeLabel: "Score range",
    provenanceCatalog: "based on catalog data",
    provenanceOperator: "includes operator-reported inputs",
    leversLabel: "WHAT WOULD CHANGE THIS SCORE",
    leversSub: "Top actionable levers — Layer B only. Conditions do not change.",
    leversEmpty: "No Layer-B lever would raise this score under the current profile.",
    leverDelta: "+",
    evidenceContextLabel: "EVIDENCE CONTEXT — EXCLUDED FROM SCORE",
    evidenceContextSub:
      "EU-DEM terrain, weather notes, and infrastructure reach are shown as adjacent evidence. They are not blended into the 0–100 Signature.",
    evidenceContextLink: "Open evidence chain →",
    whatThisMeans: "What this means →",
    scoreRawSum: "Raw sum",
    scoreFinal: "Final score",
    scoreCaps: "Hard caps applied",
    scoreNoCaps: "No hard caps applied",
    methodologyLink: "Full scoring methodology →",
    componentRedundancy: "Redundancy (documented catalog paths)",
    componentLatitude: "Site conditions",
    componentProfile: "Profile–autonomy alignment",
    componentConfidence: "Provider catalog confidence",
    riskFactors: "RISK FACTORS",
    redundancyGaps: "REDUNDANCY GAPS",
    scoreImpact: "↓ SCORE IMPACT",
    connectivityOptions: "CONNECTIVITY OPTIONS",
    noRankedBackup:
      "All catalog paths already selected — no additional ranked backup in this prototype.",
    confidence: "CATALOG CONFIDENCE",
    confidenceClarify:
      "Confidence reflects confidence in the assessment/data basis, not guaranteed service availability.",
    latency: "LATENCY (REFERENCE) ",
    reliability: "RELIABILITY (MODEL COMMENTARY) ",
    hardware: "HARDWARE ",
    orbitalDisclaimer:
      "Orbital-class notes are reference / model commentary based on publicly available industry information — not official provider specifications, measured site performance, SLAs, or an endorsement. GRYPS has no commercial relationship with the providers listed.",
    provenanceLabel: "PROVENANCE",
    provenanceScoringModel: "Resilience Score",
    provenanceScoringModelValue: `${SCORING_MODEL_LABEL} (${SCORING_ENGINE_DISPLAY}) — reproducible score, grade, risks, and ranks`,
    provenanceCommentary: "Recommendation text",
    provenanceCommentaryValue: `${RECOMMENDATION_AI_LABEL} — optional prose polish; never changes numbers. Not live telemetry or a provider commitment`,
    provenanceRealDataSources: "Reference data",
    provenanceBittimittari:
      "Bittimittari (Traficom, Finland) — municipality-level broadband speed/latency, CC BY 4.0",
    provenanceEuDem:
      "EU-DEM (Copernicus/EEA) — 25m resolution elevation data, accessed via OpenTopoData",
    provenanceDate: "Assessment date",
    provenanceModelVersion: "Model version",
    provenanceInputHash: "Input hash",
    provenanceNotLive: "Illustrative / not live constellation data",
    provenanceConfidence: "Confidence",
    provenanceConfidenceValue:
      "Assessment/data-basis confidence — not probability of service availability",
    terrainExplain:
      "Terrain score is independent of the Resilience Score: higher variance in a ~5 km EU-DEM sample reduces this evidence score. It is not blended into the 0–100 Signature.",
    shareLink: "Copy shareable link",
    shareCopied: "Link copied",
    tabOverview: "Overview",
    tabRisks: "Risks",
    tabOptions: "Options",
    tabEvidence: "Evidence",
    tabMethod: "Method",
    tabCompliance: "Continuity",
    whyBtn: "Why?",
    overviewStrongest: "Strongest factor",
    overviewGap: "Primary gap",
    overviewAction: "Recommended action",
    overviewRec: "Top recommendation",
    drawerCalc: "Calculation",
    drawerData: "Data basis",
    drawerResearch: "Research & method",
    evidenceNotesLink: "Evidence notes →",
    nextStepsLabel: "NEXT STEPS",
    saveWorkspace: "Save to Assessments",
    redundancyTiers: "REDUNDANCY OPTIONS (COST-TIERED)",
    tierEssential: "Essential",
    tierStandard: "Standard",
    tierDefense: "Defense-in-depth",
    whyConfidence: "WHY THIS RANKING",
    elevationField: "ELEVATION / SKY VIEW ",
    coverageField: "COVERAGE (MODEL) ",
    failoverField: "FAILOVER SWITCHING (MODEL) ",
    provenanceNote: `Resilience Score (${SCORING_MODEL_LABEL}): deterministic score, grade, risks, and ranks. Recommendation text (${RECOMMENDATION_AI_LABEL}): optional prose polish only. Reference data (EU-DEM / Bittimittari) is separate and not blended into the Signature score.`,
    modelBadge: `${SCORING_MODEL_LABEL} · deterministic`,
    aiDisclosure:
      "Scores are computed by a deterministic model. Some interpretation text is AI-assisted when enabled, and Mimir is an AI chatbot.",
    aiAssistedLabel: RECOMMENDATION_AI_LABEL,
    art50: "EU AI Act Art. 50",
    generated: "Generated",
    printAttr: "GRYPS · Connectivity resilience · gryps.vercel.app",
    measured: "measured",
    medianDownload: "Mbit/s median download",
    medianLatency: "ms median latency",
    measurements: "measurements",
    elevation: "m elevation",
    variance: "m variance across a ~5km sample",
    noDataFor: "no data for",
  },
  fi: {
    downloadPdf: "Lataa PDF",
    exportMarkdown: "Vie markdown",
    rerun: "Aja uudelleen Advisorissa",
    resilienceScore: "RESILIENSSIPISTEET",
    resilienceSignature: "RESILIENCE SIGNATURE",
    modelGenerated:
      "Deterministinen malli v0.4 — havainnollistava tutkimustulos, ei kattavuustakuuta",
    scoreAuthority: "Deterministinen malli v0.4",
    recommendationAuthority: "Tekoälyavusteinen tulkinta",
    assessmentInputs: "ARVIOINNIN SYÖTTEET",
    assessmentSub: "Tämän pisteytysajon deterministiset parametrit.",
    coordinates: "KOORDINAATIT",
    sector: "TOIMIALA",
    autonomy: "AUTONOMIATASO",
    criticality: "KRIITTISYYS",
    currentSetup: "NYKYINEN KOKOONPANO",
    notSpecified: "Ei ilmoitettu",
    stricter: "tiukempi kynnys käytössä",
    realData: "VIITEDATA",
    realDataSub:
      "Lähteisiin perustuvat kolmannen osapuolen aineistot — ei tekoälyn tuottamia, eikä sekoitettu yllä olevaan Resilience-pisteeseen. Koosteinen viiteluku on tallennettu heuristiikka. Tässä repossa ei ole sarakkeen kirjoittajaa, joten sitä ei merkitä MEASURED-tunnisteella.",
    realWorldGap: "Todellinen kuilu (55 %)",
    terrainPenalty: "Maastorangaistus (45 %)",
    bittiNA: "Ei saatavilla — Bittimittari (Traficom) kattaa vain Suomen",
    demNA: "Ei saatavilla — EU-DEM:ssä on aukko tällä sijainnilla (todennäköisesti avovettä).",
    sources:
      "Todellinen nopeus: Bittimittari (Traficom), CC BY 4.0 · Maasto: Copernicus-data ja EU:n rahoittama tieto — EU-DEM-kerrokset.",
    complianceLabel: "JATKUVUUSKYSYMYKSET",
    complianceNis2: "NIS2 / kyberturvallisuuslaki — jatkuvuus ja varayhteydet",
    complianceCer: "CER — kriittisen toimijan jatkuvuuskysymykset",
    compliancePass: "OSITTAIN",
    complianceFail: "AUKKO",
    complianceUnknown: "TUNTEMATON",
    complianceNote:
      "Nämä ovat jatkuvuuskysymyksiä, eivät oikeudellinen tai NIS2/CER-ratkaisu. Signature ei ole sertifiointi.",
    recommendation: "SUOSITUS",
    recommendationNote:
      "Tekoälyavusteinen tulkinta deterministisestä arviosta (valinnainen proosan viimeistely). Ei muuta pistettä, arvosanaa, riskejä eikä sijoituksia. Ei live-verkon mittaus eikä toimittajan SLA.",
    intelligenceLabel: "ADVISOR-SUOSITUS",
    intelligenceSub:
      "Rakenteinen päätöstuki — paras sopivuus, luottamus, kompromissit ja vaihtoehdot tälle tehtävälle.",
    primaryReason: "Pääsyy",
    secondaryReasons: "Huomioi myös",
    tradeOffs: "Keskeiset kompromissit",
    bestIf: "Paras jos…",
    considerIf: "Harkitse {provider} jos",
    confidenceLevel: "Katalogiluottamus",
    topProviders: "Parhaat toimittajat",
    comparisonLabel: "TOIMITTAJAVERTAILU",
    comparisonSub: "Tiiviit mallikaistat kärkivaihtoehdoille — ei live-RF-mittauksia.",
    colCoverage: "Kattavuus",
    colLatency: "Latenssi",
    colResilience: "Resilienssi",
    colHardware: "Laitteisto",
    colBestFor: "Paras kun",
    bandHigh: "Korkea",
    bandMedium: "Keskitaso",
    bandLow: "Matala",
    hardwareNote:
      "Laitteistokaista: Korkea = monimutkaisempi / vaativampi; Matala = yksinkertaisempi kit.",
    prioritiesApplied: "Tehtävän prioriteetit",
    scoreExplainLabel: "PISTEET SELITYKSINEEN",
    scoreExplainSub: "Kukin pääkomponentti läpinäkyvällä mallikommentilla.",
    overallResilience: "Resilienssi",
    evidenceLabel: "NÄYTTÖKETJU",
    evidenceSub: "Tutkimus → data → pisteytys → suositus. Tämän Signaturen attribuutio.",
    evidenceTheme: "Ympäristö",
    evidenceConfidence: "Arviointiluottamus",
    evidenceFreshness: "Datan tuoreus",
    evidenceAssumptions: "Oletukset",
    evidenceLimitations: "Rajoitteet",
    evidenceSources: "Lähteet ja attribuutio",
    evidenceResearch: "Tutkimusviitteet",
    evidenceMethod: "Menetelmä",
    evidenceIndicative: "Suuntaa-antava tutkimusäly — ei hankintaneuvontaa eikä paikkamitasta.",
    scoreComposition: "MITEN TÄMÄ PISTE LASKETTIIN",
    scoreCompositionSub:
      "Mallin v0.4 kaksikerroksinen jako (Olosuhteet kiinteät · Lievennys hallittavissa) ennen kovia kattoja. Täysi kaava menetelmäsivulla.",
    scoreLayersLabel: "KAKSIKERROKSINEN JAKO",
    scoreLayersSub:
      "Olosuhteet ovat kiinteitä paikkatietoja. Lievennys heijastaa operaattorin valintoja.",
    layerConditions: "Paikan olosuhteet",
    layerMitigation: "Lievennyksen laatu",
    layerFixed: "kiinteä",
    layerActionable: "hallittavissa",
    pointsEarned: "ansaittu",
    scoreRangeLabel: "Pisteväli",
    provenanceCatalog: "perustuu katalogidataan",
    provenanceOperator: "sisältää operaattorin ilmoittamia syötteitä",
    leversLabel: "MIKÄ MUUTTAISI TÄTÄ PISTETTÄ",
    leversSub: "Kolme tärkeintä vipua — vain Lievennys-kerros. Olosuhteet eivät muutu.",
    leversEmpty: "Mikään Lievennys-kerroksen vipu ei nostaisi pistettä nykyisellä profiililla.",
    leverDelta: "+",
    evidenceContextLabel: "NÄYTTÖKONTEKSTI — EI SISÄLLY PISTEESEEN",
    evidenceContextSub:
      "EU-DEM-maasto, säämuistiinpanot ja infrastruktuurin ulottuvuus näytetään viereisenä näyttönä. Niitä ei sekoiteta 0–100 Signatureen.",
    evidenceContextLink: "Avaa näyttöketju →",
    whatThisMeans: "Mitä tämä tarkoittaa →",
    scoreRawSum: "Raakasumma",
    scoreFinal: "Lopullinen pistemäärä",
    scoreCaps: "Käytetyt kovat katot",
    scoreNoCaps: "Ei kovia kattoja",
    methodologyLink: "Täysi pisteytysmenetelmä →",
    componentRedundancy: "Redundanssi (dokumentoidut hakemistopolut)",
    componentLatitude: "Paikan olosuhteet",
    componentProfile: "Profiili–autonomia -linjaus",
    componentConfidence: "Toimittajan hakemistoluottamus",
    riskFactors: "RISKITEKIJÄT",
    redundancyGaps: "REDUNDANSSIAUKOT",
    scoreImpact: "↓ VAIKUTUS PISTEISIIN",
    connectivityOptions: "YHTEYSVAIHTOEHDOT",
    noRankedBackup:
      "Kaikki katalogipolut on jo valittu — tässä prototyypissä ei ole muuta varmistuspolkua.",
    confidence: "KATALOGILUOTTAMUS",
    confidenceClarify:
      "Luottamus kuvaa arvioinnin/dataperustan varmuutta, ei palvelun saatavuustakuuta.",
    latency: "LATENSSI (VIITE) ",
    reliability: "LUOTETTAVUUS (MALLIKOMMENTTI) ",
    hardware: "LAITTEISTO ",
    orbitalDisclaimer:
      "Rataluokan huomiot ovat viite- / mallikommenttia julkisesta toimialatiedosta — eivät virallisia toimittajamäärityksiä, mitattua kohdesuorituskykyä, SLA:ita tai suosituksia. GRYPS:llä ei ole kaupallista suhdetta listattuihin toimittajiin.",
    provenanceLabel: "ALKUPERÄ",
    provenanceScoringModel: "Resilience-pisteet",
    provenanceScoringModelValue: `Deterministinen malli v0.4 (${SCORING_ENGINE_DISPLAY}) — toistettava piste, arvosana, riskit ja sijoitukset`,
    provenanceCommentary: "Suositusteksti",
    provenanceCommentaryValue:
      "Tekoälyavusteinen tulkinta — valinnainen proosan viimeistely; ei muuta lukuja. Ei live-telemetriaa eikä toimittajan sitoumusta",
    provenanceRealDataSources: "Viitedata",
    provenanceBittimittari:
      "Bittimittari (Traficom, Suomi) — kunta-tason laajakaistan nopeus/latenssi, CC BY 4.0",
    provenanceEuDem: "EU-DEM (Copernicus/EEA) — 25 m korkeustieto, OpenTopoData",
    provenanceDate: "Arviointipäivä",
    provenanceModelVersion: "Malliversio",
    provenanceInputHash: "Syötehash",
    provenanceNotLive: "Havainnollistava / ei live-konstellaatiodataa",
    provenanceConfidence: "Luottamus",
    provenanceConfidenceValue:
      "Arvioinnin/dataperustan luottamus — ei palvelun saatavuuden todennäköisyys",
    terrainExplain:
      "Maastopiste on riippumaton Resilience-pisteestä: suurempi vaihtelu ~5 km EU-DEM-otoksessa laskee tätä näyttöpistettä. Sitä ei sekoiteta 0–100 Signatureen.",
    shareLink: "Kopioi jaettava linkki",
    shareCopied: "Linkki kopioitu",
    tabOverview: "Yhteenveto",
    tabRisks: "Riskit",
    tabOptions: "Vaihtoehdot",
    tabEvidence: "Näyttö",
    tabMethod: "Menetelmä",
    tabCompliance: "Jatkuvuus",
    whyBtn: "Miksi?",
    overviewStrongest: "Vahvin tekijä",
    overviewGap: "Pääaukko",
    overviewAction: "Suositeltu toimenpide",
    overviewRec: "Pääsuositus",
    drawerCalc: "Laskenta",
    drawerData: "Dataperusta",
    drawerResearch: "Tutkimus ja menetelmä",
    evidenceNotesLink: "Näyttömuistiinpanot →",
    nextStepsLabel: "SEURAAVAT ASKELEET",
    saveWorkspace: "Tallenna Arvioihin",
    redundancyTiers: "REDUNDANSSIVAIHTOEHDOT (KUSTANNUSTASOT)",
    tierEssential: "Välttämätön",
    tierStandard: "Standardi",
    tierDefense: "Monitasoinen suojaus",
    whyConfidence: "MIKSI TÄMÄ SIJOITUS",
    elevationField: "KORKEUS / TAIVASNÄKYMÄ ",
    coverageField: "KATTAVUUS (MALLI) ",
    failoverField: "FAILOVER-VAIHTO (MALLI) ",
    provenanceNote:
      "Resilience-pisteet (deterministinen malli v0.4): toistettava piste, arvosana, riskit ja sijoitukset. Suositusteksti (tekoälyavusteinen tulkinta): vain valinnainen proosan viimeistely. Viitedata (EU-DEM / Bittimittari) on erillinen eikä sekoitu Signature-pisteeseen.",
    modelBadge: "Deterministinen malli v0.4 · deterministinen",
    aiDisclosure:
      "Pisteet laskee deterministinen malli. Osa tulkintatekstistä on tekoälyavusteista kun se on käytössä, ja Mimir on tekoälychatbot.",
    aiAssistedLabel: "Tekoälyavusteinen tulkinta",
    art50: "EU AI Act Art. 50",
    generated: "Luotu",
    printAttr: "GRYPS · Connectivity resilience · gryps.vercel.app",
    measured: "mitattu",
    medianDownload: "Mbit/s mediaanilataus",
    medianLatency: "ms mediaanilatenssi",
    measurements: "mittausta",
    elevation: "m korkeus",
    variance: "m vaihtelu ~5 km otoksessa",
    noDataFor: "ei dataa kohteelle",
  },
} as const;

type UiCopy = (typeof UI)[UiLang];

function AssessmentInputsPanel({
  input,
  t,
  lang,
}: {
  input: AssessmentInputs;
  t: UiCopy;
  lang: UiLang;
}) {
  const strictAutonomy = input.autonomy_level === "autonomous" || input.autonomy_level === "mixed";
  const strictCriticality =
    input.operation_criticality === "safety-critical" || input.operation_criticality === "high";
  const priorityLabels = (input.priorities ?? [])
    .map((id) => PRIORITY_LABELS[id as AdvisorPriorityId]?.[lang] ?? id)
    .join(" · ");

  const rows: { label: string; value: string; note?: string }[] = [
    ...(input.lat != null && input.lng != null
      ? [{ label: t.coordinates, value: `${input.lat.toFixed(2)}°N · ${input.lng.toFixed(2)}°E` }]
      : []),
    { label: t.sector, value: input.sector },
    {
      label: t.autonomy,
      value: input.autonomy_level,
      note: strictAutonomy ? t.stricter : undefined,
    },
    {
      label: t.criticality,
      value: input.operation_criticality,
      note: strictCriticality ? t.stricter : undefined,
    },
    {
      label: t.currentSetup,
      value: input.current_setup?.trim() ? input.current_setup : t.notSpecified,
    },
    ...(priorityLabels ? [{ label: t.prioritiesApplied, value: priorityLabels }] : []),
    {
      label: lang === "fi" ? "Tuntematon tällä ajolla" : "Unknown on this run",
      value:
        lang === "fi"
          ? "Maa-asema, sähkö, runkoyhteys ja polkujen riippumattomuus. Katselmus tarvitaan."
          : "Ground segment, power, backhaul, and whether paths fail independently. A survey would be needed.",
    },
  ];

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          marginBottom: 4,
        }}
      >
        {t.assessmentInputs}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 14,
        }}
      >
        {t.assessmentSub}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                flexShrink: 0,
              }}
            >
              {row.label}
            </span>
            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                color: "var(--text)",
                textAlign: "right",
              }}
            >
              {row.value}
              {row.note && (
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--accent-amber)",
                    marginLeft: 8,
                  }}
                >
                  ↑ {row.note}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function componentLabel(id: string, t: UiCopy): string {
  if (id === "redundancy") return t.componentRedundancy;
  if (id === "latitude") return t.componentLatitude;
  if (id === "operational_profile") return t.componentProfile;
  if (id === "provider_confidence") return t.componentConfidence;
  return id;
}

function bandLabel(band: string, t: UiCopy): string {
  if (band === "High") return t.bandHigh;
  if (band === "Medium") return t.bandMedium;
  if (band === "Low") return t.bandLow;
  return band;
}

function layerBandLabel(band: string, lang: UiLang): string {
  return localizeBand(band, lang);
}

function LeversPanel({
  levers,
  t,
  lang,
  bordered = true,
}: {
  levers: ScoreLever[];
  t: UiCopy;
  lang: UiLang;
  bordered?: boolean;
}) {
  return (
    <div
      className={bordered ? "gryps-levers-panel" : "gryps-levers-panel gryps-levers-panel--inline"}
    >
      {bordered && <TypeLabel kind="MODELLED" />}
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          marginBottom: 6,
        }}
      >
        {t.leversLabel}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 11,
          color: "var(--text-muted)",
          marginBottom: 10,
          lineHeight: 1.5,
        }}
      >
        {t.leversSub}
      </p>
      {levers.length === 0 ? (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text-muted)",
            lineHeight: 1.5,
          }}
        >
          {t.leversEmpty}
        </p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {levers.map((lever) => (
            <li
              key={`${lever.label}-${lever.delta}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "baseline",
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text)",
              }}
            >
              <span>{localizeLeverLabel(lever.label, lang)}</span>
              <span
                style={{
                  fontFamily: "var(--font-data)",
                  fontWeight: 700,
                  color: "var(--accent-green)",
                  flexShrink: 0,
                }}
              >
                {t.leverDelta}
                {lever.delta}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ScoreCompositionPanel({
  composition,
  explanations,
  overall,
  t,
  lang,
  onJumpEvidence,
}: {
  composition: ScoreComposition;
  explanations?: ScoreExplanation[];
  overall?: string;
  t: UiCopy;
  lang: UiLang;
  onJumpEvidence?: () => void;
}) {
  const byId = new Map((explanations ?? []).map((e) => [e.id, e]));
  const [openId, setOpenId] = useState<string | null>(null);
  const openComp = composition.components.find((c) => c.id === openId) ?? null;
  const openExpl = openId ? byId.get(openId) : undefined;
  const layers = composition.layers ?? [];
  const levers = composition.levers ?? [];
  const range = composition.confidence_range;

  return (
    <div
      id="score-composition"
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <TypeLabel kind="MODELLED" />
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          marginBottom: 4,
        }}
      >
        {explanations?.length ? t.scoreExplainLabel : t.scoreComposition}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 14,
          lineHeight: 1.5,
        }}
      >
        {explanations?.length ? t.scoreExplainSub : t.scoreCompositionSub}
      </p>
      {overall && (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text)",
            lineHeight: 1.6,
            marginBottom: 14,
            padding: "10px 12px",
            backgroundColor: "var(--surface2)",
            borderRadius: 6,
            border: "1px solid var(--border)",
          }}
        >
          <TypeLabel kind="ILLUSTRATIVE" />
          {localizeOverallScoreExplanation(overall, lang)}
        </p>
      )}

      {layers.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 8,
            }}
          >
            {t.scoreLayersLabel}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 11,
              color: "var(--text-muted)",
              marginBottom: 10,
              lineHeight: 1.5,
            }}
          >
            {t.scoreLayersSub}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {layers.map((layer) => {
              const pct =
                layer.max > 0 ? Math.max(0, Math.min(100, (layer.points / layer.max) * 100)) : 0;
              return (
                <div key={layer.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontSize: 13,
                        color: "var(--text)",
                        fontWeight: 700,
                      }}
                    >
                      {layer.id === "conditions" ? t.layerConditions : t.layerMitigation}
                      {" · "}
                      {layerBandLabel(layer.band, lang)}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-data)",
                        fontSize: 11,
                        color: "var(--text-muted)",
                      }}
                    >
                      {layer.points}/{layer.max} {t.pointsEarned}
                      {" · "}
                      {layer.fixed ? t.layerFixed : t.layerActionable}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 6,
                      backgroundColor: "var(--surface2)",
                      borderRadius: 3,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        backgroundColor:
                          layer.id === "conditions" ? "var(--accent-blue)" : "var(--accent-cyan)",
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {range && (
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 11,
                color: "var(--text-muted)",
                marginTop: 12,
              }}
            >
              {t.scoreRangeLabel}: {range.low}–{range.high}
              {" · "}
              {range.provenance === "catalog" ? t.provenanceCatalog : t.provenanceOperator}
            </p>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 14 }}>
        {composition.components.map((c) => {
          const pct = c.max > 0 ? Math.max(0, Math.min(100, (c.points / c.max) * 100)) : 0;
          const expl = byId.get(c.id);
          return (
            <div key={c.id}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 4,
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 12,
                    color: "var(--text)",
                    fontWeight: 600,
                  }}
                >
                  {componentLabel(c.id, t)} — {c.points}/{c.max}
                </span>
                <button type="button" className="gryps-why-btn" onClick={() => setOpenId(c.id)}>
                  {t.whyBtn}
                </button>
              </div>
              <div
                style={{
                  height: 4,
                  backgroundColor: "var(--surface2)",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    backgroundColor: "var(--accent-cyan)",
                    borderRadius: 2,
                  }}
                />
              </div>
              {expl?.explanation && (
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    lineHeight: 1.55,
                    marginTop: 6,
                  }}
                >
                  {localizeScoreExplanation(expl.explanation, lang)}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          paddingTop: 12,
          borderTop: "1px solid var(--border)",
          marginBottom: 12,
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
              marginBottom: 2,
            }}
          >
            {t.scoreRawSum}
          </p>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 14,
              fontWeight: 700,
              color: "var(--text)",
            }}
          >
            {composition.raw_sum}
          </p>
        </div>
        <div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
              marginBottom: 2,
            }}
          >
            {t.scoreFinal}
          </p>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 14,
              fontWeight: 700,
              color: "var(--text)",
            }}
          >
            {composition.final_score}
          </p>
        </div>
      </div>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 11,
          color: "var(--text-dim)",
          lineHeight: 1.5,
        }}
      >
        {composition.caps_applied.length
          ? `${t.scoreCaps}: ${composition.caps_applied.join(", ")}`
          : t.scoreNoCaps}
      </p>

      <LeversPanel levers={levers} t={t} lang={lang} bordered={false} />

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--border)",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 6,
          }}
        >
          {t.evidenceContextLabel}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            color: "var(--text-muted)",
            lineHeight: 1.5,
            marginBottom: 8,
          }}
        >
          {t.evidenceContextSub}
        </p>
        {onJumpEvidence ? (
          <button
            type="button"
            onClick={onJumpEvidence}
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--accent-blue)",
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
          >
            {t.evidenceContextLink}
          </button>
        ) : (
          <Link
            href="/methodology"
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--accent-blue)",
            }}
          >
            {t.methodologyLink}
          </Link>
        )}
      </div>

      <Link
        href="/methodology"
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--accent-blue)",
          marginTop: 10,
          display: "inline-block",
        }}
      >
        {t.methodologyLink}
      </Link>

      <IntelligenceDrawer
        open={!!openComp}
        title={
          openComp ? `${componentLabel(openComp.id, t)} — ${openComp.points}/${openComp.max}` : ""
        }
        onClose={() => setOpenId(null)}
      >
        <TypeLabel kind="MODELLED" />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 6,
          }}
        >
          {t.drawerCalc}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text)",
            lineHeight: 1.6,
            marginBottom: 14,
          }}
        >
          {openExpl?.explanation
            ? localizeScoreExplanation(openExpl.explanation, lang)
            : `${openComp?.points ?? 0} / ${openComp?.max ?? 0}`}
        </p>
        <TypeLabel kind="DERIVED" />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 6,
          }}
        >
          {t.drawerData}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text-muted)",
            lineHeight: 1.6,
            marginBottom: 14,
          }}
        >
          {openComp ? `${openComp.points}/${openComp.max} · ${composition.final_score} final` : "—"}
        </p>
        <TypeLabel kind="RESEARCH" />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 6,
          }}
        >
          {t.drawerResearch}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link
            href="/methodology"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--accent-blue)",
              textDecoration: "none",
            }}
          >
            {t.methodologyLink}
          </Link>
          <Link
            href="/knowledge"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--accent-blue)",
              textDecoration: "none",
            }}
          >
            {t.evidenceNotesLink}
          </Link>
        </div>
      </IntelligenceDrawer>
    </div>
  );
}

function IntelligencePanel({
  intelligence,
  t,
  lang,
}: {
  intelligence: AdvisorIntelligence;
  t: UiCopy;
  lang: UiLang;
}) {
  const rec = intelligence.recommendation;
  const band = bandLabel(rec.confidenceBand, t);
  return (
    <div
      style={{
        backgroundColor: "rgba(79,168,255,0.06)",
        border: "1px solid rgba(79,168,255,0.2)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <TypeLabel kind="ILLUSTRATIVE" />
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--accent-blue)",
          letterSpacing: "0.12em",
          marginBottom: 4,
        }}
      >
        {t.intelligenceLabel}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 12,
          lineHeight: 1.5,
        }}
      >
        {t.intelligenceSub}
      </p>

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 16,
          fontWeight: 700,
          color: "var(--text)",
          lineHeight: 1.45,
          marginBottom: 8,
        }}
      >
        {localizeHeadline(rec.headline, lang)}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        <span
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--accent-blue)",
            border: "1px solid rgba(79,168,255,0.35)",
            borderRadius: 4,
            padding: "3px 8px",
          }}
        >
          {t.confidenceLevel}: {band} ({rec.confidence}%)
        </span>
        {rec.priorities_applied.length > 0 && (
          <span
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--text-muted)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              padding: "3px 8px",
            }}
          >
            {t.prioritiesApplied}:{" "}
            {rec.priorities_applied
              .map((p) => PRIORITY_LABELS[p as AdvisorPriorityId]?.[lang] ?? p.replace(/_/g, " "))
              .join(", ")}
          </span>
        )}
      </div>

      <div style={{ marginBottom: 12 }}>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 4,
          }}
        >
          {t.primaryReason}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text)",
            lineHeight: 1.6,
          }}
        >
          {localizeRecommendationWhy(rec.primary_reason, lang)}
        </p>
      </div>

      {rec.secondary_reasons.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.secondaryReasons}
          </p>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {rec.secondary_reasons.map((s, i) => (
              <li
                key={i}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                  marginBottom: 4,
                }}
              >
                {localizeSecondaryReason(s, lang)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {rec.trade_offs.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.tradeOffs}
          </p>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {rec.trade_offs.map((s, i) => (
              <li
                key={i}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                  marginBottom: 4,
                }}
              >
                {localizeTradeOff(s, lang)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {rec.best_if.length > 0 && (
        <div
          style={{
            marginTop: 4,
            paddingTop: 12,
            borderTop: "1px solid rgba(79,168,255,0.2)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
            }}
          >
            {t.bestIf}
          </p>
          {rec.best_if.map((alt, i) => (
            <p
              key={i}
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text)",
                lineHeight: 1.55,
              }}
            >
              <span style={{ fontWeight: 700, color: "var(--accent-blue)" }}>
                {t.considerIf.replace("{provider}", alt.provider)}:
              </span>{" "}
              {localizeBestIfCondition(alt.condition, lang)}.
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function EvidencePanel({
  evidence,
  t,
  lang,
}: {
  evidence: EvidencePackage;
  t: UiCopy;
  lang: UiLang;
}) {
  const band = bandLabel(evidence.confidence.band, t);
  const sourceById = new Map(evidence.sources.map((s) => [s.id, s]));

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <TypeLabel kind="RESEARCH" />
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          marginBottom: 4,
        }}
      >
        {t.evidenceLabel}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 14,
          lineHeight: 1.5,
        }}
      >
        {t.evidenceSub}
      </p>

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          color: "var(--text)",
          lineHeight: 1.6,
          marginBottom: 14,
        }}
      >
        {localizeEvidenceMethodology(evidence.methodology_summary, lang)}
      </p>

      <div style={{ marginBottom: 8 }}>
        <TypeLabel kind="DERIVED" />
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
            borderRadius: 4,
            padding: "3px 8px",
          }}
        >
          {t.evidenceTheme}: {localizeEvidenceTheme(evidence.environment_theme, lang)}
        </span>
        <span
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--accent-blue)",
            border: "1px solid rgba(79,168,255,0.35)",
            borderRadius: 4,
            padding: "3px 8px",
          }}
        >
          {t.evidenceConfidence}: {band} ({evidence.confidence.score}%)
        </span>
      </div>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 16,
        }}
      >
        {localizeEvidenceRationale(evidence.confidence.rationale, lang)}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 0, marginBottom: 18 }}>
        {evidence.chain.map((step, i) => (
          <div
            key={step.id}
            style={{
              display: "grid",
              gridTemplateColumns: "28px 1fr",
              gap: 10,
              paddingBottom: i < evidence.chain.length - 1 ? 14 : 0,
              marginBottom: i < evidence.chain.length - 1 ? 0 : 0,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "var(--surface2)",
                  border: "1px solid var(--accent-cyan)",
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--accent-cyan)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {i + 1}
              </div>
              {i < evidence.chain.length - 1 && (
                <div
                  style={{
                    width: 1,
                    flex: 1,
                    minHeight: 12,
                    backgroundColor: "var(--border)",
                    marginTop: 4,
                  }}
                />
              )}
            </div>
            <div style={{ paddingBottom: i < evidence.chain.length - 1 ? 4 : 0 }}>
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--accent-cyan)",
                  letterSpacing: "0.08em",
                  marginBottom: 4,
                }}
              >
                {localizeEvidenceChainLabel(step.label, lang).toUpperCase()}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                }}
              >
                {localizeEvidenceChainSummary(step.summary, lang)}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--text-dim)",
                  marginTop: 4,
                }}
              >
                {step.sourceIds
                  .map((id) => {
                    const title = sourceById.get(id)?.title;
                    return title ? localizeEvidenceSourceTitle(title, lang) : title;
                  })
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}
        className="gryps-output-grid"
      >
        <div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 8,
            }}
          >
            {t.evidenceAssumptions}
          </p>
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {evidence.assumptions.map((a, i) => (
              <li
                key={i}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.5,
                  marginBottom: 4,
                }}
              >
                {localizeEvidenceAssumption(a, lang)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 8,
            }}
          >
            {t.evidenceLimitations}
          </p>
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {evidence.limitations.map((a, i) => (
              <li
                key={i}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.5,
                  marginBottom: 4,
                }}
              >
                {localizeEvidenceLimitation(a, lang)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{ marginBottom: 14, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 8,
          }}
        >
          {t.evidenceFreshness}
        </p>
        <dl style={{ display: "flex", flexDirection: "column", gap: 6, margin: 0 }}>
          {[
            ["Model", evidence.data_freshness.model],
            ["Catalog", evidence.data_freshness.catalog],
            ["Datasets", evidence.data_freshness.reference_datasets],
            ["Knowledge", evidence.data_freshness.knowledge],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <dt style={{ fontFamily: "var(--font-data)", fontSize: 9, color: "var(--text-dim)" }}>
                {localizeFreshnessKey(k, lang)}
              </dt>
              <dd
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  margin: 0,
                  textAlign: "right",
                }}
              >
                {localizeFreshnessValue(v, lang)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div style={{ marginBottom: 14 }}>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 8,
          }}
        >
          {t.evidenceSources}
        </p>
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {evidence.sources.map((s) => (
            <li
              key={s.id}
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 11,
                color: "var(--text-muted)",
                lineHeight: 1.55,
                marginBottom: 6,
              }}
            >
              {s.url ? (
                <Link href={s.url} style={{ color: "var(--accent-blue)", textDecoration: "none" }}>
                  {localizeEvidenceSourceTitle(s.title, lang)}
                </Link>
              ) : (
                <span style={{ color: "var(--text)" }}>
                  {localizeEvidenceSourceTitle(s.title, lang)}
                </span>
              )}
              {" — "}
              {localizeSourceAttribution(s.attribution, lang)}
              {s.freshness ? ` · ${localizeFreshnessValue(s.freshness, lang)}` : ""}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ marginBottom: 12 }}>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 8,
          }}
        >
          {t.evidenceResearch}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {evidence.research_links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--accent-blue)",
                border: "1px solid rgba(79,168,255,0.25)",
                borderRadius: 4,
                padding: "4px 8px",
                textDecoration: "none",
              }}
            >
              {localizeResearchLink(l.label, lang)}
            </Link>
          ))}
        </div>
      </div>

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 11,
          color: "var(--accent-amber)",
          lineHeight: 1.5,
          marginTop: 8,
        }}
      >
        {t.evidenceIndicative}
      </p>
      <Link
        href="/methodology"
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--accent-blue)",
          marginTop: 10,
          display: "inline-block",
        }}
      >
        {t.evidenceMethod} →
      </Link>
    </div>
  );
}

function ComparisonTable({ rows, t, lang }: { rows: ComparisonRow[]; t: UiCopy; lang: UiLang }) {
  if (!rows.length) return null;
  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
        overflowX: "auto",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          marginBottom: 4,
        }}
      >
        {t.comparisonLabel}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 14,
          lineHeight: 1.5,
        }}
      >
        {t.comparisonSub}
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                padding: "6px 8px",
                borderBottom: "1px solid var(--border)",
              }}
            />
            {rows.map((r) => (
              <th
                key={r.provider}
                style={{
                  textAlign: "left",
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--text)",
                  padding: "6px 8px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                {r.provider}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              ["coverage", t.colCoverage],
              ["latency", t.colLatency],
              ["resilience", t.colResilience],
              ["hardware", t.colHardware],
            ] as const
          ).map(([key, label]) => (
            <tr key={key}>
              <td
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--text-dim)",
                  padding: "8px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                {label}
              </td>
              {rows.map((r) => (
                <td
                  key={r.provider + key}
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 12,
                    color: "var(--text)",
                    padding: "8px",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {bandLabel(r[key], t)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--text-dim)",
                padding: "8px",
              }}
            >
              {t.colBestFor}
            </td>
            {rows.map((r) => (
              <td
                key={r.provider + "best"}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  padding: "8px",
                  lineHeight: 1.4,
                }}
              >
                {localizeBestFor(r.best_for, lang)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginTop: 10,
          lineHeight: 1.5,
        }}
      >
        {t.hardwareNote}
      </p>
    </div>
  );
}

// Real, measured data — deliberately separate from and never blended into the
// Resilience Signature score above. Two independent inputs:
// Bittimittari real-world speed/latency (Finland only — Traficom's dataset has
// no coverage outside Finland) and EU-DEM terrain variance (works globally).
// When Bittimittari doesn't apply (non-Finnish site, or a live ad-hoc query
// where no municipality can be resolved), this shows terrain only, clearly
// labeled as such — never a fabricated or interpolated real-world-gap number.
export type RealDataEvidence = {
  realDataScore: number;
  terrainPenaltyScore: number | null;
  elevationCenterM: number | null;
  elevationVarianceM: number | null;
  realWorldGapScore: number | null;
  municipality: string | null;
  bittimittariPeriod: string | null;
  bittimittariSampleCount: number | null;
  bittimittariMedianDownloadMbps: number | null;
  bittimittariMedianLatencyMs: number | null;
};

function RealDataEvidencePanel({
  data,
  t,
  lang = "en",
}: {
  data: RealDataEvidence;
  t: UiCopy;
  lang?: UiLang;
}) {
  const scoreColor =
    data.realDataScore >= 70
      ? "var(--accent-green)"
      : data.realDataScore >= 40
        ? "var(--accent-amber)"
        : "var(--accent-red)";
  const terrainOnly = data.realWorldGapScore == null;

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
          gap: 12,
        }}
      >
        <div>
          <TypeLabel kind="DERIVED" />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.12em",
            }}
          >
            {t.realData}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <span
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 20,
              fontWeight: 900,
              color: scoreColor,
            }}
          >
            {data.realDataScore}
          </span>
          {terrainOnly && (
            <p style={{ fontFamily: "var(--font-data)", fontSize: 8, color: "var(--text-dim)" }}>
              {lang === "fi" ? "vain maasto" : "terrain only"}
            </p>
          )}
        </div>
      </div>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginBottom: 14,
        }}
      >
        {t.realDataSub} The composite reference integer is a stored heuristic. This repository has
        no writer for that column, so it is not labelled MEASURED.
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 10,
          color: "var(--text-muted)",
          lineHeight: 1.6,
          marginBottom: 14,
        }}
      >
        {t.terrainExplain}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ borderLeft: "2px solid var(--border)", paddingLeft: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontWeight: 700,
                fontSize: 11,
                color: "var(--text)",
              }}
            >
              {t.realWorldGap}
            </span>
            <span style={{ fontFamily: "var(--font-data)", fontSize: 11, color: "var(--text)" }}>
              {data.realWorldGapScore ?? "—"}
            </span>
          </div>
          {data.realWorldGapScore != null ? (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 10,
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              {data.municipality} · {t.measured} {data.bittimittariMedianDownloadMbps?.toFixed(1)}{" "}
              {t.medianDownload}, {data.bittimittariMedianLatencyMs?.toFixed(0)}
              {t.medianLatency}({data.bittimittariSampleCount} {t.measurements},{" "}
              {data.bittimittariPeriod})
            </p>
          ) : (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 10,
                color: "var(--text-dim)",
                lineHeight: 1.6,
              }}
            >
              {t.bittiNA}
              {data.municipality === null ? "" : ` (${t.noDataFor} ${data.municipality})`}.
            </p>
          )}
        </div>

        <div style={{ borderLeft: "2px solid var(--border)", paddingLeft: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontWeight: 700,
                fontSize: 11,
                color: "var(--text)",
              }}
            >
              {t.terrainPenalty}
            </span>
            <span style={{ fontFamily: "var(--font-data)", fontSize: 11, color: "var(--text)" }}>
              {data.terrainPenaltyScore ?? "—"}
            </span>
          </div>
          {data.terrainPenaltyScore != null &&
          data.elevationCenterM != null &&
          data.elevationVarianceM != null ? (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 10,
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              {data.elevationCenterM.toFixed(0)}
              {t.elevation}, ±{data.elevationVarianceM.toFixed(1)}
              {t.variance}
            </p>
          ) : (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 10,
                color: "var(--text-dim)",
                lineHeight: 1.6,
              }}
            >
              {t.demNA}
            </p>
          )}
        </div>
      </div>

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 9,
          color: "var(--text-dim)",
          lineHeight: 1.6,
          marginTop: 12,
          paddingTop: 10,
          borderTop: "1px solid var(--border)",
        }}
      >
        {t.sources}
      </p>
    </div>
  );
}

type SigTab = "overview" | "risks" | "options" | "evidence" | "method" | "compliance";

function SigTabPanel({
  id,
  tab,
  printExpand,
  children,
}: {
  id: SigTab;
  tab: SigTab;
  printExpand: boolean;
  children: ReactNode;
}) {
  const active = tab === id;
  // Mount only the active tab on screen; expand all panels for Save as PDF / print.
  if (!active && !printExpand) return null;
  return (
    <div
      role="tabpanel"
      id={`gryps-sig-panel-${id}`}
      aria-labelledby={`gryps-sig-tab-${id}`}
      className={`gryps-sig-tab-panel${active || printExpand ? " is-active" : ""}`}
      hidden={!active && !printExpand}
    >
      {children}
    </div>
  );
}

export function ResilienceOutput({
  result,
  input,
  realData,
  lang = "en",
  siteLabel,
}: {
  result: AdvisoryResult;
  input?: AssessmentInputs;
  realData?: RealDataEvidence;
  lang?: UiLang;
  /** Optional place line for the hero, e.g. "Inari · 68.9°N". */
  siteLabel?: string;
}) {
  const t = UI[lang];
  const {
    resilience_signature: sig,
    risk_factors,
    redundancy_gaps,
    connectivity_options,
    recommendation,
    caveats,
    score_composition,
    intelligence,
    evidence,
  } = result;
  const gc = gradeColor(sig.grade);
  const gtc = gradeTextColor(sig.grade);
  const flags = computeComplianceFlags(result, input);
  const tiers = redundancyTiers(input);
  const issued = result.issuedAt ? new Date(result.issuedAt) : new Date();
  const dateLabel = issued.toLocaleDateString(lang === "fi" ? "fi-FI" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<SigTab>("overview");
  const [riskWhyOpen, setRiskWhyOpen] = useState(false);
  const [printExpand, setPrintExpand] = useState(false);

  useEffect(() => {
    const onBefore = () => setPrintExpand(true);
    const onAfter = () => setPrintExpand(false);
    window.addEventListener("beforeprint", onBefore);
    window.addEventListener("afterprint", onAfter);
    return () => {
      window.removeEventListener("beforeprint", onBefore);
      window.removeEventListener("afterprint", onAfter);
    };
  }, []);

  const strongest =
    score_composition?.components.reduce<(typeof score_composition.components)[number] | null>(
      (best, c) => {
        const ratio = c.max > 0 ? c.points / c.max : 0;
        const bestRatio = best && best.max > 0 ? best.points / best.max : -1;
        return ratio > bestRatio ? c : best;
      },
      null
    ) ?? null;
  const primaryGap = redundancy_gaps[0] ?? null;
  const actionLine =
    intelligence?.recommendation.headline ??
    (primaryGap
      ? lang === "fi"
        ? `Korjaa: ${localizeRiskLabel(primaryGap.label, lang)}`
        : `Address: ${primaryGap.label}`
      : recommendation);

  const placeLine =
    siteLabel ??
    (input?.lat != null
      ? `${input.lat.toFixed(1)}°N${input.lng != null ? ` · ${input.lng.toFixed(1)}°E` : ""}`
      : null);

  function copyShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    void navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handlePrint() {
    setPrintExpand(true);
    // Allow React to paint expanded panels before the print dialog.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  async function handleExportMarkdown() {
    if (!input) return;
    let next = result;
    if (!next.posture?.environment && input.lat != null && input.lng != null) {
      try {
        const res = await fetch(
          `/api/environment?lat=${encodeURIComponent(String(input.lat))}&lng=${encodeURIComponent(String(input.lng))}`
        );
        if (res.ok) {
          const environment = (await res.json()) as AdjacentEnvironment;
          if (environment?.weather && environment?.space_weather && next.posture) {
            next = { ...next, posture: applyAdjacentEnvironment(next.posture, environment) };
          }
        }
      } catch {
        /* keep posture without named series */
      }
    }
    const title = buildAssessmentTitle(input, next.resilience_signature.score, lang);
    const md = exportAssessmentMarkdown(
      {
        id: "signature",
        title,
        savedAt: next.issuedAt ?? new Date().toISOString(),
        depth: "full",
        inputs: input,
        result: next,
        environment: next.posture?.environment,
      },
      lang
    );
    downloadTextFile(`gryps-${slugifyTitle(title)}.md`, md);
  }

  const tabs: { id: SigTab; label: string }[] = [
    { id: "overview", label: t.tabOverview },
    { id: "risks", label: t.tabRisks },
    { id: "options", label: t.tabOptions },
    { id: "evidence", label: t.tabEvidence },
    { id: "method", label: t.tabMethod },
    { id: "compliance", label: t.tabCompliance },
  ];

  return (
    <div
      className="gryps-report-body"
      style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 8 }}
    >
      <div className="gryps-result-toolbar gryps-no-print">
        <div className="gryps-result-toolbar-actions">
          {input && <SaveToWorkspace inputs={input} result={result} lang={lang} hideNote />}
          <button type="button" onClick={copyShare} className="gryps-result-tool-btn">
            {copied ? t.shareCopied : t.shareLink}
          </button>
          <button type="button" onClick={handlePrint} className="gryps-result-tool-btn">
            <Download size={13} /> {t.downloadPdf}
          </button>
          {input && (
            <button
              type="button"
              onClick={() => void handleExportMarkdown()}
              className="gryps-result-tool-btn"
            >
              {t.exportMarkdown}
            </button>
          )}
          {input && (
            <Link
              href={advisorRerunHref(input)}
              className="gryps-result-tool-btn"
              style={{ textDecoration: "none" }}
            >
              {t.rerun}
            </Link>
          )}
        </div>
        {input && <p className="gryps-result-tool-note">{workspaceSaveNote(lang, false)}</p>}
      </div>

      <div
        className="gryps-signature-card"
        style={{
          backgroundColor: "var(--surface)",
          border: `1px solid ${gc}44`,
          borderRadius: 12,
          padding: "28px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 28, flexWrap: "wrap" }}>
          <div style={{ textAlign: "center", flexShrink: 0 }}>
            <div
              aria-label={`Resilience score ${sig.score} out of 100, grade ${sig.grade}. Grade scale: ${GRADE_BANDS_SUMMARY}.`}
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 64,
                fontWeight: 900,
                color: gtc,
                lineHeight: 1,
                letterSpacing: "-0.04em",
              }}
            >
              {sig.score}
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "var(--text-dim)",
                  marginLeft: 6,
                }}
              >
                / {sig.grade}
              </span>
            </div>
            <div
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--text-dim)",
                letterSpacing: "0.12em",
                marginTop: 8,
              }}
            >
              {t.resilienceSignature}
            </div>
            {score_composition?.confidence_range && (
              <div className="gryps-range-provenance">
                {score_composition.confidence_range.low}–{score_composition.confidence_range.high}
                {" · "}
                {score_composition.confidence_range.provenance === "catalog"
                  ? t.provenanceCatalog
                  : t.provenanceOperator}
              </div>
            )}
            {(() => {
              const caps = score_composition?.caps_applied?.length
                ? score_composition.caps_applied
                : result.caps_applied;
              const notice = caps?.length ? capNoticesLine(caps, lang) : null;
              return notice ? <p className="gryps-cap-notice">{notice}</p> : null;
            })()}
            {score_composition?.layers && score_composition.layers.length > 0 && (
              <div
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginTop: 6,
                  lineHeight: 1.45,
                  textAlign: "left",
                }}
              >
                {score_composition.layers.map((layer) => (
                  <div key={layer.id}>
                    {layer.id === "conditions" ? t.layerConditions : t.layerMitigation}:{" "}
                    {localizeBand(layer.band, lang)} ({layer.points}/{layer.max})
                  </div>
                ))}
              </div>
            )}
            <a
              href="#score-composition"
              onClick={(e) => {
                e.preventDefault();
                setTab("method");
                requestAnimationFrame(() => {
                  document.getElementById("score-composition")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                });
              }}
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--accent-blue)",
                marginTop: 8,
                display: "inline-block",
              }}
            >
              {t.whatThisMeans}
            </a>
          </div>
          <div
            className="gryps-signature-divider"
            style={{
              width: 1,
              alignSelf: "stretch",
              minHeight: 72,
              backgroundColor: "var(--border)",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 200 }}>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 15,
                fontWeight: 600,
                color: "var(--text)",
                lineHeight: 1.45,
                marginBottom: placeLine ? 6 : 14,
              }}
            >
              {localizeSignatureSummary(sig.summary, lang)}
            </p>
            {placeLine && (
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  marginBottom: 14,
                  letterSpacing: "0.02em",
                }}
              >
                {placeLine}
              </p>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 14,
              }}
            >
              {primaryGap && (
                <div>
                  <p
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 9,
                      color: "var(--text-dim)",
                      letterSpacing: "0.1em",
                      marginBottom: 4,
                    }}
                  >
                    {t.overviewGap}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontWeight: 700,
                      fontSize: 13,
                      color: "var(--text)",
                      lineHeight: 1.4,
                    }}
                  >
                    {localizeRiskLabel(primaryGap.label, lang)}
                  </p>
                </div>
              )}
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.1em",
                    marginBottom: 4,
                  }}
                >
                  {t.overviewAction}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: 13,
                    color: "var(--text)",
                    lineHeight: 1.4,
                  }}
                >
                  {intelligence?.recommendation.headline
                    ? localizeHeadline(intelligence.recommendation.headline, lang)
                    : actionLine}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            paddingTop: 4,
            borderTop: "1px solid var(--border)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
            }}
          >
            {t.modelBadge}
          </span>
          <span style={{ color: "var(--border2)" }}>·</span>
          <span
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.06em",
            }}
          >
            {t.provenanceDate}: {dateLabel}
          </span>
          <span style={{ color: "var(--border2)" }}>·</span>
          <span
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.06em",
            }}
          >
            {GRADE_BANDS_SUMMARY}
          </span>
        </div>
      </div>

      <p
        className="gryps-no-print"
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.08em",
          textAlign: "center",
        }}
      >
        {t.modelGenerated}
      </p>

      <div
        className="gryps-sig-tabs gryps-no-print"
        role="tablist"
        aria-label={lang === "fi" ? "Signaturen osiot" : "Signature sections"}
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            id={`gryps-sig-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`gryps-sig-panel-${item.id}`}
            className={`gryps-sig-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <SigTabPanel id="overview" tab={tab} printExpand={printExpand}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {result.posture && <SitePosturePanel posture={result.posture} lang={lang} />}
          {input && <SiteWhatIf input={input} lang={lang} />}
          {strongest && (
            <div
              style={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "14px 16px",
              }}
            >
              <TypeLabel kind="MODELLED" />
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--text-dim)",
                  letterSpacing: "0.1em",
                  marginBottom: 6,
                }}
              >
                {t.overviewStrongest}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "var(--text)",
                }}
              >
                {componentLabel(strongest.id, t)} — {strongest.points}/{strongest.max}
              </p>
            </div>
          )}

          <div
            style={{
              backgroundColor: "rgba(79,168,255,0.06)",
              border: "1px solid rgba(79,168,255,0.2)",
              borderRadius: 8,
              padding: "16px 20px",
            }}
          >
            <TypeLabel kind="ILLUSTRATIVE" />
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--accent-blue)",
                letterSpacing: "0.12em",
                marginBottom: 8,
              }}
            >
              {t.recommendation}
              {result.recommendation_ai ? ` · ${t.aiAssistedLabel}` : ""}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 14,
                color: "var(--text)",
                lineHeight: 1.7,
              }}
            >
              {localizeRecommendation(recommendation, lang)}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 11,
                color: "var(--text-dim)",
                lineHeight: 1.55,
                marginTop: 10,
              }}
            >
              {result.recommendation_ai
                ? t.recommendationNote
                : lang === "fi"
                  ? "Deterministisen arvioinnin malliteksti. Ei muuta pistettä, arvosanaa, riskejä tai sijoituksia."
                  : "Template wording from the deterministic assessment. Does not change score, grade, risks, or ranks."}
            </p>
          </div>

          {score_composition && (
            <LeversPanel levers={score_composition.levers ?? []} t={t} lang={lang} />
          )}

          <p
            className="gryps-no-print"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              lineHeight: 1.55,
            }}
          >
            {lang === "fi"
              ? "Avaa Riskit, Vaihtoehdot, Näyttö, Menetelmä tai Jatkuvuus syvempään analyysiin."
              : "Open Risks, Options, Evidence, Method, or Continuity for deeper analysis."}
          </p>
        </div>
      </SigTabPanel>

      <SigTabPanel id="risks" tab={tab} printExpand={printExpand}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
            <button type="button" className="gryps-why-btn" onClick={() => setRiskWhyOpen(true)}>
              {t.whyBtn}
            </button>
          </div>
          <div
            className="gryps-output-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            <div
              style={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 20px",
              }}
            >
              <TypeLabel kind="MODELLED" />
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--text-dim)",
                  letterSpacing: "0.12em",
                  marginBottom: 14,
                }}
              >
                {t.riskFactors}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {risk_factors.map((r, i) => {
                  const vivid = SEV_COLOR_VIVID[r.severity] ?? "#64748B";
                  const textColor = SEV_COLOR[r.severity] ?? "var(--text-muted)";
                  const Icon = SEV_ICON[r.severity] ?? AlertCircle;
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 10,
                        backgroundColor: `${vivid}14`,
                        border: `1px solid ${vivid}40`,
                        borderLeft: `3px solid ${vivid}`,
                        borderRadius: 6,
                        padding: "10px 12px",
                      }}
                    >
                      <Icon size={16} color={textColor} style={{ flexShrink: 0, marginTop: 1 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}
                        >
                          <span
                            style={{
                              fontFamily: "var(--font-ui)",
                              fontWeight: 700,
                              fontSize: 12,
                              color: "var(--text)",
                            }}
                          >
                            {localizeRiskLabel(r.label, lang)}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-data)",
                              fontSize: 9,
                              color: textColor,
                              marginLeft: "auto",
                              flexShrink: 0,
                            }}
                          >
                            {localizeSeverity(r.severity, lang).toUpperCase()}
                          </span>
                        </div>
                        <p
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 11,
                            color: "var(--text-muted)",
                            lineHeight: 1.6,
                          }}
                        >
                          {localizeRiskDetail(r.detail, lang)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div
              style={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 20px",
              }}
            >
              <TypeLabel kind="MODELLED" />
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--text-dim)",
                  letterSpacing: "0.12em",
                  marginBottom: 14,
                }}
              >
                {t.redundancyGaps}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {redundancy_gaps.map((g, i) => (
                  <div key={i}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span
                        style={{
                          fontFamily: "var(--font-ui)",
                          fontWeight: 700,
                          fontSize: 12,
                          color: "var(--text)",
                        }}
                      >
                        {localizeRiskLabel(g.label, lang)}
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-data)",
                          fontSize: 9,
                          color: "var(--accent-red)",
                          marginLeft: "auto",
                        }}
                      >
                        {t.scoreImpact}
                      </span>
                    </div>
                    <p
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontSize: 11,
                        color: "var(--text-muted)",
                        lineHeight: 1.6,
                      }}
                    >
                      {localizeRiskDetail(g.detail, lang)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <IntelligenceDrawer
          open={riskWhyOpen}
          title={t.riskFactors}
          onClose={() => setRiskWhyOpen(false)}
        >
          <TypeLabel kind="MODELLED" />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.drawerCalc}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text)",
              lineHeight: 1.6,
              marginBottom: 14,
            }}
          >
            {risk_factors.map((r) => localizeRiskLabel(r.label, lang)).join(" · ") || "—"}
          </p>
          <TypeLabel kind="DERIVED" />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.drawerData}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text-muted)",
              lineHeight: 1.6,
              marginBottom: 14,
            }}
          >
            {primaryGap
              ? `${localizeRiskLabel(primaryGap.label, lang)} — ${localizeRiskDetail(primaryGap.detail, lang)}`
              : "—"}
          </p>
          <TypeLabel kind="RESEARCH" />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.drawerResearch}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Link
              href="/knowledge"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-blue)",
                textDecoration: "none",
              }}
            >
              {t.evidenceNotesLink}
            </Link>
            <Link
              href="/methodology"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-blue)",
                textDecoration: "none",
              }}
            >
              {t.methodologyLink}
            </Link>
            <Link
              href="/providers"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-blue)",
                textDecoration: "none",
              }}
            >
              {lang === "fi" ? "Toimittajat →" : "Providers →"}
            </Link>
          </div>
        </IntelligenceDrawer>
      </SigTabPanel>

      <SigTabPanel id="options" tab={tab} printExpand={printExpand}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {intelligence && <IntelligencePanel intelligence={intelligence} t={t} lang={lang} />}

          {intelligence && intelligence.comparison.length > 0 && (
            <ComparisonTable rows={intelligence.comparison} t={t} lang={lang} />
          )}

          <div
            style={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "16px 20px",
            }}
          >
            <TypeLabel kind="MODELLED" />
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.12em",
                marginBottom: 14,
              }}
            >
              {t.connectivityOptions}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {connectivity_options.length === 0 && (
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    color: "var(--text-muted)",
                    lineHeight: 1.5,
                    margin: 0,
                  }}
                >
                  {t.noRankedBackup}
                </p>
              )}
              {connectivity_options.map((o, i) => {
                const tech = getOrbitalCharacteristics(o.type, o.provider);
                return (
                  <div
                    key={i}
                    style={{
                      backgroundColor: "var(--surface2)",
                      border: `1px solid ${i === 0 ? "rgba(79,168,255,0.2)" : "var(--border)"}`,
                      borderRadius: 6,
                      padding: "10px 14px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}
                        >
                          <span
                            style={{
                              fontFamily: "var(--font-ui)",
                              fontWeight: 700,
                              fontSize: 13,
                              color: "var(--text)",
                            }}
                          >
                            {o.provider}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--font-data)",
                              fontSize: 9,
                              color: "var(--text-dim)",
                              backgroundColor: "var(--border)",
                              padding: "1px 6px",
                              borderRadius: 3,
                            }}
                          >
                            {localizeRankType(o.type, lang)}
                          </span>
                        </div>
                        <p
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 11,
                            color: "var(--text-muted)",
                          }}
                        >
                          {localizeRankNote(o.note, lang)}
                        </p>
                        {(o.elevation || o.coverage || o.failover_latency) && (
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              flexDirection: "column",
                              gap: 3,
                            }}
                          >
                            <p
                              style={{
                                fontFamily: "var(--font-data)",
                                fontSize: 8,
                                color: "var(--text-dim)",
                                letterSpacing: "0.1em",
                              }}
                            >
                              {t.whyConfidence}
                            </p>
                            {o.elevation && (
                              <p
                                style={{
                                  fontFamily: "var(--font-ui)",
                                  fontSize: 10,
                                  color: "var(--text-dim)",
                                  lineHeight: 1.5,
                                }}
                              >
                                <span style={{ fontWeight: 700 }}>{t.elevationField}</span>
                                {localizeOptionField(o.elevation, lang)}
                              </p>
                            )}
                            {o.coverage && (
                              <p
                                style={{
                                  fontFamily: "var(--font-ui)",
                                  fontSize: 10,
                                  color: "var(--text-dim)",
                                  lineHeight: 1.5,
                                }}
                              >
                                <span style={{ fontWeight: 700 }}>{t.coverageField}</span>
                                {localizeOptionField(o.coverage, lang)}
                              </p>
                            )}
                            {o.failover_latency && (
                              <p
                                style={{
                                  fontFamily: "var(--font-ui)",
                                  fontSize: 10,
                                  color: "var(--text-dim)",
                                  lineHeight: 1.5,
                                }}
                              >
                                <span style={{ fontWeight: 700 }}>{t.failoverField}</span>
                                {localizeOptionField(o.failover_latency, lang)}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div
                          style={{
                            fontFamily: "var(--font-data)",
                            fontSize: 22,
                            fontWeight: 700,
                            color: i === 0 ? "var(--accent-blue)" : "var(--text)",
                            lineHeight: 1,
                          }}
                        >
                          {o.confidence}
                          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>%</span>
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-data)",
                            fontSize: 8,
                            color: "var(--text-dim)",
                            letterSpacing: "0.1em",
                          }}
                        >
                          {t.confidence}
                        </div>
                      </div>
                    </div>
                    {tech && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                          marginTop: 10,
                          paddingTop: 10,
                          borderTop: "1px solid var(--border)",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 10,
                            color: "var(--text-dim)",
                            lineHeight: 1.6,
                          }}
                        >
                          <span style={{ fontFamily: "var(--font-data)", fontWeight: 700 }}>
                            {t.latency}
                          </span>
                          {localizeOrbitalChar(tech.latency, lang)}
                        </p>
                        <p
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 10,
                            color: "var(--text-dim)",
                            lineHeight: 1.6,
                          }}
                        >
                          <span style={{ fontFamily: "var(--font-data)", fontWeight: 700 }}>
                            {t.reliability}
                          </span>
                          {localizeOrbitalChar(tech.reliability, lang)}
                        </p>
                        <p
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 10,
                            color: "var(--text-dim)",
                            lineHeight: 1.6,
                          }}
                        >
                          <span style={{ fontFamily: "var(--font-data)", fontWeight: 700 }}>
                            {t.hardware}
                          </span>
                          {localizeOrbitalChar(tech.hardware, lang)}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 11,
                color: "var(--text-dim)",
                lineHeight: 1.5,
                marginTop: 12,
              }}
            >
              {t.confidenceClarify}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 10,
                color: "var(--text-dim)",
                lineHeight: 1.6,
                marginTop: 8,
                paddingTop: 10,
                borderTop: "1px solid var(--border)",
              }}
            >
              {t.orbitalDisclaimer}
            </p>
          </div>

          <div
            style={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "16px 20px",
            }}
          >
            <TypeLabel kind="ILLUSTRATIVE" />
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.12em",
                marginBottom: 14,
              }}
            >
              {t.redundancyTiers}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  style={{ borderLeft: "2px solid var(--accent-blue)", paddingLeft: 12 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontWeight: 700,
                        fontSize: 13,
                        color: "var(--text)",
                      }}
                    >
                      {localizeRedundancyCopy(tier.label, lang)}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-data)",
                        fontSize: 9,
                        color: "var(--text-dim)",
                      }}
                    >
                      {tier.tier === "essential"
                        ? t.tierEssential
                        : tier.tier === "standard"
                          ? t.tierStandard
                          : t.tierDefense}
                    </span>
                  </div>
                  <p
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 10,
                      color: "var(--accent-blue)",
                      marginTop: 4,
                    }}
                  >
                    {localizeRedundancyCopy(tier.estimate, lang)}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: 11,
                      color: "var(--text-muted)",
                      lineHeight: 1.6,
                      marginTop: 4,
                    }}
                  >
                    {localizeRedundancyCopy(tier.detail, lang)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SigTabPanel>

      <SigTabPanel id="evidence" tab={tab} printExpand={printExpand}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {evidence && <EvidencePanel evidence={evidence} t={t} lang={lang} />}
          {realData && <RealDataEvidencePanel data={realData} t={t} lang={lang} />}
          <Link
            href="/knowledge"
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--accent-blue)",
              display: "inline-block",
            }}
          >
            {t.evidenceNotesLink}
          </Link>
        </div>
      </SigTabPanel>

      <SigTabPanel id="method" tab={tab} printExpand={printExpand}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {input && <AssessmentInputsPanel input={input} t={t} lang={lang} />}

          {score_composition && (
            <ScoreCompositionPanel
              composition={score_composition}
              explanations={intelligence?.score_explanations}
              overall={intelligence?.overall_score_explanation}
              t={t}
              lang={lang}
              onJumpEvidence={() => setTab("evidence")}
            />
          )}

          <div
            style={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "16px 20px",
            }}
          >
            <TypeLabel kind="DERIVED" />
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.12em",
                marginBottom: 12,
              }}
            >
              {t.provenanceLabel}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    flexShrink: 0,
                  }}
                >
                  {t.provenanceScoringModel}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    textAlign: "right",
                  }}
                >
                  {t.provenanceScoringModelValue}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    flexShrink: 0,
                  }}
                >
                  {t.provenanceCommentary}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    textAlign: "right",
                  }}
                >
                  {t.provenanceCommentaryValue}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    flexShrink: 0,
                  }}
                >
                  {t.provenanceConfidence}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    textAlign: "right",
                  }}
                >
                  {t.provenanceConfidenceValue}
                </span>
              </div>
              <div>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                  }}
                >
                  {t.provenanceRealDataSources}
                </span>
                <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                  <li
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: 11,
                      color: "var(--text-muted)",
                      lineHeight: 1.6,
                    }}
                  >
                    {t.provenanceBittimittari}
                  </li>
                  <li
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: 11,
                      color: "var(--text-muted)",
                      lineHeight: 1.6,
                    }}
                  >
                    {t.provenanceEuDem}
                  </li>
                </ul>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    flexShrink: 0,
                  }}
                >
                  {t.provenanceDate}
                </span>
                <span
                  style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--text-muted)" }}
                >
                  {dateLabel}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 9,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    flexShrink: 0,
                  }}
                >
                  {t.provenanceModelVersion}
                </span>
                <span
                  style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--text-muted)" }}
                >
                  {result.modelVersion ?? MODEL_VERSION}
                </span>
              </div>
              {result.inputHash && (
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <span
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 9,
                      color: "var(--text-dim)",
                      letterSpacing: "0.08em",
                      flexShrink: 0,
                    }}
                  >
                    {t.provenanceInputHash}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 11,
                      color: "var(--text-muted)",
                    }}
                  >
                    {result.inputHash}
                  </span>
                </div>
              )}
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 9,
                  color: "var(--accent-amber)",
                  letterSpacing: "0.06em",
                }}
              >
                {t.provenanceNotLive}
              </p>
            </div>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 9,
                color: "var(--text-dim)",
                lineHeight: 1.6,
                marginTop: 10,
                paddingTop: 8,
                borderTop: "1px solid var(--border)",
              }}
            >
              {t.provenanceNote}
            </p>
            <Link
              href="/methodology"
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--accent-blue)",
                display: "inline-block",
                marginTop: 12,
              }}
            >
              {t.methodologyLink}
            </Link>
          </div>
        </div>
      </SigTabPanel>

      <SigTabPanel id="compliance" tab={tab} printExpand={printExpand}>
        <div
          style={{
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "16px 20px",
          }}
        >
          <TypeLabel kind="MODELLED" />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.12em",
              marginBottom: 12,
            }}
          >
            {t.complianceLabel}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {flags.map((flag) => (
              <div key={flag.id}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: 12,
                      color: "var(--text-muted)",
                    }}
                  >
                    {flag.id === "nis2-art21" ? t.complianceNis2 : t.complianceCer}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 9,
                      fontWeight: 700,
                      color:
                        flag.status === "partial"
                          ? "var(--accent-amber)"
                          : flag.status === "unknown"
                            ? "var(--text-muted)"
                            : "var(--accent-red)",
                      border: `1px solid ${
                        flag.status === "partial"
                          ? "rgba(245,184,74,0.35)"
                          : flag.status === "unknown"
                            ? "var(--border)"
                            : "rgba(239,68,68,0.3)"
                      }`,
                      borderRadius: 4,
                      padding: "2px 8px",
                    }}
                  >
                    {flag.status === "partial"
                      ? t.compliancePass
                      : flag.status === "unknown"
                        ? t.complianceUnknown
                        : t.complianceFail}
                  </span>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-dim)",
                    lineHeight: 1.5,
                    marginTop: 4,
                  }}
                >
                  {flag.reason}
                </p>
              </div>
            ))}
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 9,
              color: "var(--text-dim)",
              lineHeight: 1.6,
              marginTop: 10,
              paddingTop: 8,
              borderTop: "1px solid var(--border)",
            }}
          >
            {t.complianceNote}
          </p>
        </div>
      </SigTabPanel>

      <NextStepsLinks lang={lang} label={t.nextStepsLabel} />

      <div
        style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 12,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            color: "var(--text-dim)",
            lineHeight: 1.6,
          }}
        >
          {t.modelBadge}
          {" · "}
          {t.provenanceDate}: {dateLabel}
          {" · "}
          {caveats
            .slice(0, 2)
            .map((c) => localizeCaveat(c, lang))
            .join(" · ")}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            color: "var(--text-dim)",
            lineHeight: 1.6,
          }}
        >
          {lang === "fi"
            ? "Rajoitteet: ei kohdekatselmus, ei reaaliaikainen RF, ei hankintaneuvonta eikä oikeudellinen tai NIS2/CER-neuvonta. Malli v0.4 laskee erilliset hakemistotunnisteet."
            : "Limitations: not a site survey, not live RF, not procurement advice, and not legal or NIS2/CER advice. Model v0.4 counts distinct catalog ids."}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 11,
            color: "var(--text-dim)",
            lineHeight: 1.6,
          }}
        >
          {result.recommendation_ai ? (
            <span
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 8,
                border: "1px solid var(--border)",
                borderRadius: 3,
                padding: "1px 5px",
                marginRight: 6,
              }}
            >
              {t.aiAssistedLabel}
            </span>
          ) : null}
          {t.aiDisclosure}{" "}
          <Link href="/terms" style={{ color: "var(--text-dim)", textDecoration: "underline" }}>
            {t.art50}
          </Link>
        </p>
      </div>

      <div
        className="gryps-print-only"
        style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 4 }}
      >
        <p style={{ fontFamily: "var(--font-data)", fontSize: 10, color: "var(--text-dim)" }}>
          {t.generated} {dateLabel} · {t.printAttr} · {result.modelVersion ?? MODEL_VERSION}
        </p>
      </div>
    </div>
  );
}
