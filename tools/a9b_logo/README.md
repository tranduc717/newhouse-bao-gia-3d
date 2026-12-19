# A9b: che dấu ✦ Gemini bằng logo NEW HOUSE
1. Font: chuyển `node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-{latin,vietnamese}-{600,700}-normal.woff2` sang TTF (fontTools) đặt tên `bvp700.ttf`, `bvp600.ttf`, `bvp-vietnamese-700.ttf`, `bvp-vietnamese-600.ttf`; icon: `rsvg-convert -w 400 public/brand/newhouse-icon.svg -o icon.png`.
2. `python3 proc.py <thư mục ảnh gốc Gemini> <thư mục ra>` — dò dấu ✦ chính (cách góc 12,5% cạnh dài) + dấu phụ (4,7%, các ảnh trong `SECOND`), vá nền (OpenCV inpaint), đặt logo cao 5,5% cạnh dài lên chỗ dấu chính.
3. Nén lại 800 / 1600 / 320 px vào `public/anh/` (≤ 250 KB) → `npm run check`.
