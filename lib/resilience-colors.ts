// Plain utility functions/types, deliberately NOT "use client" — Server Components
// (e.g. /signatures/[slug]/page.tsx) call gradeColor() directly, which is invalid
// if this module is bundled as a client boundary. Keep this file free of any
// "use client" directive, hooks, or browser APIs.

export type ConnectivityOption = {
  provider: string;
  type: string;
  confidence: number;
  note: string;
  elevation?: string;
  coverage?: string;
  failover_latency?: string;
};

export type ScoreComponent = {
  id: "redundancy" | "latitude" | "operational_profile" | "provider_confidence";
  label: string;
  points: number;
  max: number;
};

export type ScoreLayer = {
  id: "conditions" | "mitigation";
  label: string;
  points: number;
  max: number;
  band: string;
  fixed: boolean;
};

export type ScoreLever = {
  label: string;
  delta: number;
  provider?: string;
};

export type ConfidenceRange = {
  low: number;
  high: number;
  provenance: "catalog" | "operator-reported";
};

export type ScoreComposition = {
  components: ScoreComponent[];
  layers?: ScoreLayer[];
  raw_sum: number;
  final_score: number;
  caps_applied: string[];
  confidence_range?: ConfidenceRange;
  levers?: ScoreLever[];
};

import type { AdvisorIntelligence } from "@/lib/advisor-intelligence";
import type { AdvisorPriorityId } from "@/lib/advisor-priorities";
import type { EvidencePackage } from "@/lib/evidence-model";
import type { OperatorTriState, SitePosture } from "@/lib/site-posture";

export type { AdvisorIntelligence };
export type { AdvisorPriorityId };
export type { EvidencePackage };
export type { SitePosture };

export type AdvisoryResult = {
  resilience_signature: { score: number; grade: string; summary: string };
  risk_factors: { label: string; severity: string; detail: string }[];
  redundancy_gaps: { label: string; detail: string }[];
  connectivity_options: ConnectivityOption[];
  recommendation: string;
  caveats: string[];
  issuedAt?: string;
  modelVersion?: string;
  inputHash?: string;
  caps_applied?: string[];
  score_composition?: ScoreComposition;
  /** Sprint 4 — structured recommendation, score explainers, comparison */
  intelligence?: AdvisorIntelligence;
  /** Sprint 5 — research → data → scoring → recommendation evidence */
  evidence?: EvidencePackage;
  /** True when recommendation prose was AI-enriched (opt-in). */
  recommendation_ai?: boolean;
  /** Documented paths, independence cells, continuity duty. Does not change the score. */
  posture?: SitePosture;
};

export type AssessmentInputs = {
  lat?: number;
  lng?: number;
  sector: string;
  autonomy_level: string;
  operation_criticality: string;
  current_setup?: string;
  priorities?: AdvisorPriorityId[];
  providers?: string[];
  duty_must_continue?: string;
  degraded_state?: string;
  shared_power?: OperatorTriState;
  shared_backhaul?: OperatorTriState;
  shared_terminal?: OperatorTriState;
  backup_tested?: OperatorTriState;
};

// Vivid, theme-independent — for BACKGROUND fills (buttons, decorative dots) where
// dark (#070B12) text sits permanently on top. Do not use for text drawn directly
// on var(--surface)/var(--bg) — use gradeTextColor() below for that.
export function gradeColor(grade: string) {
  return (
    { A: "#2ED47A", B: "#4FA8FF", C: "#D97706", D: "#D97706", F: "#EF4444" }[grade] ?? "#64748B"
  );
}

// Theme-aware — for grade/severity TEXT rendered directly on a surface. Resolves
// to a CSS var so it automatically gets the light-mode-safe darker shade.
export function gradeTextColor(grade: string) {
  return (
    {
      A: "var(--accent-green)",
      B: "var(--accent-blue)",
      C: "var(--accent-amber)",
      D: "var(--accent-amber)",
      F: "var(--accent-red)",
    }[grade] ?? "var(--text-muted)"
  );
}
