# Third-party notices for this package

This package is not a licence and does not grant permission to redistribute GRYPS. Original GRYPS code in the development repository is under the proprietary `LICENSE` there. That file is not a permission to send this folder to anyone.

## EU-DEM v1.1 (Kittilä series only)

`lib/nordic-reference/elevation-samples.ts` in this folder contains the Kittilä site cell and 40 rays. Values are metres to 0.1 m from an OpenTopoData `eudem25m` response on 2026-11-26. Rounding to 0.1 m is an adaptation of the raster values.

- Source: EU-DEM v1.1, Copernicus / EEA, via OpenTopoData.
- Dataset page: https://www.opentopodata.org/datasets/eudem/
- The project record cites Regulation (EU) No 1159/2013: free open access if the source is stated, the use is not presented as endorsement by the European Union, and adaptation is stated.
- Produced with funding by the European Union.
- This is a hybrid surface model, about 25 m, vertical datum EVRS2000. It is not a bare-earth terrain model and not a live feed.
- The Kittilä query position is the published Wikidata coordinate (Q6418450), recorded as CC0, formatted to six decimal places. This package does not claim CC0 for the elevation values.

## Not included

Ivalo samples are tied to an OpenStreetMap centroid (ODbL). The offshore query and water depth come from a factpage whose licence is not verified. The church coordinate is Wikivoyage (CC BY-SA). Those values stay in the development checkout and are not copied here. Share-alike duties for ODbL and CC BY-SA, inside a proprietary tree, are not treated as cleared.

## Dependencies

`vendor/braces` is MIT, copyright Jon Schlinkert. Its notice is in `vendor/braces/LICENSE`. Other packages are installed from `package-lock.json` when a reviewer runs `npm ci`. Each keeps its own licence. `node_modules` is not part of the package contents to be forwarded.
