import type { AdvisoryResult, AssessmentInputs } from "@/lib/resilience-colors";
import { isSingleProviderSetup } from "@/lib/signature-meta";

export type ContinuityFlag = {
  id: "nis2-art21" | "cer";
  label: string;
  status: "gap" | "partial" | "unknown";
  reason: string;
};

/** @deprecated Use ContinuityFlag. Kept so older imports still type-check. */
export type ComplianceFlag = ContinuityFlag & { pass?: boolean };

/**
 * Continuity questions for NIS2/CER context. Not a compliance determination.
 * A Signature cannot mark an entity addressed or certified.
 */
export function computeComplianceFlags(
  result: AdvisoryResult,
  input?: AssessmentInputs
): ContinuityFlag[] {
  const gaps = result.redundancy_gaps ?? [];
  const single = isSingleProviderSetup(input?.current_setup);
  const unknownIndependence = (result.posture?.unknown_count ?? 0) > 0;
  const dutyMissing = !result.posture?.duty_must_continue;

  const nis2Status: ContinuityFlag["status"] = single || gaps.length > 1 ? "gap" : "partial";
  const cerStatus: ContinuityFlag["status"] =
    result.risk_factors.some((r) => r.severity === "critical") || dutyMissing
      ? "gap"
      : unknownIndependence
        ? "unknown"
        : "partial";

  return [
    {
      id: "nis2-art21",
      label: "NIS2 / Cybersecurity Act — continuity and backup communications",
      status: nis2Status,
      reason: single
        ? "A single documented path is a continuity gap. This is not a legal finding and not NIS2/CER advice."
        : "Multiple catalog paths are documented. Shared failure, tested backup, and legal applicability remain outside this prototype.",
    },
    {
      id: "cer",
      label: "CER — critical-entity continuity questions",
      status: cerStatus,
      reason: dutyMissing
        ? "The duty that must continue is not stated. CER-style continuity cannot be assessed from a score alone."
        : unknownIndependence
          ? "Duty is stated, but path independence still has unknown cells. This is not a CER assessment."
          : "No critical connectivity risk is flagged on this Signature. That is not a CER determination.",
    },
  ];
}
