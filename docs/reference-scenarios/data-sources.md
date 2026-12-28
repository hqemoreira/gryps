# Data sources — Phase 1

Accessed 2026-11-26 unless a row says otherwise. A dataset is listed as integrated only when this phase actually used a value from it.

## Integrated

### EU-DEM via OpenTopoData (`eudem25m`)

- Publisher: Copernicus / EEA. OpenTopoData hosts EU-DEM v1.1.
- URL: https://www.opentopodata.org/datasets/eudem/
- Coverage: Europe, including Finland. Open water often returns null.
- Resolution: about 25 m. Hybrid surface model from SRTM, ASTER, and Soviet topographic maps at high latitudes. Vertical datum EVRS2000. Not a bare-earth DTM.
- CRS: the land queries were WGS84 degrees. OpenTopoData returns elevation in metres. This phase did not transform heights to N2000.
- Access: unauthenticated HTTPS GET, rate-limited public instance. No API key. One request on 2026-11-26 sent 83 locations. The 82 WGS84 strings, at 6 decimal places, are stored beside the elevations in `lib/nordic-reference/elevation-samples.ts`.
- Licence: Copernicus data policy, Regulation (EU) No 1159/2013. Free, full and open access if the source is stated, the use is not presented as EU endorsement, and adaptation is stated. Produced with funding by the European Union. The stored samples are rounded to 0.1 m, so they are an adaptation of the raster values.
- Used for: site elevation and eight-bearing rays out to 10 km at Kittilä and Ivalo. Troll A returned null.
- Limitation: too coarse for pit walls, buildings, cranes, or trees. Stated vertical accuracy on the OpenTopoData page is about ± 7 m RMSE. Values on the scenario pages are shown to the nearest metre.

### Wikidata — Kittilä mine (Q6418450)

- URL: https://www.wikidata.org/wiki/Q6418450
- Coordinate: 67.91388889°N, 25.400000°E. Precision about 0.000278°. Globe: Earth. Treated as WGS84.
- Licence: CC0.
- Used for: the Lapland mining reference point only. Not a surveyed pit centroid and not operator data.

### Wikivoyage — Kittilä church

- URL: https://en.wikivoyage.org/wiki/Kittil%C3%A4
- Coordinate used: 67.666°N, 24.887°E (wooden church).
- Used for: a municipal-centre proxy. The great-circle distance is calculated on a sphere (R = 6371 km). It is not a road distance.
- Licence: CC BY-SA. Attribute Wikivoyage.

### Wikidata — Mongstad (Q1774322)

- URL: https://www.wikidata.org/wiki/Q1774322
- Coordinate: 60.81342778°N, 5.029225°E, WGS84.
- Used for: the supply-base endpoint of a spherical distance from Troll A. The datums differ; the page rounds to the nearest kilometre.

### Norwegian Offshore Directorate — Troll A factpage

- URL: https://factpages.sodir.no/en/facility/PageView/Fixed/All/278329
- Published position: 60°38′44.30″N, 3°43′35.38″E, geodetic datum ED50. UTM zone 31 is also on the page. This phase does not convert ED50 to WGS84.
- Water depth: 302 m. North Sea. Main supply base named on the field pages: Mongstad.
- Used for: the offshore reference position and water depth. Not a telecom inventory. Gas pipelines to Kollsnes are not treated as fibre routes.
- Access: public factpage, no credential used.
- Licence: not verified. This phase does not assign a licence to the factpage.

### OpenStreetMap — way 379937972

- URL: https://www.openstreetmap.org/way/379937972
- Tags used: name Ivalo sähköasema, operator Fingrid, voltage 220000;110000. Centroid 68.6554355°N, 27.5830545°E.
- Licence: ODbL. © OpenStreetMap contributors.
- Used for: the substation reference point. A community map, not a single-line diagram.

### Caverion release, 27 Nov 2025

- URL: https://www.caverion.com/newsroom/releases/2025/caverion-and-fingrid-signed-a-eur-15-million-agreement-for-the-renewal-of-the-ivalo-substation-in-finland/
- Used for: confirmation that a 220/110 kV Ivalo substation exists and serves Lapland. The coordinate is not taken from this release.

### GRYPS Model v0.4

- Code: `lib/deterministic-score.ts`. Unchanged in this phase.
- Used for: the Site Conditions layer at the published latitude only, with an empty provider list. The full score is not shown on the reference pages.

## Investigated and not integrated

### National Land Survey of Finland — Elevation model 2 m

- URL: https://www.maanmittauslaitos.fi/en/maps-and-spatial-data/datasets-and-interfaces/product-descriptions/elevation-model-2-m
- Bare-earth style grid, 2 m, ETRS89 / TM35FIN (EPSG:3067), heights N2000. CC BY 4.0.
- WCS access requires an API key from the NLS My Account service. No key is stored in this repo, and the service was not called.
- This is the dataset that should replace EU-DEM for a Finnish bare-earth profile. Until then the pages say the 2 m DTM is missing.

### Fingrid Open Data

- URL: https://data.fingrid.fi/en/instructions
- The API requires registration and an API key. It was not called. No substation telemetry is used.

### Kartverket elevation (Norway)

- Not queried. Troll A is open water; EU-DEM already returned null. A Norwegian land DTM would not describe the platform.

### Lantmäteriet elevation (Sweden)

- Not used. None of the three reference points is in Sweden, and unauthenticated access was not confirmed.

### Space weather (not scored)

Documented as future research input only. No weighting was added to Model v0.4.

- Finnish Meteorological Institute space weather: https://en.ilmatieteenlaitos.fi/space-weather
- Sodankylä Geophysical Observatory: https://www.sgo.fi/
- Swedish Institute of Space Physics: https://www.irf.se/
- Tromsø Geophysical Observatory: https://tgo.uit.no/

No measurement from these services was fetched in Phase 1.
