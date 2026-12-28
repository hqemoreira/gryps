# Phase 3 readiness

Status: package drafted. External review has not started and has not been completed.

Date: 2026-11-26.

## Documents available

| Document                                              | Role for a reviewer                          |
| ----------------------------------------------------- | -------------------------------------------- |
| `docs/methodology/phase-3-review-package.md`          | Entry point. Read this first                 |
| `docs/methodology/phase-1-closure.md`                 | What the three reference scenarios contain   |
| `docs/methodology/scoring-model-v0.4.md`              | What Model v0.4 computes                     |
| `docs/methodology/evidence-classification.md`         | How statements are classed                   |
| `docs/methodology/reference-scenario-schema.md`       | Proposed record shape. Not implemented       |
| `docs/methodology/reproducibility-and-versioning.md`  | What must be archived to rerun a figure      |
| `docs/methodology/open-methodology-governance.md`     | Principles. Licence not changed              |
| `docs/methodology/discrepancy-register.md`            | D-01 through D-13. Unresolved                |
| `docs/methodology/model-development-decisions.md`     | Questions before any later model. No weights |
| `docs/methodology/future-assessment-design-brief.md`  | Candidate dimensions. Not approved           |
| `docs/reference-scenarios/`                           | Source notes for the three places            |
| `lib/deterministic-score.ts`                          | Scoring authority                            |
| `lib/nordic-reference/` and `lib/terrain-geometry.ts` | Reference figures and archived elevations    |

The in-app page `/methodology` is a shorter public explainer. Where it disagrees with the engine, the engine is the authority for numbers and the discrepancy register records the mismatch. Reviewers should not be told that the page and the code already match.

## Known discrepancies to disclose with the package

Do not present these as solved.

- D-01, D-06, D-11. “Independent path” in prose and labels is not the function `hasOrbitMix`, and the 0–25 term is catalog confidence.
- D-02. Advisor headline and composition can disagree (50 · D beside a summary of 60 · C) for mixed, safety-critical, single provider. Homepage 83 does not use that input.
- D-03, D-04. Dead GEO confidence branch and dead GEO risk line above 72°N. The score cap at 45 can still run.
- D-05. Evidence chain id `model-v03` is missing from the catalog (`model-v04`).
- D-07. Ivalo page label and archived query string differ in the sixth decimal.
- D-08, D-13. Some tests lock ranges, not the integers in nearby comments. Homepage 83 and conditions 12, 16, and 12 are equality-locked.
- D-09. `real_data_score` is displayed from the database and has no writer in the tree.
- D-10. Some Research Library bodies are stored results, not a fresh Model v0.4 run, and can still be labelled v0.4.
- D-12. Bittimittari can be attached from latitude alone.

## Unresolved questions

Left open on purpose. `model-development-decisions.md` and section C of the review package.

- What a “path” is.
- Whether evidence quality may affect a resilience total.
- Whether unknown architecture should withhold a score everywhere.
- Which presentation in section D of the review package, if any, should replace a single composite.
- What observation would count as validation. Passing tests do not.
- Whether the methodology notes should carry a documentation licence different from the repository `LICENSE`.

## Evidence gaps

- No RF, antenna, power, or backhaul measurements for the three reference sites.
- Operator architecture unknown. Illustrative text is not a substitute.
- EU-DEM is not a bare-earth model. The Finnish 2 m model was not used.
- Troll A elevation is null. ED50 was not converted. Factpage licence is unverified.
- OpenStreetMap nodes for the Ivalo way are not archived.
- Raw OpenTopoData response body is not archived. Rounded samples are.
- Catalog confidence integers have no archived derivation.
- Space-weather series were not fetched.
- `real_data_score` cannot be recomputed here.

## Must be checked before anything is sent externally

The package is not cleared for sending until the maintainer checks these. This file does not perform the checks.

1. Distribution rights. `LICENSE` at the repository root is proprietary (all rights reserved, limited local evaluation). The methodology files sit in that repository. Confirm in writing what may be sent, to whom, and whether code accompanies the notes. Do not assume an open licence.
2. Frozen revision. Methodology files and Phase 1 code are uncommitted on `main` as of this draft. A reviewer needs one identified revision. A floating working tree is not that revision.
3. Entry point. Send `phase-3-review-package.md` with the discrepancy register and the scoring note. Sending the review package alone hides D-01 through D-13.
4. No performance claim in the cover note. 83 · B stays described as a regression baseline. Reference Signatures stay withheld. Illustrative architectures stay labelled not measured.
5. Coordinate statement. The Ivalo label mismatch is in the package. Confirm the sent copy still says so.
6. Confidentiality. The reviewer template forbids confidential site data. Confirm the sender is not attaching operator material, `.env` files, or database exports.
7. Contact. No reviewer has been contacted as part of preparing this package. Sending is a separate decision.

## Can remain open during review

These do not block a review whose job is to criticise the method. They block treating the review as acceptance of a new model.

- Choice among the four presentations.
- Repair of D-01 through D-13.
- Model v0.5.
- New weights, caps, or confidence formulas.
- Datum shift for Troll A.
- Retrieval of the 2 m elevation model or Fingrid data.
- Choice of an open documentation licence.
- Recomputation of stored Research Library rows.

## Not ready

External review is not completed. The package is a draft for the maintainer to freeze and to clear for distribution. It is not a statement that specialists have been invited or that the method has passed scrutiny.

Last updated: 2026-11-26.
