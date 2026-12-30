# Phase 3 release audit

Audit date: 2026-11-26. Current-checkout note: 2026-12-28. Current unissued permission target named in that audit: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02** in `review-package-02/`. SHA-256 of that baseline file: `01ca1f4cb59ad91c741442a7000ff8ecb4ebc83ba00404bd60a5e311b3c0585a`. REVIEW-01 in `review-package/` is historical and is not the drop. The sections before “Permission document” record that earlier package. Current `main` is `e4db083` and is not this hashed package. Do not treat this audit as a description of current Advisor caps or labels. See `phase-3-readiness.md`.

Scope: working tree on `main` at `dc73abc5e644bbe117e79b8b57733bf5e9f432b4`, plus uncommitted Phase 1–3 notes, plus `review-package/` and `review-package-02/` (untracked). `LICENSE` was not changed. No permission was granted. Nothing was committed, tagged, pushed, or sent.

Historical engine baseline: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-01**. Inventory and hashes: `review-package/BASELINE.md`. How to read that earlier engine copy: `review-package/REVIEW-GUIDE.md`. SHA-256 of that `BASELINE.md`, excluded from the table inside it: `b1bd89f54ed33b5790d8f5bf33ca2cd0d07b990546cf18a9b4e6ee6ddaf08310`.

## Engine baseline status

`review-package/` is a source copy of the scoring engine and its install closure. Development files were not edited to produce it. Model v0.4 formulas were not changed.

A clean `npm ci` in that directory (Node v24.15.0, npm 11.12.1) added 426 packages and exited 0. `npm run test:score` exited 0 and printed 41 · D, 78 · B, 46 · D, 95 · A, then “All deterministic sanity cases passed.” `npm run typecheck` exited 0. The staged homepage export is 83 · B for latitude 67, longitude 26, mining, remote-operated, criticality high, providers `starlink` and `iridium`.

Those two commands are the supported checks for this identifier. `node_modules`, `.next`, and `tsconfig.tsbuildinfo` are verification artefacts, not baseline files.

Formula files in the package match HEAD. Two uncommitted development changes are inside the package and are named in `BASELINE.md`: EU-DEM wording in `lib/evidence-model.ts`, and the `test:terrain` script line in `package.json`. The terrain script file was not copied.

## What remains for a full methodology review

The items below are the remaining methodology-review work. They are outside the engine baseline. They are not failures of `GRYPS-MODEL-v0.4-ENGINE-REVIEW-01`.

**Third-party source clearance.** EU-DEM v1.1 in REVIEW-01 is the Kittilä cell and 40 rays only, with `review-package/THIRD-PARTY-NOTICES.md` (source, adaptation by rounding to 0.1 m, no EU endorsement, produced with European Union funding, hybrid surface snapshot of 2026-11-26). REVIEW-02 does not contain those sample values. `vendor/braces` is MIT, notice in `vendor/braces/LICENSE`. Still unresolved for any wider drop: OpenStreetMap ODbL for the Ivalo centroid and rays, Wikivoyage CC BY-SA for the church coordinate, and the Norwegian Offshore Directorate factpage licence for the offshore position and depth. The proprietary `LICENSE` still requires written permission before anyone copies or distributes GRYPS code. This audit does not grant that permission and is not a legal opinion.

**Reference-scenario reproducibility.** The three Nordic reference scenarios, their coordinates, and their Site Conditions results stay in the development checkout. This package does not reproduce them. D-07 (Ivalo label, centroid, and query string) stays open in `docs/methodology/discrepancy-register.md`, which was not copied because it quotes the centroid.

**Terrain verification.** `npm run test:terrain` is not a supported command of this package. `package.json` names the script because the working tree does. `scripts/verify-terrain.ts` was withheld with the series it asserts. A later methodology review can run that command in a checkout that already holds those files.

**Full application review, if required.** The Next.js application, Advisor routes, stored signatures, and `real_data_score` display are not in this package. D-02 can already be read here, because both cap functions were copied. D-09 and D-10 need the application and stored payloads. `npm run build` is not a supported check: this folder has no `app` or `pages` directory.

D-01 through D-13 remain open. This baseline documents implemented behaviour and does not close them.

## Permission document

The unissued permission refers only to **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02** in `review-package-02/`. Inventory: `review-package-02/BASELINE.md`. SHA-256 of that file: `01ca1f4cb59ad91c741442a7000ff8ecb4ebc83ba00404bd60a5e311b3c0585a`.

GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 remains in `review-package/` with the Kittilä extract unchanged (`ae87625634a821cccc40b6fad6b32af28aa2469f8b8bfc93692f2f79ff882ee0`). That folder is not the permission target.

The template is `docs/methodology/phase-3-engine-review-permission-template.md`. It grants nothing. Four supplementary documents are annexes outside the hashes: the assessment framework, the blank questionnaire, the empty findings register, and the Model v0.5 entry criteria. The full discrepancy register is not included.

No EU-DEM sample values are in REVIEW-02. Catalog sentences that name EU-DEM remain inside the copied `lib/evidence-model.ts`. They are not a raster extract. `vendor/braces` remains MIT.

## Recommendation

REVIEW-02 is a reproducible Model v0.4 engine baseline for `npm ci`, `npm run test:score`, and `npm run typecheck`, including the 83 · B homepage regression. It does not support terrain tests, reference-scenario reproduction, or a production build.

It is not a release and not a distribution. Sending it still requires a signed permission under `LICENSE`. A full methodology review still needs third-party clearance for the withheld sources, reference-scenario reproducibility, terrain verification, and a full application review if one is required. Those are not failures of this engine package.

Last updated: 2026-11-26.
