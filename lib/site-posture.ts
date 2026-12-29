/**
 * Site connectivity posture — documented paths, independence cells, continuity duty.
 * Does not change Model v0.4 arithmetic. Unknown stays unknown.
 */

import { geoElevationDeg } from "@/lib/terrain-geometry";
import type { ProviderMeta } from "@/lib/deterministic-score";

export type OperatorTriState = "yes" | "no" | "unknown";

export type IndependenceStatus = "unknown" | "evidenced-shared" | "evidenced-independent" | "catalog-distinct";

export type IndependenceLevel =
  | "provider"
  | "constellation"
  | "orbit"
  | "ground"
  | "backhaul"
  | "power"
  | "terminal"
  | "operations";

export type ContinuityFacts = {
  duty_must_continue?: string;
  degraded_state?: string;
  shared_power?: OperatorTriState;
  shared_backhaul?: OperatorTriState;
  shared_terminal?: OperatorTriState;
  backup_tested?: OperatorTriState;
};

export type IndependenceCell = {
  level: IndependenceLevel;
  status: IndependenceStatus;
  note: string;
};

export type PathPairPosture = {
  a: string;
  b: string;
  cells: IndependenceCell[];
};

export type AdjacentWeatherSource =
  | "FMI open data WFS"
  | "SMHI open data metobs"
  | "Icelandic Met Office observations"
  | "MET Norway Locationforecast"
  | "Nordic named weather series";

export type AdjacentWeatherFact = {
  status: "retrieved" | "unavailable";
  source: AdjacentWeatherSource;
  license: string;
  url: string;
  kind?: "observation" | "forecast";
  station_name?: string;
  station_lat?: number;
  station_lng?: number;
  distance_km?: number;
  observed_at?: string;
  temperature_c?: number | null;
  wind_ms?: number | null;
  precip_1h_mm?: number | null;
  snow_depth_cm?: number | null;
  note: string;
};

export type AdjacentSpaceWeatherFact = {
  status: "retrieved" | "unavailable";
  source: "NOAA SWPC planetary K-index";
  url: string;
  observed_at?: string;
  kp?: number;
  note: string;
};

export type AdjacentEnvironment = {
  weather: AdjacentWeatherFact;
  space_weather: AdjacentSpaceWeatherFact;
  icing: { status: "unavailable"; note: string };
  retrieved_at: string;
};

export type SitePosture = {
  paths: { id: string; name: string; orbit: string; serviceClass: string }[];
  duty_must_continue: string | null;
  degraded_state: string | null;
  backup_tested: OperatorTriState;
  pairs: PathPairPosture[];
  geo_elevation_deg: number | null;
  geo_elevation_note: string;
  survey_gaps: string[];
  unknown_count: number;
  /** Named public series. Adjacent facts — never a Model v0.4 score input. */
  environment?: AdjacentEnvironment;
};

export const WEATHER_SERIES_GAP =
  "Weather, icing, and space-weather series were not retrieved for this run.";

const LEVELS: IndependenceLevel[] = [
  "provider",
  "constellation",
  "orbit",
  "ground",
  "backhaul",
  "power",
  "terminal",
  "operations",
];

export function normalizeTriState(value: unknown): OperatorTriState {
  if (value === "yes" || value === "no" || value === "unknown") return value;
  return "unknown";
}

export function clipFact(value: unknown, max = 280): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

function operatorCell(
  level: IndependenceLevel,
  state: OperatorTriState,
  sharedNote: string,
  separateNote: string
): IndependenceCell {
  if (state === "yes") {
    return { level, status: "evidenced-shared", note: sharedNote };
  }
  if (state === "no") {
    return { level, status: "evidenced-independent", note: separateNote };
  }
  return {
    level,
    status: "unknown",
    note: "Not stated. Absence of a drawing is not evidence of separation.",
  };
}

function pairCells(
  a: ProviderMeta,
  b: ProviderMeta,
  facts: ContinuityFacts
): IndependenceCell[] {
  const power = normalizeTriState(facts.shared_power);
  const backhaul = normalizeTriState(facts.shared_backhaul);
  const terminal = normalizeTriState(facts.shared_terminal);

  return LEVELS.map((level) => {
    if (level === "provider") {
      return {
        level,
        status: "catalog-distinct",
        note: `${a.name} and ${b.name} are distinct catalog ids. That is not proof they are separate legal providers or that one is not a reseller of the other.`,
      };
    }
    if (level === "constellation") {
      return {
        level,
        status: a.id !== b.id ? "catalog-distinct" : "unknown",
        note: "Catalog ids differ. Gateways, ephemeris, and terminal families are not documented here.",
      };
    }
    if (level === "orbit") {
      if (a.orbit !== b.orbit || a.class !== b.class) {
        return {
          level,
          status: "catalog-distinct",
          note: `${a.orbit}/${a.class} versus ${b.orbit}/${b.class}. Orbit mix is a catalog label, not a site measurement.`,
        };
      }
      return {
        level,
        status: "evidenced-shared",
        note: `Both catalog rows are ${a.orbit}/${a.class}.`,
      };
    }
    if (level === "ground") {
      return {
        level,
        status: "unknown",
        note: "Gateway or teleport independence is not in the catalog and was not stated.",
      };
    }
    if (level === "backhaul") {
      return operatorCell(
        level,
        backhaul,
        "Operator stated the paths share backhaul or on-site egress.",
        "Operator stated separate backhaul or egress. Not verified on site."
      );
    }
    if (level === "power") {
      return operatorCell(
        level,
        power,
        "Operator stated the paths share power.",
        "Operator stated separate power. Not verified on site."
      );
    }
    if (level === "terminal") {
      return operatorCell(
        level,
        terminal,
        "Operator stated shared terminal equipment, mast, or cabling.",
        "Operator stated separate terminals. Not verified on site."
      );
    }
    return {
      level,
      status: "unknown",
      note: "Restore crew, spares, access, and vendor support were not documented.",
    };
  });
}

export function buildSitePosture(opts: {
  lat: number;
  lng?: number;
  providers: ProviderMeta[];
  facts?: ContinuityFacts;
}): SitePosture {
  const facts = opts.facts ?? {};
  const duty = clipFact(facts.duty_must_continue) ?? null;
  const degraded = clipFact(facts.degraded_state) ?? null;
  const backupTested = normalizeTriState(facts.backup_tested);
  const lngKnown = typeof opts.lng === "number" && Number.isFinite(opts.lng);
  const geo = geoElevationDeg(opts.lat, 0);
  const pairs: PathPairPosture[] = [];

  for (let i = 0; i < opts.providers.length; i += 1) {
    for (let j = i + 1; j < opts.providers.length; j += 1) {
      const a = opts.providers[i];
      const b = opts.providers[j];
      pairs.push({ a: a.name, b: b.name, cells: pairCells(a, b, facts) });
    }
  }

  const unknown_count = pairs.reduce(
    (n, pair) => n + pair.cells.filter((c) => c.status === "unknown").length,
    0
  );

  const survey_gaps: string[] = [];
  if (opts.providers.length === 0) {
    survey_gaps.push("No catalog path is documented.");
  } else if (opts.providers.length === 1) {
    survey_gaps.push("Only one catalog path is documented. A backup path is not evidenced.");
  }
  if (!duty) survey_gaps.push("Duty that must continue during an outage is not stated.");
  if (!degraded) survey_gaps.push("Acceptable degraded state is not stated.");
  if (backupTested !== "yes") {
    survey_gaps.push(
      backupTested === "no"
        ? "Operator stated the backup path has not been tested."
        : "Whether the backup path has been tested is unknown."
    );
  }
  if (unknown_count > 0) {
    survey_gaps.push(
      `${unknown_count} path-independence cell(s) remain unknown. A site drawing or survey would be needed to close them.`
    );
  }
  survey_gaps.push("No on-site RF / sky-view survey is attached.");
  survey_gaps.push(WEATHER_SERIES_GAP);

  return {
    paths: opts.providers.map((p) => ({
      id: p.id,
      name: p.name,
      orbit: p.orbit,
      serviceClass: p.class,
    })),
    duty_must_continue: duty,
    degraded_state: degraded,
    backup_tested: backupTested,
    pairs,
    geo_elevation_deg: geo == null ? null : Math.round(geo * 10) / 10,
    geo_elevation_note: lngKnown
      ? "Spherical GEO elevation on the site meridian (satellite longitude = site longitude). Calculation, not a named-satellite look angle, link budget, or coverage proof."
      : "Spherical GEO elevation on the site meridian. Longitude was omitted from the score input. Calculation, not coverage.",
    survey_gaps,
    unknown_count,
  };
}

export function applyAdjacentEnvironment(
  posture: SitePosture,
  environment: AdjacentEnvironment
): SitePosture {
  const survey_gaps = posture.survey_gaps.filter((gap) => gap !== WEATHER_SERIES_GAP);
  if (environment.weather.status !== "retrieved") {
    survey_gaps.push(environment.weather.note);
  }
  if (environment.space_weather.status !== "retrieved") {
    survey_gaps.push(environment.space_weather.note);
  }
  survey_gaps.push(environment.icing.note);
  return { ...posture, environment, survey_gaps };
}

export function readContinuityFacts(raw: ContinuityFacts | Record<string, unknown>): ContinuityFacts {
  return {
    duty_must_continue: clipFact(raw.duty_must_continue),
    degraded_state: clipFact(raw.degraded_state),
    shared_power: normalizeTriState(raw.shared_power),
    shared_backhaul: normalizeTriState(raw.shared_backhaul),
    shared_terminal: normalizeTriState(raw.shared_terminal),
    backup_tested: normalizeTriState(raw.backup_tested),
  };
}