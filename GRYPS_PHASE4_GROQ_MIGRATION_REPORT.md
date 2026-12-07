# GRYPS Phase-4 — GroqCloud live-QA migration report

**Worktree:** `C:\GitHub\Projects\gryps-phase-4-evidence`  
**Date:** 2026-03-04  
**Scope:** Phase-4 live QA path + alignment of optional prose / Mimir with production `lib/llm.ts` patterns  
**Explicitly out of scope:** commit, push, deploy, Vercel/hosting env changes, sync/merge into main `gryps`

---

## Verdict

Phase-4 live QA now uses **GroqCloud only** (`GROQ_API_KEY`, default model `openai/gpt-oss-20b`). Mistral SDK/adapters and OpenAI-compatible live fallback were removed from the live resolve path. Deterministic Model v0.4 scoring still owns all numbers; LLM calls never invent scores/grades.

Production main `gryps` already migrated **Advisor prose + Mimir** (not the Phase-4 live-QA stack). This worktree now covers the **live-QA gap** and also aligns scoring/Mimir so `(retired-provider-sdk)` can be removed here.

---

## What changed

### Added
| Path | Role |
|------|------|
| `lib/llm.ts` | Shared Groq fetch helper (aligned with main gryps) |
| `lib/recommendation-prose.ts` | Anti-invention prose guard (aligned with main) |
| `lib/qa/live/providers/groq.ts` | Live QA Groq adapter (JSON object mode + usage) |
| `scripts/test-live-qa-groq-mock.ts` | Mocked provider / cost / parse checks |
| `scripts/_verify-groq-local.mjs` | Local `GROQ_API_KEY` presence check (no secret logging) |
| `GRYPS_PHASE4_GROQ_MIGRATION_REPORT.md` | This report |

### Replaced / updated
| Path | Change |
|------|--------|
| `lib/qa/live/providers/index.ts` | Resolve **Groq only** — no Mistral / OpenAI-compat fallback |
| `lib/qa/live/providers/types.ts` | `LiveProviderId = "groq" \| "unavailable"` |
| `lib/qa/live/cost-controls.ts` | Groq cost estimate helper |
| `lib/qa/live/load-env-local.ts` | `groqKeyPresent()` |
| `lib/qa/live/live-agents.ts` | Default model `openai/gpt-oss-20b` |
| `lib/qa/live/live-orchestrator.ts` | Groq resolve + `GROQ_API_KEY` blocked reason |
| `lib/scoring.ts` | Optional prose via `lib/llm` + prose guard |
| `app/api/mimir/chat/route.ts` | Groq via `lib/llm`; refusal paths preserved |
| `lib/model-constants.ts` | Comment: Groq optional prose / Mimir |
| `scripts/verify-live-qa.ts` | Groq env/docs/assertions |
| `scripts/run-live-qa-once.ts` | Groq key + model |
| `scripts/_verify-env-loader.ts` | `groqPresent` JSON |
| `docs/methodology/phase-6-live-ai-agents.md` | Groq-only provider docs |
| `.env.example` | `GROQ_API_KEY` / `GROQ_MODEL` |
| `CODEBOOK.md` | Env table rows for Groq |
| `package.json` | Removed `(retired-provider-sdk)`; added `test:qa-live-mock` / `test:llm` |

### Deleted
| Path | Reason |
|------|--------|
| `lib/qa/live/providers/mistral.ts` | Replaced by Groq |
| `lib/qa/live/providers/openai-compatible.ts` | Removed as live fallback |
| `scripts/_verify-mistral-local.mjs` | Replaced by `_verify-groq-local.mjs` |

---

## Integrity controls preserved

- **Deterministic scoring** (`scoreDeterministic` / `scoreSiteSync`) unchanged for numeric fields.
- Optional Advisor prose only when `ai_interpretation === true`; soft-fail on missing key / provider error; `isAcceptableRecommendationProse` rejects invented % / SLA language.
- Mimir keeps low-retrieval refusal string and offline chunk fallback when Groq is unset.
- Live QA: missing key / flags ⇒ **BLOCKED**, never PASS; three independent reviewer calls; adversarial cannot rewrite peers; validators remain authoritative in the orchestrator.

---

## Production main coverage (separate paths)

| Path | Main `gryps` | This Phase-4 worktree (before → after) |
|------|--------------|----------------------------------------|
| `lib/llm.ts` | Present | Added (aligned) |
| Advisor prose (`lib/scoring.ts`) | Groq | Mistral → Groq |
| Mimir chat | Groq | Mistral → Groq |
| Live QA providers | Still Mistral-oriented / unmigrated on main’s Phase-4 branch story | **Migrated here** (Groq-only) |
| `(retired-provider-sdk)` | Removed on main | Removed in this worktree |

**Do not merge this worktree into main without an explicit separate review.** Main already has prose/Mimir; Phase-4 uniquely owns the live-QA adapter stack.

---

## Tests run

| Command | Result | Notes |
|---------|--------|-------|
| `npm run test:qa-live-mock` | **PASS** (14/14) | Mocked Groq provider + JSON parse + cost |
| `npm run test:qa-live` | **PASS** | Infra gated; live skipped (no key/flags) |
| `npm run test:score` | **PASS** | Deterministic sanity cases |

Live Groq network smoke (`GRYPS_QA_LIVE=1` + real `GROQ_API_KEY`) was **not** run — no local paid key in this session.

---

## Remaining Mistral references (non-blocking)

Operational docs (README / SECURITY / CODEBOOK / privacy / PRODUCT) updated to Groq.
Runtime `.ts`/`.tsx` / `package.json` / lockfile: **no** `(retired-provider-sdk)`, `LEGACY_PROVIDER_KEY_RETIRED`, or `mistral-small-latest`.

Still mention Mistral in **historical** methodology / archify artifacts only, e.g.:

- `docs/methodology/phase-6-s12-*.md`, `phase-6-platform-completion-audit.md`, …
- `docs/SECURITY_UPGRADE_2026-11-19.md` (zod/mistral transitive note)
- `.archify/**` candidate diagrams

`tsc --noEmit`: **PASS**

---

## Blockers / follow-ups

1. **No hosting env change in this task** — operator must add `GROQ_API_KEY` (and optional `GROQ_MODEL`) to local `.env.local` before paid live runs. Vercel left untouched per instructions.
2. **No commit/push/deploy** — changes remain local to the Phase-4 worktree.
3. **Live smoke** — run `npm run test:qa-live` with `GRYPS_QA_LIVE=1` + `GRYPS_QA_LIVE_APPROVE=1` + real key when ready to spend.
4. **Main sync** — only if/when explicitly requested; reconcile live-QA files carefully against main’s already-migrated prose/Mimir.

---

## Operator env (local only)

```
GROQ_API_KEY=...
GROQ_MODEL=openai/gpt-oss-20b   # optional
GRYPS_QA_LIVE=1                 # for paid live
GRYPS_QA_LIVE_APPROVE=1         # for batch
```
