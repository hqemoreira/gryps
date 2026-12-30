"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowRight, Download, Trash2, GitCompare, FileText } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GrypsPrintBrand } from "@/components/GrypsMark";
import { grypsCopyright } from "@/lib/gryps-copyright";
import { useLang } from "@/lib/use-lang";
import { gradeColor, gradeTextColor } from "@/lib/resilience-colors";
import {
  buildComparisonRows,
  clearSavedAssessments,
  deleteSavedAssessment,
  downloadTextFile,
  environmentOf,
  exportAssessmentMarkdown,
  getSavedAssessment,
  getSavedAssessmentsServerSnapshot,
  getSavedAssessmentsSnapshot,
  gradeOf,
  groupAssessmentsBySite,
  postureOf,
  subscribeSavedAssessments,
  recommendedProvider,
  rankedOptionsOf,
  scoreOf,
  slugifyTitle,
  updateSavedEnvironment,
  type SavedResearchAssessment,
} from "@/lib/research-workspace";
import { MODEL_VERSION } from "@/lib/model-constants";
import { advisorRerunHref, attachDerivedAssessment } from "@/lib/attach-derived";
import type { AdjacentEnvironment } from "@/lib/site-posture";
import { SitePosturePanel } from "@/components/SitePosturePanel";
import { SiteWhatIf } from "@/components/SiteWhatIf";
import {
  catalogConfidenceLabel,
  localizeAutonomy,
  localizeCriticality,
  localizeHeadline,
  localizePriority,
  localizeRankNote,
  localizeRankType,
  localizeRecommendationWhy,
  localizeSector,
  localizeSignatureSummary,
} from "@/lib/rank-copy";
import { localizeEvidenceAssumption } from "@/lib/evidence-copy";
import { localizePostureTri } from "@/lib/posture-copy";

const COPY = {
  en: {
    eyebrow: "GRYPS · ASSESSMENTS",
    title: "Assessments",
    lead: "Saved research assessments for analytical modelling — coordinates, scenario, inputs, findings, provider comparison, recommendation, and evidence. Not a customer account or CRM.",
    disclosure:
      "Local browser storage only · Non-commercial · No quotations or sales funnel. Clear all in this cabinet, or clear site data, removes saved assessments.",
    versions: "{n} versions",
    versionOne: "1 version",
    clearAll: "Clear all",
    clearAllConfirm: "Remove every saved assessment from this browser? This cannot be undone.",
    empty: "No saved assessments yet. Generate a Resilience Signature, then save to Assessments.",
    emptyCta: "Generate Resilience Signature",
    saved: "Saved assessments",
    compare: "Compare",
    compareTitle: "Compare assessments",
    compareHint:
      "Select two saved runs. Re-run the same site after a path or duty fact changes, then compare what moved. Score, catalog paths, independence unknowns, and survey gaps stay separate.",
    compareMoved: "{n} fields moved",
    compareSame: "No compared field moved",
    export: "Export markdown",
    exportPrint: "Print / PDF",
    delete: "Remove",
    open: "Open",
    back: "← All assessments",
    pickA: "Assessment A",
    pickB: "Assessment B",
    runCompare: "Show comparison",
    clearCompare: "Clear",
    detail: "Assessment detail",
    coords: "Coordinates",
    scenario: "Scenario",
    assumptions: "Assumptions",
    inputs: "Inputs",
    analysis: "Analysis",
    providers: "Provider comparison",
    recommendation: "Recommendation",
    evidence: "Evidence",
    date: "Date",
    methodology: "Methodology version",
    depth: "Depth",
    notes: "Notes",
    executive: "Executive summary",
    findings: "Findings",
    limitations: "Limitations",
    reportTitle: "GRYPS Research Assessment",
    researchOnly: "Research prototype · Indicative analysis — not procurement advice.",
    navCta: "Generate Resilience Signature",
    none: "—",
    noRiskFlag: "No Model v0.4 risk flag. Unknown independence is not a pass.",
    rankedOptions: "Ranked connectivity options",
    full: "Full",
    abbreviated: "Abbreviated",
    rerun: "Re-run on Advisor",
    posture: "Site posture",
    duty: "Duty that must continue",
    degraded: "Acceptable degraded state",
    backup: "Backup path tested",
    autonomy: "Autonomy",
    criticality: "Criticality",
    setup: "Setup",
    priorities: "Priorities",
    assumptionSky: "Clear sky-view assumed unless contradicted by terrain evidence.",
    assumptionCatalog: "Catalog confidence is a research heuristic, not measured availability.",
  },
  fi: {
    eyebrow: "GRYPS · ARVIOT",
    title: "Arviot",
    lead: "Tallennetut tutkimusarviot analyyttiseen mallinnukseen — koordinaatit, skenaario, syötteet, löydökset, toimittajavertailu, suositus ja näyttö. Ei asiakastiliä eikä CRM:ää.",
    disclosure:
      "Vain paikallinen selainmuisti · Ei-kaupallinen · Ei tarjouksia eikä myyntisuppiloa. Tyhjennä kaikki tässä kaapissa tai tyhjennä sivuston tiedot, niin tallenteet poistuvat.",
    versions: "{n} versiota",
    versionOne: "1 versio",
    clearAll: "Tyhjennä kaikki",
    clearAllConfirm: "Poistetaanko kaikki tähän selaimeen tallennetut arviot? Tätä ei voi perua.",
    empty: "Ei tallennettuja arvioita. Luo Resilience Signature ja tallenna Arvioihin.",
    emptyCta: "Luo Resilience Signature",
    saved: "Tallennetut arviot",
    compare: "Vertaa",
    compareTitle: "Vertaa arvioita",
    compareHint:
      "Valitse kaksi tallennettua ajoa. Aja sama kohde uudelleen, kun polku tai velvoite muuttuu, ja vertaa mikä siirtyi. Piste, hakemistopolut, riippumattomuuden tuntemattomat ja katselmusaukot pysyvät erillään.",
    compareMoved: "{n} kenttää siirtyi",
    compareSame: "Mikään vertailtu kenttä ei siirtynyt",
    export: "Vie markdown",
    exportPrint: "Tulosta / PDF",
    delete: "Poista",
    open: "Avaa",
    back: "← Kaikki arviot",
    pickA: "Arvio A",
    pickB: "Arvio B",
    runCompare: "Näytä vertailu",
    clearCompare: "Tyhjennä",
    detail: "Arvion tiedot",
    coords: "Koordinaatit",
    scenario: "Skenaario",
    assumptions: "Oletukset",
    inputs: "Syötteet",
    analysis: "Analyysi",
    providers: "Toimittajavertailu",
    recommendation: "Suositus",
    evidence: "Näyttö",
    date: "Päivä",
    methodology: "Menetelmäversio",
    depth: "Syvyys",
    notes: "Muistiinpanot",
    executive: "Yhteenveto",
    findings: "Löydökset",
    limitations: "Rajoitteet",
    reportTitle: "GRYPS Research Assessment",
    researchOnly: "Tutkimusprototyyppi · Suuntaa-antava analyysi — ei hankintaneuvontaa.",
    navCta: "Luo Resilience Signature",
    none: "—",
    noRiskFlag: "Ei Model v0.4 -riskimerkintää. Tuntematon riippumattomuus ei ole hyväksyntä.",
    rankedOptions: "Sijoitetut yhteysvaihtoehdot",
    full: "Täysi",
    abbreviated: "Lyhennetty",
    rerun: "Aja uudelleen Advisorissa",
    posture: "Kohteen yhteysasento",
    duty: "Velvoite, jonka on jatkuttava",
    degraded: "Hyväksyttävä heikennetty tila",
    backup: "Varapolku testattu",
    autonomy: "Autonomia",
    criticality: "Kriittisyys",
    setup: "Kokoonpano",
    priorities: "Prioriteetit",
    assumptionSky: "Selkeä taivasnäkymä oletetaan, ellei maastonäyttö sitä kumoa.",
    assumptionCatalog: "Katalogiluottamus on tutkimusheuristiikka, ei mitattu käytettävyys.",
  },
} as const;

type UiCopy = (typeof COPY)["en"] | (typeof COPY)["fi"];

type Mode = "list" | "detail" | "compare" | "export";

function fmtDate(iso: string, lang: "en" | "fi") {
  return new Date(iso).toLocaleDateString(lang === "fi" ? "fi-FI" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ResearchWorkspaceView({ initialId }: { initialId?: string | null }) {
  const [lang, setLang] = useLang();
  const t = COPY[lang];
  const items = useSyncExternalStore(
    subscribeSavedAssessments,
    getSavedAssessmentsSnapshot,
    getSavedAssessmentsServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [mode, setMode] = useState<Mode>("list");
  const [activeId, setActiveId] = useState<string | null>(initialId ?? null);
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [openedInitial, setOpenedInitial] = useState(false);
  const environmentAttempted = useRef(new Set<string>());

  if (hydrated && !openedInitial) {
    setOpenedInitial(true);
    if (initialId && items.some((item) => item.id === initialId)) {
      setActiveId(initialId);
      setMode("detail");
    }
  }

  const active = useMemo(
    () =>
      activeId ? (items.find((i) => i.id === activeId) ?? getSavedAssessment(activeId)) : undefined,
    [activeId, items]
  );

  const left = compareA ? getSavedAssessment(compareA) : undefined;
  const right = compareB ? getSavedAssessment(compareB) : undefined;
  const compareRows = left && right ? buildComparisonRows(left, right, lang) : [];

  function openDetail(id: string) {
    setActiveId(id);
    setMode("detail");
  }

  function handleDelete(id: string) {
    deleteSavedAssessment(id);
    if (activeId === id) {
      setActiveId(null);
      setMode("list");
    }
  }

  function handleClearAll() {
    if (!window.confirm(t.clearAllConfirm)) return;
    clearSavedAssessments();
    setActiveId(null);
    setCompareA("");
    setCompareB("");
    setMode("list");
  }

  async function ensureEnvironment(a: SavedResearchAssessment): Promise<SavedResearchAssessment> {
    const existing = environmentOf(a);
    if (
      existing &&
      existing.weather.status === "retrieved" &&
      existing.space_weather.status === "retrieved"
    ) {
      return getSavedAssessment(a.id) ?? a;
    }
    if (a.inputs.lat == null || a.inputs.lng == null) return a;
    try {
      const res = await fetch(
        `/api/environment?lat=${encodeURIComponent(String(a.inputs.lat))}&lng=${encodeURIComponent(String(a.inputs.lng))}`
      );
      if (!res.ok) return a;
      const environment = (await res.json()) as AdjacentEnvironment;
      if (!environment?.weather || !environment?.space_weather) return a;
      updateSavedEnvironment(a.id, environment);
      return getSavedAssessment(a.id) ?? { ...a, environment };
    } catch {
      return a;
    }
  }

  async function handleExportMd(a: SavedResearchAssessment) {
    const ready = await ensureEnvironment(a);
    const md = exportAssessmentMarkdown(ready, lang);
    downloadTextFile(`gryps-${slugifyTitle(a.title)}.md`, md);
  }

  useEffect(() => {
    if (!activeId || environmentAttempted.current.has(activeId)) return;
    environmentAttempted.current.add(activeId);
    const current = getSavedAssessment(activeId);
    if (!current) return;
    const stored = environmentOf(current);
    if (
      stored &&
      stored.weather.status === "retrieved" &&
      stored.space_weather.status === "retrieved"
    ) {
      return;
    }
    void ensureEnvironment(current);
  }, [activeId]);

  const btn: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    backgroundColor: "var(--surface2)",
    border: "1px solid var(--border2)",
    borderRadius: 6,
    padding: "8px 12px",
    cursor: "pointer",
    fontFamily: "var(--font-ui)",
    fontWeight: 600,
    fontSize: 12,
    color: "var(--text-muted)",
  };

  if (!hydrated) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
        <Header lang={lang} onLangChange={setLang} ctaHref="/#advisor" ctaLabel={t.navCta} />
        <main
          className="gryps-page-under-nav"
          style={{ maxWidth: 960, margin: "0 auto", paddingLeft: 24, paddingRight: 24 }}
        />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <Header lang={lang} onLangChange={setLang} ctaHref="/#advisor" useIaNav />

      <main
        className="gryps-page-under-nav"
        style={{
          maxWidth: 960,
          margin: "0 auto",
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 80,
        }}
      >
        <Breadcrumbs
          lang={lang}
          items={[
            { en: "Assess", fi: "Arvioi" },
            { en: "Assessments", fi: "Arviot" },
          ]}
        />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
          }}
        >
          {t.eyebrow}
        </p>
        <h1
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 36,
            fontWeight: 700,
            color: "var(--text)",
            letterSpacing: "-0.02em",
            margin: "12px 0 16px",
          }}
        >
          {t.title}
        </h1>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 16,
            color: "var(--text-muted)",
            lineHeight: 1.7,
            maxWidth: 640,
            marginBottom: 12,
          }}
        >
          {t.lead}
        </p>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 11,
            color: "var(--accent-amber)",
            lineHeight: 1.55,
            marginBottom: 28,
            maxWidth: 640,
          }}
        >
          {t.disclosure}
        </p>

        <div
          className="gryps-no-print"
          style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}
        >
          <button
            type="button"
            style={{
              ...btn,
              borderColor: mode === "list" ? "var(--accent-blue)" : "var(--border2)",
              color: mode === "list" ? "var(--accent-blue)" : "var(--text-muted)",
            }}
            onClick={() => setMode("list")}
          >
            {t.saved}
          </button>
          <button
            type="button"
            style={{
              ...btn,
              borderColor: mode === "compare" ? "var(--accent-blue)" : "var(--border2)",
              color: mode === "compare" ? "var(--accent-blue)" : "var(--text-muted)",
            }}
            onClick={() => setMode("compare")}
          >
            <GitCompare size={13} /> {t.compare}
          </button>
        </div>

        {mode === "list" && (
          <ListPanel
            items={items}
            t={t}
            lang={lang}
            onClearAll={handleClearAll}
            onOpen={openDetail}
            onDelete={handleDelete}
            onExport={handleExportMd}
            onExportPrint={(id) => {
              setActiveId(id);
              setMode("export");
            }}
            btn={btn}
          />
        )}

        {mode === "detail" && active && (
          <DetailPanel
            a={active}
            t={t}
            lang={lang}
            onBack={() => setMode("list")}
            onExport={() => handleExportMd(active)}
            onExportPrint={() => setMode("export")}
            onDelete={() => handleDelete(active.id)}
            btn={btn}
          />
        )}

        {mode === "compare" && (
          <ComparePanel
            items={items}
            t={t}
            lang={lang}
            compareA={compareA}
            compareB={compareB}
            setCompareA={setCompareA}
            setCompareB={setCompareB}
            rows={compareRows}
            btn={btn}
          />
        )}

        {mode === "export" && active && (
          <ExportReport
            a={active}
            t={t}
            lang={lang}
            onBack={() => setMode("detail")}
            onDownload={() => handleExportMd(active)}
            btn={btn}
          />
        )}
      </main>

      <Footer lang={lang} footerRights={grypsCopyright(lang)} />
    </div>
  );
}

function ListPanel({
  items,
  t,
  lang,
  onOpen,
  onDelete,
  onClearAll,
  onExport,
  onExportPrint,
  btn,
}: {
  items: SavedResearchAssessment[];
  t: UiCopy;
  lang: "en" | "fi";
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onExport: (a: SavedResearchAssessment) => void;
  onExportPrint: (id: string) => void;
  btn: CSSProperties;
}) {
  if (!items.length) {
    return (
      <div
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "32px 24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            color: "var(--text-muted)",
            marginBottom: 20,
            lineHeight: 1.6,
          }}
        >
          {t.empty}
        </p>
        <Link
          href="/#advisor"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "var(--cta-gradient)",
            color: "#070B12",
            fontFamily: "var(--font-ui)",
            fontWeight: 700,
            fontSize: 13,
            padding: "12px 20px",
            borderRadius: 6,
            textDecoration: "none",
          }}
        >
          {t.emptyCta} <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const groups = groupAssessmentsBySite(items);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="gryps-no-print" style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="button" style={{ ...btn, color: "var(--accent-red)" }} onClick={onClearAll}>
          <Trash2 size={12} /> {t.clearAll}
        </button>
      </div>
      {groups.map((group) => {
        const latest = group.versions[0];
        const versionLabel =
          group.versions.length === 1
            ? t.versionOne
            : t.versions.replace("{n}", String(group.versions.length));
        return (
          <section
            key={group.key}
            style={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "16px 18px",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 16,
                fontWeight: 700,
                color: "var(--text)",
                margin: 0,
              }}
            >
              {latest.title}
            </p>
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 11,
                color: "var(--text-dim)",
                margin: "6px 0 12px",
              }}
            >
              {versionLabel}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {group.versions.map((a) => {
                const score = scoreOf(a);
                const grade = gradeOf(a);
                const gc = gradeColor(grade);
                const gtc = gradeTextColor(grade);
                return (
                  <div
                    key={a.id}
                    style={{
                      backgroundColor: "var(--surface2)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      padding: "12px 14px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 16,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <button
                          type="button"
                          onClick={() => onOpen(a.id)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            cursor: "pointer",
                            textAlign: "left",
                            fontFamily: "var(--font-ui)",
                            fontSize: 14,
                            fontWeight: 700,
                            color: "var(--text)",
                          }}
                        >
                          {fmtDate(a.savedAt, lang)} · {a.depth === "full" ? t.full : t.abbreviated}{" "}
                          · {recommendedProvider(a)}
                        </button>
                      </div>
                      <span
                        style={{
                          fontFamily: "var(--font-data)",
                          fontSize: 14,
                          fontWeight: 900,
                          color: gtc,
                          border: `1px solid ${gc}55`,
                          borderRadius: 6,
                          padding: "4px 10px",
                          alignSelf: "flex-start",
                        }}
                      >
                        {grade} · {score}
                      </span>
                    </div>
                    <div
                      className="gryps-no-print"
                      style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}
                    >
                      <button type="button" style={btn} onClick={() => onOpen(a.id)}>
                        {t.open}
                      </button>
                      <button type="button" style={btn} onClick={() => onExport(a)}>
                        <Download size={12} /> {t.export}
                      </button>
                      <button type="button" style={btn} onClick={() => onExportPrint(a.id)}>
                        {t.exportPrint}
                      </button>
                      <button
                        type="button"
                        style={{ ...btn, color: "var(--accent-red)" }}
                        onClick={() => onDelete(a.id)}
                      >
                        <Trash2 size={12} /> {t.delete}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DetailPanel({
  a,
  t,
  lang,
  onBack,
  onExport,
  onExportPrint,
  onDelete,
  btn,
}: {
  a: SavedResearchAssessment;
  t: UiCopy;
  lang: "en" | "fi";
  onBack: () => void;
  onExport: () => void;
  onExportPrint: () => void;
  onDelete: () => void;
  btn: CSSProperties;
}) {
  const score = scoreOf(a);
  const grade = gradeOf(a);
  const gtc = gradeTextColor(grade);
  const gc = gradeColor(grade);
  const model = a.result?.modelVersion ?? a.abbreviated?.modelVersion ?? MODEL_VERSION;
  const derived = a.result ? attachDerivedAssessment(a.result, a.inputs) : undefined;
  const evidence = derived?.evidence;
  const rec = a.result?.intelligence?.recommendation;
  const comparison = a.result?.intelligence?.comparison ?? [];
  const posture = postureOf(a);

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="gryps-no-print"
        style={{
          background: "none",
          border: "none",
          color: "var(--accent-blue)",
          cursor: "pointer",
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          marginBottom: 16,
          padding: 0,
        }}
      >
        {t.back}
      </button>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
            }}
          >
            {t.detail}
          </p>
          <h2
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 24,
              fontWeight: 700,
              color: "var(--text)",
              marginTop: 6,
            }}
          >
            {a.title}
          </h2>
        </div>
        <span
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 18,
            fontWeight: 900,
            color: gtc,
            border: `1px solid ${gc}55`,
            borderRadius: 6,
            padding: "6px 12px",
            height: "fit-content",
          }}
        >
          {grade} · {score}/100
        </span>
      </div>

      <div
        className="gryps-no-print"
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}
      >
        <button type="button" style={btn} onClick={onExport}>
          <Download size={12} /> {t.export}
        </button>
        <button type="button" style={btn} onClick={onExportPrint}>
          <FileText size={12} /> {t.exportPrint}
        </button>
        <button type="button" style={{ ...btn, color: "var(--accent-red)" }} onClick={onDelete}>
          <Trash2 size={12} /> {t.delete}
        </button>
        <Link href={advisorRerunHref(a.inputs)} style={{ ...btn, textDecoration: "none" }}>
          {t.rerun}
        </Link>
      </div>

      <MetaGrid t={t} lang={lang} a={a} model={model} />

      <Section label={t.executive}>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            color: "var(--text-muted)",
            lineHeight: 1.7,
          }}
        >
          {localizeSignatureSummary(
            a.result?.resilience_signature.summary ??
              a.abbreviated?.resilience_signature.summary ??
              t.none,
            lang
          )}
        </p>
      </Section>

      <Section label={t.inputs}>
        <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            [
              t.coords,
              a.inputs.lat != null && a.inputs.lng != null
                ? `${a.inputs.lat.toFixed(2)}°N · ${a.inputs.lng.toFixed(2)}°E`
                : t.none,
            ],
            [t.scenario, a.scenarioLabel ?? localizeSector(a.inputs.sector, lang)],
            [t.autonomy, localizeAutonomy(a.inputs.autonomy_level, lang)],
            [t.criticality, localizeCriticality(a.inputs.operation_criticality, lang)],
            [t.setup, a.inputs.current_setup?.trim() || t.none],
            [
              t.priorities,
              (a.inputs.priorities ?? []).map((p) => localizePriority(p, lang)).join(", ") ||
                t.none,
            ],
            [t.duty, a.inputs.duty_must_continue?.trim() || t.none],
            [t.degraded, a.inputs.degraded_state?.trim() || t.none],
            [t.backup, localizePostureTri(a.inputs.backup_tested ?? "unknown", lang)],
          ].map(([k, v]) => (
            <div
              key={k as string}
              style={{ display: "flex", justifyContent: "space-between", gap: 12 }}
            >
              <dt
                style={{ fontFamily: "var(--font-data)", fontSize: 10, color: "var(--text-dim)" }}
              >
                {k}
              </dt>
              <dd
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 13,
                  color: "var(--text)",
                  margin: 0,
                  textAlign: "right",
                }}
              >
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <div style={{ marginBottom: 24 }}>
        <SitePosturePanel posture={posture} lang={lang} />
      </div>
      <div style={{ marginBottom: 24 }}>
        <SiteWhatIf input={a.inputs} lang={lang} />
      </div>

      <Section label={t.assumptions}>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {(evidence?.assumptions ?? [t.assumptionSky, t.assumptionCatalog]).map((x) => (
            <li
              key={x.slice(0, 40)}
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text-muted)",
                lineHeight: 1.55,
                marginBottom: 6,
              }}
            >
              {localizeEvidenceAssumption(x, lang)}
            </li>
          ))}
        </ul>
      </Section>

      <Section label={t.analysis}>
        {a.result?.risk_factors?.length ? (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {a.result.risk_factors.map((r) => (
              <li
                key={r.label}
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 13,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                  marginBottom: 8,
                }}
              >
                <strong style={{ color: "var(--text)" }}>{r.label}</strong> ({r.severity}) —{" "}
                {r.detail}
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--text-muted)" }}>
            {(a.abbreviated?.top_risks ?? [])
              .map((r) => `${r.label} (${r.severity})`)
              .join(" · ") || t.noRiskFlag}
          </p>
        )}
      </Section>

      <Section label={t.providers}>
        {comparison.length ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
              <thead>
                <tr>
                  {["", ...comparison.map((c) => c.provider)].map((h) => (
                    <th
                      key={h || "blank"}
                      style={{
                        textAlign: "left",
                        fontFamily: "var(--font-ui)",
                        fontSize: 12,
                        color: "var(--text)",
                        padding: "6px 8px",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["coverage", "latency", "resilience", "hardware", "best_for"] as const).map(
                  (key) => (
                    <tr key={key}>
                      <td
                        style={{
                          fontFamily: "var(--font-data)",
                          fontSize: 10,
                          color: "var(--text-dim)",
                          padding: "8px",
                        }}
                      >
                        {key}
                      </td>
                      {comparison.map((c) => (
                        <td
                          key={c.provider + key}
                          style={{
                            fontFamily: "var(--font-ui)",
                            fontSize: 12,
                            color: "var(--text)",
                            padding: "8px",
                          }}
                        >
                          {c[key]}
                        </td>
                      ))}
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        ) : rankedOptionsOf(a).length ? (
          <>
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                marginBottom: 10,
              }}
            >
              {t.rankedOptions}
            </p>
            <ol style={{ margin: 0, paddingLeft: 18 }}>
              {rankedOptionsOf(a).map((option, index) => (
                <li
                  key={`${option.provider}-${index}`}
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    color: "var(--text)",
                    lineHeight: 1.55,
                    marginBottom: 6,
                  }}
                >
                  <strong>{option.provider}</strong>
                  {` · ${localizeRankType(option.type, lang)} · ${catalogConfidenceLabel(option.confidence, lang)}%`}
                  <span
                    style={{ color: "var(--text-muted)" }}
                  >{` — ${localizeRankNote(option.note, lang)}`}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--text-muted)" }}>
            {recommendedProvider(a)}
          </p>
        )}
      </Section>

      <Section label={t.recommendation}>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            color: "var(--text)",
            lineHeight: 1.7,
          }}
        >
          {rec?.headline
            ? localizeHeadline(rec.headline, lang)
            : localizeRecommendationWhy(
                a.result?.recommendation ?? a.abbreviated?.recommended.why ?? t.none,
                lang
              )}
        </p>
        {rec?.primary_reason && (
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text-muted)",
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            {localizeRecommendationWhy(rec.primary_reason, lang)}
          </p>
        )}
      </Section>

      <Section label={t.evidence}>
        {evidence ? (
          <>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text-muted)",
                lineHeight: 1.65,
                marginBottom: 10,
              }}
            >
              {evidence.methodology_summary}
            </p>
            <p style={{ fontFamily: "var(--font-data)", fontSize: 11, color: "var(--text-dim)" }}>
              {evidence.environment_theme} · {evidence.confidence.band} ({evidence.confidence.score}
              %)
            </p>
          </>
        ) : (
          <p style={{ fontFamily: "var(--font-ui)", fontSize: 13, color: "var(--text-dim)" }}>
            {lang === "fi"
              ? "Täysi näyttöpaketti avatuissa arvioissa."
              : "Full evidence package on unlocked assessments."}
          </p>
        )}
      </Section>

      {a.scenarioSlug && (
        <p style={{ marginTop: 16 }}>
          <Link
            href={`/scenarios/${a.scenarioSlug}`}
            style={{ color: "var(--accent-blue)", fontFamily: "var(--font-ui)", fontSize: 13 }}
          >
            {lang === "fi" ? "Avaa skenaario →" : "Open scenario →"}
          </Link>
        </p>
      )}
    </div>
  );
}

function MetaGrid({
  t,
  lang,
  a,
  model,
}: {
  t: UiCopy;
  lang: "en" | "fi";
  a: SavedResearchAssessment;
  model: string;
}) {
  const rows = [
    [t.date, fmtDate(a.savedAt, lang)],
    [t.methodology, model],
    [t.depth, a.depth === "full" ? t.full : t.abbreviated],
    [
      t.coords,
      a.inputs.lat != null && a.inputs.lng != null
        ? `${a.inputs.lat.toFixed(2)}°N · ${a.inputs.lng.toFixed(2)}°E`
        : t.none,
    ],
  ];
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        marginBottom: 28,
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "14px 16px",
      }}
      className="gryps-output-grid"
    >
      {rows.map(([k, v]) => (
        <div key={k}>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
            }}
          >
            {k}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text)",
              marginTop: 4,
            }}
          >
            {v}
          </p>
        </div>
      ))}
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          marginBottom: 10,
        }}
      >
        {label}
      </p>
      {children}
    </section>
  );
}

function compareOptionLabel(item: SavedResearchAssessment, lang: "en" | "fi"): string {
  const when = item.savedAt.replace("T", " ").slice(0, 16);
  const power = localizePostureTri(item.inputs.shared_power ?? "unknown", lang);
  return `${item.title} · ${when} · ${lang === "fi" ? "sähkö" : "power"} ${power}`;
}

function ComparePanel({
  items,
  t,
  lang,
  compareA,
  compareB,
  setCompareA,
  setCompareB,
  rows,
  btn,
}: {
  items: SavedResearchAssessment[];
  t: UiCopy;
  lang: "en" | "fi";
  compareA: string;
  compareB: string;
  setCompareA: (v: string) => void;
  setCompareB: (v: string) => void;
  rows: ReturnType<typeof buildComparisonRows>;
  btn: CSSProperties;
}) {
  const selectStyle: CSSProperties = {
    width: "100%",
    backgroundColor: "var(--surface2)",
    border: "1px solid var(--border2)",
    borderRadius: 6,
    padding: "10px 12px",
    fontFamily: "var(--font-ui)",
    fontSize: 13,
    color: "var(--text)",
  };

  return (
    <div>
      <h2
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 20,
          fontWeight: 700,
          color: "var(--text)",
          marginBottom: 8,
        }}
      >
        {t.compareTitle}
      </h2>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          color: "var(--text-muted)",
          lineHeight: 1.6,
          marginBottom: 20,
          maxWidth: 640,
        }}
      >
        {t.compareHint}
      </p>
      {rows.length > 0 && (
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 11,
            color: "var(--text-muted)",
            letterSpacing: "0.04em",
            marginBottom: 12,
          }}
        >
          {(() => {
            const moved = rows.filter((row) => row.a !== row.b).length;
            return moved === 0 ? t.compareSame : t.compareMoved.replace("{n}", String(moved));
          })()}
        </p>
      )}

      {items.length < 2 ? (
        <p style={{ fontFamily: "var(--font-ui)", fontSize: 14, color: "var(--text-dim)" }}>
          {lang === "fi"
            ? "Tallenna vähintään kaksi arviota vertailua varten."
            : "Save at least two assessments to compare."}
        </p>
      ) : (
        <>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}
            className="gryps-output-grid"
          >
            <div>
              <label
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--text-dim)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t.pickA}
              </label>
              <select
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                style={selectStyle}
              >
                <option value="">{t.none}</option>
                {items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {compareOptionLabel(i, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--text-dim)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t.pickB}
              </label>
              <select
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                style={selectStyle}
              >
                <option value="">{t.none}</option>
                {items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {compareOptionLabel(i, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            style={{ ...btn, marginBottom: 20 }}
            onClick={() => {
              setCompareA("");
              setCompareB("");
            }}
          >
            {t.clearCompare}
          </button>

          {rows.length > 0 && (
            <div
              style={{
                overflowX: "auto",
                backgroundColor: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "12px 8px",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
                <thead>
                  <tr>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "8px",
                        fontFamily: "var(--font-data)",
                        fontSize: 10,
                        color: "var(--text-dim)",
                      }}
                    />
                    <th
                      style={{
                        textAlign: "left",
                        padding: "8px",
                        fontFamily: "var(--font-ui)",
                        fontSize: 13,
                        color: "var(--accent-blue)",
                      }}
                    >
                      A
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "8px",
                        fontFamily: "var(--font-ui)",
                        fontSize: 13,
                        color: "var(--accent-cyan)",
                      }}
                    >
                      B
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const moved = row.a !== row.b;
                    return (
                      <tr key={row.key}>
                        <td
                          style={{
                            padding: "10px 8px",
                            borderTop: "1px solid var(--border)",
                            fontFamily: "var(--font-data)",
                            fontSize: 10,
                            color: moved ? "var(--accent-amber)" : "var(--text-dim)",
                            verticalAlign: "top",
                          }}
                        >
                          {lang === "fi" ? row.labelFi : row.labelEn}
                        </td>
                        <td
                          style={{
                            padding: "10px 8px",
                            borderTop: "1px solid var(--border)",
                            fontFamily: "var(--font-ui)",
                            fontSize: 13,
                            color: "var(--text)",
                            verticalAlign: "top",
                            backgroundColor: moved ? "rgba(245,184,74,0.08)" : "transparent",
                          }}
                        >
                          {row.a}
                        </td>
                        <td
                          style={{
                            padding: "10px 8px",
                            borderTop: "1px solid var(--border)",
                            fontFamily: "var(--font-ui)",
                            fontSize: 13,
                            color: "var(--text)",
                            verticalAlign: "top",
                            backgroundColor: moved ? "rgba(245,184,74,0.08)" : "transparent",
                          }}
                        >
                          {row.b}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ExportReport({
  a,
  t,
  lang,
  onBack,
  onDownload,
  btn,
}: {
  a: SavedResearchAssessment;
  t: UiCopy;
  lang: "en" | "fi";
  onBack: () => void;
  onDownload: () => void;
  btn: CSSProperties;
}) {
  const score = scoreOf(a);
  const grade = gradeOf(a);
  const model = a.result?.modelVersion ?? a.abbreviated?.modelVersion ?? MODEL_VERSION;
  const derived = a.result ? attachDerivedAssessment(a.result, a.inputs) : undefined;
  const evidence = derived?.evidence;
  const rec = a.result?.intelligence?.recommendation;
  const comparison = a.result?.intelligence?.comparison ?? [];
  const posture = postureOf(a);

  return (
    <div>
      <div
        className="gryps-no-print"
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}
      >
        <button type="button" style={btn} onClick={onBack}>
          {t.back}
        </button>
        <button type="button" style={btn} onClick={onDownload}>
          <Download size={12} /> {t.export}
        </button>
        <button type="button" style={btn} onClick={() => window.print()}>
          <FileText size={12} /> {t.exportPrint}
        </button>
      </div>

      <div
        className="gryps-print-target"
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "28px 28px 36px",
        }}
      >
        <GrypsPrintBrand />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
            marginTop: 16,
          }}
        >
          {t.reportTitle}
        </p>
        <h2
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 26,
            fontWeight: 700,
            color: "var(--text)",
            margin: "10px 0 8px",
          }}
        >
          {a.title}
        </h2>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 11,
            color: "var(--text-dim)",
            marginBottom: 20,
          }}
        >
          {fmtDate(a.savedAt, lang)} · {model} · {score}/100 · {grade}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 12,
            color: "var(--accent-amber)",
            marginBottom: 28,
          }}
        >
          {t.researchOnly}
        </p>

        <ExportSection title={t.executive}>
          {localizeSignatureSummary(
            a.result?.resilience_signature.summary ??
              a.abbreviated?.resilience_signature.summary ??
              t.none,
            lang
          )}
        </ExportSection>

        <ExportSection title={t.scenario}>
          {[
            a.scenarioLabel ?? localizeSector(a.inputs.sector, lang),
            a.inputs.priorities?.length
              ? `${t.priorities}: ${a.inputs.priorities.map((p) => localizePriority(p, lang)).join(", ")}`
              : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </ExportSection>

        <ExportSection title={t.inputs}>
          {[
            `${t.coords}: ${a.inputs.lat != null && a.inputs.lng != null ? `${a.inputs.lat}°N, ${a.inputs.lng}°E` : "—"}`,
            `${t.autonomy}: ${localizeAutonomy(a.inputs.autonomy_level, lang)}`,
            `${t.criticality}: ${localizeCriticality(a.inputs.operation_criticality, lang)}`,
            `${t.setup}: ${a.inputs.current_setup?.trim() || "—"}`,
            `${t.duty}: ${a.inputs.duty_must_continue?.trim() || t.none}`,
            `${t.degraded}: ${a.inputs.degraded_state?.trim() || t.none}`,
            `${t.backup}: ${localizePostureTri(a.inputs.backup_tested ?? "unknown", lang)}`,
          ].join("\n")}
        </ExportSection>

        <div style={{ marginBottom: 24 }}>
          <SitePosturePanel posture={posture} lang={lang} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <SiteWhatIf input={a.inputs} lang={lang} />
        </div>

        <ExportSection title={t.findings}>
          {(a.result?.risk_factors ?? [])
            .map((r) => `${r.label} (${r.severity}): ${r.detail}`)
            .join("\n") ||
            (a.abbreviated?.top_risks ?? []).map((r) => `${r.label} (${r.severity})`).join("\n") ||
            t.noRiskFlag}
        </ExportSection>

        <ExportSection title={t.providers}>
          {comparison.length
            ? comparison
                .map(
                  (c) =>
                    `${c.provider}: coverage ${c.coverage}, latency ${c.latency}, resilience ${c.resilience}, best for ${c.best_for}`
                )
                .join("\n")
            : rankedOptionsOf(a)
                .map((o) => `${o.provider} (${o.type}) · ${o.confidence}% — ${o.note}`)
                .join("\n") || recommendedProvider(a)}
        </ExportSection>

        <ExportSection title={t.recommendation}>
          {rec
            ? `${localizeHeadline(rec.headline, lang)}\n${localizeRecommendationWhy(rec.primary_reason, lang)}`
            : localizeRecommendationWhy(
                a.result?.recommendation ?? a.abbreviated?.recommended.why ?? t.none,
                lang
              )}
        </ExportSection>

        <ExportSection title={t.evidence}>
          {evidence
            ? `${evidence.methodology_summary}\n${evidence.environment_theme} · confidence ${evidence.confidence.band} (${evidence.confidence.score}%)`
            : t.none}
        </ExportSection>

        <ExportSection title={t.limitations}>
          {(
            evidence?.limitations ?? [
              "Not a site survey, live RF feed, procurement advice, or certification.",
            ]
          ).join("\n")}
        </ExportSection>

        <ExportSection title={t.methodology}>
          {`GRYPS ${model} — experimental Connectivity Intelligence. See /methodology. Indicative research output only.`}
        </ExportSection>
      </div>
    </div>
  );
}

function ExportSection({ title, children }: { title: string; children: string }) {
  return (
    <section style={{ marginBottom: 22 }}>
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          marginBottom: 8,
        }}
      >
        {title.toUpperCase()}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 14,
          color: "var(--text-muted)",
          lineHeight: 1.7,
          whiteSpace: "pre-wrap",
        }}
      >
        {children}
      </p>
    </section>
  );
}
