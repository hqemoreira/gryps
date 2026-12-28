# Lapland mining — Kittilä (Suurikuusikko)

Reference page: `/research/reference/lapland-mining`

## Location

Published Wikidata coordinate for the Kittilä mine, 67.91388889°N, 25.400000°E, WGS84, precision about 0.000278°. The point represents a remote mining environment in Finnish Lapland. It is not the operator’s private network and not a surveyed antenna.

Great-circle distance to the Kittilä wooden church (67.666°N, 24.887°E, Wikivoyage) is calculated in `lib/terrain-geometry.ts` on a 6371 km sphere.

## Terrain

EU-DEM via OpenTopoData, accessed 2026-11-26. Site sample 216.8 m, shown to the nearest metre. Forty rays: eight bearings, 0.5–10 km. The highest stored sample above the site is on the northeast ray.

The 5°, 10°, and 25° masks use a 5 m assumed antenna and k = 1. Stored samples stay below the 5° ray. That result is not satellite visibility. The National Land Survey 2 m bare-earth model was not available without an API key.

## Score

Model v0.4 Site Conditions at this latitude are 12/20 (≤70°N band). Passing the EU-DEM elevation into the engine does not change a mining score: the elevation demerit applies only to forestry below 300 m. No full Signature is published.

## Architecture

Primary and backup paths are unknown. An illustrative research pattern — broadband LEO plus independent polar narrowband — is described as a pattern, not as this mine’s design, and is not scored.

## Reproduce

`npm run test:terrain`. Samples: `lib/nordic-reference/elevation-samples.ts`.

Last updated: 2026-11-26.
