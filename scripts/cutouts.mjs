// Trims the cut-out pizza layers (raw/cut, transparent PNGs) and writes them to public/pizza as WebP.
// The full pizza and its base are trimmed with the same box so they stay perfectly aligned.
import sharp from "sharp";
import fs from "fs";

const out = "public/pizza";
fs.mkdirSync(out, { recursive: true });

const sizes = { full: 1100, base: 1100, board: 1300 };
const box = await sharp("raw/cut/full.png").trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
const { trimOffsetLeft: l, trimOffsetTop: t, width: w, height: h } = box.info;

for (const f of fs.readdirSync("raw/cut").filter((f) => f.endsWith(".png"))) {
  const name = f.replace(".png", "");
  let img = sharp(`raw/cut/${f}`);
  img = name === "full" || name === "base" ? img.extract({ left: -l, top: -t, width: w, height: h }) : img.trim({ threshold: 10 });
  const info = await img
    .resize({ width: sizes[name] ?? 420, height: sizes[name] ?? 420, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toFile(`${out}/${name}.webp`);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
const m = await sharp("raw/pizza/marble.png").resize({ width: 1920 }).webp({ quality: 74 }).toFile(`${out}/marble.webp`);
console.log("marble", m.width, Math.round(m.size / 1024), "KB");
