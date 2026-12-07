/**
 * Deterministic checks for local experiment-record store (Batch 2.1).
 * Run: npx --yes tsx scripts/verify-experiment-store.ts
 *
 * Uses an isolated temp directory — does not touch repo `.gryps-experiments/`.
 */
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  createEmptyExperimentDraft,
  validateExperimentRecord,
} from "../lib/research/experiment-record";
import {
  isSafeExperimentId,
  loadExperimentRecord,
  resolveExperimentRecordPath,
  saveExperimentRecord,
} from "../lib/research/experiment-store";

function fail(message: string): never {
  throw new Error(message);
}

const storeDir = mkdtempSync(join(tmpdir(), "gryps-exp-store-"));

// --- Path / id safety ---
if (isSafeExperimentId("../secret")) fail("traversal id must be unsafe");
if (isSafeExperimentId("a/b")) fail("slash id must be unsafe");
if (isSafeExperimentId("C:\\Windows\\x")) fail("absolute-like id must be unsafe");
if (!isSafeExperimentId("exp-synthetic-draft-01")) fail("valid id rejected");

const trav = resolveExperimentRecordPath(storeDir, "../x");
if (trav.ok) fail("resolve must reject ../x");

const absId = resolveExperimentRecordPath(storeDir, "/etc/passwd");
if (absId.ok) fail("resolve must reject absolute id");

// --- Valid draft round-trip ---
const draft = createEmptyExperimentDraft(
  "exp-synthetic-draft-01",
  "SYNTHETIC FIXTURE ONLY — not a real site or operational measurement",
);
draft.missingInformation.push("Synthetic store self-check — no field observations");
draft.infrastructure.pathIndependence = "unknown";
draft.infrastructure.providerCatalogIds = ["starlink", "iridium"];
draft.claims.push({
  claimId: "claim-synthetic-01",
  statement: "Synthetic fixture claim — not operational evidence",
  evidenceLevel: "L2",
  observationKind: "synthetic_fixture",
  independence: "unknown",
  unknowns: ["Not measured in the field"],
  limitations: ["Synthetic store self-check only"],
});

if (validateExperimentRecord(draft).length > 0) {
  fail("draft must be schema-valid before store test");
}

const saved = saveExperimentRecord(draft, { storeDir });
if (!saved.ok) fail(`save draft failed: ${saved.message}`);

const beforeDupDisk = readFileSync(saved.value.path, "utf8");

const loaded = loadExperimentRecord("exp-synthetic-draft-01", { storeDir });
if (!loaded.ok) fail(`load draft failed: ${loaded.message}`);

const round = loaded.value;
if (round.infrastructure.pathIndependence !== "unknown") {
  fail("pathIndependence must survive round-trip as unknown");
}
if (round.results !== null) fail("results must remain null");
if (!round.missingInformation.some((m) => m.includes("Synthetic"))) {
  fail("missingInformation must survive round-trip");
}
if (JSON.stringify(round.infrastructure.providerCatalogIds) !== '["starlink","iridium"]') {
  fail("providerCatalogIds must survive unchanged");
}
if (round.researchQuestion.includes("SYNTHETIC FIXTURE ONLY") === false) {
  fail("research question must remain explicitly synthetic");
}
if (round.claims.length !== 1) fail("claim must survive round-trip");
if (round.claims[0].observationKind !== "synthetic_fixture") {
  fail("observationKind must survive round-trip unchanged");
}
if (round.claims[0].evidenceLevel !== "L2") {
  fail("evidenceLevel must survive round-trip unchanged");
}

// --- Duplicate id: refuse and leave original bytes unchanged ---
const mutated = {
  ...draft,
  researchQuestion: "MUST NOT PERSIST — duplicate save attempt",
};
const dup = saveExperimentRecord(mutated, { storeDir });
if (dup.ok || dup.code !== "already_exists") {
  fail("duplicate save must return already_exists");
}
const afterDupDisk = readFileSync(saved.value.path, "utf8");
if (afterDupDisk !== beforeDupDisk) {
  fail("duplicate save must leave the existing record bytes unchanged");
}
if (afterDupDisk.includes("MUST NOT PERSIST")) {
  fail("duplicate save must not write the mutated research question");
}

// --- Invalid record refused before write ---
const invalid = { ...draft, experimentId: "exp-should-not-write", researchQuestion: "" };
const refused = saveExperimentRecord(invalid, { storeDir });
if (refused.ok || refused.code !== "validation_failed") {
  fail("invalid record must be refused before write");
}
const leaked = resolveExperimentRecordPath(storeDir, "exp-should-not-write");
if (!leaked.ok) fail("path resolve for unused id should succeed");
if (existsSync(leaked.value)) fail("invalid record must not create a file");

// --- Invalid JSON on load ---
writeFileSync(join(storeDir, "exp-bad-json.json"), "{not-json", "utf8");
const badJson = loadExperimentRecord("exp-bad-json", { storeDir });
if (badJson.ok || badJson.code !== "parse_failed") {
  fail("invalid JSON must be refused on load");
}

// --- Stored schema-invalid JSON refused on load ---
writeFileSync(
  join(storeDir, "exp-bad-schema.json"),
  JSON.stringify({
    ...draft,
    experimentId: "exp-bad-schema",
    schemaVersion: "gryps-experiment-record-v999",
  }),
  "utf8",
);
const badSchema = loadExperimentRecord("exp-bad-schema", { storeDir });
if (badSchema.ok || badSchema.code !== "validation_failed") {
  fail("schema-invalid stored record must be refused on load");
}

// --- id_mismatch: stored body id differs from requested id ---
writeFileSync(
  join(storeDir, "exp-id-mismatch.json"),
  JSON.stringify({
    ...draft,
    experimentId: "exp-other-id",
  }),
  "utf8",
);
const mismatch = loadExperimentRecord("exp-id-mismatch", { storeDir });
if (mismatch.ok || mismatch.code !== "id_mismatch") {
  fail("stored experimentId mismatch must return id_mismatch");
}

// --- Confinement: written files stay under storeDir ---
const disk = readFileSync(saved.value.path, "utf8");
if (!disk.includes("SYNTHETIC FIXTURE ONLY")) {
  fail("stored file content missing synthetic marker");
}
if (!saved.value.path.startsWith(storeDir)) {
  fail("saved path escaped store directory");
}

console.log("OK experiment-store");
console.log(`  tempStore=${storeDir}`);
console.log("  round-trip: unknown independence · L2/synthetic_fixture claim preserved");
console.log("  refused: invalid write · bad JSON · bad schema · duplicate (bytes unchanged) · id_mismatch · traversal ids");
console.log("  note: create-only store · synthetic fixture only — not field validation");
