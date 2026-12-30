// qrbank.mjs — standalone Doodle QR (VietQR) generator.
//  - buildVietQrPayload: builds the NAPAS 247 (VietQR) payload, verified byte-for-byte against img.vietqr.io
//  - makeBankDoodleQr: calls the doodle worker in ./doodle -> SVG + PNG (sharp)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import sharp from "sharp";
import { resolvePalette } from "./palette.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKER_DIR = path.join(__dirname, "doodle");
const WORKER_JS = path.join(WORKER_DIR, "worker-CHCQFrpR.js");
const RUNNER = path.join(WORKER_DIR, "runner.mjs");

// ------------------------------------------------------------------ banks (api.vietqr.io/v2/banks, cache 24h)
const BANK_CACHE_MS = 24 * 3600 * 1000;
const BANK_CACHE_FILE = path.join(WORKER_DIR, "banks-cache.json");

/** Map a VietQR id (`img.vietqr.io/image/<id>-<stk>`) -> {bin, code, shortName, name}. */
export async function loadBanks({ force = false } = {}) {
  try {
    if (!force) {
      const st = fs.statSync(BANK_CACHE_FILE);
      if (Date.now() - st.mtimeMs < BANK_CACHE_MS) return JSON.parse(fs.readFileSync(BANK_CACHE_FILE, "utf8"));
    }
  } catch {
    /* cache miss */
  }
  const res = await fetch("https://api.vietqr.io/v2/banks", { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`vietqr banks http=${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data?.data) ? data.data : [];
  const map = {};
  for (const b of list) {
    // img.vietqr.io id = b.code (BIDV, VCB, ICB, MB, ...) — e.g. BIDV-0000000000
    const names = new Set([b.code, b.shortName, b.short_name].filter(Boolean).map((s) => String(s).toUpperCase()));
    for (const n of names) {
      map[n] = { bin: String(b.bin), code: b.code, shortName: b.shortName || b.short_name || b.code, name: b.name };
    }
  }
  try {
    fs.mkdirSync(WORKER_DIR, { recursive: true });
    fs.writeFileSync(BANK_CACHE_FILE, JSON.stringify(map, null, 1));
  } catch {
    /* read-only fs (Vercel serverless) — ignore; it will be fetched again next time */
  }
  return map;
}

export async function resolveBank(input) {
  const q = String(input || "").trim();
  if (!q) return null;
  if (/^\d{6}$/.test(q)) return { bin: q, code: q, shortName: q, name: q }; // 6-digit BIN entered directly
  return (await loadBanks())[q.toUpperCase()] || null;
}

// ------------------------------------------------------------------ VietQR TLV (NAPAS 247)
function crc16(str) {
  let crc = 0xffff;
  for (const ch of Buffer.from(str, "utf8")) {
    crc ^= ch << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
const tlv = (tag, val) => `${tag}${String(val.length).padStart(2, "0")}${val}`;

/**
 * Build a VietQR payload — verified byte-for-byte against img.vietqr.io:
 *  - 01 = 11 static (no amount) | 12 dynamic (with amount)
 *  - amount -> tag 54 | info -> tag 62 (08 <info>) | CRC16 in the last 4 chars
 */
export function buildVietQrPayload({ bin, account, amount = "", info = "" }) {
  const acct = String(account || "").replace(/\s+/g, "");
  if (!bin || !acct) throw new Error("thiếu bank hoặc số tài khoản");
  const amountNum = Math.round(Number(String(amount).replace(/[.,\s]/g, "")) || 0);
  const infoTxt = String(info || "").trim();
  const hasInfo = infoTxt !== "" && infoTxt !== "0";

  const acctInfo = tlv("00", String(bin)) + tlv("01", acct);
  const merchant = tlv("00", "A000000727") + tlv("01", acctInfo) + tlv("02", "QRIBFTTA");
  let p = "000201";
  p += tlv("01", amountNum > 0 ? "12" : "11");
  p += tlv("38", merchant);
  p += tlv("53", "704");
  if (amountNum > 0) p += tlv("54", String(amountNum));
  p += tlv("58", "VN");
  if (hasInfo) p += tlv("62", tlv("08", infoTxt.slice(0, 99)));
  p += "6304";
  return p + crc16(p);
}

// ------------------------------------------------------------------ doodle worker (worker_thread)
let doodleWorker = null;
let workerReady = null;
let doodleSeq = 0;
const doodlePending = new Map(); // seq -> { resolve, reject, timer }

function startWorker() {
  if (doodleWorker) return Promise.resolve(doodleWorker);
  if (workerReady) return workerReady;
  workerReady = new Promise((resolve, reject) => {
    const w = new Worker(RUNNER, { workerData: { workerUrl: pathToFileURL(WORKER_JS).href } });
    w.on("error", (e) => reject(e));
    w.on("message", (m) => {
      if (m?.__ready) { resolve(w); return; }
      if (m?.__err) { reject(new Error("doodle runner: " + m.__err)); return; }
      const p = m?.__seq !== undefined ? doodlePending.get(m.__seq) : null;
      if (!p) return;
      clearTimeout(p.timer);
      doodlePending.delete(m.__seq);
      p.resolve(m);
    });
    const t = setTimeout(() => reject(new Error("doodle worker start timeout")), 30000);
    w.once("message", (m) => { if (m?.__ready) clearTimeout(t); });
    doodleWorker = w;
  });
  return workerReady;
}

function requestDoodle(job) {
  return new Promise(async (resolve, reject) => {
    let w;
    try { w = await startWorker(); } catch (e) { return reject(e); }
    const seq = ++doodleSeq;
    const timer = setTimeout(() => { doodlePending.delete(seq); reject(new Error("doodle worker timeout 60s")); }, 60000);
    doodlePending.set(seq, { resolve, reject, timer });
    w.postMessage({ ...job, __seq: seq });
  });
}

// worker.js keeps only one pending job (the `$` variable) -> serialize jobs: one layout at a time.
let doodleChain = Promise.resolve();
function enqueueDoodle(fn) {
  const run = doodleChain.then(fn, fn);
  doodleChain = run.catch(() => undefined);
  return run;
}

// ------------------------------------------------------------------ SVG / PNG
const pathEl = (p, pal, idx = 0) => {
  const inks = Array.isArray(pal.inks) && pal.inks.length ? pal.inks : [pal.ink];
  const ink = idx < 8 ? inks[0] : inks.length > 1 ? inks[idx % inks.length] : inks[0];
  if (p.width !== undefined) {
    const textInk = inks.length > 1 ? inks[1] : inks[0];
    return `<path d="${p.d}" fill="none" stroke="${textInk}" stroke-width="${p.width.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const at = p.at === undefined ? "" : ` transform="${p.at}"`;
  return `<path d="${p.d}" fill="${p.paper === true ? pal.paper : ink}"${p.hole === true ? ' fill-rule="evenodd"' : ""}${at}/>`;
};
export function artToSvg(art, px = 1600, pal = { ink: "#18171c", paper: "#ffffff" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${art.size + 8} ${art.size + 8}" width="${px}" height="${px}"><rect x="-4" y="-4" width="100%" height="100%" fill="${pal.paper}"/>${art.paths.map((p, i) => pathEl(p, pal, i)).join("")}</svg>`;
}

const ART_CACHE_MAX = 64, RESULT_CACHE_MAX = 16;
const artCache = new Map(), artInflight = new Map(), resultCache = new Map();
function lruGet(map, key) {
  const v = map.get(key);
  if (v === undefined) return undefined;
  map.delete(key);
  map.set(key, v);
  return v;
}
function lruSet(map, key, v, max) {
  map.set(key, v);
  while (map.size > max) map.delete(map.keys().next().value);
  return v;
}
function doodleArt(key, job) {
  const hit = lruGet(artCache, key);
  if (hit) return Promise.resolve(hit);
  let p = artInflight.get(key);
  if (!p) {
    p = enqueueDoodle(() => requestDoodle(job))
      .then((out) => {
        if (!out?.art) throw new Error("nội dung quá dài — không nhét vừa doodle QR");
        return lruSet(artCache, key, out.art, ART_CACHE_MAX);
      })
      .finally(() => artInflight.delete(key));
    artInflight.set(key, p);
  }
  return p;
}

/** Create a Doodle QR from any content (link / text). Returns { svg, png (Buffer), payload, size, palette }.
 *  palette: "mono" | "auto" | a palette id (see palette.mjs). */
export async function makeDoodleQr({ content, text = "QR BANK", seed = 0, px = 1600, palette = "mono", density = 80, dotDensity = 60 }) {
  const c = String(content ?? "");
  if (!c.trim()) throw new Error("thiếu nội dung QR");
  const densityN = Number.isFinite(Number(density)) ? Math.min(100, Math.max(0, Number(density))) : 80;
  const dotN = Number.isFinite(Number(dotDensity)) ? Math.min(100, Math.max(0, Number(dotDensity))) : 60;
  const pxN = Math.min(4000, Math.max(200, Number(px) || 1600));
  const textN = String(text || "").slice(0, 120);
  const seedN = Number(seed) || 0;
  const pal = resolvePalette({ palette, content: c, text, seed });
  const layoutKey = [c, textN, seedN, densityN, dotN].join("\u0000");
  const resultKey = [layoutKey, pxN, pal.id].join("\u0000");
  const cached = lruGet(resultCache, resultKey);
  if (cached) return cached;
  const art = await doodleArt(layoutKey, { content: c, text: textN, seed: seedN, density: densityN, dotDensity: dotN });
  const svg = artToSvg(art, pxN, pal);
  const png = await sharp(Buffer.from(svg)).resize(pxN, pxN).png().toBuffer();
  return lruSet(resultCache, resultKey, { svg: Buffer.from(svg), png, payload: c, size: art.size, palette: pal.id }, RESULT_CACHE_MAX);
}

/** Create a bank Doodle QR. Returns { svg, png (Buffer), payload, bank, size, palette }. */
export async function makeBankDoodleQr({
  bank,
  account,
  accountName = "",
  amount = "",
  info = "",
  text = "QR BANK",
  seed = 7826,
  px = 1600,
  palette = "mono",
  density = 80,
  dotDensity = 60,
}) {
  const b = await resolveBank(bank);
  if (!b) throw new Error(`không tìm thấy bank "${bank}" trong danh sách VietQR`);
  const payload = buildVietQrPayload({ bin: b.bin, account, amount, info });
  const r = await makeDoodleQr({ content: payload, text, seed, px, palette, density, dotDensity });
  return { ...r, bank: { ...b, logo: `/assets/bank/${b.bin}.png` }, accountName };
}

// ------------------------------------------------------------------ CLI
// node qrbank.mjs <bank> <account> "<holder>" [--text "QR BANK"] [--amount 50000] [--info "note"] [--seed 7826] [--px 1600] [--palette auto|mono|<id>] [--out bidv]
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const a = process.argv.slice(2);
  const opt = { text: "QR BANK", amount: "", info: "", seed: 7826, px: 1600, palette: "mono", density: 80, dotDensity: 60, out: "doodle-qr" };
  const pos = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith("--")) { opt[a[i].slice(2)] = a[++i]; } else pos.push(a[i]);
  }
  const [bank, account, ...holderParts] = pos;
  if (!bank || !account) {
    console.error('usage: node qrbank.mjs <bank> <stk> "<chủ tk>" [--text "…"] [--amount 50000] [--info "…"] [--seed 7826] [--px 1600] [--out name]');
    process.exit(2);
  }
  const r = await makeBankDoodleQr({
    bank, account, accountName: holderParts.join(" "),
    amount: opt.amount, info: opt.info, text: opt.text,
    seed: Number(opt.seed) || 0, px: Number(opt.px) || 1600,
    palette: opt.palette,
    density: opt.density,
    dotDensity: opt.dotDensity,
  });
  fs.writeFileSync(opt.out + ".svg", r.svg);
  fs.writeFileSync(opt.out + ".png", r.png);
  console.log(`✔ ${opt.out}.svg (${r.svg.length} B)  ${opt.out}.png (${r.png.length} B)  ${r.size}×${r.size} modules`);
  console.log(`payload: ${r.payload}`);
  process.exit(0); // worker_thread keeps the event loop alive -> exit explicitly
}
