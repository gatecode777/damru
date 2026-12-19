/**
 * Generates responsive AVIF + WebP variants next to each source image, plus a manifest
 * (lib/imageManifest.json) that <ResponsiveImage> reads to build srcSets from files that exist.
 *   npm run optimize:images [-- dir]       default dir: public/assets/images
 * Per source: <name>-{400,800,1200,<original>}w.{avif,webp} (never upscaled). Existing outputs
 * are kept, and sources that are themselves variants (-<n>w) are ignored.
 * To shrink oversized originals in place first, use scripts/optimize-images.ts.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false); // Windows: the cache keeps input files locked
const WIDTHS = [400, 800, 1200];
const root = path.resolve(process.argv[2] ?? "public/assets/images");
const publicDir = path.resolve("public");
const manifestPath = path.resolve("lib/imageManifest.json");

async function* walk(d) {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(jpe?g|png)$/i.test(e.name) && !/-\d+w\.[^.]+$/.test(e.name)) yield p;
  }
}
const exists = p => fs.access(p).then(() => true, () => false);

const manifest = {};
let made = 0;
for await (const file of walk(root)) {
  const { width, height } = await sharp(file).metadata();
  if (!width || !height) continue;
  const widths = [...new Set([...WIDTHS.filter(w => w < width), width])];
  const base = file.replace(/\.[^.]+$/, "");
  for (const w of widths) {
    for (const [ext, encode] of [["avif", i => i.avif({ quality: 68 })], ["webp", i => i.webp({ quality: 78 })]]) {
      const out = `${base}-${w}w.${ext}`;
      if (await exists(out)) continue;
      await encode(sharp(file).rotate().resize({ width: w, withoutEnlargement: true })).toFile(out);
      made++;
    }
  }
  manifest["/" + path.relative(publicDir, file).split(path.sep).join("/")] = { w: width, h: height, widths };
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await fs.writeFile(manifestPath, JSON.stringify(sorted) + "\n");
console.log(`${made} files generated, ${Object.keys(sorted).length} images in manifest`);
