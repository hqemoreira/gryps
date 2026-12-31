/** Kittila EU-DEM series only. Attribution: THIRD-PARTY-NOTICES.md.
 * Ivalo rays and the offshore query are not in this package.
 * Elevations are metres to 0.1 m from the 2026-11-26 response. Not Model v0.4 input.
 * shortcut: sphere R = 6371 km. Not ETRS-TM35FIN.
 */
export type ElevationRay = readonly [
  bearingDeg: number,
  distanceM: number,
  elevationM: number,
  queryLat: string,
  queryLng: string,
];

export const ELEVATION_SAMPLED = "2026-11-26" as const;
export const QUERY_DECIMAL_PLACES = 6;

export const KITTILA_SITE_ELEVATION_M = 216.8;
/** WGS84 degrees actually sent for the Kittilä site cell. */
export const KITTILA_SITE_QUERY = { lat: "67.913889", lng: "25.400000" } as const;
export const KITTILA_RAYS: readonly ElevationRay[] = [
  [0, 500, 235.3, "67.918385", "25.400000"],
  [0, 1000, 226.3, "67.922882", "25.400000"],
  [0, 2000, 219.8, "67.931875", "25.400000"],
  [0, 5000, 217.8, "67.958855", "25.400000"],
  [0, 10000, 255.1, "68.003821", "25.400000"],
  [45, 500, 234.4, "67.917068", "25.408457"],
  [45, 1000, 257.8, "67.920247", "25.416917"],
  [45, 2000, 262.1, "67.926604", "25.433844"],
  [45, 5000, 240.2, "67.945663", "25.484679"],
  [45, 10000, 248.9, "67.977393", "25.569590"],
  [90, 500, 216.8, "67.913888", "25.411959"],
  [90, 1000, 211.3, "67.913887", "25.423918"],
  [90, 2000, 209.7, "67.913882", "25.447836"],
  [90, 5000, 221.6, "67.913845", "25.519591"],
  [90, 10000, 261.9, "67.913715", "25.639180"],
  [135, 500, 212.8, "67.910709", "25.408455"],
  [135, 1000, 208.0, "67.907529", "25.416908"],
  [135, 2000, 205.4, "67.901167", "25.433807"],
  [135, 5000, 205.8, "67.882071", "25.484448"],
  [135, 10000, 211.8, "67.850211", "25.568665"],
  [180, 500, 208.9, "67.909392", "25.400000"],
  [180, 1000, 209.8, "67.904896", "25.400000"],
  [180, 2000, 204.6, "67.895902", "25.400000"],
  [180, 5000, 198.0, "67.868923", "25.400000"],
  [180, 10000, 208.1, "67.823957", "25.400000"],
  [225, 500, 209.8, "67.910709", "25.391545"],
  [225, 1000, 208.8, "67.907529", "25.383092"],
  [225, 2000, 205.9, "67.901167", "25.366193"],
  [225, 5000, 206.8, "67.882071", "25.315552"],
  [225, 10000, 207.9, "67.850211", "25.231335"],
  [270, 500, 209.8, "67.913888", "25.388041"],
  [270, 1000, 209.8, "67.913887", "25.376082"],
  [270, 2000, 207.8, "67.913882", "25.352164"],
  [270, 5000, 208.6, "67.913845", "25.280409"],
  [270, 10000, 199.9, "67.913715", "25.160820"],
  [315, 500, 211.5, "67.917068", "25.391543"],
  [315, 1000, 213.0, "67.920247", "25.383083"],
  [315, 2000, 211.2, "67.926604", "25.366156"],
  [315, 5000, 219.7, "67.945663", "25.315321"],
  [315, 10000, 209.5, "67.977393", "25.230410"],
];

/** Destination used for the archived OpenTopoData locations. Bearing is degrees clockwise from north. */
export function openTopoQueryDegrees(
  originLat: number,
  originLng: number,
  bearingDeg: number,
  distanceM: number
): { lat: string; lng: string } {
  const delta = distanceM / 6_371_000;
  const theta = (bearingDeg * Math.PI) / 180;
  const phi1 = (originLat * Math.PI) / 180;
  const lambda1 = (originLng * Math.PI) / 180;
  const phi2 = Math.asin(
    Math.sin(phi1) * Math.cos(delta) + Math.cos(phi1) * Math.sin(delta) * Math.cos(theta)
  );
  const lambda2 =
    lambda1 +
    Math.atan2(
      Math.sin(theta) * Math.sin(delta) * Math.cos(phi1),
      Math.cos(delta) - Math.sin(phi1) * Math.sin(phi2)
    );
  const lat = (phi2 * 180) / Math.PI;
  const lng = (((lambda2 * 180) / Math.PI + 540) % 360) - 180;
  return { lat: lat.toFixed(QUERY_DECIMAL_PLACES), lng: lng.toFixed(QUERY_DECIMAL_PLACES) };
}
