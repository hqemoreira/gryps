# GRYPS methodology documents — public vs local index

**Purpose (backlog A5):** Tell contributors which Phase 5 / methodology paths are safe to stage for the **public** GitHub repository, and which must stay **local-only**.

**Rule:** Never use `git add -A` or `git add docs/methodology/`. Stage explicit pathspecs only.

**This index does not reproduce** the content of local-only documents (no target lists, contacts, outreach plans, or willingness assessments).

---

## Public / commit-eligible (when intentionally staged)

Committed methodology under `docs/methodology/` includes, among others:

- Phase 3 review architecture docs (`phase-3-*.md`) that do **not** embed outreach shortlists as live contact plans in the public tree  
- Phase 4 research / dependency / terminology docs  
- Phase 5 **process** docs: acquisition gates, feasibility, register, assessment, intake model, request templates, readiness assessment, field protocol, interview framework, pilot criteria, Lapland plan, Nordic pack report, restricted handling  
- Phase 6 platform / QA / sprint completion docs  
- `evidence-packs/nordic-lapland-dual-path-v0/` (**immutable** — hash-locked)  
- `fixtures/` and `qa-fixtures/`  
- Task-start stamps/status for P6-S10–S12 (attribution snapshots)

Canonical programme masters live under `docs/development/` (separate folder).

---

## Local-only — do **not** `git add`

These seven Phase 5 engagement / target documents remain on disk for internal planning. They must **not** be staged for the public `hqemoreira/gryps` repository:

1. `phase-5-industrial-organisation-target-register.md`  
2. `phase-5-evidence-provider-target-register.md`  
3. `phase-5-industrial-participant-strategy.md`  
4. `phase-5-industrial-engagement-sequence.md`  
5. `phase-5-external-engagement-sequence.md`  
6. `phase-5-external-engagement-decision-register.md`  
7. `phase-5-external-evidence-request-matrix.md`  

They are **not** evidence of contact, participation, or willingness. Presence locally ≠ public publication.

They are intentionally **not** listed in `.gitignore`, so `git status` keeps reminding maintainers they exist and are untracked.

---

## Generated / accidental — ignore candidates (see `.gitignore`)

| Pattern / path | Reason |
| --- | --- |
| `docs/methodology/_p6-s12-*.log` | Generated S12 audit logs |
| `scripts/_sprint5-comparison-out.json` | Local sprint dump |
| `scripts/_sprint5-historical-inputs.json` | Local sprint dump |
| `/{}` (repo-root empty file) | Accidental artefact |

These are not research sources. Ignoring them does not hide meaningful methodology or application source.

---

## Related

- `docs/development/GRYPS-SEVEN-PHASE-MASTER-REGISTER.md`  
- `docs/development/GRYPS-REMAINING-DEVELOPMENT-BACKLOG.md` (items A2, A5)  
- Staging discipline: explicit pathspecs only; never publish local-only engagement material  
