# Phase 5 — External evidence request matrix

**Document version:** `gryps-external-evidence-request-matrix-v0`  
**Sprint:** P5-S4  
**Templates:** `phase-5-evidence-request-templates.md` (A–D)  
**Pack baseline:** `nordic-lapland-dual-path-v0` (immutable)  
**Non-send:** No requests are issued in this sprint.

---

## 1. Evidence-handling process (response lifecycle)

| Step | Action | Record |
| --- | --- | --- |
| 1 | Request approved (see approval gates) | Gate checklist id, date, approver |
| 2 | Request sent | Channel, date/time, exact body hash or archived copy |
| 3 | Response / no response | `received` \| `no_response` \| `declined` after wait policy |
| 4 | Preserve originals | Where permitted; else note prohibition |
| 5 | Assess claim + scope | Map answers to claim IDs |
| 6 | Assign maturity + status | L1–L5; flags; outcomes from protocol §7 |
| 7 | Assess contradictions | Retain both sides |
| 8 | Human adjudication | If needed — Template D |
| 9 | Publication / reuse permission | Explicit yes/no/conditions |
| 10 | Add to **new** pack version only | e.g. `nordic-lapland-dual-path-v1` — never mutate v0 |

### Response classifications

| Class | Meaning | Interpretation ban |
| --- | --- | --- |
| `no_response` | Silence after recorded wait | Not confirmation; not contradiction |
| `declined` | Explicit decline (formerly labelled `refusal` in an earlier draft) | Not evidence of absence of the fact |
| `confidential_response` | Answer received; not publishable | May inform internal restricted notes only |
| `publicly_available_evidence` | Pointer to public doc | Cite URL + retrieval date |
| `restricted_evidence` | Limited reuse | Redacted handle in public pack |
| `insufficient` | Answered but does not resolve claim | Keep UNKNOWN / partially_supported |
| `contradicts_existing` | Conflicts with prior record | Retain both; adjudicate |

---

## 2. Future pack versioning (`v1` recommendation)

Keep **`nordic-lapland-dual-path-v0` immutable**.

Recommended next artefact (not created this sprint):

`docs/methodology/evidence-packs/nordic-lapland-dual-path-v1/`

| Rule | Detail |
| --- | --- |
| Reference v0 | Every v1 claim that continues v0 cites `priorPack: nordic-lapland-dual-path-v0` + prior relationship/evidence ids |
| Additions | New entities/relationships only with acquisition-register claim IDs |
| Maturity changes | New evidence row + `maturityLevel`; do not rewrite v0 JSON |
| Supersession / contradiction | Use `qualifies` / `qualifiedBy` / `contradicted` — retain history |
| Restricted evidence | Public pack stores `restrictedHandle`, scope summary, permission id — not raw secrets |
| Reviewer distinction | Evidence rows carry `accessClass` + `supportsClaimType` + maturity L1–L5 so public / provider-confirmed / site-confirmed / measured remain separable |
| Lab load | Optional later: load v1 beside v0 as separate scenario — not this sprint |

---

## 3. Request matrix

Each **REQ** uses Template A/B/C/D language. Questions stay factual and bounded — **do not** ask respondents to certify independence from another provider.

### REQ-01 — OneWeb architecture class (Nordic scope)

| Field | Content |
| --- | --- |
| Claims | CLAIM-A-02, CLAIM-B-02, CLAIM-C-01 |
| Why | Pack no-ISL class is secondary; Nordic landing risk depends on architecture |
| Exact info | Template A: A1 architecture class; A2 ground role labels; A6 limitations; as-of date |
| Preferred format | Written Q&A + public doc cites |
| Source/date required | Respondent role, organisation, confirmation date, validity |
| Scope | Geographic: Nordic / Finnish high-latitude service class; Technical: Phase/ISL status for enterprise LEO service |
| Written answer enough? | Yes for L3 architecture fact |
| Independent corroboration also? | Yes before treating as L2 |
| Confidentiality | Expect restricted; ask reuse permission |
| Still unsupported even if answered | Lapland terminal→SNP path; shared backhaul; e2e independence |
| Target | T-01 Eutelsat OneWeb |
| Priority | P1 |

### REQ-02 — OneWeb Nordic SNP existence (primary / host)

| Field | Content |
| --- | --- |
| Claims | CLAIM-A-06, CLAIM-B-01, CLAIM-D-02 |
| Why | Svalbard/Piteå/Nuuk are secondary compilations |
| Exact info | Confirm whether named places host user-traffic SNPs as of a date; TT&C-only vs user traffic; Template B B1–B3 for hosts |
| Preferred format | Written confirmation + optional public filing cite |
| Scope | Named places only; not “all SNPs worldwide” |
| Written enough? | L3 facility_existence; L2 needs second independent channel |
| Still unsupported | Serving path from Lapland; PoP equivalence |
| Targets | T-01; optionally T-04/T-05 if dual-sourced as hosts |
| Priority | P1 |

### REQ-03 — OneWeb PoP vs SNP distinction + AMS/LDN

| Field | Content |
| --- | --- |
| Claims | CLAIM-A-07, role taxonomy |
| Why | Prevent PoP/SNP conflation; PeeringDB is interconnect presence only |
| Exact info | A2 role labels; whether AMS17/LD8 are PoPs not SNPs; any Nordic PoP class disclosable |
| Written enough? | Yes for taxonomy; not for Lapland routing |
| Still unsupported | Customer traffic binding |
| Target | T-01 |
| Priority | P2 |

### REQ-04 — Starlink high-latitude gateway / PoP dependency class

| Field | Content |
| --- | --- |
| Claims | CLAIM-C-02, CLAIM-A-01 |
| Why | ISL class known; gateway dependencies for FI Lapland-class users unknown |
| Exact info | A1–A3 bounded: gateway vs PoP roles; whether a disclosable landing-scope class exists for high-latitude FI; A6 what not to infer |
| Preferred format | Written research response (sales form may be inadequate — note in send log) |
| Written enough? | L3 architecture / dependency-class statements |
| Independent corroboration? | Prefer secondary measurement/regulatory where possible |
| Still unsupported | Named Nordic gateway list if not disclosed; site path; independence vs OneWeb/Iridium |
| Target | T-02 |
| Priority | P1 |

### REQ-05 — Iridium architecture + ground inventory refresh

| Field | Content |
| --- | --- |
| Claims | CLAIM-A-03, CLAIM-A-05, CLAIM-B-03, CLAIM-C-03 |
| Why | Architecture strong; Svalbard list dated 2019-03-28 |
| Exact info | A1 cross-link class; A2 teleport vs gateway; current commercial ground stations in Nordic/Arctic if disclosable; Svalbard status as-of date |
| Written enough? | L3 for stated inventory as-of date |
| Still unsupported | Lapland Certus serving path; shared fibre |
| Target | T-03 (+ T-04 for host-side if authorised) |
| Priority | P2 |

### REQ-06 — KSAT / Svalbard facility roles

| Field | Content |
| --- | --- |
| Claims | CLAIM-D-01; optional CLAIM-D-02 |
| Why | Distinguish Iridium commercial GS vs OneWeb SNP vs TT&C at Svalbard geography |
| Exact info | Template B B1–B5; which networks hosted if disclosable; backhaul class |
| Written enough? | L3 facility role/ops |
| Still unsupported | That a Lapland terminal uses the facility |
| Target | T-04 |
| Priority | P2 (P1 if paired with REQ-02) |

### REQ-07 — Terrestrial backhaul / shared upstream (bounded)

| Field | Content |
| --- | --- |
| Claims | CLAIM-D-03, `unk-shared-backhaul` |
| Why | Shared landing fibre is a primary false-independence mode |
| Exact info | B4–B5 qualitative redundancy; named upstream only if disclosable; **do not** ask for other tenants’ confidential circuits |
| Written enough? | Partial L3 facility backhaul class |
| Still unsupported | End-to-end dual-path independence; site power |
| Targets | Facility operators after specific facility claims authorised; T-11 class |
| Priority | P1 once a facility is in scope |

### REQ-08 — Traficom public-data clarification

| Field | Content |
| --- | --- |
| Claims | CLAIM-A-08, `unk-fi-earth-station-inventory` |
| Why | Confirm what researchers may lawfully use; avoid unauthorized register access |
| Exact info | Which earth-station location fields are public; pointers to open data; process for research enquiries — **no** request for confidential register extract |
| Written enough? | Process clarity |
| Still unsupported | Hidden gateway map; provider paths |
| Target | T-07 (`maa-asemat@traficom.fi` / registry channels per guidelines) |
| Priority | P3 |

### REQ-09 — Industrial site dossier (when volunteer exists)

| Field | Content |
| --- | --- |
| Claims | CLAIM-E-01–E-05, feeds C-04 |
| Why | Only L4 path to serving relationships and power domains |
| Exact info | Template C full; anonymisation level agreed first |
| Written enough? | L4 for disclosed config; measurements separate |
| Independent corroboration? | Provider account confirmation desirable for serving claims |
| Still unsupported | Global architecture; absolute independence |
| Target | T-09 (unnamed until approved) |
| Priority | P1 when unblocked |

### REQ-10 — Operational measurement campaign (post-site consent)

| Field | Content |
| --- | --- |
| Claims | CLAIM-F-01–F-03 |
| Why | Behavioural evidence under Lapland conditions |
| Exact info | Separate measurement plan: duration, instruments, failover exercise design; protocol §E |
| Written enough? | No — needs data + method record |
| Still unsupported | Hidden shared infrastructure; Signature inputs forbidden |
| Target | T-09 + measurement lead |
| Priority | P2 after REQ-09 |

### REQ-11 — Independent evidence adjudication

| Field | Content |
| --- | --- |
| Claims | Cross-cutting B-04; any contradicted / elevation candidates |
| Why | Over-claim control before public v1 elevations |
| Exact info | Template D on claim table + pack excerpt |
| Written enough? | Adjudication record |
| Still unsupported | Missing primary facts |
| Target | T-10 (approved reviewer) |
| Priority | P2 before publishing site-serving “supported” outcomes |

### REQ-12 — Academic method clarification (TMA SNP list)

| Field | Content |
| --- | --- |
| Claims | CLAIM-B-01 |
| Why | Understand compilation provenance for independence assessment |
| Exact info | Which primary inputs fed May 2025 SNP appendix; known error modes; update cadence |
| Written enough? | Method note — still secondary relative to operators |
| Still unsupported | Operator-authoritative map |
| Target | T-08 |
| Priority | P2 |

---

## 3. Expected evidence vs unsupported residue (summary)

| REQ | If successful, may establish | Remains unsupported without more |
| --- | --- | --- |
| 01 | Documented architecture fact (L3) | Site-serving, shared backhaul, e2e independence |
| 02 | Specific facility relationship (SNP existence) | Lapland serving path |
| 03 | Role taxonomy / PoP existence | Routing |
| 04 | Architecture / gateway-dependency class | Named FI gateways; independence |
| 05–06 | Facility currency / host role | Serving path |
| 07 | Shared-dependency *lead* or facility backhaul class | Full path graph |
| 08 | Regulatory process clarity | Inventory of coordinates |
| 09 | Site-serving + power (L4) | Absolute independence |
| 10 | Operational observation (L5) | Infrastructure proof |
| 11 | Adjudicated outcomes | New facts |
| 12 | Better secondary provenance | Primary SNP map |

---

## 4. Wait / closure policy (recommended)

| Event | Default |
| --- | --- |
| No acknowledgement | Record `no_response` after **20 business days** (adjust per gate) |
| Partial answer | `insufficient` on unanswered claims |
| “Contact sales” only | Log channel mismatch; do not treat brochure as L3 |

---

## 5. Limitations

- Matrix is preparatory  
- Sales/IR channels may be unable to answer research questions  
- No REQ implies a dual-path Lapland installation exists
