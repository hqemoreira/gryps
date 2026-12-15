/**
 * Build app/favicon.ico from Reveal mark PNGs (16 / 32 / 48).
 */
import sharp from "sharp";
import { writeFileSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const svg = readFileSync(join(root, "public/gryps-mark.svg"));
const sizes = [16, 32, 48];
const images = [];
for (const size of sizes) {
  const png = await sharp(svg).resize(size, size).png().toBuffer();
  images.push({ size, png });
}

const headerSize = 6;
const dirEntrySize = 16;
const header = Buffer.alloc(headerSize);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);

let offset = headerSize + dirEntrySize * images.length;
const dirs = [];
const payloads = [];
for (const img of images) {
  const dir = Buffer.alloc(dirEntrySize);
  dir.writeUInt8(img.size >= 256 ? 0 : img.size, 0);
  dir.writeUInt8(img.size >= 256 ? 0 : img.size, 1);
  dir.writeUInt8(0, 2);
  dir.writeUInt8(0, 3);
  dir.writeUInt16LE(1, 4);
  dir.writeUInt16LE(32, 6);
  dir.writeUInt32LE(img.png.length, 8);
  dir.writeUInt32LE(offset, 12);
  dirs.push(dir);
  payloads.push(img.png);
  offset += img.png.length;
}

const ico = Buffer.concat([header, ...dirs, ...payloads]);
writeFileSync(join(root, "app/favicon.ico"), ico);
console.log("wrote app/favicon.ico", ico.length);
