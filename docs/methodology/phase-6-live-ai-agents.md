# Phase 6 — Live AI agent integration (P6-S7)

**Document version:** `gryps-qa-live-agents-v1`  
**Updated:** 2026-03-04 — GroqCloud-only live inference (no Mistral fallback)

## Provider architecture

| Adapter     | Module                             | Credential     |
| ----------- | ---------------------------------- | -------------- |
| GroqCloud   | `lib/qa/live/providers/groq.ts`    | `GROQ_API_KEY` |

Uses OpenAI-compatible `fetch` against `https://api.groq.com/openai/v1` (same pattern as `lib/llm.ts`). No paid SDK.

Default model: `openai/gpt-oss-20b` (override with `GROQ_MODEL`).

Expected cost (informational): verify current GroqCloud list pricing for `openai/gpt-oss-20b` before batch runs. Soft ceiling default \$0.50/task; batch requires `GRYPS_QA_LIVE_APPROVE=1`.

Missing `GROQ_API_KEY` ⇒ **BLOCKED** (never silent PASS). There is no Mistral or OpenAI-compatible fallback on the live QA path.

## Three live reviewers (separate calls)

| Agent | Role id        | Focus                                                                        |
| ----- | -------------- | ---------------------------------------------------------------------------- |
| A     | `requirements` | Task vs implementation, AC, scope, test sincerity                            |
| B     | `domain_model` | Model v0.4, UNKNOWN, evidence provenance, no invented domain facts           |
| C     | `adversarial`  | Security + adversarial challenge (receives peer summaries; cannot overwrite) |

Orchestrator remains deterministic (`decideQaStatus`). Deterministic scoring never uses the LLM for numbers.

## Commands

```bash
# CI-safe infrastructure (BLOCKED without credentials; no paid calls)
npm run test:qa-live

# Mocked Groq provider + cost estimate (no network)
npm run test:qa-live-mock

# Genuine live batch (costs money — explicit approval)
# Set GROQ_API_KEY via environment / .env.local — never commit secrets.
set GRYPS_QA_LIVE=1
set GRYPS_QA_LIVE_APPROVE=1
npm run test:qa-live
```

## Env (local)

```
GROQ_API_KEY=...
# optional
GROQ_MODEL=openai/gpt-oss-20b
GRYPS_QA_LIVE=1
GRYPS_QA_LIVE_APPROVE=1
```

## Status rule

Missing credentials or provider failure ⇒ **BLOCKED**, never PASS.

## Expansion

Remaining roles (test_engineer, evidence_provenance, regression_integration, full domain split, model orchestrator) are deferred until the first three prove useful. The orchestrator must stay deterministic.
