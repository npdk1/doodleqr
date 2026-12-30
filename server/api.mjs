// api.mjs — shared logic for the local server (server.mjs) and Vercel serverless functions (api/*.js)
import { makeBankDoodleQr, makeDoodleQr, loadBanks } from "./qrbank.mjs";

export async function listBanks() {
  const map = await loadBanks();
  const seen = new Map();
  for (const b of Object.values(map)) if (!seen.has(b.bin)) seen.set(b.bin, b);
  return [...seen.values()]
    .map((b) => ({ ...b, logo: `/assets/bank/${b.bin}.png` }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

const tooBig = () => Object.assign(new Error("request quá lớn"), { status: 413 });

// Vercel has already parsed req.body; the local HTTP server reads the stream.
export async function readJsonBody(req) {
  if (req.body !== undefined) {
    const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    if (raw.length > 100_000) throw tooBig();
    return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  }
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 100_000) throw tooBig();
  }
  return JSON.parse(body || "{}");
}

export async function generate(b) {
  const common = {
    text: String(b.text ?? "QR BANK"),
    seed: Number(b.seed) || 0,
    px: Math.min(4000, Math.max(200, Number(b.px) || 1600)),
    palette: String(b.palette ?? "mono").trim().toLowerCase(),
    density: b.density === undefined || b.density === null || b.density === "" ? 80 : Math.min(100, Math.max(0, Number(b.density) || 0)),
    dotDensity: b.dotDensity === undefined || b.dotDensity === null || b.dotDensity === "" ? 60 : Math.min(100, Math.max(0, Number(b.dotDensity) || 0)),
  };
  const r =
    b.mode === "link"
      ? await makeDoodleQr({ content: String(b.content || "").trim(), ...common })
      : await makeBankDoodleQr({
          bank: String(b.bank || "").trim(),
          account: String(b.account || "").trim(),
          accountName: String(b.accountName || "").trim(),
          amount: String(b.amount || "").trim(),
          info: String(b.info || "").trim(),
          ...common,
        });
  return {
    svg: r.svg.toString("utf8"),
    png: r.png.toString("base64"),
    payload: r.payload,
    size: r.size,
    bank: r.bank || null,
    palette: r.palette,
  };
}
