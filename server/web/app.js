// app.js — Doodle QR UI logic (vanilla ES module, bundled by esbuild -> public_html/app.js)
// Motion: layout + spring core · anime.js: hero text split · NumberFlow: character counter · bezier-easing: custom curves.
import { animate, press, stagger } from "motion";
import { animate as anime, stagger as aStagger, cubicBezier } from "animejs";
import BezierEasing from "bezier-easing";
import "number-flow";

const $ = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = BezierEasing(0.22, 1, 0.36, 1);
const EASE_SOFT = BezierEasing(0.16, 1, 0.3, 1);
const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 };
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 26 };
// mirrors server/palette.mjs (QR ink + paper colors)
const PALETTES = [
  { id: "auto", en: "Auto", vi: "Tự động" },
  { id: "mono", en: "Monochrome", vi: "Không màu" },
  { id: "mint", en: "Mint", vi: "Bạc hà", ink: "#0f6f5c", paper: "#f2fbf7" },
  { id: "ocean", en: "Ocean", vi: "Đại dương", ink: "#1d4ed8", paper: "#f3f7ff" },
  { id: "grape", en: "Grape", vi: "Nho", ink: "#6d28d9", paper: "#f6f3ff" },
  { id: "berry", en: "Berry", vi: "Quả mọng", ink: "#be123c", paper: "#fff4f7" },
  { id: "sunset", en: "Sunset", vi: "Hoàng hôn", ink: "#b4400f", paper: "#fff6ef" },
  { id: "honey", en: "Honey", vi: "Mật ong", ink: "#92400e", paper: "#fffaee" },
  { id: "matcha", en: "Matcha", vi: "Matcha", ink: "#3f6212", paper: "#f7fbf0" },
  { id: "sky", en: "Sky", vi: "Bầu trời", ink: "#0369a1", paper: "#f1f9ff" },
  { id: "plum", en: "Plum", vi: "Mận", ink: "#a21caf", paper: "#fdf3ff" },
  { id: "cocoa", en: "Cocoa", vi: "Cacao", ink: "#6b3f2a", paper: "#fdf7f2" },
];

const DEMO_TEXT = "Hi! this is my site and a valid QR code!";
/* ---------------------------------------------------------------- i18n */
// Vietnamese browsers get Vietnamese content (header and footer stay English); everyone else gets English.
const I18N = {
  en: {
    skip: "Skip to content",
    lede: "Handwritten words and icons, inside one QR code.",
    modeAria: "QR type",
    tabLink: "Link / Content",
    tabBank: "QR Bank (VietQR)",
    textLabel: "Handwriting in the QR",
    charCount: "Character count",
    contentLabel: "Link or content to encode",
    req: "(required)",
    contentPh: "https://example.com or any text",
    clearContent: "Clear content",
    bankLabel: "Bank",
    bankSearchPh: "Type to search banks...",
    bankListAria: "Banks",
    bankClear: "Clear bank",
    accountLabel: "Account number",
    accountPh: "e.g. 0123456789",
    accountNameLabel: "Account holder",
    accountNamePh: "e.g. NGUYEN VAN A",
    amountLabel: "Amount",
    amountTitle: "Leave blank for a static QR",
    infoLabel: "Transfer note",
    infoPh: "payment",
    paletteLabel: "QR color",
    seedLabel: "Layout seed",
    shuffleAria: "Random seed",
    pxLabel: "PNG size",
    densityLabel: "Element density",
    dotDensityLabel: "Dot density",
    generate: "Generate QR",
    drawing: "Drawing…",
    previewAria: "Preview",
    previewAlt: "Doodle QR preview",
    noQr: "No QR yet",
    couldnt: "Couldn't create QR",
    savePng: "Save PNG",
    saveSvg: "Save SVG",
    savedPrefix: "Saved ",
    errNeedContent: "Enter a link or content to encode",
    errNeedBank: "Select a bank",
    errNeedAccount: "Enter an account number",
    errCantCreate: "Couldn't create QR",
    errTooLong: "Content is too long for a doodle QR",
    errMissing: "Missing QR content",
    errBankNotFound: "Bank not found in the VietQR list",
    errTooBig: "Request is too large",
    errBadType: "Invalid request format",
    errTimeout: "QR generation timed out",
    emptyBank: "No banks found",
    bankChip: "Bank",
    colorChip: "Color",
    contentChip: "QR content:",
    modules: "modules",
    docTitle: "Doodle QR — handwritten words in a QR code",
    docDesc: "Enter text or paste a link — Doodle QR writes your words inside a QR code with doodle icons. Download PNG or SVG.",
    ogDesc: "Handwritten words and icons inside a scannable QR code.",
  },
  vi: {
    skip: "Bỏ qua tới nội dung",
    lede: "Chữ viết tay và icon, trong một mã QR.",
    modeAria: "Loại mã QR",
    tabLink: "Link / Nội dung",
    tabBank: "QR Bank (VietQR)",
    textLabel: "Chữ viết tay trong QR",
    charCount: "Số ký tự",
    contentLabel: "Link hoặc nội dung cần mã hóa",
    req: "(bắt buộc)",
    contentPh: "https://example.com hoặc bất kỳ chữ nào",
    clearContent: "Xóa nội dung",
    bankLabel: "Ngân hàng",
    bankSearchPh: "Gõ để tìm ngân hàng...",
    bankListAria: "Ngân hàng",
    bankClear: "Xoá ngân hàng",
    accountLabel: "Số tài khoản",
    accountPh: "VD: 0123456789",
    accountNameLabel: "Chủ tài khoản",
    accountNamePh: "VD: NGUYEN VAN A",
    amountLabel: "Số tiền",
    amountTitle: "Để trống = QR static",
    infoLabel: "Nội dung CK",
    infoPh: "tien hang",
    paletteLabel: "Màu QR",
    seedLabel: "Seed bố cục",
    shuffleAria: "Seed ngẫu nhiên",
    pxLabel: "Cạnh PNG",
    densityLabel: "Mật độ element",
    dotDensityLabel: "Mật độ dot",
    generate: "Tạo QR",
    drawing: "Đang vẽ…",
    previewAria: "Xem trước",
    previewAlt: "Xem trước mã QR doodle",
    noQr: "Chưa có QR",
    couldnt: "Chưa tạo được QR",
    savePng: "Lưu PNG",
    saveSvg: "Lưu SVG",
    savedPrefix: "Đã lưu ",
    errNeedContent: "Nhập link hoặc nội dung cần mã hóa",
    errNeedBank: "Chọn ngân hàng",
    errNeedAccount: "Nhập số tài khoản",
    errCantCreate: "Không tạo được QR",
    emptyBank: "Không tìm thấy ngân hàng",
    bankChip: "Ngân hàng",
    colorChip: "Màu",
    contentChip: "Nội dung QR:",
    modules: "modules",
    docTitle: "Doodle QR — chữ viết tay trong mã QR",
    docDesc: "Nhập chữ hoặc dán liên kết — Doodle QR viết tay chữ của bạn bên trong mã QR, icon doodle. Tải PNG hoặc SVG.",
    ogDesc: "Chữ viết tay + icon trong một mã QR vẫn quét được.",
  },
};
const langParam = new URLSearchParams(location.search).get("lang");
const navLang = (navigator.languages && navigator.languages[0]) || navigator.language || "";
const LANG = langParam === "vi" || langParam === "en" ? langParam : /^vi(?:-|$)/i.test(navLang) ? "vi" : "en";
const t = (key) => (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key;
const palLabel = (p) => (LANG === "vi" ? p.vi : p.en) || p.en;
const palName = (id) => {
  const p = PALETTES.find((x) => x.id === id);
  return p ? palLabel(p) : id || (LANG === "vi" ? "Không màu" : "Monochrome");
};
function errText(msg) {
  const m = String(msg || "");
  if (LANG === "vi") return m || t("errCantCreate");
  if (/nội dung quá dài/i.test(m)) return t("errTooLong");
  if (/thiếu nội dung QR/i.test(m)) return t("errMissing");
  if (/không tìm thấy bank/i.test(m)) return t("errBankNotFound");
  if (/request quá lớn/i.test(m)) return t("errTooBig");
  if (/content-type/i.test(m)) return t("errBadType");
  if (/timeout/i.test(m)) return t("errTimeout");
  return m || t("errCantCreate");
}

let mode = "link";
let last = null;
let busy = false;
let downloadsRevealed = false;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------------------------------------------------------- local persistence (browser only) */
// Form data stays in this browser's localStorage; nothing is stored on the server.
const STORE_KEY = "doodleqr:form";
let saveReady = false;
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && typeof data === "object" ? data : {};
  } catch { return {}; }
}
function saveState() {
  if (!saveReady) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      mode,
      content: $("content").value,
      text: $("text").value,
      bank: $("bank").value,
      account: $("account").value,
      accountName: $("accountName").value,
      amount: $("amount").value,
      info: $("info").value,
      palette: $("palette").value,
      seed: $("seed").value,
      px: $("px").value,
      density: $("density").value,
      dotDensity: $("dotDensity").value,
    }));
  } catch {}
}

/* ---------------------------------------------------------------- theme */
function storedTheme() {
  try { return localStorage.getItem("theme") || "system"; } catch { return "system"; }
}
function applyTheme() {
  const t = storedTheme();
  const dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}
function syncThemeRadios() {
  const t = storedTheme();
  $("themeSwitch").querySelectorAll("input").forEach((r) => { r.checked = r.value === t; });
}
$("themeSwitch").addEventListener("change", (e) => {
  const v = e.target.value;
  try { v === "system" ? localStorage.removeItem("theme") : localStorage.setItem("theme", v); } catch {}
  applyTheme();
  if (!reduce) animate(e.target.closest("label"), { scale: [0.86, 1] }, SPRING);
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);

/* ---------------------------------------------------------------- segmented control (sliding thumb) */
function segmented(container, thumb, onChange) {
  const btns = [...container.querySelectorAll("button")];
  const attr = container.getAttribute("role") === "tablist" ? "aria-selected" : "aria-checked";
  let active = -1;
  const move = (i, animated) => {
    const x = i * thumb.offsetWidth;
    if (animated && !reduce) animate(thumb, { x }, SPRING);
    else thumb.style.transform = `translateX(${x}px)`;
  };
  const select = (i, { animated = true, silent = false } = {}) => {
    const changed = i !== active;
    active = i;
    btns.forEach((b, k) => b.setAttribute(attr, k === i ? "true" : "false"));
    if (changed || !animated) move(i, animated && changed);
    if (changed && !silent && onChange) onChange(btns[i], i);
  };
  btns.forEach((b, i) => b.addEventListener("click", () => select(i)));
  const ro = new ResizeObserver(() => move(active, false));
  ro.observe(container);
  return { select, reposition: () => move(active, false) };
}

/* ---------------------------------------------------------------- counter (NumberFlow) */
const countEl = $("textCount");
function setCount(n) {
  n = Math.max(0, Math.min(120, n));
  if (typeof countEl.update === "function") countEl.update(n);
  else countEl.textContent = String(n);
  countEl.closest(".count").classList.toggle("is-near", n >= 100);
}

/* ---------------------------------------------------------------- mode tabs */
function setMode(m) {
  mode = m === "bank" ? "bank" : "link";
  modeSeg.select(mode === "bank" ? 1 : 0, { silent: true });
  $("paneLink").hidden = mode !== "link";
  $("paneBank").hidden = mode !== "bank";
  const textEl = $("text");
  textEl.value = mode === "link" ? DEMO_TEXT : "QR BANK";
  setCount(textEl.value.length);
  $("seed").value = 7826;
  clearError();
  const pane = mode === "link" ? $("paneLink") : $("paneBank");
  if (!reduce) animate(pane, { opacity: [0, 1], y: [6, 0] }, { duration: 0.28, ease: EASE });
  saveState();
}
const modeSeg = segmented($("modeTabs"), $("modeThumb"), (btn) => setMode(btn.id === "tabBank" ? "bank" : "link"));

/* ---------------------------------------------------------------- QR palette */
const palWrap = $("palettePicker");
const palBtns = PALETTES.map((p) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "palette-btn";
  b.dataset.palette = p.id;
  b.setAttribute("role", "radio");
  b.setAttribute("aria-checked", "false");
  const label = palLabel(p);
  b.title = label;
  b.setAttribute("aria-label", label);
  const sw = document.createElement("span");
  sw.className = "swatch";
  if (p.ink) { sw.style.setProperty("--ink", p.ink); sw.style.setProperty("--paper", p.paper); }
  b.appendChild(sw);
  b.addEventListener("click", () => setPalette(p.id));
  palWrap.appendChild(b);
  return b;
});
function setPalette(id, animatePop = true) {
  if (!PALETTES.some((p) => p.id === id)) id = "auto";
  const p = PALETTES.find((x) => x.id === id);
  $("palette").value = id;
  palBtns.forEach((b) => {
    const on = b.dataset.palette === id;
    b.setAttribute("aria-checked", on ? "true" : "false");
    if (on && animatePop && !reduce) animate(b.querySelector(".swatch"), { scale: [1, 1.18, 1] }, { duration: 0.4, ease: EASE });
  });
  $("paletteHelp").textContent = palName(id);
  saveState();
}

function applyLang() {
  document.documentElement.lang = LANG;
  document.title = t("docTitle");
  const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute("content", t("docDesc"));
  const og = document.querySelector('meta[property="og:description"]'); if (og) og.setAttribute("content", t("ogDesc"));
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder)));
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel)));
  document.querySelectorAll("[data-i18n-title]").forEach((el) => el.setAttribute("title", t(el.dataset.i18nTitle)));
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => el.setAttribute("alt", t(el.dataset.i18nAlt)));
  palBtns.forEach((b) => {
    const p = PALETTES.find((x) => x.id === b.dataset.palette);
    if (!p) return;
    const label = palLabel(p);
    b.title = label;
    b.setAttribute("aria-label", label);
  });
  $("paletteHelp").textContent = palName($("palette").value || "auto");
}

/* ---------------------------------------------------------------- field helpers */
function clearError() {
  const err = $("err");
  err.hidden = true;
  err.textContent = "";
}
function showError(msg) {
  const err = $("err");
  err.textContent = msg;
  err.hidden = false;
  if (!reduce) {
    animate(err, { opacity: [0, 1], y: [-4, 0] }, { duration: 0.22, ease: EASE });
    animate(err, { x: [0, -6, 6, -3, 3, 0] }, { duration: 0.36, delay: 0.04, ease: EASE });
  }
}
function syncClear() {
  const btn = $("clearContent");
  const has = $("content").value.length > 0;
  if (has === !btn.hidden) return;
  btn.hidden = !has;
  if (has && !reduce) animate(btn, { scale: [0.6, 1], opacity: [0, 1] }, { duration: 0.24, ease: EASE });
}
$("content").addEventListener("input", syncClear);
$("clearContent").addEventListener("click", () => {
  $("content").value = "";
  syncClear();
  saveState();
  $("content").focus();
});
$("text").addEventListener("input", (e) => setCount(e.target.value.length));

$("shuffleSeed").addEventListener("click", () => {
  $("seed").value = 1 + Math.floor(Math.random() * 99999);
  saveState();
  const svg = $("shuffleSeed").querySelector("svg");
  if (!reduce) {
    animate(svg, { rotate: [0, 180] }, { type: "spring", stiffness: 300, damping: 20, onComplete: () => { svg.style.transform = "none"; } });
  }
  if (last) generate();
});

/* ---------------------------------------------------------------- toast + download */
let toastTimer = 0;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  if (!reduce) animate(el, { opacity: [0, 1], y: [14, 0], scale: [0.96, 1] }, SPRING);
  toastTimer = setTimeout(() => {
    if (reduce) { el.hidden = true; return; }
    animate(el, { opacity: [1, 0], y: [0, 8] }, { duration: 0.22, ease: EASE, onComplete: () => { el.hidden = true; } });
  }, 2200);
}
function download(bytes, name, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("dlPng").addEventListener("click", async () => {
  if (!last) return;
  let bin;
  if (last.demo) {
    try {
      const res = await fetch("/assets/demo-qr.png");
      if (!res.ok) return;
      bin = new Uint8Array(await res.arrayBuffer());
    } catch { return; }
  } else {
    bin = Uint8Array.from(atob(last.png), (c) => c.charCodeAt(0));
  }
  download(bin, last.name + ".png", "image/png");
  toast(t("savedPrefix") + last.name + ".png");
});
$("dlSvg").addEventListener("click", async () => {
  if (!last) return;
  let svg;
  if (last.demo) {
    try {
      const res = await fetch("/assets/demo-qr.svg");
      if (!res.ok) return;
      svg = await res.text();
    } catch { return; }
  } else {
    svg = last.svg;
  }
  download(svg, last.name + ".svg", "image/svg+xml");
  toast(t("savedPrefix") + last.name + ".svg");
});

/* Demo shown at first paint (static asset) so the page is never empty while waiting for input. */
function showDemo() {
  last = { demo: true, name: "doodle-demo" };
  const img = $("preview");
  if (img.getAttribute("src") !== "/assets/demo-qr.png") img.src = "/assets/demo-qr.png";
  img.hidden = false;
  $("pvEmpty").hidden = true;
  $("dlPng").disabled = false;
  $("dlSvg").disabled = false;
  renderMeta({ size: 37, palette: "auto", payload: DEMO_TEXT });
}

/* ---------------------------------------------------------------- meta + preview */
function renderMeta(d) {
  const meta = $("meta");
  const chips = [];
  if (d.bank) chips.push(`<span class="chip">${d.bank.logo ? `<img class="chip-logo" src="${esc(d.bank.logo)}" alt="">` : ""}${t("bankChip")} <b>${esc(d.bank.shortName || d.bank.name)}</b> · BIN ${esc(d.bank.bin)}</span>`);
  chips.push(`<span class="chip"><b>${esc(d.size)}×${esc(d.size)}</b> ${t("modules")}</span>`);
  chips.push(`<span class="chip">${t("colorChip")} <b>${esc(palName(d.palette))}</b></span>`);
  meta.innerHTML = chips.join("") +
    `<div class="payload"><span>${t("contentChip")}</span><code>${esc(d.payload)}</code></div>`;
  meta.hidden = false;
  if (!reduce) animate([...meta.children], { opacity: [0, 1], y: [6, 0] }, { duration: 0.34, delay: stagger(0.045), ease: EASE });
}

/* ---------------------------------------------------------------- dot-matrix loading effect */
const genFx = (() => {
  let cv = null, ctx = null, raf = 0, t0 = 0, last = 0, W = 0, H = 0, step = 10, dots = [];
  const STOPS = [[46, 230, 200], [72, 176, 255], [150, 108, 255], [255, 98, 192], [255, 181, 74], [255, 246, 214]];
  const LUT = Array.from({ length: 64 }, (_, i) => {
    const p = (i / 64) * (STOPS.length - 1);
    const k = Math.min(STOPS.length - 2, Math.floor(p));
    const f = p - k, a = STOPS[k], b = STOPS[k + 1];
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
  });
  function setup() {
    const r = cv.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    step = Math.max(6, W / 62);
    const cols = Math.ceil(W / step) + 2, rows = Math.ceil(H / step) + 2;
    dots = [];
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      const x = (gx - 0.5) * step, y = (gy - 0.5) * step;
      dots.push({ x, y, bx: (x / W) * 1.15, by: (y / H) * 0.95 });
    }
  }
  function frame(time) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0b0c0d";
    ctx.fillRect(0, 0, W, H);
    const phase = time * 0.16;
    for (const d of dots) {
      const diag = d.bx * 0.82 + d.by * 0.57;
      const swirl = Math.sin(d.bx * 4.6 + Math.sin(d.by * 3.6 + phase * 2.1) * 0.8 - phase * 3.4);
      const drift = Math.sin(d.by * 5.2 - d.bx * 3.1 + phase * 1.7);
      let v = 0.5 + 0.5 * Math.sin(diag * 4.4 + swirl * 0.62 + drift * 0.45 - phase * 4.2);
      v = (v - 0.24) / 0.62;
      if (v <= 0) continue;
      if (v > 1) v = 1;
      const glow = v * v * (3 - 2 * v);
      const hue = (0.5 + 0.5 * Math.sin(diag * 2.6 + swirl * 0.55 + drift * 0.35 + phase * 0.45)) * 0.999;
      ctx.globalAlpha = 0.16 + 0.84 * glow;
      ctx.fillStyle = LUT[(hue * 64) | 0];
      ctx.beginPath();
      ctx.arc(d.x, d.y, step * (0.15 + 0.21 * glow), 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const vg = ctx.createRadialGradient(W * 0.42, H * 0.45, Math.min(W, H) * 0.22, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, "rgba(11,12,13,0)");
    vg.addColorStop(0.62, "rgba(11,12,13,.28)");
    vg.addColorStop(1, "rgba(11,12,13,.9)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
  function tick(ts) {
    if (!cv || !ctx) return;
    if (!last) { last = ts; t0 = ts; }
    if (ts - last >= 30) {
      last = ts;
      if (Math.abs(cv.clientWidth - W) > 1) setup();
      frame((ts - t0) / 1000);
    }
    raf = requestAnimationFrame(tick);
  }
  return {
    start(el) {
      cv = el;
      ctx = cv.getContext("2d");
      if (!ctx) { cv = null; return; }
      setup();
      last = 0;
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduce) { frame(0); return; }
      raf = requestAnimationFrame(tick);
    },
    stop() { cancelAnimationFrame(raf); raf = 0; cv = null; ctx = null; },
  };
})();

function setLoading(on) {
  $("go").disabled = on;
  $("go").classList.toggle("is-loading", on);
  $("goLabel").textContent = on ? t("drawing") : t("generate");
  $("paper").classList.toggle("is-loading", on);
  $("paperLoading").hidden = !on;
  if (on) {
    genFx.start($("genFx"));
    for (const b of [$("dlPng"), $("dlSvg")]) {
      b.disabled = true;
      // remove inline opacity/transform left by Motion so the :disabled opacity .45 rule takes effect
      b.style.removeProperty("opacity");
      b.style.removeProperty("transform");
    }
  } else {
    genFx.stop();
  }
}

async function showResult(d) {
  const img = $("preview");
  img.src = "data:image/png;base64," + d.png;
  try {
    await new Promise((res) => {
      const done = () => res();
      if (img.decode) img.decode().then(done, done);
      else img.onload = done;
    });
  } catch {}
  $("pvEmptyTitle").textContent = t("noQr");
  $("pvEmpty").hidden = true;
  img.hidden = false;
  if (!reduce) {
    animate(img, { opacity: [0, 1], scale: [0.94, 1], rotate: [-0.6, 0] }, { type: "spring", stiffness: 240, damping: 24 });
    animate($("paper"), { y: [0, -4, 0] }, { duration: 0.5, ease: EASE });
  }
  const png = $("dlPng"), svg = $("dlSvg");
  png.disabled = false; svg.disabled = false;
  if (!reduce && !downloadsRevealed) {
    downloadsRevealed = true;
    animate([png, svg], { opacity: [0.55, 1], y: [8, 0] }, { ...SPRING_SOFT, delay: stagger(0.06) });
  }
  renderMeta(d);
}

function fail(msg) {
  showError(msg);
  $("preview").hidden = true;
  $("pvEmpty").hidden = false;
  $("pvEmptyTitle").textContent = t("couldnt");
  $("dlPng").disabled = true;
  $("dlSvg").disabled = true;
  const meta = $("meta");
  meta.hidden = true;
  meta.innerHTML = "";
  last = null;
  if (!reduce) animate($("pvEmpty"), { opacity: [0.4, 1], scale: [0.97, 1] }, { duration: 0.3, ease: EASE });
}

/* ---------------------------------------------------------------- generate */
async function generate() {
  if (busy) return;
  clearError();
  let payload, name;
  try {
    const common = {
      mode,
      text: $("text").value,
      seed: Number($("seed").value) || 0,
      px: Number($("px").value) || 1600,
      palette: $("palette").value,
      density: Number($("density").value),
      dotDensity: Number($("dotDensity").value),
    };
    if (mode === "link") {
      if (!$("content").value.trim()) throw new Error(t("errNeedContent"));
      payload = { ...common, content: $("content").value };
      name = "doodle-link";
    } else {
      if (!$("bank").value) throw new Error(t("errNeedBank"));
      if (!$("account").value.trim()) throw new Error(t("errNeedAccount"));
      payload = {
        ...common,
        bank: $("bank").value, account: $("account").value.trim(), accountName: $("accountName").value.trim(),
        amount: $("amount").value, info: $("info").value,
      };
      name = (payload.bank + "-" + payload.account).replace(/[^\w.-]+/g, "_");
    }
  } catch (e) {
    fail(errText(e.message));
    return;
  }
  busy = true;
  setLoading(true);
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "HTTP " + res.status);
    last = { ...data, name };
    await showResult(data);
  } catch (e) {
    fail(errText(e.message) || t("errCantCreate"));
  } finally {
    busy = false;
    setLoading(false);
  }
}
$("qrForm").addEventListener("submit", (e) => {
  e.preventDefault();
  generate();
});

/* ---------------------------------------------------------------- hero text (anime.js split) */
function intro() {
  const title = $("heroTitle");
  const text = title.textContent;
  title.setAttribute("aria-label", text);
  title.textContent = "";
  const chars = [...text].map((ch) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.setAttribute("aria-hidden", "true");
    s.textContent = ch === " " ? "\u00A0" : ch;
    title.appendChild(s);
    return s;
  });
  if (reduce) return;
  anime(chars, {
    translateY: [24, 0], opacity: [0, 1], rotate: [4, 0],
    duration: 820, delay: aStagger(34), ease: cubicBezier(0.22, 1, 0.36, 1),
  });
  animate(".lede", { opacity: [0, 1], y: [8, 0] }, { duration: 0.5, delay: 0.24, ease: EASE_SOFT });
  animate(".form-card", { opacity: [0, 1], y: [18, 0], scale: [0.985, 1] }, { ...SPRING_SOFT, delay: 0.1 });
  animate(".preview-col", { opacity: [0, 1], y: [18, 0], scale: [0.985, 1] }, { ...SPRING_SOFT, delay: 0.18 });
}

/* ---------------------------------------------------------------- press micro-interaction */
function wirePress() {
  if (reduce) return;
  document.querySelectorAll(".btn, .seg-btn, .icon-btn, .palette-btn").forEach((el) => {
    press(el, () => {
      animate(el, { scale: 0.96 }, { duration: 0.12, ease: EASE });
      return () => animate(el, { scale: 1 }, SPRING);
    });
  });
}

/* ---------------------------------------------------------------- init */
/* ---------------------------------------------------------------- bank combobox (type to search) */
const normBank = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let bankListData = [];
let bankSelected = null;
let bankFiltered = [];
let bankActive = -1;

function setupBankCombo(list) {
  bankListData = Array.isArray(list) ? list : [];
  const input = $("bankSearch"), hidden = $("bank"), listEl = $("bankList"), logo = $("bankLogo"), clear = $("bankClear"), control = $("bankControl"), combo = $("bankCombo");
  const isOpen = () => !listEl.hidden;
  const syncClearBtn = () => { clear.hidden = !(input.value.length > 0 || hidden.value); };
  const setOpen = (open) => {
    listEl.hidden = !open;
    control.classList.toggle("is-open", open);
    input.setAttribute("aria-expanded", open ? "true" : "false");
  };
  const paintActive = () => {
    [...listEl.querySelectorAll(".combo-opt")].forEach((el, i) => el.classList.toggle("is-active", i === bankActive));
    const act = listEl.querySelector(".combo-opt.is-active");
    if (act) act.scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", act ? act.id : "");
  };
  const renderList = () => {
    listEl.textContent = "";
    bankFiltered.forEach((b, i) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "combo-opt"; btn.id = "bankOpt-" + i;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", bankSelected && bankSelected.code === b.code ? "true" : "false");
      btn.dataset.code = b.code;
      const img = document.createElement("img");
      img.src = b.logo || `/assets/bank/${b.bin}.png`; img.alt = ""; img.width = 24; img.height = 24; img.loading = "lazy"; img.draggable = false;
      img.addEventListener("error", () => { const fb = document.createElement("span"); fb.className = "bank-fallback"; fb.textContent = String(b.code || "?").slice(0, 2); img.replaceWith(fb); }, { once: true });
      const name = document.createElement("span"); name.className = "combo-opt-name"; name.textContent = b.shortName || b.name || b.code;
      const code = document.createElement("span"); code.className = "combo-opt-code"; code.textContent = b.code;
      btn.title = `${b.name || b.shortName || b.code} · BIN ${b.bin}`;
      btn.append(img, name, code);
      btn.addEventListener("pointerdown", (e) => e.preventDefault());
      btn.addEventListener("click", () => chooseBank(b));
      listEl.appendChild(btn);
    });
    if (!bankFiltered.length) {
      const emp = document.createElement("div"); emp.className = "combo-empty"; emp.textContent = t("emptyBank"); listEl.appendChild(emp);
    }
    paintActive();
  };
  const filterBanks = () => {
    const q = normBank(input.value.trim());
    if (!q) { bankFiltered = bankListData.slice(); bankActive = -1; renderList(); return; }
    const scored = [];
    for (const b of bankListData) {
      const code = normBank(b.code), sn = normBank(b.shortName), nm = normBank(b.name), bin = String(b.bin || "");
      if (!(code.includes(q) || sn.includes(q) || nm.includes(q) || bin.includes(q))) continue;
      let score;
      if (code === q || sn === q) score = 0;
      else if (sn.startsWith(q)) score = 1;
      else if (code.startsWith(q)) score = 2;
      else if (bin.startsWith(q)) score = 2.5;
      else if (sn.includes(q)) score = 3 + sn.indexOf(q) / 100;
      else if (nm.includes(q)) score = 4 + nm.indexOf(q) / 100;
      else score = 5;
      scored.push([score, b]);
    }
    scored.sort((a, b) => a[0] - b[0] || String(a[1].shortName || "").localeCompare(String(b[1].shortName || "")));
    bankFiltered = scored.map((x) => x[1]);
    bankActive = bankFiltered.length ? 0 : -1;
    renderList();
  };
  function chooseBank(b) {
    bankSelected = b;
    hidden.value = b.code || "";
    input.value = b.shortName || b.name || b.code || "";
    if (b.logo || b.bin) { logo.src = b.logo || `/assets/bank/${b.bin}.png`; logo.hidden = false; } else logo.hidden = true;
    syncClearBtn();
    setOpen(false);
    clearError();
    if (!reduce && logo && !logo.hidden) animate(logo, { scale: [0.7, 1] }, SPRING);
    saveState();
  }
  const clearBank = () => {
    bankSelected = null; hidden.value = ""; input.value = ""; logo.hidden = true; logo.removeAttribute("src");
    syncClearBtn(); filterBanks(); setOpen(true); input.focus(); saveState();
  };
  input.addEventListener("focus", () => { filterBanks(); setOpen(true); });
  input.addEventListener("click", () => { filterBanks(); setOpen(true); });
  input.addEventListener("input", () => {
    if (bankSelected && input.value !== (bankSelected.shortName || bankSelected.name || bankSelected.code)) { bankSelected = null; hidden.value = ""; logo.hidden = true; }
    syncClearBtn(); filterBanks(); setOpen(true);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (!isOpen()) { filterBanks(); setOpen(true); } bankActive = Math.min(bankFiltered.length - 1, bankActive + 1); paintActive(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); bankActive = Math.max(0, bankActive - 1); paintActive(); }
    else if (e.key === "Enter") { if (isOpen() && bankFiltered.length) { e.preventDefault(); chooseBank(bankFiltered[Math.max(0, bankActive)]); } }
    else if (e.key === "Escape") { setOpen(false); }
    else if (e.key === "Tab") { setOpen(false); }
  });
  clear.addEventListener("pointerdown", (e) => e.preventDefault());
  clear.addEventListener("click", (e) => { e.stopPropagation(); clearBank(); });
  control.addEventListener("click", (e) => { if (e.target === control) input.focus(); });
  document.addEventListener("pointerdown", (e) => { if (!combo.contains(e.target)) setOpen(false); });
  syncClearBtn();
  return {
    selectByCode(code) {
      const b = bankListData.find((x) => x.code === code || String(x.bin) === String(code));
      if (b) chooseBank(b);
    },
  };
}

let bankComboApi = null;
/* ---------------------------------------------------------------- PNG size dropdown */
const PX_OPTIONS = [800, 1200, 1600, 2048, 3000];
let pxSelectApi = null;
function setupPxSelect() {
  const btn = $("pxBtn"), val = $("pxVal"), hidden = $("px"), list = $("pxList"), combo = $("pxCombo");
  let open = false, active = -1;
  const options = () => [...list.querySelectorAll(".combo-opt")];
  const paint = () => options().forEach((el, i) => el.classList.toggle("is-active", i === active));
  const setOpen = (v) => {
    open = v; list.hidden = !v;
    btn.setAttribute("aria-expanded", String(v)); btn.classList.toggle("is-open", v);
    if (v) { active = PX_OPTIONS.indexOf(Number(hidden.value)); paint(); }
  };
  const setPx = (n) => {
    n = Number(n);
    if (!PX_OPTIONS.includes(n)) n = 1600;
    hidden.value = String(n);
    val.textContent = n + " px";
    list.innerHTML = "";
    for (const v of PX_OPTIONS) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "combo-opt"; b.setAttribute("role", "option");
      b.setAttribute("aria-selected", String(v === n)); b.textContent = v + " px";
      b.addEventListener("click", () => { setPx(v); setOpen(false); btn.focus(); saveState(); });
      list.appendChild(b);
    }
  };
  const pick = (i) => { setPx(PX_OPTIONS[i]); setOpen(false); btn.focus(); saveState(); };
  btn.addEventListener("click", () => setOpen(!open));
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      active = Math.min(PX_OPTIONS.length - 1, Math.max(0, active + (e.key === "ArrowDown" ? 1 : -1)));
      paint();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open && active >= 0) pick(active); else setOpen(true);
    } else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  });
  document.addEventListener("pointerdown", (e) => { if (!combo.contains(e.target)) setOpen(false); });
  setPx(hidden.value);
  pxSelectApi = { setPx };
}
function restoreForm() {
  const s = loadState();
  // Migrate the old filled-in demo (content == handwriting == DEMO_TEXT) to the new empty content field.
  if (s.mode !== "bank" && s.content === DEMO_TEXT && s.text === DEMO_TEXT && !s.bank && !s.account) s.content = "";
  if (s.mode === "bank") setMode("bank");
  if (typeof s.text === "string") { $("text").value = s.text.slice(0, 120); setCount($("text").value.length); }
  if (typeof s.content === "string") $("content").value = s.content;
  for (const id of ["account", "accountName", "amount", "info"]) {
    if (typeof s[id] === "string") $(id).value = s[id];
  }
  if (s.seed !== undefined && s.seed !== null && s.seed !== "") $("seed").value = s.seed;
  if (s.px && pxSelectApi) pxSelectApi.setPx(s.px);
  if (s.density !== undefined && s.density !== null && s.density !== "") $("density").value = s.density;
  if (s.dotDensity !== undefined && s.dotDensity !== null && s.dotDensity !== "") $("dotDensity").value = s.dotDensity;
  syncDensity();
  if (typeof s.palette === "string") setPalette(s.palette, false);
  if (typeof s.bank === "string" && s.bank && bankComboApi) bankComboApi.selectByCode(s.bank);
  syncClear();
  setCount($("text").value.length);
  if (location.hash === "#bank" && mode !== "bank") setMode("bank");
  saveReady = true;
  saveState();
}

async function loadBanks() {
  let list = [];
  try {
    const res = await fetch("/api/banks");
    list = await res.json();
  } catch {}
  bankComboApi = setupBankCombo(list);
  restoreForm();
  if (mode === "link" && $("content").value.trim()) generate();
  else if (mode === "bank" && $("bank").value && $("account").value.trim()) generate();
  else showDemo();
}

syncThemeRadios();
applyTheme();
applyLang();
for (const ev of ["input", "change"]) $("qrForm").addEventListener(ev, saveState);
modeSeg.select(0, { animated: false, silent: true });
setupPxSelect();
function syncDensity() {
  $("densityVal").textContent = $("density").value + "%";
  $("dotDensityVal").textContent = $("dotDensity").value + "%";
}
$("density").addEventListener("input", syncDensity);
$("dotDensity").addEventListener("input", syncDensity);
syncDensity();
const textCtl = $("text").closest(".control-area");
let typeFxTimer = 0, typeFxAt = 0;
$("text").addEventListener("input", () => {
  if (reduce) return;
  textCtl.classList.add("is-typing");
  clearTimeout(typeFxTimer);
  typeFxTimer = setTimeout(() => textCtl.classList.remove("is-typing"), 230);
  const now = performance.now();
  if (now - typeFxAt > 110) {
    typeFxAt = now;
    animate(textCtl, { scale: [1, 1.012, 1] }, { duration: 0.26, ease: EASE });
  }
});
setPalette($("palette").value, false);
syncClear();
setCount($("text").value.length);
wirePress();
intro();
showDemo();
loadBanks();
