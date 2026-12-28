# Credibility-pack smoke (2026-10-16)

Local E2E path against `next dev` after the credibility pack.

| Shot                                 | Path                                                          |
| ------------------------------------ | ------------------------------------------------------------- |
| `01-homepage-hero.png`               | Homepage hero + interactive latitude strip                    |
| `02-advisor-result.png`              | Advisor run · 67°N mining · Starlink + Iridium · score 83 · B |
| `03-research-inari-bittimittari.png` | Research Library Inari · Traficom Bittimittari MEASURED panel |

Footer routes (Use / Method / Project / Legal): all HTTP 200.
Three ways: Explore · Assess · Research cards present on homepage.

## Mobile hiring-path smoke (2026-12-28)

Viewport 390×844 against local `next dev`. No horizontal overflow on the checked screens. Hiring path still produces 83 · B.

| Shot                           | Path                                                    |
| ------------------------------ | ------------------------------------------------------- |
| `04-mobile-hero.png`           | Homepage hero, menu closed                              |
| `05-mobile-menu-open.png`      | Explore · Assess · Research menu                        |
| `06-mobile-advisor-form.png`   | Advisor form · 67°N mining · Starlink + Iridium         |
| `07-mobile-advisor-result.png` | Same run · Initial Assessment 83 · B · composition bars |

## Worst-case Advisor fixtures

Local polish QA only. Not the 60-second hiring path. Locked integers live in `lib/advisor-fixtures.ts` and `npm run test:score`.

| Fixture     | Query                                                                                                                             | Expected |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Empty path  | `/?lat=68.2&lng=27.4&sector=forestry&autonomy=autonomous&criticality=safety-critical&providers=none#advisor`                      | 15 · F   |
| Dense       | `/?lat=68&lng=27&sector=mining&autonomy=remote-operated&criticality=high&providers=oneweb,starlink,iridium,inmarsat,vsat#advisor` | 80 · B   |
| South bound | `/?lat=55&lng=-30&sector=research&autonomy=manual&criticality=standard&providers=starlink,iridium#advisor`                        | 96 · A   |
| Polar bound | `/?lat=85&lng=40&sector=arctic&autonomy=remote-operated&criticality=safety-critical&providers=inmarsat#advisor`                   | 41 · D   |
