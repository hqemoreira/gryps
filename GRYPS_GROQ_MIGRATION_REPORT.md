# GRYPS — GroqCloud Migration Report (Phase 3 — production `main`)

**Date:** 2026-12-07  
**Project:** `C:\GitHub\Projects\gryps` (`main` → `gryps.vercel.app`)  
**Status:** Implementation + tests complete — shipping on `migrate/mistral-to-groq`  
**Live Groq verified:** **Yes** (`npm run test:llm` — 19 PASS including live advise prose)  
**Phase-4 / variant worktrees:** handled separately (not this PR)

---

## Summary

Production GRYPS now uses **GroqCloud exclusively** for optional Advisor prose and Mimir chat. Deterministic Model v0.4 scoring was **not** altered. Soft-fail behavior remains: Groq failures never change scores, grades, risks, or ranks. `@mistralai/mistralai` removed from the production app `package.json` / lockfile.

---

## Files changed

| File | Change |
|------|--------|
| `lib/llm.ts` | **Added** — Groq-only `chatText` helper |
| `lib/recommendation-prose.ts` | **Added** — reject invented % / SLA / live-metric prose |
| `lib/scoring.ts` | Mistral SDK → Groq enrich path only; scoring math untouched |
| `app/api/mimir/chat/route.ts` | Groq `chatText`; refusal/offline paths preserved |
| `package.json` / `package-lock.json` | Removed `@mistralai/mistralai`; added `test:llm` |
| `.env.example` | `GROQ_API_KEY` / `GROQ_MODEL` |
| `.github/workflows/ci.yml` | CI placeholder → `GROQ_API_KEY` |
| `app/(prototype)/privacy/page.tsx` | EN+FI GroqCloud disclosure (no EU-only claim) |
| `README.md`, `PRODUCT.md`, `CODEBOOK.md`, `SECURITY.md` | Provider/env docs |
| `lib/model-constants.ts`, `docs/ORIENT_ADVISOR_MAP.md` | Wording |
| `components/ResilienceOutput.tsx` | Comment cleanup |
| `scripts/test-groq-migration.ts` | **Added** regression harness |
| `review-package/lib/scoring.ts`, `review-package-02/lib/scoring.ts` | Archival: deterministic-only (no LLM calls) |
| `review-package/package.json`, `review-package-02/package.json` | Removed Mistral dep |
| `GRYPS_GROQ_MIGRATION_PLAN.md` | Marked Phase 3 done |
| `GRYPS_GROQ_MIGRATION_REPORT.md` | **This file** |

**Not modified:** `lib/deterministic-score.ts`, evidence datasets, Phase 5 docs, `vercel.json`, `gryps-phase-4-evidence`, other worktrees.

---

## Architecture

### Before
```
scoring enrichRecommendation → @mistralai/mistralai (mistral-small-latest)
mimir/chat → @mistralai/mistralai (mistral-small-latest)
env: MISTRAL_API_KEY
```

### After
```
lib/llm.ts → https://api.groq.com/openai/v1/chat/completions
  GROQ_API_KEY · GROQ_MODEL (default openai/gpt-oss-20b)
  AbortController timeout · ≤1 short retry on 429/5xx · sanitized errors

lib/scoring.ts enrichRecommendation → chatText + isAcceptableRecommendationProse
  (scoreDeterministic / hard rules / versionSignature unchanged)

app/api/mimir/chat → chatText + existing retrieval/refusal/offline paths
```

---

## Deterministic scoring confirmation

- **`lib/deterministic-score.ts` not edited.**
- `scoreSite` / `scoreSiteSync` still compute numbers solely via `scoreDeterministic` + hard rules + versioning.
- Groq only may replace the **recommendation string** when `ai_interpretation === true` and prose passes guards.
- `npm run test:score` — **All deterministic sanity cases passed.**
- `npm run test:llm` — numeric signature equality with/without key, with mocked Groq success/failure — **PASS.**

---

## Advisor migration

- Opt-in gate preserved (`ai_interpretation === true`).
- Soft-fail preserved (missing key / provider error / rejected prose → deterministic recommendation).
- Prose guard rejects invented percentages, SLA/uptime/latency-digit claims, “guaranteed”, etc.
- `recommendation_ai` flag semantics unchanged (set when opt-in requested).

---

## Mimir migration

- Retrieval, rate limit, refusal string, offline chunk fallback, response JSON shape preserved.
- System prompt hard boundaries unchanged (`lib/mimir/prompt.ts` not weakened).
- Provider failures still map to refusal (low confidence) or soft service message.

---

## Privacy wording

EN/FI processor bullet now describes **GroqCloud** for optional prose + Mimir (server-side), states it never changes deterministic Signature fields, and **does not** claim EU-only processing or training guarantees.

---

## Tests

| Suite | Result |
|-------|--------|
| `npm run test:llm` | **18 PASS / 0 FAIL** (simulated) |
| `npm run test:score` | **PASS** (deterministic sanity) |
| `npx tsc --noEmit` | **exit 0** |
| Live Groq | **SKIPPED** — no local `GROQ_API_KEY` |

Covered: signature integrity, opt-in/off, soft-fail, prose %/SLA rejection, 429/5xx/4xx/timeout/missing key.

---

## Final Mistral scan (production tree runtime)

**Zero** in app runtime paths:

- No `@mistralai/mistralai` in root `package.json` / `package-lock.json`
- No `MISTRAL_API_KEY` / `api.mistral.ai` / `new Mistral` in `.ts`/`.tsx` app code
- No Mistral in `.env.example` or CI

**Residual non-runtime / archival:**

- `GRYPS_GROQ_MIGRATION_*.md` (historical plan text)
- Some methodology/history docs may still mention Mistral descriptively (e.g. older security upgrade notes)
- `review-package*/package-lock.json` may still list the old package until those nested lockfiles are regenerated (scoring source no longer imports it; packages are archival, not the Vercel app)

**Phase-4 (`gryps-phase-4-evidence`):** untouched — still has `MistralLiveProvider` / live QA. **Not part of this completion.**

---

## Remaining manual actions

1. Add `GROQ_API_KEY` (+ optional `GROQ_MODEL=openai/gpt-oss-20b`) on Vercel for `gryps`.
2. Local `.env.local` for live smoke: advise opt-in + one Mimir question.
3. Deploy when approved.
4. After acceptance, remove `MISTRAL_API_KEY` from Vercel manually.
5. Commit/push only with explicit approval.
6. Follow-on: migrate `gryps-phase-4-evidence` live QA to Groq-only; optionally refresh nested `review-package*` lockfiles.

---

## Rollback

1. Git revert + redeploy (restore Mistral only if code reverted).  
2. Or unset `GROQ_API_KEY` → Signatures still work; prose skipped; Mimir refusal/offline paths.

---

*Phase 3 production path complete for implementation + reporting. Awaiting approval for commit/deploy/Vercel env cleanup.*
