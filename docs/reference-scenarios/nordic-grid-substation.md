# Nordic grid substation — Ivalo

Reference page: `/research/reference/nordic-grid-substation`

## Location

OpenStreetMap way 379937972, name Ivalo sähköasema, operator tag Fingrid, voltages 220 kV and 110 kV. The reference coordinate is the way centroid, 68.6554355°N, 27.5830545°E, WGS84.

A 27 Nov 2025 Caverion release, quoting Fingrid, describes renewal of the Ivalo 220/110 kV substation that serves Lapland. The coordinate is not taken from that release. Fingrid Open Data was not called, because the API requires a key.

The page does not assess protection systems and does not describe a critical-infrastructure vulnerability. The site sits in the Ivalo settlement. Road distance to the national grid core was not measured.

## Terrain

EU-DEM via OpenTopoData, accessed 2026-11-26. Site sample 120.6 m. Samples within 2 km stay near that elevation. The highest stored rise above the site is on the order of 160 m, near 10 km to the northwest. Under the 5° geometric mask (5 m assumed antenna, k = 1) the stored samples stay below the ray. Yard structures are not in the 25 m surface model. The 2 m NLS DTM was not integrated.

## Operations and architecture

Continuity of electricity operations depends on utility communications that are not public in this record. The primary path is unknown. An independent satellite backup is mentioned only as an illustrative pattern and is not scored.

NIS2 and CER are regulatory context for electricity operators. This scenario is not a compliance assessment.

## Score

Model v0.4 Site Conditions are 12/20 (≤70°N, sector energy). No full Signature is published.

## Reproduce

`npm run test:terrain`. © OpenStreetMap contributors, ODbL.

Last updated: 2026-11-26.
