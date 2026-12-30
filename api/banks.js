// Vercel serverless: GET /api/banks
import { listBanks } from "../server/api.mjs";

export default async function handler(req, res) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("x-content-type-options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("cache-control", "no-store");
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "method not allowed" }));
  }
  try {
    const list = await listBanks();
    res.setHeader("cache-control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.statusCode = 200;
    res.end(JSON.stringify(list));
  } catch (e) {
    res.setHeader("cache-control", "no-store");
    res.statusCode = 500;
    res.end(JSON.stringify({ error: String(e?.message || e) }));
  }
}
