import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const familyDir = path.join(root, "assets", "brand", "family");
const names = ["dio-odi", "apps", "mcp", "planner"];
const sizes = [512, 1024];

for (const name of names) {
  const svg = await readFile(path.join(familyDir, `${name}.svg`));
  for (const size of sizes) {
    const dir = path.join(familyDir, "raster", String(size));
    await mkdir(dir, { recursive: true });
    const output = path.join(dir, `${name}-${size}.png`);
    await sharp(svg, { density: 1024, failOn: "error" })
      .resize(size, size, {
        fit: "contain",
        position: "centre",
        kernel: "lanczos3",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png({ compressionLevel: 9, palette: false })
      .toFile(output);
    const meta = await sharp(output).metadata();
    if (meta.format !== "png" || meta.width !== size || meta.height !== size || !meta.hasAlpha) {
      throw new Error(`Invalid export: ${output}`);
    }
    process.stdout.write(`Generated ${output} (${meta.width}x${meta.height}, alpha)\n`);
  }
}
