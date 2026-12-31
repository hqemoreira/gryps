# Reproducibility and versioning

This copy sits inside engine baseline GRYPS-MODEL-v0.4-ENGINE-REVIEW-02. The folder does not contain `lib/nordic-reference/elevation-samples.ts` or any EU-DEM sample values. Sentences below about the elevation archive describe the development checkout’s historical record. They do not describe files in this package. This package does not support terrain tests or reference-scenario reproduction.

A later reader should be able to recompute a published GRYPS figure from the inputs, the dataset version, and the model version, or should be able to see which of those is missing. This note is the rule for that trace. It does not add a new archive format.

## What “the same assessment” means

For Model v0.4, the same `ScoreInput` passed to `scoreDeterministic` yields the same score, grade, component points, caps, risk labels, and backup ranking. `versionSignature` adds `issuedAt` (current time), `modelVersion` (`gryps-signature-v0.4`), and `inputHash` (first 16 hex characters of SHA-256 over `JSON.stringify` of the request object). Key order in that JSON changes the hash. `issuedAt` is not reproducible. The hash is reproducible only for the same key order and the same object. Longitude is inside the hashed object when the caller sent it, and outside the score.

For a Phase 1 reference page, reproducibility is the stored samples plus the geometry functions, not a live call to OpenTopoData.

Some other surfaces do not call `scoreDeterministic` at render time. `lib/example-signatures.ts` stores authored results. Two of those records set `modelVersion` to `gryps-signature-v1`. Records that omit `modelVersion` are labelled `gryps-signature-v0.4` by `resolveResearchAssessment` through the `?? MODEL_VERSION` fallback. A database hit in that function returns `signature_sites.output` as stored. Only the seed fallback calls `scoreSiteSync`. Those stored results are not a reproduction of today’s engine unless someone recomputes them and compares. See D-10.

## Original inputs

Record every value the formula reads:

- Signature: latitude, sector, autonomy, criticality, provider ids or the exact `current_setup` string, elevation if passed, priorities if passed. Note defaults that were applied (missing latitude becomes 68.2; omitted elevation becomes the sector default).
- Reference geometry: site latitude and longitude, the other endpoint, sphere radius 6,371,000 m, and the datum of each endpoint.
- Terrain profile: site elevation and the ray tuples (bearing, distance, elevation). Query strings are part of the archive so a later fetch can be compared, not so the page refetches them.

Do not reconstruct a missing input from a nearby default and still call the result a reproduction. Say that the default was used.

## Sources, URLs, and retrieval dates

Each external value needs a URL, a publisher, and a retrieval or access date. Phase 1 access date for the integrated sources is 2026-11-26, recorded in `docs/reference-scenarios/data-sources.md` and `ELEVATION_SAMPLED`.

The OpenTopoData request is not re-issued by the app at page render. The development checkout records one archived request of 83 locations in a GET to `https://api.opentopodata.org/v1/eudem25m`: 82 WGS84 strings and one ED50 string, in the development file `lib/nordic-reference/elevation-samples.ts`. That file is not in this package. GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 held a Kittilä-only subset and is a separate historical baseline. This package holds neither the full record nor that subset.

A live refetch can disagree with the archive if the upstream raster or the service changes. The published pages follow the archive. A comparison against a later response is a new sample, not a silent replacement.

## Archived snapshots

Present in the development repository. Not present in this engine package:

- EU-DEM elevations and the query strings that were sent.
- The geometry constants (Earth radius, GEO orbit radius, antenna height, mask angles, k = 1).
- The three scenario coordinates and the source URLs in code and in `docs/reference-scenarios/data-sources.md`.

Not in the repository:

- The raw OpenTopoData JSON body.
- The OSM node list for way 379937972. The centroid is stored; the nodes are not. The centroid cannot be recomputed from this tree.
- An API response from NLS, Fingrid, Kartverket, or Lantmäteriet. Those services were not called.
- A copy of the offshore factpage. It is not in the development tree. Its licence is not verified, so the transcribed figures are not in this package.

Where the snapshot is missing, the assessment is only partly reproducible. Mark that limit on the scenario. Do not backfill from memory.

## Coordinate systems and transformations

State the datum on every coordinate. Phase 1 transformations:

- Kittilä and Ivalo are treated as WGS84. No conversion step is applied.
- Troll A remains ED50. Decimal degrees are the published DMS converted by `degrees + minutes/60 + seconds/3600` only. That is not a datum transformation.
- The ED50 degrees were sent to OpenTopoData, which documents WGS84 queries. The null elevation is kept.
- Mongstad is WGS84. The distance to Troll A mixes datums and is therefore displayed to the nearest kilometre.
- Destination-point longitude wrapping in `destinationPoint` is not identical, in source text, to every intermediate used by the original fetch. The archived query strings are the authority for what was requested. `openTopoQueryDegrees` is checked against those strings by `npm run test:terrain`.

No ED50→WGS84 shift is defined in the repository. Do not add one under the name of reproducibility.

## Units and rounding

| Quantity               | Unit in code                                                        | Display                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Latitude and longitude | Decimal degrees                                                     | Six decimal places on Advisor links (`toFixed(6)`). Page labels are the strings in `scenarios.ts` and can differ, as Ivalo does |
| Elevation archive      | Metres to 0.1                                                       | Nearest metre on the scenario page (`Math.round`)                                                                               |
| Relief and mask counts | Metres, integer counts                                              | As calculated. Clearance is not all shown                                                                                       |
| Church distance        | Metres                                                              | Kilometres to 0.1 (`toFixed(1)`) → 35.0 km                                                                                      |
| Troll A–Mongstad       | Metres                                                              | Nearest kilometre → 73 km                                                                                                       |
| GEO elevation          | Degrees                                                             | One decimal. ≤ 0 becomes “below horizon” via `null`                                                                             |
| Signature points       | Integers after `Math.round` on each remap, then on the capped total | Integers                                                                                                                        |
| Site Conditions        | Integer 0–20                                                        | `points/max` and the band word                                                                                                  |

Halves in the score remap use JavaScript `Math.round` (toward +∞ for these non-negative values). Do not switch the displayed Signature to banker’s rounding without a model-version change.

## Calculation methods

Name the function and the constant set:

- Score: `scoreDeterministic` in `lib/deterministic-score.ts`, maxima in `lib/model-constants.ts`. Post-processor `applyHardRules` only on `scoreSite` / `scoreSiteSync`.
- Reference conditions: `siteConditionsFor`, which forces empty providers, `manual`, and `standard`.
- Distance and GEO angle: `haversineM`, `geoElevationDeg`.
- Mask: `geometricClearanceM` and `buildTerrainProfile`. Positive clearance means the sample is below the ray. `samplesAboveRay` counts negative clearance.
- Five-point variance: `getElevationSamples` and `scoreTerrainPenalty`. Not used by the reference pages and not used by the Signature.

There is no random term and no AI term in the numeric score. Mistral, when enabled, rewrites recommendation prose only.

## Dataset and model versions

| Version                                                     | Where it lives                                     | What a change requires                                                                                                     |
| ----------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| EU-DEM v1.1 via `eudem25m`, snapshot 2026-11-26             | `elevation-samples.ts`, evidence freshness strings | A new snapshot is a new retrieval date. Do not overwrite the Phase 1 constants in place                                    |
| Five-point variance path                                    | `lib/real-data.ts`                                 | Stays separate from the Signature. A live call is not the November snapshot                                                |
| Scoring model `gryps-signature-v0.4` / `deterministic-v0.4` | `lib/model-constants.ts`                           | Any arithmetic change bumps `MODEL_VERSION` and `SCORING_ENGINE`, and updates `scoring-model-v0.4.md` and the sanity tests |
| Methodology label `v0.6`                                    | `METHODOLOGY_VERSION`                              | Documentation identity. It does not prove that the prose on `/methodology` matches this folder                             |
| Package `0.1.0`, Next.js 16.4.6                             | `package.json`                                     | Application build identity. Not a score version                                                                            |
| Schema version                                              | Not implemented                                    | Do not invent one in code as part of this phase                                                                            |

`/methodology` is the in-app explainer. `docs/methodology/` is the Phase 2 specification. They can diverge; the code wins for numbers, and a divergence is recorded rather than smoothed over.

## Known limitations that travel with the result

Every reproduced package should be able to show:

- Which inputs were defaulted.
- Which sources were not archived (raw elevation JSON, OSM nodes, factpage copy, unverified licence).
- That EU-DEM is a hybrid surface model, not a bare-earth DTM, and not a live feed.
- That the geometric mask assumes 5 m and k = 1 and is not visibility.
- That illustrative architecture was not scored.
- That Model v0.4 is not independently validated and is not a recognised standard.
- That the 0–100 Signature was withheld when providers were unknown.

## Checks that guard the current figures

- `npm run test:terrain` asserts archived queries, mask behaviour, conditions 12/20 (Lapland), 12/20 (Ivalo), 16/20 (Troll A), a null offshore profile, no mining-score change from the Kittilä elevation, and homepage score 83.
- `npm run test:score` runs `assertSanityCases`.
- `npm run typecheck` and `npm run build` check that the documentation’s host application still compiles. They do not prove the methodology prose is complete.

A reproduction that fails those assertions is not the Phase 1 assessment, even if the narrative is similar.

Last updated: 2026-11-26.
