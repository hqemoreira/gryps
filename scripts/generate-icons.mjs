/**
 * Rasterize the Reveal mark to favicon / apple-touch / Vercel avatar PNGs.
 * Geometry matches components/GrypsMark.tsx (flat Reveal, micro for small tiles).
 */
import sharp from "sharp";
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const ARTBOARD = 32;
const FIELD = "M3.2 5.2 L28.8 3.2 L30.2 26.8 L4.6 28.8 Z";
const WINDOW = "M9.2 8.6 L22.8 7 L24 20.8 L10.4 22.4 Z";
const INNER = "M12.6 10.8 L19.8 9.8 L20.8 18.6 L13.6 19.6 Z";
const COMPOUND = `${FIELD} ${WINDOW}`;

const P = {
  field: "#B3D1F8",
  inner: "#9FE2FD",
};
const BG = "#070B12";

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARTBOARD} ${ARTBOARD}" width="512" height="512">
  <rect width="${ARTBOARD}" height="${ARTBOARD}" rx="5.8" fill="${BG}"/>
  <path d="${COMPOUND}" fill="${P.field}" fill-rule="evenodd"/>
  <path d="${INNER}" fill="${P.inner}"/>
</svg>`;

writeFileSync(join(root, "public/gryps-mark.svg"), svg);
writeFileSync(join(root, "docs/brand/mark.svg"), svg.replace(` width="512" height="512"`, ""));

async function writePng(rel, size) {
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  writeFileSync(join(root, rel), buf);
  console.log("wrote", rel, buf.length);
}

await writePng("app/icon.png", 192);
await writePng("public/gryps-icon.png", 192);
await writePng("app/apple-icon.png", 180);
await writePng("public/gryps-avatar.png", 512);
console.log("done");
