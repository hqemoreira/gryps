# GRYPS — Remaining Development Backlog

**Document type:** Prioritised technical backlog  
**Companion:** `GRYPS-SEVEN-PHASE-MASTER-REGISTER.md`  
**Recorded:** 2026-11-27  
**Audit HEAD:** `e89d4ebd9c443debc0fd6c9688656ce022918fdf`  
**Branch:** `development/phase-4-evidence-integrity`

This backlog separates **repository-completable** work from work that needs **external evidence**, **independent review**, **field validation**, or **explicit user approval**.

**Out of scope for automatic execution:** outreach, sales, commercialisation, Neon schema changes, Model v0.5, paid live AI, production deploy/merge to `main`.

---

## Work classes

| Class | Meaning |
| --- | --- |
| **R** | Completable entirely in the repository |
| **E** | Requires external evidence (public or restricted) |
| **I** | Requires independent human review |
| **F** | Requires real-world field validation |
| **A** | Requires explicit user approval before start |

---

## Priority band A — Internal technical consolidation (do first)

### A1 — Align outdated sprint VCS notes with commits
| Field | Content |
| --- | --- |
| Phase / sub-phase | Cross-cutting · documentation hygiene |
| Requirement | Annotate or amend narrative in P6-S12 inventory/completion reports so they no longer claim “all work uncommitted” |
| Existing | `7284afc`, `e89d4eb` on development branch |
| Remaining | Doc note / errata only (do not rewrite protected packs) |
| Dependencies | None |
| Acceptance | Readers cannot confuse current VCS with pre-commit freeze text |
| Verification | Manual doc review |
| Risk | Low |
| Class | **R** · **A** (if editing committed methodology reports) |

### A2 — Ignore generated S12 logs and accidental `{}`
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 6 · repo hygiene |
| Requirement | Add `.gitignore` entries for `_p6-s12-*.log` and optionally `{}` / sprint JSON dumps |
| Existing | Files remain untracked |
| Remaining | `.gitignore` update + confirm status clean of those paths |
| Dependencies | None |
| Acceptance | `git status` no longer lists those generated artefacts as ?? |
| Verification | `git status --short` |
| Risk | Low |
| Class | **R** · **A** |

### A3 — Playwright smoke for Site→Report deep-links (optional)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 6 · QA |
| Requirement | Minimal smoke: `/research/workflow` and one signature deep-link load without console crash |
| Existing | Deterministic `test:workflow-integrity`; Playwright **not** installed (P6-S12) |
| Remaining | DevDependency + 1–2 smoke specs; CI optional job |
| Dependencies | User approval for new dependency |
| Acceptance | Smoke passes locally; does not call live AI or Neon writes |
| Verification | `npx playwright test` (once added) |
| Risk | Medium (dependency surface) |
| Class | **R** · **A** |

### A4 — Phase 7 experiment record schema (+ local store / CLI scaffolding)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 7 · research experiment architecture |
| Requirement | Versioned schema for experiment intent, claims under test, evidence levels L1–L5, acceptance outcome, UNKNOWN retention; local persistence and CLI for synthetic drafts |
| Status | **COMPLETE WITH LIMITATIONS** — locally implemented; independently **APPROVED** (Batch 2.3) for schema/tooling only |
| Existing | `gryps-experiment-record-v0` + `validateExperimentRecord` (`lib/research/experiment-record.ts`); create-only store (Batch 2.1); CLI `draft` / `validate` / `export` (Batch 2.2); `docs/methodology/phase-7-experiment-*.md`; verify scripts |
| Remaining (optional / non-blocking) | Runtime enum-check for `claims[].independence`; optional process-spawn CLI tests; residual store symlink/junction and concurrent-writer filesystem risks (documented, not eliminated) |
| Explicitly **not** remaining under A4 | Experiment execution, field/pilot validation, provider L3 confirmation, D3 sanitised partner pack, B2 scientific review, experiment-runner UI, Neon persistence, live AI, record overwrite/replace |
| Dependencies | Align with existing L1–L5 vocabulary (met) |
| Acceptance | Met for local scaffolding (Batch 2.3); no scoring/Neon changes |
| Verification | `npm run test:experiment-record` · `test:experiment-store` · `test:experiment-cli` · Batch 2.3 independent review |
| Risk | Low (tooling); premature field claims remain a programme risk if wording is overstated |
| Class | **R** (scaffolding done) · follow-ons optional **R** · **A** |

### A5 — Public vs local methodology index
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 5 · governance |
| Requirement | Document which Phase 5 files are public-committed vs local-only (seven engagement docs) |
| Existing | Practice established in staging audit; files still local |
| Remaining | Index section (this backlog + master register already list them; optional `README` under methodology) |
| Dependencies | None |
| Acceptance | Contributors know not to `git add` the seven files |
| Verification | Manual |
| Risk | Low |
| Class | **R** |

### A6 — Comparison engine depth (optional)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 6 · research workflows |
| Requirement | Deeper pairwise / multi-assessment comparison beyond current workspace UI |
| Existing | Basic workspace compare / export |
| Remaining | Spec + implementation if approved |
| Dependencies | Freeze of Model v0.4 remains |
| Acceptance | Comparison does not invent independence or close D-items |
| Verification | New verify script under `test:research-qa` |
| Risk | Medium |
| Class | **R** · **A** |

---

## Priority band B — Governance and disclosure (repo + human)

### B1 — Keep D-01–D-13 explicitly open in product copy
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 3–4 · challenge register |
| Requirement | Ensure methodology / review surfaces continue to list D-01–D-13 as open; no silent closure |
| Existing | Handover checklist short form; engine unchanged |
| Remaining | Spot-check UI/docs after any future scoring-adjacent edits |
| Dependencies | None for freeze |
| Acceptance | No D-item marked closed without **I** + **A** |
| Verification | Grep + review of methodology pages |
| Risk | Low if frozen; High if scoring changes |
| Class | **R** (monitoring) · closure is **I** + **A** |

### B2 — Independent REVIEW-02 execution
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 3 · independent scrutiny |
| Requirement | Named reviewer, signed permission, written findings against REVIEW-02 |
| Existing | Packages on `../gryps/review-package-02`; engagement decision docs |
| Remaining | Human engagement **outside** automatic agents; store findings under approved path |
| Dependencies | User approval; reviewer availability |
| Acceptance | Findings document with date, scope, open/closed D-items |
| Verification | Human checklist; hash baseline still matches |
| Risk | High (process / confidentiality) |
| Class | **I** · **A** (not outreach automation) |

### B3 — Model v0.5 / D-item closure programme
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 4 · model governance |
| Requirement | Only after independent scrutiny plan; change scoring only with Gate F + human approval |
| Existing | Frozen v0.4; homepage 83 · B lock |
| Remaining | Full design + regression suite redesign |
| Dependencies | B2 recommended first |
| Acceptance | New version label; updated boundaries manifest; CI green |
| Verification | `test:score`, `test:boundaries`, full `test:research-qa` |
| Risk | Critical |
| Class | **R**+**I** · **A** — **do not start in this programme by default** |

---

## Priority band C — External evidence (no field yet)

### C1 — Strengthen L1→L2 public corroboration for pack claims
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 5 · source quality |
| Requirement | Dual-source public corroboration notes for selected P5-S2 claims **without** mutating v0 pack |
| Existing | Immutable v0 pack |
| Remaining | Acquisition notes / future v1 planning only |
| Dependencies | Public sources; no invented contacts |
| Acceptance | Notes cite retrieval dates; UNKNOWN retained where uncorroborated |
| Verification | Doc review; pack hash unchanged |
| Risk | Medium |
| Class | **E** · **A** (if publishing notes) |

### C2 — Synthetic→restricted intake path dry-run (offline)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 5 · ingestion |
| Requirement | Exercise restricted-handling procedure with synthetic restricted fixtures only |
| Existing | Restricted-handling doc; synthetic intake |
| Remaining | Additional synthetic restricted cases if gaps found |
| Dependencies | None |
| Acceptance | No real PII; validators pass |
| Verification | `test:evidence-intake` (+ new cases) |
| Risk | Low |
| Class | **R** · **A** |

---

## Priority band D — Field validation and partners

### D1 — Execute Lapland / remote-site pilot (future)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 7 · field validation |
| Requirement | Site-authorised measurement / confirmation under field protocol |
| Existing | Protocol + pilot plan (methodology) |
| Remaining | Partner agreements, instrumentation, L4/L5 records |
| Dependencies | Explicit approval; legal/ethics; **no** agent outreach |
| Acceptance | Dated site-confirmed records; UNKNOWN preserved where unanswered |
| Verification | Human acceptance against protocol § acceptance criteria |
| Risk | Critical |
| Class | **F** · **A** |

### D2 — Provider-confirmed (L3) responses
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 5–7 · evidence levels |
| Requirement | Scoped written technical confirmations |
| Existing | Request templates; local-only request matrix |
| Remaining | Actual responses (human-led) |
| Dependencies | Approval gates G1–Gn; user send authority |
| Acceptance | Responses logged with scope/date; not treated as independence proof alone |
| Verification | Intake assessment procedure |
| Risk | High |
| Class | **E** · **A** |

### D3 — Research partner requirements pack (sanitised)
| Field | Content |
| --- | --- |
| Phase / sub-phase | Phase 7 · partner requirements |
| Requirement | Public-safe requirements doc **without** target lists / contacts / willingness tables |
| Status | **COMPLETE WITH LIMITATIONS (document)** — prepared in working tree; independently **APPROVED WITH LIMITATIONS**; F1/F2 corrections applied and Batch 3.1 **PASS**; **human approval to share still pending**; external engagement **NOT STARTED** |
| Existing | `docs/methodology/phase-7-research-partner-requirements.md` (`gryps-research-partner-requirements-v0`); cross-refs field protocol, Lapland plan, E1–E8, request templates; local-only Phase 5 engagement docs remain separate/internal |
| Remaining | Human approval before any external share; optional eventual staging/commit of the public-safe doc; **not** outreach, Templates A–D sends, pilot selection, or evidence validation |
| Explicitly **not** completed by D3 | Participant/provider secured; fieldwork; provider L3 responses; B2 scientific review; T5 execution |
| Dependencies | Non-commercial / non-outreach posture (holds) |
| Acceptance | Met for document preparation and independent review; no org shortlists or mailboxes in the D3 document |
| Verification | Independent review (APPROVED WITH LIMITATIONS) · Batch 3.1 F1/F2 PASS · sensitivity: no targets/contacts in D3 |
| Risk | Medium if shared without human approval or if treated as outreach authorisation |
| Class | **R** (document done) · share/engagement remain **A** |

---

## Priority band E — Explicitly deferred / blocked

| Item | Class | Notes |
| --- | --- | --- |
| P6-S7 live AI activation | **BLOCKED** · **A** | Billing / EU retention / free-capacity / approve gates |
| Cloud multi-user persistence / auth | **A** | Conflicts with current local-only research posture unless redesigned |
| Neon evidence vault schema | **A** | Protected; no silent writes |
| Commercial / marketplace features | Deferred | Non-commercial R&D phase |
| Cryptographic evidence packages | Deferred | Export companion remains non-crypto |
| Closing D-01–D-13 without review | Forbidden | Requires **I** + **A** |

---

## Recommended implementation sequence

1. **A5** public/local methodology clarity (cheap, prevents leaks).  
2. **A2** gitignore hygiene (optional, approval).  
3. **A4** Phase 7 experiment schema + local store/CLI — **scaffolding APPROVED** (Batch 2.3); optional residual hardening only if approved.  
4. **A1** errata on S12 VCS language if editing committed docs.  
5. **A3** Playwright only if demo risk justifies dependency.  
6. **B2** independent scientific review when user initiates human process (still open).  
7. **C1/C2** evidence strengthening without pack mutation.  
8. **D3** document prep reviewed (share still needs human approval); then **D1/D2** only with explicit approval — never agent outreach.  
9. **B3** Model v0.5 only after review programme (deferred).

---

## Verification commands (current baseline)

```text
npm run test:boundaries
npm run test:research-qa
npm run test:score
npm run test:experiment-record
npm run test:experiment-store
npm run test:experiment-cli
npx tsc --noEmit
npm run build
npm run test:qa-live
```

`test:qa-live` must remain infrastructure-only unless user sets live gates.  
Experiment-record tests cover **synthetic local scaffolding only** — not field validation.

---

## Risk summary

| Risk | Mitigation |
| --- | --- |
| Accidental public commit of Phase 5 engagement docs | Keep untracked; A5 index; pathspec staging discipline |
| Treating software freeze as scientific validation | Master register + completion criteria language |
| Silent D-item / scoring drift | Boundaries + Gate F; refuse agent-only closure |
| Live AI cost / retention | Keep P6-S7 blocked |
| Premature field claims | Phase 7 execution remains NOT STARTED; local A4/store/CLI APPROVED tooling ≠ T5 |
