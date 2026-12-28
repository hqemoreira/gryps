"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { grypsCopyright } from "@/lib/gryps-copyright";
import { useLang } from "@/lib/use-lang";
import { getReferenceScenarios, referenceHref } from "@/lib/nordic-reference/scenarios";

const COPY = {
  en: {
    eyebrow: "GRYPS · REFERENCE EVIDENCE · PHASE 1",
    title: "Nordic reference scenarios",
    lead: "Three geographic references with public sources, stored terrain samples, and the limits of what those sources can support.",
    disclosure:
      "Research prototype · Non-commercial · Not operator surveys. Full Resilience Signatures are withheld. Site Conditions from Model v0.4 are shown only as the engine’s latitude band.",
    open: "Open reference →",
  },
  fi: {
    eyebrow: "GRYPS · VIITENÄYTTÖ · VAIHE 1",
    title: "Pohjoismaiset viiteskenaariot",
    lead: "Kolme maantieteellistä viitettä julkisilla lähteillä, tallennetuilla maastonäytteillä ja sillä rajalla, mitä lähteet kestävät.",
    disclosure:
      "Tutkimusprototyyppi · Ei-kaupallinen · Ei operaattorien mittauksia. Täysiä Resilience Signatureja ei julkaista. Mallin v0.4 Paikan olosuhteet näytetään vain moottorin leveysastekaistana.",
    open: "Avaa viite →",
  },
} as const;

export function ReferenceScenarioStrip({ lang }: { lang: "en" | "fi" }) {
  const scenarios = getReferenceScenarios();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 10,
          letterSpacing: "0.1em",
          color: "var(--text-dim)",
          margin: 0,
        }}
      >
        {lang === "fi" ? "VIITENÄYTTÖ · VAIHE 1" : "REFERENCE EVIDENCE · PHASE 1"}
      </p>
      {scenarios.map((s) => (
        <Link
          key={s.slug}
          href={referenceHref(s.slug)}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            textDecoration: "none",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "12px 14px",
            background: "var(--surface)",
          }}
        >
          <span>
            <span
              style={{
                display: "block",
                fontFamily: "var(--font-ui)",
                fontSize: 15,
                fontWeight: 700,
                color: "var(--text)",
              }}
            >
              {lang === "fi" ? s.title.fi : s.title.en}
            </span>
            <span
              style={{
                display: "block",
                fontFamily: "var(--font-data)",
                fontSize: 12,
                color: "var(--text-dim)",
                marginTop: 2,
              }}
            >
              {s.coordinatesLabel}
            </span>
          </span>
          <span
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 13,
              color: "var(--accent-blue)",
              flexShrink: 0,
            }}
          >
            {lang === "fi" ? "Avaa" : "Open"}
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ReferenceScenarioIndex() {
  const [lang, setLang] = useLang();
  const t = COPY[lang];
  const scenarios = getReferenceScenarios();

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <Header lang={lang} onLangChange={setLang} ctaHref="/#advisor" useIaNav />
      <main
        className="gryps-page-under-nav"
        style={{
          maxWidth: 800,
          margin: "0 auto",
          paddingLeft: "var(--pad-x)",
          paddingRight: "var(--pad-x)",
          paddingBottom: 80,
        }}
      >
        <Breadcrumbs
          lang={lang}
          items={[
            { en: "Explore", fi: "Tutki", href: "/research" },
            { en: "Reference scenarios", fi: "Viiteskenaariot" },
          ]}
        />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            letterSpacing: "0.12em",
            color: "var(--text-dim)",
          }}
        >
          {t.eyebrow}
        </p>
        <h1
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "var(--text)",
            margin: "8px 0 12px",
          }}
        >
          {t.title}
        </h1>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 16,
            lineHeight: 1.6,
            color: "var(--text-muted)",
            maxWidth: 640,
          }}
        >
          {t.lead}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            lineHeight: 1.55,
            color: "var(--accent-amber)",
            maxWidth: 640,
          }}
        >
          {t.disclosure}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
          {scenarios.map((s) => (
            <Link
              key={s.slug}
              href={referenceHref(s.slug)}
              style={{
                display: "block",
                textDecoration: "none",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 18px",
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 18,
                  color: "var(--text)",
                  margin: "0 0 6px",
                }}
              >
                {lang === "fi" ? s.title.fi : s.title.en}
              </h2>
              <p
                style={{
                  fontFamily: "var(--font-data)",
                  fontSize: 12,
                  color: "var(--text-dim)",
                  margin: "0 0 8px",
                }}
              >
                {s.coordinatesLabel} · {s.crs}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 14,
                  lineHeight: 1.55,
                  color: "var(--text-muted)",
                  margin: 0,
                }}
              >
                {lang === "fi" ? s.purpose.fi : s.purpose.en}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: 13,
                  color: "var(--accent-blue)",
                  margin: "10px 0 0",
                }}
              >
                {t.open}
              </p>
            </Link>
          ))}
        </div>
      </main>
      <Footer lang={lang} footerRights={grypsCopyright(lang)} />
    </div>
  );
}
