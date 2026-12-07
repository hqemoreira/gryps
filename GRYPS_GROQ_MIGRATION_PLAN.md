# GRYPS — Mistral → GroqCloud Migration Plan

**Status:** Phase 1–3 complete for production `main`. **Not committed / not deployed.** Live Groq not verified locally. Phase-4 worktree remains unmigrated. See `GRYPS_GROQ_MIGRATION_REPORT.md`.  
**Date:** 2026-12-04  
**Scope:** Production path `C:\GitHub\Projects\gryps` / `main` / `gryps.vercel.app`  
**References:** Morea / Triangora Groq-only reports (integration principles only)  
**Implemented:** Groq-only Advisor prose + Mimir; deterministic scoring unchanged; `@mistralai/mistralai` removed from app.

**Critical preservation (non-negotiable):**

- Deterministic Model v0.4 remains the **sole** scoring authority.
- Evidence provenance, binders, research datasets, Phase 5 engagement docs, and methodology conclusions stay untouched.
- Groq output is **optional interpretation / assistant prose only** — never validated research evidence.
- Existing advise/Mimir JSON contracts, refusal boundaries, and disclosure semantics remain.

---

## Phase 1 — Inspection findings

### 1.1 Authoritative production path

| Item | Value |
|------|--------|
| Canonical local tree | `C:\GitHub\Projects\gryps` |
| Git remote | `https://github.com/hqemoreira/gryps.git` |
| Production branch | `main` (`dc73abc` at audit time; tracks `origin/main`) |
| Live deploy | `https://gryps.vercel.app` |
| `vercel.json` | `{}` (no crons; do **not** change in this migration) |

**Implementation must target `gryps` / `main` only** for production cutover. Other local folders are worktrees/branches of the same remote and must **not** be synchronized as part of the initial cutover unless separately approved.

### 1.2 Worktree inventory and divergence

| Local folder | Branch | Core AI file hashes (`scoring` / `mimir` / `advise`) | Live QA provider layer |
|--------------|--------|------------------------------------------------------|-------------------------|
| `gryps` | `main` | Identical across trees | **Absent** |
| `gryps-security-verify` | `security/next-16.4.6` | Same SHA as main tip | Absent |
| `gryps-next-security` | `chore/next-security-upgrade` | Same core AI hashes | Absent |
| `gryps-ui-prototype` | `ui/prototype-status-chip` | Same core AI hashes | Absent |
| `gryps-phase-4-evidence` | `development/phase-4-evidence-integrity` | Same core AI hashes | **Present** (`lib/qa/live/providers/*`) |

**Observations:**

- Production LLM call sites (`lib/scoring.ts`, `app/api/mimir/chat/route.ts`, `app/api/advise/route.ts`) share the **same content hashes** across inspected worktrees.
- Divergence is mainly **extra research/QA tooling** on `gryps-phase-4-evidence` (live agents, cost controls, OpenAI-compatible adapter, many `test:*` scripts) plus nested `review-package*` copies under `gryps`.
- `package.json` scripts differ: primary has `test:score` / `test:terrain`; phase-4 has a large evidence/QA suite including `test:qa-live`.
- Audit note: `gryps` working tree had **unrelated local dirty/untracked files** at inspection time — migration implementation must avoid coupling to those changes.

**Do not** auto-merge or sync worktrees in Phase 3 unless explicitly approved. Plan Phase 3 against **`gryps` main**. Treat phase-4 live QA as a **follow-on** branch migration.

### 1.3 All Mistral runtime dependencies (production tree)

| Location | Role | Failure behavior today |
|----------|------|------------------------|
| `lib/scoring.ts` → `enrichRecommendation` | Optional opt-in prose (`ai_interpretation === true`) via `@mistralai/mistralai` · model `mistral-small-latest` · temp `0.3` | On missing key / error → keep deterministic `recommendation`; catch logs and swallows |
| `app/api/advise/route.ts` | Calls `scoreSite` (no direct Mistral import) | Scoring failure → HTTP 502; prose failure does not fail the route |
| `app/api/mimir/chat/route.ts` | Mimir chat via SDK · `mistral-small-latest` · temp `0.2` | Low retrieval + no key → fixed refusal; no key + usable chunks → offline chunk paraphrase; provider error → refusal or soft error string |
| `package.json` / lockfile | `"@mistralai/mistralai": "^2.7.0"` | — |
| `.github/workflows/ci.yml` | `MISTRAL_API_KEY: ci-placeholder` | CI presence only |
| `.env.example` | Documents `MISTRAL_API_KEY` | — |

**Nested copies (not production deploy path, but contain same scoring Mistral usage):**

- `review-package/lib/scoring.ts`
- `review-package-02/lib/scoring.ts`
- matching package.json / lockfiles

**Phase-4-only runtime (not on `main` deploy path today):**

- `lib/qa/live/providers/mistral.ts` (`MistralLiveProvider`)
- `lib/qa/live/providers/index.ts` (`resolveLiveProvider` prefers Mistral, also OpenAI-compatible)
- scripts: `verify-live-qa.ts`, `run-live-qa-once.ts`, `_verify-mistral-local.mjs`, etc.
- docs under `docs/methodology/phase-6-*.md`

### 1.4 Non-runtime / disclosure references (selected)

| Area | Content |
|------|---------|
| `app/(prototype)/privacy/page.tsx` | **EN+FI:** “Mistral AI (EU-hosted API) — optional recommendation prose…” |
| `README.md`, `PRODUCT.md`, `CODEBOOK.md`, `SECURITY.md` | Stack / env / claim language naming Mistral |
| `lib/model-constants.ts` | Comment: numeric authority; Mistral optional prose |
| `components/ResilienceOutput.tsx` | AI-assisted labels; comment mentioning Mistral “type” field |
| Methodology docs | State optional Mistral never changes numeric score |

### 1.5 Architecture (current production)

```
Advisor UI
  → POST /api/advise
       → scoreSite (lib/scoring.ts)
            → scoreDeterministic + hard rules + versionSignature   [AUTHORITATIVE]
            → optional enrichRecommendation (Mistral) if ai_interpretation
            → recommendation_ai flag when opt-in requested
       → persist full output to Neon; return abbreviated JSON

Mimir UI
  → POST /api/mimir/chat
       → retrieveChunks (local materials) + rate limit
       → optional Mistral completion with MIMIR_SYSTEM_PROMPT + retrieval block
       → refusal / offline paraphrase safeguards
```

**No streaming.** No browser-side API keys. SDK used server-side only.

### 1.6 JSON contracts and validation

| Surface | Contract notes |
|---------|----------------|
| `/api/advise` | Existing abbreviated result shape; full Signature persisted server-side. Numeric fields from deterministic engine only. |
| Optional prose | Free-text string replacing `recommendation` only; length/heuristic gate (`trim().length > 20`). **No JSON schema.** |
| `/api/mimir/chat` | `{ reply, sessionId, retrievalConfidence, sources[] }` — preserve. |
| Deterministic tests | `npm run test:score` → `scripts/verify-deterministic.ts` (must remain green; must not call Groq). |

### 1.7 Mimir retrieval, refusal, provenance

Already encoded in `lib/mimir/prompt.ts` + route logic:

- Retrieval-first; low confidence → fixed refusal string when no LLM key.
- Never generate/modify scores, grades, risks, ranks.
- Evidence vocabulary tags: MODELLED / MEASURED / RESEARCH / ILLUSTRATIVE / DERIVED.
- Offline fallback paraphrases strongest retrieved chunk when key absent and retrieval not low.
- Rate limiting via `checkMimirRateLimit`.

Migration must **preserve these behaviors**, swapping only the completion backend and env var names.

### 1.8 Privacy / residency

Privacy page currently asserts **EU-hosted Mistral**. GroqCloud does **not** inherit that claim. Implementation must replace with factual GroqCloud wording and must **not** invent EU-only processing or training guarantees (Morea/Triangora lesson). Neon remains EU for DB; Vercel hosting disclosure stays as today.

### 1.9 Comparison to Morea / Triangora (why GRYPS differs)

| Dimension | Morea | Triangora | GRYPS |
|-----------|-------|-----------|-------|
| LLM role | Module generation w/ static fallback | Claim extraction (hard fail) | Optional prose + retrieval Q&A |
| Scoring / evidence | N/A | Verbatim claims | **Deterministic score + evidence package** |
| SDK | None (fetch) | None (fetch) | **`@mistralai/mistralai` today** |
| Public privacy EU claim | Yes (migrated) | Low | **Yes — must update** |
| Failure UX | Silent curriculum fallback | Hard error | Soft degrade (prose/Mimir) |
| Extra worktrees | No | No | **Yes — phase-4 live QA** |

---

## Phase 2 — Proposed migration plan

### 2.1 Design principles

1. **Groq-only** for production LLM calls — no `MISTRAL_*` runtime reads after cutover.
2. **Do not touch** `lib/deterministic-score.ts`, evidence binders/datasets, Phase 5 docs, research conclusions, or advise response shape beyond provider plumbing.
3. Prefer **fetch + OpenAI-compatible Groq endpoint** (Triangora/Morea pattern) and **remove** `@mistralai/mistralai` from production `package.json` (eliminates SDK lock-in and related zod override coupling noted in security docs).
4. Thin shared helper (e.g. `lib/llm.ts`) used by scoring prose + Mimir — TypeScript, server-only.
5. Keep soft degrade: missing Groq key or provider failure must not break Signature numbers.
6. Never log API keys, full prompts, or personal submission payloads.
7. Do **not** modify `vercel.json` in this migration.
8. Public copy updates (privacy/README) are required for honesty but are **implementation-phase** edits; this Phase 1–2 deliverable only plans them.

### 2.2 Proposed Groq-only architecture (production `main`)

```
lib/llm.ts  (NEW)
  GROQ_API_KEY · GROQ_MODEL (default openai/gpt-oss-20b)
  chatText() / chatCompletion helpers
  AbortController timeout · ≤1 short retry on 429/5xx · sanitize errors

lib/scoring.ts
  enrichRecommendation → Groq chatText (plain text, not JSON mode)
  env check GROQ_API_KEY
  preserve ai_interpretation gate + recommendation_ai flag semantics
  NEVER call Groq from scoreSiteSync

app/api/mimir/chat/route.ts
  replace SDK with lib/llm
  env checks GROQ_API_KEY
  preserve refusal / offline chunk paths

Remove @mistralai/mistralai from package.json + lockfile
Update CI placeholder to GROQ_API_KEY
Update .env.example, privacy EN/FI, README/CODEBOOK/SECURITY/PRODUCT comments
```

**Out of initial production PR (follow-on):**

- `gryps-phase-4-evidence` live QA: replace `MistralLiveProvider` with Groq provider **or** configure exclusive Groq via a dedicated provider module; remove Mistral preference from `resolveLiveProvider`; update live QA scripts/docs. Do not leave Mistral as fallback there either when that branch is migrated.
- Nested `review-package*` trees: update or delete stale copies in a deliberate cleanup — not required to ship production if deploy root is app `/` on `main`.

### 2.3 Recommended models per task

| Task | Candidate | Notes |
|------|-----------|-------|
| Advisor optional prose | `openai/gpt-oss-20b` via `GROQ_MODEL` | Plain text; strong anti-invention system prompt retained |
| Mimir chat | Same default `openai/gpt-oss-20b` | Retrieval-grounded; low temp (~0.2) retained |
| Phase-4 live QA JSON agents (later) | Same candidate + `json_object` where already used | Validate against existing findings parsers before locking |

Optional later: separate `GROQ_MODEL_MIMIR` / `GROQ_MODEL_PROSE` only if compatibility testing shows a need — **YAGNI for first cut**.

### 2.4 JSON / validation requirements

- Advisor prose: **no JSON mode**; keep length heuristic; never parse into score fields.
- Mimir: free text reply; preserve source list from retrieval, not from model invention.
- Deterministic verify script must pass with Groq disabled.
- Optional: assert that after `scoreSite` with `ai_interpretation`, numeric `resilience_signature` fields equal `scoreSiteSync` on same input (regression).

### 2.5 Mimir safeguards (must remain)

- Keep `MIMIR_SYSTEM_PROMPT` hard boundaries.
- Keep low-confidence refusal string.
- Keep offline chunk fallback when key missing.
- Keep rate limiter.
- On Groq failure: same soft messages as today (refusal if low confidence; service-unavailable sentence otherwise).
- Do not allow model answers to be presented as MEASURED evidence or as changes to Signature numbers.

### 2.6 Timeout, retry, rate-limit strategy

| Concern | Proposal |
|---------|----------|
| Timeout | AbortController; default ~20–25s for prose, ~25–40s for Mimir (under typical serverless limits) |
| Retry | At most **one** retry on 429/5xx; short delay (~1.5–2s); honor `Retry-After` capped (~5s) |
| No retry | Other 4xx, 402 |
| Advise IP rate limit | Unchanged (Neon-backed) |
| Mimir rate limit | Unchanged |
| Logging | Status/code only — no keys/prompts/PII |

### 2.7 Privacy and disclosure changes (implementation phase)

| Surface | Required change |
|---------|-----------------|
| `app/(prototype)/privacy/page.tsx` EN+FI | Replace EU-Mistral processor bullet with factual GroqCloud optional-prose / Mimir wording; no EU-only or training guarantees |
| README / CODEBOOK / SECURITY / PRODUCT | Mistral → GroqCloud; env `GROQ_API_KEY` |
| UI labels | Keep “AI-assisted interpretation” generic where possible; remove Mistral-specific comments if misleading |
| Methodology docs that name Mistral as runtime | Update when editing is allowed; **do not** alter scoring math or evidence conclusions |

### 2.8 Environment and deployment changes

| Action | Variable / item |
|--------|-----------------|
| Add (Vercel + local) | `GROQ_API_KEY` |
| Add optional | `GROQ_MODEL=openai/gpt-oss-20b` |
| Add optional | `GROQ_TIMEOUT_MS` |
| Remove from code / `.env.example` / CI | `MISTRAL_API_KEY` |
| Manual after acceptance | Delete `MISTRAL_API_KEY` from Vercel |
| Do **not** change | `vercel.json`, Neon schema, evidence datasets |

CI: replace placeholder env name with `GROQ_API_KEY: ci-placeholder` (or omit if unused by unit score tests).

### 2.9 Required regression tests

1. `npm run test:score` — deterministic parity (no network).  
2. `scoreSite` vs `scoreSiteSync` numeric equality with and without Groq key; with mocked Groq prose.  
3. `ai_interpretation` false → never calls LLM.  
4. Missing `GROQ_API_KEY` + opt-in → deterministic recommendation returned.  
5. Mocked Groq failure in enrich → deterministic recommendation; advise still 200.  
6. Mimir: low confidence + no key → exact refusal.  
7. Mimir: mocked Groq success → reply returned; sources from retrieval.  
8. Mimir: 429/5xx retry ≤1; ordinary 4xx no retry; timeout.  
9. Client bundle / browser code contains no `GROQ_API_KEY` / `api.groq.com`.  
10. Privacy copy no longer claims EU-hosted Mistral.  
11. Optional live smoke (key present): one advise opt-in prose + one Mimir question — **manual / gated**; never print secrets.  
12. Phase-4 follow-on: `test:qa-live` only after that branch’s provider migration.

### 2.10 Mistral SDK and configuration removal scope (production)

**Must reach zero on `main` after implementation:**

- `@mistralai/mistralai` dependency and lockfile entries  
- Imports of `Mistral` SDK  
- `MISTRAL_API_KEY` reads  
- `mistral-small-latest` model ids in runtime  
- CI / `.env.example` Mistral vars  
- Privacy EU-Mistral processor claims  
- Runtime comments/docs that state Mistral is the live provider  

**May remain only as historical text** in migration plan/report, or in unmigrated feature branches until those branches are handled.

**Explicitly out of removal scope for production PR:** inventory-style mentions in unrelated products; phase-4 branch until scheduled.

### 2.11 Implementation sequence (after approval only)

1. Add `lib/llm.ts` (Groq fetch helper).  
2. Wire `lib/scoring.ts` enrich path; keep sync path LLM-free.  
3. Wire `app/api/mimir/chat/route.ts`.  
4. Remove SDK from `package.json`; refresh lockfile.  
5. Update env example, CI placeholder, privacy EN/FI, stack docs.  
6. Add focused mocked LLM tests; run `test:score` + typecheck/build.  
7. Write `GRYPS_GROQ_MIGRATION_REPORT.md` + final Mistral scan on `gryps`.  
8. **Stop** — no commit/push/deploy/Vercel env deletion without explicit approval.  
9. Follow-on ticket: phase-4 live QA Groq-only + review-package cleanup.

### 2.12 Risks and rollback

| Risk | Severity | Mitigation |
|------|----------|------------|
| Accidental change to deterministic scoring / evidence | **Critical** | Diff discipline; never edit score engine/datasets; numeric equality tests |
| Mimir invents scores or “validated” evidence | **High** | Keep system prompt; retrieval-first; refusal paths; review live samples |
| Optional prose invents % / SLA | **High** | Keep banned-claim prompt; soft fallback on short/failed output |
| Public privacy still claims EU Mistral after cutover | **High** | Mandatory privacy EN/FI update in same PR |
| `recommendation_ai: true` even when prose fell back | **Medium** | Preserve current semantics unless product asks to fix; document |
| SDK removal breaks unrelated import assumptions | **Low–Med** | Typecheck/build; grep for `@mistralai` |
| Phase-4 branch still on Mistral after main migrates | **Medium** | Explicit follow-on; do not silently sync |
| Dirty local tree conflates unrelated edits | **Medium** | Implement on clean focused diff |

**Rollback (post-deploy):**

1. Revert git commit and redeploy; restore `MISTRAL_API_KEY` only if code reverted.  
2. Or unset `GROQ_API_KEY` → Signatures still work (deterministic); opt-in prose skipped; Mimir uses refusal/offline paths.

Code after cutover will **not** dual-read Mistral.

### 2.13 Explicit exclusions (reconfirmed)

- No changes to deterministic scoring algorithms.  
- No changes to evidence records, binders, research datasets, or methodology conclusions.  
- No Phase 5 engagement document edits.  
- No `vercel.json` edits; no deploy; no commit/push in Phase 1–2.  
- No credential exposure.  
- No worktree synchronization in the production cutover unless separately approved.

---

## Highest-risk regression areas (concise)

1. **Deterministic Signature integrity** — any accidental coupling of Groq into numeric fields or sync scoring.  
2. **Mimir refusal / anti-invention boundaries** — model must not fabricate scores or evidence kinds.  
3. **Public privacy/residency disclosures** — EU-Mistral claim must not survive cutover.  
4. **Opt-in prose honesty** — commentary must remain non-SLA / non-telemetry.  
5. **Worktree drift** — phase-4 live QA still Mistral-first until a dedicated follow-on.

---

## Deliverables status

| Deliverable | Status |
|-------------|--------|
| Phase 1 audit | **Done** |
| `GRYPS_GROQ_MIGRATION_PLAN.md` | **Done** — updated after Phase 3 |
| Production implementation (`main`) | **Done** |
| `GRYPS_GROQ_MIGRATION_REPORT.md` | **Done** |
| `test:llm` / `test:score` / `tsc` | **PASS** (live Groq SKIPPED) |
| Phase-4 worktree migration | **Not in scope** — still Mistral for live QA |
| Commit / deploy / Vercel env cleanup | **Awaiting approval** |

---

## Phase 3 completion checklist (production)

- [x] `lib/llm.ts` Groq-only helper
- [x] Advisor enrich → Groq; soft-fail + prose guards
- [x] Mimir → Groq; refusal/offline preserved
- [x] Deterministic scoring untouched; regression tests green
- [x] SDK removed from app package.json/lockfile
- [x] Privacy EN/FI + env/docs/CI updated
- [x] Phase-4 left unmigrated (explicit)
- [ ] Live Groq smoke (needs `GROQ_API_KEY`)
- [ ] Commit / push
- [ ] Deploy
- [ ] Remove Vercel `MISTRAL_API_KEY`

---

## Approval gate (historical)

Phase 3 implemented on **`gryps` / `main` only** with `openai/gpt-oss-20b`, fetch helper (SDK removed), phase-4 as follow-on. Awaiting approval for commit, deploy, and Vercel env cleanup.
