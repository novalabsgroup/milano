import sharp from "sharp";
import fs from "fs";
import path from "path";
const dir = process.argv[2], out = process.argv[3];
const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f));
const W = 400;
const tiles = await Promise.all(files.map(async f => ({ f, buf: await sharp(path.join(dir, f)).resize(W, W, { fit: "contain", background: "#fff" }).png().toBuffer(), meta: await sharp(path.join(dir, f)).metadata() })));
const cols = 4, rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: cols * W, height: rows * W, channels: 3, background: "#ddd" } })
  .composite(tiles.map((t, i) => ({ input: t.buf, left: (i % cols) * W, top: Math.floor(i / cols) * W })))
  .jpeg().toFile(out);
tiles.forEach((t, i) => console.log(i, t.f, t.meta.width + "x" + t.meta.height));
