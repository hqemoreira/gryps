# Phase 3 baseline manifest

Status: proposed file list. Not a commit. Nothing in the working tree was deleted or staged for this document.

Date: 2026-11-26.

HEAD remains `dc73abc` (`Merge branch 'ui/prototype-status-chip'`). The baseline is that commit plus the working-tree paths below. Those paths are uncommitted, so this list is not yet a reviewable snapshot. `docs/methodology/phase-3-readiness.md` requires a frozen revision before anything is sent.

## Licensing

This is a reading of `LICENSE` at the repository root. It is not a legal opinion, and the licence file was not changed.

The licence is a proprietary licence, copyright 2026 Henrique Moreira, all rights reserved. It permits viewing and reading for education and reference, forking in order to submit pull requests or issues to the original repository, and running the code locally for personal, non-commercial evaluation. It states that copying, modifying, merging, publishing, distributing, or sublicensing the code or any derivative works is not permitted without explicit written permission from the copyright holder. The same sentence covers deploying the code to serve third parties.

The methodology notes are files in that repository. The licence text says “this code or any derivative works” and “this repository contains proprietary source code”. It does not grant a separate documentation licence, and it does not say that markdown is excluded. On that wording, sending the methodology set to an external specialist is distribution and needs the copyright holder’s written permission. This manifest does not decide that permission has been given.

A separate documentation licence would be needed only if the copyright holder wants recipients to copy or reuse the notes beyond what `LICENSE` already allows. No such licence is selected. Options already listed in `open-methodology-governance.md` (leave the repository licence unchanged, or later apply CC BY 4.0 or CC BY-SA 4.0 to notes only) remain unselected.

Until that decision, and until a revision is frozen, these should stay private rather than be mailed or published as a review pack:

- The whole `docs/methodology/` set, including this manifest.
- `docs/reference-scenarios/`.
- Phase 1 source that is still only in the working tree (`app/research/reference/`, `lib/nordic-reference/`, `lib/terrain-geometry.ts`, and the other paths in the lists below).
- `docs/portfolio-screenshots-2026-11-19/`, which is outside the baseline and is a portfolio handoff, not a method note.

The file `LICENSE` itself stays as it is.

## Include — Phase 1 implementation and evidence

Untracked application and evidence files:

- `app/research/reference/page.tsx`
- `app/research/reference/[slug]/page.tsx`
- `components/ReferenceScenarioIndex.tsx`
- `components/ReferenceScenarioView.tsx`
- `lib/terrain-geometry.ts`
- `lib/nordic-reference/elevation-samples.ts`
- `lib/nordic-reference/scenarios.ts`
- `lib/nordic-reference/terrain-profile.ts`
- `scripts/verify-terrain.ts`
- `docs/reference-scenarios/README.md`
- `docs/reference-scenarios/data-sources.md`
- `docs/reference-scenarios/limitations.md`
- `docs/reference-scenarios/lapland-mining.md`
- `docs/reference-scenarios/north-sea-offshore.md`
- `docs/reference-scenarios/nordic-grid-substation.md`

Tracked edits that belong to Phase 1 (reference routes, ED50 notice, evidence wording, terrain test script):

- `README.md` (adds `/research/reference`; the rest of that diff is whitespace on two existing lines)
- `app/page.tsx`
- `app/sitemap.ts`
- `components/ResearchLibraryView.tsx`
- `components/ScenarioLibraryView.tsx`
- `lib/evidence-model.ts`
- `lib/research-docs.ts`
- `package.json` (adds the `test:terrain` script only)

## Include — Phase 2 methodology

- `docs/methodology/phase-1-closure.md`
- `docs/methodology/scoring-model-v0.4.md`
- `docs/methodology/evidence-classification.md`
- `docs/methodology/reference-scenario-schema.md`
- `docs/methodology/reproducibility-and-versioning.md`
- `docs/methodology/open-methodology-governance.md`
- `docs/methodology/discrepancy-register.md`
- `docs/methodology/model-development-decisions.md`

The schema file is a specification. It is not an implemented data contract. The discrepancy register leaves D-01 through D-13 unresolved. `scoring-model-v0.4.md` and `phase-3-review-package.md` both call the homepage result 83 · B a regression baseline for the demo inputs, not evidence of operational resilience.

## Include — Phase 2.5 design brief

- `docs/methodology/future-assessment-design-brief.md`

Candidate dimensions and the four presentation styles are not an approved model and do not add scores.

## Include — Phase 3 review package

- `docs/methodology/phase-3-review-package.md`
- `docs/methodology/phase-3-readiness.md`
- `docs/methodology/phase-3-review-permission-plan.md`
- `docs/methodology/phase-3-review-reproducibility.md`
- `docs/methodology/phase-3-baseline-manifest.md` (this file)

The review package discloses D-01 through D-13 by summary and points at the register. It does not resolve them. Readiness says external review has not been done and the pack is not cleared to send. The permission plan is a proposal for the copyright holder. It is not an issued licence. The reproducibility note records commands checked in this checkout. Neither file changes Model v0.4.

## Do not include

Present in the working tree, and not part of this baseline:

- `docs/portfolio-screenshots-2026-11-19/` (eight PNG files and `PORTFOLIO_HANDOFF.md`). Dated 2026-11-19, tied to the already published commit `dc73abc`, and written as a portfolio handoff. The handoff itself says not to commit the folder unless asked. It is not Phase 1 evidence and not methodology.

Unchanged since `dc73abc`, so they are not in the working-tree diff. A review copy of the project still needs them. Leaving them out would hide the scoring authority and the licence:

- `LICENSE`
- `lib/deterministic-score.ts`
- `lib/scoring.ts`
- `lib/model-constants.ts`
- `lib/signature-meta.ts`
- `lib/hero-demo.ts`
- `lib/real-data.ts`
- `scripts/verify-deterministic.ts`
- `package-lock.json`

No scoring formula and no homepage input set is in the working-tree diff. Application edits in the tracked list above are the Phase 1 surface changes already described in the closure and the review package (reference routes, ED50 coordinate notice, evidence-catalog wording). This manifest does not add further behaviour. The smallest file set to send, and the files that must not be sent, are proposed in `phase-3-review-permission-plan.md`.

## Still to review before a commit exists

A commit was not created. These items are why the list is not yet a baseline a reviewer can clone:

- Written permission if the notes or the new source are to leave the repository. See the licensing section.
- One revision that contains this list. Until then, reviewers cannot name a commit.
- The README diff mixes the Phase 1 route line with whitespace-only edits. Harmless, but worth a look so a later commit message does not treat the whitespace as a content change.
- Portfolio screenshots remain untracked on purpose. Do not add them when the baseline is eventually committed.
- D-01 through D-13 stay open. Including the register is required. Fixing the code is not part of this manifest.

Last updated: 2026-11-26.
