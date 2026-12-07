import { normalizePriorities } from "@/lib/advisor-priorities";
import { scoreDeterministic, type ScoreInput } from "@/lib/deterministic-score";
import { chatText, getGroqApiKey } from "@/lib/llm";
import { isAcceptableRecommendationProse } from "@/lib/recommendation-prose";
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
  /** Opt-in: polish recommendation paragraph with Groq. Default off. */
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

const PROSE_SYSTEM =
  "You write a 2–3 sentence connectivity resilience recommendation for Nordic/Arctic ops. Do not invent a score, grade, availability %, SLA, or live performance claim. Do not invent precise latency/outage percentages. Stay consistent with the JSON facts provided. Frame language as model commentary, not measured network performance. Plain technical register. No marketing adjectives, no rhetorical questions, no exclamation marks. Banned words: unlock, seamless, empower, leverage, elevate, supercharge, cutting-edge, revolutionary, game-changing, delve, dive into, journey, robust, world-class. State facts from the JSON only. Plain prose only.";

/** Optional prose enrichment — never overrides numeric score / structured fields. */
async function enrichRecommendation(base: AdvisoryResult, body: AdviseBody): Promise<string> {
  if (!getGroqApiKey()) return base.recommendation;
  try {
    const { content } = await chatText({
      temperature: 0.3,
      maxTokens: 400,
      timeoutMs: 20_000,
      messages: [
        { role: "system", content: PROSE_SYSTEM },
        {
          role: "user",
          content: JSON.stringify({
            site: body.site_coordinates,
            sector: body.vertical ?? body.sector,
            autonomy: body.autonomy_level,
            criticality: body.operation_criticality,
            priorities: normalizePriorities(body.priorities),
            signature: base.resilience_signature,
            recommendation_package: base.intelligence?.recommendation,
            top_risks: base.risk_factors.slice(0, 2),
            top_options: base.connectivity_options.slice(0, 2),
          }),
        },
      ],
    });
    if (isAcceptableRecommendationProse(content)) return content.trim();
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? String(err.code) : "error";
    console.error("[scoring] prose enrichment skipped:", code);
  }
  return base.recommendation;
}

/**
 * Single source of truth for resilience scoring — deterministic Model v0.4.
 * Used by /api/advise and site seeding.
 * Optional Groq prose runs only when ai_interpretation is explicitly true.
 */
export async function scoreSite(body: object): Promise<ResilienceOutput> {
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
    recommendation_ai: false,
  };

  const useAi = input.ai_interpretation === true;
  const withProse: AdvisoryResult = useAi
    ? {
        ...structured,
        recommendation: await enrichRecommendation(structured, input),
        recommendation_ai: true,
      }
    : structured;

  return versionSignature(
    applyHardRules(withProse, {
      autonomy_level: input.autonomy_level,
      operation_criticality: input.operation_criticality,
      current_setup: input.current_setup,
      providers: input.providers,
    }),
    body
  ) as ResilienceOutput;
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
