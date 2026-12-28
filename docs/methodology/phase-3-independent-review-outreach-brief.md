# Independent review outreach brief

Status: briefing for a possible later invitation. Not an invitation. Not permission to receive the package. No reviewer is named.

Date: 2026-11-26.

Package, if a signed permission later allows access: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**.

## What GRYPS is

GRYPS is a private, proprietary, non-commercial research prototype. It explores how a deterministic score might describe satellite connectivity for remote sites, with attention to northern latitudes. It is one person’s research implementation. It has no institutional affiliation, no adopting body, and no status as a standard.

## What Model v0.4 calculates

`scoreDeterministic` in `lib/deterministic-score.ts` adds:

- Site Conditions, 0–20: a latitude band (≤60 → 20, ≤65 → 16, ≤70 → 12, otherwise 8), minus 4 for forestry below 300 m.
- Redundancy, 0–35: distinct catalog ids, with an orbit-mix bonus only for exactly two qualifying ids.
- A 0–25 term: the mean of fixed catalog confidence integers, remapped. Current `main` labels it “Provider catalog confidence”. REVIEW-02 still says “Provider / path independence”.
- Profile alignment, 0–20: autonomy raw points are manual 15, remote-operated 11, mixed 8, autonomous 5, and any other string 8, then `round(raw × 20 / 15)`.

Caps may then lower the total. Grades are A ≥85, B 70–84, C 55–69, D 40–54, F <40. The same inputs return the same integer. A recorded run of the engine package prints sanity scores 41 · D, 78 · B, 46 · D, and 95 · A, and the homepage input exports 83 · B.

83 · B is 12 + 33 + 23 + 15 for latitude 67, longitude 26 (ignored by the score), mining, remote-operated, criticality high, and catalog ids `starlink` and `iridium`. It is a regression value for that object.

## What it does not measure

The integer is not availability, latency, throughput, failover time, radio visibility, or the resilience of a real site. Longitude is ignored. Criticality `high` adds no points. Catalog confidence is a fixed table, not an observation. EU-DEM samples are not in REVIEW-02 and are not inputs to the score. The homepage comment “dual independent LEO paths” is not what the function receives. The function receives two catalog ids.

Passing `npm run test:score` shows that those integers return. It does not validate operational resilience.

## Why scrutiny is sought

The holder wants independent readers to attack the method before any discussion of a later model. Model v0.5 has not been started. No weight, cap, or architecture for a successor is selected. Review comments do not change v0.4 unless the holder later asks for a change, which this brief does not do.

Disagreement is a useful outcome. A reviewer may reject the 0–100 approach entirely.

## What the reviewer would be asked to do

Only after a signed private-review permission, and only for the named package:

- Read `REVIEW-GUIDE.md` and the scoring sources.
- Run `npm ci`, `npm run test:score`, and `npm run typecheck` if they choose to check the integers.
- Answer `phase-3-reviewer-questionnaire.md` against areas A–F in `phase-3-review-assessment-framework.md`.
- Return the answers to the holder.

Terrain tests, reference-scenario reproduction, and an application build are not part of this package. The full discrepancy register is not included, because one entry quotes a coordinate the package withholds. The guide summarises D-01 through D-13.

Expected effort is a written criticism, not a new model. Time bounds stay blank until a person and a permission exist: `[REVIEW WINDOW]`.

## Deliverable

A completed questionnaire. Each answer has an assessment, reasoning, evidence, a severity (critical, major, moderate, or minor), and a recommended action. The action is what the holder should examine. It is not a request to adopt a formula.

The holder may file those answers in the empty findings register. The register does not yet contain opinions. Feedback is not a certification and may not be published unless a later writing says so.

## Limitations and open discrepancies

D-01 through D-13 are open. Short form, in the package guide:

- D-01 and D-06: “path” is a distinct catalog id, plus a narrow mix bonus. No ground segment, terminal count, or failure mode.
- D-02: current `main` publishes one engine integer (60 · C for the mixed case). REVIEW-02 can still show headline 50 · D beside a composition that says 60 · C. The homepage inputs miss this case.
- D-03 and D-04: a GEO confidence branch and a GEO risk line above 72°N do not run. The cap at 45 does.
- D-05: evidence-chain steps cite `model-v03` while the catalog id is `model-v04`.
- D-07: a coordinate-label mismatch in the development tree. The digits are not in this package.
- D-08 and D-13: `assertSanityCases`, which `npm run test:score` runs, locks ranges. The printed 41 and 46 can move inside those ranges and still pass. Homepage 83 is not equality-locked by that command. A separate import on the recorded REVIEW-02 run returned 83 · B. The development terrain script equality-locks 83, and that script is not in this package.
- D-09 and D-10: a displayed measured column and some stored signatures are not recomputed from this package.
- D-11: the 0–25 term is catalog confidence. Current `main` labels it that way. REVIEW-02 still uses an independence label.
- D-12: a Finnish measurement source can be attached from latitude alone.

Missing latitude becomes 68.2. The five confidence integers have no archived derivation.

## Access

Nothing in this brief authorises a copy. Access requires the unsigned template `phase-3-engine-review-permission-template.md` to be completed and signed for named people, with start and expiry dates. Until that happens, the package stays with the holder.

Last updated: 2026-11-26.
