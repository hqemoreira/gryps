# Scoring model v0.4

This note describes Model v0.4 as implemented. It is not a proposal for a later model. Authority is `lib/deterministic-score.ts`, constants in `lib/model-constants.ts`, and the post-processor in `lib/signature-meta.ts`. Tests are `scripts/verify-deterministic.ts` (`assertSanityCases`) and the conditions assertions in `scripts/verify-terrain.ts`.

Identifiers:

- `MODEL_VERSION` = `gryps-signature-v0.4`
- `SCORING_ENGINE` = `deterministic-v0.4`
- `METHODOLOGY_VERSION` = `v0.6` (documentation label only; it does not change arithmetic)
- Package version in `package.json` = `0.1.0` (application package, not the score model)

GRYPS is a non-commercial research prototype. The Signature is a deterministic research score. It is not a coverage certificate, an availability probability, an SLA, or a recognised standard.

## What each published term is

None of these terms is a measurement of a live link, a sky view, or the weather. EU-DEM does not enter the sum. The review list is `discrepancy-register.md`.

| Term                         | What the code computes                                                                      | What is supplied                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site Conditions (0–20)       | Latitude step, then −4 for forestry below 300 m                                             | User latitude. Elevation only if the caller passes it; otherwise a sector default. Not a terrain survey                                                             |
| Redundancy (0–35)            | Distinct catalog ids, with an orbit-mix bonus only when exactly two ids qualify             | User-selected provider ids, or names parsed from free text. Orbit and class come from the catalog                                                                   |
| Provider catalog confidence  | Mean of fixed catalog numbers, halved for GEO above 70°N, then remapped onto 0–25           | Catalog constants. The component label is “Provider / path independence”. The formula does not test path independence. Orbit mix is applied in redundancy, not here |
| Autonomy (0–20 after remap)  | Map of the autonomy string                                                                  | User classification. It is not observed from operations                                                                                                             |
| Path independence            | No separate score                                                                           | The words appear on the redundancy label, the confidence label, and `/methodology`. The only implemented test is `hasOrbitMix`, and it changes redundancy only      |
| Hard caps                    | Thresholds on criticality, autonomy, provider count, and GEO-only latitude above 72°N       | User fields plus catalog orbit. Two functions do not use the same rule. See D-02                                                                                    |
| Resilience Signature (0–100) | Conditions + the three mitigation terms, then caps, then clamp                              | Model output. Grade is a band on that integer                                                                                                                       |
| Evidence-panel confidence    | A separate 20–92 heuristic from raw catalog confidence, path count, orbit mix, and latitude | Not added into the Signature. It sets the ±3 / ±6 / ±10 range around the score                                                                                      |

Criticality `high` and `standard` do not change points. `safety-critical` can change the capped total only.

## Purpose and scope

`scoreDeterministic` returns a 0–100 Resilience Signature, a letter grade, two layers, risk lines, ranked backup providers, and an evidence package. The same `ScoreInput` produces the same score, grade, risks, and ranks. `issuedAt` from `versionSignature` is the wall clock and is not part of the score.

The score is the sum of two layers, then hard caps, then a clamp to 0–100 with `Math.round`:

- Site Conditions, 0–20, marked fixed.
- Mitigation Quality, 0–80, the sum of three remapped components.

Mission priorities re-rank recommendation text and backup order. They are not an input to the numeric score. Optional Mistral prose in `scoreSite` runs only when `ai_interpretation` is true and may replace the recommendation paragraph only.

Longitude is accepted on `ScoreInput` and can appear in an input hash. `scoreDeterministic` does not read it.

## Inputs

| Field           | Accepted values in code                                                                                                                                                                   | If missing or unknown                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `lat`           | Any finite number. Bands use `<=` cutoffs. There is no northern-hemisphere check                                                                                                          | `68.2` when missing or `NaN`                                                       |
| `lng`           | Stored by callers                                                                                                                                                                         | Ignored by the score                                                               |
| `sector`        | `forestry`, `mining`, `maritime`, `energy`, `research`, `arctic` (also “arctic fleets”, “arctic / polar”, or any string containing “polar”), `integrator` / “systems integrator”, `other` | Anything else becomes `other`                                                      |
| `autonomy`      | `manual`, `remote-operated`, `mixed`, `autonomous`                                                                                                                                        | Any other string scores like `mixed` (raw 8) and does not match the autonomous cap |
| `criticality`   | `standard`, `high`, `safety-critical`                                                                                                                                                     | Only the exact string `safety-critical` can trigger a cap. `high` does not         |
| `providers`     | `oneweb`, `starlink`, `iridium`, `inmarsat`, `vsat`. `none` and blanks are dropped. Unknown ids are dropped. Duplicates collapse to one catalog row                                       | Empty list is zero documented paths                                                |
| `current_setup` | Free text, used only when `providers` yields no ids                                                                                                                                       | Empty text yields no providers                                                     |
| `elevation_m`   | Metres. Used only for the forestry demerit                                                                                                                                                | Sector default below                                                               |
| `priorities`    | Normalised mission-priority ids                                                                                                                                                           | Do not change the score                                                            |

Default elevation when `elevation_m` is omitted: maritime 5, forestry 200, mining 350, energy 150, research 100, arctic 50, integrator 100, other 100. Forestry’s default 200 is below 300, so an omitted forestry elevation always takes the −4 demerit.

Provider catalog (hard-coded heuristics, not measurements):

| Id       | Name                   | Orbit | Class      | Catalog confidence |
| -------- | ---------------------- | ----- | ---------- | ------------------ |
| oneweb   | OneWeb                 | LEO   | broadband  | 85                 |
| starlink | Starlink               | LEO   | broadband  | 88                 |
| iridium  | Iridium Certus         | LEO   | narrowband | 90                 |
| inmarsat | Inmarsat Global Xpress | GEO   | broadband  | 75                 |
| vsat     | VSAT (generic GEO)     | GEO   | broadband  | 65                 |

No catalog row is MEO. The type `ProviderId` includes `"none"`, but `none` is not a catalog row.

`parseProviders` matches ids and aliases. For free text it scans aliases. A setup that matches “no backup”, “single provider”, “no redundancy”, “no failover”, or “none”, and does not also match “and”, “+”, “dual”, or “backup”, still falls through to alias extraction. The comment in that branch does not change the result.

## Site Conditions (0–20)

`latitudePoints`, then clamped to 0–20. This layer is not the Resilience Signature.

```
if lat <= 60 then 20
else if lat <= 65 then 16
else if lat <= 70 then 12
else 8
if sector is forestry and elevation_m < 300 then subtract 4
result = max(0, points)
```

Boundaries are inclusive on the higher-scoring side: 60.0 → 20, 65.0 → 16, 70.0 → 12, 70.0001 → 8. A latitude of 0 or a southern latitude at or below 60 scores 20. That is what the code does. It is not a claim about coverage at those latitudes.

Band from points / 20: ≥ 0.75 mild, ≥ 0.50 moderate, ≥ 0.25 harsh, otherwise extreme. So 20 and 16 are mild, 12 is moderate, 8 is harsh, 4 is extreme.

The forestry demerit is the only elevation term. EU-DEM samples, terrain variance, and geometric masks do not enter this function. Reference pages pass no `elevation_m`. Their conditions results are 12, 16, and 12. The coordinates behind those results are not repeated in this package where the source terms are unresolved.

## Mitigation Quality (0–80)

Three raw functions are remapped with `Math.round` and then clamped. For the non-negative values produced here, JavaScript `Math.round` rounds halves toward +∞.

### Redundancy, raw then 0–35

`redundancyPoints`:

- 0 providers → 0
- 1 → 8
- 2 → 22, plus 6 when `hasOrbitMix` is true
- 3 or more → 28, with no orbit-mix bonus

`hasOrbitMix` is true when the selected orbits contain at least two of LEO and GEO, or when the LEO rows include both broadband and narrowband. Starlink + OneWeb is two LEO broadband paths: mix is false, raw redundancy is 22. Starlink + Iridium is LEO broadband + LEO narrowband: mix is true, raw redundancy is 28. Three providers stay at raw 28 even if the mix is true.

Remap: `round(raw × 35 / 30)`, clamped to 0–35.

The engine does not model terminals, ground stations, or failure modes. Two selections of the same provider id collapse to one path. The `/methodology` page and `lib/mimir/retrieve.ts` describe an independent path using ground segment or failure mode. That description is not an implemented rule. The open item is D-01 in `discrepancy-register.md`.

### Provider / path independence, raw then 0–25

Catalog confidence is not availability.

`effectiveConfidence`:

- If orbit is GEO and latitude > 70, return `min(catalog, round(catalog × 0.5))`.
- A following branch for GEO and latitude > 72 (`min(40, catalog)`) never runs, because latitude > 72 already matched the previous branch.

Examples: Inmarsat at 71°N → `round(37.5)` = 38. Inmarsat at 75°N is also 38, not 40.

`providerConfidencePoints`: 0 if there are no providers. Otherwise `round((mean effective confidence / 100) × 30)`.

Remap: `round(raw × 25 / 30)`, clamped to 0–25.

The evidence panel’s assessment confidence is a different number. It uses raw catalog confidence (not `effectiveConfidence`): `round(average × 0.55 + 25)` when at least one provider is present, or `+ 5` when none, then +8 for two or more providers with `hasOrbitMix`, −12 above 72°N or −6 above 70°N, capped at 35 when there are no providers, then clamped to 20–92. Bands: ≥ 75 High, ≥ 55 Medium, otherwise Low. An empty provider list uses 40 as the average input. This panel score does not change the Signature. The Signature’s `confidence_range` is the Signature ± 3 (High), ± 6 (Medium), or ± 10 (Low), clamped to 0–100. Provenance is `operator-reported` only when `current_setup` is non-empty and `providers` is missing or empty; otherwise `catalog`.

### Profile–autonomy alignment, raw then 0–20

Raw `autonomyPoints`: manual 15, remote-operated 11, mixed 8, autonomous 5, any other string 8.

Remap: `round(raw × 20 / 15)`, clamped to 0–20. Manual remaps to 20, remote-operated to 15, mixed to 11, autonomous to 7.

Criticality is not a point term. It only appears in caps and in one risk line.

### Worked Signature: homepage 83 · B

Inputs from `HERO_DEMO_INPUT`: lat 67, sector mining, providers starlink and iridium, autonomy remote-operated, criticality high. Elevation defaults to 350 and does not affect a mining score.

- Conditions: 67 is in (65, 70] → 12. Band 12/20 = 0.60 → moderate.
- Redundancy: two providers, LEO broadband + LEO narrowband → raw 28 → `round(28 × 35 / 30)` = `round(32.666…)` = 33.
- Independence: mean of 88 and 90 is 89 → `round(26.7)` = 27 → `round(27 × 25 / 30)` = `round(22.5)` = 23. Both are LEO, so the GEO latitude cut does not apply.
- Alignment: raw 11 → `round(11 × 20 / 15)` = `round(14.666…)` = 15.
- Sum: 12 + 33 + 23 + 15 = 83. Criticality `high` applies no cap. Grade B (70–84).

`HERO_DEMO_SCORE` is this engine result. Tests require it to stay 83.

### Sanity cases the tests actually lock

`assertSanityCases` checks ranges, not every intermediate point. The current engine values, from the same functions, are:

| Case                                                                    | Score | Grade | Notes                                                                                                                                                          |
| ----------------------------------------------------------------------- | ----- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maritime, Inmarsat, 71°N, remote-operated, safety-critical              | 41    | D     | Test allows 28–45. The GEO-only cap at 45 does not apply because latitude is not > 72. The single-provider cap at 60 does not apply because 41 is not above 60 |
| Mining, OneWeb + Iridium, 65°N, autonomous, safety-critical             | 78    | B     | Test allows 70–88 and grade A or B                                                                                                                             |
| Forestry, Starlink, 68°N, elevation 200, autonomous, safety-critical    | 46    | D     | Conditions 8 after the forestry demerit. The cap at 50 is not recorded because 46 is not above 50                                                              |
| Research, Starlink + OneWeb + Iridium, 60°N, manual, standard           | 95    | A     | Test requires ≥ 85                                                                                                                                             |
| Forestry, Starlink, 68.2°N, elevation 200, autonomous, criticality high | 46    | D     | Test requires Conditions 8 and Mitigation 36–40. Mitigation is 38. Criticality high does not cap                                                               |

## Hard caps

`applyCaps` adjusts the summed score before the final round and clamp:

1. If criticality is `safety-critical`, autonomy is `autonomous`, and fewer than 2 providers were parsed: if the score is above 50, set it to 50. Label `safety-critical-autonomous-no-redundancy`.
2. Else if criticality is `safety-critical` and exactly one provider was parsed: if the score is above 60, set it to 60. Label `safety-critical-single-provider`.
3. If latitude > 72 and every parsed provider is GEO (at least one): if the score is above 45, set it to 45. Label `geo-unusable-above-72n`. This can apply after step 1 or 2.

`mixed` does not take the engine’s cap at 50. Zero providers do not take the single-provider cap at 60.

`scoreSite` and `scoreSiteSync` then call `applyHardRules`. That second pass caps the headline score at 50 when criticality is `safety-critical`, autonomy is `autonomous` or `mixed`, and the setup is treated as single. “Single” is `providers` length under 2 when that array contains any non-`none` id; otherwise a free-text heuristic (`isSingleProviderSetup`). This second pass can lower a `mixed` + safety-critical + single-provider result that `scoreDeterministic` left as high as 60. It does not implement the GEO cap. It rewrites `resilience_signature.score` and `grade` and may append a caveat. It leaves `score_composition.final_score`, `caps_applied`, and `resilience_signature.summary` at the engine values.

Checked example, not a homepage input: research, Starlink only, 60°N, autonomy `mixed`, criticality `safety-critical`. `scoreDeterministic` returns headline 60 · C, `final_score` 60, cap `safety-critical-single-provider`, summary “score 60 · C”. `scoreSiteSync` returns headline 50 · D, while `final_score`, the cap list, and the summary stay at 60 · C. The homepage sample does not use this input. `lib/hero-demo.ts` calls `scoreDeterministic` only, so this second pass does not change 83. The unresolved choice is D-02.

Caps do not change Site Conditions. Levers are counterfactual Mitigation changes (add a catalog provider, or reclassify autonomous as remote-operated). They are not applied to the published score. At most three positive deltas are returned, sorted by delta.

## Output

`DeterministicResult` includes:

- `resilience_signature.score` and `grade`, plus a summary that names the sector, latitude to 0.1°, provider names, and both layer bands.
- `score_composition.components` in this order: redundancy 0–35, site conditions 0–20, profile–autonomy alignment 0–20, provider/path independence 0–25. The conditions component id is `latitude`.
- `score_composition.layers`: conditions (fixed) and mitigation (not fixed).
- `raw_sum` before caps. `final_score` after caps. `caps_applied`.
- `confidence_range` as defined above.
- Up to four risk factors from `buildRisks`. A further line, “GEO unusable above 72°N”, is inserted only when latitude > 72, every provider is GEO, and no existing label contains “GEO”. The > 70 risk “GEO elevation degradation” is added whenever latitude > 70 and any provider is GEO, and it is not dropped by `slice(0, 4)` in the GEO-only cases the caps cover. The > 72 risk line is therefore unreachable. The score cap at 45 still runs.
- Redundancy-gap text for zero paths, one path, or no orbit mix.
- Up to three backup providers, excluding those already selected. Rank starts at `effectiveConfidence`, −20 if GEO and latitude > 70, −10 when the orbit is already selected unless the candidate is a LEO class not already selected, then a priority bonus. Notes and failover strings are model estimates, not measurements. “Clear sky-view assumed” is written into the elevation field for non-degraded rows.
- Caveats that the output is a research prototype, that priorities do not change the score, and that it is not a site survey.
- An evidence package from `buildEvidencePackage`. Chain steps for scoring and recommendation list source id `model-v03`. The source catalog id is `model-v04`. Those two chain ids do not resolve to a catalog row.

## Grades

From `gradeFromDeterministicScore` and `GRADE_BANDS`: A ≥ 85, B 70–84, C 55–69, D 40–54, F < 40. The comment says a spec band E maps to F. There is no grade E in the return type.

## What this model does not do

- It does not ingest EU-DEM, Bittimittari, geometric masks, or water depth.
- It does not estimate latency, throughput, availability, or failover time as measurements. Backup notes that mention seconds or minutes are labelled model estimates.
- It does not check antenna installation, local sky view, or terrain, except the forestry elevation demerit.
- It does not validate coordinates, datums, or sector-specific operations.
- It does not treat criticality `high` differently from `standard` in the arithmetic.
- `scoreTerrainPenalty` and `scoreRealWorldGap` in `lib/real-data.ts` are separate functions. Nothing in the repository assigns their results to `scoreDeterministic` or to `real_data_score`. `RealDataScore` is a type with no constructor. Signature pages and the map read `signature_sites.real_data_score` when the column is non-null. The panel chip in `ResilienceOutput.tsx` says MEASURED. The writer and the blend formula are not in this tree. See D-09.

## Known weaknesses

- Latitude bands are a step function. A site at 70.0°N and a site at 60.0°N differ by 8 conditions points with no other geographic input.
- Southern and mid-latitude sites at or below 60°N receive the maximum conditions score.
- The GEO confidence branch for latitude > 72 is unreachable. Degradation above 70°N is a 50% catalog cut, not the `min(40, …)` expression.
- Three or more providers do not score more raw redundancy than two providers that already have an orbit mix, and they do not receive the +6 mix bonus.
- Two LEO broadband providers do not count as an orbit mix.
- Catalog confidences are fixed research heuristics.
- The forestry demerit depends on a caller remembering to pass elevation. The default forestry elevation already triggers it. Other sectors ignore elevation entirely.
- `applyHardRules` and `applyCaps` do not use the same autonomy condition (`mixed` is only in the post-processor). On the Advisor path the headline score and grade can move while `final_score` and the summary stay on the engine result. D-02.
- Evidence-chain source ids `model-v03` do not match the catalog.
- Risk and recommendation sentences use operational words (“unreliable”, “acceptable threshold”) for model outputs. They are not measured performance.

Last updated: 2026-11-26. Describes the implementation on that date. A change to the arithmetic requires a model-version bump in `lib/model-constants.ts` and an update to this note.
