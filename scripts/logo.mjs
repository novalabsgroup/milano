// Builds the logo variants from raw/brand/logo-source.png:
//   public/brand/logo-dark.png   black wordmark + gold leaves, transparent (for light backgrounds)
//   public/brand/logo-light.png  cream wordmark + gold leaves, transparent (for dark backgrounds)
//   public/brand/leaves.png      the gold leaves alone, for decoration
// The source has a stray vertical "PERFUME" label left of "HEID"; it is erased here.
import sharp from "sharp";

const SRC = "raw/brand/logo-source.png";
const SCALE = 2;
const ERASE = { x0: 140, x1: 172, y0: 60, y1: 230 }; // "PERFUME", in source pixels

const { data, info } = await sharp(SRC).removeAlpha().resize({ width: 637 * SCALE, kernel: "lanczos3" }).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const make = () => Buffer.alloc(W * H * 4);
const dark = make(), light = make(), leaves = make();

for (let i = 0, p = 0; i < W * H; i++, p += 3) {
  const x = i % W, y = (i / W) | 0;
  const r = data[p], g = data[p + 1], b = data[p + 2];
  const sx = x / SCALE, sy = y / SCALE;
  if (sx >= ERASE.x0 && sx <= ERASE.x1 && sy >= ERASE.y0 && sy <= ERASE.y1) continue;
  // Un-mix from the white paper: alpha is how far the darkest channel sits from white.
  const a = 1 - Math.min(r, g, b) / 255;
  if (a < 0.04) continue;
  const ur = Math.min(255, Math.max(0, (r - 255 * (1 - a)) / a));
  const ug = Math.min(255, Math.max(0, (g - 255 * (1 - a)) / a));
  const ub = Math.min(255, Math.max(0, (b - 255 * (1 - a)) / a));
  const sat = Math.max(ur, ug, ub) - Math.min(ur, ug, ub);
  const gold = sat > 40; // the leaves are warm, the wordmark is neutral
  const A = Math.round(Math.min(1, a * 1.06) * 255);
  const o = i * 4;
  dark[o] = ur; dark[o + 1] = ug; dark[o + 2] = ub; dark[o + 3] = A;
  if (gold) {
    light[o] = Math.min(255, ur * 1.08); light[o + 1] = Math.min(255, ug * 1.08); light[o + 2] = ub; light[o + 3] = A;
    leaves[o] = ur; leaves[o + 1] = ug; leaves[o + 2] = ub; leaves[o + 3] = A;
  } else {
    light[o] = 244; light[o + 1] = 239; light[o + 2] = 230; light[o + 3] = A;
  }
}

const raw = { raw: { width: W, height: H, channels: 4 } };
await sharp(dark, raw).trim().png({ compressionLevel: 9 }).toFile("public/brand/logo-dark.png");
await sharp(light, raw).trim().png({ compressionLevel: 9 }).toFile("public/brand/logo-light.png");
await sharp(leaves, raw).trim().png({ compressionLevel: 9 }).toFile("public/brand/leaves.png");
console.log("logo variants written", W, H);
