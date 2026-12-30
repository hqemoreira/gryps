"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ResilienceOutput } from "@/components/ResilienceOutput";
import { GrypsPrintBrand } from "@/components/GrypsMark";
import { MimirAssistant } from "@/components/MimirAssistant";
import { LangPageChrome } from "@/components/LangPageChrome";
import { gradeColor } from "@/lib/resilience-colors";
import type { AdvisoryResult, AssessmentInputs } from "@/lib/resilience-colors";
import { advisorRerunHref } from "@/lib/attach-derived";
import { buildMimirSignatureContext, chipsFromResult } from "@/lib/mimir/signature-context";
import { useLang } from "@/lib/use-lang";

export function LeftoverSignatureView({
  name,
  lat,
  thin,
  score,
  grade,
  result,
  input,
}: {
  name: string;
  lat: number;
  thin: boolean;
  score: number;
  grade: string;
  result: AdvisoryResult;
  input: AssessmentInputs;
}) {
  const [lang] = useLang();
  const gc = gradeColor(grade);
  const copy =
    lang === "fi"
      ? {
          banner: thin
            ? "Sisäinen / havainnollistava Site XX -arvio — ei osa julkista Research Libraryä. Tutkimusprototyyppi · Ei-kaupallinen · Mallipohjainen analyysi."
            : "Havainnollistava kohde — Tutkimusprototyyppi · Ei-kaupallinen · Mallipohjainen analyysi.",
          kicker: "RESILIENCE SIGNATURE",
          ctaTitle: "Luo Resilience Signature",
          ctaBody: `Tämä kohde sai pisteet ${score} (${grade}). Samat mallin v0.4 syötteet täyttävät Advisorin uudelleen.`,
          cta: "Luo Resilience Signature",
          library: "Research Library",
        }
      : {
          banner: thin
            ? "Internal / illustrative Site XX assessment — not part of the public Research Library. Research prototype · Non-commercial · Model-based analysis."
            : "Illustrative site — Research prototype · Non-commercial · Model-based analysis.",
          kicker: "RESILIENCE SIGNATURE",
          ctaTitle: "Generate your Resilience Signature",
          ctaBody: `This site scored ${score} (${grade}). Same Model v0.4 inputs refill the Advisor.`,
          cta: "Generate Resilience Signature",
          library: "Research Library",
        };

  return (
    <LangPageChrome
      secondaryLink={{ href: "/research", en: "Research Library", fi: "Research Library" }}
    >
      <div
        className="gryps-page-under-nav"
        style={{
          maxWidth: 800,
          margin: "0 auto",
          paddingLeft: 32,
          paddingRight: 32,
          paddingBottom: 80,
        }}
      >
        <div
          className="gryps-no-print"
          style={{
            backgroundColor: "rgba(217,119,6,0.08)",
            border: "1px solid rgba(217,119,6,0.25)",
            borderRadius: 6,
            padding: "8px 14px",
            marginBottom: 24,
          }}
        >
          <p style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--accent-amber)" }}>
            {copy.banner}
          </p>
        </div>

        <div className="gryps-print-target">
          <GrypsPrintBrand />
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 10,
              color: "var(--text-dim)",
              letterSpacing: "0.12em",
              marginBottom: 8,
            }}
          >
            {copy.kicker}
          </p>
          <h1
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 26,
              fontWeight: 700,
              color: "var(--text)",
              marginBottom: 24,
              letterSpacing: "-0.01em",
            }}
          >
            {name}
          </h1>

          <ResilienceOutput result={result} input={input} lang={lang} />
        </div>

        <div
          className="gryps-no-print"
          style={{
            borderTop: "1px solid var(--border)",
            marginTop: 48,
            paddingTop: 40,
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 20,
              fontWeight: 700,
              color: "var(--text)",
              marginBottom: 10,
            }}
          >
            {copy.ctaTitle}
          </h2>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--text-muted)",
              marginBottom: 24,
              maxWidth: 420,
              margin: "0 auto 24px",
            }}
          >
            {copy.ctaBody}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href={advisorRerunHref(input)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                backgroundColor: gc,
                color: "#070B12",
                fontFamily: "var(--font-ui)",
                fontWeight: 700,
                fontSize: 13,
                padding: "12px 24px",
                borderRadius: 6,
                textDecoration: "none",
              }}
            >
              {copy.cta} <ArrowRight size={14} />
            </Link>
            <Link
              href="/research"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
                fontFamily: "var(--font-ui)",
                fontWeight: 600,
                fontSize: 13,
                padding: "12px 24px",
                borderRadius: 6,
                textDecoration: "none",
              }}
            >
              {copy.library}
            </Link>
          </div>
        </div>
      </div>

      <MimirAssistant
        signatureContext={buildMimirSignatureContext(result, {
          site: name,
          latitude: lat,
        })}
        chips={chipsFromResult(result, lat)}
      />
    </LangPageChrome>
  );
}
