# Hiring walkthrough (60 seconds)

Use this as the only public proof path. Aligns with `hqemoreira/HIRING_PROOF.md` and `FOCUS.md`.

## Evaluator path

1. Open https://gryps.vercel.app/#advisor
2. Enter lat/lng (or keep a sensible Nordic default) + operational profile (providers, autonomy, criticality).
3. Generate Signature (~1 minute). No email required for the initial teaser.
4. Read score, grade, top risk, ranked connectivity options.
5. Optional: open Methodology — Model v0.4 is deterministic; optional AI prose never changes the score.

## What to say

> Built GRYPS: open the Advisor, enter a remote site, get a Resilience Signature — my live skill demo for Nordic / Arctic connectivity resilience (non-commercial research prototype).

## Reliability checklist (agents)

- Same inputs → same score/grade (Model v0.4). Orient map: [ORIENT_ADVISOR_MAP.md](./ORIENT_ADVISOR_MAP.md).
- Worst-case QA fixtures (empty / dense / 55°N / 85°N) are locked by `npm run test:score`. They are not homepage samples.
- Non-commercial copy on hero/footer; no SaaS/pricing language.
- Prefer Advisor polish over new pages or new products.
- Ship-ui critique log: [ADVISOR_CRITIQUE.md](./ADVISOR_CRITIQUE.md).
