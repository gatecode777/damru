/**
 * Image optimizer (sharp). Usage:
 *   npx tsx scripts/optimize-images.ts [dir=public/assets/images] [--dry]
 *
 * Default: downscale originals wider than MAX_W (and recompress files over 600KB) IN PLACE (same
 * filename/extension, so no reference changes). Only overwrites when the result is smaller.
 * For AVIF/WebP responsive variants see scripts/optimize-images.mjs (npm run optimize:images).
 * Never run it on public/uploads (user content).
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false); // Windows: the cache keeps input files locked, breaking in-place writes
const MAX_W = 1920;
const HEAVY = 600 * 1024; // also recompress files above this even when not oversized
const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith("--")));
const dir = path.resolve(args.find(a => !a.startsWith("--")) ?? "public/assets/images");
const dry = flags.has("--dry");

async function* walk(d: string): AsyncGenerator<string> {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "optimized") yield* walk(p); }
    else if (/\.(jpe?g|png)$/i.test(e.name)) yield p;
  }
}

async function shrink(file: string) {
  const before = (await fs.stat(file)).size;
  const meta = await sharp(file).metadata();
  if (!meta.width || (meta.width <= MAX_W && before <= HEAVY)) return { before, after: before, changed: false };
  const img = sharp(file).rotate().resize({ width: MAX_W, withoutEnlargement: true });
  const buf = /\.png$/i.test(file)
    ? await img.png({ compressionLevel: 9, effort: 10 }).toBuffer()
    : await img.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  if (buf.length >= before) return { before, after: before, changed: false };
  if (!dry) await fs.writeFile(file, buf);
  return { before, after: buf.length, changed: true };
}

(async () => {
  let saved = 0, n = 0;
  for await (const f of walk(dir)) {
    const r = await shrink(f);
    if (r.changed) { n++; saved += r.before - r.after; console.log(`${path.relative(dir, f)}: ${(r.before / 1e6).toFixed(2)}MB -> ${(r.after / 1e6).toFixed(2)}MB`); }
  }
  console.log(`${dry ? "[dry] " : ""}${n} files shrunk, ${(saved / 1e6).toFixed(1)}MB saved`);
})();
