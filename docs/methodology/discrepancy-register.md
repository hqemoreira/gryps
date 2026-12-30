# Discrepancy register

Review date: 2026-11-26. Updated 2026-12-28 for owner decisions on D-01 and D-02. Updated 2026-12-29 for D-10 live recompute. Updated 2026-12-30 for the current-checkout facts on D-03, D-04, D-05, D-09, D-10, and D-12. Scope: Model v0.4 as implemented, the in-app methodology copy, and `docs/methodology/`. D-03, D-06 through D-09, D-11, and D-13 stay open.

Impact tags: score accuracy, reproducibility, evidence quality, user interpretation, documentation only. A row can carry more than one.

Code change: “open” means a later decision may require a code change, a documentation change, or both. Nothing in this file authorises that change.

## D-01 — Independent-path definition

Affected files. `lib/deterministic-score.ts` (`hasOrbitMix`, `redundancyPoints`, component label “Redundancy (documented catalog paths)”). `app/methodology/MethodologyView.tsx`. `lib/mimir/retrieve.ts`. `lib/knowledge-articles.ts`. `lib/advisor-intelligence.ts`.

Implemented behaviour. `hasOrbitMix` is true when the selected catalog rows use at least two orbit names, or when the LEO rows include both `broadband` and `narrowband`. It adds 6 raw redundancy points only when there are exactly two providers. Starlink + OneWeb is two LEO broadband rows: mix is false, raw redundancy is 22. Starlink + Iridium is mix true, raw redundancy is 28. The engine has no field for ground segment, failure mode, modem count, or terminal count. The public redundancy label is documented catalog paths.

Documented behaviour. `/methodology` and the Mimir retrieval chunk now say a v0.4 path is a distinct catalog id. Duplicate ids collapse. Ground segment, failure mode, and terminal count are not scored. A knowledge article still discusses a second independent path as a literacy question. That sentence is not an engine rule.

Why it matters. A reader can still treat orbit mix as independent failure. The score encodes catalog orbit and, for LEO, broadband versus narrowband.

Impact. User interpretation. Documentation. True path independence remains unmodelled.

Owner decision, 2026-12-28. For Model v0.4 a path is a distinct catalog id. Duplicate ids collapse. The engine does not score ground segment, failure mode, or terminal count. Public copy and the redundancy label follow that rule. True path independence stays a later research question. Weights were not changed.

Code change. Closed for v0.4 labels and public copy. Arithmetic unchanged. Independent assessment under the Model v0.5 gate has not happened.

## D-02 — Two hard-cap paths, and a split result

Affected files. `applyCaps` in `lib/deterministic-score.ts`. `applyHardRules` in `lib/signature-meta.ts` is now a no-op that returns the engine output. `scoreSite` and `scoreSiteSync` in `lib/scoring.ts` publish the `scoreDeterministic` integer. `app/api/advise/route.ts` uses `scoreSite`.

Historical behaviour, before the 2026-12-28 owner decision. `applyHardRules` could cap the Advisor headline at 50 for mixed + safety-critical + a single provider, while composition and summary stayed on the engine 60 · C. REVIEW-01 and REVIEW-02 still contain that split.

Implemented behaviour now. `applyCaps`: safety-critical and autonomous and fewer than two providers, cap 50; else safety-critical and exactly one provider, cap 60; and, separately, latitude above 72 with only GEO providers, cap 45. `mixed` does not receive the engine cap at 50. The Advisor headline, summary, and composition show the same integer.

Checked case, not the homepage sample. Research, Starlink only, 60°N, autonomy `mixed`, criticality `safety-critical`. `scoreDeterministic`, `scoreSiteSync`, and `/api/advise` return headline 60 · C, cap `safety-critical-single-provider`, summary “score 60 · C”. Local Advisor run on 2026-12-28 showed 60 · C with that summary.

Homepage. `HERO_DEMO_INPUT` is remote-operated and criticality high, so neither cap fires. Result stays 83 · B.

Documented behaviour. `/methodology` lists the three engine caps and says the Advisor headline, summary, and composition show that same integer.

Why it matters. One published integer is required for a hiring demo and for a later review of the current checkout. REVIEW-02 is not that checkout.

Impact. Closed on the current Advisor path. Independent assessment under the Model v0.5 gate has not happened.

Owner decision, 2026-12-28. One published integer. Scoring authority is `scoreDeterministic`. Engine caps stay: safety-critical + autonomous + fewer than two providers → 50; safety-critical + exactly one provider → 60; GEO-only above 72°N → 45. `mixed` does not take the autonomous 50 cap. `scoreSite` and `scoreSiteSync` no longer rewrite the headline. Homepage stays 83 · B.

Code change. Closed. Advisor headline, summary, and composition show the engine integer.

## D-03 — GEO confidence above 72°N

Affected files. `effectiveConfidence` in `lib/deterministic-score.ts`.

Historical behaviour. The function once had a second branch, GEO and latitude above 72, returning `min(40, catalog)`. Latitude above 72 already matched the first branch, GEO above 70, so the second branch never ran.

Implemented behaviour now. The running function has one GEO branch: latitude above 70 returns `min(catalog, round(catalog × 0.5))`. The `min(40, catalog)` branch is no longer in the source. Inmarsat (catalog 75) is still 38 both at 71°N and at 75°N, because `round(37.5)` is 38. A source comment records that a later >72 cut never ran. The score cap at 45 for GEO-only above 72 is a different function and does run.

Documented behaviour. `/methodology` says GEO above 70°N uses degraded confidence. It does not mention a further cut at 72.

Why it matters. A later model may still want a distinct >72 confidence. That is a model question. It is no longer a hidden second branch in the running function.

Impact. Documentation. User interpretation. The numeric score follows the half-catalog rule above 70°N, including above 72°N.

Recommended investigation. Decide whether latitude above 72 should use a different confidence than latitude above 70. Do not restore a dead branch to imply that decision.

Code change. Open as a later-model question. The unreachable `min(40, catalog)` branch is gone from the current function.

## D-04 — GEO risk line above 72°N

Affected files. `buildRisks` and the following `unshift` in `scoreDeterministic`.

Historical behaviour. If latitude is above 70 and any provider is GEO, `buildRisks` adds “GEO elevation degradation”. The later insert of “GEO unusable above 72°N” ran only when no label contained the substring “GEO”. That condition was already false, so the >72 risk line was unreachable. The cap `geo-unusable-above-72n` could still change the score.

Implemented behaviour now. The insert runs when latitude is above 72, every provider is GEO, and no existing label equals “GEO unusable above 72°N”. The >70 line “GEO elevation degradation” can still appear beside it. Checked case: maritime Inmarsat at 75°N lists “GEO unusable above 72°N”. Two GEO providers at 73°N can also fire cap `geo-unusable-above-72n` when the uncapped score is above 45.

Documented behaviour. `/methodology` describes the cap. The current engine also publishes the distinct >72 risk line.

Why it matters. Operators above 72°N with only GEO now see a risk title that matches the cap condition, even when the integer is already at or below 45.

Impact. User interpretation. Score accuracy is unchanged, because the cap remains a separate function.

Code change. Closed on the current checkout. Independent assessment has not happened.

## D-05 — Evidence chain source id

Affected files. `buildEvidencePackage` in `lib/evidence-model.ts`, chain steps `scoring` and `recommendation`. `BASE_SOURCES` id is `model-v04`.

Historical behaviour. The two chain steps pointed at `model-v03`, which was not in `BASE_SOURCES`.

Implemented behaviour now. Those chain steps cite `model-v04`. `npm run test:score` rejects a mining evidence chain that still includes `model-v03`.

Documented behaviour. Freshness strings and `/methodology` name Model v0.4.

Why it matters. The evidence chain is the provenance control for the score.

Impact. Evidence quality. User interpretation.

Code change. Closed on the current checkout. Independent assessment has not happened.

## D-06 — Duplicate provider ids

Affected files. `parseProviders` in `lib/deterministic-score.ts`. `providersToSetupString`.

Implemented behaviour. Ids are trimmed and lower-cased. `none` and blanks are dropped. A second row with the same catalog id is skipped. Unknown ids are dropped. Free text adds a provider once even if the alias appears twice. Path count for redundancy, caps, and `hasOrbitMix` is the count of distinct catalog rows, not the count of submitted strings.

Documented behaviour. The methodology page says two terminals on the same constellation count as one path. The code never receives a terminal count. Two submissions of `starlink` become one path because the id is duplicated, not because a terminal model ran. Two different LEO broadband ids (Starlink and OneWeb) stay two paths and do not receive the mix bonus (D-01).

Why it matters. “One path” in the UI is “one catalog id”. A dual-terminal Starlink site and a single-terminal Starlink site score the same if both submit `starlink` once or twice. A site that submits Starlink and OneWeb scores as two paths without the independence bonus.

Impact. User interpretation. Score accuracy relative to a terminal-level reading of “path”. Reproducibility is intact: the same id list always collapses the same way.

Recommended investigation. Decide whether path count should stay “distinct catalog ids” or should represent terminals, ground stations, or constellations. Do not add a weight before that definition exists.

Code change. Open. No change is required to keep the current distinct-id behaviour. A change is required if path count must represent something else.

## D-07 — Ivalo coordinates: label, centroid, query

Affected files. `lib/nordic-reference/scenarios.ts` (`coordinatesLabel` for the grid scenario, `IVALO`). `lib/nordic-reference/elevation-samples.ts` (`IVALO_SITE_QUERY`). `docs/reference-scenarios/data-sources.md`.

Implemented behaviour. Stored centroid 68.6554355°N, 27.5830545°E. `Number#toFixed(6)` of that centroid is 68.655435, 27.583054. The archived OpenTopoData site query is those six-decimal strings. The page label is the separate string 68.655436°N, 27.583055°E. Advisor links use `toFixed(6)` of the stored centroid, so they follow 68.655435, 27.583054, not the page label.

Documented behaviour. The data-sources note states the centroid. The page shows the label. Phase 1 closure now records both. Nothing in the repository says which string a later citation should copy.

Why it matters. Three public numbers differ by one unit in the sixth decimal. That is smaller than the Wikidata-style precision discussion at Kittilä, and it is large enough that a reproduction which types the page label will not match the archived query string.

Impact. Reproducibility. Evidence quality. Not score accuracy: Site Conditions use the stored latitude 68.6554355, which is still in the 12-point band either way.

Recommended investigation. Decide which string is the citation form, and whether the label, the centroid, and the query must be shown together. Do not edit the coordinates in this review.

Code change. Open. A label change would be an application change and needs an explicit decision.

## D-08 — Sanity-case comments versus engine output

Affected files. `assertSanityCases` in `lib/deterministic-score.ts`. `scripts/verify-deterministic.ts`, which calls that function and also prints four scores.

Implemented behaviour. Maritime Inmarsat at 71°N, remote-operated, safety-critical: score 41 · D. The test accepts 28–45. The comment in the throw string says “expected ~35”. The GEO-only cap at 45 does not apply because latitude is not above 72, and the cap at 60 does not apply because 41 is not above 60. Forestry Starlink at 68°N, elevation 200, autonomous, safety-critical: score 46 · D. The test requires score ≤ 50. The comment says “expected capped ≤50”. `caps_applied` does not contain `safety-critical-autonomous-no-redundancy`, because 46 is not above 50. The printed sanity lines are 41 · D, 78 · B, 46 · D, 95 · A.

Documented behaviour. A reader of the comment can think the maritime case is specified as 35 and the forestry case is specified as a fired cap.

Why it matters. The tests lock ranges, not the comments. A future edit could move 41 to 35, or 46 up to 50, and still pass. The homepage lock of 83 is tighter because `verify-terrain.ts` asserts equality.

Impact. Reproducibility of the intended golden values. Documentation. Not current score accuracy: the functions return 41 and 46.

Recommended investigation. Decide whether 41 and 46 are golden values that should be asserted exactly, or whether the ranges are the specification. Do not change the tests in this review.

Code change. Open. Tightening assertions would be a test change, not a formula change, and still needs a decision that the current integers are the contract.

## D-09 — Provenance of `real_data_score`

Affected files. `lib/real-data.ts` (`scoreTerrainPenalty`, `scoreRealWorldGap`, type `RealDataScore`). `lib/signatures-db.ts` (column on `signature_sites`). `app/map/page.tsx` (reads the column into the pin payload). `app/signatures/[slug]/page.tsx` no longer passes the column into the Signature view. `components/ResilienceOutput.tsx` (`RealDataEvidencePanel`, chip `DERIVED`). `CODEBOOK.md` (side panel is enrichment already on the row).

Implemented behaviour. `scoreTerrainPenalty` maps elevation variance to `round(100 − variance × 2)`, clamped, or null when variance is null. `scoreRealWorldGap` maps Bittimittari median download and latency to `round(0.6 × speed + 0.4 × latency)`, with each term clamped 0–100. No function in the repository constructs a `RealDataScore`, inserts `real_data_score`, or calls these two scorers. The panel still exists and would render the column if a caller passed it. Leftover `/signatures/[slug]` pages no longer pass that column. The map pin payload still carries `real_data_score`; the map UI does not display that integer. The panel copy says the composite is a stored heuristic and is not labelled MEASURED. `scoreDeterministic` does not read the column. Live Research Library, map, and leftover pages re-score the Signature integer.

Documented behaviour. `/methodology` says terrain penalty and Bittimittari are separate from the Signature. The codebook says the fields are enrichment already on the row, null when unavailable. Neither source states the blend that produced `real_data_score`.

Why it matters. The column’s writer is absent. A stored integer cannot be recomputed from this tree, and it cannot be checked against the two helper formulas. Publishing that integer beside a Signature would look like a site measurement.

Impact. Evidence quality. Reproducibility. User interpretation. Not Signature accuracy, while the column stays out of `scoreDeterministic`.

Recommended investigation. Locate the writer outside this tree (a one-off script, a database update, or a removed function) or record the column as legacy and unpublished. Decide whether the chip may say MEASURED for a heuristic. Do not invent a blend.

Code change. Open. Leftover signature pages no longer publish the column. The writer is still absent, the database column remains, and the map payload still carries it. Display and schema changes are application changes. Leaving the column unread by the engine requires no scoring change.

## D-10 — Stored signatures are not recomputed

Affected files. `lib/example-signatures.ts`. `resolveResearchAssessment` in `lib/research-resolve.ts`. `getAllSites` / `getSiteBySlug` in `lib/signatures-db.ts`. `app/map/page.tsx`. `app/api/signatures/route.ts`. `app/signatures/[slug]/page.tsx`.

Historical behaviour, before the 2026-12-29 recompute. Example research entries returned the authored `result`. Two examples set `modelVersion` to `gryps-signature-v1`. A database row returned `row.output` unchanged. Map pins and leftover signature pages could show those stored integers under a v0.4 label. The first example was stored as score 35. The current engine for that maritime setup is 41 · D.

Implemented behaviour now. Research Library pages, the map, `/api/signatures`, leftover `/signatures/[slug]` pages, and the homepage ops-console pins re-score from the stored inputs with `scoreSiteSync` / `scoreDeterministic`. Authored bodies in `example-signatures.ts` stay in the tree as archive fixtures. Live surfaces do not display those stored integers. `npm run test:score` locks the live example integers: maritime 41 · D, mining 75 · B, forestry 46 · D, Iceland 78 · B. Leftover signature pages no longer pass `real_data_score` into the Signature view (D-09). That column is not the Signature score.

Documented behaviour. The methodology page says the score is reproducible for the same inputs. Live Research Library, map, and leftover signature pages now follow that rule for the Signature integer.

Why it matters. A published integer must match today’s Model v0.4 engine.

Impact. Reproducibility. Evidence quality. User interpretation.

Code change. Closed for live surfaces. Archive payloads in `example-signatures.ts` were not rewritten.

## D-11 — Component name mixes catalog confidence with path independence

Affected files. `score_composition` component id `provider_confidence`, label “Provider catalog confidence”, value from `providerConfidencePoints` remapped by `round(raw × 25 / 30)`. `assessmentConfidence` in `lib/evidence-model.ts`.

Implemented behaviour. The 0–25 component is the mean of `effectiveConfidence`. It does not read `hasOrbitMix`. A single Starlink selection scores raw `round(88 × 0.30)` = 26, remapped to 22 of 25, while redundancy is 9 of 35. Evidence-panel confidence is a third number: it uses raw catalog confidence, not `effectiveConfidence`, then adjusts for path count, orbit mix, and latitude, and clamps to 20–92. It is not added to the Signature. It only sets the ± band. The current label is catalog confidence. The term still sits inside one 0–100 sum.

Documented behaviour. `/methodology`, Mimir, and the current scoring note name this term catalog confidence. REVIEW-01 and REVIEW-02 still carry the older “Provider / path independence” label. The remaining question is whether catalog confidence belongs in a resilience total, not whether the current label still says independence.

Why it matters. Environmental latitude, architectural diversity, catalog confidence, and evidence completeness are four different ideas. The Signature adds the first three after renaming the third. The fourth is beside the score and can be read as a second score. Detail is in the scoring note section “What each published term is”. This register does not propose a replacement structure.

Impact. User interpretation. Documentation. The arithmetic is internally consistent with `providerConfidencePoints`.

Recommended investigation. The current label already says catalog confidence. Decide whether that term belongs in a resilience total, or whether a later model should report it beside the score. Keep the evidence-panel number out of that decision. Do not assign new weights here.

Code change. Open for independent assessment. The current label is catalog confidence. Arithmetic unchanged. Whether the term belongs in the composite remains a later-model question.

## D-12 — Bittimittari source selected by latitude alone

Affected files. `pickSources` in `lib/evidence-model.ts`.

Historical behaviour. For every sector, if latitude was between 55 and 72 inclusive, the evidence package included the Bittimittari source. The condition did not check country or municipality.

Implemented behaviour now. `pickSources` does not add `bittimittari` from latitude. The comment records that latitude alone does not prove a Finnish municipality join. `npm run test:score` rejects a mining evidence package that still lists `bittimittari`. Seeded municipality displays that read database Bittimittari fields are a separate surface (D-09).

Documented behaviour. `/methodology` limits Bittimittari to seeded Finnish municipality sites.

Why it matters. A Norwegian or Swedish Advisor run must not receive a Finnish measurement source from latitude alone.

Impact. Evidence quality. User interpretation. Not the Signature total.

Code change. Closed on the current Advisor evidence package. Independent assessment has not happened.

## D-13 — Sanity range versus homepage equality

Affected files. `scripts/verify-terrain.ts` (homepage score must equal 83, reference conditions 12, 12, and 16). `assertSanityCases` (ranges).

Implemented behaviour. The reference scenarios and the homepage sample are equality-locked. Several other pedagogical scores are range-locked (D-08).

Documented behaviour. `scoring-model-v0.4.md` states the exact current integers and the looser test bounds.

Why it matters. “The tests pass” does not mean every published example is pinned.

Impact. Reproducibility.

Recommended investigation. List which integers are contractual. That list is a decision, not a finding to encode by tightening tests now.

Code change. Open.

## Covered by the scoring note, not separate defects

These match the code and the methodology notes after this review. They are limits of the model, not doc/code mismatches.

- Missing latitude becomes 68.2. Missing elevation becomes the sector default. Forestry’s default 200 triggers the −4 demerit.
- Longitude is ignored by the score and can still sit inside `inputHash`.
- Latitude at or below 60, including non-Nordic latitudes, scores 20 conditions points.
- Criticality `high` does not change points.
- Three or more providers use raw redundancy 28 with no mix bonus.
- `issuedAt` is the wall clock. `inputHash` depends on `JSON.stringify` key order.
- The reference-scenario schema in `reference-scenario-schema.md` is a specification. It is not a type or a table.

## Explicitly not resolved

D-03, D-06 through D-09, D-11, and D-13 stay open for independent assessment. D-04, D-05, D-10, and D-12 are closed for the current-checkout facts recorded above: the >72 GEO risk line inserts, the evidence chain cites `model-v04`, live surfaces re-score the Signature integer, and Advisor evidence no longer attaches Bittimittari from latitude alone. D-10 does not find a writer for `real_data_score`. Leftover signature pages no longer publish that column (D-09). D-11’s public label now says catalog confidence; the 0–25 term is still inside the composite. Model v0.5 is not started. Independent Phase 3 review still has no reviewer on file. D-01 and D-02 have owner decisions recorded above. Those decisions are not a substitute for gate 3 in `model-v0.5-entry-criteria.md`.

Last updated: 2026-12-30.
