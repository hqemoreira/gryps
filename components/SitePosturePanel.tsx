"use client";

import type { SitePosture } from "@/lib/site-posture";
import {
  localizePostureGap,
  localizePostureLevel,
  localizePostureNote,
  localizePostureStatus,
} from "@/lib/posture-copy";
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

function weatherValue(posture: SitePosture, t: (typeof COPY)[Lang], lang: Lang): string {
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
  return [
    t.retrieved,
    `Kp ${fact.kp.toFixed(2)}`,
    fact.observed_at,
    localizePostureNote(fact.note, lang),
  ]
    .filter(Boolean)
    .join(" · ");
}

function triLabel(value: SitePosture["backup_tested"], t: (typeof COPY)[Lang]): string {
  if (value === "yes") return t.yes;
  if (value === "no") return t.no;
  return t.unk;
}

export function SitePosturePanel({ posture, lang = "en" }: { posture: SitePosture; lang?: Lang }) {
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
              : `${posture.geo_elevation_deg.toFixed(1)}° · ${localizePostureNote(posture.geo_elevation_note, lang)}`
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
              ? localizePostureNote(posture.environment.icing.note, lang)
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
                    {localizePostureLevel(cell.level, lang)}
                  </strong>
                  {` · ${localizePostureStatus(cell.status, lang)} — ${localizePostureNote(cell.note, lang)}`}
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
            {localizePostureGap(gap, lang)}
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
