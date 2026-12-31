# Private review package

Staging folder for a technical check. It is not a distribution, not a permission, and not a commit.

The development checkout was not modified to build this folder. Scoring files here are copies. Model v0.4 formulas were not edited.

## What a reviewer can run here

From this directory, after `npm ci`:

```bash
npm run test:score
npm run typecheck
```

`npm run test:score` runs `scripts/verify-deterministic.ts`. It does not need the reference-scenario archive.

`npm run test:terrain` is not supported in this folder. The script in the development checkout embeds offshore degrees and imports the Ivalo series and the scenario module. Those were not copied. See below.

`npm run build` is not supported. This folder is not the Next.js application.

## Withheld, and where the development checkout still has them

Inspect these only in a checkout you are already allowed to read. They were not copied because redistribution is not established.

| Withheld                                      | Development path                                                                      | Why it is not here                                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| EU-DEM elevation archive                      | `lib/nordic-reference/elevation-samples.ts` in the development checkout               | Not part of this baseline. REVIEW-01 held a Kittilä-only subset. This package holds neither |
| Offshore position, depth, and scenario text   | `lib/nordic-reference/scenarios.ts`, `docs/reference-scenarios/north-sea-offshore.md` | Factpage licence unverified                                                                 |
| Ivalo centroid, tags, rays, and query strings | `lib/nordic-reference/elevation-samples.ts`, `lib/nordic-reference/scenarios.ts`      | OpenStreetMap ODbL. Share-alike inside this proprietary package is not cleared              |
| Church coordinate                             | `lib/nordic-reference/scenarios.ts`                                                   | Wikivoyage CC BY-SA. Same share-alike limit                                                 |
| Terrain test                                  | `scripts/verify-terrain.ts`                                                           | Asserts the withheld series                                                                 |
| Reference pages                               | `app/research/reference/`                                                             | Render the withheld text                                                                    |
| Portfolio screenshots                         | `docs/portfolio-screenshots-2026-11-19/`                                              | Out of scope                                                                                |
| Secrets                                       | `.env`, `.env.local`                                                                  | Not method                                                                                  |

No elevation samples are included. `THIRD-PARTY-NOTICES.md` covers the vendored MIT package and states that the EU-DEM extract is absent. Elevation samples do not enter the 0–100 Signature.

## Scores

`lib/hero-demo.ts` is the homepage input. The engine result 83 is a regression baseline for that input object, not measured resilience of a mine. Reference Signature totals are not in this folder. They are withheld in the application. D-01 through D-13 are not resolved. The full register is `docs/methodology/discrepancy-register.md` in the development checkout. It is not copied here because one entry quotes the OpenStreetMap centroid.

## Dependency closure for `test:score`

`scripts/verify-deterministic.ts` imports `lib/deterministic-score.ts`, which imports `lib/advisor-priorities.ts`, `lib/advisor-intelligence.ts`, `lib/evidence-model.ts`, and `lib/model-constants.ts`. `tsconfig.json` defines the `@/` alias. `lib/scoring.ts` and `lib/signature-meta.ts` are included so the hard-cap split can be read. They are not on the `test:score` import path. `npm ci` needs `package-lock.json` and `vendor/braces`.
