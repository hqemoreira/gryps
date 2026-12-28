# Model v0.5 entry criteria

Status: gates for a future decision. Model v0.5 has not been started. No weight, formula, cap, grade cut, or scoring architecture is selected here.

Date: 2026-11-26.

Development of a successor to Model v0.4 begins only when every gate below is met and the copyright holder records that fact. Writing this file does not meet any gate. Independent review of baseline **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02** is preparation, not that record. REVIEW-01 is not the review that satisfies these gates.

Model v0.4 stays the implemented engine until a later, separate decision changes it. D-01 through D-13 stay unassessed by an independent reviewer until gate 3. Owner decisions on current `main` closed D-01 labels and the D-02 split. Those decisions are not gate 3. Assessing the rows does not mean repairing remaining items inside v0.4.

## Gates

### 1. Independent review feedback has been collected

At least one reviewer who did not write the scorer has returned `phase-3-reviewer-questionnaire.md` against `GRYPS-MODEL-v0.4-ENGINE-REVIEW-02`, and the holder has filed those answers.

Current state: not met. No reviewer has been contacted. The findings register is awaiting review.

### 2. Critical conceptual objections have been examined

Every questionnaire answer the reviewer marked critical, including a Q0 rejection of the whole scoring approach, has a holder note in `phase-3-review-findings-register.md`. The note states whether the objection is accepted for later design, rejected, or deferred, and the reason. A rejection of the 0–100 sum is examined. It is not answered by choosing a new sum.

Current state: not met. There are no reviewer objections on file.

### 3. D-01 through D-13 have been assessed

Each discrepancy has a review outcome: confirmed, rejected, or incomplete, with the questionnaire reference. The outcome may be “leave v0.4 unchanged and do not carry this behaviour forward”. The outcome is not a patch to `lib/deterministic-score.ts`.

Current state: not met. The rows are documented. They have not been independently assessed.

### 4. Resilience, architecture diversity, evidence quality, and operational performance are distinct

The holder can state, in definitions a reviewer has seen, four separate questions:

- Resilience: what continues when a documented path is lost, given the evidence actually held.
- Architecture diversity: how many documented paths exist and how their stated classes differ, without a claim that they fail independently.
- Evidence quality: how each statement was obtained, including unknown and assumption.
- Operational performance: availability, latency, throughput, or failover time, only when a named measurement produced them.

Model v0.4 does not keep these apart. Latitude, catalog-id count, catalog confidence, and an autonomy label share one integer. Current `main` labels the 0–25 term catalog confidence (D-11). Catalog confidence and the homepage 83 · B figure are not operational performance. The gate is a written distinction the review has been able to criticise. It is not a new composite that mixes the four questions again.

Current state: not met. The distinction is posed in `future-assessment-design-brief.md` and `evidence-classification.md`. It is not an approved definition, and no reviewer has tested it.

### 5. Proposed scoring dimensions have defensible definitions

Any dimension that might later be scored has a definition, the input that would evidence it, and the claim it is forbidden to make. A dimension with no input is reported as unknown, not scored. Candidate headings in the design brief may be rejected or merged. None is approved by being listed.

“Defensible” means a reviewer can say what observation would show the definition to be wrong. It does not mean a weight has been chosen.

Current state: not met. Candidates exist. No dimension set has been accepted.

### 6. Required data inputs and their provenance are identified

For whatever dimensions survive gate 5, the holder lists each input, its source, the retrieval or observation date, the licence or “licence not verified”, and whether the value is a public fact, an operator statement, a measurement, a calculation, an assumption, or unknown.

Model v0.4 inputs are already listed in `scoring-model-v0.4.md` (latitude, ignored longitude, sector, autonomy, criticality, catalog ids or free text, optional elevation, priorities that do not change the score). That list describes the current engine. It does not identify the inputs of an unselected successor. EU-DEM, geometric masks, and weather are not inputs to v0.4 and are not adopted here by implication.

Current state: not met for a successor. The v0.4 input list is documented and remains the description of the current engine only.

### 7. Uncertainty and missing information have a specified treatment

The holder specifies, before any scoring rule is written, what the assessment does when latitude is missing, when the architecture is unknown, when a dependency cell is unknown, and when an assumption (antenna height, datum, default elevation) is doing the work. The specification says whether the figure is withheld, shown with the gap, or refused. Silent substitution, of the kind v0.4 does with latitude 68.2 and the forestry elevation default 200, is not reused unless the review explicitly accepts that behaviour and the output shows it.

The current ±3 / ±6 / ±10 band is a display heuristic. It is not this specification unless a reviewer derives it from named input errors.

Current state: not met. The questions are in `model-development-decisions.md`. No treatment has been specified for a successor.

### 8. Candidate approaches can be compared on the same reference cases

At least two candidate presentations — they may include “no 0–100 total” — are written against the same fixed cases, with the same evidence classes and the same unknowns. The cases are the homepage input object (the 83 · B regression) and the reference scenarios in the development checkout, whose architectures are unknown and whose 0–100 Signatures stay withheld. Comparison asks which sentences each presentation allows that the evidence does not support. It does not award a winning formula.

The engine package alone cannot rerun the reference scenarios. A comparison that needs those scenarios uses the development checkout, under whatever permission covers that checkout. This gate does not clear the withheld sources for distribution.

Current state: not met. The presentation forms are described. The comparison has not been run.

## What remains forbidden after the gates

Meeting the gates allows a design discussion to start. It still does not:

- select weights, remaps, caps, or grade thresholds
- select one scoring architecture
- change Model v0.4, the homepage regression, or reference-scenario data
- treat a passing v0.4 test, a catalog confidence integer, or an illustrative architecture as validation
- describe the result as a measurement of operational resilience

Last updated: 2026-11-26.
