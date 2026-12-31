# Third-party notices for this package

This package is not a licence and does not grant permission to redistribute GRYPS. Original GRYPS code in the development repository is under the proprietary `LICENSE` there. That file is not a permission to send this folder to anyone.

Identifier: **GRYPS-MODEL-v0.4-ENGINE-REVIEW-02**.

## Not included: EU-DEM samples

This folder does not contain `lib/nordic-reference/elevation-samples.ts` or any copied EU-DEM cell values. There is no adapted raster extract to attribute.

The development checkout still holds the historical 83-location archive (82 WGS84 strings and one ED50 string). Proposed baseline GRYPS-MODEL-v0.4-ENGINE-REVIEW-01 held a Kittilä-only subset. Both remain outside this package.

`lib/evidence-model.ts` still contains catalog sentences that name EU-DEM v1.1, OpenTopoData, and European Union funding. Those sentences are part of the copied evidence catalog. They are not sample values, and they are not a statement that this folder includes the dataset. The score does not read an elevation archive.

Ivalo samples, the offshore query, and the church coordinate are not included. Their redistribution was not established. This package does not treat ODbL or CC BY-SA as cleared.

## Dependencies

`vendor/braces` is MIT, copyright Jon Schlinkert. Its notice is in `vendor/braces/LICENSE`. That MIT notice does not apply to GRYPS.

Other packages are installed from `package-lock.json` when a reviewer runs `npm ci`. Each keeps its own licence. `node_modules` is not part of the package contents to be forwarded.
