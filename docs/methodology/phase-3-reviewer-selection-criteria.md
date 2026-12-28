# Phase 3 reviewer selection criteria

Status: selection rules only. No person is named. No one has been invited. No endorsement is implied.

Date: 2026-11-26.

Baseline the reviewers would later see, if permission is signed: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**.

The aim is critical scrutiny of implemented Model v0.4. Agreement with the model is not a selection criterion. A reviewer who is likely to reject the scoring approach is eligible.

## Independence, required of every reviewer

- Did not write `lib/deterministic-score.ts` or the Model v0.4 notes, and is not asked to defend them.
- No agreement, formal or informal, to endorse GRYPS, to call it a standard, or to treat the review as a certification.
- No ownership interest in the repository and no payment tied to a favourable result. This review is unpaid private technical criticism unless the holder later writes a different arrangement. Nothing here creates that arrangement.
- Able to return criticism to the holder under the unsigned permission template, including a refusal of the whole 0–100 approach.

Affiliation with a university, a company, or a public agency is not required. Naming an employer in the findings is not required. An employer policy that forbids outside review is that person’s constraint. It is not cured by this document.

## Expertise the review needs as a set

One reviewer does not have to hold every skill. Across the people who are eventually asked, the set needs the essential rows. Desirable rows improve the review and are not a bar to starting with a smaller set.

| Domain                                                  | Essential                                                                                                                                                                                                                                       | Desirable                                                                                                             |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Satellite communications and non-terrestrial networks   | Can say whether a catalog orbit label and a broadband/narrowband flag are, or are not, evidence of distinct satellite paths. Can read the five-row catalog (no MEO row) and the GEO rules above 70°N and 72°N without treating them as coverage | High-latitude GEO geometry, polar LEO operations, or published failure reports for shared gateways and user terminals |
| Network resilience, redundancy, and failure modes       | Can separate “two names on a form” from shared power, backhaul, ground segment, terminal, and operational duty. Can say what an assessment should print when those facts are unknown                                                            | Remote industrial sites, safety-critical operations, or dependence diagrams used in real network design               |
| Mathematical modelling, scoring systems, and validation | Can check a deterministic function against its tests, including remaps, caps, grade cuts, and range locks versus equality locks. Can say when a composite score is not a validated measure                                                      | Formal model validation, uncertainty budgets, or scoring-system design outside this repository                        |
| Evidence provenance, uncertainty, and reproducibility   | Can tell a model constant from a measurement, a silent default from a reported input, and a passing test from a reproduced phenomenon                                                                                                           | Audit practice for dataset licences, datum handling, or archived scientific workflows                                 |

People who only want to praise the prototype, or who need the result to be a recognised resilience index, do not meet the purpose of this review.

## Profile A — Satellite communications and architecture

**Scrutinise.** Whether Model v0.4’s provider count and `hasOrbitMix` say anything defensible about satellite connectivity architecture. The catalog is OneWeb, Starlink, Iridium Certus, Inmarsat Global Xpress, and generic VSAT, with fixed confidences 85, 88, 90, 75, and 65. Mix is two orbit names, or LEO broadband plus LEO narrowband, and the bonus applies only at exactly two ids. Starlink + OneWeb does not mix. Starlink + Iridium does. The 0–25 term is catalog confidence. Current `main` labels it that way. REVIEW-02 still uses “path independence”.

**Framework.** Areas A and C, and the catalog-versus-operations part of D. D-01, D-03, D-04, D-06, and D-11 are the discrepancies to test. Area F only to say what must be defined before any later model. This profile does not design that model.

**Credible experience.** Work or published criticism on satellite or non-terrestrial network architecture: orbit regimes, what a “path” is in an operator diagram, and which elements are shared even when the retail names differ. The credibility is the ability to point at a missing input, not a job title.

**Conflicts to consider.** Current role selling capacity on one of the catalogued services. A public commitment to a competing scoring product. Prior unpaid or paid work for the holder on this prototype. Any duty to issue a certificate.

## Profile B — Network resilience and infrastructure dependencies

**Scrutinise.** Whether redundancy in this model is architectural resilience or a count of catalog ids. Shared failure modes are not inputs. An empty provider list scores as zero documented paths inside the engine. Reference pages in the full application withhold that total. The homepage sample publishes 83 · B because the demo fills two ids. Criticality `high` does not change points. On current `main` the Advisor publishes the engine caps (D-02 owner decision). REVIEW-02 still has the older split between `applyCaps` and `applyHardRules`.

**Framework.** Areas A, C, and D, plus D-02 and D-12. The question is what should be shown when power, backhaul, gateway, or terminal sharing is unknown. Area F only as a list of missing inputs.

**Credible experience.** Practice or research on network resilience, infrastructure dependence, or failure-mode review, where “two providers” was not accepted as independence without a check for shared sites and supplies. Industrial or remote operations experience is desirable and not essential if the person can still name the missing dependencies.

**Conflicts to consider.** A role that would use a high GRYPS score in a procurement or insurance decision. Responsibility for a network that the reviewer would rather not have scored in public. Any expectation that the review authorises an operational claim.

## Profile C — Mathematical modelling and scoring validation

**Scrutinise.** The arithmetic as implemented: latitude bands, forestry −4 below 300 m, redundancy raw 0 / 8 / 22 / 28 with a +6 pair bonus, catalog confidence first scaled by `round(mean / 100 × 30)` and then remapped by `round(raw × 25 / 30)`, autonomy remapped by `round(raw × 20 / 15)`, caps at 50, 60, and 45, grades at 85, 70, 55, and 40. Whether those transformations are bookkeeping or are written as if they were physical facts. Whether two different architectures can receive scores a reader would treat as alike. Whether `npm run test:score` reproduces the printed sanity integers, and whether a separate import of the homepage input reproduces 83 · B. `test:score` itself range-locks the sanity cases (D-08, D-13). It does not equality-lock 83. That equality lives in the development terrain script, which is not in REVIEW-02.

**Framework.** Areas B and E, and the “do not pretend this is validated” part of F. D-02, D-05, D-08, and D-13 are in scope. D-09 and D-10 are application limits. They are not reproducible from REVIEW-02, and this profile should say so rather than invent a writer for `real_data_score`.

**Credible experience.** Building, auditing, or refusing composite scores: documented inputs, version identity, test bounds, and a clear statement of what the number is not. Satellite domain knowledge is desirable. It is not a substitute for checking the function.

**Conflicts to consider.** A stake in a scoring method that this review would be used to promote. Co-authorship of the engine. An agreement that the grade scale must be kept.

## How to use this list

Select for complementary criticism, not for a panel that already agrees. One person may cover two profiles. Three people are not mandatory.

Coverage of the six areas if each profile is present:

| Area                                  | Who covers it                                                                                                                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Conceptual validity                | Profiles A and B                                                                                                                                                                                               |
| B. Scoring validity                   | Profile C only                                                                                                                                                                                                 |
| C. Architecture and redundancy        | Profiles A and B                                                                                                                                                                                               |
| D. Evidence quality                   | A for catalog labels, B for unknowns and dependencies, C for chain ids and for limits that are outside the package                                                                                             |
| E. Reproducibility and implementation | Profile C only                                                                                                                                                                                                 |
| F. Research direction                 | Split across all three, and only as criticism. The set must still say what should be kept, revised, or dropped, and what must be investigated before any later model. No profile is asked to design that model |

Areas B and E are uncovered if the set has no Profile C capability. That is a gap in the set, not a requirement to appoint three people.

The permission template currently has two reviewer lines. A third named person needs another line on that template before a signature can include them.

No search for candidates is authorised by this file. No invitation has been sent.

Last updated: 2026-11-26.
