import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const brandDir = path.join(repoRoot, "assets", "brand");
const outputDir = path.join(brandDir, "raster");
const sizes = [128, 256, 512];

const variants = [
  {
    name: "light",
    source: "symbol.svg",
    jpegBackground: "#f7f8fb",
  },
  {
    name: "inverse",
    source: "symbol-inverse.svg",
    jpegBackground: "#080b12",
  },
];

function parseHex(hex) {
  const value = hex.replace("#", "");
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

let generated = 0;

for (const variant of variants) {
  const svg = await readFile(path.join(brandDir, variant.source));
  const background = parseHex(variant.jpegBackground);

  for (const size of sizes) {
    const sizeDir = path.join(outputDir, String(size));
    await mkdir(sizeDir, { recursive: true });

    const base = sharp(svg, { density: 1024, failOn: "error" }).resize(
      size,
      size,
      {
        fit: "contain",
        position: "centre",
        kernel: "lanczos3",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    );

    const filename = `symbol-${variant.name}-${size}`;

    await Promise.all([
      base
        .clone()
        .png({ compressionLevel: 9, palette: true, quality: 100 })
        .toFile(path.join(sizeDir, `${filename}.png`)),
      base
        .clone()
        .flatten({ background })
        .jpeg({
          quality: 90,
          mozjpeg: true,
          chromaSubsampling: "4:4:4",
        })
        .toFile(path.join(sizeDir, `${filename}.jpg`)),
      base
        .clone()
        .webp({ quality: 90, alphaQuality: 100, effort: 6 })
        .toFile(path.join(sizeDir, `${filename}.webp`)),
      base
        .clone()
        .avif({ quality: 70, effort: 6, chromaSubsampling: "4:4:4" })
        .toFile(path.join(sizeDir, `${filename}.avif`)),
    ]);

    generated += 4;
    process.stdout.write(`Generated ${filename}.{png,jpg,webp,avif}\n`);
  }
}

if (generated !== 24) {
  throw new Error(`Expected 24 raster assets, generated ${generated}.`);
}

process.stdout.write(`Successfully generated ${generated} raster assets in ${outputDir}\n`);

const familyVariants = ["dio-odi", "apps", "mcp", "planner"];
const familySizes = [512, 1024];
const familyDir = path.join(brandDir, "family");
let familyGenerated = 0;

for (const variant of familyVariants) {
  const svg = await readFile(path.join(familyDir, `${variant}.svg`));
  for (const size of familySizes) {
    const output = path.join(familyDir, `${variant}-${size}.png`);
    await sharp(svg, { density: 1024, failOn: "error" })
      .resize(size, size, {
        fit: "contain",
        position: "centre",
        kernel: "lanczos3",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png({ compressionLevel: 9, palette: true, quality: 100 })
      .toFile(output);

    const metadata = await sharp(output).metadata();
    if (metadata.format !== "png" || metadata.width !== size || metadata.height !== size || !metadata.hasAlpha) {
      throw new Error(`Invalid family asset: ${output}; expected transparent PNG ${size}x${size}.`);
    }
    familyGenerated += 1;
    process.stdout.write(`Generated ${output} (${size}x${size})\\n`);
  }
}

if (familyGenerated !== 8) {
  throw new Error(`Expected 8 family PNG exports, generated ${familyGenerated}.`);
}

const socialAssets = [
  { source: "assets/social/dio-odi-symbol-og.svg", output: "assets/social/dio-odi-symbol-og.png", width: 1200, height: 630 },
  { source: "assets/social/dio-odi-symbol-avatar.svg", output: "assets/social/dio-odi-symbol-avatar.png", width: 512, height: 512 },
];

for (const asset of socialAssets) {
  const source = await readFile(path.join(repoRoot, asset.source));
  const output = path.join(repoRoot, asset.output);
  await sharp(source, { density: 96, failOn: "error" })
    .resize(asset.width, asset.height, { fit: "fill", kernel: "lanczos3" })
    .png({ compressionLevel: 9, palette: true, quality: 100 })
    .toFile(output);
  const metadata = await sharp(output).metadata();
  if (metadata.format !== "png" || metadata.width !== asset.width || metadata.height !== asset.height) {
    throw new Error(`Invalid generated social asset: ${asset.output}; received ${metadata.format} ${metadata.width}x${metadata.height}, expected png ${asset.width}x${asset.height}`);
  }
  process.stdout.write(`Generated ${asset.output} (${asset.width}x${asset.height})\\n`);
}

