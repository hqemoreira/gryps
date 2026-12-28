# Reference scenario schema

Specification only. This file is not an implemented data contract, a TypeScript type, or a database table. Phase 1 scenarios remain the objects in `lib/nordic-reference/scenarios.ts`. This document does not add a schema package, a migration, or a runtime validator.

A reference scenario is a geographic and operational reference with classed evidence. It is not an operational connectivity survey and not a validated visibility assessment. Publishing Site Conditions does not publish a 0–100 Resilience Signature.

Field status:

- Mandatory. Required before a scenario can be marked reviewed.
- Optional. Present when the source exists.
- Unavailable. The slot exists and the value is explicitly unknown. Unavailable is not the same as omitted.

No schema version is implemented. The version field below is mandatory in this specification so a later file can name the methodology and model it was reviewed against. Phase 1 has no separate schema id.

## Identification and version

| Field                   | Status    | Content                                                                                                                                                     |
| ----------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                    | Mandatory | Stable slug. Phase 1: `lapland-mining`, `north-sea-offshore`, `nordic-grid-substation`                                                                      |
| `title`                 | Mandatory | Short name. Phase 1 is bilingual (en, fi)                                                                                                                   |
| `schema_note`           | Mandatory | Human-readable pointer to this document and the date it was applied. Not a semver until a schema version exists                                             |
| `methodology_version`   | Mandatory | The `METHODOLOGY_VERSION` constant the text was checked against. Currently `v0.6`, a documentation label                                                    |
| `scoring_model_version` | Mandatory | `gryps-signature-v0.4` when any engine figure is shown. State that the model was not refitted                                                               |
| `application_revision`  | Optional  | Git revision of the code that produced calculated figures. Phase 1 figures now sit on `95f4036`. A later record should name the revision that produced them |
| `updated`               | Mandatory | Date the scenario record was last edited. Phase 1 uses `2026-11-26`                                                                                         |
| `review_status`         | Mandatory | One of `draft`, `reviewed`, `superseded`. Phase 1 pages are reviewed as reference evidence, not as a standard                                               |

## Industry and operational context

| Field              | Status    | Content                                                                                                                       |
| ------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `sector`           | Mandatory | Engine sector id used if Site Conditions are computed: `mining`, `maritime`, `energy`, and the other ids in `normalizeSector` |
| `purpose`          | Mandatory | What the reference is for, including what it does not survey                                                                  |
| `context`          | Mandatory | The public operational setting, without claiming an operator network                                                          |
| `regulatory_notes` | Optional  | Only with a source. Must say the page is not a compliance assessment. NIS2/CER text on the grid scenario is this kind of note |

## Site and coordinates

| Field                  | Status    | Content                                                                                                  |
| ---------------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| `site_name`            | Mandatory | Name as published                                                                                        |
| `lat`, `lng`           | Mandatory | Decimal degrees as used in calculations, plus the published form if different (DMS for Troll A)          |
| `crs`                  | Mandatory | Datum and EPSG when known. `ED50, as published` is an acceptable value when no EPSG conversion was done  |
| `crs_transformation`   | Mandatory | `none` or a named method with parameters. Phase 1 is `none`. Do not invent a WGS84 shift                 |
| `coordinate_source`    | Mandatory | Publisher, URL, retrieval date, licence or “licence not verified”                                        |
| `coordinate_precision` | Optional  | Source precision, when the source states one                                                             |
| `display_coordinate`   | Optional  | The string shown in the UI, if rounding differs from the stored value or from the elevation query string |

The Ivalo page label and the archived six-decimal query are not identical. A conformant record stores both, rather than overwriting one with the other.

## Sources and dates

| Field             | Status    | Content                                                           |
| ----------------- | --------- | ----------------------------------------------------------------- |
| `sources[]`       | Mandatory | Name, publisher, URL, what the value was used for, retrieval date |
| `licences[]`      | Mandatory | One entry per source. Unverified licences stay unverified         |
| `dataset_version` | Optional  | For example EU-DEM v1.1, `eudem25m`, sampled 2026-11-26           |

## Environment and terrain

| Field               | Status                  | Content                                                                                   |
| ------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `elevation`         | Optional or unavailable | Stored metres, source, vertical datum, rounding. Offshore null is unavailable, not zero   |
| `elevation_query`   | Optional                | Exact request string and response status                                                  |
| `rays[]`            | Optional                | Bearing, distance, elevation, query latitude, query longitude. Phase 1 land sites have 40 |
| `terrain_profile`   | Optional                | Derived relief and mask counts, with antenna height and k stated as assumptions           |
| `geo_elevation_deg` | Optional                | Meridian-only spherical angle, or null below the horizon. Not a service elevation         |
| `distances[]`       | Optional                | Endpoint, datum of each endpoint, sphere radius, display rounding                         |

Terrain fields are evidence. They are not Signature inputs in Model v0.4, except when a caller separately passes `elevation_m` into the engine. The specification forbids doing that silently. If it is done, `scoring_inputs.elevation_m` is mandatory.

## Connectivity

| Field                      | Status                  | Content                                                                                                                                                                             |
| -------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `architecture`             | Mandatory               | Either a measured configuration (class: direct measurement or public-source fact) or an illustrative pattern                                                                        |
| `architecture_class`       | Mandatory               | `illustrative` or `documented`. Phase 1 is `illustrative`                                                                                                                           |
| `providers`                | Unavailable or optional | Catalog ids only when a public or measured source names them. Empty is valid and means “not documented”, not “no satellite exists”                                                  |
| `constellations`           | Optional                | Only when the provider source names an orbit. Do not infer orbit from the sector                                                                                                    |
| `redundancy`               | Unavailable or optional | Independent paths only with evidence. Orbit mix as defined in the scoring note is a model concept, not a field to fill by assumption                                                |
| `path_independence`        | Unavailable             | Unless a source describes separate ground segments or failure modes. The engine does not score that description today                                                               |
| `autonomy`                 | Optional                | Engine autonomy id when a score is requested. Reference pages use `manual` only inside `siteConditionsFor` and do not claim that the operation is manual                            |
| `criticality`              | Optional                | Same constraint. Reference calls use `standard` so the conditions request does not trip safety caps. That choice is a method setting, not an operational classification of the site |
| `operational_requirements` | Optional                | Cited requirements. Not invented targets for latency or availability                                                                                                                |

Illustrative architecture text cannot populate `providers`.

## Evidence, calculations, and gaps

| Field            | Status    | Content                                                                                                                                             |
| ---------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `facts[]`        | Mandatory | Label, value, evidence class from `evidence-classification.md`, note                                                                                |
| `calculations[]` | Optional  | Formula id, inputs, result, display rounding                                                                                                        |
| `assumptions[]`  | Mandatory | May be an empty list only if the record truly uses none. Phase 1 cannot be empty: antenna height and k = 1 are assumptions wherever a mask is shown |
| `unknowns[]`     | Mandatory | Explicit gaps. “None” is allowed only after the source list shows the gaps were sought                                                              |
| `limitations[]`  | Mandatory | Includes the statement that the scenario is not an operator survey and not a validated visibility assessment                                        |

## Scoring block

| Field             | Status                                              | Content                                                                                                                                |
| ----------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `scoring_inputs`  | Mandatory when any engine figure is shown           | The exact object passed to `scoreDeterministic`, including empty providers                                                             |
| `site_conditions` | Optional                                            | Points, max (20), band. Publish only if `scoring_inputs` is present                                                                    |
| `signature`       | Unavailable unless a documented provider set exists | Phase 1 sets this unavailable and does not print the 0–100 value. Withholding a computed number is required when providers are unknown |
| `caps_applied`    | Optional                                            | Only alongside a published Signature                                                                                                   |

The three Phase 1 scores that are in scope to preserve are Site Conditions 12/20, 16/20, and 12/20. They are not Signatures.

## Limitations and review

| Field                       | Status    | Content                                                                                          |
| --------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| `reproducibility`           | Mandatory | Pointer to commands and files (`npm run test:terrain`, elevation sample module, geometry module) |
| `excluded_from_signature[]` | Mandatory | At least: illustrative architecture, EU-DEM snapshot, five-point variance, geometric mask        |
| `not_claims[]`              | Mandatory | No recognised-standard claim, no independent validation claim, no availability or latency claim  |

## Conformance of the current three scenarios

The existing objects meet this specification in substance: they have identity, CRS, sources, classed facts, assumptions, unknowns, limitations, and a conditions-only scoring call. They do not meet it as a serialised schema. Gaps that a later implementation would have to represent explicitly, without changing the numbers:

- No `schema_note` or `application_revision` field.
- Autonomy `manual` and criticality `standard` are arguments inside `siteConditionsFor`, not scenario facts about the operation.
- Ivalo’s display coordinate and query coordinate are not stored as a pair of fields; the label is a separate string.
- Illustrative paragraphs are `architecture[]` plus a UI chip, not an `architecture_class` field.
- The full Signature is omitted in the UI rather than stored as an unavailable field.

Do not implement these fields until a later phase is approved.

Last updated: 2026-11-26.
