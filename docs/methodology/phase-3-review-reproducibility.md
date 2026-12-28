# Phase 3 review reproducibility

Commands and results below were checked in this checkout on 2026-11-26. `package.json` does not declare an `engines` field. Versions here are the ones that ran, not a support promise for every other runtime.

## Runtime observed

| Tool                | Observed                                                       |
| ------------------- | -------------------------------------------------------------- |
| Node.js             | v24.15.0                                                       |
| npm                 | 11.12.1                                                        |
| Package             | `gryps@0.1.0`, `"private": true`                               |
| Next.js             | 16.4.6, pinned in `package.json` and `package-lock.json`       |
| React and react-dom | 19.3.0, pinned                                                 |
| TypeScript          | `^5` in `package.json`. The typecheck script is `tsc --noEmit` |
| Lockfile            | `package-lock.json` is present                                 |

`npm ci` installs from that lockfile. The README quick start says `npm install`. For a review copy, `npm ci` matches the lockfile more closely. This note does not claim those two commands produce byte-identical trees.

Do not copy `.env.local`. `.env.example` contains placeholders only. The score tests do not read it.

## Install and tests that were run

From the repository root, with dependencies already installed in this checkout:

```bash
npm run test:terrain
npm run test:score
```

Both exited 0.

`test:terrain` runs `npx --yes tsx scripts/verify-terrain.ts`. The script printed:

`Terrain and reference-scenario checks passed.`

`GEO elevation on meridian: Kittilä 13.6°, Troll A 21.3°. Kittilä max relief 45 m.`

The script asserts Site Conditions 12, 12, and 16 for Lapland, Ivalo, and Troll A, and `HERO_DEMO_SCORE === 83`.

`test:score` runs `npx --yes tsx scripts/verify-deterministic.ts`. It printed:

`41 · D` maritime, Inmarsat, 71.0°N

`78 · B` mining, OneWeb + Iridium, 65.0°N

`46 · D` forestry, Starlink, 68.0°N

`95 · A` research, Starlink + OneWeb + Iridium, 60.0°N

`All deterministic sanity cases passed.`

Those four lines are examples inside `assertSanityCases`. The assertions are ranges for several of them, not equality. Comments in that function do not match the integers. Discrepancy D-08. The homepage integer is equality-locked only in `scripts/verify-terrain.ts`.

`npm run typecheck` and `npm run build` were not re-run for this note. They passed earlier on this tree, on Next.js 16.4.6, before these two documents existed. Documentation-only edits do not change that build. A reviewer who wants a fresh production build runs `npm run build`. It needs network access for nothing in the score tests. The build reads `.env.local` when that file exists. Do not send that file.

The README table of useful scripts lists `test:score` and does not list `test:terrain`. The script that exists is the one in `package.json`.

## Reference scenarios

Source of the three places: `lib/nordic-reference/scenarios.ts`, elevations in `lib/nordic-reference/elevation-samples.ts`, geometry in `lib/terrain-geometry.ts`.

`npm run test:terrain` loads those modules. It does not call OpenTopoData.

Pages, after a dev server: `/research/reference`, `/research/reference/lapland-mining`, `/research/reference/north-sea-offshore`, `/research/reference/nordic-grid-substation`. `npm run dev` is the README dev command. This note does not record a browser pass of those routes for this document.

What the pages may say, and what they must not be read as:

- Site Conditions 12/20, 16/20, and 12/20 are the engine latitude band with an empty provider list.
- The 0–100 Resilience Signature is withheld.
- Illustrative architecture is not a measured network.
- Nothing on those pages is verified operational resilience.

## Homepage regression example

Inputs in `lib/hero-demo.ts`: latitude 67.0, longitude 26.0, sector mining, providers `starlink` and `iridium`, autonomy `remote-operated`, criticality `high`. `HERO_DEMO_SCORE` is the engine result for that object. The terrain test requires 83.

83 · B is a regression baseline for those inputs. It is not a measurement of a mine. The file comment says “dual independent LEO paths”. The function only receives two catalog ids. Ground stations, power, and backhaul are not inputs. See D-01 and D-11.

To see the integer without the UI, the terrain script is the checked command. A one-off call to `scoreDeterministic` with those fields is the same function the constant uses. This note does not add a new command.

## What is deterministic

`scoreDeterministic` in `lib/deterministic-score.ts`, for the same `ScoreInput`, including the homepage object and the three `siteConditionsFor` calls.

The geometry functions for the same stored rays: haversine, meridian GEO angle, clearance. Constants are a sphere of radius 6,371,000 m, GEO orbit radius 42,164,000 m, antenna height 5 m, k = 1.

`npm run test:score` and `npm run test:terrain` do not use the network.

## What is a stored snapshot

- EU-DEM elevations and the query strings in `elevation-samples.ts`, access date 2026-11-26. The raw JSON body is not stored. A later call to OpenTopoData can differ. The tests use the file, not the service.
- Coordinates and source URLs written into `scenarios.ts` and `docs/reference-scenarios/`.
- The Ivalo page label and the archived query string differ in the sixth decimal (D-07). Reproducing the query means using the strings in `elevation-samples.ts`, not the label alone.

## What is a live external source

Not used by the two test commands:

- OpenTopoData, if someone fetches again. `lib/real-data.ts` contains a five-point client. The reference pages do not call it.
- Esri tiles, if the map is opened.
- Neon, GroqCloud, and Resend, if those environment variables are set and those features are used. Score tests do not need them. `scoreSite` can call GroqCloud only when `ai_interpretation` is true and a key is present. That path can change prose. It is specified not to change the numeric score. This note did not call GroqCloud.
- `applyHardRules` runs on `scoreSite` / `scoreSiteSync`, not on `scoreDeterministic`. The homepage constant uses `scoreDeterministic` only. An Advisor request can show a different headline from `final_score` for the mixed, safety-critical, single-provider case (D-02). The tests that were run do not go through `scoreSite`.

## Expected differences

- Wall-clock fields such as `issuedAt` change every `versionSignature` call. The two test scripts do not print `issuedAt`.
- `inputHash` depends on `JSON.stringify` key order.
- Another Node version may differ where the repository has not pinned `engines`. The integers asserted above are what v24.15.0 produced.
- A machine without the uncommitted Phase 1 files cannot run `test:terrain`. Those files are only in the working tree until a commit exists.
- Opening Research Library examples can show stored scores that are not this engine (D-10). That is not a failure of `test:score`.

## Limitations to read with the results

D-01 through D-13 in `discrepancy-register.md`. EU-DEM is a hybrid surface, not a bare-earth model, and not radio visibility. Reference architectures are unknown. 83 · B is not operational resilience.

Last updated: 2026-11-26.
