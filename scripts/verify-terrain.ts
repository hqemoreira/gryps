/**
 * Run: npm run test:terrain
 * Geometry, stored EU-DEM profiles, and the rule that reference scenarios
 * do not publish a full Signature or change Model v0.4.
 */
import { HERO_DEMO_SCORE } from "../lib/hero-demo";
import { scoreDeterministic } from "../lib/deterministic-score";
import {
  IVALO_RAYS,
  IVALO_SITE_ELEVATION_M,
  IVALO_SITE_QUERY,
  KITTILA_RAYS,
  KITTILA_SITE_ELEVATION_M,
  KITTILA_SITE_QUERY,
  TROLL_A_ED50_QUERY,
  openTopoQueryDegrees,
} from "../lib/nordic-reference/elevation-samples";
import { getReferenceScenarios } from "../lib/nordic-reference/scenarios";
import { buildTerrainProfile } from "../lib/nordic-reference/terrain-profile";
import {
  destinationPoint,
  geoElevationDeg,
  geometricClearanceM,
  haversineM,
} from "../lib/terrain-geometry";

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(message);
}

const origin = { lat: 68, lng: 25 };
const moved = destinationPoint(origin, 0, 1000);
const back = haversineM(origin, moved);
assert(Math.abs(back - 1000) < 1, `destination/haversine drift ${back}`);

const flat = geometricClearanceM({
  siteElevationM: 200,
  terrainElevationM: 200,
  distanceM: 0,
  antennaHeightM: 5,
  elevationAngleDeg: 10,
});
assert(Math.abs(flat - 5) < 1e-6, `zero-distance clearance ${flat}`);

const blocked = geometricClearanceM({
  siteElevationM: 100,
  terrainElevationM: 150,
  distanceM: 0,
  antennaHeightM: 5,
  elevationAngleDeg: 10,
});
assert(blocked < 0, "terrain above the antenna should be negative clearance");

const equator = geoElevationDeg(0, 0);
assert(equator != null && equator > 89, `equator GEO elevation ${equator}`);
const laplandGeo = geoElevationDeg(67.91388889, 0);
const northSeaGeo = geoElevationDeg(60.64563888888889, 0);
assert(
  laplandGeo != null && northSeaGeo != null && laplandGeo < northSeaGeo,
  "GEO elevation should fall with latitude"
);
assert(
  geoElevationDeg(80, 40) == null || (geoElevationDeg(80, 40) as number) < 5,
  "high latitude and large longitude offset should be low or below horizon"
);

assert(
  (67.91388889).toFixed(6) === KITTILA_SITE_QUERY.lat &&
    (25.4).toFixed(6) === KITTILA_SITE_QUERY.lng,
  "Kittilä site query string drifted"
);
assert(
  (68.6554355).toFixed(6) === IVALO_SITE_QUERY.lat &&
    (27.5830545).toFixed(6) === IVALO_SITE_QUERY.lng,
  "Ivalo site query string drifted"
);
const trollLat = 60 + 38 / 60 + 44.3 / 3600;
const trollLng = 3 + 43 / 60 + 35.38 / 3600;
assert(
  trollLat.toFixed(6) === TROLL_A_ED50_QUERY.lat && trollLng.toFixed(6) === TROLL_A_ED50_QUERY.lng,
  "Troll A ED50 query string drifted"
);
for (const [origin, rays] of [
  [{ lat: 67.91388889, lng: 25.4 }, KITTILA_RAYS],
  [{ lat: 68.6554355, lng: 27.5830545 }, IVALO_RAYS],
] as const) {
  for (const ray of rays) {
    const query = openTopoQueryDegrees(origin.lat, origin.lng, ray[0], ray[1]);
    assert(query.lat === ray[3] && query.lng === ray[4], `query mismatch ${ray[0]} ${ray[1]}`);
  }
}

const kittila = buildTerrainProfile(KITTILA_SITE_ELEVATION_M, KITTILA_RAYS);
const ivalo = buildTerrainProfile(IVALO_SITE_ELEVATION_M, IVALO_RAYS);
assert(kittila.sampleCount === 40 && ivalo.sampleCount === 40, "expected 40 rays each");
assert(Math.round(kittila.siteElevationM) === 217, `kittila elevation ${kittila.siteElevationM}`);
assert(Math.round(ivalo.siteElevationM) === 121, `ivalo elevation ${ivalo.siteElevationM}`);
for (const profile of [kittila, ivalo]) {
  const mask = profile.masks.find((m) => m.elevationAngleDeg === 5);
  if (!mask) throw new Error("missing 5° mask");
  if (mask.samplesAboveRay !== 0)
    throw new Error("5° mask should not be crossed by stored samples");
  if (mask.worstClearanceM == null || mask.worstClearanceM <= 0) {
    throw new Error("worst 5° clearance should stay positive");
  }
}

const scenarios = getReferenceScenarios();
assert(scenarios.length === 3, "three reference scenarios");
const bySlug = Object.fromEntries(scenarios.map((s) => [s.slug, s]));
assert(bySlug["lapland-mining"].conditionsPoints === 12, "kittila conditions");
assert(bySlug["nordic-grid-substation"].conditionsPoints === 12, "ivalo conditions");
assert(bySlug["north-sea-offshore"].conditionsPoints === 16, "troll conditions");
assert(bySlug["north-sea-offshore"].profile == null, "offshore has no terrain profile");
assert(
  bySlug["north-sea-offshore"].facts.some((f) => f.kind === "unknown"),
  "offshore must expose unavailable elevation"
);

for (const scenario of scenarios) {
  const blob = JSON.stringify(scenario.facts);
  assert(!/"score":\s*\d+/.test(blob), `${scenario.slug} must not embed a signature score field`);
  assert(
    scenario.facts.some(
      (f) => f.kind === "modelled" && f.value.en.startsWith(`${scenario.conditionsPoints}/`)
    ),
    `${scenario.slug} conditions fact`
  );
}

const withoutElevation = scoreDeterministic({
  lat: 67.91388889,
  lng: 25.4,
  sector: "mining",
  autonomy: "remote-operated",
  criticality: "high",
  providers: ["starlink", "iridium"],
});
const withElevation = scoreDeterministic({
  lat: 67.91388889,
  lng: 25.4,
  sector: "mining",
  autonomy: "remote-operated",
  criticality: "high",
  providers: ["starlink", "iridium"],
  elevation_m: KITTILA_SITE_ELEVATION_M,
});
assert(
  withoutElevation.resilience_signature.score === withElevation.resilience_signature.score,
  "mining elevation must not change Model v0.4"
);
assert(HERO_DEMO_SCORE === 83, `homepage reference score drifted to ${HERO_DEMO_SCORE}`);

console.log("Terrain and reference-scenario checks passed.");
console.log(
  `GEO elevation on meridian: Kittilä ${laplandGeo?.toFixed(1)}°, Troll A ${northSeaGeo?.toFixed(1)}°. Kittilä max relief ${Math.round(kittila.maxAboveSiteM)} m.`
);
