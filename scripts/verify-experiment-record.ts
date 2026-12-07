/**
 * Structural checks for Phase 7 experiment record schema (A4 hardening).
 * Run: npx --yes tsx scripts/verify-experiment-record.ts
 *
 * Proves runtime validator rejection — not TypeScript-only.
 */
import {
  createEmptyExperimentDraft,
  EXPERIMENT_RECORD_SCHEMA,
  validateExperimentRecord,
  type ExperimentClaim,
  type ExperimentRecord,
} from "../lib/research/experiment-record";

function fail(message: string): never {
  throw new Error(message);
}

function expectReject(label: string, input: unknown, pathOrMsg: string): void {
  const issues = validateExperimentRecord(input);
  const hit = issues.some(
    (i) => i.path.includes(pathOrMsg) || i.message.includes(pathOrMsg),
  );
  if (!hit) {
    fail(
      `${label}: expected rejection matching "${pathOrMsg}", got ${JSON.stringify(issues)}`,
    );
  }
}

function expectAccept(label: string, input: unknown): void {
  const issues = validateExperimentRecord(input);
  if (issues.length > 0) {
    fail(`${label}: unexpected issues ${JSON.stringify(issues)}`);
  }
}

function measurementClaim(
  overrides: Partial<ExperimentClaim> = {},
): ExperimentClaim {
  return {
    claimId: "m1",
    statement: "Failover observed under stated method",
    evidenceLevel: "L5",
    observationKind: "measurement",
    independence: "measured_within_scope",
    unknowns: [],
    limitations: ["Single drill window"],
    ...overrides,
  };
}

function documentedClaim(
  overrides: Partial<ExperimentClaim> = {},
): ExperimentClaim {
  return {
    claimId: "d1",
    statement: "Public architecture page states constellation class",
    evidenceLevel: "L1",
    observationKind: "documented_claim",
    independence: "documented_only",
    unknowns: ["Site-serving path"],
    limitations: ["Not a measurement"],
    ...overrides,
  };
}

// --- Positive: valid draft ---
const draft = createEmptyExperimentDraft(
  "exp-draft-verify",
  "Schema self-check only",
);
if (draft.schemaVersion !== EXPERIMENT_RECORD_SCHEMA) {
  fail("Draft schemaVersion mismatch");
}
if (draft.infrastructure.pathIndependence !== "unknown") {
  fail("Draft must default pathIndependence to unknown");
}
if (draft.results !== null) {
  fail("Draft must not fabricate results");
}
if (draft.lifecycleStatus !== "draft") {
  fail("Draft lifecycle must be draft");
}
expectAccept("valid draft", draft);

// Multiple catalog ids must not imply independence (still unknown)
const multiProviderDraft: ExperimentRecord = {
  ...draft,
  infrastructure: {
    ...draft.infrastructure,
    providerCatalogIds: ["starlink", "iridium"],
    pathIndependence: "unknown",
  },
};
expectAccept("multi-provider still unknown independence", multiProviderDraft);

// --- Positive: valid completed with measurement ---
const completedOk: ExperimentRecord = {
  ...draft,
  lifecycleStatus: "completed",
  claims: [measurementClaim()],
  infrastructure: {
    ...draft.infrastructure,
    pathIndependence: "measured_within_scope",
  },
  results: {
    summary: "Scoped drill recorded; independence within stated window only",
    claimOutcomes: ["m1: supported within scope"],
    limitations: ["Not population-level proof"],
    openQuestions: ["Repeat under winter conditions?"],
  },
  missingInformation: [],
};
expectAccept("valid completed with measurement", completedOk);

const completedPartial: ExperimentRecord = {
  ...completedOk,
  infrastructure: {
    ...completedOk.infrastructure,
    pathIndependence: "measured_partial",
  },
  claims: [
    measurementClaim({
      claimId: "m2",
      evidenceLevel: "L4",
      independence: "measured_partial",
    }),
  ],
  results: {
    summary: "Partial site confirmation only",
    claimOutcomes: ["m2: partial"],
    limitations: ["No full failover series"],
    openQuestions: [],
  },
};
expectAccept("valid measured_partial with measurement", completedPartial);

// --- Negative: schema / identity ---
expectReject(
  "unsupported schema",
  { ...draft, schemaVersion: "gryps-experiment-record-v999" },
  "schemaVersion",
);
expectReject(
  "missing schema",
  { ...draft, schemaVersion: undefined },
  "schemaVersion",
);
expectReject("empty experimentId", { ...draft, experimentId: "  " }, "experimentId");
expectReject(
  "empty experimentVersion",
  { ...draft, experimentVersion: "   " },
  "experimentVersion",
);
expectReject(
  "empty researchQuestion",
  { ...draft, researchQuestion: "" },
  "researchQuestion",
);
expectReject("null record", null, "non-null object");

// --- Negative: claims ---
expectReject(
  "empty claimId",
  {
    ...draft,
    claims: [documentedClaim({ claimId: "" })],
  },
  "claimId",
);
expectReject(
  "empty claim statement",
  {
    ...draft,
    claims: [documentedClaim({ statement: " " })],
  },
  "statement",
);
expectReject(
  "unsupported observation kind",
  {
    ...draft,
    claims: [{ ...documentedClaim(), observationKind: "rumour" as never }],
  },
  "observationKind",
);
expectReject(
  "unsupported evidence level",
  {
    ...draft,
    claims: [{ ...documentedClaim(), evidenceLevel: "L9" as never }],
  },
  "evidenceLevel",
);

// --- Negative: non-measurement kinds must not be L5 ---
for (const kind of [
  "documented_claim",
  "inferred",
  "unknown",
  "synthetic_fixture",
] as const) {
  expectReject(
    `${kind} labelled L5`,
    {
      ...draft,
      claims: [
        documentedClaim({
          claimId: `bad-${kind}`,
          observationKind: kind,
          evidenceLevel: "L5",
        }),
      ],
    },
    "L5",
  );
}

// --- Negative: measurement maturity inconsistency ---
expectReject(
  "measurement with L1",
  {
    ...draft,
    claims: [measurementClaim({ evidenceLevel: "L1" })],
  },
  "none/L1",
);
expectReject(
  "measurement with none",
  {
    ...draft,
    claims: [measurementClaim({ evidenceLevel: "none" })],
  },
  "none/L1",
);

// --- Positive: measurement with L5 (already in completedOk) ---
expectAccept("measurement with L5 alone on draft", {
  ...draft,
  claims: [measurementClaim()],
});

// --- Negative: independence without measurement ---
expectReject(
  "measured_within_scope without measurement",
  {
    ...draft,
    infrastructure: {
      ...draft.infrastructure,
      pathIndependence: "measured_within_scope",
    },
    claims: [documentedClaim()],
  },
  "measured_within_scope",
);
expectReject(
  "measured_partial without measurement",
  {
    ...draft,
    infrastructure: {
      ...draft.infrastructure,
      pathIndependence: "measured_partial",
    },
    claims: [documentedClaim()],
  },
  "measured_partial",
);

// --- Negative: completed without results ---
expectReject(
  "completed missing results",
  {
    ...draft,
    lifecycleStatus: "completed",
    results: null,
    claims: [measurementClaim()],
    infrastructure: {
      ...draft.infrastructure,
      pathIndependence: "measured_within_scope",
    },
  },
  "results",
);

// Results present must include openQuestions array
expectReject(
  "results missing openQuestions",
  {
    ...completedOk,
    results: {
      summary: "Has summary",
      claimOutcomes: [],
      limitations: [],
      openQuestions: undefined as never,
    },
  },
  "openQuestions",
);

console.log("OK experiment-record schema (hardened)");
console.log(`  schema=${EXPERIMENT_RECORD_SCHEMA}`);
console.log("  positives: draft · completed+measurement · measured_partial");
console.log(
  "  negatives: schema · ids · L5 misuse · measurement/L1 · independence without measurement · completed sans results",
);
console.log("Homepage regression untouched (this script does not score).");
