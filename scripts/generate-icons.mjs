import { readdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const sourceDir = "scripts/icon-sources";
const iconDir = "de.reiner.powerbi-controller.sdPlugin/imgs";
const files = await readdir(sourceDir);

for (const file of files.filter((name) => name.endsWith(".svg"))) {
  const base = file.replace(/\.svg$/, "");
  const size = base === "plugin" ? 256 : 144;
  const svgPath = join(sourceDir, file);

  await sharp(svgPath).resize(size, size).png().toFile(join(iconDir, `${base}.png`));
  await sharp(svgPath).resize(size * 2, size * 2).png().toFile(join(iconDir, `${base}@2x.png`));
}
