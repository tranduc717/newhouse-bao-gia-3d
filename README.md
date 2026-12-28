# NEW HOUSE · Báo giá xây nhà (web)

Trang báo giá nhà phố Phạm Như Hiền, Đà Nẵng — React 19 + Vite 8 + Tailwind 4 + shadcn/ui + Motion (không còn 3D từ A9). Dữ liệu một nguồn: `src/data/project.json` (2.10) + `src/data/d3_du_toan_dinh_muc.json` (D3-1.6).

```
npm ci
npm run check   # kiểm cộng toàn bộ số liệu
npm run build   # → dist/
```
Vercel build = `npm run check && npm run build` (xem `vercel.json`).

**Form Liên hệ + báo khách mới (T4, T3):** web chỉ thêm dòng vào bảng Supabase `newhouse_leads`, không đọc được. Trigger trong CSDL chặn tin rác (`newhouse_private.chong_spam`: 8 lần/giờ/địa chỉ mạng, 3 lần/24 giờ/số điện thoại, 60 lần/giờ toàn web) rồi gọi Edge Function `newhouse-bao-khach` gửi email (Resend) + Zalo Bot. Kênh lỗi không ảnh hưởng việc lưu, được gửi lại khi có khách kế tiếp (tối đa 6 lần, trong 3 ngày). Kết quả từng khách: cột `bao_email_luc`, `bao_zalo_luc`, `bao_loi`. Khóa chỉ ở Supabase → Edge Functions → Secrets: `NEWHOUSE_RESEND_API_KEY`, `NEWHOUSE_ZALO_BOT_TOKEN`. Mã: `supabase/functions/newhouse-bao-khach/`, `supabase/migrations/20261224_newhouse_bao_khach.sql`.

**Gắn tên miền (T3):** thêm tên miền trong Vercel, rồi sửa đúng 1 dòng `settings.site.url` trong `project.json`. og:image, canonical, robots.txt, sitemap.xml tự theo khi build. `settings.site.indexable` bật/tắt cho tìm kiếm (phải khớp `X-Robots-Tag` trong `vercel.json`, check tự báo).

**Sa bàn bằng ảnh (A9):** trang `#sa-ban` (đường cũ `#mo-hinh-3d` tự chuyển) đọc `project.json` → `gallery`: 17 ảnh minh họa trong `public/anh/` (`<id>-800.webp` điện thoại, `<id>-1600.webp` máy tính, `<id>-320.webp` ảnh nhỏ; mỗi file ≤ 250 KB), nhóm Sa bàn · Phố · Mặt bằng · Nội thất, nút Ngày/Đêm, Mặt bằng T1/T2/Tum/Mái có nhãn phòng (vị trí từ `building.rooms` + `gallery.planBox`). Tiến độ dùng 12 ảnh cùng góc (1A, 1B, 2A–2C, 3–9) + 5 ảnh từ trên cao cho đợt 1–2 (`gallery.progress`, `public/anh/tien-do/`, làm bằng `tools/a9c_anh_tien_do/td.py`), Phương án A/B dùng ảnh tĩnh (`public/anh/phuong-an/`) + ô màu phối màu. Ảnh bìa Tổng quan = `overview.heroImage` (id ảnh), og:image `public/anh/og-bia.jpg`. Thêm/đổi ảnh: nén WebP đúng tên → sửa `gallery.items` → `npm run check` (kiểm file, cỡ, nhãn "Ảnh minh họa", nhãn phòng).

**Mã 3D cũ (A3–A8):** commit d9b905e = nhánh GitHub `luu-a8-3d` (tag `a8-3d` chưa đẩy được qua proxy phiên A9 — tạo bằng `git tag a8-3d d9b905e && git push origin a8-3d`) — `git checkout luu-a8-3d` để chụp lại ảnh tĩnh khi sửa thiết kế. Bộ chuyển dữ liệu 2.3 → 2.4: `tools/a9_data.mjs`.

**Giao diện "bản vẽ kiến trúc" (A10):** theme NEW HOUSE ở `src/theme.css` (biến shadcn/ui, dán vào tweakcn.com để chỉnh), lưới giấy + góc vuông ở `src/index.css`. Component shadcn/ui trong `src/components/ui/` (`button`, `badge`, `card`, `input`, `dialog`). Hai điểm nhấn, chỉ ở Tổng quan: `number-ticker` (Magic UI, MIT) cho giá trọn gói, `blur-text` (React Bits, MIT + Commons Clause) cho tiêu đề; tắt khi `prefers-reduced-motion`.

**Lịch + nghỉ Tết (A10):** `schedule.startDateDefault`, `schedule.tetBreakDays`, `schedule.tetDates` (mùng 1 các năm 2027–2029, thêm năm mới khi cần). Thuật toán dùng chung cho web và `npm run check`: `src/lib/calendar.mjs`. Ngày nghỉ không tính vào 135 ngày thi công.

**Tải PDF (A10):** `src/print/` — trang in A4 + `window.print()`, ở Dự toán, Tiến độ, Phương án A/B, Vật tư. Không đặt tên lớp trùng tiện ích Tailwind (vd `grid`) trong bảng in.

**Người phụ trách, điều khoản (A10):** `about` (ảnh, số năm; `projects` + `settings.showPastProjects` để bật "công trình đã làm"), `legal` → trang `#dieu-khoan`. Bộ chuyển dữ liệu 2.4 → 2.5: `tools/a10_data.mjs`.

**Ghi chú nội bộ không lên web (A10b):** khóa tên kết thúc bằng `Internal` (vd `noteInternal`) và các phần lịch sử (changelog, bảng gốc…) bị bỏ khi build bởi `scripts/public-data.mjs` (gọi trong `vite.config.ts`). `npm run check` báo lỗi nếu chữ công khai còn "anh chốt", "việc 17", "Phiên A2", mã K8/D3…

**Báo giá nhanh + gói vật tư (A11):** trang `#bao-gia-nhanh`, dữ liệu `project.json` → `quickQuote` (đơn giá/m² từng gói, hệ số móng, mái, bảng hãng). Đổi giá: sửa `packs[].price`, rồi sửa chuỗi bản duyệt tương ứng trong khối A11 của `scripts/check-estimate.mjs` (check báo nếu giá lệch quá 0,06 tr/m² so với giá tính từ báo giá A/B). Công thức dùng chung `src/lib/quickquote.mjs`. Form gửi khách `src/components/LeadForm.tsx` dùng chung với trang Liên hệ, thông số nhà nằm trong các cột sẵn có của `newhouse_leads` (`ghi_chu` bắt đầu bằng "[Báo giá nhanh]").

**Tra cứu cấp phối TT38 (A11):** trang `#tra-cuu`, dữ liệu `src/tra-cuu/cap-phoi-tt38.json` (358 cấp phối bê tông + 51 vữa, giới hạn 100 KB), tạo bằng `python3 tools/a11_cap_phoi.py <DinhMuc_TT38_D1.11.sqlite>`.
