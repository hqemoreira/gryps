# Phase 3 readiness

Status: package drafted. External review has not started and has not been completed.

Date of this status: 2026-12-30. The 2026-11-26 draft is superseded where it said Phase 1 and the methodology notes were uncommitted. The 2026-12-28 freeze notes are superseded where they named HEAD `95f4036`.

## Current checkout

| Item                                                       | Current fact                                                                                                                                                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Branch                                                     | `main`                                                                                                                                                                                                                   |
| HEAD                                                       | `e4db0835836f0c0ac18c0708f66d85b7374a518a` (`Merge pull request #4 from hqemoreira/development/finnish-hiring-hygiene`)                                                                                                  |
| Phase 1 reference routes and methodology notes             | Committed                                                                                                                                                                                                                |
| Engine packages `review-package/` and `review-package-02/` | Untracked historical snapshots. Both still name HEAD `dc73abc`. They are not the current application.                                                                                                                    |
| Hiring-path polish                                         | Catalog-confidence labels, Finnish Signature and Advisor form copy, Site Posture, what-if compare, a versioned posture file, a local Assessments cabinet, leftover Signature pages, and Finnish research-library chrome. |
| Portfolio screenshots                                      | Untracked. Do not add them to a methodology send.                                                                                                                                                                        |
| Licence                                                    | Proprietary. No written distribution permission has been recorded here.                                                                                                                                                  |
| Reviewer contact                                           | None                                                                                                                                                                                                                     |
| Model v0.5                                                 | Not started. Entry gates unmet.                                                                                                                                                                                          |

REVIEW-02 remains the named engine-review identifier from 2026-11-26. Current `main` has since changed Advisor cap publication (D-02 closed on this checkout), public path labels (D-01 closed for v0.4 copy), the 0–25 component label (now catalog confidence), live Signature recompute (D-10), the >72 GEO risk insert (D-04), evidence-chain id `model-v04` (D-05), and Bittimittari attachment (D-12 no longer uses latitude alone). Leftover signature pages no longer publish `real_data_score`. A send of REVIEW-02 reviews that older snapshot. A send of current `main` still needs one identified revision, and the copyright holder still has to write what may leave the repository. Uncommitted later polish, if still local, is not that frozen revision.

Do not rewrite `review-package-02/BASELINE.md` hashes to pretend REVIEW-02 is current `main`.

## Documents available

| Document                                              | Role for a reviewer                                                                                                                                  |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/methodology/phase-3-review-package.md`          | Entry point. Read this first                                                                                                                         |
| `docs/methodology/phase-1-closure.md`                 | What the three reference scenarios contain                                                                                                           |
| `docs/methodology/scoring-model-v0.4.md`              | What Model v0.4 computes                                                                                                                             |
| `docs/methodology/evidence-classification.md`         | How statements are classed                                                                                                                           |
| `docs/methodology/reference-scenario-schema.md`       | Proposed record shape. Not implemented                                                                                                               |
| `docs/methodology/reproducibility-and-versioning.md`  | What must be archived to rerun a figure                                                                                                              |
| `docs/methodology/open-methodology-governance.md`     | Principles. Licence not changed                                                                                                                      |
| `docs/methodology/discrepancy-register.md`            | D-01 through D-13. D-01, D-02, D-04, D-05, D-10, and D-12 have current-checkout closures or owner decisions. Independent assessment has not happened |
| `docs/methodology/model-development-decisions.md`     | Questions before any later model. No weights                                                                                                         |
| `docs/methodology/future-assessment-design-brief.md`  | Candidate dimensions. Not approved                                                                                                                   |
| `docs/reference-scenarios/`                           | Source notes for the three places                                                                                                                    |
| `lib/deterministic-score.ts`                          | Scoring authority                                                                                                                                    |
| `lib/nordic-reference/` and `lib/terrain-geometry.ts` | Reference figures and archived elevations                                                                                                            |

The in-app page `/methodology` is a shorter public explainer. Where it disagrees with the engine, the engine is the authority for numbers and the discrepancy register records the mismatch.

## Discrepancies to disclose with a current-checkout package

Do not present D-03, D-06 through D-09, D-11, or D-13 as solved. D-01, D-02, D-04, D-05, D-10, and D-12 have current-checkout closures or owner decisions. They have not been independently assessed.

- D-01. Closed for v0.4 labels and public copy. A path is a distinct catalog id. True path independence is not scored.
- D-02. Closed on the current Advisor path. Headline, summary, and composition publish the engine integer. The mixed, safety-critical, single-provider case is 60 · C.
- D-03. The unreachable `min(40, catalog)` branch is gone. GEO above 70°N, including above 72°N, still uses the half-catalog cut. Whether >72 should differ is a later-model question.
- D-04. Closed on this checkout. Latitude above 72 with only GEO inserts “GEO unusable above 72°N”. The score cap at 45 can still run.
- D-05. Closed on this checkout. Evidence-chain scoring and recommendation steps cite `model-v04`.
- D-06. Path count is distinct catalog ids, not terminals.
- D-07. Ivalo page label and archived query string differ in the sixth decimal.
- D-08, D-13. Some tests lock ranges, not the integers in nearby comments. Homepage 83 and conditions 12, 16, and 12 are equality-locked.
- D-09. `real_data_score` has no writer in the tree. Leftover signature pages no longer pass that column into the Signature view. The map payload no longer carries it. The database column remains.
- D-10. Closed for live Signature integers. Research Library, map, and leftover signature pages re-score from stored inputs. Archive payloads in `example-signatures.ts` were not rewritten.
- D-11. The 0–25 term is catalog confidence. The current label says so. The term still sits inside one composite.
- D-12. Closed on the Advisor evidence package. `pickSources` does not attach Bittimittari from latitude alone.

REVIEW-02 still documents the older labels and the D-02 split. Disclose that if that package is the object under review.

## Unresolved questions

Left open on purpose. `model-development-decisions.md` and section C of the review package.

- What a “path” is for a later model. v0.4 now states catalog id.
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
2. Frozen revision. Current `main` HEAD is `e4db083`. Untracked review-package folders and portfolio screenshots stay outside a send. A reviewer still needs one identified revision after any later polish is the object under review.
3. Which object is under review. REVIEW-02 is the 2026-11-26 engine snapshot. Current `main` is a later implementation. Do not mix the two.
4. Entry point. Send `phase-3-review-package.md` with the discrepancy register and the scoring note. Sending an engine-package folder alone hides D-01 through D-13.
5. No performance claim in the cover note. 83 · B stays described as a regression baseline. Reference Signatures stay withheld. Illustrative architectures stay labelled not measured.
6. Coordinate statement. The Ivalo label mismatch is in the package. Confirm the sent copy still says so.
7. Confidentiality. The reviewer template forbids confidential site data. Confirm the sender is not attaching operator material, `.env` files, or database exports.
8. Contact. No reviewer has been contacted as part of preparing this package. Sending is a separate decision.

## Can remain open during review

These do not block a review whose job is to criticise the method. They block treating the review as acceptance of a new model.

- Choice among the four presentations.
- Independent assessment of D-01 through D-13, including the owner decisions already recorded for D-01 and D-02.
- Model v0.5.
- New weights, caps, or confidence formulas.
- Datum shift for Troll A.
- Retrieval of the 2 m elevation model or Fingrid data.
- Choice of an open documentation licence.
- Recomputation of stored Research Library rows.

## Not ready

External review is not completed. The package is a draft for the maintainer to freeze and to clear for distribution. It is not a statement that specialists have been invited or that the method has passed scrutiny.

Last updated: 2026-12-30.
