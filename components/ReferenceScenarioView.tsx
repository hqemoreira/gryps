"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { grypsCopyright } from "@/lib/gryps-copyright";
import { useLang } from "@/lib/use-lang";
import {
  REFERENCE_INDEX_HREF,
  type EvidenceLabel,
  type ReferenceScenario,
} from "@/lib/nordic-reference/scenarios";

const KIND: Record<EvidenceLabel, { en: string; fi: string }> = {
  "public-record": { en: "Public record", fi: "Julkinen tieto" },
  calculated: { en: "Calculated", fi: "Laskettu" },
  assumption: { en: "Assumption", fi: "Oletus" },
  illustrative: { en: "Illustrative", fi: "Havainnollistava" },
  unknown: { en: "Unknown", fi: "Ei tiedossa" },
  modelled: { en: "Modelled", fi: "Mallinnettu" },
};

const COPY = {
  en: {
    back: "Nordic reference scenarios",
    eyebrow: "GRYPS · REFERENCE EVIDENCE · PHASE 1",
    status:
      "Research prototype · Non-commercial · Not an operator survey. The full Resilience Signature is withheld because the connectivity architecture is not a public measurement.",
    assessed: "What is assessed",
    findings: "Findings",
    architecture: "Connectivity architecture",
    unknown: "Uncertainties",
    limits: "Limitations",
    sources: "Sources",
    reproduce: "Reproducibility",
    architectureLabel: "Illustrative architecture — not measured",
    terrain: "Terrain samples",
    terrainNote:
      "Stored EU-DEM rays. A sample below the ray is not a proof of satellite visibility. Buildings, cranes, and trees are not in this model.",
    angle: "Mask angle",
    above: "Samples above the ray",
    clearance: "Smallest clearance",
    advisor: "Open these coordinates in the Advisor",
    advisorNote:
      "The form is set to no documented satellite path, manual autonomy, and standard criticality. Those operational fields are assumptions. Generating a Signature there scores that empty profile — it is not this reference result.",
    updated: "Last updated",
    fullScore: "Full 0–100 Signature",
    withheld: "Not published",
  },
  fi: {
    back: "Pohjoismaiset viiteskenaariot",
    eyebrow: "GRYPS · VIITENÄYTTÖ · VAIHE 1",
    status:
      "Tutkimusprototyyppi · Ei-kaupallinen · Ei operaattorin mittaus. Täysi Resilience Signature jätetään julkaisematta, koska yhteysarkkitehtuuri ei ole julkinen mittaus.",
    assessed: "Mitä arvioidaan",
    findings: "Havainnot",
    architecture: "Yhteysarkkitehtuuri",
    unknown: "Epävarmuudet",
    limits: "Rajoitteet",
    sources: "Lähteet",
    reproduce: "Toistettavuus",
    architectureLabel: "Havainnollistava arkkitehtuuri — ei mitattu",
    terrain: "Maastonäytteet",
    terrainNote:
      "Tallennetut EU-DEM-säteet. Näyte säteen alapuolella ei ole todiste satelliittinäkyvyydestä. Rakennukset, nosturit ja puut eivät ole tässä mallissa.",
    angle: "Maskin kulma",
    above: "Näytteet säteen yläpuolella",
    clearance: "Pienin välys",
    advisor: "Avaa nämä koordinaatit Advisorissa",
    advisorNote:
      "Lomake asetetaan ilman dokumentoitua satelliittipolkua, manuaalisella autonomialla ja tavanomaisella kriittisyydellä. Nämä toimintakentät ovat oletuksia. Signaturen luominen pisteyttää tuon tyhjän profiilin — se ei ole tämä viitetulos.",
    updated: "Päivitetty",
    fullScore: "Täysi 0–100 Signature",
    withheld: "Ei julkaista",
  },
} as const;

function kindStyle(kind: EvidenceLabel): { color: string; border: string } {
  if (kind === "unknown") return { color: "var(--accent-amber)", border: "var(--accent-amber)" };
  if (kind === "modelled" || kind === "calculated")
    return { color: "var(--accent-blue)", border: "var(--border2)" };
  if (kind === "illustrative" || kind === "assumption")
    return { color: "var(--text-muted)", border: "var(--border)" };
  return { color: "var(--text)", border: "var(--border2)" };
}

export function ReferenceScenarioView({ scenario }: { scenario: ReferenceScenario }) {
  const [lang, setLang] = useLang();
  const t = COPY[lang];
  const text = (b: { en: string; fi: string }) => (lang === "fi" ? b.fi : b.en);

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
            { en: "Reference scenarios", fi: "Viiteskenaariot", href: REFERENCE_INDEX_HREF },
            { en: scenario.title.en, fi: scenario.title.fi },
          ]}
        />
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 10,
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
            marginBottom: 8,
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
            margin: "0 0 8px",
          }}
        >
          {text(scenario.title)}
        </h1>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 16,
            color: "var(--text-muted)",
            margin: "0 0 8px",
          }}
        >
          {text(scenario.place)}
        </p>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 13,
            color: "var(--text)",
            margin: "0 0 4px",
          }}
        >
          {scenario.coordinatesLabel}
        </p>
        <p
          style={{
            fontFamily: "var(--font-data)",
            fontSize: 11,
            color: "var(--text-dim)",
            margin: "0 0 16px",
          }}
        >
          {scenario.crs}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: 14,
            lineHeight: 1.6,
            color: "var(--accent-amber)",
            maxWidth: 680,
            marginBottom: 28,
          }}
        >
          {t.status}
        </p>

        <section style={{ marginBottom: 28 }}>
          <h2 style={h2}>{t.assessed}</h2>
          <p style={body}>{text(scenario.purpose)}</p>
          <p style={body}>{text(scenario.context)}</p>
        </section>

        <section style={{ marginBottom: 28 }}>
          <h2 style={h2}>{t.findings}</h2>
          <div
            style={{
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "12px 16px",
              marginBottom: 12,
              background: "var(--surface)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                letterSpacing: "0.08em",
                color: "var(--text-dim)",
                margin: "0 0 4px",
              }}
            >
              {t.fullScore}
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 18,
                fontWeight: 700,
                color: "var(--text)",
                margin: 0,
              }}
            >
              {t.withheld}
            </p>
          </div>
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {scenario.facts.map((fact) => {
              const tone = kindStyle(fact.kind);
              return (
                <li
                  key={text(fact.label)}
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      alignItems: "baseline",
                    }}
                  >
                    <p
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontSize: 14,
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      {text(fact.label)}
                    </p>
                    <span
                      style={{
                        fontFamily: "var(--font-data)",
                        fontSize: 10,
                        letterSpacing: "0.06em",
                        color: tone.color,
                        border: `1px solid ${tone.border}`,
                        borderRadius: 6,
                        padding: "2px 6px",
                        flexShrink: 0,
                      }}
                    >
                      {text(KIND[fact.kind])}
                    </span>
                  </div>
                  <p
                    style={{
                      fontFamily: "var(--font-data)",
                      fontSize: 16,
                      color: "var(--text)",
                      margin: "4px 0",
                    }}
                  >
                    {text(fact.value)}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: 13,
                      lineHeight: 1.55,
                      color: "var(--text-dim)",
                      margin: 0,
                    }}
                  >
                    {text(fact.note)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        {scenario.profile && (
          <section style={{ marginBottom: 28 }}>
            <h2 style={h2}>{t.terrain}</h2>
            <p style={body}>{t.terrainNote}</p>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontFamily: "var(--font-data)",
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr>
                    <th style={th}>{t.angle}</th>
                    <th style={th}>{t.above}</th>
                    <th style={th}>{t.clearance}</th>
                  </tr>
                </thead>
                <tbody>
                  {scenario.profile.masks.map((mask) => (
                    <tr key={mask.elevationAngleDeg}>
                      <td style={td}>{mask.elevationAngleDeg}°</td>
                      <td style={td}>
                        {mask.samplesAboveRay} / {mask.samplesTested}
                      </td>
                      <td style={td}>
                        {mask.worstClearanceM == null
                          ? "—"
                          : `${Math.round(mask.worstClearanceM)} m`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ ...body, color: "var(--text-dim)" }}>
              {lang === "fi"
                ? "Oikean sarakkeen luku on pienin välys tallennetuissa näytteissä. Positiivinen välys tarkoittaa, että näyte on säteen alapuolella."
                : "The right-hand figure is the smallest clearance in the stored samples. Positive clearance means the sample is below the ray."}
            </p>
          </section>
        )}

        <section style={{ marginBottom: 28 }}>
          <h2 style={h2}>{t.architecture}</h2>
          <p style={{ margin: "0 0 10px" }}>
            <span
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 10,
                letterSpacing: "0.06em",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                padding: "2px 6px",
              }}
            >
              {t.architectureLabel}
            </span>
          </p>
          {scenario.architecture.map((item) => (
            <p key={item.en} style={body}>
              {text(item)}
            </p>
          ))}
        </section>

        <details style={detailsStyle}>
          <summary style={summaryStyle}>{t.unknown}</summary>
          <ul style={list}>
            {scenario.uncertainties.map((item) => (
              <li key={item.en}>{text(item)}</li>
            ))}
          </ul>
        </details>
        <details style={detailsStyle}>
          <summary style={summaryStyle}>{t.limits}</summary>
          <ul style={list}>
            {scenario.limitations.map((item) => (
              <li key={item.en}>{text(item)}</li>
            ))}
          </ul>
        </details>
        <details style={detailsStyle}>
          <summary style={summaryStyle}>{t.sources}</summary>
          <ul style={list}>
            {scenario.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} style={{ color: "var(--accent-blue)" }}>
                  {source.name}
                </a>
                {" · "}
                {source.publisher}
                {" · "}
                {text(source.usedFor)}
              </li>
            ))}
          </ul>
        </details>
        <details style={detailsStyle}>
          <summary style={summaryStyle}>{t.reproduce}</summary>
          <p style={body}>{text(scenario.reproducibility)}</p>
          <p style={body}>
            {t.updated} {scenario.updated}
          </p>
        </details>

        <p style={{ ...body, marginTop: 28 }}>
          <Link href={scenario.advisorHref} style={{ color: "var(--accent-blue)" }}>
            {t.advisor}
          </Link>
        </p>
        <p style={{ ...body, color: "var(--text-dim)" }}>{t.advisorNote}</p>
        <p style={{ marginTop: 24 }}>
          <Link
            href={REFERENCE_INDEX_HREF}
            style={{ color: "var(--text-muted)", fontFamily: "var(--font-ui)", fontSize: 14 }}
          >
            ← {t.back}
          </Link>
        </p>
      </main>
      <Footer lang={lang} footerRights={grypsCopyright(lang)} />
    </div>
  );
}

const h2: CSSProperties = {
  fontFamily: "var(--font-ui)",
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--text-dim)",
  margin: "0 0 10px",
};

const body: CSSProperties = {
  fontFamily: "var(--font-ui)",
  fontSize: 15,
  lineHeight: 1.6,
  color: "var(--text-muted)",
  margin: "0 0 10px",
};

const th: CSSProperties = {
  textAlign: "left",
  fontWeight: 500,
  color: "var(--text-dim)",
  padding: "6px 8px",
  borderBottom: "1px solid var(--border)",
};

const td: CSSProperties = {
  padding: "6px 8px",
  color: "var(--text)",
  borderBottom: "1px solid var(--border)",
};

const detailsStyle: CSSProperties = {
  borderTop: "1px solid var(--border)",
  padding: "12px 0",
};

const summaryStyle: CSSProperties = {
  fontFamily: "var(--font-ui)",
  fontSize: 14,
  fontWeight: 700,
  color: "var(--text)",
  cursor: "pointer",
};

const list: CSSProperties = {
  margin: "10px 0 0",
  paddingLeft: 18,
  fontFamily: "var(--font-ui)",
  fontSize: 14,
  lineHeight: 1.55,
  color: "var(--text-muted)",
};
