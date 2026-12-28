# Nordic reference scenarios — Phase 1

Phase 1 records three geographic references and the public data behind them. It does not define a GRYPS standard, a scoring-schema version, or a validated methodology. Those belong to later phases.

The pages live at `/research/reference`.

| Scenario               | Reference point              | Why this point                                                                                            |
| ---------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| Lapland mining         | Kittilä (Suurikuusikko) mine | A published mine coordinate in Finnish Lapland, already the region of the existing mining research notes. |
| North Sea offshore     | Troll A                      | A published fixed platform in the northern North Sea, with a public water depth.                          |
| Nordic grid substation | Ivalo sähköasema             | A mapped 220/110 kV substation in northern Finland. Not a vulnerability study.                            |

Model v0.4 is unchanged. The pages show the engine’s Site Conditions layer (latitude band only) and withhold a full 0–100 Signature, because provider paths are not public measurements.

Figures on the pages are produced by `lib/terrain-geometry.ts` and `lib/nordic-reference/` from stored samples. Check them with `npm run test:terrain`.

Last updated: 2026-11-26.
