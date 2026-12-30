# Phase 3 review package

Status: prepared for scrutiny. External review has not been requested and has not been done.

Date: 2026-11-26. Current-checkout notes added 2026-12-28.

This note is the entry point for a technical reader. Longer derivations live in the other files in `docs/methodology/`. The scoring code is `lib/deterministic-score.ts`. Nothing in this package asks the reader to accept Model v0.4 as correct.

GRYPS is a non-commercial research prototype. It is not a recognised standard, not a validated resilience index, and not a commercial service.

## A. Project overview

GRYPS is investigating how to assess satellite connectivity resilience for remote industrial sites, with attention to northern and high-latitude conditions. The practical problem is that a site can look “connected” on a form while its paths still share a gateway, a power feed, a backhaul, or a sky mask, and public data rarely show those shares.

Northern industrial sites matter because geostationary look angles fall as latitude rises, terrain and weather can obstruct low elevation angles, and the operations (mines, offshore facilities, grid sites) may sit far from dense terrestrial networks. Those are reasons to study the problem. They are not results from this prototype.

What the prototype can demonstrate today:

- A deterministic score, Model v0.4, that returns the same integer for the same inputs.
- Three reference places with archived public coordinates, a stored EU-DEM sample, and geometric calculations, with the connectivity architecture left unknown.
- An explicit split between public facts, calculations, assumptions, illustrative text, and unknowns.
- A homepage sample that recomputes one fixed input set to 83 · B, so the demo cannot drift from the engine.

What is unvalidated:

- That the score measures operational resilience, availability, latency, or failover.
- That catalog labels for orbit and “confidence” describe independent paths or service quality.
- That the geometric terrain screen is radio visibility.
- That any external party has reviewed or adopted the method.

## B. Current assessment baseline

### Model v0.4

The engine adds two layers, then applies hard caps, then clamps the result to 0–100.

- Site Conditions, 0–20. A latitude step: ≤60° → 20, ≤65° → 16, ≤70° → 12, otherwise 8. Forestry below 300 m subtracts 4. No other elevation term. The band names (mild, moderate, harsh, extreme) describe points earned. They are not coverage statements.
- Mitigation Quality, 0–80. Three remapped terms: how many distinct catalog providers were named (0–35, labelled documented catalog paths), the mean of fixed catalog confidence numbers (0–25, labelled provider catalog confidence), and the user’s autonomy label (0–20). REVIEW-02 still uses the older independence labels.
- Hard caps on some safety-critical and high-latitude GEO-only cases. Two functions in the code do not use the same rule. See section C.

Catalog rows are OneWeb, Starlink, Iridium Certus, Inmarsat Global Xpress, and a generic VSAT. Confidence integers are 85, 88, 90, 75, and 65. Their derivation is not archived. There is no MEO row.

EU-DEM, geometric masks, and weather are not inputs to this sum.

Grades: A ≥ 85, B 70–84, C 55–69, D 40–54, F below 40.

Full arithmetic: `scoring-model-v0.4.md`.

### Three reference scenarios

Pages under `/research/reference`. Full 0–100 Signatures are withheld because provider paths are not public measurements. Only Site Conditions are taken from the engine, with an empty provider list.

| Scenario               | Place                                                        | Datum                                      | Site Conditions  | Architecture                                                |
| ---------------------- | ------------------------------------------------------------ | ------------------------------------------ | ---------------- | ----------------------------------------------------------- |
| Lapland mining         | Kittilä (Suurikuusikko), 67.91388889°N, 25.400000°E          | WGS84, Wikidata Q6418450                   | 12/20 · moderate | Unknown. An illustrative pattern is shown and is not scored |
| North Sea offshore     | Troll A, 60°38′44.30″N, 3°43′35.38″E                         | ED50, as published. Not converted to WGS84 | 16/20 · mild     | Unknown. Illustrative text is not scored                    |
| Nordic grid substation | Ivalo sähköasema, stored centroid 68.6554355°N, 27.5830545°E | WGS84, OpenStreetMap way 379937972         | 12/20 · moderate | Unknown. Illustrative text is not scored                    |

Shared limits: no RF survey, no operator network, no availability or latency claim. EU-DEM v1.1 is a hybrid surface of about 25 m (SRTM, ASTER, Soviet maps), vertical datum EVRS2000, not a bare-earth terrain model and not a live feed. Samples are an archive from 2026-11-26, rounded to 0.1 m. The geometric mask assumes a 5 m antenna, a straight ray, and no refraction (k = 1). A count of 0 of 40 samples above the 5° ray is not satellite visibility. Sphere radius for distances is 6,371 km.

Lapland extras: church proxy 35.0 km on that sphere (not a road). Site elevation archive 216.8 m, shown as 217 m. Meridian GEO angle 13.6°.

Offshore extras: water depth 302 m from the Norwegian Offshore Directorate factpage. Licence of that factpage is not verified. EU-DEM query used the ED50 degrees and returned null. Distance to Mongstad (WGS84) is shown as 73 km because the datums differ. Meridian GEO angle 21.3° uses the ED50 latitude. That angle is a best-longitude geometric case, not a named satellite.

Grid extras: OSM tags name the site and voltages 220 kV and 110 kV. The page label 68.655436°N, 27.583055°E does not match the archived elevation query 68.655435, 27.583054. The node list is not in the repository, so the centroid cannot be recomputed here. This is not a grid-vulnerability study.

### Homepage example

Separate from the three scenarios. Inputs in `lib/hero-demo.ts`: mining, 67.0°N, 26.0°E, provider ids Starlink and Iridium, autonomy remote-operated, criticality high. The engine returns 83 · B.

83 · B is a regression baseline for those inputs. It is not evidence that a mine at that coordinate has that architecture, and it is not evidence of operational resilience. The code comment calls the pair “dual independent LEO paths”. The implementation only knows two catalog ids, one LEO broadband and one LEO narrowband. Ground stations, power, and backhaul are not in the input.

### Evidence limits that apply to all of the above

Direct measurements: none in the reference set. Illustrative architectures must not be read as the site design. Space-weather services were named and not fetched. The Finnish 2 m elevation model and the Fingrid data API were not called. A database column `real_data_score` has no writer in this repository. Leftover signature pages and the map payload no longer publish it (discrepancy D-09). Live Research Library pages re-score from stored inputs (D-10). Archive payloads in `example-signatures.ts` stay in the tree.

## C. Principal methodological questions

These are open. This package does not answer them.

Provider diversity versus genuine path independence. The score counts distinct catalog ids and, for exactly two ids, adds a bonus when orbits differ or when both LEO broadband and LEO narrowband are present. For v0.4 the public methodology now says a path is a distinct catalog id. The engine still has no fields for ground segment, failure mode, or terminal count. Two terminals on one provider cannot be represented except as a duplicate id, which collapses to one row (D-01 closed for labels, D-06 still open).

Catalog confidence versus evidence confidence. The 0–25 term is the mean of fixed catalog integers, including a half-catalog cut for GEO above 70°N. The current interface calls it provider catalog confidence. A separate 20–92 figure on the evidence panel uses catalog averages, path count, and latitude, and draws a ±3, ±6, or ±10 band around the Signature. That band is not a calculated uncertainty. Evidence completeness is not the same quantity as catalog confidence (D-11, D-12). REVIEW-02 still uses the older independence label.

Geographic calculations versus radio performance. Latitude bands, a spherical GEO angle on the site meridian, and a coarse elevation ray are geometry. They are not a link budget, not a surveyed sky mask, and not a validated visibility model. The elevation product cannot see buildings, cranes, pit walls, or trees.

Composite score versus a multidimensional assessment. One 0–100 total mixes place, catalog heuristics, and user labels. Alternatives are set out in section D. None is selected.

Unknown architecture versus low resilience. An empty provider list still produces a Signature inside the engine. The reference pages withhold that total. A withheld total and a low total are different statements. The package does not publish the withheld totals.

Reproducibility of stored scores. `scoreDeterministic` is repeatable for a given input object. Live pages re-score the Signature integer from stored inputs (D-10). The column `real_data_score` is not shown to be that computation (D-09). The homepage 83 is recomputed. The reference conditions 12, 16, and 12 are recomputed. Key order changes the input hash. Timestamps are not reproducible.

Consistency of scoring and hard-cap behaviour. On the current checkout, the mixed, safety-critical, single-provider case publishes 60 · C on headline, summary, and composition (D-02, owner decision). REVIEW-02 still contains the older split, where the Advisor headline could show 50 · D. GEO above 70°N, including above 72°N, uses the half-catalog confidence cut; the older `min(40, catalog)` branch is gone (D-03). Latitude above 72 with only GEO now inserts “GEO unusable above 72°N”, and a score cap at 45 can still run (D-04). The evidence chain cites `model-v04` (D-05). Sanity tests allow ranges around 41 and 46 where comments suggest tighter stories (D-08).

Detail: `discrepancy-register.md`. Questions for a later model, with no proposed weights: `model-development-decisions.md`. Candidate dimensions, not approved: `future-assessment-design-brief.md`.

## D. Four assessment presentation alternatives

Conceptual only. Not implemented. No new scores. Architecture fields that are unknown stay unknown. The only integers below are ones the current pages already publish: Site Conditions 12/20, 16/20, and 12/20, and the homepage regression result 83 · B.

Facts available for every reference site: a sourced coordinate and datum, a statement that the operator network is unknown, an illustrative paragraph that is not a design, and the geometric notes in section B. The homepage adds a declared input list and one engine total.

### 1. One composite score

| Example                 | What is shown                                            | Supported conclusion                                                            | Incorrect conclusion to avoid                                                                                         |
| ----------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Lapland mining          | No 0–100 figure. Conditions 12/20 may still be on screen | The engine’s latitude band at this latitude is 12/20. The network is not scored | “The mine scored 12” as a resilience result, or any inferred Signature                                                |
| North Sea offshore      | No 0–100 figure. Conditions 16/20                        | The latitude band is 16/20. Elevation is unknown. Datum was not converted       | That 16/20 ranks the platform above the mine, or that null elevation means sea level as an antenna height             |
| Nordic grid substation  | No 0–100 figure. Conditions 12/20                        | The latitude band is 12/20. Voltages are map tags, not a telecom design         | That the substation is “as resilient as” the mine because both are 12/20, or that the page is a vulnerability finding |
| Homepage mining example | 83 · B for the stated demo inputs                        | The v0.4 function returns 83 · B for that input object. Tests lock that integer | That a real mine operates Starlink and Iridium, that the paths are independent, or that 83 measures uptime            |

A composite presentation of the reference sites is mostly a refusal to show the composite. If a later design showed the empty-provider total, it would state a number for an unknown architecture. This package does not.

### 2. Multiple dimension scores

No dimension integers are assigned here. A honest multi-score sheet, using only current evidence, would look like this:

| Dimension                      | Lapland                                                                              | North Sea                                                                               | Ivalo                                                                                | Homepage demo                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Place / geometry               | Published coordinate, EU-DEM archive, geometric angle 13.6°, mask assumptions stated | Published ED50 position, elevation unknown, geometric angle 21.3°, mixed-datum distance | Published centroid with a display mismatch (section B), EU-DEM archive, map voltages | Coordinate is a demo point at 67°N, 26°E. No EU-DEM sample is part of the 83 |
| Documented paths               | Unknown                                                                              | Unknown                                                                                 | Unknown                                                                              | Two catalog ids declared in the demo. Not a site survey                      |
| Shared ground, power, backhaul | Unknown                                                                              | Unknown                                                                                 | Unknown                                                                              | Unknown                                                                      |
| Operational duty               | Not established. The conditions call uses a method setting, not a mine fact          | Same, for the platform                                                                  | Same, for the substation                                                             | Labels “remote-operated” and “high” are demo inputs, not an operator record  |
| Evidence gaps                  | Listed                                                                               | Listed                                                                                  | Listed                                                                               | Demo inputs are complete for the function and empty for the physical site    |

Supported conclusion: the sheets are not the same kind of object. Three are place dossiers. One is a function demo.

Incorrect conclusion: any rank across the four rows, or treating the homepage 83 as the “connectivity dimension” of a real mine.

Claims that stay unavailable: numeric scores for diversity, independence, power, or evidence quality. They have not been defined.

### 3. Profile without a composite score

Show the sourced facts, the calculations, the assumptions (5 m, k = 1, sphere, unconverted ED50), and the unknowns. Omit 83 and omit 12/20 as well, or show 12/20 only with the sentence “latitude band, not a site rank”.

Supported conclusion: a reader can see what was copied from a public source and what was not measured.

Incorrect conclusion: that the absence of a score means the site is unscored because it is unsafe, or that the illustrative paragraph is the recommended design.

Claims that stay unavailable: the same performance claims as everywhere else (availability, latency, failover, visibility). The homepage demo, in this presentation, would be described as an input card without the integer, or the integer would be dropped because this alternative has no composite. The regression lock 83 would remain a software test, not part of the profile.

### 4. Composite score plus a separate evidence indicator

The indicator is not a weight and is not calculated here. It is a qualitative tag.

| Example   | Composite                                    | Evidence tag that current material supports                                                                                | Must stay qualified                                                |
| --------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Lapland   | Withheld                                     | Public coordinate and elevation archive; network unknown; mask is an assumption                                            | Do not let 12/20 stand in for the withheld composite               |
| North Sea | Withheld                                     | Public position and water depth; elevation unknown; factpage licence unverified; network unknown                           | Do not convert ED50 in the narrative                               |
| Ivalo     | Withheld                                     | Map identity and voltages; coordinate label and query string disagree; network unknown                                     | Do not call the centroid recomputed                                |
| Homepage  | 83 · B, labelled regression of stated inputs | Inputs are complete as a function call and unsupported as a site survey. Independence of the two services is not evidenced | Do not attach a “high evidence” tag because the form was filled in |

Supported conclusion: a filled form and a documented site are different kinds of completeness.

Incorrect conclusion: that a high evidence tag raises 83, or that a withheld composite is a failing grade.

The current ± band around a Signature is not this indicator. A stored `real_data_score` is not this indicator.

### What a reviewer is asked to judge

For each alternative: which sentences a non-author can say that the evidence does not support. The project has not chosen an alternative.

## E. Specialist review questions

Please criticize definitions and evidence standards. Please do not propose scoring weights.

Satellite communications researchers.

- Which of the published geometric outputs (latitude band, meridian-only GEO angle, EU-DEM ray count) are valid to show beside a connectivity discussion, and which are commonly misread as link performance?
- What single observation at one site would falsify the idea that the 5° geometric screen says anything about satellite use?
- Is a best-longitude GEO angle, with no named satellite, acceptable as a published figure?

RF and antenna specialists.

- What survey is the minimum before a terrain grid may be described as obstruction rather than as a geometric screen?
- For which claims is EU-DEM v1.1 (about 25 m, hybrid surface, RMSE stated near 7 m on the distributor page) insufficient even if the ray arithmetic is correct?
- How should a 5 m assumed height and k = 1 be labelled so they cannot be read as the installed antenna?

Satellite constellation specialists.

- Which shared elements most often couple two services that a form treats as diverse (gateway, terminal family, terrestrial egress, organisation)?
- Does “LEO broadband plus LEO narrowband”, which is all the homepage demo encodes, justify any independence statement?
- What kinds of public documents are adequate evidence of orbit class, and what kinds are not?

Industrial connectivity engineers.

- What drawing is enough to mark power, backhaul, and terminal equipment as shared or separate?
- Where do two satellite services at a remote site still depend on one hut, one router, or one egress?
- What should be printed when those drawings do not exist, if the text must not invent a separated design?

Remote operations specialists.

- Which facts about crew and about what must keep running change the meaning of a lost path?
- Which of those facts are ever public?
- How should form labels such as “autonomous” or “safety-critical” be qualified when they were not taken from the operator’s procedures? The reference pages do not establish those labels for the sites. The homepage demo does set “remote-operated” and “high” as inputs only.

Nordic geographic and environmental data specialists.

- Which public elevation products are appropriate for a northern industrial site, and what datum and licence conditions apply?
- For the two Finnish reference points, when is the national 2 m model required before a terrain sentence is worth making?
- What must be archived so another group can rerun the geometry without calling a live elevation API? The 2026-11-26 EU-DEM sample is stored. The raw service response and the OpenStreetMap node list are not.

Across all groups: what would you need in the file, beyond this note, before you could reproduce one reference scenario and say which claims you refuse?

## F. Reviewer response template

Copy one block per concern. Do not include credentials, customer names, unpublished site data, or other confidential material. Public sources and general method criticism are enough.

```
Reviewer expertise (field only, no affiliation required):

Section or claim (heading, discrepancy id, or scenario name):

Technical concern:

Evidence or reasoning (public source, formula, or logic):

Suggested correction (wording, missing evidence, or test — not a new weight):

Severity: critical / major / minor / observation

Issue type: methodological / data / implementation / presentation

Confidential material included: no
```

Severity guide: critical means a reader will believe a false performance or safety claim; major means the method cannot be checked or two published figures disagree; minor means a label or archive gap that does not change the claim if disclosed; observation means a question for later work.

## Further reading in this repository

| Topic                                                    | File                                                                  |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| Formula, caps, grades                                    | `docs/methodology/scoring-model-v0.4.md`                              |
| Mismatches, with file names                              | `docs/methodology/discrepancy-register.md`                            |
| Evidence classes                                         | `docs/methodology/evidence-classification.md`                         |
| What a reference record should contain (not implemented) | `docs/methodology/reference-scenario-schema.md`                       |
| Reproduction rules                                       | `docs/methodology/reproducibility-and-versioning.md`                  |
| Open questions before any later model                    | `docs/methodology/model-development-decisions.md`                     |
| Candidate dimensions and path-independence table         | `docs/methodology/future-assessment-design-brief.md`                  |
| Phase 1 places and sources                               | `docs/methodology/phase-1-closure.md` and `docs/reference-scenarios/` |
| What is not yet ready to send                            | `docs/methodology/phase-3-readiness.md`                               |
| Scrutiny areas for the engine baseline                   | `docs/methodology/phase-3-review-assessment-framework.md`             |
| Blank reviewer form                                      | `docs/methodology/phase-3-reviewer-questionnaire.md`                  |
| Findings, empty until a review exists                    | `docs/methodology/phase-3-review-findings-register.md`                |
| Gates before any Model v0.5 work                         | `docs/methodology/model-v0.5-entry-criteria.md`                       |

Last updated: 2026-12-28. Current checkout notes sit beside the 2026-11-26 method description. REVIEW-02 remains a historical engine snapshot.
