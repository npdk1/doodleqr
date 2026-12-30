// make-ui-assets.mjs — generates favicon-64.png + apple-touch-icon.png from public_html/assets/logo.svg
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "public_html", "assets");
const logo = path.join(OUT, "logo.svg");
if (!fs.existsSync(logo)) throw new Error("thiếu public_html/assets/logo.svg");
await sharp(logo).resize(64, 64).png({ compressionLevel: 9 }).toFile(path.join(OUT, "favicon-64.png"));
await sharp(logo).resize(180, 180).flatten({ background: "#18181b" }).png({ compressionLevel: 9 }).toFile(path.join(OUT, "apple-touch-icon.png"));
console.log("favicon-64.png + apple-touch-icon.png from logo.svg");
