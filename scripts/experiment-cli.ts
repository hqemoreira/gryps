/**
 * Local experiment-record CLI (Batch 2.2).
 *
 * Synthetic/local only — no Neon, live AI, UI, or filesystem export paths.
 * Run: npx tsx scripts/experiment-cli.ts --help
 */
import { runExperimentCli } from "../lib/research/experiment-cli";

const code = runExperimentCli(process.argv.slice(2));
process.exit(code);
