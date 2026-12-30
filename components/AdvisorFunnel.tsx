"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AbbreviatedAssessment } from "@/lib/abbreviate-result";
import { gradeColor, gradeTextColor } from "@/lib/resilience-colors";
import { capNoticesLine } from "@/lib/cap-labels";
import { CompositionBars } from "@/components/CompositionBars";
import {
  catalogConfidenceLabel,
  localizeBand,
  localizeBestIfCondition,
  localizeEnvironmentTheme,
  localizeLatencyEstimate,
  localizeMethodologyBlurb,
  localizeRankNote,
  localizeRankType,
  localizeRecommendationWhy,
  localizeRiskLabel,
  localizeSignatureSummary,
} from "@/lib/rank-copy";

type Lang = "en" | "fi";

const COPY = {
  en: {
    title: "GRYPS Advisor — Initial Assessment",
    recommended: "Ranked #1 (indicative)",
    resilience: "Site Signature",
    coverage: "Catalog confidence",
    orbital: "Orbital type",
    latency: "Typical orbital-class latency (reference)",
    why: "Model commentary",
    topRisks: "Top risks",
    noMaterialRisks: "No Model v0.4 risk flag. Unknown independence is not a pass.",
    noRankedBackup: "No additional catalog backup",
    rankedOptions: "Ranked connectivity options",
    teaser:
      "This is an abbreviated preview. Email only if you want the detailed assessment — evidence chain, provider comparison, risk factors, and methodology.",
    model: "Research prototype · Non-commercial · Model-based analysis",
    confidenceNote:
      "Confidence reflects confidence in the assessment/data basis, not guaranteed service availability.",
    evidence: "Evidence",
    posture: "Documented paths",
    postureNone: "No catalog path selected",
    unknowns:
      "Unknown independence stays unknown. A stated power, backhaul, or terminal fact closes only that cell. A site survey would still be needed for the rest.",
    limitations:
      "Not a site survey, not live RF, not procurement advice, and not legal or NIS2/CER advice. Model v0.4 counts distinct catalog ids.",
  },
  fi: {
    title: "GRYPS Advisor — Alustava arvio",
    recommended: "Sijoitus #1 (suuntaa-antava)",
    resilience: "Kohteen Signature",
    coverage: "Katalogiluottamus",
    orbital: "Rataluokka",
    latency: "Tyypillinen rataluokan latenssi (viite)",
    why: "Mallikommentti",
    topRisks: "Keskeiset riskit",
    noMaterialRisks: "Ei mallin v0.4 riskilippua. Tuntematon riippumattomuus ei ole hyväksyntä.",
    noRankedBackup: "Ei lisäpolkua katalogissa",
    rankedOptions: "Sijoitetut yhteysvaihtoehdot",
    teaser:
      "Tämä on lyhennetty esikatselu. Avaa yksityiskohtainen arvio saadaksesi näyttöketjun, toimittajavertailun, riskitekijät ja menetelmän tämän Signaturen taustalla.",
    model: "Tutkimusprototyyppi · Ei-kaupallinen · Mallipohjainen analyysi",
    confidenceNote:
      "Luottamus kuvaa arvioinnin/dataperustan varmuutta, ei palvelun saatavuustakuuta.",
    evidence: "Näyttö",
    posture: "Dokumentoidut polut",
    postureNone: "Hakemistopolkua ei valittu",
    unknowns:
      "Tuntematon riippumattomuus pysyy tuntemattomana. Ilmoitettu sähkö-, runko- tai päätelaitetieto sulkee vain sen solun. Loput vaatisivat kohdekatselmuksen.",
    limitations:
      "Ei kohdekatselmus, ei reaaliaikainen RF, ei hankintaneuvonta eikä oikeudellinen tai NIS2/CER-neuvonta. Malli v0.4 laskee erilliset hakemistotunnisteet.",
  },
} as const;

export function InitialAssessment({
  result,
  lang = "en",
  documentedPaths = [],
}: {
  result: AbbreviatedAssessment;
  lang?: Lang;
  documentedPaths?: string[];
}) {
  const t = COPY[lang];
  const sig = result.resilience_signature;
  const rec = result.recommended;
  const gc = gradeColor(sig.grade);
  const gtc = gradeTextColor(sig.grade);
  const band = localizeBand(rec.confidenceBand, lang);
  const noRankedBackup = rec.provider === "—";

  const rows: { label: string; value: string; emphasize?: boolean }[] = [
    {
      label: t.recommended,
      value: noRankedBackup ? t.noRankedBackup : rec.provider,
      emphasize: true,
    },
    { label: t.resilience, value: `${sig.score}/100 · ${sig.grade}` },
    {
      label: t.coverage,
      value: noRankedBackup ? "—" : `${band} (${catalogConfidenceLabel(rec.confidence, lang)}%)`,
    },
    { label: t.orbital, value: noRankedBackup ? "—" : rec.orbitalType },
    {
      label: t.latency,
      value: noRankedBackup
        ? "—"
        : rec.latencyEstimate
          ? localizeLatencyEstimate(rec.latencyEstimate, lang)
          : "—",
    },
  ];
  const topRisks = (result.top_risks ?? []).slice(0, 3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          backgroundColor: "var(--surface)",
          border: `1px solid ${gc}44`,
          borderRadius: 12,
          padding: "24px 28px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            marginBottom: 16,
          }}
        >
          {t.title}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            marginBottom: 20,
            flexWrap: "wrap",
          }}
        >
          <div style={{ textAlign: "center", flexShrink: 0 }}>
            <div
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 56,
                fontWeight: 900,
                color: gtc,
                lineHeight: 1,
                letterSpacing: "-0.04em",
              }}
            >
              {sig.score}
            </div>
            <div
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                color: "var(--text-dim)",
                letterSpacing: "0.1em",
                marginTop: 4,
              }}
            >
              {t.resilience.toUpperCase()}
            </div>
          </div>
          <div
            style={{ width: 1, height: 48, backgroundColor: "var(--border)", flexShrink: 0 }}
            className="gryps-signature-divider"
          />
          <div style={{ flex: 1, minWidth: 160 }}>
            <span
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 16,
                fontWeight: 900,
                color: gtc,
                border: `1px solid ${gc}55`,
                borderRadius: 6,
                padding: "2px 10px",
              }}
            >
              {sig.grade}
            </span>
            {result.confidence_range && (
              <p className="gryps-range-provenance" style={{ fontSize: 12 }}>
                {result.confidence_range.low}–{result.confidence_range.high}
                {" · "}
                {result.confidence_range.provenance === "catalog"
                  ? lang === "fi"
                    ? "perustuu katalogidataan"
                    : "based on catalog data"
                  : lang === "fi"
                    ? "sisältää operaattorin ilmoittamia syötteitä"
                    : "includes operator-reported inputs"}
              </p>
            )}
            {result.caps_applied && result.caps_applied.length > 0 && (
              <p className="gryps-cap-notice">{capNoticesLine(result.caps_applied, lang)}</p>
            )}
            {result.layers && result.layers.length > 0 && (
              <CompositionBars
                lang={lang}
                layers={result.layers}
                heading={
                  lang === "fi" ? "KAKSI KERROSTA · MALLI V0.4" : "TWO-LAYER SCORE · MODEL V0.4"
                }
                headingSize={10}
                headingTracking="0.08em"
                headingMarginBottom={6}
                marginTop={10}
              />
            )}
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text-muted)",
                lineHeight: 1.55,
                marginTop: 10,
              }}
            >
              {localizeSignatureSummary(sig.summary, lang)}
            </p>
            {(result.modelVersion || result.inputHash) && (
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--text-dim)",
                  letterSpacing: "0.04em",
                  marginTop: 8,
                }}
              >
                {result.modelVersion ?? "gryps-signature-v0.4"}
                {result.inputHash ? ` · ${result.inputHash.slice(0, 10)}` : ""}
              </p>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            borderTop: "1px solid var(--border)",
            paddingTop: 16,
          }}
        >
          {rows.map((row) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 16,
                alignItems: "baseline",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 10,
                  color: "var(--text-dim)",
                  letterSpacing: "0.06em",
                }}
              >
                {row.label}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 13,
                  fontWeight: row.emphasize ? 700 : 500,
                  color: row.emphasize ? "var(--accent-blue)" : "var(--text)",
                  textAlign: "right",
                }}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {(result.ranked_options?.length ?? 0) > 0 && (
          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: 16,
            }}
          >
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
              {result.ranked_options!.map((option, index) => (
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
          </div>
        )}

        <div
          style={{
            marginTop: 16,
            padding: "12px 14px",
            backgroundColor: "var(--surface2)",
            border: "1px solid var(--border)",
            borderRadius: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.1em",
              marginBottom: 8,
            }}
          >
            {t.topRisks}
          </p>
          {topRisks.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {topRisks.map((risk) => (
                <li
                  key={`${risk.label}-${risk.severity}`}
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    color: "var(--text)",
                    lineHeight: 1.45,
                    marginBottom: 4,
                  }}
                >
                  {localizeRiskLabel(risk.label, lang)}
                  <span
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 10,
                      color: "var(--text-dim)",
                      marginLeft: 8,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {risk.severity}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                color: "var(--text-muted)",
                lineHeight: 1.45,
                margin: 0,
              }}
            >
              {t.noMaterialRisks}
            </p>
          )}
        </div>

        <div
          style={{
            marginTop: 16,
            padding: "12px 14px",
            backgroundColor: "rgba(79,168,255,0.06)",
            border: "1px solid rgba(79,168,255,0.18)",
            borderRadius: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--accent-blue)",
              letterSpacing: "0.1em",
              marginBottom: 6,
            }}
          >
            {t.why}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text)",
              lineHeight: 1.6,
            }}
          >
            {localizeRecommendationWhy(rec.why, lang)}
          </p>
        </div>

        {rec.best_if?.[0] && (
          <div
            style={{
              marginTop: 12,
              padding: "10px 12px",
              backgroundColor: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 8,
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--text-dim)",
                letterSpacing: "0.08em",
                marginBottom: 4,
              }}
            >
              {lang === "fi" ? "Paras jos…" : "Best if…"}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                color: "var(--text-muted)",
                lineHeight: 1.55,
              }}
            >
              <span style={{ fontWeight: 700, color: "var(--accent-blue)" }}>
                {rec.best_if[0].provider}
              </span>
              {" — "}
              {localizeBestIfCondition(rec.best_if[0].condition, lang)}
            </p>
          </div>
        )}

        {(result.evidence_theme || result.methodology_blurb) && (
          <div
            style={{
              marginTop: 12,
              padding: "10px 12px",
              backgroundColor: "rgba(34,211,238,0.06)",
              border: "1px solid rgba(34,211,238,0.2)",
              borderRadius: 8,
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 9,
                color: "var(--accent-cyan)",
                letterSpacing: "0.08em",
                marginBottom: 4,
              }}
            >
              {t.evidence}
            </p>
            {result.evidence_theme && (
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 12,
                  color: "var(--text)",
                  marginBottom: 4,
                }}
              >
                {result.evidence_theme ? localizeEnvironmentTheme(result.evidence_theme, lang) : ""}
                {result.evidence_confidence
                  ? ` · ${localizeBand(result.evidence_confidence.band, lang)} (${result.evidence_confidence.score}%)`
                  : ""}
              </p>
            )}
            {result.methodology_blurb && (
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                }}
              >
                {localizeMethodologyBlurb(result.methodology_blurb, lang)}
              </p>
            )}
            {typeof result.posture_unknowns === "number" && (
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.55,
                  marginTop: 6,
                }}
              >
                {lang === "fi"
                  ? `Polkuriippumattomuus: ${result.posture_unknowns} tuntematonta solua. Asentotaulukko alla dokumentoi jokaisen solun.`
                  : `Path independence: ${result.posture_unknowns} unknown cell(s). The posture table below documents each cell.`}
              </p>
            )}
          </div>
        )}

        <div
          style={{
            marginTop: 12,
            padding: "10px 12px",
            backgroundColor: "var(--surface2)",
            border: "1px solid var(--border)",
            borderRadius: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 9,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
              marginBottom: 4,
            }}
          >
            {t.posture}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text)",
              lineHeight: 1.55,
              marginBottom: 6,
            }}
          >
            {documentedPaths.length ? documentedPaths.join(" · ") : t.postureNone}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 11,
              color: "var(--text-muted)",
              lineHeight: 1.55,
              margin: 0,
            }}
          >
            {t.unknowns}
          </p>
        </div>

        <div
          style={{
            marginTop: 12,
            padding: "10px 12px",
            backgroundColor: "var(--surface2)",
            border: "1px solid var(--border)",
            borderRadius: 8,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 11,
              color: "var(--text-muted)",
              lineHeight: 1.55,
              margin: 0,
            }}
          >
            {t.limitations}
          </p>
        </div>
      </div>

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          lineHeight: 1.55,
        }}
      >
        {t.teaser}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 11,
          color: "var(--text-dim)",
          lineHeight: 1.5,
          textAlign: "center",
        }}
      >
        {t.confidenceNote}
      </p>
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.06em",
          textAlign: "center",
        }}
      >
        {t.model}
      </p>
    </div>
  );
}

export function UnlockFullAssessment({
  submissionId,
  lang = "en",
}: {
  submissionId: number | null;
  lang?: Lang;
}) {
  const [email, setEmail] = useState("");
  const [topics, setTopics] = useState<string[]>(["full_assessment"]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [verifyUrl, setVerifyUrl] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(true);
  const [deliveryMode, setDeliveryMode] = useState<string | null>(null);
  const [sendWarning, setSendWarning] = useState<string | null>(null);
  const router = useRouter();

  const t =
    lang === "fi"
      ? {
          headline: "Avaa yksityiskohtainen arvio",
          body: "Sähköposti vahvistaa linkin — ei tiliä. Voit myös pyytää päivityksiä ilman että se sekoittuu paikalliseen tallennukseen.",
          saveHint:
            "Paikallinen tallennus (Save to Assessments) on erillinen: se säilyttää esikatselun tässä selaimessa.",
          placeholder: "sähköposti@esimerkki.fi",
          submit: "Lähetä vahvistuslinkki",
          sending: "Lähetetään…",
          success: "Tarkista sähköpostisi — vahvistuslinkki avaa yksityiskohtaisen arvion.",
          successManual:
            "Sähköpostia ei voitu lähettää. Avaa vahvistuslinkki alla (arvio avautuu silti):",
          openLink: "Avaa yksityiskohtainen arvio",
          footnote:
            "Ei tiliä tarvita. Lähetämme vain vahvistuslinkin. Päivitysaiheet ovat valinnaisia.",
          topicsLabel: "Mitä haluat? (valitse yksi tai useampi)",
          topicFull: "Avaa yksityiskohtainen arvio tälle kohteelle",
          topicFeedback: "Valinnainen tutkimuspalaute (ei tuoteilmoituksia)",
          needId: "Arviota ei voitu tallentaa — yritä luoda Signature uudelleen.",
          needEmail: "Sähköposti vaaditaan vahvistuslinkkiä varten.",
          needTopic: "Valitse vähintään yksi vaihtoehto.",
        }
      : {
          headline: "Get the detailed assessment",
          body: "Email confirms the full report via a link — no account. Optional topics are separate from saving locally in this browser.",
          saveHint:
            "“Save to Assessments” stores a local teaser in this browser only — it does not open the full report.",
          placeholder: "your@email.com",
          submit: "Send confirmation link",
          sending: "Sending…",
          success: "Check your email — the confirmation link opens the detailed assessment.",
          successManual:
            "Email could not be sent. Open the confirmation link below (assessment still unlocks):",
          openLink: "Open detailed assessment",
          footnote:
            "No account required. We only send a confirmation link. Topics are optional research feedback.",
          topicsLabel: "What do you want? (pick one or more)",
          topicFull: "Detailed assessment for this site",
          topicFeedback: "Optional research-feedback note (no product updates)",
          needId: "Assessment was not saved — try generating a Signature again.",
          needEmail: "Email is required for the confirmation link.",
          needTopic: "Pick at least one option.",
        };

  const topicOptions = [
    { id: "full_assessment", label: t.topicFull },
    { id: "research_feedback", label: t.topicFeedback },
  ];

  function deriveIntent(selected: string[]): "unlock" | "notify" | "both" {
    const wantsUnlock = selected.includes("full_assessment");
    const wantsNotify = selected.includes("research_feedback");
    if (wantsUnlock && wantsNotify) return "both";
    if (wantsNotify && !wantsUnlock) return "notify";
    return "unlock";
  }

  function toggleTopic(id: string) {
    setTopics((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        return next;
      }
      return [...prev, id];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError(t.needEmail);
      return;
    }
    if (!topics.length) {
      setError(t.needTopic);
      return;
    }
    if (!submissionId) {
      setError(t.needId);
      setStatus("error");
      return;
    }
    const intent = deriveIntent(topics);
    setStatus("sending");
    setError("");
    setVerifyUrl(null);
    setEmailSent(true);
    setSendWarning(null);
    try {
      const res = await fetch("/api/advise/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          email: email.trim(),
          locale: lang,
          topics,
          intent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      const { trackFunnelEvent } = await import("@/lib/funnel-analytics");
      trackFunnelEvent("unlock_request", { intent, topics: topics.join(",") });
      if (data.alreadyUnlocked) {
        router.push(`/?sid=${submissionId}&unlocked=1#advisor`);
        return;
      }
      const link = (data.verifyUrl ?? data.devVerifyUrl) as string | undefined;
      if (link) setVerifyUrl(link);
      if (typeof data.deliveryMode === "string") setDeliveryMode(data.deliveryMode);
      if (typeof data.warning === "string" && data.warning) setSendWarning(data.warning);
      // Inbox path only when Resend reported send success and no fallback link
      setEmailSent(data.emailSent === true && !link);
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Request failed");
    }
  }

  if (status === "sent") {
    return (
      <div
        style={{
          backgroundColor: "rgba(46,212,122,0.06)",
          border: "1px solid rgba(46,212,122,0.2)",
          borderRadius: 8,
          padding: "18px 20px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            color: "var(--accent-green)",
            lineHeight: 1.55,
          }}
        >
          {emailSent && !verifyUrl ? t.success : t.successManual}
        </p>
        {(sendWarning || deliveryMode === "test_fallback") && (
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              marginTop: 8,
              lineHeight: 1.45,
            }}
          >
            {sendWarning
              ? `${lang === "fi" ? "Resend:" : "Resend:"} ${sendWarning}`
              : lang === "fi"
                ? "Sähköposti käyttää vielä Resend-testiosoitetta — vahvista domain ja aseta RESEND_FROM Vercelissä."
                : "Email is still on Resend test FROM — verify a domain and set RESEND_FROM in Vercel for inbox delivery."}
          </p>
        )}
        {verifyUrl && (
          <a
            href={verifyUrl}
            style={{
              display: "inline-flex",
              marginTop: 14,
              padding: "10px 16px",
              minHeight: 44,
              alignItems: "center",
              borderRadius: 6,
              textDecoration: "none",
              background: "var(--cta-gradient)",
              color: "#070B12",
              fontFamily: "var(--font-ui)",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {t.openLink}
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      className="gryps-no-print"
      style={{
        backgroundColor: "rgba(79,168,255,0.04)",
        border: "1px solid rgba(79,168,255,0.2)",
        borderRadius: 10,
        padding: "20px 22px",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontWeight: 700,
          fontSize: 16,
          color: "var(--text)",
          marginBottom: 8,
        }}
      >
        {t.headline}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 13,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 8,
        }}
      >
        {t.body}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-dim)",
          lineHeight: 1.5,
          marginBottom: 14,
        }}
      >
        {t.saveHint}
      </p>

      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--text-dim)",
          letterSpacing: "0.08em",
          marginBottom: 8,
        }}
      >
        {t.topicsLabel}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
        {topicOptions.map((opt) => {
          const on = topics.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleTopic(opt.id)}
              style={{
                textAlign: "left",
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                padding: "10px 12px",
                minHeight: 44,
                borderRadius: 6,
                cursor: "pointer",
                border: on ? "1px solid var(--accent-blue)" : "1px solid var(--border2)",
                backgroundColor: on ? "rgba(79,168,255,0.12)" : "var(--surface2)",
                color: on ? "var(--accent-blue)" : "var(--text-muted)",
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input
          type="email"
          required
          autoComplete="email"
          placeholder={t.placeholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            backgroundColor: "var(--surface2)",
            border: "1px solid var(--border2)",
            borderRadius: 6,
            padding: "12px 14px",
            minHeight: 48,
            fontFamily: "var(--font-data)",
            fontSize: 15,
            color: "var(--text)",
            outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={status === "sending" || !submissionId}
          className="gryps-cta-btn"
          style={{
            width: "100%",
            opacity: !submissionId ? 0.5 : 1,
            background: status === "sending" ? "var(--surface2)" : "var(--cta-gradient)",
            color: status === "sending" ? "var(--text-muted)" : "#070B12",
          }}
        >
          {status === "sending" ? t.sending : t.submit}
        </button>
      </form>
      {(status === "error" || error) && (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 12,
            color: "var(--accent-red)",
            marginTop: 8,
          }}
        >
          {error}
        </p>
      )}
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          color: "var(--text-dim)",
          marginTop: 10,
        }}
      >
        {t.footnote}
      </p>
    </div>
  );
}

export function HelpImproveGryps({
  submissionId,
  lang = "en",
  initialUseCase,
}: {
  submissionId: number | null;
  lang?: Lang;
  initialUseCase?: string | null;
}) {
  const [selected, setSelected] = useState<string | null>(initialUseCase ?? null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  const t =
    lang === "fi"
      ? {
          title: "Auta parantamaan GRYPS:iä",
          sub: "Valitse käyttötapaus — ei henkilötietoja, ei sähköpostia.",
          saved: "Kiitos — tallennettu.",
          failed: "Tallennus epäonnistui — yritä uudelleen.",
        }
      : {
          title: "Help improve GRYPS",
          sub: "Pick a use case — no personal data, no email.",
          saved: "Thanks — saved.",
          failed: "Could not save — try again.",
        };

  const chips = [
    { id: "forestry", label: lang === "fi" ? "Metsätalous" : "Forestry" },
    { id: "mining", label: lang === "fi" ? "Kaivostoiminta" : "Mining" },
    { id: "maritime", label: lang === "fi" ? "Meriliikenne" : "Maritime" },
    { id: "arctic", label: lang === "fi" ? "Arktinen" : "Arctic" },
    { id: "energy", label: lang === "fi" ? "Energia" : "Energy" },
    { id: "research", label: lang === "fi" ? "Tutkimus" : "Research" },
    { id: "other", label: lang === "fi" ? "Muu" : "Other" },
  ];

  async function pick(id: string) {
    if (!submissionId || status === "saving") return;
    setSelected(id);
    setStatus("saving");
    setError("");
    try {
      const res = await fetch("/api/advise/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, useCase: id }),
      });
      if (!res.ok) throw new Error();
      const { trackFunnelEvent } = await import("@/lib/funnel-analytics");
      trackFunnelEvent("use_case_pick", { use_case: id });
      setStatus("saved");
    } catch {
      setStatus("error");
      setError(t.failed);
    }
  }

  return (
    <div
      className="gryps-no-print"
      style={{
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 18px",
        backgroundColor: "var(--surface)",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontWeight: 700,
          fontSize: 13,
          color: "var(--text)",
          marginBottom: 4,
        }}
      >
        {t.title}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 12,
          lineHeight: 1.5,
        }}
      >
        {t.sub}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {chips.map((c) => {
          const on = selected === c.id;
          return (
            <button
              key={c.id}
              type="button"
              disabled={!submissionId || status === "saving"}
              onClick={() => pick(c.id)}
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 11,
                letterSpacing: "0.04em",
                padding: "10px 14px",
                minHeight: 44,
                borderRadius: "var(--radius)",
                cursor: submissionId ? "pointer" : "not-allowed",
                border: on ? "1px solid var(--accent-cyan)" : "1px solid var(--border2)",
                backgroundColor: on ? "rgba(110,231,249,0.12)" : "var(--surface2)",
                color: on ? "var(--accent-cyan)" : "var(--text-muted)",
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      {status === "saved" && (
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--accent-green)",
            marginTop: 10,
          }}
        >
          {t.saved}
        </p>
      )}
      {status === "error" && error && (
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--accent-red)",
            marginTop: 10,
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
