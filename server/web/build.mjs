// build.mjs — bundles server/web/app.js (+ motion, animejs, number-flow, bezier-easing) -> public_html/app.js
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const out = path.join(ROOT, "public_html", "app.js");
await build({
  entryPoints: [path.join(ROOT, "server", "web", "app.js")],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "none",
  outfile: out,
  logLevel: "warning",
});
console.log("built", path.relative(ROOT, out), fs.statSync(out).size, "B");
