// A9d: project.json 2.10 → 2.11 — ảnh SketchUp/Gemini cho trang A/B + ảnh 3 phối màu
// Chạy xong thì: node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url), p = JSON.parse(fs.readFileSync(f, 'utf8'));
const V = {
  ab1: { img: 'ab1', w: 1720, h: 1120, note: 'Vùng lát gạch 800 × 800 (tô đỏ) ở tầng 1, tầng 2; phòng thờ tầng tum lát cùng loại, không vẽ ở đây' },
  ab2: { img: 'ab2', w: 1560, h: 1170, note: 'Cửa, vách nhôm kính mặt tiền (tô đỏ); các cửa bên trong và phía sau không thấy ở góc này' },
  ab3: { img: 'ab3', w: 1720, h: 1120, note: 'Vị trí 3 WC (tô đỏ): WC1 tầng 1, WC2 + WC3 tầng 2' },
  ab4: { img: 'ab4', w: 1560, h: 1170, note: 'Tường sơn ngoài nhà (tô đỏ); hạng mục gồm cả sơn trong nhà' },
  ab5: { img: 'ab5-a', imgB: 'ab5-b', w: 2720, h: 1530, note: 'A: lan can kính · B: song đứng sắt hộp sơn tĩnh điện' },
  ab6: { img: 'ab6', w: 1720, h: 1670, note: 'Vùng chống thấm (tô đỏ): WC tầng 2, ban công, sân thượng, sân phơi, sân mái' },
};
const ci = p.estimate.choiceItems;
for (const c of ci.items) c.visual = V[c.id];
ci.visualNote = 'A9d: ab1–4, ab6 chụp từ mô hình SketchUp; ab5-a/b làm bằng AI từ ảnh SketchUp. public/anh/phuong-an/<img>-<600|1200>.webp.';
p.colorSchemes.imageDir = ci.visualDir;
p.colorSchemes.items.forEach((s, i) => { s.image = { img: `pa${i + 1}`, w: 2720, h: 1530 }; });
p.schemaVersion = '2.11'; p.meta.session = 'A9d'; p.meta.updatedAt = '2026-12-28';
if (!p.meta.changelog.some(c => c.session === 'A9d')) p.meta.changelog.push({ session: 'A9d', date: '2026-12-28', text: 'v2.11: thay hết ảnh tạm trang Phương án A/B (ab1–4, ab6 từ mô hình SketchUp; ab5 làm bằng AI từ ảnh SketchUp); thêm ảnh 3 phương án phối màu (pa1–pa3). Số liệu không đổi.' });
fs.writeFileSync(f, JSON.stringify(p));
