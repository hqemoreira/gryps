# Open methodology governance

Principles for keeping the GRYPS methodology inspectable. This note does not change the repository licence, the scoring model, or the public UI.

GRYPS is a non-commercial research prototype. The methodology is not a formal industry standard, not a certification scheme, and not an independently validated measurement method. External scrutiny means the rules and their limits are written down so another technical reader can check them. It does not mean a standards body has adopted them. Mismatches found in the Phase 2 review are listed in `discrepancy-register.md`. Questions that have to be answered before a later model are listed in `model-development-decisions.md`. This review does not choose those answers and does not start Model v0.5.

## Principles

Transparent assumptions. Every stand-in value is written next to the result that uses it. Current examples: 5 m antenna, refraction constant k = 1, sphere radius 6,371 km, sector default elevations, missing latitude replaced by 68.2. An assumption is not attributed to an operator or to a dataset publisher.

Traceable evidence. A published number points to a source URL and retrieval date, or to a function and model version. Public-source facts, calculations, model outputs, assumptions, illustrative text, and unknowns stay in separate classes (`evidence-classification.md`). An illustrative architecture is labelled not measured and is not passed into the scorer as if it were the site’s network.

Reproducible calculations. Numeric results come from `scoreDeterministic` or from the geometry modules, using archived inputs where a live service would move. Rounding rules are the ones in code (`Math.round`, `toFixed`, nearest metre, nearest kilometre). A later edit that changes arithmetic bumps `MODEL_VERSION`.

Explicit uncertainty. Bands describe points earned. Catalog confidence is a research heuristic, not availability. The GEO angle on the site meridian is a geometric case, not a service. Where a licence, a centroid derivation, or a raw response is missing, the gap stays on the record.

No unsupported performance claims. The methodology does not state site availability, latency, packet loss, failover time, throughput, or operational suitability unless a cited measurement exists. Model estimate strings inside backup notes remain model estimates. Reference scenarios do not add those claims.

Separation of evidence and interpretation. Site Conditions (0–20) are not a 0–100 Resilience Signature. EU-DEM and Bittimittari displays are not blended into `scoreDeterministic`. Mission priorities re-rank text and backups and do not change the score. Optional language-model prose, when a caller sets `ai_interpretation`, may rewrite the recommendation paragraph only. Phase 2 does not add AI-generated scores.

Version-controlled methodology changes. Changes to this folder are ordinary repository changes. They do not by themselves change the live site. The in-app page `/methodology` stays the user-facing explainer until a later, explicit change. If that page and these notes disagree, the disagreement is reported. The implementation is the authority for numbers.

Public limitations. Limitations ship with the result: coarse hybrid elevation, no bare-earth DTM in this phase, no operator survey, datum left unconverted, model not validated. Removing a limitation from the prose without removing it from the method is a methodology defect.

## What can change without a model bump

Wording in these notes, evidence labels, source citations, and limitation text, as long as the cited formulas still match the code.

A new reference scenario that only adds public evidence and does not retune weights. Phase 2 does not add that scenario.

## What requires an explicit model decision

Any edit to `latitudePoints`, redundancy, confidence, autonomy points, remap factors, caps, grade thresholds, or the inputs that feed them. That work is out of scope until it is requested. The homepage result 83 · B and the reference conditions 12/20, 16/20, and 12/20 are the regression locks for the current model.

## Licence

The repository states its own terms. `LICENSE` at the repository root is a proprietary licence: copyright 2026 Henrique Moreira, all rights reserved, with limited permissions for reading, pull requests, and local non-commercial evaluation. These methodology files are part of that repository. This phase does not relicense them.

An open documentation licence is a later decision. It is not selected here. Options to review before any change:

| Option                                                    | What it would cover                                                             | Implication to review                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Leave `LICENSE` unchanged                                 | Code and these notes                                                            | Readers can inspect the methodology inside the permissions the licence already grants. It is not an open-content licence. Third-party dataset licences (Copernicus Regulation (EU) No 1159/2013, CC0, CC BY-SA, ODbL, CC BY 4.0) already apply to those sources and are not replaced by the repository licence |
| CC BY 4.0 on the methodology notes only                   | `docs/methodology/` and similar prose, if the copyright holder later applies it | Attribution required. Derivatives allowed. Does not open the application code. Needs a clear boundary so dataset licences and the code licence are not described as CC BY                                                                                                                                      |
| CC BY-SA 4.0 on the methodology notes only                | The same prose                                                                  | Share-alike would require derivatives of the notes to use the same licence. Still would not open the code. Heavier than needed for a first public method note                                                                                                                                                  |
| A permissive code licence (for example MIT or Apache-2.0) | Application source                                                              | A different decision from the documentation. Not proposed as part of Phase 2. The current `LICENSE` forbids treating the code as open source                                                                                                                                                                   |

No option above is adopted by writing this file. Dataset attributions stay as in `docs/reference-scenarios/data-sources.md`. The Norwegian Offshore Directorate factpage licence remains unverified and is not papered over by a GRYPS licence choice.

## Scrutiny

A technical reader should be able to start from `scoring-model-v0.4.md`, open `lib/deterministic-score.ts`, and match every weight. Where the in-app methodology page says something the functions do not do, the function stands, and the mismatch is listed in the Phase 2 report. Review does not require agreement that the weights are the right operational model. It requires that the weights are the ones that run.

Last updated: 2026-11-26.
