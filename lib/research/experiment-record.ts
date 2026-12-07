/**
 * Phase 7 experiment record schema (types + runtime validation).
 *
 * Aligns with L1–L5 vocabulary in docs/methodology/phase-5-field-validation-protocol.md
 * and EvidenceMaturityLevel in lib/research/evidence-intake.ts — single maturity system.
 *
 * Boundaries:
 * - No fabricated observations or results
 * - No scoring / Neon / pack / REVIEW imports
 * - Documented / inferred / unknown / synthetic claims are never L5
 * - Path / provider independence defaults to unknown — never assumed from catalog ids
 */

import type { EvidenceMaturityLevel } from "./evidence-intake";

export const EXPERIMENT_RECORD_SCHEMA = "gryps-experiment-record-v0" as const;

/** Re-export maturity levels for experiment claim rows (authoritative union from intake). */
export type ExperimentEvidenceLevel = EvidenceMaturityLevel;

export const EXPERIMENT_EVIDENCE_LEVELS: readonly ExperimentEvidenceLevel[] = [
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
  "none",
] as const;

export type ExperimentLifecycleStatus =
  | "draft"
  | "ready_for_approval"
  | "approved"
  | "in_progress"
  | "completed"
  | "abandoned"
  | "superseded";

export const EXPERIMENT_LIFECYCLE_STATUSES: readonly ExperimentLifecycleStatus[] = [
  "draft",
  "ready_for_approval",
  "approved",
  "in_progress",
  "completed",
  "abandoned",
  "superseded",
] as const;

export type ApprovalStatus =
  | "not_requested"
  | "pending"
  | "approved"
  | "rejected"
  | "withdrawn";

export type IndependenceAssessment =
  | "unknown"
  | "not_assessed"
  | "documented_only"
  | "measured_partial"
  | "measured_within_scope"
  | "contradicted";

export const INDEPENDENCE_ASSESSMENTS: readonly IndependenceAssessment[] = [
  "unknown",
  "not_assessed",
  "documented_only",
  "measured_partial",
  "measured_within_scope",
  "contradicted",
] as const;

/** How a datum was obtained — orthogonal to maturity level. */
export type ObservationKind =
  | "measurement"
  | "documented_claim"
  | "inferred"
  | "unknown"
  | "synthetic_fixture";

export const OBSERVATION_KINDS: readonly ObservationKind[] = [
  "measurement",
  "documented_claim",
  "inferred",
  "unknown",
  "synthetic_fixture",
] as const;

/** Observation kinds that must never be labelled L5 (operationally measured). */
export const NON_MEASUREMENT_KINDS: readonly ObservationKind[] = [
  "documented_claim",
  "inferred",
  "unknown",
  "synthetic_fixture",
] as const;

export type ExperimentClaim = {
  claimId: string;
  statement: string;
  /** L1–L5 or none — never invent a level. */
  evidenceLevel: ExperimentEvidenceLevel;
  observationKind: ObservationKind;
  independence: IndependenceAssessment;
  unknowns: string[];
  limitations: string[];
};

export type GeographicReference = {
  label: string;
  latitude: number | null;
  longitude: number | null;
  regionNote: string;
  coordinateStatus: "exact" | "approximate" | "unknown" | "withheld";
};

export type IndustrialContext = {
  sector: string;
  operationCriticality: string | null;
  autonomyLevel: string | null;
  notes: string;
};

export type InfrastructureConfiguration = {
  providerCatalogIds: string[];
  currentSetup: string | null;
  /** Always start unknown unless a scoped claim row says otherwise. */
  pathIndependence: IndependenceAssessment;
  notes: string;
};

export type ObservationPeriod = {
  startIso: string | null;
  endIso: string | null;
  timezone: string | null;
  notes: string;
};

export type ProvenanceRef = {
  sourceId: string;
  title: string;
  uri: string | null;
  retrievedAt: string | null;
  access: "public" | "restricted" | "confidential" | "synthetic";
};

export type CollectionMethod = {
  methodId: string;
  description: string;
  instrumentation: string | null;
  methodClass: string;
};

export type EnvironmentalConditions = {
  summary: string;
  temperatureNote: string | null;
  weatherNote: string | null;
  operationalStateNote: string | null;
  unknowns: string[];
};

export type ValidationCriteria = {
  criterionId: string;
  description: string;
  acceptanceRule: string;
  result: "pass" | "fail" | "not_run" | "blocked" | "unknown";
  notes: string;
};

export type ExperimentResults = {
  summary: string;
  claimOutcomes: string[];
  limitations: string[];
  /** Always required when results exist; use [] only when none identified. */
  openQuestions: string[];
};

export type ReviewerApproval = {
  approvalStatus: ApprovalStatus;
  reviewerLabel: string | null;
  approvedAt: string | null;
  scopeNote: string;
};

export type ReproducibilityMetadata = {
  schemaVersion: typeof EXPERIMENT_RECORD_SCHEMA;
  recordedAt: string;
  gitCommit: string | null;
  modelVersionNote: string;
  reproducibilityNotes: string;
};

export type ExperimentRecord = {
  schemaVersion: typeof EXPERIMENT_RECORD_SCHEMA;
  experimentId: string;
  experimentVersion: string;
  lifecycleStatus: ExperimentLifecycleStatus;
  researchQuestion: string;
  hypothesis: string | null;
  geography: GeographicReference;
  industrial: IndustrialContext;
  infrastructure: InfrastructureConfiguration;
  observationPeriod: ObservationPeriod;
  claims: ExperimentClaim[];
  provenance: ProvenanceRef[];
  collectionMethods: CollectionMethod[];
  environment: EnvironmentalConditions;
  validationCriteria: ValidationCriteria[];
  results: ExperimentResults | null;
  reviewer: ReviewerApproval;
  reproducibility: ReproducibilityMetadata;
  missingInformation: string[];
};

export type ExperimentValidationIssue = {
  path: string;
  message: string;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasMeasurementClaim(claims: ExperimentClaim[]): boolean {
  return claims.some((c) => c.observationKind === "measurement");
}

/**
 * Structural + integrity validation. Does not invent observations or close UNKNOWNs.
 * Accepts unknown input so runtime checks are not bypassed by TypeScript erasure.
 */
export function validateExperimentRecord(
  input: unknown,
): ExperimentValidationIssue[] {
  const issues: ExperimentValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return [{ path: "", message: "Record must be a non-null object" }];
  }

  const record = input as Partial<ExperimentRecord> & Record<string, unknown>;

  if (record.schemaVersion !== EXPERIMENT_RECORD_SCHEMA) {
    issues.push({
      path: "schemaVersion",
      message: `Expected ${EXPERIMENT_RECORD_SCHEMA}`,
    });
  }
  if (typeof record.experimentId !== "string" || !record.experimentId.trim()) {
    issues.push({ path: "experimentId", message: "Required non-empty string" });
  }
  if (
    typeof record.experimentVersion !== "string" ||
    !record.experimentVersion.trim()
  ) {
    issues.push({
      path: "experimentVersion",
      message: "Required non-empty string",
    });
  }
  if (
    typeof record.researchQuestion !== "string" ||
    !record.researchQuestion.trim()
  ) {
    issues.push({
      path: "researchQuestion",
      message: "Required non-empty string",
    });
  }
  if (
    typeof record.lifecycleStatus !== "string" ||
    !EXPERIMENT_LIFECYCLE_STATUSES.includes(
      record.lifecycleStatus as ExperimentLifecycleStatus,
    )
  ) {
    issues.push({
      path: "lifecycleStatus",
      message: "Unsupported or missing lifecycle status",
    });
  }

  if (!isPlainObject(record.infrastructure)) {
    issues.push({
      path: "infrastructure",
      message: "Required object",
    });
  } else {
    const pathIndependence = record.infrastructure.pathIndependence;
    if (
      typeof pathIndependence !== "string" ||
      !INDEPENDENCE_ASSESSMENTS.includes(
        pathIndependence as IndependenceAssessment,
      )
    ) {
      issues.push({
        path: "infrastructure.pathIndependence",
        message: "Unsupported or missing independence assessment",
      });
    }
    if (!Array.isArray(record.infrastructure.providerCatalogIds)) {
      issues.push({
        path: "infrastructure.providerCatalogIds",
        message: "Must be an array (may be empty; never implies independence)",
      });
    }
  }

  if (!Array.isArray(record.claims)) {
    issues.push({ path: "claims", message: "Must be an array (may be empty)" });
  }

  if (!Array.isArray(record.missingInformation)) {
    issues.push({
      path: "missingInformation",
      message: "Must be an array (explicit UNKNOWN / gaps)",
    });
  }

  if (!isPlainObject(record.reproducibility)) {
    issues.push({ path: "reproducibility", message: "Required object" });
  } else if (record.reproducibility.schemaVersion !== EXPERIMENT_RECORD_SCHEMA) {
    issues.push({
      path: "reproducibility.schemaVersion",
      message: `Expected ${EXPERIMENT_RECORD_SCHEMA}`,
    });
  }

  const claims = Array.isArray(record.claims)
    ? (record.claims as ExperimentClaim[])
    : [];

  for (let i = 0; i < claims.length; i++) {
    const claim = claims[i];
    const base = `claims[${i}]`;
    if (!isPlainObject(claim)) {
      issues.push({ path: base, message: "Claim must be an object" });
      continue;
    }
    if (typeof claim.claimId !== "string" || !claim.claimId.trim()) {
      issues.push({ path: `${base}.claimId`, message: "Required non-empty string" });
    }
    if (typeof claim.statement !== "string" || !claim.statement.trim()) {
      issues.push({
        path: `${base}.statement`,
        message: "Required non-empty string",
      });
    }
    if (
      typeof claim.observationKind !== "string" ||
      !OBSERVATION_KINDS.includes(claim.observationKind as ObservationKind)
    ) {
      issues.push({
        path: `${base}.observationKind`,
        message: "Unsupported or missing observation kind",
      });
    }
    if (
      typeof claim.evidenceLevel !== "string" ||
      !EXPERIMENT_EVIDENCE_LEVELS.includes(
        claim.evidenceLevel as ExperimentEvidenceLevel,
      )
    ) {
      issues.push({
        path: `${base}.evidenceLevel`,
        message: "Unsupported or missing evidence level (use L1–L5 or none)",
      });
    }

    const kind = claim.observationKind as ObservationKind;
    const level = claim.evidenceLevel as ExperimentEvidenceLevel;

    if (
      OBSERVATION_KINDS.includes(kind) &&
      EXPERIMENT_EVIDENCE_LEVELS.includes(level) &&
      NON_MEASUREMENT_KINDS.includes(kind) &&
      level === "L5"
    ) {
      issues.push({
        path: `${base}.evidenceLevel`,
        message:
          "L5 is reserved for operationally measured evidence — documented_claim, inferred, unknown, and synthetic_fixture must not use L5",
      });
    }

    if (kind === "measurement" && (level === "none" || level === "L1")) {
      issues.push({
        path: `${base}.evidenceLevel`,
        message:
          "measurement observationKind is inconsistent with evidenceLevel none/L1 — use documented_claim or a higher measured maturity (L2–L5) with method notes",
      });
    }
  }

  const pathIndependence = isPlainObject(record.infrastructure)
    ? (record.infrastructure.pathIndependence as IndependenceAssessment)
    : undefined;

  if (
    pathIndependence === "measured_within_scope" &&
    !hasMeasurementClaim(claims)
  ) {
    issues.push({
      path: "infrastructure.pathIndependence",
      message:
        "measured_within_scope requires at least one measurement claim — documented claims alone are insufficient",
    });
  }
  if (pathIndependence === "measured_partial" && !hasMeasurementClaim(claims)) {
    issues.push({
      path: "infrastructure.pathIndependence",
      message:
        "measured_partial requires at least one measurement claim — missing information must not be treated as measurement",
    });
  }

  const lifecycle = record.lifecycleStatus as ExperimentLifecycleStatus | undefined;
  const results = record.results;

  if (lifecycle === "completed") {
    if (results == null) {
      issues.push({
        path: "results",
        message:
          "completed experiments require a results object — do not invent success; leave lifecycle as draft until results exist",
      });
    }
  }

  if (results != null) {
    if (!isPlainObject(results)) {
      issues.push({ path: "results", message: "Must be an object or null" });
    } else {
      if (typeof results.summary !== "string" || !results.summary.trim()) {
        issues.push({
          path: "results.summary",
          message: "Required non-empty string when results are present",
        });
      }
      if (!Array.isArray(results.claimOutcomes)) {
        issues.push({
          path: "results.claimOutcomes",
          message: "Must be an array when results are present",
        });
      }
      if (!Array.isArray(results.limitations)) {
        issues.push({
          path: "results.limitations",
          message: "Must be an array when results are present",
        });
      }
      if (!Array.isArray(results.openQuestions)) {
        issues.push({
          path: "results.openQuestions",
          message:
            "Must be an array when results are present (use [] only when no open questions are identified)",
        });
      }
    }
  }

  return issues;
}

/** Empty draft shell — no fabricated site results. Incomplete drafts remain valid. */
export function createEmptyExperimentDraft(
  experimentId: string,
  researchQuestion: string,
): ExperimentRecord {
  const now = new Date().toISOString();
  return {
    schemaVersion: EXPERIMENT_RECORD_SCHEMA,
    experimentId,
    experimentVersion: "0",
    lifecycleStatus: "draft",
    researchQuestion,
    hypothesis: null,
    geography: {
      label: "",
      latitude: null,
      longitude: null,
      regionNote: "",
      coordinateStatus: "unknown",
    },
    industrial: {
      sector: "",
      operationCriticality: null,
      autonomyLevel: null,
      notes: "",
    },
    infrastructure: {
      providerCatalogIds: [],
      currentSetup: null,
      pathIndependence: "unknown",
      notes: "Independence unknown until scoped evidence exists. Multiple catalog ids do not imply independence.",
    },
    observationPeriod: {
      startIso: null,
      endIso: null,
      timezone: null,
      notes: "",
    },
    claims: [],
    provenance: [],
    collectionMethods: [],
    environment: {
      summary: "",
      temperatureNote: null,
      weatherNote: null,
      operationalStateNote: null,
      unknowns: ["Environmental conditions not recorded"],
    },
    validationCriteria: [],
    results: null,
    reviewer: {
      approvalStatus: "not_requested",
      reviewerLabel: null,
      approvedAt: null,
      scopeNote: "",
    },
    reproducibility: {
      schemaVersion: EXPERIMENT_RECORD_SCHEMA,
      recordedAt: now,
      gitCommit: null,
      modelVersionNote: "gryps-signature-v0.4 — experiment records do not alter scoring",
      reproducibilityNotes:
        "Draft shell only. Schema validation is not research or field validation.",
    },
    missingInformation: ["No observations recorded"],
  };
}
