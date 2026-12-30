# Future assessment design brief

Status: research specification for Phase 3 scrutiny. Not an approved model. Not Model v0.5.

Date: 2026-11-26.

This brief asks what a later GRYPS Resilience Assessment should measure, which ideas must stay apart, and what evidence would support a conclusion. It does not set weights, thresholds, or a scoring architecture. Candidate dimensions are not validated categories.

GRYPS is a non-commercial research prototype. It is not an industry standard, a certification scheme, or a measurement of live service availability.

The baseline being left behind is recorded, not endorsed, in `scoring-model-v0.4.md`. Mismatches are in `discrepancy-register.md`. Questions already opened are in `model-development-decisions.md`. Evidence classes are in `evidence-classification.md`. The reference-scenario schema is a specification, not a data contract.

## A. Assessment purpose

The intended purpose is to assess satellite connectivity resilience for remote industrial environments, with attention to northern and high-latitude sites. “Assess” here means: state the constraints and the architecture that can be evidenced, separate what was measured from what was assumed, and say what remains unknown.

A later assessment should be able to speak separately about:

| Concern                                  | Question it answers                                                            | What it is not                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------ |
| Environmental and geographic constraints | What the location does to geometry, terrain, and exposure                      | A coverage map or a weather forecast             |
| Connectivity architecture                | Which paths are actually documented                                            | A vendor recommendation                          |
| Infrastructure dependencies              | What those paths still rely on (power, backhaul, buildings, access)            | Proof that the dependencies fail independently   |
| Operational continuity                   | What the operation does when a path is lost, as far as that duty is documented | A safety case or a regulatory compliance opinion |
| Evidence quality                         | How each statement was obtained                                                | A second resilience score                        |
| Uncertainty                              | Which conclusions move if an input is wrong or missing                         | A probability of uptime                          |

Service availability, latency, packet loss, throughput, and failover time are outside the purpose unless a stated measurement campaign produced them. Model v0.4 does not make those measurements. Catalog confidence integers and backup notes that say “seconds–minutes” are model text, not observations.

Phase 1 reference scenarios already withhold a 0–100 Resilience Signature when the architecture is not a public measurement. That withholding is part of the purpose: an unknown architecture is an unknown, not a low score to be read as the site’s resilience.

## B. Proposed assessment dimensions

The seven headings below are candidates. Phase 3 may reject, merge, or rename them. None is an approved scoring category. For each, “composite versus indicator” is a placement question, not a decision.

### 1. Geographic and environmental exposure

What it would measure. Conditions of the place that change the problem before any operator choice: latitude, horizon geometry, terrain, and, only with sources, weather and season.

Why it matters. A high-latitude site and a sheltered mid-latitude site do not present the same geometric problem. Model v0.4 represents this with a latitude step and, for forestry only, a 300 m elevation demerit. That is a zone label, not an exposure measurement.

Potential sources. Published coordinates and datums. A named elevation model with vertical datum and licence. A geometric satellite angle with stated orbit radius and longitude rule. Meteorological or space-weather series if a named service is actually retrieved. Phase 1 identified space-weather institutes and did not fetch them.

Possible inputs. Latitude, longitude, datum, elevation sample, a mask angle, a season or a climatology period.

What can be assessed now. A documented coordinate. A spherical GEO angle on the site meridian (`geoElevationDeg`). A coarse hybrid surface sample and a geometric clearance count that assumes a 5 m antenna and no refraction.

What cannot be established without field work or a finer model. Radio visibility. Obstruction by pits, cranes, buildings, or trees. Local multipath. Rain, snow, ionosphere, and season at the terminal. A bare-earth surface where only EU-DEM v1.1 was used.

Composite or indicator. Exposure can be reported as its own profile. Putting it inside one resilience total invites the reading that a latitude band is a connectivity result. Model v0.4 already does that under the name Site Conditions. Whether a later model repeats that merge is open.

### 2. Satellite connectivity characteristics

What it would measure. Properties of a named path that follow from its orbit and service class: regime (LEO, MEO, GEO, or a stated other), broadband versus narrowband, and any published constraint the project actually cites.

Why it matters. Regime changes horizon geometry and the kind of failure that is plausible. It does not, by itself, state availability.

Potential sources. Operator or public service descriptions, cited. The current catalog in `ADVISOR_PROVIDERS` is a five-row heuristic (OneWeb, Starlink, Iridium Certus, Inmarsat Global Xpress, generic VSAT). No MEO row exists. The confidence numbers 85, 88, 90, 75, and 65 have no archived derivation.

Possible inputs. A provider or service name tied to a source, an orbit class taken from that source, a frequency band if the source states it.

What can be assessed. That a user or a public page named a service, and that the catalog assigns it an orbit and a class.

What cannot be established without measurement or a contract record. Link budget, availability, latency, capacity, or polar pass behaviour at the site.

Composite or indicator. Characteristics describe a path. They are context for architecture, not a quality score, until a cited method says otherwise.

### 3. Architecture diversity

What it would measure. How many documented paths exist, and whether their stated regimes or service classes differ. This is a description of the set, not a claim that the paths fail independently.

Why it matters. A single named service and three named services are different architectures. Model v0.4 counts distinct catalog ids and adds a bonus only for exactly two ids when orbits differ or when both LEO broadband and LEO narrowband are present. Three or more ids do not receive that bonus. Two LEO broadband names do not count as a mix. The current redundancy label is documented catalog paths. True path independence is still not scored (D-01 labels closed, D-06 and D-11 still open).

Potential sources. A public network description, an operator diagram, or a form field that stores ids. Illustrative paragraphs on the Phase 1 pages are not sources. They are marked not measured and are not passed as providers.

Possible inputs. A list of path records, each with a source and a class from section C.

What can be assessed. The count and the labels of paths that have sources.

What cannot be established without more evidence. That diversity equals independence.

Composite or indicator. Diversity is a factual count plus a classification. A numeric reward for diversity is a model choice and is not made here.

### 4. Genuine path independence

What it would measure. Whether two documented paths can still fail together because they share a provider, a constellation, a ground segment, a backhaul, a power source, a terminal, or an operational duty. Section C is the working account. There is no independence formula in this brief.

Why it matters. The 0–25 term is mean catalog confidence. The current label says so. That number does not read shared ground stations or shared power. A reader can still treat a high catalog-confidence component as independence. The code does not support that reading.

Potential sources. Architecture drawings, site single-line diagrams, power studies, and operator statements, each classed with section E. Public map tags and press releases rarely reach this level. The Ivalo page uses voltage tags and does not document the utility’s telecom paths.

Possible inputs. For each pair of paths, a matrix of shared dependencies, each cell evidenced or marked unknown.

What can be assessed. Independence claims that name the shared element and the evidence. Unknown cells stay unknown.

What cannot be established without the operator or a survey. Most ground, power, and terminal sharing at a remote industrial site.

Composite or indicator. Independence is an evidence judgement on pairs of paths. Folding it into a single score before the unknowns are visible hides the judgement. A later model may still score it. This brief does not.

### 5. Infrastructure and power dependencies

What it would measure. What a path needs on the ground besides the satellite: power, shelter, backhaul from the gateway, access for repair, and local network gear.

Why it matters. A satellite path that shares one generator, one building, or one terrestrial backhaul with its “backup” is one infrastructure failure. Phase 1 does not record power or backhaul. Gas pipelines at Troll A are explicitly not treated as fibre routes.

Potential sources. Operator engineering records, published facility descriptions with a stated scope, grid or generation documents. Fingrid Open Data was not called. It needs a key.

Possible inputs. A dependency list per path, with owner and evidence class.

What can be assessed from public Phase 1 material. Almost nothing at path level. Water depth, voltage tags, and a supply-base name are facility facts, not path dependencies.

What cannot be established without the operator. Whether two satellite services share power, a hut, a router, or a terrestrial egress.

Composite or indicator. Report as dependencies, or as unknowns. A score that assumes “no shared power” because the field was blank would repeat the empty-provider problem: absence of evidence is not evidence of separation.

### 6. Operational autonomy

What it would measure. What the operation requires of the link, as documented: who is on site, what continues during an outage, and which duties are safety-critical. The words manual, remote-operated, mixed, and autonomous are user labels in Model v0.4. They are not observations. Points fall from manual (15 raw) to autonomous (5 raw). Criticality `high` does not change points. `safety-critical` can change caps. On the current checkout the Advisor publishes the engine cap integer (D-02 closed). REVIEW-02 still has the older split.

Why it matters. The same outage is a different continuity problem for a crewed site and for an uncrewed site. That difference is real only if the duty is documented.

Potential sources. An operator statement of mode and of what must keep running. A public description of the facility class is context, not the duty cycle.

Possible inputs. A sourced autonomy class, a sourced list of functions that must survive an outage, and an explicit unknown when the source is missing.

What can be assessed. The label the user typed, clearly marked as operator-provided or as a method setting. Reference pages pass `manual` and `standard` only inside `siteConditionsFor`. Those arguments are not facts about the mine, the platform, or the substation.

What cannot be established without the operator. The real mode, the safe degraded state, and the time for which that state is acceptable.

Composite or indicator. Continuity requirements can sit beside architecture. Using them as a large share of a resilience total, as v0.4 does, states a preference about autonomy that has not been externally specified. Whether to keep any points at all is open.

### 7. Evidence quality and confidence

What it would measure. The class and completeness of the record: what is sourced, what is calculated, what is assumed, what is missing. Section E.

Why it matters. Model v0.4 publishes a 20–92 assessment-confidence figure from catalog averages, path count, orbit mix, and latitude. It is not added to the Signature, but it sets a ±3, ±6, or ±10 band around the score. That band is not a derived uncertainty of the inputs. Bittimittari is attached for any latitude from 55 to 72, without a country check (D-12). `real_data_score` has no writer in the repository. Leftover signature pages no longer publish it (D-09).

Potential sources. The evidence classes themselves. A retrieval date. A datum. An archived sample.

Possible inputs. One class per fact. A count of mandatory fields that are unknown.

What can be assessed. Whether the file contains a source, a formula, or a gap statement.

What cannot be established by a weight. That a higher evidence number means a more resilient site.

Composite or indicator. This dimension should stay off the resilience total unless a later, explicit decision defines a mathematical role for it. The working proposal for scrutiny is: evidence quality is an indicator beside any resilience figures, not an input that raises them. No weight is proposed.

## C. Path independence

Different names on a form do not establish independent paths. Each level below can still share a failure with the next. Independence at one level does not imply independence at the others. No rule in this brief converts a count of levels into points.

| Level                  | What “different” means                                                          | Why it can still be one failure                                                                                                                                       | Evidence that would support independence at this level                                                 | If that evidence is missing                                  |
| ---------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Provider               | Two organisations, not two spellings of one catalog id                          | One may resell the other. Contracts and NOCs may be shared. Duplicate ids already collapse in v0.4                                                                    | Legal or public names, and a statement that one is not a reseller of the other                         | Say “two labels”, not “two providers”                        |
| Constellation          | Two named systems, not two terminals on one system                              | Gateways, ephemeris, and user-terminal families can be shared inside one system. Two LEO broadband systems can still share a class of gateway or a terrestrial egress | System names from a source that distinguishes the constellations                                       | Do not infer a second constellation from a second modem      |
| Orbital regime         | LEO, MEO, GEO, or another regime the source names                               | Different regimes can share a teleports, a power feed, or an on-site router. Geometry differs. Operations may not                                                     | Regime taken from the service description, plus the shared-ground check below                          | A catalog orbit tag is a label, not a demonstration          |
| Ground station         | Paths that do not depend on the same gateway or teleport                        | Public coverage maps rarely name the gateway a given site uses                                                                                                        | A site-specific gateway or a statement that gateways are disjoint, from the operator or a cited design | Mark ground independence unknown                             |
| Backhaul               | The network from the gateway onward, or the on-site egress to the operation     | Two satellite services can leave the site on one fibre, one microwave hop, or one router                                                                              | A diagram or statement of egress per path                                                              | Do not treat a pipeline, a road, or a place name as backhaul |
| Power                  | Paths that remain powered when a stated source fails                            | Two terminals on one generator, one UPS, or one feeder are one electrical failure                                                                                     | A power single-line or an operator statement of separate sources, including autonomy of each source    | Mark power independence unknown                              |
| Terminal equipment     | Separate antennas, modems, and cabling, with a stated spare path                | Diversity of hardware does not separate spectrum, gateway, or power. One antenna can host two modems that still share a mount, a mast, or a sky mask                  | An equipment list that shows separate outdoor units and what each is connected to                      | A second catalog id is not a second terminal                 |
| Operational dependency | Procedures, spare parts, access, and vendor support that are not the same event | One crew, one road, one spares locker, or one maintenance contract can couple the paths                                                                               | A statement of who restores each path and whether that party is shared                                 | Do not infer operational separation from autonomy labels     |

Phase 1 illustrative architectures (“LEO plus narrowband”, “terrestrial backhaul plus another orbit”) are examples of this table with every evidence cell empty. They must stay in the illustrative class.

A useful later record is a pair table: for each pair of documented paths, one row per level, valued evidenced-independent, evidenced-shared, or unknown. That table is a specification sketch for scrutiny. It is not implemented.

## D. Geographic and environmental assessment

These factors are not interchangeable.

Latitude. A coordinate component. In v0.4 it selects 20, 16, 12, or 8 conditions points at 60°, 65°, and 70°, inclusive on the higher score. It does not compute a look angle. Sites at or below 60°, including latitudes far outside the Nordic domain, receive 20. Missing latitude becomes 68.2. Those are engine behaviours, not environmental findings.

Satellite elevation angles. A geometric quantity. `geoElevationDeg` uses a spherical Earth, no refraction, orbit radius 42,164,000 m, and a satellite longitude equal to the site longitude. The result is a best-longitude angle, or null at or below the horizon. Phase 1 displays it to 0.1° (Kittilä 13.6°, Troll A 21.3° on the published ED50 latitude). It is not the elevation of a named satellite, not a link budget, and not a service footprint. A later assessment can publish this angle beside the method. Using it as a score input needs a stated rule that does not exist yet.

Terrain obstruction. Phase 1 counts stored EU-DEM cells against a straight ray at 5°, 10°, and 25°, with a 5 m assumed antenna and Earth bulge at k = 1. Positive clearance means the cell is below the ray. Both land sites show 0 of 40 samples above the 5° ray. Clearance at the tightest samples is still tens of metres. The pages do not call that visibility. A 25 m hybrid surface cannot see pit walls, cranes, buildings, or trees.

Elevation and topography. EU-DEM v1.1 via OpenTopoData `eudem25m` is a hybrid surface (SRTM, ASTER, Soviet maps at high latitudes), about 25 m, EVRS2000, stated about ±7 m RMSE, sampled 2026-11-26, rounded to 0.1 m in the archive and to the nearest metre on the page. It is not a bare-earth DTM and not a live feed. The five-point variance helper is a separate heuristic and is not in the Signature. The National Land Survey 2 m model (ETRS89 / TM35FIN, N2000) was not called. Troll A returned null. The query used ED50 degrees on a WGS84 API. Null was kept.

Weather and season. Not retrieved in Phase 1. No finding about rain fade, snow, icing, or ionospheric disruption is stated here. A later assessment can cite a named series with a period and a station. Until then the factor is unknown, not “typical”.

High-latitude orbital characteristics. Public engineering literature discusses GEO horizon loss, LEO pass geometry, and polar constellations. This repository does not contain a site-specific pass prediction or a measurement of handover. Catalog text such as “High-latitude capable” is a label on LEO rows, not a coverage proof.

Geometric calculation versus radio performance. Geometry uses coordinates, a sphere or a stated ellipsoid, and a height model. Radio performance needs frequency, antenna pattern, power, noise, and the actual obstruction. A coarse elevation model plus a straight ray is a geometric screen. It is not a validated visibility model and not an RF model. The design rule for scrutiny: geometric outputs stay in the derived-calculation class and do not inherit the word “visibility” unless a radio method and a comparison to observation are both specified.

## E. Evidence quality and uncertainty

Proposed classes, aligned with `evidence-classification.md` and extended with operator-provided information, which Phase 1’s six labels do not name cleanly. v0.4 uses provenance `operator-reported` only when free text is set and the provider id list is empty. That flag is not a general evidence class.

| Class                         | Meaning                                                                                  | May raise a resilience figure?                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Verified public fact          | Copied from a named public source, with URL, date, and licence or “licence not verified” | Only if a specified input, such as latitude, is defined to use it. The source’s existence is not itself resilience |
| Operator-provided information | Stated by the operator, not checked on site                                              | Only when the method says that statement is an input, and the output names it as operator-provided                 |
| Direct measurement            | A survey or instrument record with method, date, and units                               | Only through an input the method accepts. None exist in Phase 1                                                    |
| Derived calculation           | Arithmetic on stated inputs and constants                                                | No, unless a later method explicitly takes that output as an input                                                 |
| Model estimate                | Output of a named model version                                                          | It is the model’s result. It is not a measurement of the network                                                   |
| Assumption                    | A value chosen so a calculation can run                                                  | Must be visible. It does not become a fact by being numeric                                                        |
| Unknown                       | Sought and absent, or never observed                                                     | No. Empty is not zero resilience and not “flat terrain”                                                            |

Evidence confidence should be able to move without moving the resilience figures. A complete public record of a fragile architecture and a thin record of a diverse architecture are different situations. One number that rewards both “more providers” and “more confidence in the catalog” cannot say which situation occurred. That is the present conflation (D-11).

This brief does not introduce confidence weights, half-widths, or a formula that maps class counts onto 0–100. A minimum reporting rule for scrutiny is qualitative and checkable:

- Every published number carries one class.
- Unknowns are listed, not defaulted in silence. The engine default latitude 68.2 and the forestry default elevation 200 are examples of silent defaults that a later assessment should either show or refuse.
- Illustrative architecture cannot fill provider inputs.
- A composite figure, if one exists, states which classes were allowed to affect it.

Uncertainty is the set of conclusions that change when an unknown is filled or an assumption is replaced. It is not the current ±3 / ±6 / ±10 band unless someone derives that band from named input errors.

## F. Scoring architecture

No architecture is selected.

### Single composite score

What it is. One 0–100 figure, as Model v0.4 does: conditions plus mitigation, then caps.

Advantages. One integer is easy to compare and to regression-test. The homepage lock at 83 · B is this kind of contract.

Limitations. The integer mixes place, catalog heuristics, user labels, and caps. On current `main` the Advisor publishes one engine integer. REVIEW-02 can still show headline 50 beside `final_score` 60. Grade words and risk sentences use operational language for model output.

Risk of misreading. Readers treat the integer as availability, as a ranking of sites, or as a judgement that a higher score is a safer operation. Reference pages already warn that a conditions band is not a ranking. A single score keeps that pressure.

### Multiple dimension scores

What it is. A small set of separate figures, one per retained dimension, each with its own inputs and its own “not a measurement” line.

Advantages. Exposure, architecture, and evidence quality can move independently. A missing architecture does not have to invent a resilience total.

Limitations. Several numbers are harder to scan. Someone will add them. Boundaries between diversity and independence will be argued. Each figure still needs a definition so it does not become a second unlabeled composite.

Risk of misreading. The largest number, or the only one with a letter grade, will be treated as the real score. Letter grades on every dimension would repeat the problem.

### Profile without a composite

What it is. The pair table from section C, the geometric facts, the evidence classes, and the unknowns, with no 0–100 total. Phase 1 reference pages are close to this for place and terrain: they publish conditions only because the engine was asked for that layer, and they withhold the Signature.

Advantages. It matches the evidence the project actually has. It is difficult to quote as “the site scored 12”.

Limitations. It does not satisfy a demand for one comparable index. Comparisons become narrative. A hidden composite can reappear in prose (“stronger than”, “acceptable”).

Risk of misreading. Conditions 12/20 can still be quoted as the index if it remains on the page. A profile design has to decide whether any engine layer is shown.

### Composite plus independent evidence indicators

What it is. A resilience figure, if one is later defined, printed only with an evidence indicator that does not feed it. Unknowns and assumptions stay on the indicator.

Advantages. Keeps a comparable number for cases where inputs are complete, and blocks the reading that sparse evidence raised the number. Matches the proposal in section B.7 without setting a weight.

Limitations. Requires a rule for when the composite is withheld. Phase 1 withholds it for unknown providers. The older D-02 split showed how two integers for one run confuse a reader. The current checkout publishes one integer. The indicator must not use the same inputs as the composite or it is not independent.

Risk of misreading. The ± band around today’s score looks like this option and is not it. An untraceable stored column looks like evidence quality and is not it (D-09).

What scrutiny should compare. For one reference site, write all four presentations from the same facts and ask which sentences a non-author can utter that the evidence does not support. That exercise is a review method, not a choice.

## G. Validation requirements

Meaningful validation would show that a stated output follows from stated inputs and that, where the model claims to track the world, a defined observation agrees within a stated tolerance. The tolerance is not set here.

| Check                               | What it can show                                                                                                                                                        | What it cannot show                                                                                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Reference scenarios                 | That a fixed coordinate, datum, sample archive, and formula still produce the archived figures                                                                          | That the site’s network is resilient. Phase 1 locks conditions at 12/20, 16/20, and 12/20 and the homepage Signature at 83 · B. Those locks are regression tests of v0.4 |
| Sensitivity analysis                | Which input changes move an output, and which do not                                                                                                                    | The correct weight. A flat response (for example the 5° mask, with clearance still tens of metres) shows insensitivity, not safety                                       |
| Boundary tests                      | Behaviour at 60°, 65°, 70°, 72°, empty providers, duplicate ids, missing latitude, mixed versus autonomous caps                                                         | That the boundary is the right physical threshold                                                                                                                        |
| Independent technical review        | That another reader can match the code to the note, and can say which claims are unsupported                                                                            | Endorsement. Review is not a standard                                                                                                                                    |
| Operator infrastructure information | Pair-table cells that move from unknown to evidenced-shared or evidenced-independent                                                                                    | Radio performance                                                                                                                                                        |
| Field measurements                  | Antenna height, sky mask, or a link observation with instrument, date, and place                                                                                        | A general law from one site                                                                                                                                              |
| Predicted versus observed           | Only after both sides are defined. Example: geometric clearance versus a surveyed sky mask at the same bearing and distance. Not: Signature 83 versus “the link worked” | Validation of a score that was never defined as a predictor of uptime                                                                                                    |
| Independent reproduction            | Same inputs, dataset version, model version, and rounding, from the archive, by someone who did not write the code                                                      | Reproduction of `issuedAt`, of a non-canonical JSON hash, or of `real_data_score` until its writer is found                                                              |

The following do not count as validation: a passing test suite, a higher score after adding a provider name, a catalog confidence integer, an illustrative architecture, a language-model paragraph, a grade letter, or a claim that the method is ready for procurement or safety acceptance.

Reproducibility requirements already stated for the current engine remain in force for any later one: archived inputs, URLs and retrieval dates, datum and any transform, units and rounding, dataset version, model version, and an explicit list of missing evidence. Stored Research Library bodies that are not recomputed cannot be used as validation samples until their producing engine is identified (D-10).

## H. Research questions for external specialists

These questions ask for criticism of definitions and of evidence standards. They do not ask the specialist to pick a weight.

Satellite communications researchers.

- For a fixed high-latitude industrial site, which geometric outputs are legitimate precursors to a link discussion, and which are routinely mistaken for link performance?
- Is a single GEO elevation on the site meridian, with no named satellite longitude, a useful published figure or a misleading best case?
- What observation, at one site, would falsify a claim that a geometric mask “supports” satellite use?

RF and antenna specialists.

- What minimum survey (antenna height, frequency, mask resolution, distance) is required before a terrain model may be discussed as obstruction rather than as a geometric screen?
- EU-DEM v1.1 is a hybrid surface of about 25 m with a stated RMSE near 7 m. For which obstruction claims is that product insufficient, even if the ray math is correct?
- How should an assessment mark k = 1 and a 5 m assumed height so they cannot be read as a measured installation?

Satellite constellation specialists.

- Which shared elements (gateway, telemetry, user-terminal family, terrestrial egress) most often couple two services that marketing treats as diverse?
- Is “LEO broadband plus LEO narrowband” evidence of regime diversity, of service-class diversity, or of neither, until gateways are known?
- What public document is a fair source for orbit class, and what public document is not?

Industrial connectivity engineers.

- For a remote site, what drawing or list is enough to mark power, backhaul, and terminal equipment as shared or separate?
- Where do satellite backups still depend on one on-site router, one hut, or one terrestrial egress?
- What should an assessment print when those drawings do not exist, if it must not invent a separated architecture?

Remote operations specialists.

- What operational facts (crew on site, function that must continue, acceptable degraded state) change the meaning of a lost path?
- Which of those facts are typically public, and which exist only in the operator’s procedures?
- How should a form label such as “autonomous” or “safety-critical” be qualified when it was not taken from those procedures?

Nordic research institutions.

- Which public elevation, weather, or space-weather products are appropriate for a northern industrial site, and what licence and datum conditions apply?
- For Finland, when is the 2 m NLS model required before a terrain statement is worth making, given that EU-DEM is already archived?
- What would a reproducible northern case study need to archive so that another group can rerun it without calling a live API?

## Phase 3 scrutiny agenda

Phase 3, as far as this brief defines it, is review. It is not a licence to edit the scorer.

1. Read `discrepancy-register.md` and confirm or correct D-01 through D-13 against the code. No fixes in that pass.
2. Accept, reject, or merge the seven candidate dimensions. Record the reason. Do not add weights.
3. Stress-test section C with one real architecture the reviewer knows, and with the three Phase 1 sites as they are (architecture unknown, illustrative text present). Mark every independence cell unknown unless a source exists.
4. Decide whether geometric products in section D may appear next to a score, and which words are forbidden (visibility, coverage, availability).
5. Choose none of the section F architectures yet. Run the misreading exercise on the three reference scenarios and on the homepage 83 · B sample. Write down the unsupported sentences each architecture allows.
6. List validation claims the project will not make. Include “tests passed”, “catalog confidence”, and “illustrative architecture”.
7. Note the licence position: the repository `LICENSE` is proprietary. An open documentation licence is unselected (`open-methodology-governance.md`). Scrutiny does not relicense the work.
8. Only after those notes exist should anyone draft Model v0.5. Drafting is not part of this brief.

## What this brief does not do

- It does not change `lib/deterministic-score.ts` or any application behaviour.
- It does not set a weight, a cap, a grade boundary, or a confidence formula.
- It does not treat candidate dimensions as validated.
- It does not call GRYPS a standard.
- It does not fill unknowns for Kittilä, Troll A, or Ivalo.

Last updated: 2026-11-26.
