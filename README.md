<p align="center">
  <img src="public_html/assets/logo.svg" width="112" height="112" alt="Doodle QR logo">
</p>

<h1 align="center">Doodle QR</h1>

<p align="center">Handwritten words and doodle icons inside a scannable QR code. Supports plain links or text and VietQR bank transfers.</p>

<p align="center"><a href="README_VN.md">Tiếng Việt</a></p>

## What it does

Doodle QR takes a link, a block of text, or a VietQR bank-transfer payload and renders it as a QR code filled with hand-drawn lettering and small doodle icons. The code stays scannable because the worker places every stroke against the real QR module grid.

The app runs locally with Node.js and also deploys to Vercel as static files plus two serverless functions.

## Features

- Doodle QR generation for links and arbitrary text (up to the worker's capacity).
- VietQR bank-transfer mode: pick a bank, enter the account number, optional holder name, amount, and transfer note.
- Searchable bank picker: type a code, name, or BIN with or without Vietnamese diacritics; keyboard navigation and a clear button included.
- Bank logos bundled locally in `public_html/assets/bank/<bin>.png` and shown before each bank name.
- Twelve color options: automatic multicolor palette derived from content and seed, monochrome, and ten ink/paper palettes.
- English and Vietnamese interface: English by default, Vietnamese for Vietnamese browsers or `?lang=vi` (header and footer stay English).
- Expanded doodle set: the filler pool loads 128 extra pictographic emoji from `rest-BFXzenbi.js` (built-in 184 → about 312).
- PNG (800–3000 px, custom dropdown) and SVG downloads.
- Layout seed, element density and dot density (0–100%) for generating different doodle arrangements and controlling how busy the big stickers and small dot/icon marks are.
- Light, dark, and system themes; responsive layout for mobile and desktop.
- Demo on first load: the Link / Content mode defaults the handwriting to `Hi! this is my site and a valid QR code!` with an empty content field, and shows a pre-rendered demo QR immediately (static asset, no waiting); the old saved demo form migrates to the empty content field.
- Vietnamese handwriting: precomposed letters, đ/Đ, stacked diacritics (â/ấ/ậ), horn (ơ/ư) and dot below (ạ/ẹ/ị…) render as strokes inside the QR.
- Dot-matrix loading animation (animated canvas halftone over the preview) while a QR is being generated.
- Local Node.js server with no frontend build step required at runtime; Vercel deployment included.

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

Open <http://127.0.0.1:8765>. On Windows you can run `run_local.bat` instead; it installs dependencies when needed and starts the server.

To change the bind address or port, copy `.env.example` to `.env` and edit it:

```dotenv
HOST=127.0.0.1
PORT=8765
# NO_OPEN=1
```

| Variable | Default | Purpose |
|---|---|---|
| `HOST` | `127.0.0.1` | Interface to bind. Use `0.0.0.0` to expose on the LAN. |
| `IP` | — | Fallback name for `HOST` when `HOST` is not set. |
| `PORT` | `8765` | HTTP port. |
| `NO_OPEN` | — | Set to `1` to skip opening the browser automatically. |

`.env` is read only by the local server. Vercel uses its own environment variables.

## Web UI

The page has two modes:

**Link / Content** encodes any link or text.

- The handwritten text shown inside the QR comes from the "Handwriting in the QR" field (maximum 120 characters). It defaults to `Hi! this is my site and a valid QR code!`.
- The QR content goes in the link/content field and is empty by default (placeholder shows an example). Shorter links leave more room for legible lettering; the practical limit is about 195 alphanumeric characters.
- `QR color` selects the color palette (`Auto` picks a multicolor palette per seed).
- `Layout seed` changes the doodle arrangement without changing the text or payload.
- `PNG size` opens a custom dropdown for the exported PNG size (800–3000 px), styled like the seed field.
- `Element density` (0-100%, default 80%) controls how densely big doodle stickers fill the QR. `Dot density` (0-100%, default 60%) controls how many small fragment icons and shaped QR module marks appear vs plain tiny dots; QR marks close to the handwriting always render as tiny dots so they no longer crowd or cover the letters.

**QR Bank (VietQR)** creates a bank-transfer QR.

- Start typing in the bank field to filter the list. Search matches bank code, short name, full name, and BIN; diacritics are ignored.
- Selecting a bank fills the field with its short name and shows its logo. The account number is required; account holder, amount, and transfer note are optional. Leaving the amount blank creates a static QR without a fixed amount.
- The generated QR metadata shows the bank name, BIN, module count, palette, and NAPAS payload.

- `Generate QR` generates the code. `Save PNG` and `Save SVG` become available after a successful result.

Typing in the handwriting box gives the control a short spring/glow motion (disabled under reduced motion).

On page load the preview already shows the pre-rendered demo QR from `/assets/demo-qr.png` (and `.svg` for download) so nothing is empty or waits for generation. The saved form is restored; when its content (or bank + account) is valid the app generates that QR right away, otherwise it keeps the demo preview. Clearing the content disables auto-generation on later loads. While generation runs, the preview shows an animated dot-matrix loader.

QR generation is cached in memory: the doodle layout (`content|text|seed|density|dotDensity`) is reused across palette and PNG-size changes (about 60 ms instead of ~1.3 s), identical results are served instantly, and the local server warms the default demo on startup.

The interface is English by default. Vietnamese browsers see Vietnamese labels, and `?lang=vi` forces Vietnamese; the header and footer credit remain English.

## CLI

```bash
node server/qrbank.mjs BIDV 0123456789 "NGUYEN VAN A"
node server/qrbank.mjs VCB 0123456789 "NGUYEN VAN A" \
  --text "Chuyen khoan" --amount 50000 --info "tien hang" \
  --seed 42 --px 1600 --palette auto --out vcb
```

| Option | Default | Description |
|---|---|---|
| `--text "..."` | `QR BANK` | Handwritten text inside the QR |
| `--amount 50000` | none | Amount; a non-zero amount creates a dynamic QR |
| `--info "..."` | none | Transfer note (tag 62/08) |
| `--seed N` | `7826` | Layout seed |
| `--px 1600` | `1600` | Output PNG width and height (200–4000) |
| `--palette ID` | `mono` | `mono`, `auto`, or one of the palette ids below |
| `--density N` | `80` | Element density 0-100 (100 = fullest, 0 = QR modules and lettering only) |
| `--dotDensity N` | `60` | Dot/small-icon density 0-100 (0 = plain tiny dots, 100 = all shaped marks and small icons) |
| `--out name` | `doodle-qr` | Output file prefix (`.svg` and `.png`) |

`<bank>` accepts a VietQR code or short name such as `BIDV`, `VCB`, `ICB`, `MB`, `ACB`, `TPB`, `TCB`, or a six-digit BIN.

## Using as a module

```js
import { makeBankDoodleQr, makeDoodleQr, buildVietQrPayload } from "./server/qrbank.mjs";

const bankQr = await makeBankDoodleQr({
  bank: "BIDV",
  account: "0123456789",
  accountName: "NGUYEN VAN A",
  text: "Chuyen khoan",
  amount: "",
  info: "",
  seed: 7826,
  px: 1600,
  palette: "auto",
  density: 80,
  dotDensity: 60,
});

const linkQr = await makeDoodleQr({
  content: "https://example.com",
  text: "QR LINK",
  seed: 7826,
  px: 1600,
  palette: "grape",
  density: 80,
  dotDensity: 60,
});
```

Both functions return:

| Field | Type | Description |
|---|---|---|
| `svg` | `Buffer` | SVG document |
| `png` | `Buffer` | Raster PNG rendered with sharp |
| `payload` | `string` | Encoded QR content or NAPAS 247 payload |
| `size` | `number` | QR module count per side |
| `palette` | `string` | Resolved palette id |
| `bank` | `object \| null` | Bank-transfer responses include the bank record and `logo` path |

`buildVietQrPayload({ bin, account, amount, info })` returns the raw NAPAS 247 string.

## HTTP API

Both endpoints are available from the local server and from the Vercel functions in `api/`.

### `GET /api/banks`

Returns an array of banks:

```json
[
  {
    "bin": "970436",
    "code": "VCB",
    "shortName": "Vietcombank",
    "name": "Ngân hàng TMCP Ngoại Thương Việt Nam",
    "logo": "/assets/bank/970436.png"
  }
]
```

### `POST /api/generate`

Requires `Content-Type: application/json`. Request bodies over 100 KB return `413`.

Link or text request:

```json
{
  "mode": "link",
  "content": "https://example.com",
  "text": "QR LINK",
  "seed": 7826,
  "px": 1600,
  "palette": "auto",
  "density": 80,
  "dotDensity": 60
}
```

Bank request:

```json
{
  "mode": "bank",
  "bank": "VCB",
  "account": "0123456789",
  "accountName": "NGUYEN VAN A",
  "amount": "",
  "info": "",
  "text": "Chuyen khoan",
  "seed": 7826,
  "px": 1600,
  "palette": "auto",
  "density": 80,
  "dotDensity": 60
}
```

Response:

```json
{
  "svg": "<svg ...>",
  "png": "<base64 PNG>",
  "payload": "000201010211...",
  "size": 33,
  "bank": {
    "bin": "970436",
    "code": "VCB",
    "shortName": "Vietcombank",
    "name": "Ngân hàng TMCP Ngoại Thương Việt Nam",
    "logo": "/assets/bank/970436.png"
  },
  "palette": "sky"
}
```

For link requests `bank` is `null`. `density` and `dotDensity` are optional: 0-100, defaults 80 and 60.

## QR colors

`server/palette.mjs` defines ten ink/paper pairs plus `mono` and `auto`:

| Palette id | UI name | Ink | Paper |
|---|---|---|---|
| `mint` | Bạc hà | `#0f6f5c` | `#f2fbf7` |
| `ocean` | Đại dương | `#1d4ed8` | `#f3f7ff` |
| `sky` | Bầu trời | `#0369a1` | `#f1f9ff` |
| `grape` | Nho | `#6d28d9` | `#f6f3ff` |
| `plum` | Mận | `#a21caf` | `#fdf3ff` |
| `berry` | Quả mọng | `#be123c` | `#fff4f7` |
| `sunset` | Hoàng hôn | `#b4400f` | `#fff6ef` |
| `honey` | Mật ong | `#92400e` | `#fffaee` |
| `matcha` | Matcha | `#3f6212` | `#f7fbf0` |
| `cocoa` | Cacao | `#6b3f2a` | `#fdf7f2` |

`mono` uses `#18171c` ink on white. `auto` hashes `content|text|seed` and builds a three-ink multicolor palette: finder/alignment paths use the first ink, handwritten strokes the second, and the remaining doodle paths cycle through the three inks; the paper tint follows the same hash. Manual palettes stay single-ink. Every ink/paper pair keeps a contrast ratio of at least 4.5:1 so modules remain readable by scanners. `resolvePalette()` in `server/palette.mjs` handles selection and returns `inks` (array) alongside `ink`.

## Bank logos

`server/web/fetch-bank-logos.mjs` downloads the round logo for every bank returned by VietQR's `/v2/banks` endpoint and stores a 64×64 PNG at `public_html/assets/bank/<bin>.png`. The current set covers 77 banks.

The server attaches `logo: "/assets/bank/<bin>.png"` to `/api/banks` responses and to the `bank` object returned by `POST /api/generate`. Run the script again when VietQR adds or renames banks.

```bash
node server/web/fetch-bank-logos.mjs
```

## Project structure

```text
.
├── api/
│   ├── banks.js               # Vercel function: GET /api/banks
│   └── generate.js            # Vercel function: POST /api/generate
├── public_html/               # Static web app served by Vercel and the local server
│   ├── index.html
│   ├── style.css
│   ├── app.js                 # Bundled UI script (built from server/web/app.js)
│   └── assets/
│       ├── logo.svg
│       ├── og-image.png
│       ├── demo-qr.png
│       ├── demo-qr.svg
│       ├── favicon-64.png
│       ├── apple-touch-icon.png
│       └── bank/<bin>.png     # 77 bank logos
├── server/
│   ├── server.mjs             # Local HTTP server
│   ├── api.mjs                # Shared handlers for listBanks, readJsonBody, generate
│   ├── qrbank.mjs             # VietQR payload builder, doodle worker, SVG/PNG, CLI
│   ├── palette.mjs            # QR color palettes
│   ├── web/
│   │   ├── app.js             # UI source (bundled by esbuild)
│   │   ├── build.mjs          # npm run build:web
│   │   ├── make-ui-assets.mjs # Generates favicon and touch icon from logo.svg
│   │   └── fetch-bank-logos.mjs
│   └── doodle/
│       ├── worker-CHCQFrpR.js # Doodle QR encoder and layout engine (loads extra emoji from rest-*.js)
│       ├── rest-BFXzenbi.js   # Extra pictographic emoji set
│       ├── runner.mjs         # Runs the worker in a worker_thread
│       └── banks-cache.json   # Cached bank list from api.vietqr.io (24h)
├── agents/                    # Internal engineering notes
├── run_local.bat              # Windows launcher
├── .env.example
├── vercel.json
└── package.json
```

## Build scripts

| Command | Purpose |
|---|---|
| `npm start` | Start the local server (`node server/server.mjs`). |
| `npm run qr` | Run the bank QR CLI (`node server/qrbank.mjs`). |
| `npm run build:web` | Bundle `server/web/app.js` into `public_html/app.js`. |
| `node server/web/make-ui-assets.mjs` | Regenerate `favicon-64.png` and `apple-touch-icon.png` from `logo.svg`. |
| `node server/web/fetch-bank-logos.mjs` | Download the current bank logo set. |

Runtime dependency: `sharp`. Frontend build tools: `esbuild`, `motion`, `animejs`, `number-flow`, and `bezier-easing` are dev dependencies; only the bundled `public_html/app.js` ships.

## Deployment

`vercel.json` serves `public_html/` as static output and deploys `api/*.js` as serverless functions with a 30-second duration limit. `includeFiles` must be the string `"server/**"` so the functions can reach the worker, bank cache, and palette module.

Deploy from the repository root:

```bash
vercel deploy --prod
```

If the repository is connected to a Vercel project, pushes to the production branch deploy automatically. The serverless functions work on a read-only filesystem; when the bank cache cannot be written, the next request fetches the list again.

## Notes and limits

- The worker's largest supported QR version has 41 modules, which holds roughly 195 alphanumeric characters. Longer content returns `nội dung quá dài — không nhét vừa doodle QR`.
- The handwritten text inside the QR is capped at 120 characters in the UI. The worker renders built-in Latin glyphs plus Vietnamese diacritics (đ/Đ, horn, dot below, stacked marks); other scripts fall back to the browser canvas font in browsers.
- Bank search ignores Vietnamese diacritics and matches code, short name, full name, and BIN.
- The bank list is cached in `server/doodle/banks-cache.json` for 24 hours.
- Palette contrast follows WCAG relative luminance; test printed codes with the target scanner before production use.
- Form values (mode, content, handwritten text, bank fields, palette, seed, PNG size) are stored in the browser's `localStorage` under `doodleqr:form` and restored on reload. The server does not persist request data; only the public VietQR bank list is cached in `server/doodle/banks-cache.json`.

## Credits

The doodle QR idea is inspired by [Rebane's doodled QR](https://x.com/rebane2001/status/2137633801539092532).

## License

MIT. See [LICENSE](LICENSE).

<p align="center">© 2027 @npdk1 · MIT License</p>
