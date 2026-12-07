/**
 * Local experiment-record CLI helpers (Batch 2.2).
 *
 * draft / validate / export against the Batch 2.1 create-only store.
 * No network, Neon, live AI, UI, or file-path export.
 */

import {
  createEmptyExperimentDraft,
  validateExperimentRecord,
  type ExperimentValidationIssue,
} from "./experiment-record";
import {
  defaultExperimentStoreDir,
  loadExperimentRecord,
  saveExperimentRecord,
  type ExperimentStoreErr,
} from "./experiment-store";

export { defaultExperimentStoreDir };

export type ExperimentCliIo = {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
};

const DEFAULT_IO: ExperimentCliIo = {
  stdout: (line) => {
    process.stdout.write(`${line}\n`);
  },
  stderr: (line) => {
    process.stderr.write(`${line}\n`);
  },
};

export const EXPERIMENT_CLI_USAGE = `Usage (synthetic / local only — not field validation):
  npx tsx scripts/experiment-cli.ts draft --id <experimentId> --question <text> [--store-dir <dir>]
  npx tsx scripts/experiment-cli.ts validate --id <experimentId> [--store-dir <dir>]
  npx tsx scripts/experiment-cli.ts export --id <experimentId> [--store-dir <dir>]

Notes:
  --store-dir defaults to <cwd>/.gryps-experiments
  draft is create-only (duplicate id → already_exists)
  export prints validated JSON to stdout only (no filesystem export path)
  Records are synthetic/local shells — not partner or operational evidence`;

export type ParsedExperimentCli =
  | {
      ok: true;
      command: "draft";
      experimentId: string;
      researchQuestion: string;
      storeDir: string;
    }
  | {
      ok: true;
      command: "validate" | "export";
      experimentId: string;
      storeDir: string;
    }
  | { ok: false; message: string };

function takeFlagValue(
  args: string[],
  index: number,
  flag: string,
): { value: string; next: number } | { error: string } {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    return { error: `${flag} requires a value` };
  }
  return { value, next: index + 2 };
}

/** Parse argv (without node/tsx/script path). */
export function parseExperimentCliArgs(
  args: string[],
  cwd: string = process.cwd(),
): ParsedExperimentCli {
  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    return { ok: false, message: EXPERIMENT_CLI_USAGE };
  }

  const command = args[0];
  if (command !== "draft" && command !== "validate" && command !== "export") {
    return {
      ok: false,
      message: `Unknown command "${command}"\n\n${EXPERIMENT_CLI_USAGE}`,
    };
  }

  let experimentId: string | undefined;
  let researchQuestion: string | undefined;
  let storeDir: string | undefined;

  let i = 1;
  while (i < args.length) {
    const flag = args[i];
    if (flag === "--id") {
      const got = takeFlagValue(args, i, "--id");
      if ("error" in got) return { ok: false, message: got.error };
      experimentId = got.value;
      i = got.next;
      continue;
    }
    if (flag === "--question") {
      const got = takeFlagValue(args, i, "--question");
      if ("error" in got) return { ok: false, message: got.error };
      researchQuestion = got.value;
      i = got.next;
      continue;
    }
    if (flag === "--store-dir") {
      const got = takeFlagValue(args, i, "--store-dir");
      if ("error" in got) return { ok: false, message: got.error };
      storeDir = got.value;
      i = got.next;
      continue;
    }
    return {
      ok: false,
      message: `Unexpected argument "${flag}"\n\n${EXPERIMENT_CLI_USAGE}`,
    };
  }

  if (!experimentId) {
    return { ok: false, message: `--id is required\n\n${EXPERIMENT_CLI_USAGE}` };
  }

  const resolvedStore = storeDir?.trim()
    ? storeDir.trim()
    : defaultExperimentStoreDir(cwd);

  if (command === "draft") {
    if (!researchQuestion || !researchQuestion.trim()) {
      return {
        ok: false,
        message: `draft requires --question <text>\n\n${EXPERIMENT_CLI_USAGE}`,
      };
    }
    return {
      ok: true,
      command: "draft",
      experimentId,
      researchQuestion: researchQuestion.trim(),
      storeDir: resolvedStore,
    };
  }

  if (researchQuestion !== undefined) {
    return {
      ok: false,
      message: `${command} does not accept --question\n\n${EXPERIMENT_CLI_USAGE}`,
    };
  }

  return {
    ok: true,
    command,
    experimentId,
    storeDir: resolvedStore,
  };
}

function formatIssues(issues: ExperimentValidationIssue[]): string {
  return issues.map((issue) => `  - ${issue.path || "(root)"}: ${issue.message}`).join("\n");
}

function formatStoreErr(err: ExperimentStoreErr): string {
  const lines = [`error: ${err.code}`, err.message];
  if (err.issues && err.issues.length > 0) {
    lines.push("issues:");
    lines.push(formatIssues(err.issues));
  }
  return lines.join("\n");
}

function runDraft(
  experimentId: string,
  researchQuestion: string,
  storeDir: string,
  io: ExperimentCliIo,
): number {
  const draft = createEmptyExperimentDraft(experimentId, researchQuestion);
  draft.missingInformation.push(
    "CLI draft — synthetic/local shell only; not field validation or operational evidence",
  );

  const preIssues = validateExperimentRecord(draft);
  if (preIssues.length > 0) {
    io.stderr("error: validation_failed");
    io.stderr("Draft factory produced an invalid record (A4):");
    io.stderr(formatIssues(preIssues));
    return 1;
  }

  const saved = saveExperimentRecord(draft, { storeDir });
  if (!saved.ok) {
    io.stderr(formatStoreErr(saved));
    return 1;
  }

  io.stdout(`ok draft`);
  io.stdout(`experimentId=${saved.value.experimentId}`);
  io.stdout(`path=${saved.value.path}`);
  io.stdout(`lifecycleStatus=draft`);
  io.stdout(`note=synthetic/local shell — create-only store`);
  return 0;
}

function runValidate(experimentId: string, storeDir: string, io: ExperimentCliIo): number {
  const loaded = loadExperimentRecord(experimentId, { storeDir });
  if (!loaded.ok) {
    io.stderr(formatStoreErr(loaded));
    return 1;
  }

  // loadExperimentRecord already re-validated; report status only.
  io.stdout(`ok valid`);
  io.stdout(`experimentId=${loaded.value.experimentId}`);
  io.stdout(`lifecycleStatus=${loaded.value.lifecycleStatus}`);
  io.stdout(`schemaVersion=${loaded.value.schemaVersion}`);
  io.stdout(`pathIndependence=${loaded.value.infrastructure.pathIndependence}`);
  return 0;
}

function runExport(experimentId: string, storeDir: string, io: ExperimentCliIo): number {
  const loaded = loadExperimentRecord(experimentId, { storeDir });
  if (!loaded.ok) {
    io.stderr(formatStoreErr(loaded));
    return 1;
  }

  // Refuse to emit if a second validation pass fails (defence in depth).
  const issues = validateExperimentRecord(loaded.value);
  if (issues.length > 0) {
    io.stderr("error: validation_failed");
    io.stderr("Stored record failed validateExperimentRecord; export refused");
    io.stderr(formatIssues(issues));
    return 1;
  }

  io.stdout(JSON.stringify(loaded.value, null, 2));
  return 0;
}

/**
 * Run the experiment CLI. Returns process exit code (0 ok, 1 operational, 2 usage).
 */
export function runExperimentCli(
  args: string[],
  options?: {
    io?: ExperimentCliIo;
    cwd?: string;
  },
): number {
  const io = options?.io ?? DEFAULT_IO;
  const cwd = options?.cwd ?? process.cwd();
  const parsed = parseExperimentCliArgs(args, cwd);
  if (!parsed.ok) {
    io.stderr(parsed.message);
    return 2;
  }

  if (parsed.command === "draft") {
    return runDraft(
      parsed.experimentId,
      parsed.researchQuestion,
      parsed.storeDir,
      io,
    );
  }
  if (parsed.command === "validate") {
    return runValidate(parsed.experimentId, parsed.storeDir, io);
  }
  return runExport(parsed.experimentId, parsed.storeDir, io);
}
