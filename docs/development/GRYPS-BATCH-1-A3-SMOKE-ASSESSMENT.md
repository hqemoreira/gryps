# Batch 1 — A3 smoke assessment (deferred)

**Backlog A3:** Minimal Playwright smoke for `/research/workflow` and one signature deep-link.  
**Decision (Batch 1):** **Deferred** — do not add Playwright or other browser-automation dependencies without a separate explicit approval.

## Existing coverage (reuse)

| Check | What it covers |
| --- | --- |
| `npm run test:workflow-integrity` | Deterministic Site→Report stage integrity (7/7) without a browser |
| `npm run test:workflow` | Research workflow integration |
| `npm run test:research-qa` | Aggregate research QA including workflow + binder + boundaries |
| `docs/smoke/` | Historical manual screenshot notes — **not** an automated runner |

## Gap

A3’s acceptance (“page load without console crash”) requires a real browser harness. No Playwright / Cypress / Puppeteer dependency exists in `package.json` today.

## Minimal proposal (not implemented)

If later approved:

1. Add `playwright` as a **devDependency** only.  
2. Two smoke specs: `/research/workflow` and `/signatures/[slug]` (or a research redirect slug).  
3. No live AI, no Neon writes, no scoring changes.  
4. Optional CI job, not required for `test:research-qa`.

Until then, treat deterministic workflow integrity as the non-browser smoke substitute.
