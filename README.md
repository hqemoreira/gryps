# GRYPS

Personal reskilling project · Non-commercial · Not a product for sale · No accounts / no billing.

Non-commercial R&D / research prototype — OT connectivity resilience for Nordic–Arctic operations.

Assessment-first **Resilience Signature** scoring for satellite dependency and redundancy gaps. Scores and documents; does **not** live-monitor links, sell airtime, or operate a NOC.

**Live:** [https://gryps.vercel.app](https://gryps.vercel.app)  
**Posture:** Research · Prototype · Experimental — open via the live URL (not a SaaS storefront).  
**Focus:** Hiring lead + hygiene first; Triangora deep-build next — walkthrough in [`docs/HIRING_WALKTHROUGH.md`](./docs/HIRING_WALKTHROUGH.md). Owner lock: `hqemoreira/FOCUS.md`.

## Golden demo

Homepage sample Signature (mining · 67.0°N · Starlink + Iridium · remote-operated · high criticality):

Recomputed via `scoreDeterministic` in `lib/hero-demo.ts` (engine **Model v0.4** / `lib/deterministic-score.ts`).

## Surfaces

| Path                                                             | Purpose                                             |
| ---------------------------------------------------------------- | --------------------------------------------------- |
| `/`                                                              | Ops-console landing + Generate Resilience Signature |
| `/case-study`                                                    | Portfolio case study                                |
| `/research-prototype`                                            | Research & Prototype posture                        |
| `/methodology`                                                   | Research methodology (EN/FI)                        |
| `/data-sources` · `/assumptions` · `/limitations` · `/changelog` | Research quality docs                               |
| `/research`                                                      | Research Library                                    |
| `/research/reference`                                            | Nordic reference scenarios (Phase 1 evidence)       |
| `/scenarios`                                                     | Mission scenarios                                   |
| `/workspace`                                                     | Local Research Workspace (Assessments)              |
| `/providers`                                                     | Provider catalog                                    |
| `/map`                                                           | Explore Connectivity Intelligence                   |
| `/knowledge`                                                     | Evidence notes                                      |
| `/about`                                                         | About                                               |
| `/fi`                                                            | Finnish summary (sitewide EN/FI toggle unchanged)   |
| `/terms` · `/privacy`                                            | Non-commercial R&D notices                          |

## Stack

Technologies this repo actually uses:

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **CSS custom properties** + Tailwind CSS v4 (PostCSS layer)
- Deterministic Signature engine **v0.4** (`lib/deterministic-score.ts`)
- **MapLibre GL** (+ Leaflet on legacy signatures map) · key-free Esri raster basemap
- **Neon** Postgres (EU) · **GroqCloud** (optional recommendation prose + Mimir) · **Resend** (unlock email)
- **Vercel** Analytics · deploy on Vercel

## Local development

```bash
npm install
cp .env.example .env.local   # fill placeholders — never commit secrets
npm run dev
```

Useful scripts:

| Script               | Purpose                           |
| -------------------- | --------------------------------- |
| `npm run lint`       | ESLint                            |
| `npm run typecheck`  | TypeScript                        |
| `npm run build`      | Production build                  |
| `npm run test:score` | Deterministic engine sanity cases |

## Environment variables

Set via Vercel CLI / dashboard — never commit secrets. See [`.env.example`](./.env.example).

| Variable              | Purpose                                                |
| --------------------- | ------------------------------------------------------ |
| `NEON_DATABASE_URL`   | Postgres (signatures / submissions / contact / unlock) |
| `GROQ_API_KEY`        | Optional Advisor recommendation prose + Mimir          |
| `GROQ_MODEL`          | Optional; default `openai/gpt-oss-20b`                 |
| `RESEND_API_KEY`      | Unlock / contact email                                 |
| `RESEND_FROM`         | Verified Resend from-address (optional)                |
| `NEXT_PUBLIC_APP_URL` | Canonical origin for magic links (optional)            |

## Docs

Architecture and house rules: [`CODEBOOK.md`](./CODEBOOK.md). Agent conventions: `AGENTS.md` / `CLAUDE.md`. Security: [`SECURITY.md`](./SECURITY.md).

## License

Proprietary — see [`LICENSE`](./LICENSE). All rights reserved.

## Contact

Henrique Moreira · Espoo, Finland

Use the contact form on the live site: [Terms](https://gryps.vercel.app/terms) · Portfolio: [henriquemoreira.eu](https://henriquemoreira.eu) · GitHub: [hqemoreira](https://github.com/hqemoreira)
