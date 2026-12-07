/**
 * Local file-based experiment-record store (Batch 2.1).
 *
 * Persistence only — no UI, Neon, network, or field validation claims.
 * Batch 2.2 CLI consumes this API; the store itself stays create-only.
 * Every write and successful read requires validateExperimentRecord to pass.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "fs";
import { isAbsolute, join, resolve, sep } from "path";
import {
  validateExperimentRecord,
  type ExperimentRecord,
  type ExperimentValidationIssue,
} from "./experiment-record";

/** Default working directory name at a store root (usually repo root). */
export const EXPERIMENT_STORE_DIRNAME = ".gryps-experiments" as const;

/** Safe experiment ID: starts alphanumeric; then alnum, `.`, `_`, `-` only. */
const EXPERIMENT_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;

export type ExperimentStoreOptions = {
  /**
   * Absolute path to the store directory itself
   * (the `.gryps-experiments` folder, not its parent).
   * Tests inject an isolated temp directory here.
   */
  storeDir: string;
};

export type ExperimentStoreOk<T> = { ok: true; value: T };
export type ExperimentStoreErr = {
  ok: false;
  code:
    | "invalid_id"
    | "path_escape"
    | "validation_failed"
    | "parse_failed"
    | "not_found"
    | "already_exists"
    | "io_error"
    | "id_mismatch";
  message: string;
  issues?: ExperimentValidationIssue[];
};

export type ExperimentStoreResult<T> = ExperimentStoreOk<T> | ExperimentStoreErr;

function err(
  code: ExperimentStoreErr["code"],
  message: string,
  issues?: ExperimentValidationIssue[],
): ExperimentStoreErr {
  return issues ? { ok: false, code, message, issues } : { ok: false, code, message };
}

/** True when id is a safe store key (not a filesystem path). */
export function isSafeExperimentId(id: string): boolean {
  if (typeof id !== "string" || !id) return false;
  if (isAbsolute(id)) return false;
  if (id.includes("\0")) return false;
  if (id.includes("/") || id.includes("\\")) return false;
  if (id.includes("..")) return false;
  return EXPERIMENT_ID_PATTERN.test(id);
}

function assertInsideStore(
  storeDirResolved: string,
  candidateResolved: string,
): boolean {
  const root = storeDirResolved.endsWith(sep)
    ? storeDirResolved
    : storeDirResolved + sep;
  return (
    candidateResolved.startsWith(root) || candidateResolved === storeDirResolved
  );
}

/**
 * Resolve `<storeDir>/<id>.json` and ensure it stays under storeDir.
 */
export function resolveExperimentRecordPath(
  storeDir: string,
  experimentId: string,
): ExperimentStoreResult<string> {
  if (!isSafeExperimentId(experimentId)) {
    return err(
      "invalid_id",
      "Experiment id must be a safe key (alphanumeric start; [A-Za-z0-9._-] only; no path separators or ..)",
    );
  }
  if (typeof storeDir !== "string" || !storeDir.trim()) {
    return err("path_escape", "storeDir is required");
  }

  const root = resolve(storeDir);
  const fileName = `${experimentId}.json`;
  const candidate = resolve(root, fileName);

  if (!assertInsideStore(root, candidate)) {
    return err("path_escape", "Resolved path escapes the experiment store directory");
  }
  if (candidate !== resolve(join(root, fileName))) {
    return err("path_escape", "Resolved path escapes the experiment store directory");
  }

  return { ok: true, value: candidate };
}

function ensureStoreDir(storeDir: string): ExperimentStoreErr | null {
  try {
    mkdirSync(storeDir, { recursive: true });
    return null;
  } catch (e) {
    return err(
      "io_error",
      e instanceof Error ? e.message : "Failed to create store directory",
    );
  }
}

/**
 * Persist a validated experiment record as `<storeDir>/<experimentId>.json`.
 * Create-only: refuses if the target already exists. Does not mutate the record object.
 */
export function saveExperimentRecord(
  record: unknown,
  options: ExperimentStoreOptions,
): ExperimentStoreResult<{ path: string; experimentId: string }> {
  const issues = validateExperimentRecord(record);
  if (issues.length > 0) {
    return err("validation_failed", "Record failed validateExperimentRecord", issues);
  }

  const typed = record as ExperimentRecord;
  const pathResult = resolveExperimentRecordPath(options.storeDir, typed.experimentId);
  if (!pathResult.ok) return pathResult;

  const root = resolve(options.storeDir);
  const mkdirErr = ensureStoreDir(root);
  if (mkdirErr) return mkdirErr;

  const targetPath = pathResult.value;
  if (existsSync(targetPath)) {
    return err(
      "already_exists",
      `Record already exists for id "${typed.experimentId}" (create-only store; replacement not supported)`,
    );
  }

  const payload = `${JSON.stringify(typed, null, 2)}\n`;
  const tempName = `.${typed.experimentId}.${process.pid}.${Date.now()}.tmp`;
  if (!isSafeExperimentId(typed.experimentId)) {
    return err("invalid_id", "Experiment id became unsafe before temp write");
  }
  const tempPath = resolve(root, tempName);
  if (!assertInsideStore(root, tempPath)) {
    return err("path_escape", "Temp path escapes store directory");
  }

  try {
    writeFileSync(tempPath, payload, "utf8");
    renameSync(tempPath, targetPath);
  } catch (e) {
    try {
      if (existsSync(tempPath)) unlinkSync(tempPath);
    } catch {
      /* ignore temp cleanup failure */
    }
    return err(
      "io_error",
      e instanceof Error ? e.message : "Failed to write experiment record",
    );
  }

  return { ok: true, value: { path: targetPath, experimentId: typed.experimentId } };
}

/**
 * Load and re-validate a stored record. Invalid JSON or schema → error (not a valid value).
 */
export function loadExperimentRecord(
  experimentId: string,
  options: ExperimentStoreOptions,
): ExperimentStoreResult<ExperimentRecord> {
  const pathResult = resolveExperimentRecordPath(options.storeDir, experimentId);
  if (!pathResult.ok) return pathResult;

  const targetPath = pathResult.value;
  if (!existsSync(targetPath)) {
    return err("not_found", `No stored record for id "${experimentId}"`);
  }

  let raw: string;
  try {
    raw = readFileSync(targetPath, "utf8");
  } catch (e) {
    return err(
      "io_error",
      e instanceof Error ? e.message : "Failed to read experiment record",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch (e) {
    return err(
      "parse_failed",
      e instanceof Error ? e.message : "Stored file is not valid JSON",
    );
  }

  const issues = validateExperimentRecord(parsed);
  if (issues.length > 0) {
    return err(
      "validation_failed",
      "Stored record failed validateExperimentRecord",
      issues,
    );
  }

  const typed = parsed as ExperimentRecord;
  if (typed.experimentId !== experimentId) {
    return err(
      "id_mismatch",
      `Stored experimentId "${typed.experimentId}" does not match requested id "${experimentId}"`,
    );
  }

  return { ok: true, value: typed };
}

/** Default store directory under a project/repo root. */
export function defaultExperimentStoreDir(projectRoot: string): string {
  return resolve(projectRoot, EXPERIMENT_STORE_DIRNAME);
}
