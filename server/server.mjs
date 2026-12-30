// server.mjs — local web UI: reads .env (HOST/IP, PORT) and listens on HOST:PORT (default 127.0.0.1:8765)
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { listBanks, readJsonBody, generate } from "./api.mjs";
import { makeDoodleQr } from "./qrbank.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const INDEX = path.join(ROOT, "public_html", "index.html");
const PUBLIC = path.join(ROOT, "public_html");
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2",
};
function serveStatic(pathname, method, res) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return false; }
  if (rel.includes("\0") || rel.includes("\\")) return false;
  const file = path.resolve(PUBLIC, "." + rel);
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) return false;
  const stat = fs.statSync(file, { throwIfNoEntry: false });
  if (!stat || !stat.isFile()) return false;
  res.writeHead(200, {
    "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
    "cache-control": "no-cache",
    "x-content-type-options": "nosniff",
  });
  res.end(method === "HEAD" ? undefined : fs.readFileSync(file));
  return true;
}
try { process.loadEnvFile(path.join(ROOT, ".env")); } catch { /* running without .env is fine */ }
const HOST = String(process.env.HOST || process.env.IP || "127.0.0.1").trim() || "127.0.0.1";
const PORT = Number(process.env.PORT) || 8765;
const WILDCARD = HOST === "0.0.0.0" || HOST === "::";

function sendJson(res, code, obj) {
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(JSON.stringify(obj));
}

// Block DNS rebinding: accept only loopback hosts, the configured HOST, or
// (when bound to 0.0.0.0 or ::) any literal IP address and the machine hostname.
function hostnameOf(host) {
  const h = String(host || "").toLowerCase();
  if (h.startsWith("[")) return h.slice(0, h.indexOf("]") + 1);
  return h.split(":")[0];
}
const isIp = (h) => /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || /^\[[0-9a-f:]+\]$/.test(h);
const ALLOWED_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
if (WILDCARD) ALLOWED_HOSTS.add(os.hostname().toLowerCase());
else ALLOWED_HOSTS.add(hostnameOf(HOST));
function hostAllowed(header) {
  const h = hostnameOf(header);
  return !!h && (ALLOWED_HOSTS.has(h) || (WILDCARD && isIp(h)));
}

const server = http.createServer(async (req, res) => {
  try {
    if (!hostAllowed(req.headers.host)) {
      res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
      res.end("forbidden");
      return;
    }
    const { pathname } = new URL(req.url, "http://localhost");

    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      });
      res.end(fs.readFileSync(INDEX));
      return;
    }

    // Static files in public_html (/app.js, /style.css, /assets/*): Vercel serves them directly; the local server serves them here.
    if ((req.method === "GET" || req.method === "HEAD") && pathname !== "/" && serveStatic(pathname, req.method, res)) return;

    if (req.method === "GET" && pathname === "/api/banks") {
      sendJson(res, 200, await listBanks());
      return;
    }

    if (req.method === "POST" && pathname === "/api/generate") {
      // Require JSON: cross-site browsers cannot send it without a CORS preflight.
      if (!/^application\/json\b/i.test(String(req.headers["content-type"] || ""))) {
        sendJson(res, 415, { error: "cần content-type: application/json" });
        return;
      }
      sendJson(res, 200, await generate(await readJsonBody(req)));
      return;
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found");
  } catch (e) {
    sendJson(res, e?.status || 400, { error: String(e?.message || e) });
  }
});

const urlHost = WILDCARD ? "127.0.0.1" : HOST.includes(":") && !HOST.startsWith("[") ? `[${HOST}]` : HOST;
server.listen(PORT, HOST, () => {
  const url = `http://${urlHost}:${PORT}`;
  console.log(`Doodle QR web: ${url}  (bind ${HOST}:${PORT})`);
  // Warm the default demo layout so the first page load gets the cached QR immediately.
  makeDoodleQr({
    content: "Hi! this is my site and a valid QR code!",
    text: "Hi! this is my site and a valid QR code!",
    seed: 7826, px: 1600, palette: "auto", density: 80, dotDensity: 60,
  }).catch(() => {});
  if (WILDCARD) {
    for (const list of Object.values(os.networkInterfaces()))
      for (const a of list || []) if (a.family === "IPv4" && !a.internal) console.log(`  LAN: http://${a.address}:${PORT}`);
  }
  if (process.env.NO_OPEN === "1") return;
  const [cmd, args] =
    process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] :
    process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try { spawn(cmd, args, { stdio: "ignore", detached: true }).unref(); } catch {}
});
