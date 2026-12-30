<p align="center">
  <img src="public_html/assets/logo.svg" width="112" height="112" alt="Logo Doodle QR">
</p>

<h1 align="center">Doodle QR</h1>

<p align="center">Tạo mã QR từ chữ viết tay và icon doodle. Dùng cho link, nội dung văn bản hoặc chuyển khoản VietQR.</p>

<p align="center"><a href="README.md">English</a></p>

## Doodle QR làm gì

Doodle QR nhận link, đoạn văn bản hoặc payload chuyển khoản VietQR rồi vẽ thành mã QR gồm chữ viết tay và các icon doodle nhỏ. Mã vẫn quét được vì worker đặt từng nét vẽ theo đúng lưới module của QR.

Ứng dụng chạy local bằng Node.js và triển khai được lên Vercel dưới dạng file tĩnh cùng hai serverless function.

## Tính năng

- Tạo Doodle QR cho link và văn bản (trong giới hạn dung lượng của worker).
- Chế độ QR Bank (VietQR): chọn ngân hàng, nhập số tài khoản, tên chủ tài khoản (không bắt buộc), số tiền và nội dung chuyển khoản.
- Ô chọn ngân hàng gõ để tìm: tìm theo mã, tên viết tắt, tên đầy đủ hoặc BIN, không phân biệt dấu tiếng Việt; hỗ trợ bàn phím và nút xoá.
- Logo ngân hàng lưu sẵn trong `public_html/assets/bank/<bin>.png`, hiển thị trước tên ngân hàng.
- Mười hai lựa chọn màu: tự động theo nội dung (bảng nhiều màu đổi theo seed), đen trắng và mười bảng màu nét/nền.
- Giao diện tiếng Anh và tiếng Việt: mặc định tiếng Anh, tự chuyển tiếng Việt theo trình duyệt hoặc khi thêm `?lang=vi` (đầu trang/chân trang luôn tiếng Anh).
- Bộ doodle mở rộng: kho emoji tô nạp thêm 128 emoji hình ảnh từ `rest-BFXzenbi.js` (từ 184 lên khoảng 312).
- Tải về định dạng PNG (800–3000 px, dropdown tùy chỉnh) hoặc SVG.
- Seed bố cục, mật độ element và mật độ dot (0–100%) để đổi cách sắp xếp doodle và chỉnh độ dày của sticker lớn / dấu chấm, icon nhỏ mà không đổi nội dung hay payload.
- Giao diện sáng/tối/theo hệ thống, hiển thị tốt trên điện thoại và máy tính.
- Demo khi mở trang: chế độ Link / Nội dung mặc định chữ viết tay là `Hi! this is my site and a valid QR code!`, ô nội dung để trống, và hiện ngay QR demo dựng sẵn (asset tĩnh, không phải chờ tạo); form demo cũ đã lưu tự chuyển sang ô nội dung trống.
- Hỗ trợ chữ viết tay tiếng Việt: chữ có dấu sẵn, đ/Đ, dấu chồng (â/ấ/ậ), móc ơ/ư và dấu nặng dưới chữ (ạ/ẹ/ị…) được vẽ thành nét bên trong QR.
- Hiệu ứng loading dạng ma trận chấm động (canvas halftone nhiều màu) phủ lên khung xem trước trong lúc tạo QR.
- Server Node.js local không cần build frontend lúc chạy; có sẵn cấu hình deploy Vercel.

## Chạy nhanh

Yêu cầu Node.js 20 trở lên.

```bash
npm install
npm start
```

Mở <http://127.0.0.1:8765>. Trên Windows có thể chạy `run_local.bat`; script tự cài dependency khi cần rồi khởi động server.

Muốn đổi địa chỉ bind hoặc cổng, copy `.env.example` thành `.env` rồi sửa:

```dotenv
HOST=127.0.0.1
PORT=8765
# NO_OPEN=1
```

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `HOST` | `127.0.0.1` | Giao diện mạng để bind. Dùng `0.0.0.0` để mở cho cả LAN. |
| `IP` | — | Tên thay thế cho `HOST` khi không đặt `HOST`. |
| `PORT` | `8765` | Cổng HTTP. |
| `NO_OPEN` | — | Đặt `1` để không tự mở trình duyệt. |

Server local chỉ đọc `.env`; trên Vercel cấu hình biến môi trường trong dashboard.

## Giao diện web

Trang có hai chế độ:

**Link / Nội dung** dùng để mã hóa link hoặc văn bản bất kỳ.

- Ô "Chữ viết tay trong QR" quyết định chữ hiển thị bên trong mã (tối đa 120 ký tự), mặc định là `Hi! this is my site and a valid QR code!`.
- Ô link/nội dung chứa dữ liệu cần mã hóa, mặc định để trống (placeholder chỉ là ví dụ). Nội dung càng ngắn thì chữ viết tay càng rõ; giới hạn thực tế khoảng 195 ký tự chữ/số.
- `Màu QR` chọn bảng màu (`Tự động` tạo bảng nhiều màu riêng theo seed).
- `Seed bố cục` đổi cách sắp xếp doodle mà vẫn giữ nguyên chữ và payload.
- `Cạnh PNG` mở dropdown tùy chỉnh để chọn kích thước ảnh xuất ra (800–3000 px), cùng kiểu với ô seed.
- `Mật độ element` (0–100%, mặc định 80%) chỉnh độ dày của sticker lớn trong QR. `Mật độ dot` (0–100%, mặc định 60%) chỉnh số icon nhỏ và tỷ lệ dấu module QR dạng hình so với chấm tròn nhỏ; các dấu module ở gần nét chữ luôn được vẽ thành dot nhỏ để không đè hay che chữ.

**QR Bank (VietQR)** tạo mã QR chuyển khoản.

- Gõ vào ô ngân hàng để lọc nhanh theo mã, tên viết tắt, tên đầy đủ hoặc BIN; không cần gõ dấu.
- Chọn ngân hàng xong, ô hiển thị tên viết tắt kèm logo. Số tài khoản là bắt buộc; chủ tài khoản, số tiền và nội dung chuyển khoản có thể để trống. Để trống số tiền sẽ tạo QR static không cố định số tiền.
- Phần thông tin của QR hiển thị tên ngân hàng, BIN, số module, bảng màu và payload NAPAS.

Bấm `Tạo QR` để sinh mã. Sau khi thành công, nút `Lưu PNG` và `Lưu SVG` sẽ bật.

Gõ vào ô chữ viết tay sẽ có hiệu ứng spring/glow nhẹ trên khung control (tắt khi `prefers-reduced-motion`).

Khi mở trang, khung xem trước hiện ngay QR demo dựng sẵn từ `/assets/demo-qr.png` (và `.svg` để tải về) nên không trống và không phải chờ tạo. Form đã lưu được khôi phục; nếu nội dung (hoặc bank + tài khoản) hợp lệ thì app tạo QR đó ngay, ngược lại giữ ảnh demo. Xoá nội dung thì lần sau mở sẽ không tự tạo. Trong lúc tạo, khung xem trước hiện hiệu ứng ma trận chấm động.

Kết quả tạo QR được cache trong bộ nhớ: layout doodle (`content|text|seed|density|dotDensity`) dùng lại khi đổi bảng màu hoặc cỡ PNG (khoảng 60 ms thay vì ~1,3 s), cùng tham số thì trả ngay, và server local làm nóng sẵn QR demo mặc định khi khởi động.

## Dòng lệnh (CLI)

```bash
node server/qrbank.mjs BIDV 0123456789 "NGUYEN VAN A"
node server/qrbank.mjs VCB 0123456789 "NGUYEN VAN A" \
  --text "Chuyen khoan" --amount 50000 --info "tien hang" \
  --seed 42 --px 1600 --palette auto --out vcb
```

| Tùy chọn | Mặc định | Mô tả |
|---|---|---|
| `--text "..."` | `QR BANK` | Chữ viết tay bên trong QR |
| `--amount 50000` | không có | Số tiền; số tiền khác 0 tạo QR động (dynamic) |
| `--info "..."` | không có | Nội dung chuyển khoản (tag 62/08) |
| `--seed N` | `7826` | Seed bố cục |
| `--px 1600` | `1600` | Cạnh ảnh PNG (200–4000) |
| `--palette ID` | `mono` | `mono`, `auto` hoặc id bảng màu bên dưới |
| `--density N` | `80` | Mật độ element 0–100 (100 = dày nhất, 0 = chỉ module QR và chữ) |
| `--dotDensity N` | `60` | Mật độ dot/icon nhỏ 0–100 (0 = toàn chấm nhỏ, 100 = tất cả dấu hình và icon nhỏ) |
| `--out name` | `doodle-qr` | Tiền tố file xuất (`.svg` và `.png`) |

`<bank>` nhận mã hoặc tên viết tắt trên VietQR như `BIDV`, `VCB`, `ICB`, `MB`, `ACB`, `TPB`, `TCB` hoặc BIN sáu chữ số.

## Dùng như module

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

Cả hai hàm trả về:

| Trường | Kiểu | Mô tả |
|---|---|---|
| `svg` | `Buffer` | Tài liệu SVG |
| `png` | `Buffer` | Ảnh PNG render bằng sharp |
| `payload` | `string` | Nội dung QR hoặc payload NAPAS 247 |
| `size` | `number` | Số module mỗi cạnh của QR |
| `palette` | `string` | Id bảng màu đã resolve |
| `bank` | `object \| null` | Kết quả QR bank có thêm bản ghi ngân hàng và đường dẫn `logo` |

`buildVietQrPayload({ bin, account, amount, info })` trả về chuỗi NAPAS 247 thô.

## HTTP API

Hai endpoint hoạt động ở cả server local và Vercel function trong thư mục `api/`.

### `GET /api/banks`

Trả về mảng ngân hàng:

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

Yêu cầu `Content-Type: application/json`. Body lớn hơn 100 KB trả `413`.

Body cho link hoặc văn bản:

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

Body cho QR bank:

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

Kết quả:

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

Với chế độ link, `bank` là `null`. `density` và `dotDensity` là tùy chọn: 0–100, mặc định lần lượt 80 và 60.

## Màu QR

`server/palette.mjs` định nghĩa mười cặp màu nét/nền cùng `mono` và `auto`:

| Id | Tên hiển thị | Nét (ink) | Nền (paper) |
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

`mono` dùng nét `#18171c` trên nền trắng. `auto` băm `content|text|seed` để tạo bảng nhiều màu gồm ba nét: finder/alignment dùng nét đầu, chữ viết tay dùng nét thứ hai, các doodle còn lại xoay vòng qua ba nét; màu nền cũng theo cùng hash. Các bảng màu thủ công vẫn đơn sắc. Mọi cặp nét/nền đều có độ tương phản tối thiểu 4.5:1 để module đọc được bằng máy quét. Hàm `resolvePalette()` trong `server/palette.mjs` xử lý việc chọn màu và trả về `inks` (mảng) cùng `ink`.

## Logo ngân hàng

`server/web/fetch-bank-logos.mjs` tải logo tròn của tất cả ngân hàng từ endpoint `/v2/banks` của VietQR và lưu thành PNG 64×64 tại `public_html/assets/bank/<bin>.png`. Bộ hiện tại có 77 ngân hàng.

Server gắn thêm `logo: "/assets/bank/<bin>.png"` vào kết quả `/api/banks` và vào object `bank` của `POST /api/generate`. Khi VietQR thêm hoặc đổi tên ngân hàng, chạy lại script:

```bash
node server/web/fetch-bank-logos.mjs
```

## Cấu trúc dự án

```text
.
├── api/
│   ├── banks.js               # Vercel function: GET /api/banks
│   └── generate.js            # Vercel function: POST /api/generate
├── public_html/               # Web tĩnh (Vercel và server local cùng phục vụ)
│   ├── index.html
│   ├── style.css
│   ├── app.js                 # Script UI đã build từ server/web/app.js
│   └── assets/
│       ├── logo.svg
│       ├── favicon-64.png
│       ├── apple-touch-icon.png
│       └── bank/<bin>.png     # 77 logo ngân hàng
├── server/
│   ├── server.mjs             # HTTP server local
│   ├── api.mjs                # Logic dùng chung: listBanks, readJsonBody, generate
│   ├── qrbank.mjs             # Payload VietQR, worker doodle, SVG/PNG, CLI
│   ├── palette.mjs            # Bảng màu QR
│   ├── web/
│   │   ├── app.js             # Mã nguồn giao diện (esbuild đóng gói)
│   │   ├── build.mjs          # npm run build:web
│   │   ├── make-ui-assets.mjs # Tạo favicon và touch icon từ logo.svg
│   │   └── fetch-bank-logos.mjs
│   └── doodle/
│       ├── worker-CHCQFrpR.js # Bộ mã hoá và dàn trang Doodle QR
│       ├── rest-BFXzenbi.js   # Bộ emoji bổ sung
│       ├── runner.mjs         # Chạy worker trong worker_thread
│       └── banks-cache.json   # Cache danh sách ngân hàng từ api.vietqr.io (24h)
├── agents/                    # Ghi chú kỹ thuật nội bộ
├── run_local.bat              # Script chạy trên Windows
├── .env.example
├── vercel.json
└── package.json
```

## Script

| Lệnh | Mục đích |
|---|---|
| `npm start` | Chạy server local (`node server/server.mjs`). |
| `npm run qr` | Chạy CLI tạo QR bank (`node server/qrbank.mjs`). |
| `npm run build:web` | Đóng gói `server/web/app.js` thành `public_html/app.js`. |
| `node server/web/make-ui-assets.mjs` | Tạo lại `favicon-64.png` và `apple-touch-icon.png` từ `logo.svg`. |
| `node server/web/fetch-bank-logos.mjs` | Tải lại bộ logo ngân hàng. |

Dependency lúc chạy: `sharp`. Công cụ build frontend (`esbuild`, `motion`, `animejs`, `number-flow`, `bezier-easing`) nằm ở devDependencies; khi chạy chỉ phát `public_html/app.js` đã bundle.

## Triển khai

`vercel.json` xuất thư mục tĩnh `public_html/` và deploy `api/*.js` thành serverless function, giới hạn 30 giây. `includeFiles` phải là chuỗi `"server/**"` để function truy cập được worker, cache ngân hàng và module palette.

Deploy từ thư mục gốc repo:

```bash
vercel deploy --prod
```

Nếu repo đã kết nối với project Vercel, mỗi lần push lên nhánh production sẽ tự deploy. Function chạy trên filesystem chỉ đọc; nếu không ghi được cache ngân hàng, request sau sẽ tải lại danh sách.

## Lưu ý và giới hạn

- Phiên bản QR lớn nhất worker hỗ trợ có 41 module, chứa khoảng 195 ký tự chữ/số. Nội dung dài hơn trả lỗi `nội dung quá dài — không nhét vừa doodle QR`.
- Ô chữ viết tay trong QR giới hạn 120 ký tự trên giao diện. Worker vẽ glyph Latin dựng sẵn cùng dấu tiếng Việt (đ/Đ, móc, dấu nặng, dấu chồng); chữ hệ khác sẽ fallback qua font canvas của trình duyệt.
- Tìm ngân hàng không phân biệt dấu và khớp theo mã, tên viết tắt, tên đầy đủ, BIN.
- Danh sách ngân hàng được cache trong `server/doodle/banks-cache.json` 24 giờ.
- Độ tương phản bảng màu tính theo độ chói tương đối WCAG; nên thử quét bản in bằng máy quét thực tế trước khi dùng cho sản phẩm.
- Dữ liệu form (chế độ, nội dung, chữ viết tay, thông tin ngân hàng, bảng màu, seed, cạnh PNG) được lưu trong `localStorage` của trình duyệt dưới khóa `doodleqr:form` và tự khôi phục khi tải lại trang. Server không lưu dữ liệu yêu cầu; chỉ cache danh sách ngân hàng công khai của VietQR trong `server/doodle/banks-cache.json`.

## Ghi công

Ý tưởng Doodle QR lấy cảm hứng từ [Rebane's doodled QR](https://x.com/rebane2001/status/2137633801539092532).

## Giấy phép

MIT. Xem [LICENSE](LICENSE).

<p align="center">© 2027 @npdk1 · Giấy phép MIT</p>
