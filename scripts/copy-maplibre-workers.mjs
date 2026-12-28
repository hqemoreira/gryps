/**
 * Serve MapLibre's worker from /public so Next/Turbopack does not rewrite
 * import.meta.url into a missing sibling chunk path.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(dirname(require.resolve("maplibre-gl/package.json")), "dist");
const outDir = join(root, "public", "maplibre");
const files = ["maplibre-gl-worker.mjs"];

mkdirSync(outDir, { recursive: true });

for (const file of files) {
  const source = join(dist, file);
  if (!existsSync(source)) {
    throw new Error(`Missing MapLibre worker asset: ${source}`);
  }
  copyFileSync(source, join(outDir, file));
}
