"use client";
import {
  Suspense,
  useState,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, LocateFixed, Download } from "lucide-react";
import {
  ResilienceOutput,
  type AdvisoryResult,
  type AssessmentInputs,
  type RealDataEvidence,
} from "@/components/ResilienceOutput";
import {
  HelpImproveGryps,
  InitialAssessment,
  UnlockFullAssessment,
} from "@/components/AdvisorFunnel";
import { SaveToWorkspace } from "@/components/SaveToWorkspace";
import { TeaserContinuity } from "@/components/TeaserContinuity";
import { CompositionBars } from "@/components/CompositionBars";
import { isAbbreviatedAssessment, type AbbreviatedAssessment } from "@/lib/abbreviate-result";
import {
  advisorRerunHref,
  assessmentInputsFromStored,
  attachDerivedAssessment,
  postureFromInputs,
} from "@/lib/attach-derived";
import {
  buildAssessmentTitle,
  downloadTextFile,
  exportAssessmentMarkdown,
  slugifyTitle,
} from "@/lib/research-workspace";
import {
  applyAdjacentEnvironment,
  normalizeTriState,
  type AdjacentEnvironment,
  type SitePosture,
} from "@/lib/site-posture";
import { GrypsPrintBrand } from "@/components/GrypsMark";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TopChrome } from "@/components/TopChrome";
import { grypsCopyright } from "@/lib/gryps-copyright";
import { coordsInNordicEnvelope } from "@/lib/nordic-envelope";
import { useLang } from "@/lib/use-lang";
import { PolarAtmosphere } from "@/components/PolarAtmosphere";
import { HomeOrientation } from "@/components/HomeOrientation";
import { gradeColor, gradeTextColor } from "@/lib/resilience-colors";
import { ADVISOR_PROVIDERS, providersToSetupString } from "@/lib/deterministic-score";
import {
  ADVISOR_PRIORITIES,
  PRIORITY_LABELS,
  type AdvisorPriorityId,
} from "@/lib/advisor-priorities";
import {
  HERO_CLAIMS_LIMITATIONS_HREF,
  HERO_CLAIMS_REGISTER,
  HERO_DEFAULT_LATITUDE_ID,
  HERO_DEMO_INPUT,
  HERO_DEMO_PROFILE_EN,
  HERO_DEMO_PROFILE_FI,
  HERO_DEMO_SCENARIO_EN,
  HERO_DEMO_SCENARIO_FI,
  HERO_LATITUDE_TICKS,
  buildHeroAdvisorHref,
  getHeroLatitudeResult,
  getHeroLatitudeTick,
  type HeroLatitudeId,
} from "@/lib/hero-demo";
import type { DeterministicResult } from "@/lib/deterministic-score";
import { MODEL_VERSION, SCORING_ENGINE, SCORING_MODEL_LABEL } from "@/lib/model-constants";
import {
  advisorFormAutonomyLabel,
  advisorFormCriticalityLabel,
  advisorFormSectorLabel,
  catalogConfidenceLabel,
  localizeRankNote,
  localizeRiskLabel,
} from "@/lib/rank-copy";
import dynamic from "next/dynamic";
import { buildMimirSignatureContext, chipsFromResult } from "@/lib/mimir/signature-context";

const MimirAssistant = dynamic(
  () => import("@/components/MimirAssistant").then((mod) => mod.MimirAssistant),
  { ssr: false }
);

function gradeBadgeBg(grade: string): string {
  const c = gradeColor(grade);
  return `${c}1F`;
}

function FadeUp({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.classList.add("is-inview");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-inview");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`gryps-fade-up ${className}`.trim()}>
      {children}
    </div>
  );
}

function StickyMobileCta({ label, href }: { label: string; href: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("gryps-hero");
    const advisor = document.getElementById("advisor");
    const footer =
      document.getElementById("gryps-footer") ?? document.querySelector("footer.gryps-footer");
    if (!hero || !advisor) return;

    let pastHero = false;
    let nearAdvisor = false;
    let nearFooter = false;

    const update = () => {
      const vh = window.innerHeight;
      const scrollRoot = document.scrollingElement ?? document.documentElement;
      const distBottom = scrollRoot.scrollHeight - (scrollRoot.scrollTop + vh);
      // Sticky bar ≈ 72–96px; hide early so copyright never sits under it.
      const nearPageEnd = distBottom < 160;

      let footerInView = nearFooter;
      if (footer) {
        const top = footer.getBoundingClientRect().top;
        // Hide as soon as the footer peeks into the viewport (or earlier via IO).
        footerInView = nearFooter || top < vh;
      }

      setVisible(pastHero && !nearAdvisor && !footerInView && !nearPageEnd);
    };

    const heroIo = new IntersectionObserver(
      ([e]) => {
        pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        update();
      },
      { threshold: 0 }
    );
    const advisorIo = new IntersectionObserver(
      ([e]) => {
        nearAdvisor = e.isIntersecting;
        update();
      },
      { rootMargin: "80px 0px", threshold: 0 }
    );

    // Grow the root downward so we hide ~100px before the footer reaches the fold.
    const footerIo = footer
      ? new IntersectionObserver(
          ([e]) => {
            nearFooter = e.isIntersecting;
            update();
          },
          { rootMargin: "0px 0px 100px 0px", threshold: 0 }
        )
      : null;

    heroIo.observe(hero);
    advisorIo.observe(advisor);
    if (footer && footerIo) footerIo.observe(footer);

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    update();

    return () => {
      heroIo.disconnect();
      advisorIo.disconnect();
      footerIo?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      className={`gryps-sticky-cta gryps-no-print${visible ? " is-visible" : ""}`}
      aria-hidden={!visible}
      {...(!visible ? { inert: true as const } : {})}
    >
      <a href={href} tabIndex={visible ? 0 : -1}>
        {label} <ArrowRight size={14} />
      </a>
    </div>
  );
}

const DEFAULT_LAT = String(HERO_DEMO_INPUT.lat);
const DEFAULT_LNG = String(HERO_DEMO_INPUT.lng);

function parseProvidersParam(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function inferProvidersFromSetup(setup: string): string[] {
  const s = setup.toLowerCase();
  if (!s.trim() || /\bnone\b|\bno connectivity\b/.test(s)) return ["none"];
  const ids: string[] = [];
  for (const p of ADVISOR_PROVIDERS) {
    if (p.aliases.some((a) => s.includes(a)) || s.includes(p.name.toLowerCase())) {
      if (!ids.includes(p.id)) ids.push(p.id);
    }
  }
  return ids.length ? ids : [];
}

// ── Advisor form ──────────────────────────────────────────────────────────────
const ANON_RUNS_KEY = "gryps-anon-runs";

function readAnonRuns(): number {
  try {
    const n = Number(localStorage.getItem(ANON_RUNS_KEY) ?? "0");
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function bumpAnonRuns(): number {
  const next = readAnonRuns() + 1;
  try {
    localStorage.setItem(ANON_RUNS_KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

function clearAnonRuns(): void {
  try {
    localStorage.removeItem(ANON_RUNS_KEY);
  } catch {
    /* ignore */
  }
}

function SignatureReveal({
  depth,
  abbreviated,
  full,
  assessmentInputs,
  realData,
  submissionId,
  useCase,
  lang,
  t,
  onReset,
}: {
  depth: "abbreviated" | "full";
  abbreviated?: AbbreviatedAssessment | null;
  full?: AdvisoryResult | null;
  assessmentInputs: AssessmentInputs;
  realData?: RealDataEvidence;
  submissionId: number | null;
  useCase?: string | null;
  lang: "en" | "fi";
  t: typeof COPY.en;
  onReset: () => void;
}) {
  const lines = useMemo(() => {
    const lat = assessmentInputs.lat ?? 68.2;
    const lng = assessmentInputs.lng ?? 27.4;
    const rows: { tag: string; color: string; text: string }[] = [
      {
        tag: "GRYPS-INIT",
        color: "var(--accent-blue)",
        text: `Evaluating site profile for ${lat}°N · ${lng}°E…`,
      },
    ];
    if (abbreviated) {
      const sig = abbreviated.resilience_signature;
      for (const r of abbreviated.top_risks.slice(0, 2)) {
        rows.push({
          tag: "RISK-FACT",
          color: "var(--accent-amber)",
          text: `${r.label} · ${r.severity}`,
        });
      }
      rows.push({
        tag: "OPTIONS",
        color: "var(--accent-cyan)",
        text: `${abbreviated.recommended.provider} · confidence ${abbreviated.recommended.confidence}`,
      });
      rows.push({
        tag: "SIGNATURE",
        color: "var(--accent-green)",
        text: `Resilience Signature computed: ${sig.score} · ${sig.grade}`,
      });
      rows.push({
        tag: "REPORT",
        color: "var(--accent-green)",
        text: "Initial assessment ready — full report gated",
      });
    } else if (full) {
      const sig = full.resilience_signature;
      for (const r of full.risk_factors.slice(0, 3)) {
        rows.push({
          tag: "RISK-FACT",
          color: "var(--accent-amber)",
          text: `${r.label} · ${r.severity}`,
        });
      }
      for (const g of full.redundancy_gaps.slice(0, 2)) {
        rows.push({ tag: "GAP", color: "var(--accent-amber)", text: g.label });
      }
      for (const o of full.connectivity_options.slice(0, 3)) {
        rows.push({
          tag: "OPTIONS",
          color: "var(--accent-cyan)",
          text: `${o.provider} · confidence ${o.confidence}`,
        });
      }
      rows.push({
        tag: "SIGNATURE",
        color: "var(--accent-green)",
        text: `Resilience Signature computed: ${sig.score} · ${sig.grade}`,
      });
      rows.push({
        tag: "REPORT",
        color: "var(--accent-green)",
        text: "Assessment complete — full advisory output ready",
      });
    }
    return rows;
  }, [abbreviated, full, assessmentInputs.lat, assessmentInputs.lng]);

  const [visible, setVisible] = useState(0);
  // Skip telemetry delay when restoring a full unlocked report (also avoids blank PDF page 1).
  const [done, setDone] = useState(() => depth === "full" && !!full);
  const [teaserPosture, setTeaserPosture] = useState<SitePosture | undefined>();
  const [copiedRerun, setCopiedRerun] = useState(false);

  useEffect(() => {
    if (done) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setVisible(i);
      if (i >= lines.length) {
        clearInterval(id);
        setTimeout(() => setDone(true), 400);
      }
    }, 450);
    return () => clearInterval(id);
  }, [lines, done]);

  if (!done) {
    return (
      <div
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "16px 18px",
          fontFamily: "var(--font-data)",
          fontSize: 11,
          lineHeight: 2,
          overflow: "hidden",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
            paddingBottom: 10,
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: "#2ED47A",
              boxShadow: "0 0 6px #2ED47A",
            }}
          />
          <span style={{ color: "var(--text-muted)", fontSize: 10, letterSpacing: "0.1em" }}>
            {t.telemetryHeader}
          </span>
        </div>
        {lines.map((line, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              gap: 12,
              opacity: idx < visible ? (idx === visible - 1 ? 1 : 0.45) : 0,
              transition: "opacity 0.35s ease",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <span style={{ color: line.color, minWidth: 80, flexShrink: 0 }}>[{line.tag}]</span>
            <span style={{ color: idx === visible - 1 ? "var(--text)" : "var(--text-muted)" }}>
              {line.text}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div
        className="gryps-print-target"
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
      >
        <GrypsPrintBrand />
        {depth === "full" && full ? (
          <ResilienceOutput
            result={full}
            input={assessmentInputs}
            realData={realData}
            lang={lang}
          />
        ) : abbreviated ? (
          <>
            <div className="gryps-result-toolbar gryps-no-print">
              <div className="gryps-result-toolbar-actions">
                <SaveToWorkspace
                  inputs={assessmentInputs}
                  abbreviated={abbreviated}
                  lang={lang}
                  hideNote
                />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="gryps-result-tool-btn"
                >
                  <Download size={13} /> {lang === "fi" ? "Lataa PDF" : "Download PDF"}
                </button>
                <button
                  type="button"
                  className="gryps-result-tool-btn"
                  onClick={() => {
                    void (async () => {
                      let posture = teaserPosture ?? postureFromInputs(assessmentInputs);
                      if (
                        !posture.environment &&
                        assessmentInputs.lat != null &&
                        assessmentInputs.lng != null
                      ) {
                        try {
                          const res = await fetch(
                            `/api/environment?lat=${encodeURIComponent(String(assessmentInputs.lat))}&lng=${encodeURIComponent(String(assessmentInputs.lng))}`
                          );
                          if (res.ok) {
                            const environment = (await res.json()) as AdjacentEnvironment;
                            if (environment?.weather && environment?.space_weather) {
                              posture = applyAdjacentEnvironment(posture, environment);
                            }
                          }
                        } catch {
                          /* keep posture without named series */
                        }
                      }
                      const title = buildAssessmentTitle(
                        assessmentInputs,
                        abbreviated.resilience_signature.score,
                        lang
                      );
                      const md = exportAssessmentMarkdown(
                        {
                          id: "teaser",
                          title,
                          savedAt: new Date().toISOString(),
                          depth: "abbreviated",
                          inputs: assessmentInputs,
                          abbreviated,
                          environment: posture.environment,
                        },
                        lang
                      );
                      downloadTextFile(`gryps-${slugifyTitle(title)}.md`, md);
                    })();
                  }}
                >
                  {lang === "fi" ? "Vie markdown" : "Export markdown"}
                </button>
                <button
                  type="button"
                  className="gryps-result-tool-btn"
                  onClick={() => {
                    const href = `${window.location.origin}${advisorRerunHref(assessmentInputs)}`;
                    void navigator.clipboard.writeText(href).then(() => {
                      setCopiedRerun(true);
                      window.setTimeout(() => setCopiedRerun(false), 2000);
                    });
                  }}
                >
                  {copiedRerun
                    ? lang === "fi"
                      ? "Linkki kopioitu"
                      : "Link copied"
                    : lang === "fi"
                      ? "Kopioi uudelleenajolinkki"
                      : "Copy re-run link"}
                </button>
              </div>
              <p className="gryps-result-tool-note">
                {lang === "fi"
                  ? "Alustava Signature yllä — sähköposti vain jos haluat pidemmän raportin. Ei tiliä."
                  : "Initial Signature above — email only if you want the longer report. No account."}
              </p>
            </div>
            <InitialAssessment
              result={abbreviated}
              lang={lang}
              documentedPaths={inferProvidersFromSetup(assessmentInputs.current_setup ?? "").filter(
                (id) => id && id !== "none"
              )}
            />
            <TeaserContinuity inputs={assessmentInputs} lang={lang} onPosture={setTeaserPosture} />
            <UnlockFullAssessment submissionId={submissionId} lang={lang} />
          </>
        ) : null}
        <HelpImproveGryps submissionId={submissionId} lang={lang} initialUseCase={useCase} />
      </div>
      <button
        className="gryps-no-print"
        onClick={onReset}
        style={{
          marginTop: 20,
          display: "flex",
          alignItems: "center",
          gap: 6,
          backgroundColor: "var(--surface2)",
          border: "1px solid var(--border2)",
          borderRadius: "var(--radius)",
          padding: "0 16px",
          minHeight: 44,
          cursor: "pointer",
          fontFamily: "var(--font-ui)",
          fontWeight: 700,
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        ← {t.analyseAnother}
      </button>
      <MimirAssistant
        lang={lang}
        signatureContext={
          depth === "full" && full
            ? buildMimirSignatureContext(full, {
                latitude: assessmentInputs?.lat,
              })
            : abbreviated
              ? buildMimirSignatureContext(abbreviated, {
                  latitude: assessmentInputs?.lat,
                })
              : undefined
        }
        chips={
          depth === "full" && full
            ? chipsFromResult(full, assessmentInputs?.lat)
            : abbreviated
              ? chipsFromResult(abbreviated, assessmentInputs?.lat)
              : []
        }
      />
    </div>
  );
}

function AdvisorForm({ t, lang }: { t: typeof COPY.en; lang: "en" | "fi" }) {
  // Do not read window search params in useState initializers — SSR returns empty
  // and React hydration keeps those empty values, leaving the Score CTA disabled.
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [vertical, setVertical] = useState(HERO_DEMO_INPUT.sector);
  const [providers, setProviders] = useState<string[]>([...HERO_DEMO_INPUT.providers]);
  const [legacySetup, setLegacySetup] = useState("");
  const [autonomy, setAutonomy] = useState(HERO_DEMO_INPUT.autonomy);
  const [criticality, setCriticality] = useState(HERO_DEMO_INPUT.criticality);
  const [priorities, setPriorities] = useState<AdvisorPriorityId[]>([]);
  const [dutyMustContinue, setDutyMustContinue] = useState("");
  const [degradedState, setDegradedState] = useState("");
  const [sharedPower, setSharedPower] = useState<"unknown" | "yes" | "no">("unknown");
  const [sharedBackhaul, setSharedBackhaul] = useState<"unknown" | "yes" | "no">("unknown");
  const [sharedTerminal, setSharedTerminal] = useState<"unknown" | "yes" | "no">("unknown");
  const [backupTested, setBackupTested] = useState<"unknown" | "yes" | "no">("unknown");
  const [aiInterpretation, setAiInterpretation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [depth, setDepth] = useState<"abbreviated" | "full">("abbreviated");
  const [abbreviated, setAbbreviated] = useState<AbbreviatedAssessment | null>(null);
  const [fullResult, setFullResult] = useState<AdvisoryResult | null>(null);
  const [realData, setRealData] = useState<RealDataEvidence | undefined>(undefined);
  const [useCase, setUseCase] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [boundsError, setBoundsError] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoNote, setGeoNote] = useState("");
  const [shareId, setShareId] = useState<string | null>(null);
  const [unlockBanner, setUnlockBanner] = useState<string | null>(null);
  const [unlockBannerTone, setUnlockBannerTone] = useState<"ok" | "err">("ok");
  const restoredSid = useRef<string | null>(null);

  const hasResult = depth === "full" ? !!fullResult : !!abbreviated;

  const clientReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [urlHydrated, setUrlHydrated] = useState(false);
  const [appliedSearch, setAppliedSearch] = useState<string | null>(null);

  // Apply share-link params after hydration. SSR must keep the demo defaults.
  // Re-apply when the query string changes so Re-run / share links work without a full reload.
  if (clientReady && appliedSearch !== searchKey) {
    setAppliedSearch(searchKey);
    setUrlHydrated(true);
    const q = new URLSearchParams(searchKey);
    const latQ = q.get("lat");
    const lngQ = q.get("lng");
    const sectorQ = q.get("sector");
    const autonomyQ = q.get("autonomy");
    const criticalityQ = q.get("criticality");
    const providersParam = q.get("providers");
    const providersQ = parseProvidersParam(providersParam);
    const prioritiesQ = (q.get("priorities") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is AdvisorPriorityId => (ADVISOR_PRIORITIES as readonly string[]).includes(s))
      .slice(0, 3);
    const setupQ = q.get("setup") ?? "";
    const sid = q.get("sid");
    const unlock = q.get("unlock");
    const dutyQ = q.get("duty");
    const degradedQ = q.get("degraded");

    if (latQ) setLat(latQ);
    if (lngQ) setLng(lngQ);
    if (sectorQ) setVertical(sectorQ);
    if (autonomyQ) setAutonomy(autonomyQ);
    if (criticalityQ) setCriticality(criticalityQ);
    if (providersParam != null) {
      setProviders(
        providersQ.length && !providersQ.every((id) => id === "none") ? providersQ : ["none"]
      );
    } else if (setupQ) setProviders(inferProvidersFromSetup(setupQ));
    if (prioritiesQ.length) setPriorities(prioritiesQ);
    if (setupQ) setLegacySetup(setupQ);
    if (dutyQ) setDutyMustContinue(dutyQ.slice(0, 280));
    if (degradedQ) setDegradedState(degradedQ.slice(0, 280));
    if (q.get("shared_power")) setSharedPower(normalizeTriState(q.get("shared_power")));
    if (q.get("shared_backhaul")) setSharedBackhaul(normalizeTriState(q.get("shared_backhaul")));
    if (q.get("shared_terminal")) setSharedTerminal(normalizeTriState(q.get("shared_terminal")));
    if (q.get("backup_tested")) setBackupTested(normalizeTriState(q.get("backup_tested")));
    if (sid) setShareId(sid);

    // Re-run / share-profile links must return to the Advisor form even when a
    // previous Signature is still mounted on this page.
    if (!sid || q.get("rerun") === "1") {
      if (!sid) {
        setShareId(null);
      }
      setAbbreviated(null);
      setFullResult(null);
      setDepth("abbreviated");
      setRealData(undefined);
      setError("");
      setBoundsError(false);
      setUnlockBanner(null);
    }

    if (unlock === "invalid" || unlock === "expired" || unlock === "error") {
      setUnlockBannerTone("err");
      setUnlockBanner(
        lang === "fi"
          ? "Vahvistuslinkki ei kelpaa tai on vanhentunut. Pyydä uusi linkki tuloksista."
          : "That confirmation link is invalid or expired. Request a new one from your results."
      );
    }
  }

  useEffect(() => {
    if (!urlHydrated) return;
    const q = new URLSearchParams(searchKey);
    if (!q.get("sid")) restoredSid.current = null;
    if (q.get("rerun") !== "1") return;
    q.delete("rerun");
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `?${qs}#advisor` : "/#advisor");
  }, [urlHydrated, searchKey]);

  // Restore a shared / unlocked assessment after the URL has been applied.
  useEffect(() => {
    if (!urlHydrated) return;
    const q = new URLSearchParams(searchKey);
    const sid = q.get("sid");
    const wantFull = q.get("unlocked") === "1";
    if (!sid || restoredSid.current === sid) return;
    restoredSid.current = sid;

    fetch(`/api/submissions/${sid}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!data?.result) return;
        const inp = data.input ?? {};
        const coords = inp.site_coordinates as { lat?: number; lng?: number } | undefined;
        if (coords?.lat != null) setLat(String(coords.lat));
        if (coords?.lng != null) setLng(String(coords.lng));
        if (inp.vertical) setVertical(String(inp.vertical));
        if (inp.autonomy_level) setAutonomy(String(inp.autonomy_level));
        if (inp.operation_criticality) setCriticality(String(inp.operation_criticality));
        if (Array.isArray(inp.providers) && inp.providers.length) {
          setProviders(inp.providers.map(String));
        } else if (inp.current_setup) {
          setProviders(inferProvidersFromSetup(String(inp.current_setup)));
        }
        if (Array.isArray(inp.priorities) && inp.priorities.length) {
          setPriorities(
            inp.priorities
              .map(String)
              .filter((s: string): s is AdvisorPriorityId =>
                (ADVISOR_PRIORITIES as readonly string[]).includes(s)
              )
              .slice(0, 3)
          );
        }
        if (typeof inp.duty_must_continue === "string") {
          setDutyMustContinue(inp.duty_must_continue.slice(0, 280));
        }
        if (typeof inp.degraded_state === "string") {
          setDegradedState(inp.degraded_state.slice(0, 280));
        }
        if (inp.shared_power != null) setSharedPower(normalizeTriState(inp.shared_power));
        if (inp.shared_backhaul != null) setSharedBackhaul(normalizeTriState(inp.shared_backhaul));
        if (inp.shared_terminal != null) setSharedTerminal(normalizeTriState(inp.shared_terminal));
        if (inp.backup_tested != null) setBackupTested(normalizeTriState(inp.backup_tested));
        setShareId(String(data.id));
        if (data.use_case) setUseCase(String(data.use_case));

        if (data.unlocked === true || data.depth === "full") {
          if (isAbbreviatedAssessment(data.result)) {
            setAbbreviated(data.result);
            setDepth("abbreviated");
            setFullResult(null);
            return;
          }
          setFullResult(
            attachDerivedAssessment(
              data.result as AdvisoryResult,
              assessmentInputsFromStored(inp as Record<string, unknown>)
            )
          );
          setDepth("full");
          setAbbreviated(null);
          clearAnonRuns();
          if (wantFull) {
            setUnlockBannerTone("ok");
            setUnlockBanner(
              lang === "fi"
                ? "Sähköposti vahvistettu — täysi arvio avattu."
                : "Email confirmed — full assessment unlocked."
            );
            void import("@/lib/funnel-analytics").then(({ trackFunnelEvent }) => {
              trackFunnelEvent("unlock_verify", { ok: true });
            });
          }
          return;
        }

        if (isAbbreviatedAssessment(data.result)) {
          setAbbreviated(data.result);
          setDepth("abbreviated");
          setFullResult(null);
        } else {
          // Older rows stored full output before the funnel gate.
          setFullResult(
            attachDerivedAssessment(
              data.result as AdvisoryResult,
              assessmentInputsFromStored(inp as Record<string, unknown>)
            )
          );
          setDepth("full");
          setAbbreviated(null);
        }
      })
      .catch((err) => {
        console.error("Failed to restore submission", sid, err);
        restoredSid.current = null;
      });
  }, [lang, urlHydrated, searchKey]);

  function toggleProvider(id: string) {
    setProviders((prev) => {
      if (id === "none") return ["none"];
      const withoutNone = prev.filter((p) => p !== "none");
      if (withoutNone.includes(id)) return withoutNone.filter((p) => p !== id);
      return [...withoutNone, id];
    });
  }

  function togglePriority(id: AdvisorPriorityId) {
    setPriorities((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoNote(
        lang === "fi"
          ? "Sijaintipalvelua ei ole saatavilla tällä laitteella."
          : "Geolocation is not available on this device."
      );
      return;
    }
    setGeoBusy(true);
    setGeoNote("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const la = pos.coords.latitude.toFixed(4);
        const ln = pos.coords.longitude.toFixed(4);
        setLat(la);
        setLng(ln);
        setGeoBusy(false);
        if (!coordsInNordicEnvelope(parseFloat(la), parseFloat(ln))) {
          setBoundsError(true);
        } else {
          setBoundsError(false);
        }
        setGeoNote(
          lang === "fi"
            ? "Sijainti haettu laitteelta — käytetään vain tähän arvioon."
            : "Location filled from this device — used only for this assessment."
        );
      },
      () => {
        setGeoBusy(false);
        setGeoNote(
          lang === "fi"
            ? "Sijainnin haku epäonnistui. Syötä koordinaatit manuaalisesti."
            : "Could not read location. Enter coordinates manually."
        );
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vertical || !autonomy || !criticality) return;

    const latNum = lat ? parseFloat(lat) : parseFloat(DEFAULT_LAT);
    const lngNum = lng ? parseFloat(lng) : parseFloat(DEFAULT_LNG);
    if (!coordsInNordicEnvelope(latNum, lngNum)) {
      setBoundsError(true);
      return;
    }
    setBoundsError(false);

    const setupStr = providers.length
      ? providersToSetupString(providers)
      : legacySetup || undefined;

    setLoading(true);
    setError("");
    setAbbreviated(null);
    setFullResult(null);
    setRealData(undefined);
    setUnlockBanner(null);
    setUnlockBannerTone("ok");
    try {
      const res = await fetch("/api/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_coordinates: { lat: latNum, lng: lngNum },
          vertical,
          providers,
          current_setup: setupStr,
          autonomy_level: autonomy,
          operation_criticality: criticality,
          priorities,
          duty_must_continue: dutyMustContinue || undefined,
          degraded_state: degradedState || undefined,
          shared_power: sharedPower,
          shared_backhaul: sharedBackhaul,
          shared_terminal: sharedTerminal,
          backup_tested: backupTested,
          ai_interpretation: aiInterpretation || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) throw new Error(data.error ?? "Analysis failed");

      bumpAnonRuns();
      void import("@/lib/funnel-analytics").then(({ trackFunnelEvent }) => {
        trackFunnelEvent("advise_run", {
          depth: isAbbreviatedAssessment(data.result) ? "abbreviated" : "full",
          vertical: vertical || "unset",
        });
      });

      if (isAbbreviatedAssessment(data.result)) {
        setAbbreviated(data.result);
        setDepth("abbreviated");
      } else {
        setFullResult(
          attachDerivedAssessment(data.result as AdvisoryResult, {
            lat: latNum,
            lng: lngNum,
            sector: vertical,
            autonomy_level: autonomy,
            operation_criticality: criticality,
            current_setup: setupStr,
            providers,
            priorities: priorities.length ? priorities : undefined,
            duty_must_continue: dutyMustContinue || undefined,
            degraded_state: degradedState || undefined,
            shared_power: sharedPower,
            shared_backhaul: sharedBackhaul,
            shared_terminal: sharedTerminal,
            backup_tested: backupTested,
          })
        );
        setDepth("full");
      }
      setRealData(data.realData ?? undefined);
      const shareParams = new URLSearchParams();
      shareParams.set("lat", String(latNum));
      shareParams.set("lng", String(lngNum));
      if (vertical) shareParams.set("sector", vertical);
      if (autonomy) shareParams.set("autonomy", autonomy);
      if (criticality) shareParams.set("criticality", criticality);
      shareParams.set(
        "providers",
        providers.filter((id) => id && id !== "none").join(",") || "none"
      );
      if (priorities.length) shareParams.set("priorities", priorities.join(","));
      if (dutyMustContinue) shareParams.set("duty", dutyMustContinue.slice(0, 280));
      if (degradedState) shareParams.set("degraded", degradedState.slice(0, 280));
      if (sharedPower !== "unknown") shareParams.set("shared_power", sharedPower);
      if (sharedBackhaul !== "unknown") shareParams.set("shared_backhaul", sharedBackhaul);
      if (sharedTerminal !== "unknown") shareParams.set("shared_terminal", sharedTerminal);
      if (backupTested !== "unknown") shareParams.set("backup_tested", backupTested);
      shareParams.set("modelVersion", String(data.result.modelVersion ?? MODEL_VERSION));
      if (data.id) {
        shareParams.set("sid", String(data.id));
        setShareId(String(data.id));
        restoredSid.current = String(data.id);
      }
      const qs = shareParams.toString();
      if (qs) window.history.replaceState(null, "", `?${qs}#advisor`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: "var(--surface2)",
    border: "1px solid var(--border2)",
    borderRadius: "var(--radius)",
    padding: "12px 14px",
    minHeight: 48,
    fontFamily: "var(--font-data)",
    fontSize: 16,
    color: "var(--text)",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };
  const selectStyle: React.CSSProperties = {
    ...inputStyle,
    cursor: "pointer",
    fontFamily: "var(--font-ui)",
    fontSize: 15,
  };
  const labelStyle: React.CSSProperties = {
    fontFamily: "var(--font-data)",
    fontSize: "var(--text-label)",
    color: "var(--text-dim)",
    letterSpacing: "0.1em",
    display: "block",
    marginBottom: 8,
  };

  if (hasResult) {
    const assessmentInputs: AssessmentInputs = {
      lat: lat ? parseFloat(lat) : parseFloat(DEFAULT_LAT),
      lng: lng ? parseFloat(lng) : parseFloat(DEFAULT_LNG),
      sector: vertical,
      autonomy_level: autonomy,
      operation_criticality: criticality,
      current_setup: providers.length
        ? providersToSetupString(providers)
        : legacySetup || undefined,
      priorities: priorities.length ? priorities : undefined,
      providers,
      duty_must_continue: dutyMustContinue || undefined,
      degraded_state: degradedState || undefined,
      shared_power: sharedPower,
      shared_backhaul: sharedBackhaul,
      shared_terminal: sharedTerminal,
      backup_tested: backupTested,
    };
    const revealKey =
      depth === "full"
        ? (fullResult?.issuedAt ??
          `${fullResult?.resilience_signature.score}-${fullResult?.resilience_signature.grade}`)
        : (abbreviated?.issuedAt ??
          `${abbreviated?.resilience_signature.score}-${abbreviated?.recommended.provider}`);
    return (
      <div>
        {unlockBanner && (
          <div
            className="gryps-no-print"
            style={{
              marginBottom: 16,
              padding: "12px 14px",
              backgroundColor:
                unlockBannerTone === "err" ? "rgba(248,113,113,0.08)" : "rgba(46,212,122,0.08)",
              border:
                unlockBannerTone === "err"
                  ? "1px solid rgba(248,113,113,0.35)"
                  : "1px solid rgba(46,212,122,0.25)",
              borderRadius: "var(--radius)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: unlockBannerTone === "err" ? "var(--accent-red)" : "var(--accent-green)",
              }}
            >
              {unlockBanner}
            </p>
          </div>
        )}
        <SignatureReveal
          key={revealKey}
          depth={depth}
          abbreviated={abbreviated}
          full={fullResult}
          assessmentInputs={assessmentInputs}
          realData={realData}
          submissionId={shareId ? Number(shareId) : null}
          useCase={useCase}
          lang={lang}
          t={t}
          onReset={() => {
            setAbbreviated(null);
            setFullResult(null);
            setRealData(undefined);
            setLoading(false);
            setUnlockBanner(null);
            setUnlockBannerTone("ok");
            setShareId(null);
            setUseCase(null);
            restoredSid.current = null;
            try {
              const u = new URL(window.location.href);
              u.searchParams.delete("sid");
              u.searchParams.delete("unlocked");
              u.searchParams.delete("unlock");
              const qs = u.searchParams.toString();
              window.history.replaceState(
                null,
                "",
                qs ? `?${qs}${u.hash}` : `${u.pathname}${u.hash}`
              );
            } catch {
              /* ignore */
            }
          }}
        />
      </div>
    );
  }

  const chipBase: React.CSSProperties = {
    fontFamily: "var(--font-data)",
    fontSize: 11,
    letterSpacing: "0.04em",
    padding: "10px 14px",
    minHeight: 44,
    borderRadius: "var(--radius)",
    cursor: "pointer",
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="gryps-console-panel"
        style={{ display: "flex", flexDirection: "column", gap: 18 }}
      >
        <div className="gryps-field-group">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: "var(--text-label)",
                color: "var(--text-dim)",
                letterSpacing: "0.1em",
              }}
            >
              {lang === "fi" ? "KOHTEEN KOORDINAATIT" : "SITE COORDINATES"}
            </p>
            <button
              type="button"
              onClick={useMyLocation}
              disabled={geoBusy}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--accent-cyan)",
                background: "transparent",
                border: "1px solid rgba(110,231,249,0.35)",
                borderRadius: "var(--radius)",
                padding: "8px 12px",
                minHeight: 44,
                cursor: geoBusy ? "wait" : "pointer",
              }}
            >
              <LocateFixed size={14} />
              {geoBusy
                ? lang === "fi"
                  ? "Haetaan…"
                  : "Locating…"
                : lang === "fi"
                  ? "Käytä sijaintiani"
                  : "Use my location"}
            </button>
          </div>
          <div
            className="gryps-form-row"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label style={labelStyle}>{t.latLabel}</label>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                autoCapitalize="off"
                placeholder={DEFAULT_LAT}
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>{t.lngLabel}</label>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                autoCapitalize="off"
                placeholder={DEFAULT_LNG}
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 11,
              color: "var(--text-muted)",
              lineHeight: 1.5,
            }}
          >
            {lang === "fi"
              ? "Sijaintia käytetään vain tähän resilienssiarvioon — ei seurata. Tutkimuskehys: lat 55–85°, lng −30–40°. Huippuvuoret kuuluvat kehykseen; Grönlanti jää pääosin sen ulkopuolelle."
              : "Location is used only for this resilience assessment — not tracked. Research envelope: lat 55–85°, lng −30–40°. Svalbard is in; Greenland is mostly out."}
          </p>
          {geoNote && (
            <p
              style={{ fontFamily: "var(--font-data)", fontSize: 10, color: "var(--accent-cyan)" }}
            >
              {geoNote}
            </p>
          )}
        </div>

        <div className="gryps-field-group">
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: "var(--text-label)",
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
            }}
          >
            {lang === "fi" ? "TOIMINTAPROFIILI" : "OPERATIONAL PROFILE"}
          </p>
          <div
            className="gryps-form-row"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label style={labelStyle}>{t.sectorLabel} *</label>
              <select
                value={vertical}
                onChange={(e) => setVertical(e.target.value)}
                required
                style={{ ...selectStyle, color: vertical ? "var(--text)" : "var(--text-muted)" }}
              >
                <option value="" disabled>
                  {t.sectorPlaceholder}
                </option>
                {(
                  [
                    "forestry",
                    "mining",
                    "maritime",
                    "energy",
                    "research",
                    "arctic",
                    "integrator",
                    "other",
                  ] as const
                ).map((id) => (
                  <option key={id} value={id}>
                    {advisorFormSectorLabel(id, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>{t.autonomyLabel} *</label>
              <select
                value={autonomy}
                onChange={(e) => setAutonomy(e.target.value)}
                required
                style={{ ...selectStyle, color: autonomy ? "var(--text)" : "var(--text-muted)" }}
              >
                <option value="" disabled>
                  {t.autonomyPlaceholder}
                </option>
                {(["manual", "remote-operated", "autonomous", "mixed"] as const).map((id) => (
                  <option key={id} value={id}>
                    {advisorFormAutonomyLabel(id, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label style={labelStyle}>{t.criticalityLabel} *</label>
            <select
              value={criticality}
              onChange={(e) => setCriticality(e.target.value)}
              required
              style={{ ...selectStyle, color: criticality ? "var(--text)" : "var(--text-muted)" }}
            >
              <option value="" disabled>
                {t.criticalityPlaceholder}
              </option>
              {(["standard", "high", "safety-critical"] as const).map((id) => (
                <option key={id} value={id}>
                  {advisorFormCriticalityLabel(id, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="gryps-field-group">
          <label style={labelStyle}>{t.providersLabel}</label>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 4,
              lineHeight: 1.5,
            }}
          >
            {t.providersHint}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ADVISOR_PROVIDERS.map((p) => {
              const selected = providers.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleProvider(p.id)}
                  style={{
                    ...chipBase,
                    border: selected ? "1px solid var(--accent-blue)" : "1px solid var(--border2)",
                    backgroundColor: selected ? "rgba(79,168,255,0.12)" : "var(--surface2)",
                    color: selected ? "var(--accent-blue)" : "var(--text-muted)",
                  }}
                >
                  {p.name}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={providers.includes("none")}
              onClick={() => toggleProvider("none")}
              style={{
                ...chipBase,
                border: providers.includes("none")
                  ? "1px solid var(--accent-amber)"
                  : "1px solid var(--border2)",
                backgroundColor: providers.includes("none")
                  ? "rgba(217,119,6,0.12)"
                  : "var(--surface2)",
                color: providers.includes("none") ? "var(--accent-amber)" : "var(--text-muted)",
              }}
            >
              {lang === "fi" ? "Ei yhteyttä" : "None"}
            </button>
          </div>
          {providers.length === 0 && (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                color: "var(--accent-amber)",
                marginTop: 8,
                lineHeight: 1.45,
              }}
            >
              {lang === "fi"
                ? "Ei polkuja valittu — Signature pisteyttää heikon lievennyksen. Valitse toimittajat tai «Ei yhteyttä»."
                : "No paths selected — Signature will score weak mitigation. Pick providers or «None»."}
            </p>
          )}
          <a
            href="/providers"
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--text-dim)",
              letterSpacing: "0.04em",
              marginTop: 4,
            }}
          >
            {t.providersCoi}
          </a>
        </div>

        <div className="gryps-field-group">
          <label style={labelStyle}>{t.prioritiesLabel}</label>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 4,
              lineHeight: 1.5,
            }}
          >
            {t.prioritiesHint}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ADVISOR_PRIORITIES.map((id) => {
              const selected = priorities.includes(id);
              const atCap = !selected && priorities.length >= 3;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={atCap}
                  aria-pressed={selected}
                  onClick={() => togglePriority(id)}
                  style={{
                    ...chipBase,
                    opacity: atCap ? 0.45 : 1,
                    cursor: atCap ? "not-allowed" : "pointer",
                    border: selected ? "1px solid var(--accent-cyan)" : "1px solid var(--border2)",
                    backgroundColor: selected ? "rgba(34,211,238,0.12)" : "var(--surface2)",
                    color: selected ? "var(--accent-cyan)" : "var(--text-muted)",
                  }}
                >
                  {PRIORITY_LABELS[id][lang]}
                </button>
              );
            })}
          </div>
        </div>

        <details className="gryps-field-group">
          <summary
            style={{
              fontFamily: "var(--font-data)",
              fontSize: "var(--text-label)",
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              cursor: "pointer",
            }}
          >
            {t.continuityLabel}
          </summary>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              margin: "8px 0 12px",
              lineHeight: 1.5,
            }}
          >
            {t.continuityHint}
          </p>
          <label style={labelStyle}>{t.dutyLabel}</label>
          <input
            value={dutyMustContinue}
            onChange={(e) => setDutyMustContinue(e.target.value)}
            maxLength={280}
            style={{ ...inputStyle, marginBottom: 12 }}
          />
          <label style={labelStyle}>{t.degradedLabel}</label>
          <input
            value={degradedState}
            onChange={(e) => setDegradedState(e.target.value)}
            maxLength={280}
            style={{ ...inputStyle, marginBottom: 12 }}
          />
          {(
            [
              ["sharedPower", sharedPower, setSharedPower, t.sharedPower],
              ["sharedBackhaul", sharedBackhaul, setSharedBackhaul, t.sharedBackhaul],
              ["sharedTerminal", sharedTerminal, setSharedTerminal, t.sharedTerminal],
              ["backupTested", backupTested, setBackupTested, t.backupTested],
            ] as const
          ).map(([key, value, setter, label]) => (
            <div key={key} style={{ marginBottom: 10 }}>
              <label style={labelStyle}>{label}</label>
              <select
                value={value}
                onChange={(e) => setter(e.target.value as "unknown" | "yes" | "no")}
                style={selectStyle}
              >
                <option value="unknown">{t.triUnknown}</option>
                <option value="yes">{t.triYes}</option>
                <option value="no">{t.triNo}</option>
              </select>
            </div>
          ))}
        </details>

        <label
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            cursor: "pointer",
            fontFamily: "var(--font-ui)",
            fontSize: 13,
            color: "var(--text-muted)",
            lineHeight: 1.45,
          }}
        >
          <input
            type="checkbox"
            checked={aiInterpretation}
            onChange={(e) => setAiInterpretation(e.target.checked)}
            style={{ marginTop: 3, flexShrink: 0 }}
          />
          <span>
            {lang === "fi"
              ? "Tekoälyavusteinen tulkinta (valinnainen) — hioo vain suosituskappaleen; ei muuta pistettä."
              : "AI-assisted interpretation (optional) — polishes recommendation wording only; never changes the score."}
          </span>
        </label>

        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.04em",
          }}
        >
          {t.noAccountNote}
        </p>

        {(boundsError || error || unlockBanner) && (
          <div
            role="alert"
            style={{
              backgroundColor: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "var(--radius)",
              padding: "10px 14px",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-red)",
                marginBottom: 6,
              }}
            >
              {boundsError ? t.boundsHint : error || unlockBanner}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                color: "var(--text-muted)",
                lineHeight: 1.45,
              }}
            >
              {boundsError
                ? lang === "fi"
                  ? "Seuraava: siirrä koordinaatit tutkimuskehykseen ja yritä uudelleen."
                  : "Next: move coordinates into the research envelope and try again."
                : error
                  ? lang === "fi"
                    ? "Seuraava: tarkista syötteet ja paina Generoi uudelleen. Jos virhe toistuu, odota hetki (rajoitus) tai kokeile ilman tekoälytulkintaa."
                    : "Next: check inputs and Generate again. If it persists, wait a minute (rate limit) or retry without AI interpretation."
                  : lang === "fi"
                    ? "Seuraava: seuraa ohjetta yllä tai generoi Signature uudelleen."
                    : "Next: follow the note above, or generate the Signature again."}
            </p>
          </div>
        )}

        <button
          type="submit"
          className="gryps-cta-btn"
          disabled={loading || !vertical || !autonomy || !criticality}
          aria-busy={loading}
          style={{
            width: "100%",
            opacity: !vertical || !autonomy || !criticality ? 0.5 : 1,
            background: loading ? "var(--surface2)" : "var(--cta-gradient)",
            color: loading ? "var(--text-muted)" : "#070B12",
          }}
        >
          {loading ? (
            <>
              <span
                style={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  border: "2px solid var(--text-dim)",
                  borderTopColor: "var(--accent-blue)",
                  borderRadius: "50%",
                  animation: "spin 0.7s linear infinite",
                }}
              />
              {t.analysing}
            </>
          ) : (
            <>
              {t.runAdvisor} <ArrowRight size={14} />
            </>
          )}
        </button>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </form>
      <MimirAssistant lang={lang} />
    </>
  );
}

// ── Hero signature card (engine-backed latitude demo — lib/hero-demo.ts) ─

function heroRiskLabel(label: string, lang: "en" | "fi"): string {
  return localizeRiskLabel(label, lang);
}

function HeroCompositionBars({ lang, result }: { lang: "en" | "fi"; result: DeterministicResult }) {
  const layers = result.score_composition.layers ?? [];
  const range = result.score_composition.confidence_range;
  return (
    <CompositionBars
      lang={lang}
      layers={layers}
      heading={lang === "fi" ? "KAKSI KERROSTA" : "TWO-LAYER SCORE"}
      headingSize="var(--text-label)"
      headingTracking="0.1em"
      headingMarginBottom={4}
      marginTop={4}
    >
      {range && (
        <p className="gryps-range-provenance" style={{ fontSize: 10, marginTop: 6 }}>
          {lang === "fi" ? "Väli" : "Range"}: {range.low}–{range.high}
          {" · "}
          {range.provenance === "catalog"
            ? lang === "fi"
              ? "perustuu katalogidataan"
              : "based on catalog data"
            : lang === "fi"
              ? "sisältää operaattorin ilmoittamia syötteitä"
              : "includes operator-reported inputs"}
        </p>
      )}
      <a
        href="/methodology"
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--accent-blue)",
          marginTop: 8,
          display: "inline-block",
        }}
      >
        {lang === "fi" ? "Mitä tämä tarkoittaa →" : "What this means →"}
      </a>
    </CompositionBars>
  );
}

function HeroSignatureCard({
  t,
  lang,
  latId,
  advisorHref,
}: {
  t: typeof COPY.en;
  lang: "en" | "fi";
  latId: HeroLatitudeId;
  advisorHref: string;
}) {
  const tick = getHeroLatitudeTick(latId);
  const result = getHeroLatitudeResult(latId);
  const score = result.resilience_signature.score;
  const grade = result.resilience_signature.grade;
  const gc = gradeTextColor(grade);
  const border = gradeColor(grade);
  const topRisk = result.risk_factors[0]
    ? heroRiskLabel(result.risk_factors[0].label, lang)
    : lang === "fi"
      ? "Ei mallin v0.4 riskilippua"
      : "No Model v0.4 risk flag";
  const topOpt = result.connectivity_options[0];
  const topRec = topOpt
    ? `${topOpt.provider} · ${catalogConfidenceLabel(topOpt.confidence, lang)}`
    : "—";
  const topRecNote = topOpt?.note ? localizeRankNote(topOpt.note, lang) : "";
  const place = lang === "fi" ? tick.placeFi : tick.placeEn;

  return (
    <div
      className="gryps-signature-card gryps-signature-elevated gryps-hero-signature"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        width: "100%",
        minHeight: 0,
        justifyContent: "space-between",
        borderLeft: `3px solid ${border}`,
      }}
    >
      <div>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: "var(--text-label)",
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
            margin: "0 0 8px",
          }}
        >
          {lang === "fi" ? "VIITEKENAARIO" : "REFERENCE SCENARIO"}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 700,
            fontSize: "var(--text-title)",
            color: "var(--text)",
            marginBottom: 4,
          }}
        >
          {lang === "fi" ? HERO_DEMO_SCENARIO_FI : HERO_DEMO_SCENARIO_EN}
        </p>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 12,
            color: "var(--text-muted)",
            letterSpacing: "0.02em",
            marginBottom: 4,
          }}
        >
          {place}
        </p>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 11,
            color: "var(--text-dim)",
            letterSpacing: "0.04em",
            marginBottom: 18,
          }}
        >
          {lang === "fi" ? HERO_DEMO_PROFILE_FI : HERO_DEMO_PROFILE_EN}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 10,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: "var(--text-label)",
              color: "var(--text-dim)",
              letterSpacing: "0.12em",
              margin: 0,
            }}
          >
            RESILIENCE SIGNATURE
          </p>
          <span
            className="gryps-grade-badge"
            style={{
              color: gc,
              backgroundColor: gradeBadgeBg(grade),
              border: `1px solid ${border}55`,
            }}
          >
            <span className="gryps-grade-badge-label">{lang === "fi" ? "ARVOSANA" : "GRADE"}</span>
            <span className="gryps-grade-badge-sep" aria-hidden>
              ·
            </span>
            <span className="gryps-grade-badge-letter">{grade}</span>
          </span>
        </div>

        <div
          aria-label={
            lang === "fi"
              ? `Pisteet ${score} / 100, arvosana ${grade}`
              : `Score ${score} out of 100, grade ${grade}`
          }
          style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 6 }}
        >
          <span className="sr-only">
            {lang === "fi"
              ? `Pisteet ${score} / 100, arvosana ${grade}`
              : `Score ${score} out of 100, grade ${grade}`}
          </span>
          <span
            aria-hidden="true"
            style={{
              fontFamily: "var(--font-data)",
              fontSize: "clamp(3.5rem, 7vw, 5rem)",
              fontWeight: 900,
              color: gc,
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            {score}
          </span>
          <span
            aria-hidden="true"
            style={{ fontFamily: "var(--font-data)", fontSize: 16, color: "var(--text-dim)" }}
          >
            /100
          </span>
        </div>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.06em",
            marginBottom: 16,
          }}
        >
          {SCORING_MODEL_LABEL} · {SCORING_ENGINE}
        </p>

        <div
          className="gryps-signature-divider"
          style={{ height: 1, backgroundColor: "var(--border)", marginBottom: 14 }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
          <div>
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: "var(--text-label)",
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                marginBottom: 6,
              }}
            >
              {t.topRiskLabel}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-amber)",
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {topRisk}
            </p>
          </div>
          <div>
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: "var(--text-label)",
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                marginBottom: 6,
              }}
            >
              {t.topRecLabel}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--accent-cyan)",
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {topRec}
            </p>
            {topRecNote ? (
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.4,
                  marginTop: 4,
                }}
              >
                {topRecNote}
              </p>
            ) : null}
          </div>
        </div>

        <div className="gryps-hero-claims" style={{ marginBottom: 4 }}>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: "var(--text-label)",
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 8,
            }}
          >
            {lang === "fi" ? "MALLIREKISTERI" : "MODEL REGISTER"}
          </p>
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {HERO_CLAIMS_REGISTER.map((row) => (
              <li key={row.id} style={{ lineHeight: 1.4 }}>
                <span
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 10,
                    letterSpacing: "0.06em",
                    color: "var(--aurora-1)",
                    display: "block",
                    marginBottom: 2,
                  }}
                >
                  {lang === "fi" ? row.labelFi : row.labelEn}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 12,
                    color: "var(--text-muted)",
                  }}
                >
                  {lang === "fi" ? row.fi : row.en}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={HERO_CLAIMS_LIMITATIONS_HREF}
            className="gryps-text-link"
            style={{ display: "inline-block", marginTop: 10, fontSize: 12 }}
          >
            {lang === "fi" ? "Rajoitteet →" : "Limitations →"}
          </a>
        </div>
      </div>

      <a
        href={advisorHref}
        className="gryps-cta-btn"
        style={{ width: "100%", justifyContent: "center" }}
      >
        {t.runAdvisor} <ArrowRight size={14} />
      </a>
    </div>
  );
}

function LatitudeRuler({
  caption,
  selectedId,
  onSelect,
  lang,
}: {
  caption: string;
  selectedId: HeroLatitudeId;
  onSelect: (id: HeroLatitudeId) => void;
  lang: "en" | "fi";
}) {
  const groupLabel =
    lang === "fi"
      ? "Valitse leveysaste — sama kaksois-LEO-kaivosprofiili"
      : "Select latitude — same dual-LEO mining profile";
  return (
    <div className="gryps-latitude-block gryps-no-print">
      <p className="gryps-latitude-caption" id="gryps-latitude-caption">
        {caption}
      </p>
      <div
        className="gryps-latitude-ruler"
        role="radiogroup"
        aria-labelledby="gryps-latitude-caption"
        aria-label={groupLabel}
      >
        {HERO_LATITUDE_TICKS.map((tick) => {
          const selected = tick.id === selectedId;
          return (
            <button
              key={tick.id}
              type="button"
              role="radio"
              aria-checked={selected}
              data-active={selected ? "true" : undefined}
              className="gryps-latitude-tick"
              onClick={() => onSelect(tick.id)}
            >
              {tick.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TrustStrip({ lang }: { lang: "en" | "fi" }) {
  const items =
    lang === "fi"
      ? [
          "Malli v0.4",
          "Deterministinen pisteytys",
          "Tekoälyavusteinen tulkinta (valinnainen)",
          "Rakennettu Espoossa",
          "Tutkimusprototyyppi",
        ]
      : [
          "Model v0.4",
          "Deterministic scoring",
          "AI-assisted interpretation (opt-in)",
          "Built in Espoo",
          "Research prototype",
        ];
  const links = [
    { href: "/methodology", label: lang === "fi" ? "Menetelmä" : "Methodology" },
    { href: "/about", label: lang === "fi" ? "Tietoa" : "About" },
    { href: "/privacy", label: lang === "fi" ? "Tietosuoja" : "Privacy" },
  ];
  return (
    <div className="gryps-trust-strip gryps-no-print">
      <div className="gryps-trust-inner">
        <div className="gryps-trust-items">
          {items.map((item, i) => (
            <span key={item} style={{ display: "inline-flex", alignItems: "center" }}>
              {i > 0 && (
                <span data-sep aria-hidden="true">
                  ·
                </span>
              )}
              {item}
            </span>
          ))}
        </div>
        <div className="gryps-trust-links">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Copy (EN / FI) ───────────────────────────────────────────────────────────
const COPY = {
  en: {
    tag: "CONNECTIVITY RESILIENCE · NORDIC, ARCTIC & ICELAND",
    navCta: "Generate Resilience Signature",
    h1: "Connectivity resilience for Nordic, Arctic and Icelandic sites.",
    h1Meta: "Model v0.4 · Deterministic · Documented",
    sub: "A Resilience Signature — score, grade, ranked catalog options, site posture, and a what-if compare.",
    heroProblems:
      "Remote sites can have thin documented paths, unknown independence, and no stated continuity duty. Public weather is not a radio measurement.",
    heroExampleBridge:
      "Example Signature for the dual-LEO mining profile. Change latitude on the strip to recompute Model v0.4.",
    heroExampleChip: "EXAMPLE",
    latitudeCaption:
      "Select latitude · same dual-LEO mining profile · Model v0.4 bands (≤60 / ≤65 / ≤70 / >70)",
    scoreLabel: "Score: {score}/100 · Grade {grade}",
    heroSecondary: "Open the Map",
    modelChip: "Non-commercial · Model-based analysis",
    sampleCta: "See a sample Signature",
    nis2line: "Supports NIS2/CER readiness documentation · Espoo, Finland · R&D prototype",
    statsL1: "Providers indexed (catalog)",
    statsL2: "All orbital types",
    statsL3: "Polar coverage",
    liveCounter: "sites assessed in the Nordic & Arctic portfolio",
    proofBand: "Illustrative · not live monitoring",
    advisorCta: "Generate Resilience Signature",
    advisorHeading: "Resilience Advisor",
    advisorSub:
      "Enter coordinates and the operational profile, then generate a Resilience Signature. Optional continuity facts do not change the score. The initial result needs no email. Optional Ask Mimir never changes scores or ranks.",
    sectorLabel: "OPERATIONAL SECTOR",
    sectorPlaceholder: "Select sector",
    autonomyLabel: "AUTONOMY LEVEL",
    autonomyPlaceholder: "Select autonomy level",
    criticalityLabel: "OPERATION CRITICALITY",
    criticalityPlaceholder: "Select criticality",
    latLabel: "LATITUDE",
    lngLabel: "LONGITUDE",
    providersLabel: "CURRENT CONNECTIVITY PROVIDERS",
    providersHint:
      "Select all providers currently in use. Choose None if no satellite path is documented. GRYPS has no commercial relationship with any provider listed.",
    providersCoi: "No commercial relationships with ranked providers — see Providers.",
    prioritiesLabel: "MISSION PRIORITIES (OPTIONAL)",
    prioritiesHint:
      "Select up to 3. Same site can recommend differently — priorities re-rank options; they do not change the Signature score.",
    continuityLabel: "CONTINUITY FACTS (OPTIONAL)",
    continuityHint:
      "Does not change the Model v0.4 score. Unknown stays unknown. Used for the posture table on the Signature.",
    dutyLabel: "DUTY THAT MUST CONTINUE",
    degradedLabel: "ACCEPTABLE DEGRADED STATE",
    sharedPower: "PATHS SHARE POWER",
    sharedBackhaul: "PATHS SHARE BACKHAUL / EGRESS",
    sharedTerminal: "PATHS SHARE TERMINAL / MAST",
    backupTested: "BACKUP PATH TESTED",
    triUnknown: "Unknown",
    triYes: "Yes",
    triNo: "No",
    boundsHint:
      "Coordinates must be within the research envelope (lat 55–85°, lng −30–40°). Svalbard is in; Greenland is mostly out.",
    noAccountNote:
      "No account · no email required for the initial Resilience Signature (score, grade, top risks, ranked options). Email is optional — only if you want the longer report.",
    runAdvisor: "Generate Resilience Signature",
    analysing: "Generating Signature…",
    analyseAnother: "Generate another Signature",
    telemetryLabel: "Research prototype · illustrative engine output",
    telemetryHeader: "ENGINE LOG",
    topRiskLabel: "TOP RISK",
    topRecLabel: "REC #1",
    heroTopRisk: "LEO broadband concentration",
    problemL: "Problems this assessment handles",
    problems: [
      {
        title: "Documented paths can be thin.",
        body: "A remote site may list one catalog path, or two catalog ids whose power, backhaul, terminal, and operations independence is still unknown.",
      },
      {
        title: "A score does not state the duty.",
        body: "Model v0.4 returns a number and grade. It does not, by itself, record what must continue, what degraded state is acceptable, or whether the backup path was tested.",
      },
      {
        title: "Public weather is not the radio link.",
        body: "Named weather observations or forecasts, and planetary Kp, can sit beside the Signature. They do not measure site RF. Icing stays missing when the named sources do not return it.",
      },
    ],
    howL: "How a Signature is built",
    steps: [
      {
        n: "01",
        title: "Enter site profile",
        body: "Coordinates, sector, autonomy, criticality, and current catalog providers.",
      },
      {
        n: "02",
        title: "Set autonomy and criticality",
        body: "Profile and autonomy alignment feed Mitigation Quality. Safety-critical autonomous sites with fewer than two catalog paths are capped at 50.",
      },
      {
        n: "03",
        title: "Set mission priorities",
        body: "Optional: uptime, latency, bandwidth, redundancy, coverage, mobility, or deployment simplicity — re-ranks recommendations for this mission.",
      },
      {
        n: "04",
        title: "Generate Resilience Signature",
        body: "Initial Signature: score, grade, top risks, ranked options, and site posture. Optional email only unlocks the longer report.",
      },
    ],
    examplesLabel: "RESEARCH LIBRARY",
    examplesSub:
      "Example Signatures from the Research Library. Open a research Signature, explore mission scenarios, or generate your own above.",
    scenariosLink: "Mission scenarios →",
    polarHeader: "CONNECTIVITY RESILIENCE · NORDIC, ARCTIC & ICELAND",
    polarMapLabel: "MODELLED · NOT LIVE RF",
    polarInstrumentTitle: "Explore assessed sites on the map",
    polarInstrumentBody:
      "Select a region and vertical on the map, open a research assessment, then generate a Resilience Signature. Not live constellation telemetry.",
    polarFact1: "Sample site 67.0°N · Starlink + Iridium dual path",
    polarFact2: "Latitude weight drops above 70°N",
    polarMethodLink: "See scoring formula →",
    capacityMapLink: "Open the map →",
    viewSample: "View research assessment →",
    footerTag: "Built in Finland for high-latitude resilience.",
  },
  fi: {
    tag: "YHTEYSRESILIENSSI · POHJOISMAAT · ARKTIS · ISLANTI",
    navCta: "Luo Resilience Signature",
    h1: "Yhteyden resilienssi pohjoismaisille, arktisille ja islantilaisille kohteille.",
    h1Meta: "Malli v0.4 · Deterministinen · Dokumentoitu",
    sub: "Resilience Signature — pisteet, arvosana, sijoitetut hakemistovaihtoehdot, kohteen yhteysasento ja entä-jos-vertailu.",
    heroProblems:
      "Etäkohteella voi olla ohut dokumentoitu polku, tuntematon riippumattomuus ja kirjaamaton jatkuvuusvelvoite. Julkinen sää ei ole radiomittaus.",
    heroExampleBridge:
      "Esimerkki-Signature kaksois-LEO-kaivosprofiilille. Vaihda leveysastetta nauhalla, niin malli v0.4 laskee pisteen uudelleen.",
    heroExampleChip: "ESIMERKKI",
    latitudeCaption:
      "Valitse leveysaste · sama kaksois-LEO-kaivosprofiili · mallin v0.4 kaistat (≤60 / ≤65 / ≤70 / >70)",
    scoreLabel: "Pisteet: {score}/100 · Arvosana {grade}",
    heroSecondary: "Avaa kartta",
    modelChip: "Ei-kaupallinen · Mallipohjainen analyysi",
    sampleCta: "Katso esimerkki-Signature",
    nis2line: "Tukee NIS2/CER-valmiusdokumentaatiota · Espoo, Suomi · T&K-prototyyppi",
    statsL1: "Toimittajaa hakemistossa",
    statsL2: "Kaikki radat",
    statsL3: "Napaseudun kattavuus",
    liveCounter: "kohdetta arvioitu Pohjoismaiden ja arktisen alueen portfoliossa",
    proofBand: "Havainnollistava · ei reaaliaikaista seurantaa",
    advisorCta: "Luo Resilience Signature",
    advisorHeading: "Resilience Advisor",
    advisorSub:
      "Syötä koordinaatit ja toimintaprofiili, sitten luo Resilience Signature. Valinnaiset jatkuvuustiedot eivät muuta pistettä. Alustava tulos ei tarvitse sähköpostia. Valinnainen Kysy Mimiriltä ei koskaan muuta pisteitä tai sijoituksia.",
    sectorLabel: "TOIMIALA",
    sectorPlaceholder: "Valitse toimiala",
    autonomyLabel: "AUTONOMIATASO",
    autonomyPlaceholder: "Valitse autonomiataso",
    criticalityLabel: "TOIMINNAN KRIITTISYYS",
    criticalityPlaceholder: "Valitse kriittisyystaso",
    latLabel: "LEVEYSASTE",
    lngLabel: "PITUUSASTE",
    providersLabel: "NYKYISET YHTEYSTOIMITTAJAT",
    providersHint:
      "Valitse kaikki käytössä olevat toimittajat. Valitse Ei yhteyttä, jos satelliittiyhteyttä ei ole dokumentoitu. GRYPS:llä ei ole kaupallista suhdetta listattuihin toimittajiin.",
    providersCoi: "Ei kaupallisia suhteita suositeltuihin toimittajiin — katso Toimittajat.",
    prioritiesLabel: "TEHTÄVÄN PRIORITEETIT (VALINNAINEN)",
    prioritiesHint:
      "Valitse enintään 3. Sama kohde voi tuottaa eri suosituksen — prioriteetit järjestävät vaihtoehdot uudelleen; ne eivät muuta Signature-pistettä.",
    continuityLabel: "JATKUVUUSTIEDOT (VALINNAINEN)",
    continuityHint:
      "Ei muuta mallin v0.4 pistettä. Tuntematon pysyy tuntemattomana. Käytetään Signaturen asentotaulukossa.",
    dutyLabel: "VELVOITE, JONKA ON JATKUTTAVA",
    degradedLabel: "HYVÄKSYTTÄVÄ HEIKENNETTY TILA",
    sharedPower: "POLUT JAKAVAT VIRRAN",
    sharedBackhaul: "POLUT JAKAVAT RUNKOVERKON / LÄHDÖN",
    sharedTerminal: "POLUT JAKAVAT PÄÄTELÄITTEEN / MASTON",
    backupTested: "VARAPOLKU TESTATTU",
    triUnknown: "Tuntematon",
    triYes: "Kyllä",
    triNo: "Ei",
    boundsHint:
      "Koordinaattien on oltava tutkimuskehyksessä (lat 55–85°, lng −30–40°). Huippuvuoret kuuluvat kehykseen; Grönlanti jää pääosin sen ulkopuolelle.",
    noAccountNote:
      "Ei tiliä · ei sähköpostia alustavaan Resilience Signatureen (pisteet, arvosana, pääriskit, sijoitetut vaihtoehdot). Sähköposti on valinnainen — vain jos haluat pidemmän raportin.",
    runAdvisor: "Luo Resilience Signature",
    analysing: "Luodaan Signaturea…",
    analyseAnother: "Luo toinen Signature",
    telemetryLabel: "Tutkimusprototyyppi · havainnollistava moottorin tuloste",
    telemetryHeader: "MOOTTORILOKI",
    topRiskLabel: "PÄÄRISKI",
    topRecLabel: "SUOS #1",
    heroTopRisk: "LEO-laajakaistan keskittyminen",
    problemL: "Ongelmat, joita arvio käsittelee",
    problems: [
      {
        title: "Dokumentoidut polut voivat olla ohuet.",
        body: "Etäkohteella voi olla yksi hakemistopolku tai kaksi hakemistotunnusta, joiden virran, runkoyhteyden, päätelaitteen ja operaatioiden riippumattomuus on yhä tuntematon.",
      },
      {
        title: "Piste ei kerro velvoitetta.",
        body: "Malli v0.4 palauttaa luvun ja arvosanan. Se ei itsessään kirjaa, minkä on jatkuttava, mikä heikennetty tila hyväksytään tai onko varapolku testattu.",
      },
      {
        title: "Julkinen sää ei ole radioyhteys.",
        body: "Nimetyt säähavainnot tai -ennusteet ja planetaarinen Kp voidaan näyttää Signaturen rinnalla. Ne eivät mittaa kohteen RF:ää. Jäätäminen jää puuttumaan, kun nimetyt lähteet eivät palauta sitä.",
      },
    ],
    howL: "Miten Signature rakennetaan",
    steps: [
      {
        n: "01",
        title: "Syötä kohteen tiedot",
        body: "Koordinaatit, toimiala, autonomia, kriittisyys ja nykyiset hakemistotoimittajat.",
      },
      {
        n: "02",
        title: "Autonomia ja kriittisyys",
        body: "Profiilin ja autonomian yhteensopivuus syöttää lievennyksen laatua. Turvallisuuskriittinen autonominen kohde, jolla on alle kaksi hakemistopolkua, rajataan 50 pisteeseen.",
      },
      {
        n: "03",
        title: "Tehtävän prioriteetit",
        body: "Valinnainen: käytettävyys, latenssi, kaista, redundanssi, kattavuus, liikkuvuus tai käyttöönoton yksinkertaisuus — järjestää suositukset uudelleen tälle tehtävälle.",
      },
      {
        n: "04",
        title: "Luo Resilience Signature",
        body: "Alustava Signature: pisteet, arvosana, pääriskit, sijoitetut vaihtoehdot ja kohteen yhteysasento. Valinnainen sähköposti avaa vain pidemmän raportin.",
      },
    ],
    examplesLabel: "RESEARCH LIBRARY",
    examplesSub:
      "Esimerkki-Signatureja tutkimuskirjastosta. Avaa tutkimus-Signature, tutki tehtäväskenaarioita tai luo oma yllä.",
    scenariosLink: "Tehtäväskenaariot →",
    polarHeader: "YHTEYSRESILIENSSI · POHJOISMAAT, ARKTINEN ALUE JA ISLANTI",
    polarMapLabel: "MALLINNETTU · EI REAALIAIKAISTA RF:ÄÄ",
    polarInstrumentTitle: "Tutki arvioituja kohteita kartalla",
    polarInstrumentBody:
      "Valitse alue ja toimiala kartalla, avaa tutkimusarvio ja luo Resilience Signature. Ei reaaliaikaista konstellaatiotelemetriaa.",
    polarFact1: "Esimerkkikohde 67.0°N · Starlink + Iridium kaksoispolku",
    polarFact2: "Leveysastepaino laskee yli 70°N",
    polarMethodLink: "Katso pisteytyskaava →",
    capacityMapLink: "Avaa kartta →",
    viewSample: "Katso tutkimusarvio →",
    footerTag: "Rakennettu Suomessa korkeiden leveysasteiden yhteysresilienssiä varten.",
  },
};

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [lang, setLang] = useLang();
  const [chromeH, setChromeH] = useState(82);
  const [heroLatId, setHeroLatId] = useState<HeroLatitudeId>(HERO_DEFAULT_LATITUDE_ID);
  const chromeRef = useRef<HTMLDivElement>(null);
  const t = COPY[lang];
  const modelChip = t.modelChip;
  const heroTick = getHeroLatitudeTick(heroLatId);
  const heroResult = getHeroLatitudeResult(heroLatId);
  const heroAdvisorHref = buildHeroAdvisorHref(heroTick.lat);

  useEffect(() => {
    const el = chromeRef.current;
    if (!el) return;
    const sync = () => setChromeH(Math.ceil(el.getBoundingClientRect().height));
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lang]);

  useEffect(() => {
    document.documentElement.style.setProperty("--gryps-header-h", `${chromeH}px`);
  }, [chromeH]);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <TopChrome ref={chromeRef}>
        <Header
          embedded
          tagline={lang === "fi" ? "YHTEYSRESILIENSSI" : "CONNECTIVITY INTELLIGENCE"}
          lang={lang}
          onLangChange={setLang}
          ctaHref={heroAdvisorHref}
          useIaNav
        />
      </TopChrome>

      {/* Hero */}
      <section
        id="gryps-hero"
        className="gryps-section-pad gryps-hero-pad gryps-hero-aurora gryps-no-print"
        style={{
          paddingTop: chromeH + 40,
          paddingBottom: "var(--section-y)",
          paddingLeft: "var(--pad-x)",
          paddingRight: "var(--pad-x)",
        }}
      >
        <div className="gryps-content">
          <div
            className="gryps-hero-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.05fr) minmax(320px, 0.95fr)",
              gap: 56,
              alignItems: "center",
            }}
          >
            <div className="gryps-hero-copy">
              <div className="gryps-hero-eyebrow">
                <div className="gryps-hero-eyebrow-dot" aria-hidden />
                <span className="gryps-hero-tag">{t.tag}</span>
              </div>

              <h1 className="gryps-hero-h1">{t.h1}</h1>
              <p className="gryps-hero-meta">{t.h1Meta}</p>
              <p className="gryps-hero-sub" style={{ marginBottom: 12 }}>
                {t.sub}
              </p>
              <p className="gryps-hero-sub">{t.heroProblems}</p>
              <p className="gryps-hero-example-bridge">{t.heroExampleBridge}</p>

              <div className="gryps-hero-actions">
                <a href={heroAdvisorHref} className="gryps-cta-btn">
                  {t.advisorCta} <ArrowRight size={14} />
                </a>
                <a href="/map" className="gryps-secondary-btn">
                  {t.heroSecondary}
                </a>
              </div>

              <span className="gryps-hero-model-chip">{modelChip}</span>
            </div>

            <div
              className="gryps-hero-signature-col"
              style={{
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
                alignSelf: "stretch",
                justifyContent: "center",
              }}
            >
              <div className="gryps-polar-stage">
                <PolarAtmosphere className="gryps-polar-bg" variant="halo" />
                <div className="gryps-polar-foreground">
                  <HeroSignatureCard
                    t={t}
                    lang={lang}
                    latId={heroLatId}
                    advisorHref={heroAdvisorHref}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LatitudeRuler
        caption={t.latitudeCaption}
        selectedId={heroLatId}
        onSelect={setHeroLatId}
        lang={lang}
      />

      <div
        id="score-composition-anchor"
        className="gryps-content gryps-no-print"
        style={{
          paddingLeft: "var(--pad-x)",
          paddingRight: "var(--pad-x)",
          paddingBottom: 24,
          maxWidth: 420,
        }}
      >
        <HeroCompositionBars lang={lang} result={heroResult} />
      </div>

      <TrustStrip lang={lang} />

      <FadeUp>
        <HomeOrientation lang={lang} />
      </FadeUp>

      {/* Live Advisor */}
      <FadeUp>
        <section
          id="advisor"
          className="gryps-section gryps-section-pad"
          style={{ scrollMarginTop: 80 }}
        >
          <div className="gryps-content-narrow">
            <h2
              className="gryps-no-print text-display"
              style={{ fontFamily: "var(--font-ui)", color: "var(--text)", marginBottom: 10 }}
            >
              {t.advisorHeading}
            </h2>
            <p
              className="gryps-no-print text-body"
              style={{
                fontFamily: "var(--font-ui)",
                color: "var(--text-muted)",
                marginBottom: 28,
                fontSize: "var(--text-small)",
                maxWidth: "65ch",
              }}
            >
              {t.advisorSub}
            </p>
            <Suspense fallback={null}>
              <AdvisorForm t={t} lang={lang} />
            </Suspense>
          </div>
        </section>
      </FadeUp>

      <Footer
        lang={lang}
        footerRights={grypsCopyright(lang)}
        footerTag={t.footerTag}
        secondaryLink={{ href: "/map", label: lang === "en" ? "Explore" : "Tutki" }}
      />

      <StickyMobileCta label={t.navCta} href={heroAdvisorHref} />
    </div>
  );
}
