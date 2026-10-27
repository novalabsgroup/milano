// Converts raw images to WebP for the site.
//   node scripts/optimize.mjs <inDir> <outDir> <maxWidth> [quality]
// Example: node scripts/optimize.mjs raw/gen public/img 1600
import sharp from "sharp";
import fs from "fs";
import path from "path";

const [inDir, outDir, maxW = "1600", q = "80"] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(inDir).filter((f) => /\.(png|jpe?g)$/i.test(f))) {
  const name = f.replace(/\.(png|jpe?g)$/i, "").replace(/^Restaurant-Milano-Heidhof-/, "").toLowerCase();
  const out = path.join(outDir, `${name}.webp`);
  const info = await sharp(path.join(inDir, f))
    .resize({ width: Number(maxW), withoutEnlargement: true })
    .webp({ quality: Number(q), effort: 6 })
    .toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
