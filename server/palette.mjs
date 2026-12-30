// palette.mjs — QR color palettes (ink strokes + paper background) and smart color selection.
// Every ink color has enough contrast on its paper/white background for the QR to scan.
export const COLORED = [
  { id: "mint", name: "Bạc hà", ink: "#0f6f5c", paper: "#f2fbf7" },
  { id: "ocean", name: "Đại dương", ink: "#1d4ed8", paper: "#f3f7ff" },
  { id: "sky", name: "Bầu trời", ink: "#0369a1", paper: "#f1f9ff" },
  { id: "grape", name: "Nho", ink: "#6d28d9", paper: "#f6f3ff" },
  { id: "plum", name: "Mận", ink: "#a21caf", paper: "#fdf3ff" },
  { id: "berry", name: "Quả mọng", ink: "#be123c", paper: "#fff4f7" },
  { id: "sunset", name: "Hoàng hôn", ink: "#b4400f", paper: "#fff6ef" },
  { id: "honey", name: "Mật ong", ink: "#92400e", paper: "#fffaee" },
  { id: "matcha", name: "Matcha", ink: "#3f6212", paper: "#f7fbf0" },
  { id: "cocoa", name: "Cacao", ink: "#6b3f2a", paper: "#fdf7f2" },
];
export const PALETTE_IDS = ["auto", "mono", ...COLORED.map((p) => p.id)];

const byInk = (ink) => COLORED.find((p) => p.ink === ink);
// inks sorted by hue angle for harmonious multi-color picks (berry 345 → plum 295)
const HUE_POOL = ["#be123c", "#b4400f", "#6b3f2a", "#92400e", "#3f6212", "#0f6f5c", "#0369a1", "#1d4ed8", "#6d28d9", "#a21caf"].map(byInk);
// offsets into HUE_POOL for each auto palette (base + two accent hues); keep 3 distinct hues
const MULTI_PATTERNS = [
  [0, 2, 5], [0, 3, 6], [0, 4, 7], [0, 2, 6], [0, 3, 5], [0, 5, 8],
];

// deterministic palette pick from content/text/seed and harmonious multicolor scheme
const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

export function paletteInfo(id) {
  if (id === "mono") return { id: "mono", name: "Không màu" };
  return COLORED.find((p) => p.id === id) || { id: "auto", name: "Tự động" };
}

/** Returns { id, name, ink, inks, paper }. "auto" picks a harmonious multicolor palette driven by seed/content/text. */
export function resolvePalette({ palette = "mono", content = "", text = "", seed = 0 } = {}) {
  const want = String(palette || "mono").trim().toLowerCase();
  if (want === "mono" || want === "none" || want === "off") {
    return { id: "mono", name: "Không màu", ink: "#18171c", inks: ["#18171c"], paper: "#ffffff" };
  }
  const preset = COLORED.find((p) => p.id === want);
  if (preset) return { ...preset, inks: [preset.ink] };
  const n = Number(seed) || 0;
  const base = ((n % HUE_POOL.length) + HUE_POOL.length + hashStr(`${content}|${text}`)) % HUE_POOL.length;
  const pat = MULTI_PATTERNS[(hashStr(`${n}|${content}|${text}`) >>> 3) % MULTI_PATTERNS.length];
  const picked = pat.map((off) => HUE_POOL[(base + off) % HUE_POOL.length]);
  const inks = [...new Set(picked.map((p) => p.ink))];
  return { id: "auto", name: "Tự động", ink: inks[0], inks, paper: picked[0].paper };
}
