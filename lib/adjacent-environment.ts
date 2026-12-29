/**
 * Named public weather and space-weather series as adjacent posture facts.
 * Never a Model v0.4 score input. Failure leaves the series unretrieved.
 */

import type { AdvisoryResult } from "@/lib/resilience-colors";
import {
  applyAdjacentEnvironment,
  type AdjacentEnvironment,
  type AdjacentSpaceWeatherFact,
  type AdjacentWeatherFact,
  type AdjacentWeatherSource,
} from "@/lib/site-posture";

const FMI_WFS = "https://opendata.fmi.fi/wfs";
const SMHI_METOBS = "https://opendata-download-metobs.smhi.se/api/version/1.0";
const VEDUR_STATIONS = "https://api.vedur.is/weather/stations?active=true";
const VEDUR_HOUR = "https://api.vedur.is/weather/observations/aws/hour/latest?parameters=basic";
const MET_FORECAST = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const NOAA_KP = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";
const FETCH_MS = 8_000;
const CACHE_MS = 10 * 60 * 1000;
const OBS_MAX_KM = 80;
const USER_AGENT = "GRYPS-research-prototype/0.4 (non-commercial; +https://gryps.vercel.app)";

export const ICING_NOTE =
  "Icing observations were not retrieved. Named public icing series were not available from the weather sources used here.";

type FmiObservation = {
  lat: number;
  lng: number;
  time: string;
  name: string;
  value: number | null;
};

export type SmhiLatestStation = {
  key: string;
  name: string;
  lat: number;
  lng: number;
  time: string;
  value: number;
};

export type VedurStation = {
  station: number;
  name: string;
  lat: number;
  lng: number;
};

export type VedurHourObservation = {
  station: number;
  name: string;
  time: string;
  temperature_c: number | null;
  wind_ms: number | null;
  precip_1h_mm: number | null;
};

type CacheEntry<T> = { at: number; value: T };

const weatherCache = new Map<string, CacheEntry<AdjacentWeatherFact>>();
let kpCache: CacheEntry<AdjacentSpaceWeatherFact> | null = null;
let smhiCache: CacheEntry<{
  temp: SmhiLatestStation[];
  wind: SmhiLatestStation[];
  precip: SmhiLatestStation[];
}> | null = null;
let vedurCache: CacheEntry<{
  stations: VedurStation[];
  observations: VedurHourObservation[];
}> | null = null;

function finiteNumber(raw: string): number | null {
  if (!raw || raw === "NaN") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function asFinite(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") return finiteNumber(value);
  return null;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(a)));
}

function cacheKey(lat: number, lng: number): string {
  return `${lat.toFixed(2)},${lng.toFixed(2)}`;
}

function fresh<T>(entry: CacheEntry<T> | undefined | null): T | null {
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_MS) return null;
  return entry.value;
}

function roundKm(km: number): number {
  return Math.round(km * 10) / 10;
}

function isoTime(raw: string): string {
  if (!raw) return raw;
  if (raw.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(raw)) return raw;
  return `${raw}Z`;
}

export function inIcelandEnvelope(lat: number, lng: number): boolean {
  return lat >= 63.2 && lat <= 66.7 && lng >= -24.6 && lng <= -13.4;
}

export function parseFmiSimpleObservations(xml: string): FmiObservation[] {
  const out: FmiObservation[] = [];
  const re =
    /<BsWfs:BsWfsElement[\s\S]*?<gml:pos>([^<]+)<\/gml:pos>[\s\S]*?<BsWfs:Time>([^<]+)<\/BsWfs:Time>[\s\S]*?<BsWfs:ParameterName>([^<]+)<\/BsWfs:ParameterName>[\s\S]*?<BsWfs:ParameterValue>([^<]+)<\/BsWfs:ParameterValue>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml))) {
    const parts = match[1].trim().split(/\s+/);
    const lat = Number(parts[0]);
    const lng = Number(parts[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    out.push({
      lat,
      lng,
      time: match[2].trim(),
      name: match[3].trim(),
      value: finiteNumber(match[4].trim()),
    });
  }
  return out;
}

export function weatherFactFromObservations(
  observations: FmiObservation[],
  siteLat: number,
  siteLng: number,
  queryUrl: string
): AdjacentWeatherFact | null {
  if (observations.length === 0) return null;

  const stations = new Map<string, { lat: number; lng: number; distanceKm: number }>();
  for (const obs of observations) {
    const key = `${obs.lat.toFixed(5)},${obs.lng.toFixed(5)}`;
    if (stations.has(key)) continue;
    stations.set(key, {
      lat: obs.lat,
      lng: obs.lng,
      distanceKm: haversineKm(siteLat, siteLng, obs.lat, obs.lng),
    });
  }

  const nearest = [...stations.values()].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  if (!nearest) return null;

  const atStation = observations.filter(
    (obs) => obs.lat === nearest.lat && obs.lng === nearest.lng
  );
  const times = [...new Set(atStation.map((obs) => obs.time))].sort();
  let chosenTime: string | null = null;
  let snapshot: FmiObservation[] = [];
  for (let i = times.length - 1; i >= 0; i -= 1) {
    const time = times[i];
    const rows = atStation.filter((obs) => obs.time === time);
    if (rows.some((row) => row.value != null)) {
      chosenTime = time;
      snapshot = rows;
      break;
    }
  }
  if (!chosenTime) return null;

  const byName = new Map(snapshot.map((row) => [row.name, row.value]));
  const distanceKm = roundKm(nearest.distanceKm);
  return {
    status: "retrieved",
    source: "FMI open data WFS",
    license: "CC BY 4.0",
    url: queryUrl,
    kind: "observation",
    station_lat: nearest.lat,
    station_lng: nearest.lng,
    distance_km: distanceKm,
    observed_at: chosenTime,
    temperature_c: byName.get("t2m") ?? null,
    wind_ms: byName.get("ws_10min") ?? null,
    precip_1h_mm: byName.get("r_1h") ?? null,
    snow_depth_cm: byName.get("snow_aws") ?? null,
    note: `Nearest FMI weather station in the search box, ${distanceKm} km from the pin. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement.`,
  };
}

export function parseSmhiLatestHour(payload: unknown): SmhiLatestStation[] {
  if (!payload || typeof payload !== "object") return [];
  const stations = (payload as { station?: unknown }).station;
  if (!Array.isArray(stations)) return [];
  const out: SmhiLatestStation[] = [];
  for (const row of stations) {
    if (!row || typeof row !== "object") continue;
    const rec = row as {
      key?: unknown;
      name?: unknown;
      latitude?: unknown;
      longitude?: unknown;
      value?: unknown;
    };
    const lat = asFinite(rec.latitude);
    const lng = asFinite(rec.longitude);
    if (lat == null || lng == null || !Array.isArray(rec.value) || rec.value.length === 0) continue;
    const last = rec.value[rec.value.length - 1] as { date?: unknown; value?: unknown };
    const value = asFinite(last.value);
    const dateMs = asFinite(last.date);
    if (value == null || dateMs == null) continue;
    out.push({
      key: String(rec.key ?? ""),
      name: typeof rec.name === "string" ? rec.name : String(rec.key ?? "SMHI station"),
      lat,
      lng,
      time: new Date(dateMs).toISOString(),
      value,
    });
  }
  return out;
}

export function weatherFactFromSmhi(
  temp: SmhiLatestStation[],
  wind: SmhiLatestStation[],
  precip: SmhiLatestStation[],
  siteLat: number,
  siteLng: number,
  queryUrl: string
): AdjacentWeatherFact | null {
  const pool = temp.length > 0 ? temp : wind;
  if (pool.length === 0) return null;
  const ranked = pool
    .map((station) => ({
      station,
      distanceKm: haversineKm(siteLat, siteLng, station.lat, station.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const nearest = ranked[0];
  if (!nearest) return null;
  const byKey = (rows: SmhiLatestStation[]) => rows.find((row) => row.key === nearest.station.key);
  const windRow = byKey(wind);
  const precipRow = byKey(precip);
  const tempRow =
    temp.find((row) => row.key === nearest.station.key) ?? (temp.length ? null : nearest.station);
  const distanceKm = roundKm(nearest.distanceKm);
  return {
    status: "retrieved",
    source: "SMHI open data metobs",
    license: "CC BY 4.0",
    url: queryUrl,
    kind: "observation",
    station_name: nearest.station.name,
    station_lat: nearest.station.lat,
    station_lng: nearest.station.lng,
    distance_km: distanceKm,
    observed_at: nearest.station.time,
    temperature_c: tempRow?.value ?? null,
    wind_ms: windRow?.value ?? null,
    precip_1h_mm: precipRow?.value ?? null,
    snow_depth_cm: null,
    note: `Nearest SMHI station ${nearest.station.name}, ${distanceKm} km from the pin. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement.`,
  };
}

export function parseVedurStations(payload: unknown): VedurStation[] {
  if (!Array.isArray(payload)) return [];
  const out: VedurStation[] = [];
  for (const row of payload) {
    if (!row || typeof row !== "object") continue;
    const rec = row as { station?: unknown; name?: unknown; lat?: unknown; lon?: unknown };
    const station = asFinite(rec.station);
    const lat = asFinite(rec.lat);
    const lng = asFinite(rec.lon);
    if (station == null || lat == null || lng == null) continue;
    out.push({
      station,
      name: typeof rec.name === "string" ? rec.name : String(station),
      lat,
      lng,
    });
  }
  return out;
}

export function parseVedurHourObservations(payload: unknown): VedurHourObservation[] {
  if (!Array.isArray(payload)) return [];
  const out: VedurHourObservation[] = [];
  for (const row of payload) {
    if (!row || typeof row !== "object") continue;
    const rec = row as {
      station?: unknown;
      name?: unknown;
      time?: unknown;
      t?: unknown;
      f?: unknown;
      r?: unknown;
    };
    const station = asFinite(rec.station);
    if (station == null || typeof rec.time !== "string") continue;
    out.push({
      station,
      name: typeof rec.name === "string" ? rec.name : String(station),
      time: isoTime(rec.time),
      temperature_c: asFinite(rec.t),
      wind_ms: asFinite(rec.f),
      precip_1h_mm: asFinite(rec.r),
    });
  }
  return out;
}

export function weatherFactFromVedur(
  stations: VedurStation[],
  observations: VedurHourObservation[],
  siteLat: number,
  siteLng: number,
  queryUrl: string
): AdjacentWeatherFact | null {
  const byId = new Map(stations.map((station) => [station.station, station]));
  const ranked = observations
    .map((obs) => {
      const station = byId.get(obs.station);
      if (!station) return null;
      if (obs.temperature_c == null && obs.wind_ms == null) return null;
      return {
        obs,
        station,
        distanceKm: haversineKm(siteLat, siteLng, station.lat, station.lng),
      };
    })
    .filter((row): row is NonNullable<typeof row> => row != null)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const nearest = ranked[0];
  if (!nearest) return null;
  const distanceKm = roundKm(nearest.distanceKm);
  return {
    status: "retrieved",
    source: "Icelandic Met Office observations",
    license: "CC BY 4.0",
    url: queryUrl,
    kind: "observation",
    station_name: nearest.station.name,
    station_lat: nearest.station.lat,
    station_lng: nearest.station.lng,
    distance_km: distanceKm,
    observed_at: nearest.obs.time,
    temperature_c: nearest.obs.temperature_c,
    wind_ms: nearest.obs.wind_ms,
    precip_1h_mm: nearest.obs.precip_1h_mm,
    snow_depth_cm: null,
    note: `Nearest Icelandic Met Office station ${nearest.station.name}, ${distanceKm} km from the pin. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement.`,
  };
}

export function weatherFactFromMetForecast(
  payload: unknown,
  siteLat: number,
  siteLng: number,
  queryUrl: string
): AdjacentWeatherFact | null {
  if (!payload || typeof payload !== "object") return null;
  const series = (payload as { properties?: { timeseries?: unknown } }).properties?.timeseries;
  if (!Array.isArray(series) || series.length === 0) return null;
  const first = series[0] as {
    time?: unknown;
    data?: {
      instant?: { details?: Record<string, unknown> };
      next_1_hours?: { details?: Record<string, unknown> };
    };
  };
  const details = first.data?.instant?.details ?? {};
  const temperature = asFinite(details.air_temperature);
  const wind = asFinite(details.wind_speed);
  if (temperature == null && wind == null) return null;
  const precip = asFinite(first.data?.next_1_hours?.details?.precipitation_amount);
  const time = typeof first.time === "string" ? first.time : "";
  if (!time) return null;
  return {
    status: "retrieved",
    source: "MET Norway Locationforecast",
    license: "CC BY 4.0",
    url: queryUrl,
    kind: "forecast",
    station_lat: siteLat,
    station_lng: siteLng,
    distance_km: 0,
    observed_at: time,
    temperature_c: temperature,
    wind_ms: wind,
    precip_1h_mm: precip,
    snow_depth_cm: null,
    note: "MET Norway Locationforecast point forecast for the pin. Forecast, not a station observation. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement.",
  };
}

export function parseNoaaPlanetaryKp(payload: unknown): AdjacentSpaceWeatherFact | null {
  if (!Array.isArray(payload) || payload.length === 0) return null;
  const last = payload[payload.length - 1] as { time_tag?: unknown; Kp?: unknown };
  const kp = typeof last.Kp === "number" ? last.Kp : Number(last.Kp);
  const time = typeof last.time_tag === "string" ? last.time_tag : "";
  if (!Number.isFinite(kp) || !time) return null;
  return {
    status: "retrieved",
    source: "NOAA SWPC planetary K-index",
    url: NOAA_KP,
    observed_at: time.endsWith("Z") ? time : `${time}Z`,
    kp,
    note: "Planetary Kp is a global geomagnetic index, not a site RF measurement. Not a Model v0.4 input.",
  };
}

function unavailableWeather(note: string, url?: string): AdjacentWeatherFact {
  return {
    status: "unavailable",
    source: "Nordic named weather series",
    license: "CC BY 4.0",
    url: url ?? FMI_WFS,
    note,
  };
}

function unavailableKp(note: string): AdjacentSpaceWeatherFact {
  return {
    status: "unavailable",
    source: "NOAA SWPC planetary K-index",
    url: NOAA_KP,
    note,
  };
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { Accept: "application/xml, application/json, text/xml", "User-Agent": USER_AGENT },
    next: { revalidate: 600 },
    signal: AbortSignal.timeout(FETCH_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function fmiUrl(lat: number, lng: number, padLat: number, padLng: number): string {
  const bbox = [lng - padLng, lat - padLat, lng + padLng, lat + padLat]
    .map((n) => n.toFixed(3))
    .join(",");
  const params = new URLSearchParams({
    service: "WFS",
    version: "2.0.0",
    request: "getFeature",
    storedquery_id: "fmi::observations::weather::simple",
    bbox,
    parameters: "t2m,ws_10min,r_1h,snow_aws",
    timestep: "60",
  });
  return `${FMI_WFS}?${params.toString()}`;
}

function withinCap(fact: AdjacentWeatherFact | null): AdjacentWeatherFact | null {
  if (!fact || fact.status !== "retrieved") return null;
  if (fact.distance_km != null && fact.distance_km > OBS_MAX_KM) return null;
  return fact;
}

async function fetchFmiWeather(lat: number, lng: number): Promise<AdjacentWeatherFact | null> {
  const attempts = [
    { padLat: 1, padLng: 1.4 },
    { padLat: 1.6, padLng: 2.2 },
  ];
  try {
    for (const pad of attempts) {
      const url = fmiUrl(lat, lng, pad.padLat, pad.padLng);
      const xml = await fetchText(url);
      if (xml.includes("<ExceptionReport") || xml.includes("Exception exceptionCode")) {
        continue;
      }
      const fact = withinCap(
        weatherFactFromObservations(parseFmiSimpleObservations(xml), lat, lng, url)
      );
      if (fact) return fact;
    }
    return null;
  } catch {
    return null;
  }
}

function smhiUrl(parameter: number): string {
  return `${SMHI_METOBS}/parameter/${parameter}/station-set/all/period/latest-hour/data.json`;
}

async function fetchSmhiBundle(): Promise<{
  temp: SmhiLatestStation[];
  wind: SmhiLatestStation[];
  precip: SmhiLatestStation[];
} | null> {
  const cached = fresh(smhiCache);
  if (cached) return cached;
  try {
    const [tempText, windText, precipText] = await Promise.all([
      fetchText(smhiUrl(1)),
      fetchText(smhiUrl(4)),
      fetchText(smhiUrl(7)),
    ]);
    const bundle = {
      temp: parseSmhiLatestHour(JSON.parse(tempText)),
      wind: parseSmhiLatestHour(JSON.parse(windText)),
      precip: parseSmhiLatestHour(JSON.parse(precipText)),
    };
    smhiCache = { at: Date.now(), value: bundle };
    return bundle;
  } catch {
    return null;
  }
}

async function fetchSmhiWeather(lat: number, lng: number): Promise<AdjacentWeatherFact | null> {
  const bundle = await fetchSmhiBundle();
  if (!bundle) return null;
  return withinCap(
    weatherFactFromSmhi(bundle.temp, bundle.wind, bundle.precip, lat, lng, smhiUrl(1))
  );
}

async function fetchVedurBundle(): Promise<{
  stations: VedurStation[];
  observations: VedurHourObservation[];
} | null> {
  const cached = fresh(vedurCache);
  if (cached) return cached;
  try {
    const [stationsText, obsText] = await Promise.all([
      fetchText(VEDUR_STATIONS),
      fetchText(VEDUR_HOUR),
    ]);
    const bundle = {
      stations: parseVedurStations(JSON.parse(stationsText)),
      observations: parseVedurHourObservations(JSON.parse(obsText)),
    };
    vedurCache = { at: Date.now(), value: bundle };
    return bundle;
  } catch {
    return null;
  }
}

async function fetchVedurWeather(lat: number, lng: number): Promise<AdjacentWeatherFact | null> {
  const bundle = await fetchVedurBundle();
  if (!bundle) return null;
  return withinCap(
    weatherFactFromVedur(bundle.stations, bundle.observations, lat, lng, VEDUR_HOUR)
  );
}

function metUrl(lat: number, lng: number): string {
  const params = new URLSearchParams({
    lat: lat.toFixed(4),
    lon: lng.toFixed(4),
  });
  return `${MET_FORECAST}?${params.toString()}`;
}

async function fetchMetForecast(lat: number, lng: number): Promise<AdjacentWeatherFact | null> {
  try {
    const url = metUrl(lat, lng);
    const text = await fetchText(url);
    return weatherFactFromMetForecast(JSON.parse(text), lat, lng, url);
  } catch {
    return null;
  }
}

function nearerObservation(
  a: AdjacentWeatherFact | null,
  b: AdjacentWeatherFact | null
): AdjacentWeatherFact | null {
  if (a && b) {
    return (a.distance_km ?? 999) <= (b.distance_km ?? 999) ? a : b;
  }
  return a ?? b;
}

async function fetchNamedWeather(lat: number, lng: number): Promise<AdjacentWeatherFact> {
  const key = cacheKey(lat, lng);
  const cached = fresh(weatherCache.get(key));
  if (cached) return cached;

  let fact: AdjacentWeatherFact | null = null;
  if (inIcelandEnvelope(lat, lng)) {
    fact = await fetchVedurWeather(lat, lng);
    if (!fact) fact = await fetchMetForecast(lat, lng);
  } else {
    const [fmi, smhi] = await Promise.all([fetchFmiWeather(lat, lng), fetchSmhiWeather(lat, lng)]);
    fact = nearerObservation(fmi, smhi);
    if (!fact) fact = await fetchMetForecast(lat, lng);
  }

  const resolved =
    fact ??
    unavailableWeather(
      "Named weather observations or forecast were not retrieved for this pin. Missing series stay missing."
    );
  if (resolved.status === "retrieved") {
    weatherCache.set(key, { at: Date.now(), value: resolved });
  }
  return resolved;
}

async function fetchNoaaKp(): Promise<AdjacentSpaceWeatherFact> {
  const cached = fresh(kpCache);
  if (cached) return cached;
  try {
    const text = await fetchText(NOAA_KP);
    const fact = parseNoaaPlanetaryKp(JSON.parse(text));
    if (!fact) {
      return unavailableKp("NOAA SWPC planetary K-index was not retrieved for this run.");
    }
    kpCache = { at: Date.now(), value: fact };
    return fact;
  } catch {
    return unavailableKp("NOAA SWPC planetary K-index was not retrieved for this run.");
  }
}

export async function fetchAdjacentEnvironment(
  lat?: number,
  lng?: number
): Promise<AdjacentEnvironment> {
  const retrieved_at = new Date().toISOString();
  const icing = { status: "unavailable" as const, note: ICING_NOTE };
  const coordsOk =
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng);

  const [weather, space_weather] = await Promise.all([
    coordsOk
      ? fetchNamedWeather(lat, lng)
      : Promise.resolve(
          unavailableWeather(
            "Site coordinates were missing, so named weather series were not requested."
          )
        ),
    fetchNoaaKp(),
  ]);

  return { weather, space_weather, icing, retrieved_at };
}

function environmentComplete(environment: AdjacentEnvironment | undefined): boolean {
  return Boolean(
    environment &&
    environment.weather.status === "retrieved" &&
    environment.space_weather.status === "retrieved"
  );
}

/** Attach adjacent series to posture. Score, grade, risks, and ranks stay unchanged. */
export async function attachAdjacentEnvironment(
  result: AdvisoryResult,
  lat?: number,
  lng?: number
): Promise<AdvisoryResult> {
  if (!result.posture) return result;
  if (environmentComplete(result.posture.environment)) {
    return result;
  }
  try {
    const environment = await fetchAdjacentEnvironment(lat, lng);
    const existing = result.posture.environment;
    const merged: AdjacentEnvironment = {
      weather: existing?.weather.status === "retrieved" ? existing.weather : environment.weather,
      space_weather:
        existing?.space_weather.status === "retrieved"
          ? existing.space_weather
          : environment.space_weather,
      icing: environment.icing,
      retrieved_at: environment.retrieved_at,
    };
    return {
      ...result,
      posture: applyAdjacentEnvironment(result.posture, merged),
    };
  } catch {
    return result;
  }
}

export type { AdjacentWeatherSource };
