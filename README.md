# NEW HOUSE · Báo giá 3D (web)

Trang báo giá 3D nhà phố Phạm Như Hiền, Đà Nẵng — React 19 + Vite 8 + R3F. Dữ liệu một nguồn: `src/data/project.json` (2.3) + `src/data/d3_du_toan_dinh_muc.json` (D3-1.5).

```
npm ci
npm run check   # kiểm cộng toàn bộ số liệu
npm run build   # → dist/
```
Vercel build = `npm run check && npm run build` (xem `vercel.json`). Bản xem thử: robots chặn lập chỉ mục tới phiên T3.

**Form Liên hệ (T4):** gửi thẳng vào bảng Supabase `newhouse_leads` (xem `supabase/migrations/20261213_newhouse_leads.sql`). Khách chỉ được thêm dòng, không đọc được. Xem yêu cầu mới: Supabase Dashboard → Table Editor → `newhouse_leads`. Gửi lỗi thì web vẫn soạn sẵn tin nhắn để khách gửi Zalo/SMS.

**Sa bàn 3D (A8):** trang Mô hình 3D hiển thị kiểu sa bàn (`src/three/Diorama.tsx`), ngày/đêm, nút Xem mặt bằng T1/T2/Tum (nội thất `src/three/furniture.ts` đọc `project.json` → `scene.plan.furniture`, gạch `src/three/floors.ts`), nút Chụp ảnh PNG 1080 × 1920 / 1920 × 1080. Ảnh bìa trang Tổng quan: `overview.heroImage` (để trống thì không hiện; luôn ghi "Ảnh minh họa").
