# Phase 1 closure — reference evidence

Status: closed as a documentation record on 2026-11-26.

Phase 1 records three geographic references and the public data behind them. It does not define a recognised standard, a validated satellite-visibility method, or an operational connectivity survey. Model v0.4 was not changed. The full 0–100 Resilience Signature is withheld on the reference pages because provider paths are not public measurements.

The pages are `/research/reference`, `/research/reference/lapland-mining`, `/research/reference/north-sea-offshore`, and `/research/reference/nordic-grid-substation`. Figures come from `lib/terrain-geometry.ts` and `lib/nordic-reference/`. `npm run test:terrain` checks the geometry and the Site Conditions layer.

## The three reference scenarios

| Scenario               | Reference point              | Sector passed to the engine | Site Conditions  | Coordinate reference |
| ---------------------- | ---------------------------- | --------------------------- | ---------------- | -------------------- |
| Lapland mining         | Kittilä (Suurikuusikko) mine | `mining`                    | 12/20 · moderate | WGS84                |
| North Sea offshore     | Troll A                      | `maritime`                  | 16/20 · mild     | ED50, as published   |
| Nordic grid substation | Ivalo sähköasema             | `energy`                    | 12/20 · moderate | WGS84                |

`siteConditionsFor` calls `scoreDeterministic` with an empty provider list, autonomy `manual`, and criticality `standard`. Only the conditions layer is published. Empty providers still produce a Mitigation Quality value inside the engine; that value is not shown as a site result.

The homepage example is separate. `lib/hero-demo.ts` scores a mining profile at 67.0°N, 26.0°E, Starlink + Iridium, remote-operated, criticality high. The engine result is 83 · B. Phase 1 does not replace that example.

## Locations and sources

### Lapland mining

- Site: 67.91388889°N, 25.400000°E. Wikidata Q6418450. Treated as WGS84. Precision about 0.000278°. Page label: 67.913889°N, 25.400000°E.
- Church proxy: 67.666°N, 24.887°E. Wikivoyage, CC BY-SA. Great-circle distance on a sphere of radius 6,371 km is 34,995.7 m, displayed as 35.0 km. Not a surveyed distance and not a road distance.
- EU-DEM site sample: 216.8 m, stored 2026-11-26, shown as 217 m.
- Archived OpenTopoData query for the site cell: 67.913889, 25.400000.

### North Sea offshore

- Published position: 60°38′44.30″N, 3°43′35.38″E. Decimal degrees used in code: 60.64563888888889, 3.7264944444444446. Datum ED50. Not converted to WGS84.
- Water depth: 302 m, from the Norwegian Offshore Directorate factpage. Not an antenna height.
- Supply-base endpoint: Mongstad, Wikidata Q1774322, 60.81342778°N, 5.029225°E, WGS84. Spherical distance 73,240 m, displayed as 73 km because the datums differ.
- EU-DEM query used the ED50 degrees on a WGS84 API. The response was null and was not replaced.
- Advisor prefill adds `crs=ED50`. The form states that the coordinates are the published ED50 values and have not been converted to WGS84.

### Nordic grid substation

- Stored centroid: 68.6554355°N, 27.5830545°E. OpenStreetMap way 379937972. Tags used: name Ivalo sähköasema, operator Fingrid, voltage 220000;110000. Licence ODbL.
- Page label: 68.655436°N, 27.583055°E.
- `Number#toFixed(6)` of the stored centroid, and the archived query string, are 68.655435, 27.583054. The page label is therefore one display step away from both the stored centroid’s six-decimal form and the elevation query. The location constants were not changed to force them together.
- Caverion release of 27 Nov 2025 is used only as confirmation that a 220/110 kV Ivalo substation exists. The coordinate is not taken from that release.
- The repository does not contain the OSM node list. An independent recomputation of the centroid from nodes is not possible from this tree alone.

## Terrain and elevation

Two EU-DEM uses exist. Neither is a bare-earth DTM. Neither is a live feed. Neither enters the 0–100 Resilience Signature.

1. Stored November 2026 snapshot. OpenTopoData dataset `eudem25m`, EU-DEM v1.1, hybrid surface model (SRTM, ASTER, and Soviet topographic maps at high latitudes), about 25 m, vertical datum EVRS2000. One request on 2026-11-26 sent 83 locations. 82 are WGS84 strings at six decimal places, stored with elevations rounded to 0.1 m in `lib/nordic-reference/elevation-samples.ts`. One is the Troll A ED50 query, elevation null. Land sites have a site cell plus 40 rays: bearings 0, 45, 90, 135, 180, 225, 270, 315 degrees and distances 500, 1,000, 2,000, 5,000, and 10,000 m. Stated vertical accuracy on the OpenTopoData page is about ±7 m RMSE. Pages show the nearest metre. Heights were not transformed to N2000. The rounded samples are an adaptation under Copernicus Regulation (EU) No 1159/2013. Produced with funding by the European Union. The use is not an EU endorsement.
2. Separate five-point variance path in `lib/real-data.ts`. A centre plus north, south, east, and west offsets of about 0.045° (~5 km, longitude scaled by cos(latitude)). Population standard deviation of the valid samples. `scoreTerrainPenalty` maps that variance to a 0–100 display (`100 − variance × 2`, clamped). `scoreDeterministic` does not call it.

National Land Survey of Finland Elevation model 2 m (bare-earth style, ETRS89 / TM35FIN, N2000, CC BY 4.0) was not called. The WCS needs an API key that is not in this repo. Kartverket, Lantmäteriet, and the Fingrid Open Data API were not called.

## Calculations and assumptions

Implemented in `lib/terrain-geometry.ts` and `lib/nordic-reference/terrain-profile.ts`.

- Sphere radius 6,371,000 m. Not ETRS-TM35FIN and not a road or radio path.
- Haversine distance and destination on that sphere. Bearing is degrees clockwise from north.
- GEO elevation: spherical Earth, no refraction, orbit radius 42,164,000 m, satellite longitude equal to the site longitude (`deltaLngDeg = 0`). Returns null at or below the horizon. Displayed to 0.1°. Kittilä 13.6°. Troll A 21.3°, using the ED50 latitude. This is a best-longitude geometric angle, not a service and not a look angle to a named satellite.
- Geometric clearance: antenna height 5 m (assumed, not surveyed), straight ray, Earth bulge `d² / (2R)` with k = 1 (no refraction). Positive clearance means the sample is below the ray. Masks tested: 5°, 10°, and 25°. `samplesAboveRay` counts samples with negative clearance. The published 5° line is 0 of 40 samples above the ray at both land sites. That count is not satellite visibility. A 25 m surface model cannot see pit walls, cranes, buildings, or trees.
- Highest sample above the site is the maximum stored ray elevation minus the site sample.

Site Conditions use the latitude bands in `latitudePoints` (see `scoring-model-v0.4.md`). Forestry is the only sector where elevation changes that layer, and only by −4 when elevation is below 300 m. Mining, maritime, and energy reference calls do not pass `elevation_m`, so the stored EU-DEM heights do not change 12/20 or 16/20.

## What is measured, calculated, assumed, and unknown

| Class                      | In these scenarios                                                                                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public-source facts        | Wikidata and Wikivoyage coordinates, OSM tags and stored centroid, Troll A published position and 302 m water depth, EU-DEM cell values as returned and then rounded |
| Direct measurements        | None. No RF survey, antenna survey, operator network, or road survey                                                                                                 |
| Derived calculations       | Haversine distances, GEO elevation on the meridian, ray relief, geometric mask counts                                                                                |
| Model-generated outputs    | Site Conditions 12/20, 16/20, and 12/20 from Model v0.4                                                                                                              |
| Assumptions                | 5 m antenna, k = 1, sphere radius, ED50 degrees sent to a WGS84 elevation API, Wikidata point treated as WGS84                                                       |
| Illustrative architectures | Alternative connectivity patterns on each page, labelled “Illustrative architecture — not measured”. They are not the site’s design and they are not scored          |
| Unknown or unavailable     | Operator paths, availability, latency, failover, NLS 2 m DTM, Fingrid telemetry, Troll A elevation, Norwegian Offshore Directorate factpage licence                  |

## Excluded from the 0–100 Resilience Signature

- The stored EU-DEM snapshot and the five-point variance sample.
- `scoreTerrainPenalty` and Bittimittari municipality scores. The methodology page describes them as separate displays. `scoreDeterministic` does not read them. No function in this repository writes `real_data_score`. Signature pages display the database column when it is present. See `discrepancy-register.md`, D-09.
- Geometric masks, GEO elevation angles, and great-circle distances.
- Illustrative architectures and mission-priority text.
- Space-weather services that were identified and not fetched.
- Water depth, OSM voltage tags, and church or supply-base distances.

## Limitations

These are reference assessments. They are not operational connectivity surveys and not validated satellite-visibility assessments. Model v0.4 is not scientifically validated and is not a recognised standard. The 5° mask is insensitive: clearance at the tightest stored samples is still tens of metres, which the pages do not present as visibility. NIS2 and CER may describe the regulatory setting of electricity operators; these pages are not a compliance assessment and not a claim about a critical-infrastructure vulnerability. No provider availability, latency, packet loss, failover time, or service commitment is stated.

## Technical checks

The closure depends on the existing scripts, not on a new harness:

- `npm run test:terrain` — geometry, archived query strings, conditions 12/20, 12/20, and 16/20, offshore profile null, mining score unchanged by the Kittilä elevation, homepage score 83.
- `npm run test:score` — `assertSanityCases()` in `lib/deterministic-score.ts`.
- `npm run typecheck`.
- `npm run build` on Next.js 16.4.6.

Results of the run after these documents were added are in the Phase 2 initiation report. This file does not change those checks.

## Source-access and licence limits

- Norwegian Offshore Directorate factpage licence: not verified. The pages do not assign one.
- NLS 2 m and Fingrid Open Data were not called because they require API keys.
- OSM node geometry for way 379937972 is not archived here, so the centroid cannot be recomputed from this repository alone.
- EU-DEM licence in use: Copernicus Regulation (EU) No 1159/2013, with source stated, no implied EU endorsement, and adaptation stated because samples are rounded to 0.1 m.
- Wikidata coordinates used here are CC0. Wikivoyage church coordinate is CC BY-SA. OpenStreetMap is ODbL.

Last updated: 2026-11-26.
