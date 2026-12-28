# North Sea offshore — Troll A

Reference page: `/research/reference/north-sea-offshore`

## Location

Norwegian Offshore Directorate facility Troll A, NPDID 278329.

Published position: 60°38′44.30″N, 3°43′35.38″E, datum ED50. Not converted to WGS84. Water depth 302 m. The field is in the North Sea. Mongstad is the named main supply base.

This is a public geographic reference for an offshore industrial site. It is not a model of the platform’s network and not a measured link budget.

## Environment

OpenTopoData EU-DEM returned null for the published degree values on 2026-11-26. The null is kept. No land elevation was substituted. Kartverket’s land model was not queried, because the coordinate is open water.

The great-circle distance to the Wikidata Mongstad coordinate mixes ED50 and WGS84 degrees and is reported to the nearest kilometre. It is a supply-base distance, not a radio-path length.

A geostationary elevation on the site meridian is a spherical calculation from the published latitude. It is not a service measurement.

## Score

Model v0.4 Site Conditions are 16/20 (≤65°N band). That band is not a ranking against the Lapland scenarios. No full Signature is published. No availability, latency, or failover figure is stated.

Gas export to Kollsnes, described by the Directorate, is a hydrocarbon transport fact. It is not treated as a telecom fibre.

## Reproduce

Position and depth: the factpage URL in `docs/reference-scenarios/data-sources.md`. Geometry: `lib/terrain-geometry.ts`. There is no terrain-ray table.

Last updated: 2026-11-26.
