"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IA_MODES, labelFor, descFor } from "@/lib/ia-nav";
import { PROVIDER_INDEX_COUNT } from "@/lib/providers";
import { RESEARCH_LIBRARY_COUNT } from "@/lib/research-library";
import { SEED_SITES } from "@/lib/seed-sites";
import { HOME_EXAMPLE_CARDS } from "@/lib/home-example-cards";
import type { Lang } from "@/lib/use-lang";

/** Modeled portfolio sites in the research dataset (client-safe; no Neon). */
export const ASSESSED_SITES_COUNT = SEED_SITES.length;

const COPY = {
  en: {
    problemL: "PROBLEMS THIS ASSESSMENT HANDLES",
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
    offerL: "WHAT GRYPS RETURNS",
    offers: [
      {
        title: "Resilience Signature",
        body: "Deterministic Model v0.4 score, grade, top risk, and ranked catalog options for the submitted profile.",
      },
      {
        title: "Site posture",
        body: "Documented paths, path-independence cells, continuity duty, and survey gaps. Unknown stays unknown.",
      },
      {
        title: "What-if compare",
        body: "Change catalog paths for the same site and recompute score, risks, and posture unknowns. This is not a purchase recommendation.",
      },
    ],
    modelL: "HOW A SIGNATURE IS BUILT",
    modelH: "Assess, score, rank, compare, then document posture. Same loop every time.",
    steps: [
      {
        k: "1 · ASSESS",
        b: "Coordinates and operational profile — where the site is and what it needs.",
      },
      { k: "2 · SCORE", b: "Deterministic Model v0.4. Optional AI never changes the number." },
      { k: "3 · RANK", b: "Catalog connectivity options ordered for this mission." },
      {
        k: "4 · COMPARE",
        b: "What-if architecture for the same site. Score and posture unknowns recompute.",
      },
      {
        k: "5 · DOCUMENT",
        b: "Resilience Signature with ranked backups, path-independence posture, and survey gaps.",
      },
    ],
    walkB:
      "Open the Advisor, enter the site profile, and generate a Resilience Signature. Email is optional and only unlocks the longer report.",
    modesL: "THREE WAYS TO USE GRYPS",
    exploreCta: "Explore",
    assessCta: "Open the advisor →",
    researchCta: "Open Research Library",
    datasetL: "CURRENT RESEARCH DATASET",
    sites: "modelled research sites (mostly seed / synthetic)",
    datasetNote: `${RESEARCH_LIBRARY_COUNT} curated Research Library assessments · seed profiles fill the map — not customer deployments`,
    providers: "providers",
    examplesL: "EXAMPLE RESILIENCE SIGNATURES",
    examplesSub: "Live Model v0.4 scores for these Research Library profiles.",
    view: "View assessment →",
    posture: "Research & Prototype posture →",
    libraryLink: "Signatures from assessed research sites →",
  },
  fi: {
    problemL: "ONGELMAT, JOITA ARVIO KÄSITTELEE",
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
    offerL: "MITÄ GRYPS PALAUTTAA",
    offers: [
      {
        title: "Resilience Signature",
        body: "Deterministinen malli v0.4: pisteet, arvosana, pääriski ja sijoitetut hakemistovaihtoehdot annetulle profiilille.",
      },
      {
        title: "Kohteen yhteysasento",
        body: "Dokumentoidut polut, polkuriippumattomuuden solut, jatkuvuusvelvoite ja katselmusaukot. Tuntematon pysyy tuntemattomana.",
      },
      {
        title: "Entä-jos-vertailu",
        body: "Vaihda saman kohteen hakemistopolkuja ja laske piste, riskit ja asennon tuntemattomat uudelleen. Tämä ei ole ostosuositus.",
      },
    ],
    modelL: "MITEN SIGNATURE RAKENNETAAN",
    modelH:
      "Arvioi, pisteytä, järjestä, vertaa ja dokumentoi yhteysasento. Sama silmukka joka kerta.",
    steps: [
      {
        k: "1 · ARVIOI",
        b: "Koordinaatit ja toimintaprofiili — missä kohde on ja mitä se tarvitsee.",
      },
      {
        k: "2 · PISTEYTÄ",
        b: "Deterministinen malli v0.4. Valinnainen tekoäly ei koskaan muuta lukua.",
      },
      { k: "3 · JÄRJESTÄ", b: "Hakemiston yhteysvaihtoehdot järjestettynä tälle tehtävälle." },
      {
        k: "4 · VERTAA",
        b: "Entä-jos-arkkitehtuuri samalle kohteelle. Piste ja asennon tuntemattomat lasketaan uudelleen.",
      },
      {
        k: "5 · DOKUMENTOI",
        b: "Resilience Signature, sijoitetut varayhteydet, polkuriippumattomuusasento ja katselmusaukot.",
      },
    ],
    walkB:
      "Avaa Advisor, syötä kohteen tiedot ja luo Resilience Signature. Sähköposti on valinnainen ja avaa vain pidemmän raportin.",
    modesL: "KOLME TAPAA KÄYTTÄÄ GRYPS:ÄÄ",
    exploreCta: "Tutki",
    assessCta: "Avaa Advisor →",
    researchCta: "Avaa tutkimuskirjasto",
    datasetL: "NYKYINEN TUTKIMUSAINEISTO",
    sites: "mallinnettua tutkimuskohdetta (enimmäkseen siemen / synteettisiä)",
    datasetNote: `${RESEARCH_LIBRARY_COUNT} kuratoitua tutkimuskirjaston arviota · siemenprofiilit täyttävät kartan — ei asiakasdeploymenteja`,
    providers: "toimittajaa",
    examplesL: "ESIMERKKI RESILIENCE SIGNATUREJA",
    examplesSub: "Mallin v0.4 pisteet näille tutkimuskirjaston profiileille.",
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
  const modeHrefs = ["/map", "/#advisor", "/research"] as const;

  return (
    <>
      <section
        className="gryps-section gryps-section-pad gryps-no-print"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="gryps-content" style={{ maxWidth: 920 }}>
          <p className="label" style={{ marginBottom: 12 }}>
            {t.problemL}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
              marginBottom: 36,
            }}
          >
            {t.problems.map((item) => (
              <div key={item.title}>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--text)",
                    margin: "0 0 8px",
                  }}
                >
                  {item.title}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 14,
                    color: "var(--text-muted)",
                    margin: 0,
                    lineHeight: 1.55,
                  }}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <p className="label" style={{ marginBottom: 12 }}>
            {t.offerL}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            {t.offers.map((item) => (
              <div key={item.title}>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--text)",
                    margin: "0 0 8px",
                  }}
                >
                  {item.title}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 14,
                    color: "var(--text-muted)",
                    margin: 0,
                    lineHeight: 1.55,
                  }}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
              maxWidth: 560,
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
            {t.steps.map((x) => (
              <div key={x.k}>
                <p
                  style={{
                    fontFamily: "var(--font-data)",
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    fontWeight: 700,
                    color: "var(--text-muted)",
                    margin: "0 0 8px",
                  }}
                >
                  {x.k}
                </p>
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
              fontFamily: "var(--font-ui)",
              fontSize: 14,
              color: "var(--text-muted)",
              margin: 0,
              maxWidth: 560,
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
                    color: "var(--text-muted)",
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
              color: "var(--text-muted)",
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
              maxWidth: 520,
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
            {HOME_EXAMPLE_CARDS.map((card) => (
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
                    color: "var(--text-muted)",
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
                  {card.score} {card.grade}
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
