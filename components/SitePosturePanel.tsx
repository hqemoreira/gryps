"use client";

import type { SitePosture } from "@/lib/site-posture";
import { TypeLabel } from "@/components/TypeLabel";

type Lang = "en" | "fi";

const COPY = {
  en: {
    title: "SITE CONNECTIVITY POSTURE",
    lead: "Documented paths, independence cells, and continuity duty. Model v0.4 score stays separate. Unknown is not a pass.",
    duty: "Duty that must continue",
    degraded: "Acceptable degraded state",
    backup: "Backup path tested",
    unknown: "Not stated",
    geo: "GEO elevation (calculated)",
    pairs: "Path independence",
    single: "Only one catalog path — no pair table.",
    none: "No catalog path documented.",
    gaps: "Survey and evidence gaps",
    env: "Adjacent environment series",
    envLead:
      "Named public series. Not a Model v0.4 score input, not live RF, and not a site survey.",
    weather: "Named weather series",
    space: "NOAA SWPC planetary K-index",
    icing: "Icing",
    retrieved: "Retrieved",
    missing: "Not retrieved",
    observation: "observation",
    forecast: "forecast",
    yes: "Yes",
    no: "No",
    unk: "Unknown",
  },
  fi: {
    title: "KOHTEEN YHTEYSASENTO",
    lead: "Dokumentoidut polut, riippumattomuussolut ja jatkuvuusvelvoite. Mallin v0.4 piste pysyy erillään. Tuntematon ei ole hyväksyntä.",
    duty: "Velvoite, jonka on jatkuttava",
    degraded: "Hyväksyttävä heikennetty tila",
    backup: "Varapolku testattu",
    unknown: "Ei ilmoitettu",
    geo: "GEO-korkeus (laskettu)",
    pairs: "Polkujen riippumattomuus",
    single: "Vain yksi hakemistopolku — ei paritaulukkoa.",
    none: "Hakemistopolkua ei ole dokumentoitu.",
    gaps: "Katselmus- ja näyttöaukot",
    env: "Viereiset ympäristösarjat",
    envLead:
      "Nimetyt julkiset sarjat. Ei mallin v0.4 syötettä, ei live-RF:ää eikä kohdekatselmusta.",
    weather: "Nimetty sääsarja",
    space: "NOAA SWPC planetaarinen K-indeksi",
    icing: "Jäätäminen",
    retrieved: "Haettu",
    missing: "Ei haettu",
    observation: "havainto",
    forecast: "ennuste",
    yes: "Kyllä",
    no: "Ei",
    unk: "Tuntematon",
  },
} as const;

function signed(n: number, digits: number, unit: string): string {
  const abs = Math.abs(n).toFixed(digits);
  const sign = n < 0 ? "−" : "";
  return `${sign}${abs}${unit}`;
}

function weatherValue(
  posture: SitePosture,
  t: (typeof COPY)[Lang],
  lang: Lang
): string {
  const fact = posture.environment?.weather;
  if (!fact || fact.status !== "retrieved") return t.missing;
  const parts: string[] = [];
  if (fact.temperature_c != null) parts.push(signed(fact.temperature_c, 1, "°C"));
  if (fact.wind_ms != null) parts.push(`${fact.wind_ms.toFixed(1)} m/s`);
  if (fact.precip_1h_mm != null) parts.push(`${fact.precip_1h_mm.toFixed(1)} mm/1 h`);
  if (fact.snow_depth_cm != null) {
    parts.push(
      lang === "fi"
        ? `${fact.snow_depth_cm.toFixed(0)} cm lunta`
        : `${fact.snow_depth_cm.toFixed(0)} cm snow`
    );
  }
  const when = fact.observed_at ?? "";
  const dist = fact.distance_km != null ? `${fact.distance_km.toFixed(1)} km` : "";
  const kind = fact.kind === "forecast" ? t.forecast : t.observation;
  const station = fact.station_name ?? "";
  return [t.retrieved, kind, fact.source, parts.join(" · ") || t.retrieved, station, when, dist]
    .filter(Boolean)
    .join(" · ");
}

function spaceValue(posture: SitePosture, t: (typeof COPY)[Lang], lang: Lang): string {
  const fact = posture.environment?.space_weather;
  if (!fact || fact.status !== "retrieved" || fact.kp == null) return t.missing;
  return [t.retrieved, `Kp ${fact.kp.toFixed(2)}`, fact.observed_at, localizeNote(fact.note, lang)]
    .filter(Boolean)
    .join(" · ");
}

function triLabel(value: SitePosture["backup_tested"], t: (typeof COPY)[Lang]): string {
  if (value === "yes") return t.yes;
  if (value === "no") return t.no;
  return t.unk;
}

const LEVEL_FI: Record<string, string> = {
  provider: "tarjoaja",
  constellation: "konstellaatio",
  orbit: "rata",
  ground: "maa-asema",
  backhaul: "runkoyhteys",
  power: "sähkö",
  terminal: "päätelaite",
  operations: "toiminta",
};

const STATUS_FI: Record<string, string> = {
  unknown: "tuntematon",
  "evidenced-shared": "näytetty yhteiseksi",
  "evidenced-independent": "näytetty erilliseksi",
  "catalog-distinct": "hakemistossa erillinen",
};

const NOTE_FI: Record<string, string> = {
  "Not stated. Absence of a drawing is not evidence of separation.":
    "Ei ilmoitettu. Piirustuksen puuttuminen ei ole näyttö erillisyydestä.",
  "Catalog ids differ. Gateways, ephemeris, and terminal families are not documented here.":
    "Hakemistotunnisteet eroavat. Yhdyskäytäviä, efemeridejä ja päätelaiteryhmiä ei ole dokumentoitu tässä.",
  "Gateway or teleport independence is not in the catalog and was not stated.":
    "Yhdyskäytävän tai teleportin riippumattomuutta ei ole hakemistossa eikä sitä ole ilmoitettu.",
  "Operator stated the paths share backhaul or on-site egress.":
    "Operaattori ilmoitti polkujen jakavan runkoyhteyden tai kohteen uloskäynnin.",
  "Operator stated separate backhaul or egress. Not verified on site.":
    "Operaattori ilmoitti erillisen runkoyhteyden tai uloskäynnin. Ei varmennettu kohteessa.",
  "Operator stated the paths share power.": "Operaattori ilmoitti polkujen jakavan sähkön.",
  "Operator stated separate power. Not verified on site.":
    "Operaattori ilmoitti erillisen sähkön. Ei varmennettu kohteessa.",
  "Operator stated shared terminal equipment, mast, or cabling.":
    "Operaattori ilmoitti jaetun päätelaitteen, maston tai kaapeloinnin.",
  "Operator stated separate terminals. Not verified on site.":
    "Operaattori ilmoitti erilliset päätelaitteet. Ei varmennettu kohteessa.",
  "Restore crew, spares, access, and vendor support were not documented.":
    "Palautushenkilöstöä, varaosia, pääsyä ja toimittajatukea ei ole dokumentoitu.",
  "Spherical GEO elevation on the site meridian (satellite longitude = site longitude). Calculation, not a named-satellite look angle, link budget, or coverage proof.":
    "Pallomainen GEO-korkeus kohteen meridiaanilla (satelliitin pituusaste = kohteen pituusaste). Laskelma, ei nimetyn satelliitin katselukulma, linkkibudjetti eikä peittotodiste.",
  "Spherical GEO elevation on the site meridian. Longitude was omitted from the score input. Calculation, not coverage.":
    "Pallomainen GEO-korkeus kohteen meridiaanilla. Pituusaste puuttui pisteen syötteestä. Laskelma, ei peitto.",
  "Planetary Kp is a global geomagnetic index, not a site RF measurement. Not a Model v0.4 input.":
    "Planetaarinen Kp on globaali geomagneettinen indeksi, ei kohteen RF-mittaus. Ei mallin v0.4 syöte.",
  "Icing observations were not retrieved. Named public icing series were not available from the weather sources used here.":
    "Jäätämishavaintoja ei haettu. Käytetyistä lähteistä ei ollut nimettyä julkista jäätämissarjaa.",
};

function localizeNote(note: string, lang: Lang): string {
  if (lang !== "fi") return note;
  if (NOTE_FI[note]) return NOTE_FI[note];
  const catalog = note.match(
    /^(.+) and (.+) are distinct catalog ids\. That is not proof they are separate legal providers or that one is not a reseller of the other\.$/
  );
  if (catalog) {
    return `${catalog[1]} ja ${catalog[2]} ovat erillisiä hakemistotunnisteita. Se ei todista, että ne ovat erillisiä oikeushenkilöitä tai ettei toinen ole toisen jälleenmyyjä.`;
  }
  const orbit = note.match(
    /^(.+) versus (.+)\. Orbit mix is a catalog label, not a site measurement\.$/
  );
  if (orbit) {
    return `${orbit[1]} vastaan ${orbit[2]}. Ratayhdistelmä on hakemistonimike, ei kohdemittaus.`;
  }
  const sharedOrbit = note.match(/^Both catalog rows are (.+)\.$/);
  if (sharedOrbit) {
    return `Molemmat hakemistorivit ovat ${sharedOrbit[1]}.`;
  }
  const fmi = note.match(
    /^Nearest FMI weather station in the search box, (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (fmi) {
    return `Lähin FMI-sääasema hakulaatikossa, ${fmi[1]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  const smhi = note.match(
    /^Nearest SMHI station (.+), (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (smhi) {
    return `Lähin SMHI-asema ${smhi[1]}, ${smhi[2]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  const vedur = note.match(
    /^Nearest Icelandic Met Office station (.+), (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (vedur) {
    return `Lähin Islannin ilmatieteen laitoksen asema ${vedur[1]}, ${vedur[2]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  if (
    note ===
    "MET Norway Locationforecast point forecast for the pin. Forecast, not a station observation. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement."
  ) {
    return "MET Norway Locationforecast -piste-ennuste tälle pisteelle. Ennuste, ei asemahavainto. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.";
  }
  return localizeGap(note, lang);
}

const GAP_FI: Record<string, string> = {
  "No catalog path is documented.": "Hakemistopolkua ei ole dokumentoitu.",
  "Only one catalog path is documented. A backup path is not evidenced.":
    "Vain yksi hakemistopolku on dokumentoitu. Varapolkua ei ole näytetty.",
  "Duty that must continue during an outage is not stated.":
    "Velvoitetta, jonka on jatkuttava katkon aikana, ei ole ilmoitettu.",
  "Acceptable degraded state is not stated.": "Hyväksyttävää heikennettyä tilaa ei ole ilmoitettu.",
  "Operator stated the backup path has not been tested.":
    "Operaattori ilmoitti, ettei varapolkua ole testattu.",
  "Whether the backup path has been tested is unknown.":
    "On tuntematonta, onko varapolku testattu.",
  "No on-site RF / sky-view survey is attached.":
    "Paikan päällä tehtyä RF- / taivasnäkymäkatselmusta ei ole liitetty.",
  "Weather, icing, and space-weather series were not retrieved for this run.":
    "Sää-, jäätämis- ja avaruussääsarjoja ei haettu tällä ajolla.",
  "Named weather observations or forecast were not retrieved for this pin. Missing series stay missing.":
    "Nimettyjä säähavaintoja tai ennustetta ei haettu tälle pisteelle. Puuttuva sarja jää puuttumaan.",
  "Site coordinates were missing, so named weather series were not requested.":
    "Kohteen koordinaatit puuttuivat, joten nimettyjä sääsarjoja ei pyydetty.",
  "NOAA SWPC planetary K-index was not retrieved for this run.":
    "NOAA SWPC -planetaarista K-indeksiä ei haettu tällä ajolla.",
  "Icing observations were not retrieved. Named public icing series were not available from the weather sources used here.":
    "Jäätämishavaintoja ei haettu. Käytetyistä lähteistä ei ollut nimettyä julkista jäätämissarjaa.",
};

function localizeGap(gap: string, lang: Lang): string {
  if (lang !== "fi") return gap;
  if (GAP_FI[gap]) return GAP_FI[gap];
  const unknownCells = gap.match(
    /^(\d+) path-independence cell\(s\) remain unknown\. A site drawing or survey would be needed to close them\.$/
  );
  if (unknownCells) {
    return `${unknownCells[1]} polkuriippumattomuussolua on yhä tuntemattomia. Niiden sulkemiseen tarvittaisiin kohdepiirustus tai katselmus.`;
  }
  return gap;
}

export function SitePosturePanel({
  posture,
  lang = "en",
}: {
  posture: SitePosture;
  lang?: Lang;
}) {
  const t = COPY[lang];
  return (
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
          margin: "8px 0",
        }}
      >
        {t.title}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 14,
        }}
      >
        {t.lead}
      </p>

      <dl
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 10,
          margin: 0,
        }}
      >
        <Fact label={t.duty} value={posture.duty_must_continue ?? t.unknown} />
        <Fact label={t.degraded} value={posture.degraded_state ?? t.unknown} />
        <Fact label={t.backup} value={triLabel(posture.backup_tested, t)} />
        <Fact
          label={t.geo}
          value={
            posture.geo_elevation_deg == null
              ? t.unknown
              : `${posture.geo_elevation_deg.toFixed(1)}° · ${localizeNote(posture.geo_elevation_note, lang)}`
          }
        />
      </dl>

      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          margin: "16px 0 8px",
        }}
      >
        {t.env}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 10,
        }}
      >
        {t.envLead}
      </p>
      <dl
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 10,
          margin: 0,
        }}
      >
        <Fact label={t.weather} value={weatherValue(posture, t, lang)} />
        <Fact label={t.space} value={spaceValue(posture, t, lang)} />
        <Fact
          label={t.icing}
          value={
            posture.environment?.icing.note
              ? localizeNote(posture.environment.icing.note, lang)
              : t.missing
          }
        />
      </dl>

      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          margin: "16px 0 8px",
        }}
      >
        {t.pairs}
      </p>
      {posture.paths.length === 0 ? (
        <p style={{ fontFamily: "var(--font-ui)", fontSize: 12, color: "var(--text-muted)" }}>
          {t.none}
        </p>
      ) : posture.pairs.length === 0 ? (
        <p style={{ fontFamily: "var(--font-ui)", fontSize: 12, color: "var(--text-muted)" }}>
          {t.single}
        </p>
      ) : (
        posture.pairs.map((pair) => (
          <div key={`${pair.a}-${pair.b}`} style={{ marginBottom: 12 }}>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontWeight: 700,
                fontSize: 12,
                color: "var(--text)",
                marginBottom: 6,
              }}
            >
              {pair.a} · {pair.b}
            </p>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {pair.cells.map((cell) => (
                <li
                  key={cell.level}
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    lineHeight: 1.5,
                    marginBottom: 4,
                  }}
                >
                  <strong style={{ color: "var(--text)" }}>
                    {lang === "fi" ? (LEVEL_FI[cell.level] ?? cell.level) : cell.level}
                  </strong>
                  {` · ${lang === "fi" ? (STATUS_FI[cell.status] ?? cell.status) : cell.status} — ${localizeNote(cell.note, lang)}`}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}

      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.1em",
          margin: "16px 0 8px",
        }}
      >
        {t.gaps}
      </p>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        {posture.survey_gaps.map((gap) => (
          <li
            key={gap}
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: 12,
              color: "var(--text-muted)",
              lineHeight: 1.5,
              marginBottom: 4,
            }}
          >
            {localizeGap(gap, lang)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </dt>
      <dd
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text)",
          margin: "4px 0 0",
          lineHeight: 1.5,
        }}
      >
        {value}
      </dd>
    </div>
  );
}
