---
name: verify
description: >-
  Checks a GRYPS change by running the Advisor walkthrough, score tests, and
  break cases. Use before finishing any change to Advisor, Signature, scoring,
  or public GRYPS behavior. Skip for docs-only or comment-only edits.
---

# Verify GRYPS

Done means the hiring walkthrough still works. Read `PRODUCT.md`, `DESIGN.md`, `SECURITY.md`, and `docs/HIRING_WALKTHROUGH.md`.

## Loop

1. From the repo root, run `npm run test:score`.
2. If scoring, terrain, hero demo, or methodology files changed, run `npm run test:terrain`.
3. Start the app (`npm run dev` if it is not already up). Open `/#advisor`.
4. Generate a Signature with a Nordic profile. No email is required for the teaser. Confirm score, grade, top risk, and ranked options.
5. Repeat the same inputs. Score and grade must match.
6. If optional AI prose is on, confirm it does not change the numbers.
7. Try to break it: empty or invalid coordinates, generate twice, narrow screen, and missing optional Groq key if prose is involved.
8. Confirm non-commercial copy on hero/footer. No SaaS or pricing language.

If the app cannot start or the browser is unavailable, say what stayed unchecked.

## Report

```text
Verify:
- Ran: …
- Proved: …
- Broke / failed: …
- Unchecked: … (or none)
```
