import { normalizePriorities } from "@/lib/advisor-priorities";
import { scoreDeterministic, type ScoreInput } from "@/lib/deterministic-score";
import { applyHardRules, versionSignature } from "@/lib/signature-meta";
import type { AdvisoryResult } from "@/lib/resilience-colors";

export type ResilienceOutput = AdvisoryResult;

type AdviseBody = {
  site_coordinates?: { lat?: number; lng?: number };
  vertical?: string;
  sector?: string;
  current_setup?: string;
  providers?: string[];
  autonomy_level?: string;
  operation_criticality?: string;
  elevation_m?: number;
  priorities?: string[];
  email?: string;
  /** Opt-in flag retained for API parity; archival package does not call an LLM. */
  ai_interpretation?: boolean;
};

function toScoreInput(body: AdviseBody): ScoreInput {
  return {
    lat: body.site_coordinates?.lat,
    lng: body.site_coordinates?.lng,
    sector: body.vertical ?? body.sector ?? "other",
    autonomy: body.autonomy_level ?? "mixed",
    criticality: body.operation_criticality ?? "standard",
    providers: body.providers,
    current_setup: body.current_setup,
    elevation_m: body.elevation_m,
    priorities: normalizePriorities(body.priorities),
  };
}

/**
 * Archival review-package copy — deterministic scoring only.
 * Live Groq prose lives in the production app (`lib/scoring.ts`), not here.
 */
export async function scoreSite(body: object): Promise<ResilienceOutput> {
  return scoreSiteSync(body);
}

/** Sync path for tests / seeding without awaiting prose */
export function scoreSiteSync(body: object): ResilienceOutput {
  const input = body as AdviseBody;
  const det = scoreDeterministic(toScoreInput(input));
  const structured: AdvisoryResult = {
    resilience_signature: det.resilience_signature,
    risk_factors: det.risk_factors,
    redundancy_gaps: det.redundancy_gaps,
    connectivity_options: det.connectivity_options,
    recommendation: det.recommendation,
    caveats: det.caveats,
    caps_applied: det.caps_applied,
    score_composition: det.score_composition,
    intelligence: det.intelligence,
    evidence: det.evidence,
  };
  return versionSignature(
    applyHardRules(structured, {
      autonomy_level: input.autonomy_level,
      operation_criticality: input.operation_criticality,
      current_setup: input.current_setup,
      providers: input.providers,
    }),
    body
  ) as ResilienceOutput;
}
