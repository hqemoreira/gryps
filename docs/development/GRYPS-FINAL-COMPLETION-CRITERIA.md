# GRYPS — Final Completion Criteria

**Document type:** Research-prototype completion standard  
**Companion:** `GRYPS-SEVEN-PHASE-MASTER-REGISTER.md`, `GRYPS-REMAINING-DEVELOPMENT-BACKLOG.md`  
**Recorded:** 2026-11-27  
**Audit HEAD:** `e89d4ebd9c443debc0fd6c9688656ce022918fdf`

## Principle

**Software / methodology completion ≠ scientific or field validation.**

GRYPS may reach a **defensible internal completion state** for a non-commercial research prototype while independent review, external corroboration, and field measurement remain incomplete or unstarted.

Do not claim operational resilience, certified performance, or field-proven results without supporting evidence at the stated maturity level (L1–L5).

---

## Completion tiers

### Tier T0 — Protected freeze (always required)

Must hold at every release candidate:

| Criterion | Verification |
| --- | --- |
| Model v0.4 arithmetic unchanged unless Gate F + human approval | Diff / hashes of scoring modules; `MODEL_VERSION` |
| Homepage baseline **83 · B** for protected inputs | `npm run test:boundaries` |
| P5-S2 pack + traceability hashes immutable | `test:boundaries` |
| LICENSE immutable | `test:boundaries` |
| Neon not mutated by release process | Validator statements; no migration in RC |
| UNKNOWN not coerced to positive independence | Fixture + QA seeded defects; review of copy |
| Live AI not silently enabled | CI without `GRYPS_QA_LIVE=1`; P6-S7 policy |
| Non-commercial research positioning preserved | Public copy review (`/research-prototype`, CTAs) |

**Current audit:** T0 **PASS** (`test:boundaries` PASS at HEAD `e89d4eb`).

---

### Tier T1 — Internal research prototype (Phase 1–6 software + methodology)

The prototype is **internally complete** when all of the following are true:

| # | Criterion | Evidence expected |
| --- | --- | --- |
| T1.1 | Reproducible documented methodology | `/methodology`, assumptions, limitations, Phase docs |
| T1.2 | Traceable evidence and provenance model | Evidence kinds/model; binder; pack; fixtures |
| T1.3 | Explicit measured / documented / inferred / unknown separation | L1–L5 + flags; UNKNOWN UX; fixture labels |
| T1.4 | Stable documented scoring behaviour | Model v0.4; `test:score`; D-items disclosed open |
| T1.5 | Evidence-integrity and regression tests | `test:research-qa` green |
| T1.6 | Functioning research platform | Workflow, Library, Workspace, Lab, Binder, Annotations |
| T1.7 | Reproducible research outputs | Deterministic Signature; local workflow export |
| T1.8 | Documented limitations and validation requirements | P6-S12 report; field protocol; this criteria doc |
| T1.9 | Versioned release record | Git tags/commits on development; changelog as applicable |
| T1.10 | Technical handover + future validation plan | Master register + backlog + Phase 7 plan |

**Current audit:** T1 **COMPLETE WITH LIMITATIONS**

Known T1 limitations still acceptable for this tier:

- Browser-local persistence only  
- P6-S7 live AI blocked  
- No Playwright smoke  
- D-01–D-13 open (disclosed)  
- Phase 5 engagement docs local-only (not required for T1 public tree)  
- REVIEW packages optional path outside worktree (baselines hash-checked when present)

**Post-`7284afc` / `e89d4eb`:** Phase 1–6 implementation is on the development remote branch; Preview deployment Ready.

---

### Tier T2 — Independent scrutiny ready / partially executed

| # | Criterion | Status at audit |
| --- | --- | --- |
| T2.1 | REVIEW packages frozen and hash-verifiable | Ready (main checkout) |
| T2.2 | D-01–D-13 disclosed as open | Ready |
| T2.3 | Permission / engagement process documented | Ready (docs) |
| T2.4 | Named reviewer + signed permission | **Not met** |
| T2.5 | Written independent findings archived | **Not met** |

**Current audit:** T2 **IN PROGRESS** (architecture COMPLETE; execution BLOCKED / NOT STARTED).

T2 does **not** require field validation.

---

### Tier T3 — External evidence strengthened (non-field)

| # | Criterion | Status at audit |
| --- | --- | --- |
| T3.1 | P5-S2 v0 preserved immutable | Met |
| T3.2 | Documented plan for v1 / corroboration without silent pack mutation | Partial (feasibility/register) |
| T3.3 | Additional independent public corroboration recorded | Not systematically completed |
| T3.4 | Restricted synthetic intake path exercised | Synthetic public path yes; restricted dry-run optional |

**Current audit:** T3 **IN PROGRESS**.

---

### Tier T4 — Field validation readiness (infrastructure only)

| # | Criterion | Status at audit |
| --- | --- | --- |
| T4.1 | Field protocol with L1–L5 + acceptance language | Met (docs) |
| T4.2 | Pilot selection / interview frameworks | Met (docs) |
| T4.3 | Partner requirements without public contact lists | **Met (document prepared / reviewed)** — working-tree `phase-7-research-partner-requirements.md`; independently **APPROVED WITH LIMITATIONS**; F1/F2 verified (Batch 3.1 **PASS**); **human approval to share still pending**; external engagement not started; does **not** authorise Templates A–D, pilot selection, or evidence validation |
| T4.4 | Experiment record schema versioned (schema/tooling readiness) | **Met (schema/tooling only)** — A4 + local create-only store + CLI independently APPROVED (Batch 2.3) for synthetic local draft/validate/export; working-tree artefacts relative to HEAD `e89d4eb`; **does not** mean executed experiments, field/pilot validation, or provider confirmation |
| T4.5 | No outreach performed by automation | Met (policy) |

**Current audit:** T4 **COMPLETE WITH LIMITATIONS** (infrastructure docs/tooling met: T4.1–T4.5). Limitations: D3 human share approval pending; artefacts remain working-tree relative to HEAD `e89d4eb` until separately staged/committed; **T5 execution gates remain NOT STARTED**.

**T4.3 rationale:** Document preparation and independent review are complete for a public-safe partner-requirements pack. This is **not** outreach authorisation, participant/provider securing, or fieldwork.

**T4.4 rationale:** The criterion is infrastructure readiness for recording experiments, not scientific acceptance of results. Batch 2.3 approved the local schema/validator, store, and CLI as scaffolding only. Non-blocking residual limitations (e.g. no runtime enum-check of `claims[].independence`; in-process CLI tests; store filesystem residuals) do not reopen the tooling met status, and must not be described as eliminated.

---

### Tier T5 — Field-validated claims (execution)

| # | Criterion | Status at audit |
| --- | --- | --- |
| T5.1 | Site-authorised L4/L5 evidence under protocol | **NOT STARTED** |
| T5.2 | Provider L3 confirmations where claimed | **NOT STARTED** |
| T5.3 | Claims upgraded only with explicit adjudication | N/A until T5.1/T5.2 |
| T5.4 | Signature scores **not** derived as proof of field resilience | Policy holds |

**Current audit:** T5 **NOT STARTED**.

Meeting T5 is **not** required for declaring the **research prototype** complete at T1.

---

## Definition: “Strongest defensible internal completion”

For the Master Development Finalisation Programme, the target declaration is:

> **Internally complete at Tier T1 (COMPLETE WITH LIMITATIONS), with T0 holding, T2–T4 readiness documented, T5 explicitly not claimed.**

Optional stretch before calling the *programme* finished (still without T5):

- T4.3–T4.4 infrastructure closed with limitations (D3 document reviewed; human share approval still pending; A4/store/CLI tooling APPROVED)  
- T2.4–T2.5 initiated if user starts independent review (B2)  
- A2/A5 hygiene items done  
- Do **not** treat local experiment CLI drafts or D3 document presence as T5 evidence  

---

## Release record requirements

A versioned internal release should record:

1. Git commit SHA(s) and branch  
2. Model version (`gryps-signature-v0.4`)  
3. P5-S2 pack hashes  
4. `test:research-qa` + `test:boundaries` + `tsc` + `build` results  
5. Preview deployment id (if applicable)  
6. Explicit limitations list (persistence, live AI, Playwright, D-items, no field validation)  
7. Pointer to master register + backlog  

**Current candidate SHA for development freeze+fix:** `e89d4ebd9c443debc0fd6c9688656ce022918fdf` (includes Preview boundary fix).

---

## Forbidden completion claims

Do **not** treat any of the following as completion of scientific validation:

- Green CI or green Vercel Preview  
- Presence of fixtures or a public L1 pack  
- Mock multi-agent QA PASS  
- Local workflow Site→Report journey  
- Phase 5 engagement registers (especially local-only)  
- Historical Neon enrichment columns  
- Provider marketing pages  
- Local experiment-record schema, store, or CLI (`draft` / `validate` / `export`) — synthetic scaffolding only  
- Batch 2.3 APPROVED tooling status (≠ field validation or independent scientific review)  

---

## Acceptance checklist for a future “programme complete” sign-off

Human sign-off should confirm:

- [ ] T0 holds  
- [ ] T1 criteria reviewed against current HEAD  
- [ ] Limitations list attached to release notes  
- [ ] Local-only sensitive Phase 5 docs not published  
- [ ] P6-S7 remains blocked unless separately approved  
- [ ] T5 not claimed  
- [ ] Next actions pointed to backlog (B2 / D1 / D2 / D3 human-share decision / remaining A\* as chosen — A4 scaffolding and D3 document prep already reviewed)  

---

## Relationship to P6-S12 “READY WITH LIMITATIONS”

P6-S12 declared platform readiness for **controlled demonstration**.  
This document generalises that into **seven-phase completion tiers**.

Mapping:

| P6-S12 | This standard |
| --- | --- |
| READY WITH LIMITATIONS | ≈ T1 COMPLETE WITH LIMITATIONS + T0 |
| Not production ready | T5 not claimed; no `main` merge required |
| Live AI blocked | T1 limitation / E-band blocked item |
| Uncommitted work (historical note) | Superseded by `7284afc` / `e89d4eb` on development |
