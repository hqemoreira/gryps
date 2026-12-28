# Evidence classification

This is the Phase 2 taxonomy for GRYPS evidence. It records how statements should be classed. It does not change the reference-page labels or the Signature UI.

Phase 1 already shows six labels in `lib/nordic-reference/scenarios.ts` and `components/ReferenceScenarioView.tsx`: public-record, calculated, assumption, illustrative, unknown, modelled. The taxonomy below is the formal set. The last section maps the Phase 1 labels onto it.

An illustrative architecture is never a measured operational configuration. Pages already render the chip “Illustrative architecture — not measured” on the architecture block. A future scenario must keep that separation in the field name, the label, and the sentence that states no availability, latency, or failover was assigned.

## 1. Public-source facts

What qualifies. A value copied from a named public source: a coordinate, a published depth, a map tag, a dataset cell. Rounding that the project applies is disclosed as an adaptation, not as a new measurement.

Required documentation. Source name, publisher, URL, retrieval date, and the field used. If the value was rounded or the datum was not converted, say so beside the value.

Provenance. The source’s licence or an explicit “licence not verified”. No implied endorsement by the publisher.

Confidence language. “Published as”, “tagged as”, “returned by”. Not “confirmed on site” and not “the operator’s”.

Scoring. A public coordinate’s latitude can enter Site Conditions, because the engine accepts a latitude. The fact of publication does not by itself justify a full 0–100 Signature. EU-DEM cells do not enter the Signature.

User interface. Phase 1 label `public-record` (“Public record”). Show the source note on the same row.

## 2. Direct measurements

What qualifies. An observation made for the assessment: surveyed coordinates, an antenna-height measurement, an RF or sky-view survey, a drive test, operator telemetry with a stated time range.

Required documentation. Instrument or method, observer, date, units, datum, and the raw value. A dataset cell from EU-DEM is a public-source fact, not a direct measurement by GRYPS.

Provenance. Who measured, and whether the record is archived in the repository.

Confidence language. “Measured”. State the uncertainty if it is known. Do not upgrade a public dataset to a measurement.

Scoring. No Phase 1 scenario contains a direct measurement. The engine has no survey input. A future measurement may inform an input only after the model version that accepts it is specified. Until then it must not be blended into Model v0.4.

User interface. There is no Phase 1 label for this class. Do not use `public-record` or `calculated` for it. Absence of a survey is `unknown`.

## 3. Derived calculations

What qualifies. Arithmetic on stated inputs: haversine distance, GEO elevation on a stated sphere, clearance against stored samples, a displayed rounding of a stored sample.

Required documentation. Formula, constants (radius, k, antenna height), input values, and the rounding rule. Code path: `lib/terrain-geometry.ts`, `lib/nordic-reference/terrain-profile.ts`.

Provenance. Inputs trace to public-source facts or to stated assumptions. Constants that are shortcuts (sphere 6,371 km, k = 1) stay labelled as shortcuts.

Confidence language. “Calculated”. Not “observed visibility”, “coverage”, or “line of sight confirmed”.

Scoring. These calculations do not enter `scoreDeterministic`. Publishing them next to a Site Conditions figure does not make them part of the 0–100 Signature.

User interface. Phase 1 label `calculated`.

## 4. Model-generated outputs

What qualifies. A number or sentence produced by Model v0.4, or by a named heuristic in code such as `scoreTerrainPenalty` or `scoreRealWorldGap`: Site Conditions, Mitigation Quality, the 0–100 Signature, grade, risk lines, ranked backups, assessment-confidence band. The Signature-page chip MEASURED on `real_data_score` is a user-interface label. The repository does not contain the function that writes that column, so a stored value is not by itself evidence that GRYPS measured the site. See D-09.

Required documentation. Model version (`gryps-signature-v0.4`), the exact inputs, and whether the full Signature or only Site Conditions is published. Link the formula note `scoring-model-v0.4.md`.

Provenance. The engine, not the site. Catalog confidence values are part of the model, not operator reports, unless provenance is `operator-reported` under the rule in the scoring note.

Confidence language. “Model v0.4 result”, “engine latitude band”. The band name (mild, moderate, harsh, extreme) describes points earned. It is not a coverage statement. Backup failover wording that the code marks as a model estimate stays a model estimate.

Scoring. This class is the score. It still must not be described as a measurement of the network.

User interface. Phase 1 label `modelled` for Site Conditions. The Signature UI is the Advisor result, with caveats from the engine. Terrain-penalty and Bittimittari figures, when shown, are separate model or dataset displays and are not labelled as the Signature.

## 5. Assumptions

What qualifies. A value chosen so a calculation can run, and not taken from the site: 5 m antenna, k = 1, sphere radius, treating a Wikidata point as WGS84, sending ED50 degrees to a WGS84 elevation service.

Required documentation. The assumed value, why it was chosen, and what a replacement would be (for example a surveyed antenna height, or an NLS 2 m DTM).

Provenance. GRYPS, marked as an assumption. Not attributed to the operator or to the dataset publisher.

Confidence language. “Assumed”. Not “typical for this site” unless a source for that typical value is cited.

Scoring. Assumptions in the terrain mask do not affect the Signature. The forestry elevation default is an engine assumption and does affect Site Conditions when the caller omits `elevation_m` for forestry. Reference scenarios are not forestry, so that default does not change their published 12/20 or 16/20.

User interface. Phase 1 label `assumption`. The geometric-mask note already states the antenna, the straight ray, and k = 1.

## 6. Illustrative architectures

What qualifies. A connectivity pattern offered as a research illustration: “a broadband LEO path plus an independent polar narrowband path”, a terrestrial or subsea backhaul plus a different orbital class, an independent satellite backup when a terrestrial route is lost.

Required documentation. An explicit statement that the pattern is not the site’s design, that no path was confirmed, and that no availability, latency, or failover time is assigned. The scenario id and the methodology version that still withholds a score.

Provenance. GRYPS research notes. Not an operator diagram.

Confidence language. “Illustrative”, “not measured”. Forbidden in this class: “the site uses”, “configured with”, “protected by”, and any numeric performance.

Scoring. Must not be passed as `providers` and must not change Site Conditions or the Signature. Reference Advisor links pass `providers=none`.

User interface. Phase 1 label `illustrative`, and the separate chip “Illustrative architecture — not measured” on the architecture paragraphs. The chip is not optional for that block. Do not reuse the chip on public-record rows.

## 7. Unknown or unavailable information

What qualifies. A field that was looked for and not obtained, or that the method cannot see: Troll A elevation (null), operator network, road distance, NLS 2 m heights, Fingrid telemetry, an unverified licence.

Required documentation. What was attempted, the date, and why it is absent (null cell, no API key, licence not verified, not in the public source). Do not fill the gap with a zero, a default elevation, or a neighbouring cell without saying so. The five-point helper returns null variance when no valid samples exist; it does not invent a terrain penalty. `scoreDeterministic` does invent a latitude of 68.2 when latitude is missing; a reference scenario must not rely on that default.

Provenance. The failed or skipped source, named.

Confidence language. “Unknown”, “not measured”, “not verified”, “withheld”.

Scoring. Unknown connectivity is an empty provider list, which scores as zero documented paths. That is a model outcome of missing input, and the reference pages withhold the resulting 0–100 score rather than present it as the site’s resilience. Unknown terrain is omitted, not scored as flat.

User interface. Phase 1 label `unknown`.

## Phase 1 label map

| Phase 1 label | Taxonomy class            | Can feed Model v0.4 today                                                                                                                                           |
| ------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| public-record | Public-source fact        | Only if a caller copies a latitude into `lat`. The dataset value itself is not an engine input                                                                      |
| calculated    | Derived calculation       | No                                                                                                                                                                  |
| modelled      | Model-generated output    | It is the output                                                                                                                                                    |
| assumption    | Assumption                | Only the engine’s own defaults (missing latitude, omitted forestry elevation, unknown autonomy). Scenario assumptions about the antenna and k are not engine inputs |
| illustrative  | Illustrative architecture | No                                                                                                                                                                  |
| unknown       | Unknown or unavailable    | Empty providers are scored inside the engine and the full Signature is withheld on the reference pages                                                              |

Direct measurements have no label because none are in Phase 1.

## Rules that keep classes apart

- A row has one class. A calculated distance does not become a public record because both endpoints were published.
- Model bands do not upgrade a public fact. “12/20 moderate” is not a statement that the mine is moderately connected.
- Illustrative text lives in the architecture block, not in the findings table, and carries the not-measured chip.
- Unknown stays unknown. The offshore page leaves elevation null rather than substituting a land model or a Norwegian DTM that was not queried.
- Evidence-panel source ids must name a row that exists. The current chain ids `model-v03` do not. That is an implementation defect, recorded in `scoring-model-v0.4.md`, not a seventh class of evidence.

Last updated: 2026-11-26.
