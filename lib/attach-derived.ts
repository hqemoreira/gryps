/**
 * Fill evidence + site posture on stored results that predate those fields.
 * Never rewrites Model v0.4 score, grade, risks, or ranks.
 */

import { normalizePriorities } from "@/lib/advisor-priorities";
import { normalizeSector, parseProviders } from "@/lib/deterministic-score";
import { buildEvidencePackage } from "@/lib/evidence-model";
import type { AdvisoryResult, AssessmentInputs } from "@/lib/resilience-colors";
import { buildSitePosture, readContinuityFacts, type SitePosture } from "@/lib/site-posture";

/** Documented posture from saved inputs. Does not change Model v0.4 scores. */
export function postureFromInputs(input: AssessmentInputs): SitePosture {
  const lat = input.lat ?? 68.2;
  const providers = parseProviders({
    sector: input.sector,
    autonomy: input.autonomy_level,
    criticality: input.operation_criticality,
    providers: input.providers,
    current_setup: input.current_setup,
    lat,
  });
  return buildSitePosture({
    lat,
    lng: input.lng,
    providers,
    facts: readContinuityFacts(input),
  });
}

export function attachDerivedAssessment(
  result: AdvisoryResult,
  input: AssessmentInputs
): AdvisoryResult {
  const lat = input.lat ?? 68.2;
  const sector = normalizeSector(input.sector);
  const providers = parseProviders({
    sector: input.sector,
    autonomy: input.autonomy_level,
    criticality: input.operation_criticality,
    providers: input.providers,
    current_setup: input.current_setup,
    lat,
  });
  const priorities = normalizePriorities(input.priorities);
  const evidence =
    result.evidence ??
    buildEvidencePackage({
      lat,
      sector,
      providers,
      priorities,
      recommendedProvider:
        result.intelligence?.recommendation.provider ?? result.connectivity_options[0]?.provider,
      score: result.resilience_signature.score,
      grade: result.resilience_signature.grade,
    });
  const posture =
    result.posture ??
    buildSitePosture({
      lat,
      lng: input.lng,
      providers,
      facts: readContinuityFacts(input),
    });
  return { ...result, evidence, posture };
}

function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/** Map a stored Advisor body or AssessmentInputs-like object. */
export function assessmentInputsFromStored(
  raw: Record<string, unknown> | AssessmentInputs
): AssessmentInputs {
  const rec = raw as Record<string, unknown>;
  const coords = rec.site_coordinates as { lat?: unknown; lng?: unknown } | undefined;
  const providers = Array.isArray(rec.providers)
    ? rec.providers.filter((p): p is string => typeof p === "string")
    : undefined;
  const priorities = normalizePriorities(rec.priorities);

  return {
    lat: num(rec.lat) ?? num(coords?.lat),
    lng: num(rec.lng) ?? num(coords?.lng),
    sector: String(rec.sector ?? rec.vertical ?? "other"),
    autonomy_level: String(rec.autonomy_level ?? rec.autonomy ?? "manual"),
    operation_criticality: String(rec.operation_criticality ?? rec.criticality ?? "standard"),
    current_setup: typeof rec.current_setup === "string" ? rec.current_setup : undefined,
    providers,
    priorities: priorities.length ? priorities : undefined,
    ...readContinuityFacts(rec),
  };
}

export function advisorRerunHref(input: AssessmentInputs): string {
  const p = new URLSearchParams();
  if (input.lat != null) p.set("lat", String(input.lat));
  if (input.lng != null) p.set("lng", String(input.lng));
  if (input.sector) p.set("sector", input.sector);
  if (input.autonomy_level) p.set("autonomy", input.autonomy_level);
  if (input.operation_criticality) p.set("criticality", input.operation_criticality);
  const ids = (input.providers ?? []).filter((id) => id && id !== "none");
  if (ids.length) p.set("providers", ids.join(","));
  else if (input.current_setup) p.set("setup", input.current_setup);
  if (input.priorities?.length) p.set("priorities", input.priorities.join(","));
  if (input.duty_must_continue) p.set("duty", input.duty_must_continue);
  if (input.degraded_state) p.set("degraded", input.degraded_state);
  if (input.shared_power && input.shared_power !== "unknown")
    p.set("shared_power", input.shared_power);
  if (input.shared_backhaul && input.shared_backhaul !== "unknown") {
    p.set("shared_backhaul", input.shared_backhaul);
  }
  if (input.shared_terminal && input.shared_terminal !== "unknown") {
    p.set("shared_terminal", input.shared_terminal);
  }
  if (input.backup_tested && input.backup_tested !== "unknown")
    p.set("backup_tested", input.backup_tested);
  p.set("rerun", "1");
  return `/?${p.toString()}#advisor`;
}
