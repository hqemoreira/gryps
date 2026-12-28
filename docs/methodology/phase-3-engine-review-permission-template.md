# Engine review permission — unissued template

Status: **unissued template**. Not signed. Not a licence grant. Not a legal opinion. `LICENSE` is unchanged.

This wording applies only to **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**. It does not apply to GRYPS-MODEL-v0.4-ENGINE-REVIEW-01, which remains a separate historical folder that still contains a Kittilä EU-DEM extract.

The copyright holder fills the placeholders and signs before any copy is sent. Until then, this document authorises no one.

## Parties

Copyright holder: Henrique Moreira, as named in the repository `LICENSE`.

Reviewer or reviewers (legal name and contact). Leave blank until identified:

1. `[REVIEWER 1 LEGAL NAME]` — `[CONTACT]`
2. `[REVIEWER 2 LEGAL NAME, OR DELETE THIS LINE]` — `[CONTACT]`

No other person is a reviewer under this document.

## Package

Exact identifier: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**.

The package is the folder `review-package-02/` whose file hashes are listed in `review-package-02/BASELINE.md`. SHA-256 of `BASELINE.md` itself: `01ca1f4cb59ad91c741442a7000ff8ecb4ebc83ba00404bd60a5e311b3c0585a`.

Repository HEAD named in that baseline: `dc73abc5e644bbe117e79b8b57733bf5e9f432b4`. The package is not a Git tag and not a commit. Current-checkout note, 2026-12-28: repository HEAD is now `95f4036`. This template still grants nothing and still names REVIEW-02, not current `main`.

This permission covers that folder only, plus the annex at the end if the holder leaves each annex line in the signed copy. It does not cover the rest of the GRYPS repository, `review-package/`, the reference-scenario archive, `scripts/verify-terrain.ts`, the Next.js application, secrets, or `docs/methodology/discrepancy-register.md`.

How to read the package: `review-package-02/REVIEW-GUIDE.md`. Supported checks: `npm ci`, `npm run test:score`, and `npm run typecheck`. Terrain tests, reference-scenario reproduction, and a production build are not part of this permission.

## GRYPS material and third-party material

Permission to inspect original GRYPS text and code in the hashed folder comes only from the copyright holder’s signature. That signature does not set the terms for third-party material.

| Item                                                                                     | Governing terms                                                                                                                                         |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GRYPS scoring sources, package README, review guide, and methodology notes in the folder | This document, once signed. Ownership stays with the holder                                                                                             |
| `vendor/braces`                                                                          | MIT licence in `vendor/braces/LICENSE`, copyright Jon Schlinkert. MIT does not apply to GRYPS                                                           |
| Dependencies installed by the reviewer with `npm ci`                                     | Each package’s own licence. The holder does not ship `node_modules`                                                                                     |
| EU-DEM sample values                                                                     | Not in this package. The development checkout keeps the 83-location archive. REVIEW-01 keeps a Kittilä-only subset. This document does not grant either |

`lib/evidence-model.ts` in the package contains catalog sentences that name EU-DEM v1.1 and European Union funding. Those sentences are copied GRYPS source. They are not elevation samples. The score does not read an elevation archive. This document does not decide the terms of the EU-DEM dataset, because the dataset values are not included.

## Permitted purpose

Private, non-commercial technical evaluation of Model v0.4 as implemented in the package. The evaluation is criticism of a research prototype. It is not a certification, an endorsement, or a decision to build Model v0.5.

83 · B is a regression result for the hard-coded homepage input. It is not a measurement of operational resilience.

## Permitted activities

The named reviewers may:

- Read the package and any annex line left in the signed copy.
- Install dependencies with `npm ci` and run `npm run test:score` and `npm run typecheck`.
- Analyse the implementation and the written notes in the package.
- Prepare review feedback and return it to the holder.

They may keep temporary working copies and the `node_modules` tree created by that install, on machines they control, until expiry.

## Not permitted

- Redistribution, publication, or sublicensing of the package, the annexes, or feedback as a public review of GRYPS.
- Commercial use, resale, or use in a product or service offered to others.
- Deploying the code to serve a third party.
- Sharing the copy with a person who is not named above.
- Removing or altering `THIRD-PARTY-NOTICES.md` or `vendor/braces/LICENSE`.
- Any statement that GRYPS, the European Union, a data publisher, or the reviewer endorses the method.
- Treating this document as a transfer of ownership or of other intellectual property.
- Requesting or receiving `review-package/` (REVIEW-01) or the elevation archive under this document.

## Confidentiality

The package and the annexes are confidential to the named reviewers and the holder. The reviewers do not post them, describe their non-public contents in public, or retain them after expiry except for feedback already delivered to the holder.

## Feedback and attribution

The reviewer sends feedback to the holder, using `phase-3-reviewer-questionnaire.md` when that annex line remains. Findings are comments. They do not change Model v0.4.

The reviewer’s own wording remains the reviewer’s. This document does not assign that copyright to the holder. The holder may keep the feedback and store it in the private findings register. The holder does not publish the feedback, and the reviewer does not publish it, unless they agree that in a later writing.

Attribution of a criticism stays with the reviewer. The feedback is not a certification the reviewer may display.

## Term, handling, and deletion

Permission starts: `[START DATE, YYYY-MM-DD]`

Permission ends: `[EXPIRY DATE, YYYY-MM-DD]`

On the expiry date, or when the holder withdraws the permission in writing, whichever is earlier, each reviewer deletes the package, the annexes, working copies, and `node_modules` created for this review, and confirms deletion to the holder in writing. Feedback already sent to the holder is kept by the holder under the feedback section.

## Signature

By signing, the holder grants the permitted activities to the named reviewers for REVIEW-02 only. The reviewer signs to acknowledge the limits. Neither signature is on this template.

Copyright holder

Name: Henrique Moreira

Signature: `[UNSIGNED]`

Date: `[UNSIGNED]`

Reviewer 1

Name: `[REVIEWER 1 LEGAL NAME]`

Signature: `[UNSIGNED]`

Date: `[UNSIGNED]`

Reviewer 2, if any

Name: `[UNSIGNED OR DELETE]`

Signature: `[UNSIGNED]`

Date: `[UNSIGNED]`

## Annexes — not part of the hashed package

These four files are separate unversioned review materials. They are not listed in `BASELINE.md`. The package hashes do not cover them. Strike any line that is not to be sent. A struck line is not permitted.

- `docs/methodology/phase-3-review-assessment-framework.md` — review areas A–F.
- `docs/methodology/phase-3-reviewer-questionnaire.md` — blank questionnaire, including the option to reject the scoring approach.
- `docs/methodology/phase-3-review-findings-register.md` — empty findings register.
- `docs/methodology/model-v0.5-entry-criteria.md` — unmet gates before any Model v0.5 design. No weights or architecture are selected.

Excluded. Not an annex:

- `docs/methodology/discrepancy-register.md` — D-07 quotes an OpenStreetMap centroid that this package does not contain.
- `review-package/` — historical baseline REVIEW-01, including its Kittilä EU-DEM extract.
- The remainder of the repository, including reference scenarios and the terrain test.

Last updated: 2026-11-26.
