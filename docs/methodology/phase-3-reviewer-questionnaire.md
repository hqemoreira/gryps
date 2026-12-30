# Phase 3 reviewer questionnaire

Baseline: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**. This form does not cover `review-package/` (REVIEW-01).

Status: blank form. No responses are recorded. Sending this form is distribution and has not been authorised.

Date: 2026-11-26.

The assessment areas are defined in `phase-3-review-assessment-framework.md`. Answer from the implementation you were actually given (`lib/deterministic-score.ts` and `scoring-model-v0.4.md`), not from an idealised model. If the object is REVIEW-02, use that package. If the object is current `main`, use the development checkout and `phase-3-readiness.md`. D-01 through D-13 in `discrepancy-register.md` have not been independently assessed. You may reject a row, add a row, or reject the scoring approach entirely.

GRYPS is a proprietary, non-commercial research prototype. A completed form is criticism. It is not a certification, an endorsement, or a decision to build Model v0.5.

Do not include credentials, site operator names, unpublished site data, or other confidential material. Public sources and reasoning about the method are enough.

For each question, fill every line. Severity is one of: critical, major, moderate, minor. Use “none” when you have no concern. If you reject the whole approach in Q0, you may write “not applicable” on later questions and say why in one place.

Recommended action means what the holder should examine. It is not a request to adopt a weight, a cap, or a scoring architecture. If your recommendation is “do not design a successor until a definition exists”, write that.

## Q0. Whole approach

You may disagree with the entire scoring approach: one 0–100 sum of a latitude band, catalog-id count, catalog confidence, and an autonomy label, then caps and a letter grade.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## A. Conceptual validity

### A1. What does the integer measure?

Does Model v0.4 measure satellite connectivity resilience, or a narrower proxy (latitude band, named catalog ids, a self-reported autonomy label, and thresholds)? If the name is wrong, what claim should be withdrawn?

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### A2. Dimensions

Which published dimensions are the wrong concepts for the stated problem, and which resilience-relevant ideas have no input (for example shared ground segment, power, backhaul, terminal, radio performance, weather)?

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### A3. Terminology

Which terms are undefined, or are used for more than one concept? Consider “resilience”, “independent paths”, “path independence”, “Site Conditions”, “mitigation”, “confidence”, and the grade letters.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## B. Scoring validity

### B1. Component formulas

Which component calculation is not defensible: the latitude steps, the forestry −4 below 300 m, the redundancy curve (0 / 8 / 22 / 28, with +6 only for a qualifying pair), the catalog-confidence mean, or the autonomy map (manual 15 down to autonomous 5)?

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### B2. Remaps and scales

The raw terms are remapped by `round(raw × 35 / 30)`, `round(raw × 25 / 30)`, and `round(raw × 20 / 15)` onto layer maxima 20 + 35 + 25 + 20. Is that bookkeeping presented as if it were a justified normalisation? The catalog comment ties the confidence scale to example totals near 78 and 85. Does that justify the scale?

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### B3. Caps

Are the caps conceptually justified: 50 for safety-critical autonomous operation with fewer than two ids, 60 for safety-critical operation with exactly one id, and 45 for GEO-only above 72°N? Criticality `high` does not change the integer. Is that omission a problem?

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### B4. Grades

Are the cuts A ≥85, B 70–84, C 55–69, D 40–54, F <40 meaningful, or do they add a precision the inputs do not have? There is no grade E.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### B5. Similar scores, different architectures

Can two architectures that fail differently receive scores a reader would treat as alike? Use the implemented rules, including: Starlink + OneWeb is two paths and not a mix; Starlink + Iridium is two paths and a mix; three or more ids use raw redundancy 28 with no mix bonus; the 0–25 term does not read mix. Name the pair and the misleading reading. You are not asked to propose a replacement curve.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## C. Architecture and redundancy

### C1. Provider count

Does a count of distinct catalog ids adequately represent redundancy? Duplicate ids collapse. Terminals, gateways, and constellations are not inputs (D-06).

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### C2. Orbit diversity as independence

Is “two orbit names” or “LEO broadband plus LEO narrowband” a valid proxy for path independence? The score uses that test only as a +6 raw redundancy bonus on exactly two ids (D-01). On current `main` the 0–25 term is labelled catalog confidence (D-11). REVIEW-02 still attaches “path independence” to that term.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### C3. Shared failure and unknowns

What additional information is required before shared failure modes can be assessed? How should an unknown dependency be represented: withheld total, explicit unknown, scored as zero paths, or something else? The engine scores an empty provider list as zero documented paths. Reference pages withhold that total. The homepage sample publishes 83 · B because the demo fills the provider list.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## D. Evidence quality

### D1. Categories

Are the classes in `evidence-classification.md` the right categories (public-source fact, direct measurement, derived calculation, model output, assumption, illustrative architecture, unknown)? Where does the running system blur them? Known strains include D-05, D-09, and D-12, the silent latitude default 68.2, and the forestry default elevation 200.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### D2. Catalog confidence and operational evidence

Where can a reader confuse catalog confidence, the evidence-panel band, or a stored `real_data_score` with operational evidence? Catalog values are fixed integers. The panel band is not added to the Signature. `real_data_score` is not produced by `scoreDeterministic`.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### D3. Minimum evidence

What is the minimum evidence you would require before a resilience assessment, as distinct from a latitude-band illustration, may be published? State the bar even if this prototype does not meet it. Direct measurements are absent from the reference set.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### D4. Provenance

Are limitations and provenance transparent enough on the homepage regression, on a Signature that shows a grade, and on the evidence panel? Name the sentence or label that fails, if one does.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## E. Reproducibility and implementation

### E1. Notes versus code

Where does the written methodology disagree with the implementation? Start from D-01 through D-13. Mark each as confirmed, rejected, or incomplete, and add any mismatch the register missed. Do not propose the edit that would make them match.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### E2. Reproducible outputs

From the engine package, `npm run test:score` prints 41 · D, 78 · B, 46 · D, and 95 · A, and `HERO_DEMO_SCORE` is 83 · B. Are those outputs reproducible enough for the claims attached to them? The sanity cases lock ranges, not the printed integers (D-08, D-13). Terrain tests and the production build are not supported by that package. Say which claims those limits leave unchecked.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### E3. Hard-cap paths

Are the cap paths consistent enough to publish? On current `main`, the mixed, safety-critical, single-provider case publishes 60 · C on headline, summary, and composition (D-02 owner decision). REVIEW-02 still contains the older split, where `applyHardRules` could show headline 50 · D. Homepage inputs stay 83 · B. Say which object you reviewed.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### E4. Discrepancy documentation

Are D-01 through D-13 documented well enough that an independent reader can check them? The full register is in the development checkout. The engine package carries a short form and omits the register because D-07 quotes a coordinate whose redistribution is not established.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## F. Research direction

### F1. Retain, revise, remove

Which implemented behaviours, if any, deserve to be kept as disclosed heuristics, which should be revised, and which should be removed before any later model is designed? “None, because the approach in Q0 fails” is a complete answer. Do not assign weights.

The design brief lists seven candidate dimensions and four unselected presentation forms (one composite, separate figures, a profile without a composite, a composite plus an evidence indicator that does not feed it). Criticise any of them. Choosing one in this answer does not adopt it.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### F2. Investigations required first

What must be investigated, cited, or defined before Model v0.5 is designed? You may strike items already listed (definition of one path, origin of the five confidence integers, 70°N versus 72°N, missing latitude, missing architecture, what external agreement would mean) or add others. Do not specify a formula.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

### F3. Anything this form did not ask

State any objection, missing concept, or implementation defect the questions above did not reach.

**Reviewer assessment.**

**Supporting reasoning.**

**Evidence or references.**

**Severity.**

**Recommended action.**

## Declaration

Baseline reviewed:

Reviewer field of expertise (no affiliation required):

Date:

I understand that 83 · B and the sanity scores are engine outputs for stated inputs, not measurements of operational resilience.

Confidential material included: no

Last updated: 2026-11-26.
