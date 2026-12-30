# Phase 3 review assessment framework

Status: preparation for independent scrutiny. Review has not started. No reviewer has been contacted. This file does not grant permission to copy or receive the package.

Date: 2026-11-26.

Baseline under review: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**. Historical baseline GRYPS-MODEL-v0.4-ENGINE-REVIEW-01, in `review-package/`, is not the package under review. It still contains a Kittilä EU-DEM extract. This framework does not authorise that folder.

GRYPS is a proprietary, non-commercial research prototype. This framework asks reviewers to criticise Model v0.4. It does not ask them to approve it, and it does not select a Model v0.5 architecture, weight, cap, or formula.

## Review object

The numeric authority is `lib/deterministic-score.ts` (`scoreDeterministic`), with constants in `lib/model-constants.ts`. On current `main`, `scoreSite` publishes that integer. REVIEW-02 still contains the older `applyHardRules` rewrite. Written arithmetic is `scoring-model-v0.4.md`. Mismatches are `discrepancy-register.md`. The engine-package reading guide is `review-package-02/REVIEW-GUIDE.md`. Hashes and the recorded test run are `review-package-02/BASELINE.md`. SHA-256 of that baseline file: `01ca1f4cb59ad91c741442a7000ff8ecb4ebc83ba00404bd60a5e311b3c0585a`. Current `main` is `e4db083` and is not that hashed package.

`METHODOLOGY_VERSION` (`v0.6`) is a documentation label. It does not change the arithmetic. `MODEL_VERSION` is `gryps-signature-v0.4`. `SCORING_ENGINE` is `deterministic-v0.4`.

The four new review documents in `docs/methodology/` are not inside the hashed engine package. Adding them to `review-package-02/` would change that baseline. They stay in the development checkout until the copyright holder decides what may be sent.

## How a review uses this framework

Work through areas A–F. Record answers in `phase-3-reviewer-questionnaire.md`. Transfer only statements a reviewer actually made into `phase-3-review-findings-register.md`. Leave the register empty until then.

Severity, used the same way on the questionnaire and the register:

| Severity | Meaning                                                                                                                                                                             |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Critical | A competent reader can take a model output for a measurement of connectivity, safety, or availability, or two published figures for one run contradict each other without a warning |
| Major    | The method cannot be checked, a core concept has no definition that matches an input, or a weight or cap is doing work the evidence does not support                                |
| Moderate | A label, default, or archive gap misleads if left implicit, and disclosure would contain the harm                                                                                   |
| Minor    | Wording, comment, or test-bound looseness that does not change the claim once the implemented behaviour is stated                                                                   |

A reviewer may reject the whole scoring approach. That rejection is a valid outcome of area A and area F. Later areas may then be answered “not applicable”.

## Implemented behaviour the review treats as fact

`scoreDeterministic` adds Site Conditions (0–20) and three Mitigation terms (maximum 35 + 25 + 20), then `applyCaps`, then clamps to 0–100 with `Math.round`.

- Latitude: ≤60 → 20, ≤65 → 16, ≤70 → 12, otherwise 8. Missing or non-numeric latitude becomes 68.2. Longitude is ignored. Forestry and elevation below 300 m subtracts 4. No other sector uses elevation. EU-DEM does not enter the sum.
- Redundancy counts distinct catalog ids: 0, 8, 22, or 28. Exactly two ids gain +6 raw points when `hasOrbitMix` is true. Mix means two orbit names, or LEO broadband together with LEO narrowband. Starlink + OneWeb does not mix. Starlink + Iridium does. Three or more ids stay at raw 28 with no mix bonus. Remap is `round(raw × 35 / 30)`.
- The 0–25 term is the mean of fixed catalog confidences (OneWeb 85, Starlink 88, Iridium 90, Inmarsat 75, generic VSAT 65), with GEO above 70°N replaced by `min(catalog, round(catalog × 0.5))`. The GEO branch written for latitude above 72°N does not run. On current `main` the interface label is “Provider catalog confidence”. REVIEW-02 still says “Provider / path independence”. Remap is `round(raw × 25 / 30)`.
- Autonomy raw points: manual 15, remote-operated 11, mixed 8, autonomous 5, any other string 8. Remap is `round(raw × 20 / 15)`.
- Criticality `high` and `standard` do not change points. `safety-critical` can trigger a cap.
- `applyCaps`: safety-critical and autonomous and fewer than two providers, cap 50; otherwise safety-critical and exactly one provider, cap 60; and, separately, latitude above 72 with only GEO providers, cap 45.
- On current `main`, the checked mixed case publishes 60 · C on the Advisor headline, summary, and composition (D-02 owner decision). REVIEW-02 still contains the older split: engine 60 · C and Advisor headline 50 · D.
- Grades: A ≥85, B 70–84, C 55–69, D 40–54, F <40. There is no grade E.
- Homepage regression input in `lib/hero-demo.ts`: latitude 67, longitude 26, mining, remote-operated, criticality high, providers `starlink` and `iridium`. Result 12 + 33 + 23 + 15 = 83 · B. The file comment says “dual independent LEO paths”. The object passed to the engine is two catalog ids.

The same inputs produce the same score. That reproducibility is a property of the function. It is not evidence that a site’s connectivity was measured.

## Limits that stay in force during review

- 83 · B is a regression result for one hard-coded input object. It is not the resilience of a mine at 67°N 26°E.
- Reference pages withhold a 0–100 Signature. Their Site Conditions figures are engine latitude bands. Those pages and `npm run test:terrain` are outside the engine package.
- Catalog integers are untraced heuristics. Backup notes that say “seconds–minutes” are model text.
- `real_data_score` has no writer in this repository. Leftover signature pages and the map payload no longer publish it (D-09).
- Some stored Research Library bodies are labelled v0.4 without a v0.4 computation (D-10).
- Passing `npm run test:score` shows that the recorded integers return. It does not validate operational resilience.
- Candidate dimensions and the four unselected presentation forms in `future-assessment-design-brief.md` are material for criticism. None is an approved successor.

## Discrepancies the review must keep visible

D-01 through D-13 have not been independently assessed. Owner decisions on current `main` closed D-01 labels and the D-02 split. This framework does not treat those decisions as reviewer findings. Full text: `discrepancy-register.md`. Short form, safe to read without the withheld coordinates: `review-package-02/REVIEW-GUIDE.md`. The register itself is not in the engine package, because D-07 quotes an OpenStreetMap centroid.

| Id   | Implemented fact the reviewer should test against the notes                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-01 | Mix bonus is orbit names, or LEO broadband plus narrowband, only at exactly two ids. No ground segment or failure mode                                                        |
| D-02 | Current `main` publishes one engine integer. REVIEW-02 can still publish two integers for one Advisor input                                                                   |
| D-03 | GEO confidence above 72°N uses the above-70 half-catalog branch                                                                                                               |
| D-04 | The extra GEO risk line above 72°N does not run. The cap at 45 does                                                                                                           |
| D-05 | Evidence-chain steps cite `model-v03`. The catalog id is `model-v04`                                                                                                          |
| D-06 | Path count is distinct catalog ids, not terminals                                                                                                                             |
| D-07 | Ivalo page label, stored centroid, and archived query differ in the sixth decimal. Coordinates stay in the development register                                               |
| D-08 | Sanity tests accept ranges. Printed scores are 41, 78, 46, and 95. Comments that say “~35” and “capped ≤50” are not those results                                             |
| D-09 | `real_data_score` has no writer in this repository and is not an input to `scoreDeterministic`                                                                                |
| D-10 | Stored example and database payloads are not recomputed. A missing `modelVersion` is shown as v0.4                                                                            |
| D-11 | The 0–25 term is catalog confidence. Current `main` labels it that way. REVIEW-02 still uses a path-independence label                                                        |
| D-12 | Bittimittari is attached for latitude 55–72 with no country check                                                                                                             |
| D-13 | Homepage 83 is equality-checked in the development terrain script. Other pedagogical scores are range-locked. The engine package reproduces 83 by importing `HERO_DEMO_SCORE` |

## A. Conceptual validity

Judge whether the published object is satellite connectivity resilience or a narrower proxy, whether the dimensions are the right concepts, what is missing, and whether the words match the inputs.

The running object is a sum of a latitude band, a forestry elevation step, a count of catalog ids, a catalog-confidence mean, and an autonomy label, then caps. Environmental exposure, architecture, catalog heuristics, and an operator’s self-label are one integer. Evidence-panel confidence (20–92, then ±3 / ±6 / ±10) sits beside that integer and is not added.

A sound assessment names which claims the words “resilience”, “independent paths”, “Site Conditions”, and “mitigation” make, and which of those claims have an input. Missing ideas already visible in the design brief — shared ground segment, power, backhaul, terminal, radio performance, weather — are absences. The review records whether those absences make the current name untenable. It does not fill them with a new term that has no input.

## B. Scoring validity

Judge the component formulas, the remaps onto 35, 25, and 20, the layer sizes 20 and 80, the caps at 50, 60, and 45, and the grade cuts at 85, 70, 55, and 40.

The remaps exist so earlier raw scales land on the v0.4 maxima. The catalog comment says the confidence weight was calibrated so a dual-LEO mining case is about 78 and a three-provider research case is about 85. Those sentences describe the current numbers. They are not an external justification. The catalog integers 85, 88, 90, 75, and 65 have no archived derivation.

A sound assessment says which transformations are bookkeeping and which are presented as physical or operational facts. It also tries to find two architectures a reader would treat as different that the function scores alike, and two that the function separates for a reason the reader rejects. Provider count, the mix bonus, and the confidence mean can move the integer without a shared-failure analysis. The review may conclude that similar scores are misleading. It may also conclude that the integer is only a coded form of the inputs and that the harm is in the name. Either conclusion is in scope. A replacement formula is not.

## C. Architecture and redundancy

Judge whether distinct catalog ids represent redundancy, whether orbit class or LEO broadband-plus-narrowband represents path independence, what else would be required to speak about shared failure, and how an unknown dependency should appear.

Implemented representation: one path is one catalog id after duplicate removal (D-06). Independence, as far as the score moves, is `hasOrbitMix` on the redundancy term only (D-01). The component that carries the independence label does not read that function (D-11). Unknown providers are an empty list, which scores as zero documented paths inside the engine. Reference pages withhold the resulting total. The homepage sample does not withhold it, because its providers are filled in by the demo.

A sound assessment states the smallest set of facts — provider, constellation, gateway, power, backhaul, terminal, spectrum, operational duty — without which an independence claim is unwarranted. It states how each unknown cell should be shown. Scoring the unknown as zero, hiding the total, and printing “unknown” are different acts. This framework does not pick one for a later model.

## D. Evidence quality

Judge the evidence classes, the risk of reading catalog confidence as operational evidence, whether provenance is visible, and what minimum evidence would be required before a resilience figure is published.

The written classes are in `evidence-classification.md`: public-source fact, direct measurement, derived calculation, model output, assumption, illustrative architecture, unknown. Phase 1 pages use a matching set of labels. The engine’s own provenance flag is narrower: `operator-reported` only when free text is set and the provider id list is empty; otherwise `catalog`.

Points of strain already recorded, for the reviewer to accept or reject:

- Catalog confidence is a model constant. The 0–25 label can be read as evidence about the path (D-11).
- `real_data_score` still has no writer in the tree. Leftover signature pages and the map payload no longer publish that column (D-09).
- Chain steps cite a source id that is not in the catalog (D-05).
- Bittimittari is selected by a latitude window (D-12).
- Missing latitude and omitted forestry elevation are silent defaults. Illustrative architecture is specified not to be passed as `providers`. The reference pages follow that rule. The homepage demo passes catalog ids that are not a surveyed site.

A sound assessment separates “enough to publish a latitude band” from “enough to publish a 0–100 resilience figure”. It may set that bar above anything this prototype currently holds. No measurement campaign is in the reference set.

## E. Reproducibility and implementation

Judge whether the code and the notes describe the same behaviour, whether the deterministic outputs can be rerun, whether the two cap paths are consistent, and whether D-01 through D-13 are documented well enough to review.

Engine-package checks that have been run, and that a permitted reviewer can rerun, are `npm ci`, `npm run test:score`, and `npm run typecheck`, plus the import of `HERO_DEMO_SCORE` (83 · B). Node v24.15.0 and npm 11.12.1 were the recorded runtime. `package.json` has no `engines` field. `npm run test:terrain` and `npm run build` are not supported by that package. Reference-scenario reproduction, terrain verification, and a full application review remain methodology work outside the engine baseline. Their absence is not an engine-test failure.

A sound assessment checks each discrepancy against the function, adds any mismatch the register missed, and says if a row is not a mismatch. It treats the sanity ranges (D-08, D-13) as a reproducibility limit: the tests can pass while 41 and 46 move inside the allowed span. It treats D-02 as an implementation fact of the object under review. On current `main` that fact is one published integer. On REVIEW-02 it is the older split. Neither is a Model v0.5 policy.

## F. Research direction

Judge what a later model should retain, revise, or remove, and what must be investigated before any Model v0.5 design.

This area records reviewer judgement. It does not record a GRYPS decision. Retain, revise, and remove are recommendations a reviewer may make. They become entry material for `model-v0.5-entry-criteria.md` only after the holder has the review in hand. The design brief’s seven candidate dimensions and four presentation forms (single composite, separate dimension scores, profile without a composite, composite plus an independent evidence indicator) may be criticised, rejected, or left open. Selecting one of them in the questionnaire does not adopt it.

Investigation that is already posed, and that the review may add to or strike, includes: a definition of one path that names a real input; the origin or the retirement of the five confidence integers; a reason that distinguishes the 70°N and 72°N rules; a rule for missing latitude and missing architecture; and a protocol that says what external agreement would mean. No agreement threshold is set here.

## What this framework does not authorise

- A change to Model v0.4 or to reference-scenario data.
- The start of Model v0.5. Entry conditions are in `model-v0.5-entry-criteria.md`. None are met by writing this file.
- Contact with a reviewer, or transmission of `review-package-02/`.
- A reading of 83 · B, a grade letter, or a passing test as operational resilience.

Permission to share the package is a separate holder decision. The blockers are stated in the completion note for this preparation and in `phase-3-review-permission-plan.md` and `phase-3-release-audit.md`. This framework does not issue that permission.

Last updated: 2026-11-26.
