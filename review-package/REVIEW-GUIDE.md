# Model v0.4 engine review guide

Proposed baseline: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-01**

This folder is a private, inspectable copy of the Model v0.4 scoring engine and the files required to install it and run the deterministic score test. File hashes, runtime versions, and the recorded command output are in `BASELINE.md`.

The development checkout was not edited to produce this folder. Scoring formulas were not changed. This guide does not grant permission to copy or send the folder. The repository `LICENSE` remains the licence of the original code.

## What this package contains

- The Model v0.4 engine: `lib/deterministic-score.ts`, `lib/model-constants.ts`, and the modules those files import (`lib/advisor-priorities.ts`, `lib/advisor-intelligence.ts`, `lib/evidence-model.ts`).
- The homepage regression input: `lib/hero-demo.ts`.
- The Advisor path and the second cap function, so a reviewer can read the split without running the application: `lib/scoring.ts`, `lib/signature-meta.ts`.
- Type-only neighbours required by `tsc`: `lib/resilience-colors.ts`, `lib/terrain-geometry.ts`.
- One EU-DEM extract: the Kittilä cell and its 40 rays in `lib/nordic-reference/elevation-samples.ts`, with attribution in `THIRD-PARTY-NOTICES.md`.
- The deterministic test: `scripts/verify-deterministic.ts`.
- `package.json`, `package-lock.json`, `tsconfig.json`, and the vendored MIT package `vendor/braces` (the lockfile uses `file:vendor/braces`).
- Methodology notes that describe the engine, the evidence vocabulary, and open questions. Two of those notes are shortened copies; see `BASELINE.md`.

## What this package does not contain

- The Next.js application (`app/`, `pages/`, components, routes). A production build is outside this baseline.
- `scripts/verify-terrain.ts` and the reference-scenario archive. `package.json` still names `test:terrain` because that script line is in the development `package.json`. The script file is absent. Terrain verification is future methodology work, not a supported command here.
- Ivalo samples, the Wikivoyage church coordinate, and the offshore factpage position and depth. Redistribution of those sources is not established. `docs/methodology/discrepancy-register.md` quotes the Ivalo centroid, so the register stays in the development checkout.
- Secrets (`.env`, `.env.local`), `node_modules`, portfolio screenshots, and a Git tag or commit of this baseline.
- A writer for `real_data_score`, stored Signature payloads, or a claim that a site’s connectivity was measured.

## Install and run

From this directory, with Node.js and npm. The recorded run used Node v24.15.0 and npm 11.12.1. `package.json` does not set an `engines` field.

```bash
npm ci
npm run test:score
npm run typecheck
```

`npm ci` installs from `package-lock.json` (426 packages on the recorded run, exit 0). `npm run test:score` executes `scripts/verify-deterministic.ts`. `npm run typecheck` executes `tsc --noEmit`.

Recorded `test:score` output:

```text
41 · D — maritime site at 71.0°N with Inmarsat Global Xpress — score 41 · D (Conditions: harsh, Mitigation: weak).
78 · B — mining site at 65.0°N with OneWeb + Iridium Certus — score 78 · B (Conditions: mild, Mitigation: strong).
46 · D — forestry site at 68.0°N with Starlink — score 46 · D (Conditions: harsh, Mitigation: weak).
95 · A — research site at 60.0°N with Starlink + OneWeb + Iridium Certus — score 95 · A (Conditions: mild, Mitigation: strong).
All deterministic sanity cases passed.
```

`typecheck` exited 0 with no diagnostic output. The lockfile warns that `braces` is vendored and npm reports 8 moderate advisories. This baseline does not run `npm audit fix`.

Supported checks for this identifier are `npm run test:score` and `npm run typecheck` after `npm ci`. Terrain tests and `npm run build` are not part of this baseline.

## Where the scoring implementation lives

| Concern                         | File                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Signature arithmetic            | `lib/deterministic-score.ts` — `scoreDeterministic`                                              |
| Maxima, grade table, model id   | `lib/model-constants.ts`                                                                         |
| Homepage input                  | `lib/hero-demo.ts` — `HERO_DEMO_INPUT`                                                           |
| Second cap, used by the Advisor | `lib/signature-meta.ts` — `applyHardRules`                                                       |
| Advisor entry                   | `lib/scoring.ts` — `scoreSite` / `scoreSiteSync`                                                 |
| Sanity ranges                   | `assertSanityCases` in `lib/deterministic-score.ts`, called by `scripts/verify-deterministic.ts` |
| Written description             | `docs/methodology/scoring-model-v0.4.md`                                                         |

`MODEL_VERSION` is `gryps-signature-v0.4`. `SCORING_ENGINE` is `deterministic-v0.4`. `METHODOLOGY_VERSION` (`v0.6`) is a documentation label. It does not select a formula.

Implemented behaviour below is what those functions do. Intended methodology, where it differs, is recorded as D-01 through D-13 and is not resolved here.

## Signature calculation

`scoreDeterministic` is the numeric authority.

1. Latitude defaults to 68.2 when missing or not a number. Longitude is not read.
2. Sector is normalised. Elevation is the input, otherwise a sector default (`mining` 350, `forestry` 200, and the other defaults in `DEFAULT_ELEVATION`).
3. Providers are distinct catalog ids. Duplicate ids, blanks, `none`, and unknown ids are dropped.
4. Site Conditions are `latitudePoints`, clamped to 0–20.
5. Mitigation is three remapped components, summed, maximum 80.
6. `applyCaps` may lower the sum. The result is clamped to 0–100 and rounded.

Homepage and the score test call `scoreDeterministic` only. They do not call `applyHardRules`.

## Component calculations

**Site Conditions, 0–20.** Latitude bands: ≤60 → 20, ≤65 → 16, ≤70 → 12, otherwise 8. Forestry with `elevation_m` < 300 subtracts 4. No other sector uses elevation. EU-DEM samples in this folder do not enter this term.

**Redundancy, raw then 0–35.** Zero providers → 0. One → 8. Two → 22, plus 6 when `hasOrbitMix` is true. Three or more → 28. `hasOrbitMix` is true when two orbit names are present, or when the LEO rows include both `broadband` and `narrowband`. Starlink + OneWeb is two LEO broadband ids: mix is false, raw is 22. Starlink + Iridium is broadband plus narrowband: mix is true, raw is 28. Remap: `round(raw × 35 / 30)`, clamped to 0–35.

The public methodology text describes an independent path as a different orbit, ground segment, or failure mode, and treats two terminals on one constellation as one path. The function has no ground-segment, failure-mode, or terminal field. That difference is D-01 and D-06.

**Catalog confidence, raw then 0–25.** Catalog values: OneWeb 85, Starlink 88, Iridium 90, Inmarsat 75, generic VSAT 65. GEO and latitude above 70: `min(catalog, round(catalog × 0.5))`. The following branch, GEO and latitude above 72 returning `min(40, catalog)`, never runs, because latitude above 72 already matched the first branch (D-03). The component is the mean of those values, `round(mean / 100 × 30)`, then `round(raw × 25 / 30)`, clamped to 0–25.

The composition label is “Provider / path independence”. The number is remapped catalog confidence. It does not read `hasOrbitMix`. That naming difference is D-11.

**Profile alignment, raw then 0–20.** Manual 15, remote-operated 11, mixed 8, autonomous 5, any other string 8. Remap: `round(raw × 20 / 15)`, clamped to 0–20. Criticality does not add or subtract points. It is used only in the caps.

## Hard-cap behaviour

`applyCaps` in `scoreDeterministic`:

- Safety-critical, autonomous, and fewer than two providers: if the sum is above 50, set 50 (`safety-critical-autonomous-no-redundancy`).
- Otherwise, safety-critical and exactly one provider: if the sum is above 60, set 60 (`safety-critical-single-provider`).
- Separately, latitude above 72 and every selected provider GEO: if the sum is above 45, set 45 (`geo-unusable-above-72n`).

`mixed` does not receive the engine cap at 50. Criticality `high` does not enter `applyCaps`.

`applyHardRules` runs only on `scoreSite` and `scoreSiteSync`. It caps the headline at 50 when criticality is safety-critical, autonomy is `autonomous` or `mixed`, and the setup counts as a single provider. It does not apply the GEO cap. It does not rewrite `score_composition.final_score`, `caps_applied`, or the summary string.

Checked case, recorded in the development register and not the homepage input: research, Starlink only, 60°N, autonomy `mixed`, criticality `safety-critical`. Engine headline 60 · C. `scoreSiteSync` headline 50 · D, while composition and summary still say 60 · C. That split is D-02. It is left open.

The GEO risk insert “GEO unusable above 72°N” does not run, because an earlier risk label already contains “GEO” (D-04). The cap at 45 still runs.

## Grade mapping

`gradeFromDeterministicScore`, matching `GRADE_BANDS`:

| Grade | Score |
| ----- | ----- |
| A     | ≥85   |
| B     | 70–84 |
| C     | 55–69 |
| D     | 40–54 |
| F     | <40   |

There is no grade E. The constants comment says the specification band E maps to F.

## Homepage regression example

`HERO_DEMO_INPUT` in `lib/hero-demo.ts`:

- latitude 67, longitude 26
- sector `mining`
- autonomy `remote-operated`
- criticality `high`
- providers `starlink`, `iridium`

The file comment says “dual independent LEO paths”. The object passed to the engine is those two catalog ids. Longitude is ignored. Criticality `high` adds no points and fires no cap. Mining elevation does not change Site Conditions.

Implemented arithmetic for this object:

| Component          | Calculation                                                                     | Points     |
| ------------------ | ------------------------------------------------------------------------------- | ---------- |
| Site Conditions    | 67 is in the ≤70 band                                                           | 12 / 20    |
| Redundancy         | two providers and a LEO broadband/narrowband mix: raw 28, `round(28 × 35 / 30)` | 33 / 35    |
| Catalog confidence | mean of 88 and 90 is 89; raw `round(26.7)` = 27; `round(27 × 25 / 30)`          | 23 / 25    |
| Profile alignment  | remote-operated raw 11; `round(11 × 20 / 15)`                                   | 15 / 20    |
| Total              | 12 + 33 + 23 + 15, no cap                                                       | **83 · B** |

On this baseline the staged module export was `{"score":83,"grade":"B",...}` with that input. 83 · B is a regression lock for this input object. It is a reproducible engine result. It is not a measurement of a mine, a network, or a place at 67°N 26°E.

In the development checkout, `scripts/verify-terrain.ts` asserts `HERO_DEMO_SCORE === 83`. That script is not in this package. The equality here was checked by importing `HERO_DEMO_SCORE` from the staged `lib/hero-demo.ts` after `npm ci`. The four sanity lines above are range-locked inside `assertSanityCases`, not equality-locked (D-08, D-13). Comments that say “expected ~35” and “expected capped ≤50” are not the values the functions return (41 and 46). The caps named in those comments do not fire, because both scores are already under the thresholds.

## Where the discrepancies are documented

D-01 through D-13 are open. This package does not choose the intended behaviour and does not edit the model to close them.

| Id   | Implemented behaviour that a reviewer should treat as source of truth                                           | Where the full note is                                           |
| ---- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| D-01 | Mix bonus is orbit names, or LEO broadband plus narrowband, and only at exactly two providers                   | Development `docs/methodology/discrepancy-register.md`           |
| D-02 | Engine caps and `applyHardRules` can publish two integers for one Advisor input                                 | Same register. Both functions are in this package                |
| D-03 | GEO confidence above 72°N uses the above-70 half-catalog branch                                                 | `effectiveConfidence`                                            |
| D-04 | The extra GEO risk line above 72°N is unreachable. The cap at 45 still runs                                     | `buildRisks` and `applyCaps`                                     |
| D-05 | Evidence chain steps cite `model-v03` while the catalog id is `model-v04`                                       | `lib/evidence-model.ts`                                          |
| D-06 | Path count is distinct catalog ids, not terminals                                                               | `parseProviders`                                                 |
| D-07 | Ivalo page label, stored centroid, and archived query differ in the sixth decimal                               | Development register only. Those coordinates are not copied here |
| D-08 | Sanity tests accept ranges. Printed scores are 41, 78, 46, and 95                                               | `assertSanityCases`                                              |
| D-09 | `real_data_score` is displayed from storage. This tree has no writer, and `scoreDeterministic` does not read it | Development application. Not in this package                     |
| D-10 | Example and database payloads are returned as stored. A missing `modelVersion` is labelled v0.4                 | Development application. Not in this package                     |
| D-11 | The 0–25 term is catalog confidence under a path-independence label                                             | `score_composition`                                              |
| D-12 | Bittimittari is attached when latitude is 55–72, without a country check                                        | `pickSources` in `lib/evidence-model.ts`                         |
| D-13 | Homepage 83 is equality-locked in the development terrain script. Other examples are range-locked               | This guide, and the development register                         |

`docs/methodology/model-development-decisions.md` lists questions for a later model. It does not set new weights.

## Why this package does not establish real-world connectivity resilience

The 0–100 result is a deterministic function of latitude band, sector, a forestry elevation demerit, catalog ids, autonomy, and the caps above. It does not ingest a live modem, a measured outage, a link budget, terrain clearance, or a throughput sample.

The Kittilä EU-DEM series is a stored 2026-11-26 hybrid surface snapshot, about 25 m, via OpenTopoData. It is not a bare-earth elevation model, not a live feed, and not an input to `scoreDeterministic`.

Catalog confidence is a fixed table, not observed availability. The homepage figure 83 · B is the regression value of one hard-coded input. Reference-scenario pages in the application withhold a 0–100 Signature. Those scenarios are not reproduced by the commands this baseline supports.

Passing `npm run test:score` and `npm run typecheck` shows that this copy of the engine installs and returns the recorded integers. It does not validate connectivity at a site.
