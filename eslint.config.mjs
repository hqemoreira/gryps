import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored patched third-party CJS (see vendor/braces/README.md).
    "vendor/**",
    // Frozen hashed engine-review baselines; do not lint or rewrite their copies.
    "review-package/**",
    "review-package-02/**",
    // Copied MapLibre worker bundles served from /public.
    "public/maplibre/**",
  ]),
  {
    rules: {
      // LocalStorage hydration patterns are intentional in this app
      "react-hooks/set-state-in-effect": "warn",
    },
  },
]);

export default eslintConfig;
