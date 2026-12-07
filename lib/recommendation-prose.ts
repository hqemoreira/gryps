/**
 * Guards for optional Advisor AI prose.
 * Rejects invented SLA / availability % / live-performance claims.
 * Does not alter deterministic scores.
 */

/** Returns true when prose is long enough and free of banned claim patterns. */
export function isAcceptableRecommendationProse(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length <= 20) return false;

  // Precise invented metrics / contractual guarantees
  if (/\b\d+(\.\d+)?\s*%/.test(trimmed)) return false;
  if (/\bSLA\b/i.test(trimmed)) return false;
  if (/\buptime\b/i.test(trimmed)) return false;
  if (/\bavailability\b/i.test(trimmed) && /\d/.test(trimmed)) return false;
  if (/\blatency\b/i.test(trimmed) && /\d/.test(trimmed)) return false;
  if (/\boutage\b/i.test(trimmed) && /\d/.test(trimmed)) return false;
  if (/\bguaranteed?\b/i.test(trimmed)) return false;
  if (/\bmeasured\b/i.test(trimmed) && /\b(network|link|latency|uptime)\b/i.test(trimmed)) {
    return false;
  }

  return true;
}
