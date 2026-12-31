/**
 * Advisor / environment research envelope.
 * Form, /api/advise, and /api/environment share this box.
 * Svalbard is inside. Greenland is mostly west of −30° and stays outside,
 * except a thin east-coast slice.
 */
export const NORDIC_LAT_MIN = 55;
export const NORDIC_LAT_MAX = 85;
export const NORDIC_LNG_MIN = -30;
export const NORDIC_LNG_MAX = 40;

export const NORDIC_BOUNDS_ERROR =
  "Coordinates must be within Nordic/Arctic bounds (lat 55–85°, lng −30–40°).";

export function parseEnvelopeCoord(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function coordsInNordicEnvelope(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= NORDIC_LAT_MIN &&
    lat <= NORDIC_LAT_MAX &&
    lng >= NORDIC_LNG_MIN &&
    lng <= NORDIC_LNG_MAX
  );
}
