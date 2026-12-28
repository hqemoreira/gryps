# Advisor ship-ui critique (Floor / Reflex) — 2026-10-30

Scope: first Advisor job only (`/#advisor`). Not a full-site redesign.

**Focus lock:** GRYPS is the only active public build — keep polishing this path; do not start sibling products. Hiring path: [HIRING_WALKTHROUGH.md](./HIRING_WALKTHROUGH.md).

## P0 (Floor)

- Focus/loading: CTA now `aria-busy` while analysing.
- Errors: `role="alert"` + next-action copy (bounds / engine / unlock).

## P1 (Reflex — fixed)

- Tracked-caps eyebrow “RESILIENCE ADVISOR · CONSOLE” removed above Advisor heading.
- Support copy capped with `max-width: 65ch`.

## P2 (Finish — done this pass)

- Initial Assessment shows two-layer composition bars (hiring clarity for Model v0.4).
- Model version + short input hash on teaser.
- Empty-providers amber nudge before submit.
- Initial Assessment always shows Top risks (empty → “No material risk flags”, matching hero).
- Provider / priority chips expose `aria-pressed` for the 60s walkthrough.

## Mobile smoke (2026-12-28)

- Shared `CompositionBars` is used by the hero sample and Initial Assessment.
- Mobile screenshots for the hiring path are in `docs/smoke/` (`04`–`07`).
