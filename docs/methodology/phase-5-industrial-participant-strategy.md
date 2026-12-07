# Phase 5 — Industrial research participant strategy

**Document version:** `gryps-industrial-participant-strategy-v0`  
**Task:** ENG-02 (preparation only)  
**Recorded:** 2026-11-26  
**Baseline:** worktree `development/phase-4-evidence-integrity` @ `dc73abc5e644bbe117e79b8b57733bf5e9f432b4`  
**Companions:** organisation target register · discovery interview framework · pilot-site selection criteria · engagement sequence

## Non-engagement statement

No organisation has been contacted. No invitation, data request, pilot commitment or confidentiality agreement has been issued. No company is represented as a participant, customer or endorser. GRYPS remains a non-commercial R&D / portfolio prototype. This strategy does **not** frame GRYPS as a commercial service, procurement tool, certified assessment or proven operational resilience solution.

---

## 1. Purpose

Identify the right real-world people and sites to learn from — remote industrial operations where communications continuity, infrastructure dependencies and operational constraints matter.

Goals:

1. Understand how remote sites depend on connectivity (without assuming satellite use).  
2. Learn who knows whether paths are independent — and what they cannot know without evidence.  
3. Prepare voluntary, gated discovery that can later feed P5 evidence intake **if** approved.  
4. Keep industrial participants **separate** from Phase 3 independent reviewers.

Non-goals: recruit customers · sell Signatures · obtain endorsements · validate a GRYPS score · update P5-S2 v0.

---

## 2. Priority sectors (Finland / Nordic first)

| Priority | Sector | Why it matters for GRYPS research |
| --- | --- | --- |
| **1 — initial** | **Mining** | Public Nordic evidence of tele-remote / autonomous equipment, private wireless at remote Lapland and northern sites, clear operational cost of lost connectivity |
| 2 | Forestry | Distributed, mobile harvesting outside dense urban coverage; machine telematics and (in some products) satellite data backhaul options |
| 3 | Energy & utilities | Remote substations, wind and hydro assets; SCADA / telecontrol continuity; public Finnish TSO work on backup links including satellite trials |
| 4 | Remote construction & infrastructure | Temporary sites with changing coverage; mobile workforce; railway / large Nordic builds |

**Rule:** Operating in a remote region is **not** evidence of a particular connectivity architecture. Public digitalisation announcements are **not** proof of dual-path satellite independence.

---

## 3. Research posture

| Allowed framing | Forbidden framing |
| --- | --- |
| Research · Prototype · Experimental · Assessment · Methodology · Evidence · Scenario | Buy · Get a quote · For customers · Certified · Validated resilience · Enterprise plans |
| Independent study of infrastructure dependencies and operational constraints | Asking participants to validate Model v0.4 or a Signature integer |
| Voluntary problem-discovery interviews | Procurement advice or vendor selection |

Canonical product CTA remains Generate Resilience Signature on the public site; industrial discovery uses **problem language**, not product language.

---

## 4. Organisation discovery method

1. Desk research from **public** pages, press releases, research project pages, regulator / TSO reports.  
2. Record facts vs leads vs unknowns (see target register).  
3. Prefer sites with **documented operational dependence on communications** over brand fame.  
4. Prefer organisations with a **published research or general contact channel** — never invent personal emails.  
5. Shortlist quality over quantity (~12–20 organisations across four sectors).

Full register: `phase-5-industrial-organisation-target-register.md`.

---

## 5. People and functions to seek

Best first contacts are usually **site / OT / network / automation** roles — not the most senior executive.

| Role | What they can contribute |
| --- | --- |
| Site Operations Manager / Mine Manager | Operational consequences of outages; which processes stop |
| OT Manager / OT Architect | Control-system dependence; segmentation; what “backup” means in OT |
| IT Infrastructure / Network Architect | Link types, backhaul, gateway/PoP assumptions, shared infrastructure |
| Automation Manager | Tele-remote / autonomous requirements; fail-safe on link loss |
| Reliability / Maintenance Manager | How often links fail; maintenance windows; shared power |
| Industrial Communications Specialist | Technology mix; vendor landscape; independence claims |
| Digitalisation / Technology / R&D Manager | Research appetite; non-sensitive scope; internal approval path |
| Innovation / testbed coordinator (e.g. Callio) | Lower barrier to discovery conversation; testing vs production |

Personal names are used **only** when already published in cited sources as role context; they are **not** confirmed outreach contacts. Prefer organisational channels.

---

## 6. Discovery questions and pilots

- Interview framework: `phase-5-industrial-discovery-interview-framework.md`  
- Pilot-site criteria: `phase-5-remote-site-pilot-selection-criteria.md`  
- Staged engagement + safeguards: `phase-5-industrial-engagement-sequence.md`

Essential pilot idea: research value ≠ high GRYPS score. A single connection with identifiable dependencies can be more informative than a dual-brand marketing story.

---

## 7. Mapping to existing P5 methodology

| P5 artefact | How industrial discovery uses it |
| --- | --- |
| **P5-S1** feasibility | Sector and channel realism; what can/cannot be obtained publicly |
| **P5-S2** Lapland dual-path pack | **Immutable** public envelope baseline. Industrial interviews do **not** extend v0. Future accepted evidence → separate version only after gates |
| **P5-S3** field protocol + templates | Site conversations may later motivate Template B/C-style factual asks — never score validation |
| **P5-S4** approval gates + registers | Every outreach needs a gate; industrial orgs get their own target IDs (I-xx), distinct from provider T-xx |
| **P5-S5** intake / assessment | Participant statements ≠ verified technical relationships; provenance classes preserved |
| **P5-S6** readiness | Named industrial volunteer was a documented gap; this strategy prepares identification only |

### Evidence class ladder (unchanged)

Publicly documented architecture → provider-confirmed → site-confirmed → operational measurements → independent assessment.

A site interview alone does **not** prove a technical relationship.

### Separation from Phase 3

| Track | Role |
| --- | --- |
| Phase 3 | Independent engine / methodology review (REVIEW-02) |
| P5 providers (T-xx) | Satellite / ground / facility architecture evidence |
| P5 industrial (I-xx) | Site operational requirements and dependencies |

One person or organisation must **not** automatically fill both Phase 3 reviewer and industrial participant roles. Dual mandates require explicit disclosure (same rule as ENG-01 / P5-S4 gates).

---

## 8. Recommended first discovery approach

| Field | Recommendation |
| --- | --- |
| Sector | **Mining** (research / test-mine context first) |
| Organisation type | **Open industrial testbed / FutureMINE-style research mine**, not a production customer sell-in |
| Primary target | **Pyhäjärven Callio / Callio FutureMINE** (see priority shortlist in register) |
| Why first | Publishes R&D and testing invitations; underground + private 5G publicly described; conversation can stay non-production and methodology-focused; lower COI with “certify our mine” pressure than an operating production pit |
| Ideal role | FutureMINE / Callio coordination or underground research infrastructure contact via **published** organisational email |
| First conversation seeks | How test vs production connectivity differs; what outage means for tele-remote trials; who can and cannot speak to path independence; what non-sensitive information a research project could ever receive |

**Not claimed:** Callio interest, availability, or willingness.

Production mines (Boliden Kevitsa, Agnico Eagle Kittilä) remain high-value **second-wave** discovery targets after the research-posture conversation is rehearsed.

---

## 9. Remaining research gaps

1. Actual site satellite vs terrestrial mix — almost always **Unknown** until site confirmation  
2. Shared gateway / backhaul / power independence — not in vendor case studies  
3. Named willing industrial volunteer — still absent (P5-S6 gap)  
4. Confidential handling vault for live L4 — still a prerequisite for deep architecture disclosure  
5. Finnish construction northern megaprojects — thinner public connectivity detail than mining  

---

## 10. Stop conditions (ENG-02)

Stop after the five deliverables. Do **not**: contact organisations · send invitations · collect data · commit to pilots · modify P5-S2 · modify REVIEW packages · change scoring, Neon, LICENSE or public homepage.
