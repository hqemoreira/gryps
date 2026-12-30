/**
 * Research Workspace — local-first saved assessments for analytical modelling.
 * Not a customer workspace: no CRM, accounts, or sales funnel.
 */

import type { AbbreviatedAssessment } from "@/lib/abbreviate-result";
import type { AdvisorPriorityId } from "@/lib/advisor-priorities";
import { attachDerivedAssessment, postureFromInputs } from "@/lib/attach-derived";
import { scoreDeterministic } from "@/lib/deterministic-score";
import type { AdvisoryResult, AssessmentInputs } from "@/lib/resilience-colors";
import { METHODOLOGY_LABEL, MODEL_VERSION } from "@/lib/model-constants";
import {
  catalogConfidenceLabel,
  localizeBand,
  localizeBestFor,
  localizeBestIfCondition,
  localizeHeadline,
  localizeAutonomy,
  localizeCriticality,
  localizePriority,
  localizeRankNote,
  localizeRankType,
  localizeRecommendationWhy,
  localizeRiskDetail,
  localizeRiskLabel,
  localizeSector,
  localizeSignatureSummary,
  localizeTradeOff,
} from "@/lib/rank-copy";
import {
  localizePostureGap,
  localizePostureLevel,
  localizePostureNote,
  localizePostureStatus,
  localizePostureTri,
} from "@/lib/posture-copy";
import {
  localizeEvidenceAssumption,
  localizeEvidenceChainLabel,
  localizeEvidenceChainSummary,
  localizeEvidenceLimitation,
  localizeEvidenceMethodology,
  localizeEvidenceRationale,
  localizeEvidenceTheme,
} from "@/lib/evidence-copy";
import {
  applyAdjacentEnvironment,
  type AdjacentEnvironment,
  type SitePosture,
} from "@/lib/site-posture";

export const WORKSPACE_STORAGE_KEY = "gryps-research-workspace-v1";
export const WORKSPACE_MAX = 40;

export type SavedResearchAssessment = {
  id: string;
  /** e.g. Northern Finland — Forestry — High Resilience */
  title: string;
  savedAt: string;
  depth: "full" | "abbreviated";
  scenarioSlug?: string;
  scenarioLabel?: string;
  inputs: AssessmentInputs;
  result?: AdvisoryResult;
  abbreviated?: AbbreviatedAssessment;
  /** Named adjacent series fetched after save. Never a score input. */
  environment?: AdjacentEnvironment;
  /** Free-form researcher note */
  notes?: string;
};

function resilienceBand(score: number): string {
  if (score >= 75) return "High Resilience";
  if (score >= 50) return "Moderate Resilience";
  return "Low Resilience";
}

function resilienceBandFi(score: number): string {
  if (score >= 75) return "Korkea resilienssi";
  if (score >= 50) return "Kohtalainen resilienssi";
  return "Matala resilienssi";
}

function regionLabel(lat?: number, lng?: number, lang: "en" | "fi" = "en"): string {
  if (lat == null) return lang === "fi" ? "Tuntematon sijainti" : "Unknown location";
  if (lat > 72) return lang === "fi" ? "Korkea-arktinen" : "High Arctic";
  if (lat > 66.5) {
    if (lng != null && lng >= 20 && lng <= 32) {
      return lang === "fi" ? "Pohjois-Suomi / Lappi" : "Northern Finland / Lapland";
    }
    if (lng != null && lng >= 10 && lng < 20) {
      return lang === "fi" ? "Pohjois-Norja" : "Northern Norway";
    }
    if (lng != null && lng >= 15 && lng < 25 && lat < 69) {
      return lang === "fi" ? "Pohjois-Ruotsi" : "Northern Sweden";
    }
    return lang === "fi" ? "Arktinen alue" : "Arctic region";
  }
  if (lat > 63 && lng != null && lng >= -25 && lng <= -13) {
    return lang === "fi" ? "Islanti" : "Iceland";
  }
  if (lat > 60) return lang === "fi" ? "Pohjoismaat" : "Nordics";
  return lang === "fi" ? `~${lat.toFixed(1)}°N` : `~${lat.toFixed(1)}°N`;
}

function sectorLabel(sector: string, lang: "en" | "fi"): string {
  const map: Record<string, { en: string; fi: string }> = {
    forestry: { en: "Forestry", fi: "Metsätalous" },
    mining: { en: "Mining", fi: "Kaivostoiminta" },
    maritime: { en: "Maritime", fi: "Merenkulku" },
    energy: { en: "Energy / infrastructure", fi: "Energia / infrastruktuuri" },
    arctic: { en: "Arctic ops", fi: "Arktinen toiminta" },
    research: { en: "Research", fi: "Tutkimus" },
    other: { en: "Remote industrial", fi: "Etäinen teollisuus" },
  };
  return map[sector]?.[lang] ?? sector;
}

export function buildAssessmentTitle(
  inputs: AssessmentInputs,
  score: number,
  lang: "en" | "fi" = "en"
): string {
  const region = regionLabel(inputs.lat, inputs.lng, lang);
  const sector = sectorLabel(inputs.sector, lang);
  const band = lang === "fi" ? resilienceBandFi(score) : resilienceBand(score);
  return `${region} — ${sector} — ${band}`;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `ra_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

const EMPTY_ASSESSMENTS: SavedResearchAssessment[] = [];
const workspaceListeners = new Set<() => void>();
let workspaceSnapshotRaw: string | null = null;
let workspaceSnapshot: SavedResearchAssessment[] = EMPTY_ASSESSMENTS;

function emitWorkspaceChange() {
  workspaceSnapshotRaw = null;
  workspaceListeners.forEach((listener) => listener());
}

export function listSavedAssessments(): SavedResearchAssessment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedResearchAssessment[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
  } catch {
    return [];
  }
}

export function subscribeSavedAssessments(onStoreChange: () => void) {
  workspaceListeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === WORKSPACE_STORAGE_KEY || event.key === null) {
      workspaceSnapshotRaw = null;
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    workspaceListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSavedAssessmentsSnapshot(): SavedResearchAssessment[] {
  if (typeof window === "undefined") return EMPTY_ASSESSMENTS;
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY) ?? "";
    if (workspaceSnapshotRaw === raw) return workspaceSnapshot;
    workspaceSnapshotRaw = raw;
    workspaceSnapshot = listSavedAssessments();
    return workspaceSnapshot;
  } catch {
    return EMPTY_ASSESSMENTS;
  }
}

export function getSavedAssessmentsServerSnapshot(): SavedResearchAssessment[] {
  return EMPTY_ASSESSMENTS;
}

function writeAll(items: SavedResearchAssessment[]) {
  localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(items.slice(0, WORKSPACE_MAX)));
  emitWorkspaceChange();
}

export function getSavedAssessment(id: string): SavedResearchAssessment | undefined {
  return listSavedAssessments().find((a) => a.id === id);
}

export function saveResearchAssessment(opts: {
  inputs: AssessmentInputs;
  result?: AdvisoryResult;
  abbreviated?: AbbreviatedAssessment;
  scenarioSlug?: string;
  scenarioLabel?: string;
  notes?: string;
  lang?: "en" | "fi";
}): SavedResearchAssessment {
  const lang = opts.lang ?? "en";
  const score =
    opts.result?.resilience_signature.score ?? opts.abbreviated?.resilience_signature.score ?? 0;
  const depth: "full" | "abbreviated" = opts.result ? "full" : "abbreviated";
  const entry: SavedResearchAssessment = {
    id: newId(),
    title: buildAssessmentTitle(opts.inputs, score, lang),
    savedAt: new Date().toISOString(),
    depth,
    scenarioSlug: opts.scenarioSlug,
    scenarioLabel: opts.scenarioLabel,
    inputs: { ...opts.inputs },
    result: opts.result ? attachDerivedAssessment(opts.result, opts.inputs) : undefined,
    environment: opts.result?.posture?.environment,
    abbreviated: opts.abbreviated,
    notes: opts.notes,
  };
  const fingerprint = saveFingerprint(entry);
  const all = listSavedAssessments().filter((a) => {
    // Drop only an identical re-save inside a short window. A changed path, duty,
    // or independence fact is a new posture version and must stay comparable.
    if (saveFingerprint(a) !== fingerprint) return true;
    const age = Date.now() - new Date(a.savedAt).getTime();
    return age > 60_000;
  });
  writeAll([entry, ...all]);
  return entry;
}

export function deleteSavedAssessment(id: string): void {
  writeAll(listSavedAssessments().filter((a) => a.id !== id));
}

export function clearSavedAssessments(): void {
  writeAll([]);
}

export function siteGroupKey(a: SavedResearchAssessment): string {
  const lat = a.inputs.lat != null ? a.inputs.lat.toFixed(4) : "na";
  const lng = a.inputs.lng != null ? a.inputs.lng.toFixed(4) : "na";
  return `${lat}|${lng}|${a.inputs.sector}`;
}

export type AssessmentSiteGroup = {
  key: string;
  versions: SavedResearchAssessment[];
};

export function groupAssessmentsBySite(items: SavedResearchAssessment[]): AssessmentSiteGroup[] {
  const groups = new Map<string, SavedResearchAssessment[]>();
  for (const item of items) {
    const key = siteGroupKey(item);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return [...groups.entries()].map(([key, versions]) => ({
    key,
    versions: versions.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1)),
  }));
}

export function updateSavedNotes(id: string, notes: string): void {
  const all = listSavedAssessments().map((a) => (a.id === id ? { ...a, notes } : a));
  writeAll(all);
}

export function updateSavedEnvironment(id: string, environment: AdjacentEnvironment): void {
  const all = listSavedAssessments().map((a) => {
    if (a.id !== id) return a;
    const next: SavedResearchAssessment = { ...a, environment };
    if (a.result) {
      next.result = {
        ...a.result,
        posture: applyAdjacentEnvironment(postureFromInputs(a.inputs), environment),
      };
    }
    return next;
  });
  writeAll(all);
}

export function environmentOf(a: SavedResearchAssessment): AdjacentEnvironment | undefined {
  return a.environment ?? a.result?.posture?.environment;
}

export function postureOf(a: SavedResearchAssessment): SitePosture {
  const environment = environmentOf(a);
  const base = a.result
    ? (attachDerivedAssessment(a.result, a.inputs).posture ?? postureFromInputs(a.inputs))
    : postureFromInputs(a.inputs);
  const fresh = postureFromInputs(a.inputs);
  const posture = {
    ...fresh,
    environment: base.environment ?? fresh.environment,
  };
  return environment ? applyAdjacentEnvironment(posture, environment) : posture;
}

export function scoreOf(a: SavedResearchAssessment): number {
  return a.result?.resilience_signature.score ?? a.abbreviated?.resilience_signature.score ?? 0;
}

export function gradeOf(a: SavedResearchAssessment): string {
  return a.result?.resilience_signature.grade ?? a.abbreviated?.resilience_signature.grade ?? "—";
}

export function recommendedProvider(a: SavedResearchAssessment): string {
  return (
    a.result?.intelligence?.recommendation.provider ??
    a.result?.connectivity_options[0]?.provider ??
    a.abbreviated?.recommended.provider ??
    "—"
  );
}

export type RankedOptionRow = {
  provider: string;
  type: string;
  confidence: number;
  note: string;
};

function saveFingerprint(a: SavedResearchAssessment): string {
  return JSON.stringify({
    lat: a.inputs.lat ?? null,
    lng: a.inputs.lng ?? null,
    sector: a.inputs.sector,
    autonomy: a.inputs.autonomy_level,
    criticality: a.inputs.operation_criticality,
    setup: a.inputs.current_setup ?? "",
    priorities: a.inputs.priorities ?? [],
    providers: a.inputs.providers ?? [],
    duty: a.inputs.duty_must_continue ?? "",
    degraded: a.inputs.degraded_state ?? "",
    shared_power: a.inputs.shared_power ?? "unknown",
    shared_backhaul: a.inputs.shared_backhaul ?? "unknown",
    shared_terminal: a.inputs.shared_terminal ?? "unknown",
    backup_tested: a.inputs.backup_tested ?? "unknown",
    score: scoreOf(a),
    depth: a.depth,
  });
}

export function issuedAtOf(a: SavedResearchAssessment): string {
  return a.result?.issuedAt ?? a.abbreviated?.issuedAt ?? a.savedAt;
}

export function inputHashOf(a: SavedResearchAssessment): string {
  return a.result?.inputHash ?? a.abbreviated?.inputHash ?? "—";
}

function documentedPathsOf(a: SavedResearchAssessment): string {
  const paths = postureOf(a).paths.map((p) => p.name || p.id);
  if (paths.length) return paths.join(" · ");
  const ids = (a.inputs.providers ?? []).filter(Boolean);
  return ids.length ? ids.join(" · ") : "none documented";
}

function sharedFactsOf(a: SavedResearchAssessment): string {
  return [
    `power ${a.inputs.shared_power ?? "unknown"}`,
    `backhaul ${a.inputs.shared_backhaul ?? "unknown"}`,
    `terminal ${a.inputs.shared_terminal ?? "unknown"}`,
  ].join(" · ");
}

function rankedLine(option: RankedOptionRow, lang: "en" | "fi"): string {
  return `${option.provider} (${catalogConfidenceLabel(option.confidence, lang)})`;
}

/** Ranked connectivity options from the stored payload, or recomputed from inputs. Does not change the stored score. */
export function rankedOptionsOf(a: SavedResearchAssessment): RankedOptionRow[] {
  if (a.result?.connectivity_options?.length) {
    return a.result.connectivity_options.slice(0, 5).map((o) => ({
      provider: o.provider,
      type: o.type,
      confidence: o.confidence,
      note: o.note,
    }));
  }
  if (a.abbreviated?.ranked_options?.length) {
    return a.abbreviated.ranked_options;
  }
  const live = scoreDeterministic({
    lat: a.inputs.lat,
    lng: a.inputs.lng,
    sector: a.inputs.sector,
    autonomy: a.inputs.autonomy_level,
    criticality: a.inputs.operation_criticality,
    providers: a.inputs.providers,
    current_setup: a.inputs.current_setup,
    priorities: a.inputs.priorities,
  });
  return live.connectivity_options.slice(0, 5).map((o) => ({
    provider: o.provider,
    type: o.type,
    confidence: o.confidence,
    note: o.note,
  }));
}

export type CompareField = {
  key: string;
  labelEn: string;
  labelFi: string;
  a: string;
  b: string;
};

export function buildComparisonRows(
  left: SavedResearchAssessment,
  right: SavedResearchAssessment,
  lang: "en" | "fi" = "en"
): CompareField[] {
  const pri = (p?: AdvisorPriorityId[]) =>
    (p ?? []).map((x) => localizePriority(x, lang)).join(", ") || "—";
  const leftSig = left.result?.resilience_signature ?? left.abbreviated?.resilience_signature;
  const rightSig = right.result?.resilience_signature ?? right.abbreviated?.resilience_signature;
  const leftPosture = postureOf(left);
  const rightPosture = postureOf(right);

  return [
    {
      key: "title",
      labelEn: "Assessment",
      labelFi: "Arvio",
      a: left.title,
      b: right.title,
    },
    {
      key: "coords",
      labelEn: "Coordinates",
      labelFi: "Koordinaatit",
      a:
        left.inputs.lat != null && left.inputs.lng != null
          ? `${left.inputs.lat.toFixed(2)}°N · ${left.inputs.lng.toFixed(2)}°E`
          : "—",
      b:
        right.inputs.lat != null && right.inputs.lng != null
          ? `${right.inputs.lat.toFixed(2)}°N · ${right.inputs.lng.toFixed(2)}°E`
          : "—",
    },
    {
      key: "sector",
      labelEn: "Sector / scenario",
      labelFi: "Toimiala / skenaario",
      a: left.scenarioLabel ?? left.inputs.sector,
      b: right.scenarioLabel ?? right.inputs.sector,
    },
    {
      key: "priorities",
      labelEn: "Mission priorities",
      labelFi: "Tehtävän prioriteetit",
      a: pri(left.inputs.priorities),
      b: pri(right.inputs.priorities),
    },
    {
      key: "autonomy",
      labelEn: "Autonomy",
      labelFi: "Autonomia",
      a: left.inputs.autonomy_level,
      b: right.inputs.autonomy_level,
    },
    {
      key: "criticality",
      labelEn: "Criticality",
      labelFi: "Kriittisyys",
      a: left.inputs.operation_criticality,
      b: right.inputs.operation_criticality,
    },
    {
      key: "score",
      labelEn: "Resilience score",
      labelFi: "Resilienssipisteet",
      a: leftSig ? `${leftSig.score}/100 · ${leftSig.grade}` : "—",
      b: rightSig ? `${rightSig.score}/100 · ${rightSig.grade}` : "—",
    },
    {
      key: "rec",
      labelEn: "Recommended",
      labelFi: "Suositus",
      a: recommendedProvider(left),
      b: recommendedProvider(right),
    },
    {
      key: "ranked",
      labelEn: "Ranked connectivity options",
      labelFi: "Sijoitetut yhteysvaihtoehdot",
      a:
        rankedOptionsOf(left)
          .map((o) => rankedLine(o, lang))
          .join(" · ") || "—",
      b:
        rankedOptionsOf(right)
          .map((o) => rankedLine(o, lang))
          .join(" · ") || "—",
    },
    {
      key: "paths",
      labelEn: "Documented catalog paths",
      labelFi: "Dokumentoidut hakemistopolut",
      a: documentedPathsOf(left),
      b: documentedPathsOf(right),
    },
    {
      key: "setup",
      labelEn: "Current setup",
      labelFi: "Nykyinen kokoonpano",
      a: left.inputs.current_setup?.trim() || "—",
      b: right.inputs.current_setup?.trim() || "—",
    },
    {
      key: "shared",
      labelEn: "Shared power / backhaul / terminal",
      labelFi: "Jaettu sähkö / runkoyhteys / päätelaite",
      a: sharedFactsOf(left),
      b: sharedFactsOf(right),
    },
    {
      key: "model",
      labelEn: "Methodology version",
      labelFi: "Menetelmäversio",
      a: left.result?.modelVersion ?? left.abbreviated?.modelVersion ?? MODEL_VERSION,
      b: right.result?.modelVersion ?? right.abbreviated?.modelVersion ?? MODEL_VERSION,
    },
    {
      key: "hash",
      labelEn: "Input hash",
      labelFi: "Syötetiiviste",
      a: inputHashOf(left),
      b: inputHashOf(right),
    },
    {
      key: "issued",
      labelEn: "Issued",
      labelFi: "Annettu",
      a: issuedAtOf(left),
      b: issuedAtOf(right),
    },
    {
      key: "unknowns",
      labelEn: "Unknown independence cells",
      labelFi: "Tuntemattomat riippumattomuussolut",
      a: String(leftPosture.unknown_count),
      b: String(rightPosture.unknown_count),
    },
    {
      key: "gaps",
      labelEn: "Survey gaps",
      labelFi: "Katselmusaukot",
      a: String(leftPosture.survey_gaps.length),
      b: String(rightPosture.survey_gaps.length),
    },
    {
      key: "duty",
      labelEn: "Duty that must continue",
      labelFi: "Velvoite, jonka on jatkuttava",
      a: left.inputs.duty_must_continue?.trim() || "unknown",
      b: right.inputs.duty_must_continue?.trim() || "unknown",
    },
    {
      key: "degraded",
      labelEn: "Acceptable degraded state",
      labelFi: "Hyväksyttävä heikennetty tila",
      a: left.inputs.degraded_state?.trim() || "unknown",
      b: right.inputs.degraded_state?.trim() || "unknown",
    },
    {
      key: "backup",
      labelEn: "Backup path tested",
      labelFi: "Varapolku testattu",
      a: left.inputs.backup_tested ?? "unknown",
      b: right.inputs.backup_tested ?? "unknown",
    },
  ];
}

function exportLabel(en: string, fi: string, lang: "en" | "fi"): string {
  return lang === "fi" ? fi : en;
}

/** Portfolio-style markdown export. */
export function exportAssessmentMarkdown(
  a: SavedResearchAssessment,
  lang: "en" | "fi" = "en"
): string {
  const score = scoreOf(a);
  const grade = gradeOf(a);
  const model = a.result?.modelVersion ?? a.abbreviated?.modelVersion ?? MODEL_VERSION;
  const issued = issuedAtOf(a);
  const saved = new Date(a.savedAt).toISOString();
  const hash = inputHashOf(a);
  const rec = a.result?.intelligence?.recommendation;
  const attached = a.result ? attachDerivedAssessment(a.result, a.inputs) : undefined;
  const posture = postureOf(a);
  const evidence = attached?.evidence;
  const comparison = a.result?.intelligence?.comparison ?? [];
  const lines: string[] = [
    `# ${exportLabel("GRYPS Site Posture", "GRYPS-kohteen yhteysasento", lang)}`,
    "",
    `**${a.title}**`,
    "",
    `${exportLabel("Issued", "Julkaistu", lang)}: ${issued} · ${exportLabel("Saved", "Tallennettu", lang)}: ${saved}`,
    `${exportLabel("Methodology", "Menetelmä", lang)}: ${METHODOLOGY_LABEL} · ${exportLabel("Model", "Malli", lang)}: ${model} · ${exportLabel("Depth", "Syvyys", lang)}: ${a.depth}`,
    `${exportLabel("Input hash", "Syötetiiviste", lang)}: ${hash}`,
    "",
    `## ${exportLabel("Executive summary", "Tiivistelmä", lang)}`,
    "",
    localizeSignatureSummary(
      a.result?.resilience_signature.summary ??
        a.abbreviated?.resilience_signature.summary ??
        exportLabel("No summary available.", "Tiivistelmää ei ole.", lang),
      lang
    ),
    "",
    `${exportLabel("Resilience Signature", "Resilience Signature", lang)}: **${score}/100 · ${grade}**. ${exportLabel("Recommended", "Suositus", lang)}: **${recommendedProvider(a)}**.`,
    "",
    `## ${exportLabel("Scenario", "Skenaario", lang)}`,
    "",
    a.scenarioLabel
      ? `${a.scenarioLabel}${a.scenarioSlug ? ` (\`/scenarios/${a.scenarioSlug}\`)` : ""}`
      : `${exportLabel("Sector", "Toimiala", lang)}: ${localizeSector(a.inputs.sector, lang)}`,
    "",
    `## ${exportLabel("Inputs", "Syötteet", lang)}`,
    "",
    `- ${exportLabel("Coordinates", "Koordinaatit", lang)}: ${a.inputs.lat != null && a.inputs.lng != null ? `${a.inputs.lat}°N, ${a.inputs.lng}°E` : "—"}`,
    `- ${exportLabel("Sector", "Toimiala", lang)}: ${localizeSector(a.inputs.sector, lang)}`,
    `- ${exportLabel("Autonomy", "Autonomia", lang)}: ${localizeAutonomy(a.inputs.autonomy_level, lang)}`,
    `- ${exportLabel("Criticality", "Kriittisyys", lang)}: ${localizeCriticality(a.inputs.operation_criticality, lang)}`,
    `- ${exportLabel("Documented catalog paths", "Dokumentoidut hakemistopolut", lang)}: ${documentedPathsOf(a)}`,
    `- ${exportLabel("Current setup", "Nykyinen kokoonpano", lang)}: ${a.inputs.current_setup?.trim() || "—"}`,
    `- ${exportLabel("Mission priorities", "Tehtävän prioriteetit", lang)}: ${(a.inputs.priorities ?? []).map((p) => localizePriority(p, lang)).join(", ") || "—"}`,
    `- ${exportLabel("Duty that must continue", "Velvoite, jonka on jatkuttava", lang)}: ${a.inputs.duty_must_continue?.trim() || exportLabel("unknown", "tuntematon", lang)}`,
    `- ${exportLabel("Acceptable degraded state", "Hyväksyttävä heikennetty tila", lang)}: ${a.inputs.degraded_state?.trim() || exportLabel("unknown", "tuntematon", lang)}`,
    `- ${exportLabel("Shared power / backhaul / terminal", "Jaettu sähkö / runkoyhteys / päätelaite", lang)}: ${localizePostureTri(a.inputs.shared_power ?? "unknown", lang)} / ${localizePostureTri(a.inputs.shared_backhaul ?? "unknown", lang)} / ${localizePostureTri(a.inputs.shared_terminal ?? "unknown", lang)}`,
    `- ${exportLabel("Backup tested", "Varapolku testattu", lang)}: ${localizePostureTri(a.inputs.backup_tested ?? "unknown", lang)}`,
    "",
    `## ${exportLabel("Findings", "Löydökset", lang)}`,
    "",
  ];

  if (a.result?.risk_factors?.length) {
    lines.push(`### ${exportLabel("Risk factors", "Riskitekijät", lang)}`, "");
    for (const r of a.result.risk_factors) {
      lines.push(
        `- **${localizeRiskLabel(r.label, lang)}** (${r.severity}): ${localizeRiskDetail(r.detail, lang)}`
      );
    }
    lines.push("");
  } else if (a.abbreviated?.top_risks?.length) {
    lines.push(`### ${exportLabel("Top risks (abbreviated)", "Pääriskit (lyhennetty)", lang)}`, "");
    for (const r of a.abbreviated.top_risks) {
      lines.push(`- **${localizeRiskLabel(r.label, lang)}** (${r.severity})`);
    }
    lines.push("");
  } else if (a.abbreviated || a.result) {
    lines.push(
      a.abbreviated
        ? `### ${exportLabel("Top risks (abbreviated)", "Pääriskit (lyhennetty)", lang)}`
        : `### ${exportLabel("Risk factors", "Riskitekijät", lang)}`,
      ""
    );
    lines.push(
      `- ${exportLabel("No Model v0.4 risk flag. Unknown independence is not a pass.", "Ei mallin v0.4 riskilippua. Tuntematon riippumattomuus ei ole hyväksyntä.", lang)}`,
      ""
    );
  }

  if (a.result?.redundancy_gaps?.length) {
    lines.push(`### ${exportLabel("Redundancy gaps", "Redundanssiaukot", lang)}`, "");
    for (const g of a.result.redundancy_gaps) {
      lines.push(
        `- **${localizeRiskLabel(g.label, lang)}**: ${localizeRiskDetail(g.detail, lang)}`
      );
    }
    lines.push("");
  }

  lines.push(`## ${exportLabel("Provider comparison", "Toimittajavertailu", lang)}`, "");
  if (comparison.length) {
    lines.push(
      lang === "fi"
        ? "| Toimittaja | Kattavuus | Latenssi | Resilienssi | Laitteisto | Paras kun |"
        : "| Provider | Coverage | Latency | Resilience | Hardware | Best for |"
    );
    lines.push("|---|---|---|---|---|---|");
    for (const row of comparison) {
      lines.push(
        `| ${row.provider} | ${localizeBand(row.coverage, lang)} | ${localizeBand(row.latency, lang)} | ${localizeBand(row.resilience, lang)} | ${localizeBand(row.hardware, lang)} | ${localizeBestFor(row.best_for, lang)} |`
      );
    }
    lines.push("");
  } else if (a.result?.connectivity_options?.length) {
    for (const o of a.result.connectivity_options) {
      lines.push(
        `- **${o.provider}** (${localizeRankType(o.type, lang)}) — ${catalogConfidenceLabel(o.confidence, lang)} — ${localizeRankNote(o.note, lang)}`
      );
    }
    lines.push("");
  } else {
    const ranked = rankedOptionsOf(a);
    if (ranked.length) {
      for (const o of ranked) {
        lines.push(
          `- **${o.provider}** (${localizeRankType(o.type, lang)}) — ${catalogConfidenceLabel(o.confidence, lang)} — ${localizeRankNote(o.note, lang)}`
        );
      }
      lines.push("");
    } else {
      lines.push(`- ${recommendedProvider(a)}`, "");
    }
  }

  lines.push(`## ${exportLabel("Recommendation", "Suositus", lang)}`, "");
  if (rec) {
    lines.push(
      localizeHeadline(rec.headline, lang),
      "",
      localizeRecommendationWhy(rec.primary_reason, lang),
      ""
    );
    if (rec.trade_offs.length) {
      lines.push(`${exportLabel("Trade-offs", "Kompromissit", lang)}:`, "");
      for (const trade of rec.trade_offs) lines.push(`- ${localizeTradeOff(trade, lang)}`);
      lines.push("");
    }
    if (rec.best_if.length) {
      lines.push(`${exportLabel("Best if…", "Paras jos…", lang)}`, "");
      for (const b of rec.best_if) {
        lines.push(
          `- ${exportLabel("Consider", "Harkitse", lang)} ${b.provider} ${exportLabel("if", "jos", lang)} ${localizeBestIfCondition(b.condition, lang)}`
        );
      }
      lines.push("");
    }
  } else {
    lines.push(
      localizeRecommendationWhy(
        a.result?.recommendation ?? a.abbreviated?.recommended.why ?? "—",
        lang
      ),
      ""
    );
  }

  if (posture) {
    const p = posture;
    const unknown = exportLabel("unknown", "tuntematon", lang);
    lines.push(`## ${exportLabel("Site posture", "Kohteen yhteysasento", lang)}`, "");
    lines.push(`${exportLabel("Duty", "Velvoite", lang)}: ${p.duty_must_continue ?? unknown}`, "");
    lines.push(
      `${exportLabel("Degraded state", "Heikennetty tila", lang)}: ${p.degraded_state ?? unknown}`,
      ""
    );
    lines.push(
      `${exportLabel("Backup tested", "Varapolku testattu", lang)}: ${localizePostureTri(p.backup_tested, lang)}`,
      ""
    );
    lines.push(
      `${exportLabel("GEO elevation", "GEO-korkeus", lang)}: ${p.geo_elevation_deg == null ? unknown : `${p.geo_elevation_deg.toFixed(1)}°`} — ${localizePostureNote(p.geo_elevation_note, lang)}`,
      ""
    );
    lines.push(
      `${exportLabel("Unknown independence cells", "Tuntemattomat riippumattomuussolut", lang)}: ${p.unknown_count}`,
      ""
    );
    if (!p.environment) {
      lines.push(
        `### ${exportLabel("Adjacent environment series", "Viereiset ympäristösarjat", lang)}`,
        ""
      );
      lines.push(
        exportLabel(
          "Adjacent environment series were not attached to this saved assessment.",
          "Viereisiä ympäristösarjoja ei liitetty tähän tallennettuun arvioon.",
          lang
        ),
        ""
      );
    }
    if (p.environment) {
      const w = p.environment.weather;
      const k = p.environment.space_weather;
      lines.push(
        `### ${exportLabel("Adjacent environment series", "Viereiset ympäristösarjat", lang)}`,
        ""
      );
      lines.push(
        exportLabel(
          "Named public series. Not a Model v0.4 score input, not live RF, and not a site survey.",
          "Nimetyt julkiset sarjat. Ei mallin v0.4 syötettä, ei live-RF:ää eikä kohdekatselmusta.",
          lang
        ),
        ""
      );
      if (w.status === "retrieved") {
        const kind =
          w.kind === "forecast"
            ? exportLabel("forecast", "ennuste", lang)
            : exportLabel("observation", "havainto", lang);
        const station = w.station_name ? ` · ${w.station_name}` : "";
        lines.push(
          `- ${exportLabel("Weather", "Sää", lang)} ${kind}: ${w.temperature_c == null ? "—" : `${w.temperature_c < 0 ? "−" : ""}${Math.abs(w.temperature_c)}`} °C · ${exportLabel("wind", "tuuli", lang)} ${w.wind_ms ?? "—"} m/s · ${exportLabel("precip", "sade", lang)} ${w.precip_1h_mm ?? "—"} mm/1 h · ${exportLabel("snow", "lumi", lang)} ${w.snow_depth_cm ?? "—"} cm · ${w.observed_at ?? "—"} · ${w.distance_km ?? "—"} km${station} · ${w.source} (${w.license})`
        );
      } else {
        lines.push(
          `- ${exportLabel("Weather", "Sää", lang)}: ${exportLabel("not retrieved", "ei haettu", lang)}. ${localizePostureNote(w.note, lang)}`
        );
      }
      if (k.status === "retrieved") {
        lines.push(
          `- NOAA SWPC Kp: ${k.kp ?? "—"} ${exportLabel("at", "hetkellä", lang)} ${k.observed_at ?? "—"}`
        );
      } else {
        lines.push(
          `- NOAA SWPC Kp: ${exportLabel("not retrieved", "ei haettu", lang)}. ${localizePostureNote(k.note, lang)}`
        );
      }
      lines.push(
        `- ${exportLabel("Icing", "Jäätäminen", lang)}: ${localizePostureNote(p.environment.icing.note, lang)}`,
        ""
      );
    }
    for (const pair of p.pairs) {
      lines.push(`### ${pair.a} · ${pair.b}`, "");
      for (const cell of pair.cells) {
        lines.push(
          `- **${localizePostureLevel(cell.level, lang)}** (${localizePostureStatus(cell.status, lang)}): ${localizePostureNote(cell.note, lang)}`
        );
      }
      lines.push("");
    }
    lines.push(`### ${exportLabel("Survey gaps", "Katselmusaukot", lang)}`, "");
    for (const gap of p.survey_gaps) lines.push(`- ${localizePostureGap(gap, lang)}`);
    lines.push("");
  }

  lines.push(`## ${exportLabel("Evidence", "Näyttö", lang)}`, "");
  if (evidence) {
    lines.push(localizeEvidenceMethodology(evidence.methodology_summary, lang), "");
    lines.push(
      `${exportLabel("Environment", "Ympäristö", lang)}: ${localizeEvidenceTheme(evidence.environment_theme, lang)}`,
      ""
    );
    lines.push(
      `${exportLabel("Assessment confidence", "Arviointiluottamus", lang)}: ${localizeBand(evidence.confidence.band, lang)} (${evidence.confidence.score}%) — ${localizeEvidenceRationale(evidence.confidence.rationale, lang)}`,
      ""
    );
    lines.push(`${exportLabel("Chain", "Ketju", lang)}:`, "");
    for (const step of evidence.chain) {
      lines.push(
        `1. **${localizeEvidenceChainLabel(step.label, lang)}**: ${localizeEvidenceChainSummary(step.summary, lang)}`
      );
    }
    lines.push("");
  } else {
    lines.push(
      exportLabel(
        "Full evidence package available on unlocked assessments.",
        "Täysi näyttöpaketti on saatavilla avatuissa arvioissa.",
        lang
      ),
      ""
    );
  }

  lines.push(`## ${exportLabel("Assumptions", "Oletukset", lang)}`, "");
  if (evidence?.assumptions?.length) {
    for (const x of evidence.assumptions) lines.push(`- ${localizeEvidenceAssumption(x, lang)}`);
  } else {
    lines.push(
      `- ${exportLabel("Clear sky-view assumed unless contradicted by separate terrain evidence.", "Selkeä taivasnäkymä oletetaan, ellei erillinen maastonäyttö sitä kumoa.", lang)}`
    );
    lines.push(
      `- ${exportLabel("Catalog confidence is research heuristic, not measured availability.", "Katalogiluottamus on tutkimusheuristiikka, ei mitattu käytettävyys.", lang)}`
    );
  }
  lines.push("");

  lines.push(`## ${exportLabel("Limitations", "Rajoitteet", lang)}`, "");
  if (evidence?.limitations?.length) {
    for (const x of evidence.limitations) lines.push(`- ${localizeEvidenceLimitation(x, lang)}`);
  } else {
    lines.push(
      `- ${exportLabel("Not a site survey, live RF feed, procurement advice, or certification.", "Ei kohdekatselmus, live-RF-syöte, hankintaneuvonta eikä sertifiointi.", lang)}`
    );
  }
  lines.push("");

  lines.push(`## ${exportLabel("Methodology", "Menetelmä", lang)}`, "");
  lines.push(
    exportLabel(
      `GRYPS Model ${model} — experimental Connectivity Intelligence framework. Indicative research output; not procurement advice. See https://gryps.vercel.app/methodology`,
      `GRYPS-malli ${model} — kokeellinen Connectivity Intelligence -kehys. Suuntaa antava tutkimustulos; ei hankintaneuvontaa. Katso https://gryps.vercel.app/methodology`,
      lang
    ),
    ""
  );
  lines.push("---", "");
  lines.push(
    `*${exportLabel("Research prototype · Non-commercial · Model-based analysis", "Tutkimusprototyyppi · Ei-kaupallinen · Mallipohjainen analyysi", lang)}*`
  );

  return lines.join("\n");
}

export function downloadTextFile(
  filename: string,
  content: string,
  mime = "text/markdown;charset=utf-8"
) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "gryps-research-assessment"
  );
}
