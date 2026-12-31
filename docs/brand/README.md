# GRYPS brand mark — Reveal

**Status:** Implemented locally (Phase 2). Not deployed by this task. **Not trademark-cleared.**

## Selection

| Item                | Value                                                              |
| ------------------- | ------------------------------------------------------------------ |
| Concept             | **05 Reveal**                                                      |
| Source SVG          | [`resilience-core-05-reveal.svg`](./resilience-core-05-reveal.svg) |
| Production mark     | [`mark.svg`](./mark.svg) (generated; matches Micro Reveal)         |
| Exploration archive | `resilience-core-01` … `12` retained as design history             |
| Review board        | `/research/brand-mark-review` (local-only, noindex)                |

## Meaning

GRYPS makes **hidden connectivity structure visible** enough to support better decisions when remote operations depend on it.

- Not a connectivity provider, NOC dashboard, or generic AI product.
- Personality: intelligent, perceptive, precise, resilient, quietly confident.
- Philosophy: place first · evidence honest · same inputs → same Signature · uncertainty stays visible.

Geometry: a dense field with a precise cut; a second structure appears in the aperture — awareness, not a network hub diagram.

## Optical adjustments (production)

Exploration geometry was on a 128×128 board. Production uses a **32×32** artboard in `components/GrypsMark.tsx`.

Production uses one geometry everywhere: **Micro Reveal**. The aperture is ~18% larger and the inner bar is thickened so the cut remains legible at **16px**. Nav, footer, print, favicon, apple icon, OG, and avatar all draw that same path. Screen fills stay theme tokens; tiled icons use `#B3D1F8` / `#9FE2FD` on `#070B12`.

Core and Display paths remain in `GrypsMark.tsx` only as unused exploration leftovers. Fundamental concept unchanged — no added detail, no concept substitution.

## Asset map

| Asset                          | Path                                       |
| ------------------------------ | ------------------------------------------ |
| React mark / print / OG helper | `components/GrypsMark.tsx`                 |
| Icon generator                 | `scripts/generate-icons.mjs`               |
| Static favicon                 | `app/icon.png` (192×192)                   |
| Search / stable PNG            | `public/gryps-icon.png` (192×192)          |
| Apple touch                    | `app/apple-icon.png`                       |
| Vercel avatar                  | `public/gryps-avatar.png`                  |
| Public SVG tile                | `public/gryps-mark.svg`                    |
| Docs SVG                       | `docs/brand/mark.svg`                      |
| Open Graph                     | `app/opengraph-image.tsx` → `GrypsIconSvg` |

Wordmark, typography (Space Grotesk / JetBrains Mono), electric-blue palette (`#4FA8FF`), and **Mimir** are unchanged.

## Validation notes (Phase 2)

- Standalone recognition: cut-window + inner bar reads without the wordmark.
- Sizes 16 / 24 / 32 / 64: Micro optical path on every production surface.
- Monochrome / light / dark: field + inner flat fills via `--mark-*` tokens; print `#0B1220` / `#0B5FBF`.
- Favicon: crawlable Reveal PNG/ICO for Search. Browser tab may pulse the inner bar; Google Search shows the static tile.
- Flat vector only — no gradients, glow, or 3D.
- Trademark clearance: **not performed**.

## Known limitations

- At extreme sub-16px sizes the aperture can still soften; Micro is tuned for 16px.
- Avoid reading as a generic “lens / eye / search” mark — keep the field angular and the inner bar rectangular (not circular).
- Exploration review board copy may still say “do not replace Orbital G” historically; production code uses Reveal.
