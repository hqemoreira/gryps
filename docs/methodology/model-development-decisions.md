# Model-development decisions

Questions that need an answer before anyone designs a successor to Model v0.4. This is not that design. No weights, thresholds, or caps are proposed here. The current formulas stay in `scoring-model-v0.4.md`. Open mismatches stay in `discrepancy-register.md`.

Each question names the evidence or expert input that would justify an answer. “Expert input” means a named person or a cited source, not a preference written into this file.

## Scoring dimensions

The running model adds Site Conditions, a provider-count term, a catalog-confidence term, and an autonomy term, then applies caps. The evidence panel computes a further confidence number and does not add it.

- Should environmental exposure, path structure, catalog confidence, and evidence completeness remain one 0–100 sum, or should a later model publish them as separate reported figures? Evidence needed: a written use for each figure (what decision it informs) and a statement of which figure a reader is allowed to compare across sites. Input from someone who will read the number without the source, plus a trace of the current UI labels.
- The 0–25 component is computed from catalog confidence. The current label says catalog confidence (D-11). The remaining question is whether that term belongs in a resilience total. Evidence needed: a definition of path independence that can be checked against an input field that actually exists, and a decision record that catalog confidence is either inside that definition or outside it.
- Latitude bands currently carry the whole environmental term, plus one forestry elevation rule. Is latitude standing in for climate, GEO geometry, infrastructure density, or only a coarse zone? Evidence needed: a cited physical relationship for each claim the label makes, or an explicit reduction of the label to “latitude band only”. The GEO elevation function in `lib/terrain-geometry.ts` is available as a separate calculation and is not, by itself, a reason to insert it into the score.
- Autonomy points decrease as the label moves from manual to autonomous. Is that an operational-dependence penalty, a scoring convenience, or a statement about safety? Evidence needed: a cited operational model, or a decision that the points stay a disclosed heuristic with no external claim.

## Path independence

- What is one path: a catalog id, a constellation, a terminal, a ground segment, a spectrum, or a failure mode? D-01 and D-06 show that the code counts distinct catalog ids and adds an orbit or LEO-class bonus in one case. Evidence needed: two or three real architectures, described by someone who operates them, mapped onto candidate definitions, showing which pairs the definition treats as independent and which it does not.
- Should two LEO broadband providers count as independent of each other? The code says no for the mix bonus and yes for provider count. Evidence needed: a source on shared failure modes (gateway, spectrum, user terminal, operational organisation) rather than a new numeric bonus.
- Should three or more providers be able to outscore two mixed providers on redundancy? The raw curve currently ties them at 28 before remap. Evidence needed: a reason the third path changes the failure model, or a reason the curve should stay capped.

## Provider and constellation modelling

- The catalog is five rows with fixed confidence integers and no MEO row. Are those integers an ordinal ranking, a data-quality grade, or an implied performance prior? Evidence needed: the origin of 85, 88, 90, 75, and 65 (a note, a paper, or an admission that they are untraced heuristics). Untraced heuristics can stay in v0.4. They are not a basis for new integers.
- GEO confidence is halved above 70°N, and a further branch above 72°N does not run (D-03). Should those latitudes differ? Evidence needed: a geometric or service statement that distinguishes 70°N from 72°N, tied to a defined satellite longitude rule. The meridian-only GEO angle in the reference scenarios is one input to that discussion. It is not a new coefficient.
- Free-text setup parsing and structured ids can select different provider sets. Which input is authoritative when both are present? The code prefers non-empty structured ids. Evidence needed: examples of stored `current_setup` strings that the parser mis-reads, from `example-signatures` and any exported submissions.

## Geographic and environmental modelling

- Should a missing latitude keep defaulting to 68.2, and should latitude at or below 60 keep scoring 20? Evidence needed: a statement of the geographic domain the model claims, and what the UI should do outside it (refuse, flag, or still score).
- Forestry is the only sector whose elevation changes Site Conditions, and only through a 300 m step. EU-DEM snapshots and the five-point variance path do not enter the sum. Should any elevation or land-cover product enter a later model? Evidence needed: a named dataset, its datum, its licence, and a mechanism that links it to a failure mode. Absence of the NLS 2 m DTM is already recorded. Do not substitute EU-DEM for that DTM inside a score.
- Reference scenarios use WGS84 and, for Troll A, unconverted ED50 (D-07 for the Ivalo label mismatch). Should the model require a datum on every scored coordinate? Evidence needed: a rule for when a datum shift is larger than the latitude band, computed and archived, not assumed.
- The geometric mask uses a 5 m antenna and k = 1 and is not visibility. Should a later model accept a mask count as an input? Evidence needed: a surveyed antenna height and a sky mask against which the geometric count can be compared. Until that comparison exists, the mask stays evidence, not a score term.

## Evidence confidence

- Assessment confidence (20–92) sits beside the Signature and drives a ±3 / ±6 / ±10 range. Should that range be read as uncertainty of the score? Evidence needed: a definition of the uncertainty (which inputs can move, by how much) that reproduces the half-widths, or a decision that the range is a display heuristic and must be labelled as one.
- Bittimittari is attached for any latitude from 55 to 72 (D-12), while the source note limits it to Finnish municipality seeds. When is a measurement source allowed on the evidence list? Evidence needed: the join key actually used (municipality), not the latitude window.
- `real_data_score` has no writer in the repository (D-09). Leftover signature pages no longer publish it. Can a later model mention that column? Evidence needed: the script or query that wrote it, the formula, the date, and the row count. If those are gone, the remaining decision is whether to drop the unused column. This file does not reconstruct the formula.
- Stored Research Library bodies can carry a v0.4 label without a v0.4 computation (D-10). What must a published result store so a later reader can refuse a stale body? Evidence needed: a field list (model version, input hash, engine function, computation time) checked against `versionSignature`, which already stores `issuedAt`, `modelVersion`, and `inputHash` for live Advisor runs.

## Missing data and uncertainty

- An empty provider list scores as zero documented paths and still produces a full Signature inside the engine. Reference pages withhold that total. Should a missing architecture withhold the number everywhere, show it with a required gap statement, or keep scoring zero paths? Evidence needed: a review of Advisor submissions that omit providers, and a decision about what “zero” asserts (no satellite, or unknown).
- Unknown elevation over water is null in the EU-DEM snapshot and is not passed into the maritime score. Should unknown terrain be a flagged gap on the Signature? Evidence needed: the list of inputs the model claims to have used, compared with the list it actually read. Today those lists differ.
- The input hash is not canonical JSON. Is hash stability a requirement for audit? Evidence needed: two serialisations of one assessment that should match, and a chosen canonical form if they must.

## Hard caps and safety-critical scenarios

- Scoring authority on the current checkout is `scoreDeterministic`. The older Advisor rewrite that could show headline 50 beside a composition of 60 is closed (D-02). REVIEW-02 still contains that rewrite. Which cap rules a later model should keep is still open. Evidence needed: the original reason each cap exists (a note, a review comment, or an admission that it is untraced), and one worked case reviewed by someone responsible for the safety-critical wording.
- The autonomous cap uses provider count under 2. The single-provider cap uses count equal to 1. Zero providers take the first cap only when autonomy is autonomous and the score is above 50. Is “no documented path” the same safety case as “one path”? Evidence needed: a definition of documented path (D-06) before any cap is rewritten.
- Criticality `high` does not affect the integer. Should it? Evidence needed: a definition of high versus standard versus safety-critical that names observable duties, not a new point value.
- The cap at 45 for GEO-only above 72°N runs. The matching risk sentence does not (D-04). Should the risk text and the cap describe the same condition? Evidence needed: the user-facing sentence that should appear when the cap fires, reviewed against the sentence that appears today.

## External validation requirements

Model v0.4 is not independently validated and is not a recognised standard. A later model does not become validated by changing version numbers.

- What would count as a check from outside the repository? Evidence needed: a protocol that fixes inputs, model version, and dataset version, names the comparison (another implementation, a surveyed site, or an expert review), and states what agreement would mean. No agreement threshold is set here.
- Which published integers are contractual? Homepage 83 · B and reference conditions 12/20, 16/20, and 12/20 are equality-locked by tests. Other sanity scores are ranges (D-08, D-13). Evidence needed: a short list, owned by the maintainer, of values that must not move without a version bump.
- Who may review the method before it is described as open to scrutiny? Evidence needed: the licence decision in `open-methodology-governance.md` (still unmade) and a list of materials a reviewer would receive (this folder, the engine file, the test commands). Scrutiny is access to those materials. It is not an endorsement.

## What this list refuses

- No new latitude cut, confidence integer, cap, or layer weight.
- No instruction to repair D-01 through D-13 inside Model v0.4 as a side effect of planning.
- No claim that a future model will include EU-DEM, space weather, or a datum transform.

Last updated: 2026-11-26.
