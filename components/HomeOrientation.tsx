"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IA_MODES, labelFor, descFor } from "@/lib/ia-nav";
import { PROVIDER_INDEX_COUNT } from "@/lib/providers";
import { RESEARCH_LIBRARY_COUNT } from "@/lib/research-library";
import { SEED_SITES } from "@/lib/seed-sites";
import type { Lang } from "@/lib/use-lang";

/** Modeled portfolio sites in the research dataset (client-safe; no Neon). */
export const ASSESSED_SITES_COUNT = SEED_SITES.length;

const EXAMPLE_CARDS = [
  {
    href: "/research/finnish-arctic-forestry-inari",
    placeEn: "INARI · FORESTRY",
    placeFi: "INARI · METSÄ",
    lat: "68.9°N",
    score: "—",
    grade: "B",
    noteEn: "Arctic forestry research assessment",
    noteFi: "Arktinen metsätalouden tutkimusarvio",
  },
  {
    href: "/research/norwegian-maritime-energy-hammerfest",
    placeEn: "HAMMERFEST · MARITIME",
    placeFi: "HAMMERFEST · MERI",
    lat: "70.7°N",
    score: "—",
    grade: "A",
    noteEn: "High-latitude maritime energy context",
    noteFi: "Korkean leveysasteen merellinen energia",
  },
  {
    href: "/research/arctic-mining-northern-sweden",
    placeEn: "KIRUNA · MINING",
    placeFi: "KIRUNA · KAIVOS",
    lat: "67.9°N",
    score: "—",
    grade: "B",
    noteEn: "Autonomous mining fleet research case",
    noteFi: "Autonomisen kaivoskaluston tutkimustapaus",
  },
] as const;

const COPY = {
  en: {
    modelL: "HOW GRYPS WORKS · THE SYSTEM",
    modelH:
      "Assess → score → rank → compare → document posture. Same closed loop every time; the stack is secondary.",
    loc: "1 · ASSESS",
    locB: "Coordinates + operational profile — where and what the site needs.",
    op: "2 · SCORE",
    opB: "Deterministic Model v0.4. Optional AI never changes the number.",
    conn: "3 · RANK",
    connB: "Connectivity options ordered for this mission.",
    sig: "4 · DOCUMENT",
    sigB: "Resilience Signature — score, grade, risks, ranked backups, path-independence posture, and what-if compare. No account for the initial result.",
    walkL: "HIRING / SKILL-DEMO PATH",
    walkB:
      "Open the Advisor → fill a site profile → Generate Resilience Signature. Email is optional and only unlocks the longer report.",
    modesL: "THREE WAYS TO USE GRYPS",
    exploreCta: "Explore",
    assessCta: "Open the advisor →",
    researchCta: "Explore Research",
    datasetL: "CURRENT RESEARCH DATASET",
    sites: "modelled research sites (mostly seed / synthetic)",
    datasetNote: `${RESEARCH_LIBRARY_COUNT} curated Research Library assessments · seed profiles fill the map — not customer deployments`,
    providers: "providers",
    examplesL: "EXAMPLE RESILIENCE SIGNATURES",
    examplesSub: "Example Signatures from the Research Library (illustrative).",
    view: "View assessment →",
    posture: "Research & Prototype posture →",
    libraryLink: "Signatures from assessed research sites →",
  },
  fi: {
    modelL: "MITEN GRYPS TOIMII · JÄRJESTELMÄ",
    modelH:
      "Arvioi → pisteytä → järjestä → vertaa → dokumentoi asento. Sama suljettu silmukka joka kerta; pinot ovat toissijaisia.",
    loc: "1 · ARVIOI",
    locB: "Koordinaatit + toimintaprofiili — missä kohde on ja mitä se tarvitsee.",
    op: "2 · PISTEYTÄ",
    opB: "Deterministinen malli v0.4. Valinnainen tekoäly ei koskaan muuta lukua.",
    conn: "3 · JÄRJESTÄ",
    connB: "Yhteysvaihtoehdot järjestettynä tälle tehtävälle.",
    sig: "4 · DOKUMENTOI",
    sigB: "Resilience Signature — pisteet, arvosana, riskit, sijoitetut varayhteydet, polkuriippumattomuusasento ja entä-jos-vertailu. Ei tiliä alustavaan tulokseen.",
    walkL: "OSAAMISDEMO / REKRYPOLKU",
    walkB:
      "Avaa Advisor → täytä kohteen tiedot → Luo Resilience Signature. Sähköposti on valinnainen ja avaa vain pidemmän raportin.",
    modesL: "KOLME TAPAA KÄYTTÄÄ GRYPS:ÄÄ",
    exploreCta: "Tutki",
    assessCta: "Avaa Advisor →",
    researchCta: "Tutki tutkimusta",
    datasetL: "NYKYINEN TUTKIMUSAINEISTO",
    sites: "mallinnettua tutkimuskohdetta (enimmäkseen siemen / synteettisiä)",
    datasetNote: `${RESEARCH_LIBRARY_COUNT} kuratoitua Research Library -arviota · siemenprofiilit täyttävät kartan — ei asiakasdeploymenteja`,
    providers: "toimittajaa",
    examplesL: "ESIMERKKI RESILIENCE SIGNATUREJA",
    examplesSub: "Esimerkki-Signatureja Research Librarysta (havainnollisia).",
    view: "Katso arvio →",
    posture: "Tutkimus ja prototyyppi →",
    libraryLink: "Signatureja arvioiduista tutkimuskohteista →",
  },
} as const;

export function HomeOrientation({
  lang,
  siteCount = ASSESSED_SITES_COUNT,
}: {
  lang: Lang;
  siteCount?: number | null;
}) {
  const t = COPY[lang];
  const modeCtas = [t.exploreCta, t.assessCta, t.researchCta] as const;
  const modeHrefs = ["/map", "/#advisor", "/methodology"] as const;

  return (
    <>
      <section
        className="gryps-section gryps-section-pad gryps-no-print"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="gryps-content" style={{ maxWidth: 920 }}>
          <p className="label" style={{ marginBottom: 12 }}>
            {t.modelL}
          </p>
          <h2
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 22,
              fontWeight: 700,
              color: "var(--text)",
              margin: "0 0 28px",
              letterSpacing: "-0.02em",
              maxWidth: 520,
            }}
          >
            {t.modelH}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 16,
              marginBottom: 20,
            }}
          >
            {[
              { k: t.loc, b: t.locB },
              { k: t.op, b: t.opB },
              { k: t.conn, b: t.connB },
            ].map((x) => (
              <div key={x.k}>
                <p className="gryps-type-label">{x.k}</p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 14,
                    color: "var(--text-muted)",
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  {x.b}
                </p>
              </div>
            ))}
          </div>
          <p
            style={{
              fontFamily: "var(--font-data)",
              fontSize: 11,
              color: "var(--text-dim)",
              letterSpacing: "0.08em",
              margin: "0 0 6px",
            }}
          >
            ↓
          </p>
          <p className="gryps-type-label">{t.sig}</p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 15,
              color: "var(--text)",
              margin: "0 0 20px",
              maxWidth: 480,
            }}
          >
            {t.sigB}
          </p>
          <p className="gryps-type-label" style={{ marginBottom: 6 }}>
            {t.walkL}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 14,
              color: "var(--text-muted)",
              margin: 0,
              maxWidth: 520,
              lineHeight: 1.55,
            }}
          >
            {t.walkB}{" "}
            <Link href="/#advisor" style={{ color: "var(--accent-cyan)", fontWeight: 600 }}>
              {t.assessCta}
            </Link>
          </p>
        </div>
      </section>

      <section
        className="gryps-section gryps-section-pad gryps-no-print"
        style={{ borderBottom: "1px solid var(--border)", backgroundColor: "var(--surface)" }}
      >
        <div className="gryps-content">
          <p className="label" style={{ marginBottom: 28 }}>
            {t.modesL}
          </p>
          <div className="gryps-three-ways-grid">
            {IA_MODES.map((mode, i) => (
              <div key={mode.id} style={{ padding: "4px 0" }}>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--text)",
                    margin: "0 0 8px",
                  }}
                >
                  {labelFor(mode, lang)}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    color: "var(--text-muted)",
                    margin: "0 0 12px",
                    lineHeight: 1.55,
                  }}
                >
                  {mode.items
                    .slice(0, 3)
                    .map((it) => labelFor(it, lang))
                    .join(" · ")}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 12,
                    color: "var(--text-dim)",
                    margin: "0 0 14px",
                    lineHeight: 1.45,
                  }}
                >
                  {descFor(mode.items[0], lang)}
                </p>
                <Link
                  href={modeHrefs[i]}
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--accent-blue)",
                    textDecoration: "none",
                  }}
                >
                  {modeCtas[i]}{" "}
                  <ArrowRight size={12} style={{ display: "inline", verticalAlign: "middle" }} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="gryps-section gryps-section-pad gryps-no-print"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="gryps-content">
          <p className="label" style={{ marginBottom: 14 }}>
            {t.datasetL}
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px 28px",
              fontFamily: "var(--font-data)",
              fontSize: 12,
              color: "var(--text-muted)",
              letterSpacing: "0.04em",
            }}
          >
            <span>
              {siteCount != null && siteCount > 0 ? siteCount : ASSESSED_SITES_COUNT} {t.sites}
            </span>
            <span>
              {PROVIDER_INDEX_COUNT} {t.providers}
            </span>
            <span>LEO · MEO · GEO</span>
            <span>70°N+</span>
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-dim)",
              margin: "12px 0 0",
              lineHeight: 1.45,
            }}
          >
            {t.datasetNote}
          </p>
        </div>
      </section>

      <section
        id="examples"
        className="gryps-section gryps-section-pad gryps-no-print"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="gryps-content">
          <p className="label" style={{ marginBottom: 10 }}>
            {t.examplesL}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 14,
              color: "var(--text-muted)",
              marginBottom: 24,
              maxWidth: 480,
            }}
          >
            {t.examplesSub}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            {EXAMPLE_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                style={{
                  display: "block",
                  padding: "18px 16px",
                  textDecoration: "none",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  background: "var(--surface)",
                }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 10,
                    color: "var(--text-dim)",
                    letterSpacing: "0.08em",
                    margin: "0 0 8px",
                  }}
                >
                  {lang === "fi" ? card.placeFi : card.placeEn}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 14,
                    color: "var(--text-muted)",
                    margin: "0 0 12px",
                  }}
                >
                  {card.lat}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 28,
                    fontWeight: 800,
                    color: "var(--accent-blue)",
                    margin: "0 0 4px",
                    lineHeight: 1,
                  }}
                >
                  {card.grade}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 13,
                    color: "var(--text-muted)",
                    margin: "0 0 14px",
                    lineHeight: 1.45,
                  }}
                >
                  {lang === "fi" ? card.noteFi : card.noteEn}
                </p>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--accent-blue)",
                  }}
                >
                  {t.view}
                </span>
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 16 }}>
            <Link
              href="/research"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--accent-blue)",
                textDecoration: "none",
              }}
            >
              {t.libraryLink}
            </Link>
            <Link
              href="/research-prototype"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--accent-blue)",
                textDecoration: "none",
              }}
            >
              {t.posture}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
