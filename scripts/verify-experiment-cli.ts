/**
 * Deterministic checks for experiment-record CLI (Batch 2.2).
 * Run: npx --yes tsx scripts/verify-experiment-cli.ts
 *
 * Uses an isolated temp store — does not touch repo `.gryps-experiments/`.
 */
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { createEmptyExperimentDraft } from "../lib/research/experiment-record";
import { runExperimentCli } from "../lib/research/experiment-cli";

function fail(message: string): never {
  throw new Error(message);
}

function captureRun(args: string[]): {
  code: number;
  stdout: string[];
  stderr: string[];
} {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const code = runExperimentCli(args, {
    io: {
      stdout: (line) => stdout.push(line),
      stderr: (line) => stderr.push(line),
    },
  });
  return { code, stdout, stderr };
}

const storeDir = mkdtempSync(join(tmpdir(), "gryps-exp-cli-"));
const id = "exp-cli-synthetic-01";
const question =
  "SYNTHETIC FIXTURE ONLY — CLI self-check; not a real site or operational measurement";

// --- Usage error → exit 2 ---
const usage = captureRun([]);
if (usage.code !== 2) fail(`empty argv must exit 2, got ${usage.code}`);
if (!usage.stderr.some((l) => l.includes("Usage"))) {
  fail("usage error must print usage");
}

const badCmd = captureRun(["nope", "--id", id]);
if (badCmd.code !== 2) fail(`unknown command must exit 2, got ${badCmd.code}`);

const draftMissingQ = captureRun([
  "draft",
  "--id",
  id,
  "--store-dir",
  storeDir,
]);
if (draftMissingQ.code !== 2) {
  fail(`draft without --question must exit 2, got ${draftMissingQ.code}`);
}

// --- Draft creates valid stored record ---
const drafted = captureRun([
  "draft",
  "--id",
  id,
  "--question",
  question,
  "--store-dir",
  storeDir,
]);
if (drafted.code !== 0) {
  fail(`draft failed: ${drafted.stderr.join("\n")}`);
}
if (!drafted.stdout.some((l) => l === "ok draft")) fail("draft must print ok draft");
const recordPath = join(storeDir, `${id}.json`);
if (!existsSync(recordPath)) fail("draft must create store file");
const beforeDup = readFileSync(recordPath, "utf8");
if (!beforeDup.includes("SYNTHETIC FIXTURE ONLY")) {
  fail("stored draft missing synthetic marker");
}

// --- Duplicate draft refused; bytes unchanged ---
const dup = captureRun([
  "draft",
  "--id",
  id,
  "--question",
  "MUST NOT PERSIST — duplicate CLI draft",
  "--store-dir",
  storeDir,
]);
if (dup.code !== 1) fail(`duplicate draft must exit 1, got ${dup.code}`);
if (!dup.stderr.some((l) => l.includes("already_exists"))) {
  fail("duplicate draft must report already_exists");
}
const afterDup = readFileSync(recordPath, "utf8");
if (afterDup !== beforeDup) fail("duplicate draft must not alter existing record");
if (afterDup.includes("MUST NOT PERSIST")) {
  fail("duplicate draft must not write mutated question");
}

// --- Validate valid record ---
const valid = captureRun(["validate", "--id", id, "--store-dir", storeDir]);
if (valid.code !== 0) fail(`validate valid must exit 0: ${valid.stderr.join("\n")}`);
if (!valid.stdout.some((l) => l === "ok valid")) fail("validate must print ok valid");
if (!valid.stdout.some((l) => l.includes("pathIndependence=unknown"))) {
  fail("validate should surface pathIndependence");
}

// --- Validate missing ---
const missing = captureRun([
  "validate",
  "--id",
  "exp-cli-missing",
  "--store-dir",
  storeDir,
]);
if (missing.code !== 1) fail(`validate missing must exit 1, got ${missing.code}`);
if (!missing.stderr.some((l) => l.includes("not_found"))) {
  fail("validate missing must report not_found");
}

// --- Validate invalid stored JSON (no crash) ---
writeFileSync(join(storeDir, "exp-cli-bad-json.json"), "{not-json", "utf8");
const badJson = captureRun([
  "validate",
  "--id",
  "exp-cli-bad-json",
  "--store-dir",
  storeDir,
]);
if (badJson.code !== 1) fail(`validate bad JSON must exit 1, got ${badJson.code}`);
if (!badJson.stderr.some((l) => l.includes("parse_failed"))) {
  fail("validate bad JSON must report parse_failed");
}

// --- Export valid JSON ---
const exported = captureRun(["export", "--id", id, "--store-dir", storeDir]);
if (exported.code !== 0) fail(`export valid must exit 0: ${exported.stderr.join("\n")}`);
const exportText = exported.stdout.join("\n");
let parsed: unknown;
try {
  parsed = JSON.parse(exportText) as unknown;
} catch {
  fail("export stdout must be valid JSON");
}
const obj = parsed as { experimentId?: string; researchQuestion?: string };
if (obj.experimentId !== id) fail("export JSON experimentId mismatch");
if (!obj.researchQuestion?.includes("SYNTHETIC FIXTURE ONLY")) {
  fail("export must preserve synthetic research question");
}

// --- Export refuses invalid stored record ---
const badDraft = createEmptyExperimentDraft(
  "exp-cli-bad-schema",
  "SYNTHETIC — intentionally corrupted on disk for export refusal test",
);
writeFileSync(
  join(storeDir, "exp-cli-bad-schema.json"),
  JSON.stringify({
    ...badDraft,
    schemaVersion: "gryps-experiment-record-v999",
  }),
  "utf8",
);
const exportBad = captureRun([
  "export",
  "--id",
  "exp-cli-bad-schema",
  "--store-dir",
  storeDir,
]);
if (exportBad.code !== 1) fail(`export invalid must exit 1, got ${exportBad.code}`);
if (exportBad.stdout.length > 0) {
  fail("export invalid must not emit JSON on stdout");
}
if (
  !exportBad.stderr.some(
    (l) => l.includes("validation_failed") || l.includes("error:"),
  )
) {
  fail("export invalid must report validation failure");
}

console.log("OK experiment-cli");
console.log(`  tempStore=${storeDir}`);
console.log("  draft · duplicate preserve · validate · export · usage exit 2");
console.log("  note: synthetic fixture only — not field validation");
