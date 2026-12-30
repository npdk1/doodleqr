// fetch-bank-logos.mjs — downloads round logos for all VietQR banks into public_html/assets/bank/<bin>.png (64px)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "public_html", "assets", "bank");
fs.mkdirSync(OUT, { recursive: true });

const res = await fetch("https://api.vietqr.io/v2/banks", { signal: AbortSignal.timeout(30000) });
if (!res.ok) throw new Error("vietqr banks http=" + res.status);
const list = (await res.json())?.data || [];
const byBin = new Map();
for (const b of list) {
  if (!b?.bin || byBin.has(String(b.bin))) continue;
  byBin.set(String(b.bin), {
    bin: String(b.bin),
    code: b.code,
    shortName: b.shortName || b.short_name || b.code,
    urls: [b.roundLogo, b.roundLogoSvg, b.logo, b.logoSvg].filter((u) => typeof u === "string" && u.startsWith("https://")),
  });
}
let ok = 0, fail = 0;
for (const b of byBin.values()) {
  const dst = path.join(OUT, `${b.bin}.png`);
  let done = false, lastErr = "";
  for (const url of b.urls) {
    if (/\.svg(\?|$)/i.test(url)) continue; // raster PNG sources only
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) { lastErr = "http " + r.status; continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf).resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9 }).toFile(dst);
      done = true;
      break;
    } catch (e) { lastErr = e.message; }
  }
  if (done) ok++; else { fail++; console.log("skip", b.bin, b.code, b.shortName, lastErr); }
}
console.log(`logos: ${ok} ok, ${fail} fail, total ${byBin.size} -> public_html/assets/bank/`);
