# GRYPS-MODEL-v0.4-ENGINE-REVIEW-02

Engine-only baseline. No EU-DEM sample values are included. No Git tag was created. No commit was created. This file is the inventory.

Historical baseline GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 remains in `review-package/` and is not modified by this identifier. REVIEW-01 includes `lib/nordic-reference/elevation-samples.ts` (Kittilä cell and 40 rays, SHA-256 `ae87625634a821cccc40b6fad6b32af28aa2469f8b8bfc93692f2f79ff882ee0`). This package does not.

SHA-256 below covers every file in `review-package-02/` except this file and except `node_modules`, `.next`, and `tsconfig.tsbuildinfo`. Those three are install or compiler artefacts and are not baseline contents. The hash of this file is recorded in `docs/methodology/phase-3-release-audit.md` after the file was written.

## Relationship to the repository

| Item                   | Value                                                  |
| ---------------------- | ------------------------------------------------------ |
| Branch                 | `main`                                                 |
| HEAD                   | `dc73abc5e644bbe117e79b8b57733bf5e9f432b4`             |
| HEAD subject           | Merge branch `ui/prototype-status-chip`                |
| Tag                    | none created                                           |
| Commit of this package | none                                                   |
| Predecessor            | GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 in `review-package/` |

Engine formula files match HEAD and match REVIEW-01: `lib/deterministic-score.ts`, `lib/scoring.ts`, `lib/model-constants.ts`, `lib/hero-demo.ts`, `lib/signature-meta.ts`, `lib/advisor-priorities.ts`, `lib/advisor-intelligence.ts`, `lib/resilience-colors.ts`, `lib/terrain-geometry.ts`, `scripts/verify-deterministic.ts`, `package-lock.json`, `tsconfig.json`, `vendor/braces/`.

Uncommitted development changes copied into this package:

- `lib/evidence-model.ts` differs from HEAD in user-facing EU-DEM catalog wording. The score formula is unchanged. The package copy matches the working tree (`4361232c77abd86ba6a1d67145407d6fcac79c3d35d369cf0a094e02c0dd0f67`). Those sentences name the dataset. They are not sample values.
- `package.json` differs from HEAD by one script line, `"test:terrain": "npx --yes tsx scripts/verify-terrain.ts"`. The script file was not copied. The package copy matches the working tree (`cfc1f1f5ba6ba496c9b118b5ac894af502e0d7a7081b3dcf0a37e39a54769947`).

Package-only text, not the same bytes as the development tree:

- `README.md`, `THIRD-PARTY-NOTICES.md`, `REVIEW-GUIDE.md`, this file.
- `docs/methodology/scoring-model-v0.4.md` drops one sentence of reference coordinates. Same bytes as REVIEW-01.
- `docs/methodology/reproducibility-and-versioning.md` states that the 83-location archive (82 WGS84 strings and one ED50 string) is the development file, that REVIEW-01 held only the Kittilä subset, and that this package contains neither.

No TypeScript file in this folder imports an elevation archive. `scoreDeterministic` does not read one.

The discrepancy register, reference scenarios, terrain script, and application were not copied.

## What this package does not support

`npm run test:terrain`, reference-scenario reproduction, and `npm run build` are not checks of this identifier. The folder has no elevation samples, no reference pages, and no `app` or `pages` directory.

## Runtime and results

Recorded 2026-11-26 in this directory, after confirming `node_modules` was absent and running a clean install.

| Tool    | Version  |
| ------- | -------- |
| Node.js | v24.15.0 |
| npm     | 11.12.1  |

`npm ci` exit 0. npm printed `Unknown env config "devdir"`, the deprecation of `node-domexception@1.0.0`, `added 426 packages, and audited 428 packages in 57s`, and `8 moderate severity vulnerabilities`. `npm audit fix` was not run. `package-lock.json` was not modified.

`npm run test:score` exit 0:

```text
41 · D — maritime site at 71.0°N with Inmarsat Global Xpress — score 41 · D (Conditions: harsh, Mitigation: weak).
78 · B — mining site at 65.0°N with OneWeb + Iridium Certus — score 78 · B (Conditions: mild, Mitigation: strong).
46 · D — forestry site at 68.0°N with Starlink — score 46 · D (Conditions: harsh, Mitigation: weak).
95 · A — research site at 60.0°N with Starlink + OneWeb + Iridium Certus — score 95 · A (Conditions: mild, Mitigation: strong).
All deterministic sanity cases passed.
```

`npm run typecheck` (`tsc --noEmit`) exit 0, no diagnostics.

Homepage regression, imported from the staged `lib/hero-demo.ts`:

```json
{
  "score": 83,
  "grade": "B",
  "input": {
    "lat": 67,
    "lng": 26,
    "sector": "mining",
    "autonomy": "remote-operated",
    "criticality": "high",
    "providers": ["starlink", "iridium"]
  }
}
```

83 · B matches the implemented sum 12 + 33 + 23 + 15. Interpretation is in `REVIEW-GUIDE.md`.

## File inventory and SHA-256

```text
86b7adaf6af8f688d1fe58b8a3ebbb098562724d55ce6fbb0ab545e0c40009e3  docs/methodology/evidence-classification.md
35e09a7a6e3d952f09b4be78536127554b43442c482eff6f6caa27a43c42bffd  docs/methodology/future-assessment-design-brief.md
73e8901f6486d465bfcccd25ca5373a1fc571e8083b6f947358c9ed8313d03c4  docs/methodology/model-development-decisions.md
da3e5e71d2da2fc6c1768a96f2b6082be15ac3d207965148f91484217084ca30  docs/methodology/open-methodology-governance.md
db171f358b302ea7a0f416435f0d060f180c904b243fb5aca299dcc69cd56e3d  docs/methodology/reference-scenario-schema.md
20db470398b07b91f6d42e791b2cac29279a2086e881d1de87e1b4570e29aa44  docs/methodology/reproducibility-and-versioning.md
8fd40e623d05c4d022f82328f56663327a5fce8795458d85b9bf30c8c0be165e  docs/methodology/scoring-model-v0.4.md
8a9206da7fa537bd8150727c80c74353e0b6e705d3f69590e5b5f300ac3d436b  lib/advisor-intelligence.ts
732c008039125e5e5c003c9e992f8ec64451d9e467c5e0558342d7dcd396ac91  lib/advisor-priorities.ts
f2a9f05e6b237b83fbf637b7644aaf01c1e06f3c093b90d5bf67bc60ad09bc0b  lib/deterministic-score.ts
4361232c77abd86ba6a1d67145407d6fcac79c3d35d369cf0a094e02c0dd0f67  lib/evidence-model.ts
520ff9bef2b5138649937d5a2ffba1884f91a539b29c1c340e22a9619c0a490a  lib/hero-demo.ts
12e892c200742767b0933364684e7530bcef663f740540eef813d2ecfe7f2b93  lib/model-constants.ts
20ea5ff6493dfdb06a8bf348ad225ec056ec7c6c2bfce40917ca7080befa3481  lib/resilience-colors.ts
049e2ddd0b3d973cc3dd4aeac98aa4ab874ae9d3a6514a5dc4c086053ee23255  lib/scoring.ts
59ae3e9a678ed7fa33217368ecac1b7cf0eb2cef9eca5a033dfb97afa8b96655  lib/signature-meta.ts
e731f2bce142ea234785fd167b31d66a7674238c51163f3f230b9c3a504fc7c5  lib/terrain-geometry.ts
28a4142b935297f3e01ae833dacb2a788b22745b231a3257136de69916ea3ef6  package-lock.json
cfc1f1f5ba6ba496c9b118b5ac894af502e0d7a7081b3dcf0a37e39a54769947  package.json
3eafc5cdba6c188fb391543bc9caf2d7dc8de3f537e1d8587be932babcc67157  README.md
64a28b19be8915a267ea11a0589b80108179b18367a2a505e6986cab2e83a446  REVIEW-GUIDE.md
136daf41af8426981feb9bd1ddd326e39a5ec8abad0751f1a3b1a44177719892  scripts/verify-deterministic.ts
618c10a9585fdf9ec74d87e29a2c2234372276d6814813ccbab3f7c9b3897987  THIRD-PARTY-NOTICES.md
be18523b23b78b6e1a876ddd107d330f0168bddf09d751b57e0b5edce69c66f3  tsconfig.json
332ea07c7b006361aad12aa994ca75dc1db8e8382b884909e2f38f10b85c88a4  vendor/braces/index.js
35bdd8a44339719441900fb50fbefc5e2dca1ca662cbaed7a687de842c8b70f2  vendor/braces/LICENSE
3d8436352105f5b34713db9531727eebb388f1271c4a76fe622e5be6ba3dcb6f  vendor/braces/package.json
47ea8c84d3d6fb966add9268a843a555db7050f4ff7f14128efc19329df48da6  vendor/braces/README.md
f987c3855a57ea8e60fe853d000ad9d36b91861a130384d58a985ebb30e8c77f  vendor/braces/lib/compile.js
88f50a8e5b03dab732e70d2e75d7b423d2a4026e4803cfe80fb589ca8b5e63c1  vendor/braces/lib/constants.js
60be40a143e9628b53b8f487966b9a10e5edd21c6827e1f36c342358a545e462  vendor/braces/lib/expand.js
7dc55a4f2d1991e4b832479e756616c879aeeba6bf10093bc147396fb922dcdc  vendor/braces/lib/parse.js
9d7fd5dc1b6268ab8a57beee640525832796bb8b618cbfbc7dc8acdf3254b196  vendor/braces/lib/stringify.js
b5a7596aa67730412b3c029ef09e84e6b67b8e445cffd35d1d295549c89066c7  vendor/braces/lib/utils.js
```
