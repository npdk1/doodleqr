// Vercel serverless: POST /api/generate
import { generate, readJsonBody } from "../server/api.mjs";

export default async function handler(req, res) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-content-type-options", "nosniff");
  const send = (code, obj) => {
    res.statusCode = code;
    res.end(JSON.stringify(obj));
  };
  if (req.method !== "POST") return send(405, { error: "method not allowed" });
  if (!/^application\/json\b/i.test(String(req.headers["content-type"] || ""))) {
    return send(415, { error: "cần content-type: application/json" });
  }
  try {
    send(200, await generate(await readJsonBody(req)));
  } catch (e) {
    send(e?.status || 400, { error: String(e?.message || e) });
  }
}
