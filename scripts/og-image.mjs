/** Render the editable OG artwork: node scripts/og-image.mjs */
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const source = await readFile(new URL("../design/og-image.svg", import.meta.url));
await sharp(source, { density: 144 })
  .resize(1200, 630)
  .png()
  .toFile(new URL("../public/og-image.png", import.meta.url).pathname);
console.log("og-image: public/og-image.png (1200 × 630)");
