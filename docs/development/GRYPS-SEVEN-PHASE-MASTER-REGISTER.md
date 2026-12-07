# GRYPS — Seven-Phase Master Development Register

**Document type:** Canonical technical development register  
**Programme:** GRYPS research prototype (non-commercial R&D)  
**Recorded:** 2026-11-27  
**Audit branch:** `development/phase-4-evidence-integrity`  
**Audit HEAD:** `e89d4ebd9c443debc0fd6c9688656ce022918fdf`  
**Parent programme commit:** `7284afc` (*Complete GRYPS research prototype — Phase 1–6*)  
**Corrective commit:** `e89d4eb` (*Fix server-safe historical evidence enrichment*)  

**Authority:** Statuses below are derived from repository implementation, automated validators, and methodology artefacts present at audit HEAD — not from sprint titles alone. Older sprint reports that still say “uncommitted” are **superseded** for VCS state by commits `7284afc` and `e89d4eb`.

**Positioning:** Research · Prototype · Experimental · Assessment · Methodology · Evidence · Scenario · Intelligence.  
**Not claimed:** External validation, operational resilience, certification, field-proven performance, commercial readiness.

---

## Status vocabulary

| Status | Meaning |
| --- | --- |
| **COMPLETE** | Implementation and acceptance criteria verified in-repo |
| **COMPLETE WITH LIMITATIONS** | Technically complete; known limitations remain documented |
| **IN PROGRESS** | Required work remains |
| **BLOCKED** | Dependency or policy prevents completion |
| **NOT STARTED** | No implementation evidence |

---

## Protected boundaries (must remain unless separately authorised)

| Boundary | Evidence |
| --- | --- |
| Model v0.4 scoring arithmetic | `lib/model-constants.ts` (`gryps-signature-v0.4`); `lib/deterministic-score.ts`; `lib/scoring.ts` |
| Homepage regression **83 · B** | `lib/hero-demo.ts`; `docs/methodology/fixtures/protected-boundaries-manifest.json`; `npm run test:boundaries` |
| P5-S2 pack `nordic-lapland-dual-path-v0` | Immutable SHA-256 `e0d407f0bb25…` (pack) / `445aa83c20eb…` (traceability) |
| REVIEW-01 / REVIEW-02 baselines | Optional hash checks; packages live under main checkout `../gryps/review-package*` |
| LICENSE | Immutable SHA-256 `10719d71aede…` |
| Neon schema / records | No mutation by programme validators; `signatures-db` read-only |
| Live AI | Paused / gated (`test:qa-live` without `GRYPS_QA_LIVE=1`) |
| UNKNOWN evidence | Must remain UNKNOWN |

Verified at audit: `npm run test:boundaries` → **PASS**.

---

## Phase 1 — Reference Evidence

**Phase status:** **COMPLETE WITH LIMITATIONS**

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Reference source collection | COMPLETE WITH LIMITATIONS | Research Library seeds (`lib/research-library.ts`); Knowledge articles; P5-S2 public L1 pack |
| Evidence provenance | COMPLETE | `lib/evidence-kinds.ts`, `lib/evidence-model.ts`, STORED / display-chain notices; `test:evidence` |
| Source traceability | COMPLETE WITH LIMITATIONS | Pack `sources-traceability.json`; fixture READMEs; historical Neon provenance audited in Phase 4 docs (read-only) |
| Evidence classification | COMPLETE | Evidence kinds; binder catalog PUBLIC / SYNTHETIC / USER_SUPPLIED (`lib/research/evidence-binder.ts`) |
| Reproducible reference records | COMPLETE WITH LIMITATIONS | Fixtures A–E; synthetic intake cases; pack JSON — **not** site-measured L4/L5 |

**Limitations:** Public/historical/synthetic sources dominate; no field-measured dual-path independence; many Neon rows lack `modelVersion` (`unrecorded`).

---

## Phase 2 — Open Methodology

**Phase status:** **COMPLETE WITH LIMITATIONS**

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Research methodology | COMPLETE | `/methodology`, `/assumptions`, `/limitations`, `/research-prototype`; Phase 4–6 methodology docs |
| Scope and assumptions | COMPLETE | Assumptions / limitations pages; non-validation statements in P5 protocols |
| Evidence interpretation | COMPLETE | L1–L5 maturity model (`phase-5-field-validation-protocol.md`); intake assessment procedure |
| Uncertainty communication | COMPLETE | UNKNOWN handling in workflow, Dependency Lab, fixtures A/B independence UNKNOWN |
| Reproducibility and transparency | COMPLETE WITH LIMITATIONS | Deterministic scoring + CI validators; browser-local research persistence only |

**Limitations:** Methodology readiness ≠ independent peer review or field validation.

---

## Phase 3 — Independent Scrutiny

**Phase status:** **COMPLETE WITH LIMITATIONS** (architecture) / **BLOCKED** (executed independent review)

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Review architecture | COMPLETE | REVIEW-01/02 packages on main checkout; Phase 3 engagement docs in this worktree |
| Independent review criteria | COMPLETE | REVIEW guides / handover checklist (`phase-3-review-01-handover-checklist.md`) |
| Challenge and contradiction registers | COMPLETE WITH LIMITATIONS | D-01–D-13 **open** (short form in handover checklist); Fixture E contradiction demo |
| Evidence sufficiency requirements | COMPLETE | P5 gates, request templates, restricted-handling docs |
| Review traceability | COMPLETE WITH LIMITATIONS | Baseline hashes verified when packages present; packages **not** vendored in this worktree |
| Technical readiness for independent scrutiny | COMPLETE WITH LIMITATIONS | Packages + decision docs ready; **no** signed permission / named reviewer / executed findings in-repo |

**Critical:** Do **not** mark Phase 3 externally complete. No independent reviewer findings are recorded in this repository.

D-01–D-13 remain **OPEN** (summaries in `phase-3-review-01-handover-checklist.md`). Closing them requires human + review evidence — not agent alone.

---

## Phase 4 — Model Development

**Phase status:** **COMPLETE WITH LIMITATIONS**

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Model architecture | COMPLETE | Two-layer deterministic engine; advisor intelligence composition |
| Scoring methodology | COMPLETE | Documented Model v0.4; methodology UI |
| Deterministic calculations | COMPLETE | `test:score`; homepage recomputation in `test:boundaries` |
| Model governance | COMPLETE WITH LIMITATIONS | Frozen v0.4; scoring-engine hashes informational in boundaries (drift does not auto-fail) |
| Sensitivity and uncertainty | COMPLETE WITH LIMITATIONS | Caps / hard rules disclosed; D-02 and related items still open |
| Version control and reproducibility | COMPLETE | `MODEL_VERSION = gryps-signature-v0.4`; `displayModelVersion` / unrecorded labelling |

**Preserved:** Model v0.4 — **no** v0.5.  
**Open methodology questions:** D-01 (path/independence encoding), D-06 (catalog id count), D-11 (label vs catalogue confidence), plus D-02–D-05, D-07–D-10, D-12–D-13.

Supporting Phase 4 research (dependency model, fixtures, lab, terminology) is implemented and CI-covered (`test:fixtures`, `test:dependency-lab`). See `phase-4-consolidation-and-exit-report.md`.

---

## Phase 5 — Data and Validation

**Phase status:** **COMPLETE WITH LIMITATIONS** (internal architecture) / **NOT STARTED** (executed field validation)

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Evidence ingestion architecture | COMPLETE | `lib/research/evidence-intake.ts`; synthetic cases; `test:evidence-intake` |
| Source quality and provenance | COMPLETE WITH LIMITATIONS | Pack + fixtures + binder; L1 public pack only for Lapland envelope |
| Historical and real-world evidence | COMPLETE WITH LIMITATIONS | Historical enrichment fields; `lib/real-data-evidence.ts`; Neon stored rows (read); Sprint 5 comparison docs |
| Data quality controls | COMPLETE | Intake assessment procedure; restricted-handling; contradiction principles |
| Validation methodology | COMPLETE | Field protocol, Lapland pilot plan, acquisition feasibility/register (docs) |
| Evidence gaps and UNKNOWN | COMPLETE | Pack unknowns; fixture UNKNOWN independence; workflow UNKNOWN→Advisor honesty |
| Reproducibility | COMPLETE WITH LIMITATIONS | Pack hash-locked; intake synthetic only |

### Phase 5 document posture (public Git vs local)

**Committed (public-safe methodology):** acquisition gates, feasibility, register, assessment, intake model, request templates, readiness assessment, field protocol, interview framework, pilot criteria, Lapland plan, Nordic pack report, restricted handling, etc.

**Local-only (excluded from public staging; preserved untracked):**

1. `phase-5-industrial-organisation-target-register.md`  
2. `phase-5-evidence-provider-target-register.md`  
3. `phase-5-industrial-participant-strategy.md`  
4. `phase-5-industrial-engagement-sequence.md`  
5. `phase-5-external-engagement-sequence.md`  
6. `phase-5-external-engagement-decision-register.md`  
7. `phase-5-external-evidence-request-matrix.md`  

These support **internal** readiness planning. They are **not** evidence of contact, willingness, or participation.

**Not claimed:** Public documentation or historical datasets as independent field validation.

---

## Phase 6 — Research Platform

**Phase status:** **COMPLETE WITH LIMITATIONS** (feature freeze after P6-S12; corrective Preview fix `e89d4eb`)

| Sprint | Status | Evidence |
| --- | --- | --- |
| P6-S1 Architecture / roadmap / gates | COMPLETE | `phase-6-*-architecture*.md`, quality gates, roadmap |
| P6-S2 CI validators + boundaries | COMPLETE | `scripts/verify-*.ts`, `.github/workflows/ci.yml`, `test:boundaries` |
| P6-S3 Research workflow | COMPLETE | `/research/workflow`, `workflow-context.ts`, `test:workflow` |
| P6-S4 Mock multi-agent QA | COMPLETE | `lib/qa/*`, seeded defects, `test:qa-agents` |
| P6-S5 Change-aware task QA | COMPLETE | `test:task-qa` |
| P6-S6 Execution + snapshots | COMPLETE | `test:qa-execution` |
| P6-S7 Live AI reviewers | **BLOCKED** (live) / infrastructure COMPLETE | `lib/qa/live/*`, `test:qa-live` gated; no paid calls in ordinary CI |
| P6-S8 Platform integration honesty | COMPLETE | Workflow / workspace / Advisor integration (inventory) |
| P6-S9 Evidence Binder | COMPLETE | `evidence-binder.ts`, `EvidenceBinderPanel`, `test:evidence-binder` |
| P6-S10 Persistent annotations | COMPLETE | `evidence-annotation-store.ts`, `test:evidence-annotations` |
| P6-S11 Workflow integrity | COMPLETE | `workflow-integrity.ts`, `test:workflow-integrity` (7/7) |
| P6-S12 Release-readiness freeze | COMPLETE | `phase-6-s12-*.md`; READY WITH LIMITATIONS |

| Platform concern | Status | Evidence |
| --- | --- | --- |
| Application architecture | COMPLETE WITH LIMITATIONS | Next.js 16 / React 19 app; localStorage research stores |
| Research interface | COMPLETE | Workflow, Library, Workspace, Dependency Lab, Binder |
| Deterministic QA | COMPLETE | `test:research-qa` suite |
| Data integrity | COMPLETE WITH LIMITATIONS | Boundaries + binders; browser-local only |
| Security / boundary testing | COMPLETE WITH LIMITATIONS | Boundaries, secret-exposure seeded defect, `.env` gitignored; no Playwright |
| Deployment | COMPLETE WITH LIMITATIONS | Preview on development branch Ready (`e89d4eb`); production/`main` not updated by this programme |

**P6-S7 preserved:** Live AI remains **paused / BLOCKED**.

---

## Phase 7 — R&D and Field Validation Readiness

**Phase status:** **IN PROGRESS** (internal methodology + local tooling scaffolding) / **NOT STARTED** (executed experiments & fieldwork)

**Batch 2.4 note:** Local working-tree A4 schema/validator, Batch 2.1 create-only store, and Batch 2.2 CLI (`draft` / `validate` / `export`) were independently **APPROVED** in Batch 2.3 for **synthetic local** draft, validation, and stdout export only. Those artefacts are present in the development working tree relative to HEAD `e89d4eb` and are **not** claimed as committed programme delivery until a separate staging/commit approval. They are **not** experiment execution, field validation, provider confirmation, Neon persistence, live AI, or an experiment-runner UI.

| Sub-phase | Status | Evidence |
| --- | --- | --- |
| Research experiment architecture | COMPLETE WITH LIMITATIONS (tooling) / NOT STARTED (execution) | Field protocol + Lapland pilot plan + intake lifecycle; local `gryps-experiment-record-v0` + `.gryps-experiments` store + CLI scaffolding (Batch 2.3 APPROVED); **no** dedicated Phase 7 experiment-runner UI; **no** executed experiments |
| Field-validation protocols | COMPLETE WITH LIMITATIONS | `phase-5-field-validation-protocol.md` (methodology only) |
| Test scenarios | COMPLETE WITH LIMITATIONS | Fixtures A–E; synthetic intake; workflow stages — not operational scenarios |
| Data collection specifications | COMPLETE WITH LIMITATIONS | Acquisition register / request templates (committed); target/outreach docs local-only |
| Validation acceptance criteria | COMPLETE WITH LIMITATIONS | L1–L5 + flags in field protocol; no executed acceptance runs |
| Research partner requirements | COMPLETE WITH LIMITATIONS (document) / NOT STARTED (engagement) | Working-tree `phase-7-research-partner-requirements.md` (`gryps-research-partner-requirements-v0`): prepared; independently **APPROVED WITH LIMITATIONS**; F1/F2 corrections verified (Batch 3.1 **PASS**); **human approval to share still pending**; **no outreach authorised or performed**; does not select a pilot, send Templates A–D, or validate evidence. Local-only Phase 5 engagement docs remain internal and separate |
| Technical readiness and limitations | COMPLETE WITH LIMITATIONS | P6-S12 READY WITH LIMITATIONS; Phase 3 review packages ready but unexecuted |

**Local tooling limitations (non-blocking; Batch 2.3):** A4 does not yet runtime-enum-check `claims[].independence`; CLI verify exercises `runExperimentCli` in-process (not process spawn); store symlink/junction and concurrent-writer risks remain residual filesystem limitations.

**Still open / not claimed:** D1 fieldwork; D2 provider confirmation; D3 **human share approval and external engagement** (document prep reviewed — not outreach); B2 independent scientific review; experiment-runner UI; Neon evidence vault writes; P6-S7 live AI; Model v0.5.

**Buildable internally (remaining):** acceptance checklists as docs/code fixtures; limitation registers — without outreach or field claims.  
**Not authorised by this register update:** outreach, fieldwork, Neon writes, scoring changes, or external sharing of D3 without human approval.

---

## Cross-cutting programme state (2026-11-27)

| Topic | State |
| --- | --- |
| Phase 1–6 feature programme | Committed on development branch (`7284afc` + `e89d4eb`) |
| Vercel Preview | Corrective commit Ready; Kiruna signature route HTTP 200 |
| Production / `main` | Unchanged (`dc73abc`) |
| Independent reviews (B2) | Not executed |
| Field validation (D1) / provider confirmation (D2) | Not executed |
| Local experiment-record workflow (A4 + store + CLI) | Working-tree scaffolding independently APPROVED (Batch 2.3); synthetic draft/validate/export only — not field evidence |
| D3 research-partner requirements | Working-tree document prepared; independently APPROVED WITH LIMITATIONS; F1/F2 verified (Batch 3.1 PASS); human share approval pending; external engagement not started — not pilot selection or evidence validation |
| Model v0.5 | Not started |
| D-01–D-13 | All open |
| Playwright smoke | Not installed / NOT RUN |
| Local-only Phase 5 engagement docs | Preserved untracked |
| P6-S7 live AI | Remains BLOCKED |

---

## Companion documents

- `docs/development/GRYPS-REMAINING-DEVELOPMENT-BACKLOG.md`
- `docs/development/GRYPS-FINAL-COMPLETION-CRITERIA.md`

## Related inventory (do not duplicate as masters)

- `docs/methodology/phase-6-s12-development-inventory.md` (sprint-level; VCS note outdated vs `7284afc`)
- `docs/methodology/phase-6-s12-final-completion-report.md`
- `docs/methodology/phase-4-consolidation-and-exit-report.md`
