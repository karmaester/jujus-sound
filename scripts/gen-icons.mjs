// Build-time icon rasterizer: turns app/icon.svg into the PNGs that PWA
// manifests and iOS need. Run with `pnpm gen:icons`. sharp is a devDependency.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(resolve(root, "app/icon.svg"));

const BG = "#0b0a10";

async function fullBleed(size, outPath) {
  const png = await sharp(svg, { density: 384 })
    .resize(size, size, { fit: "contain", background: BG })
    .png()
    .toBuffer();
  await write(outPath, png);
}

// Maskable: art scaled into the ~80% safe zone on a solid field so platform
// masks (circle, squircle) never clip the waveform.
async function maskable(size, outPath) {
  const inner = Math.round(size * 0.72);
  const art = await sharp(svg, { density: 384 }).resize(inner, inner).png().toBuffer();
  const png = await sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: art, gravity: "center" }])
    .png()
    .toBuffer();
  await write(outPath, png);
}

async function write(rel, buf) {
  const out = resolve(root, rel);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, buf);
  console.log(`wrote ${rel} (${buf.length} bytes)`);
}

await fullBleed(192, "public/icon-192.png");
await fullBleed(512, "public/icon-512.png");
await maskable(512, "public/icon-maskable-512.png");
await fullBleed(180, "app/apple-icon.png");
console.log("icons generated");
