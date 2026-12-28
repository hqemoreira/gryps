import { geometricClearanceM } from "@/lib/terrain-geometry";
import type { ElevationRay } from "@/lib/nordic-reference/elevation-samples";

/** Illustrative terminal height. Not a surveyed antenna. */
export const ASSUMED_ANTENNA_HEIGHT_M = 5;

/** Geometric masks used only to test the stored samples. Not visibility claims. */
export const MASK_ANGLES_DEG = [5, 10, 25] as const;

export type MaskResult = {
  elevationAngleDeg: number;
  antennaHeightM: number;
  samplesTested: number;
  /** Samples whose clearance is negative: the terrain cell is above the ray. */
  samplesAboveRay: number;
  worstClearanceM: number | null;
  worstBearingDeg: number | null;
  worstDistanceM: number | null;
};

export type TerrainProfile = {
  siteElevationM: number;
  sampleCount: number;
  minElevationM: number;
  maxElevationM: number;
  maxAboveSiteM: number;
  maxAboveBearingDeg: number;
  maxAboveDistanceM: number;
  masks: MaskResult[];
};

export function buildTerrainProfile(
  siteElevationM: number,
  rays: readonly ElevationRay[]
): TerrainProfile {
  if (rays.length === 0) {
    throw new Error("terrain profile requires samples");
  }
  let min = rays[0];
  let max = rays[0];
  for (const ray of rays) {
    if (ray[2] < min[2]) min = ray;
    if (ray[2] > max[2]) max = ray;
  }

  const masks: MaskResult[] = MASK_ANGLES_DEG.map((elevationAngleDeg) => {
    let worstClearanceM: number | null = null;
    let worstBearingDeg: number | null = null;
    let worstDistanceM: number | null = null;
    let samplesAboveRay = 0;
    for (const [bearingDeg, distanceM, elevationM] of rays) {
      const clearance = geometricClearanceM({
        siteElevationM,
        terrainElevationM: elevationM,
        distanceM,
        antennaHeightM: ASSUMED_ANTENNA_HEIGHT_M,
        elevationAngleDeg,
      });
      if (worstClearanceM == null || clearance < worstClearanceM) {
        worstClearanceM = clearance;
        worstBearingDeg = bearingDeg;
        worstDistanceM = distanceM;
      }
      if (clearance < 0) samplesAboveRay += 1;
    }
    return {
      elevationAngleDeg,
      antennaHeightM: ASSUMED_ANTENNA_HEIGHT_M,
      samplesTested: rays.length,
      samplesAboveRay,
      worstClearanceM,
      worstBearingDeg,
      worstDistanceM,
    };
  });

  return {
    siteElevationM,
    sampleCount: rays.length,
    minElevationM: min[2],
    maxElevationM: max[2],
    maxAboveSiteM: max[2] - siteElevationM,
    maxAboveBearingDeg: max[0],
    maxAboveDistanceM: max[1],
    masks,
  };
}
