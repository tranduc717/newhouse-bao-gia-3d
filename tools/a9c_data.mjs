// A9c: project.json 2.5 → 2.6 — 12 ảnh tiến độ mới + 5 ảnh từ trên cao (gallery.progress)
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url), p = JSON.parse(fs.readFileSync(f, 'utf8'));
const top = id => ({ top: `${id}-can` });
const I = [
  [1, '1A', 0, 'Lô đất còn cỏ, bốn cọc mốc ranh'], [1, '1B', 2, 'Dọn mặt bằng, định vị tim trục, lán trại, tập kết vật tư'],
  [2, '2A', 6, 'Đào xong hố móng'], [2, '2B', 18, 'Móng băng, tường bó nền; bể tự hoại và hố ga chưa đậy nắp'], [2, '2C', 20, 'Lấp đất, đậy nắp bể tự hoại và hố ga, đắp cát nền'],
  [3, '3', 38, 'Cột tầng 1, đổ xong sàn tầng 2'], [4, '4', 55, 'Cột tầng 2, đổ xong sàn tầng tum'], [5, '5', 70, 'Đổ xong sàn mái, xây xong tường tầng 1'],
  [6, '6', 88, 'Tô xong tường tầng 1, tầng 2; tường tum đã xây'], [7, '7', 105, 'Tô xong tầng tum; chống thấm, ốp lát'],
  [8, '8', 122, 'Sơn nước, lắp cửa, lan can, mái che, bồn nước'], [9, '9', 135, 'Hoàn thành, bàn giao nhà'],
].map(([stage, label, day, caption]) => { const id = `dot-${label.toLowerCase()}`; return { stage, id, label, day, caption, ...(stage <= 2 ? top(id) : {}) }; });
p.gallery.progress = { note: 'Ảnh minh họa làm bằng AI từ mô hình SketchUp (NHA-DAI-NGA_TIENDO.skp), soát khớp mô hình 24/12/2026. 12 ảnh trùng khung; ảnh cuối mỗi đợt = lúc đạt mốc. top = cùng lúc đó nhìn từ trên cao (đợt 1–2). done = ảnh hiện khi chưa chọn đợt.', dir: 'anh/tien-do/', w: 1200, h: 675, widths: [600, 1200], items: I, done: 'dot-9' };
p.schemaVersion = '2.6'; p.meta.session = 'A9c'; p.meta.updatedAt = '2026-12-24';
p.meta.changelog.push({ session: 'A9c', date: '2026-12-24', text: 'v2.6: 12 ảnh tiến độ mới thay 9 ảnh tạm (đợt 1: 1A, 1B; đợt 2: 2A, 2B, 2C) + 5 ảnh từ trên cao cho đợt 1–2. Số liệu không đổi.' });
fs.writeFileSync(f, JSON.stringify(p));
