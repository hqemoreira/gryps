# Phase 3 review permission plan

Status: proposal for the copyright holder. Not a legal opinion. Not an issued licence. Not a grant to any reviewer.

Date: 2026-11-26. The unissued permission now refers only to **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**.

`LICENSE` was not changed. No reviewer has been contacted. The unsigned wording is `phase-3-engine-review-permission-template.md`. That template grants nothing until the holder signs it.

## Scope of this permission

The drop would be the folder `review-package-02/`, identified by `review-package-02/BASELINE.md`. SHA-256 of that inventory file: `01ca1f4cb59ad91c741442a7000ff8ecb4ebc83ba00404bd60a5e311b3c0585a`.

It is not permission for the rest of the repository, the reference-scenario archive, the terrain script, the application, or the full discrepancy register.

GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 in `review-package/` is a historical proposed baseline. It still contains the Kittilä EU-DEM extract. This permission does not cover that folder and does not replace its inventory.

An earlier draft of this plan listed a wider tree, and a later draft offered a choice between clearing that Kittilä extract and building a package without it. The package without the extract now exists as REVIEW-02. The wider list and the REVIEW-01 choice are withdrawn from this permission.

## What the licence still requires

`LICENSE` names Henrique Moreira as copyright holder, all rights reserved. It allows viewing, forking in order to submit pull requests or issues, and running code the reader already has for personal, non-commercial evaluation. Copying or distributing the code needs explicit written permission. Handing a reviewer this folder is distribution. `LICENSE` does not already authorise that handover. Methodology notes have no separate licence.

## What REVIEW-02 contains

Scoring sources, the deterministic test, `package-lock.json`, `tsconfig.json`, vendored `vendor/braces`, and methodology notes. No elevation sample file. No TypeScript import of an elevation archive. Supported checks already run: `npm ci`, `npm run test:score`, and `npm run typecheck`. Homepage regression 83 · B. Node v24.15.0, npm 11.12.1.

`npm run test:terrain`, reference-scenario reproduction, and `npm run build` are not supported.

HEAD named in the baseline: `dc73abc5e644bbe117e79b8b57733bf5e9f432b4`. No tag and no commit of the package. Uncommitted development changes inside it: EU-DEM catalog wording in `lib/evidence-model.ts` (not sample values), and a `test:terrain` script line whose script file is absent. Current-checkout note, 2026-12-28: repository HEAD is now `95f4036`. This plan still describes the unissued REVIEW-02 drop, not current `main`.

## Third-party material

| Material                                                      | In REVIEW-02?                                                                                             | What this permission must not assume                                                    |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| EU-DEM sample values                                          | No. The 83-location archive stays in the development checkout. The Kittilä subset stays only in REVIEW-01 | That signing this permission redistributes those values. It does not include them       |
| Catalog sentences in `lib/evidence-model.ts` that name EU-DEM | Yes, as copied GRYPS source. The score does not read an archive                                           | That those sentences are a copy of the raster or a decision about EU-DEM redistribution |
| `vendor/braces`                                               | Yes                                                                                                       | That its MIT licence, copyright Jon Schlinkert, applies to GRYPS                        |
| Packages from `npm ci`                                        | Installed by the reviewer, not forwarded as `node_modules`                                                | That a zip of `node_modules` is covered                                                 |
| OpenStreetMap, Wikivoyage, factpage figures                   | No                                                                                                        | That they are included by silence                                                       |

## Annexes, outside the hashes

These four files are separate unversioned review materials. `BASELINE.md` does not list them. A signed permission covers an annex only if the template still lists that line:

- `docs/methodology/phase-3-review-assessment-framework.md`
- `docs/methodology/phase-3-reviewer-questionnaire.md`
- `docs/methodology/phase-3-review-findings-register.md` (empty)
- `docs/methodology/model-v0.5-entry-criteria.md`

`docs/methodology/discrepancy-register.md` is not an annex. D-07 quotes an OpenStreetMap centroid. `REVIEW-GUIDE.md` in the package summarises D-01 through D-13 without that centroid.

## Not ready to send

The holder still has to name the reviewers, set the start and expiry dates, and sign. This file does not do that.

Last updated: 2026-11-26.
