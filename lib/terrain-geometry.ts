/**
 * Spherical geometry and a geometric terrain mask for Nordic reference scenarios.
 * shortcut: sphere R = 6371 km and k = 1 (no refraction). Not a survey on ETRS-TM35FIN.
 */

export const MEAN_EARTH_RADIUS_M = 6_371_000;
/** Geostationary orbit radius from the Earth centre (spherical convention). */
export const GEO_ORBIT_RADIUS_M = 42_164_000;

export type LatLng = { lat: number; lng: number };

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineM(a: LatLng, b: LatLng): number {
  const φ1 = toRad(a.lat);
  const φ2 = toRad(b.lat);
  const dφ = toRad(b.lat - a.lat);
  const dλ = toRad(b.lng - a.lng);
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2;
  return 2 * MEAN_EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Destination on a sphere. Bearing is degrees clockwise from north. */
export function destinationPoint(origin: LatLng, bearingDeg: number, distanceM: number): LatLng {
  const δ = distanceM / MEAN_EARTH_RADIUS_M;
  const θ = toRad(bearingDeg);
  const φ1 = toRad(origin.lat);
  const λ1 = toRad(origin.lng);
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ));
  const λ2 =
    λ1 +
    Math.atan2(Math.sin(θ) * Math.sin(δ) * Math.cos(φ1), Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2));
  const lng = (((((λ2 * 180) / Math.PI + 540) % 360) + 360) % 360) - 180;
  return { lat: (φ2 * 180) / Math.PI, lng };
}

/**
 * Elevation of a geostationary satellite above the local horizon, degrees.
 * Spherical Earth, no refraction. deltaLngDeg = satellite longitude − site longitude.
 * Returns null when the satellite is at or below the horizon.
 */
export function geoElevationDeg(latDeg: number, deltaLngDeg: number): number | null {
  const cosγ = Math.min(1, Math.max(-1, Math.cos(toRad(latDeg)) * Math.cos(toRad(deltaLngDeg))));
  const γ = Math.acos(cosγ);
  const ratio = MEAN_EARTH_RADIUS_M / GEO_ORBIT_RADIUS_M;
  const el = Math.atan2(Math.cos(γ) - ratio, Math.sin(γ));
  const deg = (el * 180) / Math.PI;
  if (deg <= 0) return null;
  return deg;
}

/**
 * Metres of clearance between a terrain sample and a straight ray.
 * Positive means the sample is below the ray.
 * Heights are orthometric metres. Earth bulge uses k = 1 (no radio refraction).
 */
export function geometricClearanceM(opts: {
  siteElevationM: number;
  terrainElevationM: number;
  distanceM: number;
  antennaHeightM: number;
  elevationAngleDeg: number;
}): number {
  const d = opts.distanceM;
  const bulge = (d * d) / (2 * MEAN_EARTH_RADIUS_M);
  const ray =
    opts.siteElevationM + opts.antennaHeightM + d * Math.tan(toRad(opts.elevationAngleDeg));
  return ray - (opts.terrainElevationM + bulge);
}
