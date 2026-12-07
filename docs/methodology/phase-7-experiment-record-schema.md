# Phase 7 — Experiment record schema (v0)

**Schema id:** `gryps-experiment-record-v0`  
**Implementation:** `lib/research/experiment-record.ts`  
**Backlog:** A4 (hardened)  
**Status:** Repository schema + runtime validator only — **no** executed experiments, outreach, or field results  

**Companions:** `phase-5-field-validation-protocol.md` (authoritative L1–L5), `lib/research/evidence-intake.ts` (`EvidenceMaturityLevel`)

---

## Non-claims

This schema does **not**:

- Fabricate observations or results  
- Assume provider or path operational independence  
- Convert documented claims into measurements  
- Change Model v0.4, P5-S2 pack, REVIEW packages, or Neon  
- Authorise fieldwork or partner contact  
- Constitute research or field validation by itself  

Absence of evidence remains **UNKNOWN**. Schema validation is structural integrity only.

---

## Evidence maturity (L1–L5) — authoritative meanings

From the field-validation protocol (do not invent alternate levels):

| Level | Name | Meaning |
| --- | --- | --- |
| **L1** | Publicly documented | Claim appears in a public primary or clearly cited secondary source, with retrieval date and scope |
| **L2** | Independently corroborated | Same claim supported by sources independent of each other under the protocol |
| **L3** | Provider-confirmed | Written technical confirmation from the relevant operator or infrastructure owner, scoped and dated |
| **L4** | Site-confirmed | Site-specific arrangements evidenced by the site or authorised agent |
| **L5** | Operationally measured | Observations from actual site operations with method, instrumentation, period, and conditions recorded |
| **none** | No maturity assigned | Explicit placeholder — not a quality score |

---

## Observation kinds (orthogonal to L1–L5)

| Kind | Meaning |
| --- | --- |
| `measurement` | Datum obtained by an operational or instrumented observation method |
| `documented_claim` | Datum from documentation / filings / published pages |
| `inferred` | Reasoning from other evidence — not direct documentation or measurement |
| `unknown` | Kind not established |
| `synthetic_fixture` | Test / fixture material only |

**Difference:** Evidence maturity (L1–L5) answers *how strongly a claim is supported*. Observation kind answers *how the datum was obtained*. A public PDF is typically `documented_claim` + **L1**, not L5.

**Rule:** `documented_claim`, `inferred`, `unknown`, and `synthetic_fixture` **must not** use **L5**. L5 is reserved for operationally measured evidence (`measurement`).

---

## Path independence and UNKNOWN

- `infrastructure.pathIndependence` defaults to **`unknown`** on drafts.  
- Multiple `providerCatalogIds` **never** imply independence.  
- `measured_within_scope` and `measured_partial` require ≥1 claim with `observationKind = measurement`.  
- Missing information stays in `missingInformation[]` / claim `unknowns[]` — never promoted to a positive measurement.

---

## Draft vs partial measurement vs completed

| State | Intent | Validator expectation |
| --- | --- | --- |
| **Draft** | Incomplete planning shell | May have empty claims, `results: null`, sparse geography; must still have id, version, research question, schema |
| **Partial measurement** | Some measured claims; independence not fully closed | `pathIndependence = measured_partial` only with a measurement claim |
| **Completed** | Experiment closed in the record sense | `lifecycleStatus = completed` **requires** a `results` object (summary + arrays). Does **not** mean field-proven resilience |

Incomplete work should remain **`draft`** (or abandoned) rather than forcing a fake completion.

When `results` is present: `summary` non-empty; `claimOutcomes`, `limitations`, and `openQuestions` must be arrays (`openQuestions` may be `[]` only when none are identified).

---

## Runtime validation rules

`validateExperimentRecord(unknown)` rejects (non-exhaustive):

1. Non-object input; unsupported/missing `schemaVersion`  
2. Empty `experimentId`, `experimentVersion`, `researchQuestion`  
3. Unsupported `lifecycleStatus`  
4. Missing/malformed `infrastructure`, `claims` array, `missingInformation` array, `reproducibility`  
5. Empty claim id/statement; unsupported observation kind or evidence level  
6. Non-measurement kinds labelled L5  
7. `measurement` with evidence level `none` or `L1`  
8. `measured_within_scope` / `measured_partial` without a measurement claim  
9. `completed` with `results == null`  
10. `results` present without required summary / arrays  

Verification:

```text
npm run test:experiment-record
```

---

## Remaining Phase 7 work (not this schema)

- Experiment runner UI  
- Sanitised partner requirements (backlog D3)  
- Executed L3–L5 evidence (D1/D2) — explicit approval only  
- Independent review findings (B2)  
