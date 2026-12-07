# GRYPS — Research partner requirements (sanitised)

**Document version:** `gryps-research-partner-requirements-v0`  
**Document id:** `gryps-research-partner-requirements-v0`  
**Status:** Public-safe methodology — suitable for controlled external sharing **after human approval**  
**Audience:** Potential industrial research participants and their technical or operational contacts  
**Recorded:** 2026-11-27  
**Research context:** Nordic / Finnish Lapland remote-industrial envelope (methodology only)

## Important notice

This document describes **what participation in GRYPS research would involve** if it were authorised later. It does **not**:

- Invite, recruit or contact any organisation  
- Authorise outreach, site visits or operational testing  
- Name any participant, site, provider relationship or research result  
- Claim that field validation or provider confirmation has occurred  
- Offer certification, procurement advice or a commercial service  

No organisation is represented here as a participant, customer, partner or endorser.

---

## 1. What GRYPS is

GRYPS is a **non-commercial research prototype**. It explores how evidence about satellite connectivity and related infrastructure dependencies can be recorded honestly — including what remains unknown.

Today GRYPS supports:

- Transparent methodology for classifying evidence maturity  
- Deterministic assessment tooling used for research and demonstration  
- Local research records for synthetic and planning material  

GRYPS is **experimental**. It is not a certified assessment product, not a sales tool, and not a claim that any real site has been validated.

---

## 2. The research problem

Remote industrial operations often depend on connectivity for monitoring, control, logistics or tele-remote work. When satellite services or mixed terrestrial–satellite arrangements are involved, it is easy to **assume** that different brands or orbit classes mean independent paths. That assumption is often unproven.

GRYPS research asks, claim by claim:

- What infrastructure does a connectivity service depend on (space, ground, network, operations, site power and environment)?  
- What evidence supports each claim, and how strong is that evidence?  
- Where must the answer remain **unknown** because evidence is missing, restricted or outside scope?

The goal of a future controlled pilot would be a **traceable evidence dossier** with explicit unknowns — not a pass/fail resilience certificate and not a GRYPS score used as proof of field performance.

---

## 3. Why industrial participation could help

Public documentation can describe architecture classes and some facility facts. It cannot, by itself, establish:

- How a particular remote site is actually served  
- Whether two services share ground facilities, backhaul, power or operations  
- How systems behave during outages or failover under real conditions  

Industrial participants who operate remote sites can help researchers understand **real dependency questions** and **honest limits of knowledge** — including what cannot be disclosed. Participation is valuable even when many answers remain unknown or restricted.

---

## 4. Relevant contexts (general categories)

Research focus: **remote-site infrastructure dependencies**, with a Nordic / Lapland methodological envelope.

| Priority | Industrial context | Why it may be informative |
| --- | --- | --- |
| Preferred initial | **Mining** and related remote extractive operations | Clear operational cost of lost connectivity; tele-remote or autonomous equipment often discussed in public industry material |
| Secondary | **Forestry** | Mobile, distributed operations outside dense coverage |
| Secondary | **Energy and utilities** | Remote assets and continuity of monitoring / control links |
| Secondary | **Remote construction and infrastructure** | Temporary sites and changing coverage |

Geographic interest is **remote or sparse-coverage** settings (for example northern, Arctic-adjacent or similarly constrained industrial environments). Operating in a remote region is **not** evidence of any particular satellite architecture.

GRYPS does **not** require multiple satellite providers. A site with one connection and a clear dependency story may be more informative than a multi-brand marketing narrative.

---

## 5. What a potential participant could contribute

Participation is **voluntary** and would be scoped in writing before any restricted detail is shared. Typical contributions, if agreed, might include:

| Contribution | Examples (high level) | Notes |
| --- | --- | --- |
| Context | Sector, remoteness class, critical services that depend on connectivity | Prefer region + sector over precise public naming where needed |
| Service inventory | Which connectivity services are used, and their intended roles (primary / backup / spare) | Brands alone do not prove independence |
| Dependency discussion | Known ground, backhaul, power or operations couplings — or confirmation that these are unknown | Honest “unknown” is valid evidence practice |
| Public pointers | Links to public documents the organisation is willing to cite | Optional |
| Restricted summaries | Redacted answers under an agreed confidentiality rule | Only with prior permission |
| Later measurement (optional) | Separate consent for operational observation under a defined method | **Not** implied by an initial discussion |

Participants may contribute only at the level they are comfortable with.

---

## 6. What is optional, restricted or unnecessary

### Optional

- Precise coordinates or site names (region-level description may suffice)  
- Detailed commercial contract terms  
- Any question the organisation prefers not to answer  
- Operational measurements or failover exercises  

### Restricted (share only after written scope and permission)

- Site-specific configurations, bills of materials or outage logs  
- Non-public provider answers  
- Material that could affect safety, security or commercial confidentiality  

### Unnecessary / not requested for initial research discussion

- Passwords, API keys, account credentials or MFA secrets  
- Full network diagrams or security-sensitive topology  
- Personal contact details beyond an organisational research channel the participant chooses  
- Endorsements, testimonials or permission to use a GRYPS score publicly  

An initial conversation does **not** imply installation, site access, change windows or operational testing.

---

## 7. Confidentiality, permissions and sensitive information

Before any restricted information is shared, GRYPS research expects:

1. **Voluntary organisational approval** for participation in the agreed scope  
2. A **written understanding** of confidentiality and permitted reuse (public cite, redacted summary, internal only, or not disclosable)  
3. Explicit permission for any use of site-specific or provider information beyond that understanding  
4. Minimisation of personal data (prefer role-based organisational contacts)

Restricted material would be handled under the project’s restricted-evidence practice: public research notes use **redacted summaries or handles**, not raw confidential files, unless a separate written permission says otherwise.

Participants may mark answers as public, restricted or not disclosable. Declining a question is always acceptable.

Further detail: `phase-5-restricted-evidence-handling.md` (methodology).

---

## 8. How evidence is classified

GRYPS separates **how strongly a claim is supported** from **how a datum was obtained**.

### Evidence maturity (support strength)

| Level | Meaning (plain language) |
| --- | --- |
| **Publicly documented (L1)** | The claim appears in a public primary or clearly cited source, with date and scope |
| **Corroborated (L2)** | Independent sources support the same claim under explicit independence rules |
| **Provider-confirmed (L3)** | Written technical confirmation from the relevant operator or infrastructure owner, scoped and dated |
| **Site-confirmed (L4)** | Site-specific arrangements evidenced by the site or its authorised agent |
| **Operationally measured (L5)** | Observations from actual operations with method, instruments, period and conditions recorded |
| **None** | No maturity assigned — a placeholder, not a quality score |

### How the information was obtained (observation kind)

Observation kind is separate from maturity (L1–L5). Written provider or site responses are generally recorded as a **documented claim**, with the applicable maturity (often L3 or L4) assigned separately — they are not a distinct observation kind.

| Kind | Meaning |
| --- | --- |
| Documented claim | From documentation, filings, published pages, or written provider/site answers |
| Measurement | Instrumented or operational observation |
| Inferred | Reasoning from other evidence — not direct documentation or measurement |
| Synthetic | Test or fixture material only — never treated as real-site evidence |
| Unknown | Kind not established |

### Rules that protect honesty

- **UNKNOWN** remains when evidence is missing, withheld or outside scope. Absence of evidence is not proof of independence or of sharing.  
- **Provenance** matters: who said what, when, and under what scope.  
- **Source independence** is assessed explicitly. Two pages from the same corporate chain are not independent corroboration of each other.  
- **Multiple providers ≠ independent paths.** Different brands or orbit classes do not, by themselves, prove separate ground, backhaul, power or operations.  
- **Measurement ≠ inference.** A clean measurement week is not an independence certificate. Correlated outages are leads for further investigation, not automatic proof of shared infrastructure.  
- **Public documentation ≠ site-level operational behaviour.** Architecture pages do not establish how a particular site is served.  
- **Pilot participation ≠ validation of GRYPS scoring.** Scores are not derived as proof of field resilience from this research.

Authoritative methodology: `phase-5-field-validation-protocol.md`.

---

## 9. Participation expectations (if later authorised)

These expectations align with the project’s remote-site selection essentials. They describe fitness for research — they do **not** mean any organisation has been selected or contacted.

| Expectation | Plain meaning |
| --- | --- |
| Voluntary participation | Named organisational approval; no informal “look around” |
| Technical or operational contact | Someone who can discuss connectivity dependencies (ops, OT, network or automation), not only a senior sponsor |
| Industrial relevance | Remote industrial context where connectivity matters to operations |
| Discussable dependence | Outage or continuity consequences can be talked about at an agreed level |
| Non-sensitive pathway | Some useful information can be shared without compromising security |
| Confidentiality first | Terms agreed before restricted detail |
| No certification duty | GRYPS will not be asked — and does not offer — to certify, score or endorse the site as a condition of research |
| Role clarity | Industrial participation is separate from independent technical review of the GRYPS engine |

Full selection framework: `phase-5-remote-site-pilot-selection-criteria.md` (criteria E1–E8).

Proposed Lapland / Nordic pilot framing (research proposal only): `phase-5-lapland-pilot-validation-plan.md`.

Structured request templates (not sent by virtue of this document): `phase-5-evidence-request-templates.md`.

---

## 10. What GRYPS does not promise or claim

GRYPS does **not**:

- Certify operational resilience or independence  
- Treat a Resilience Signature or grade as field-proven performance  
- Guarantee that provider or site answers will be obtainable  
- Publish restricted material without separate written permission  
- Require participants to accept commercial terms, subscriptions or procurement processes  
- Assert that any dual-path or multi-provider arrangement has been validated  
- Authorise outreach, fieldwork or live operational trials through this document alone  

Any future contact, site visit or measurement campaign would require **separate, explicit human approval** and agreed scope.

---

## 11. Current status of external contact

As of this document version:

- Methodology for a future controlled pilot is prepared for **planning**.  
- **No** outreach is authorised by this document.  
- **No** provider confirmation or site confirmation is claimed.  
- **No** fieldwork or operational measurement is claimed.

If you are reading this because someone shared it for discussion, treat it as an explanation of research terms — not as a commitment by either party.

---

## 12. Document control

| Version | Date | Notes |
| --- | --- | --- |
| v0 | 2026-11-27 | D3 sanitised partner requirements — public-safe; no targets, contacts or willingness tables |

**Companion methodology (public process docs):** field-validation protocol · Lapland pilot plan · remote-site selection criteria · evidence request templates · restricted-evidence handling.

**Excluded from this pack:** internal organisation registers, target lists, engagement decision logs, outreach sequences and any personal contact data.
