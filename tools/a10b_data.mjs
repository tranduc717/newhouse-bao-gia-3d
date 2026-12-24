// A10b: project.json 2.6 → 2.7 — ghi chú khách đọc viết lại, bản nội bộ chuyển sang noteInternal/qtyNoteInternal (không đưa lên web: scripts/public-data.mjs)
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url), p = JSON.parse(fs.readFileSync(f, 'utf8'));
if (p.schemaVersion !== '2.6') { console.error(`Cần 2.6, đang ${p.schemaVersion}`); process.exit(1); }
p.schemaVersion = '2.7'; Object.assign(p.meta, { updatedAt: '2026-12-24', session: 'A10b' });
p.meta.changelog.push({ session: 'A10b', date: '2026-12-24', text: 'v2.7: ghi chú nội bộ ẩn khỏi web (…Internal), viết lại cho khách; mẫu HĐ năm 2027, khởi công …/01/2027 (3 mẫu). Số liệu không đổi.' });
let n = 0;
const set = (o, k, v) => { if (!(k in o)) throw new Error('thiếu ' + k); o[k + 'Internal'] = o[k]; if (v === null) delete o[k]; else o[k] = v; n++; };
const items = p.estimate.sections.flatMap(s => s.items ?? s.groups.flatMap(g => g.items)), it = c => items.find(i => i.code === c), sec = c => p.estimate.sections.find(s => s.code === c);
const adj = 'Khối lượng các dòng trên theo bản vẽ, đơn giá theo hợp đồng. Dòng này bù phần chênh để giá trọn gói không đổi.';
set(it('B.II.3'), 'note', 'Lan can sân thượng cao 1 m; tường bao sàn mái cao 0,8 m');
set(it('B.II.6'), 'note', null);
set(sec('C'), 'note', 'Khối lượng theo bản vẽ, đơn giá theo hợp đồng');
set(sec('D'), 'note', 'Số lượng theo bản vẽ điện, nước; đơn giá theo hợp đồng');
set(it('C.9'), 'qtyNote', 'Tính theo m² sàn xây dựng');
set(it('C.14'), 'note', '3% × 495.275.000 (thành tiền C.1–C.12 theo hợp đồng)');
set(it('C.ĐC'), 'note', adj); set(it('D.ĐC'), 'note', adj);
set(it('D.W.11'), 'note', '5% × 60.470.000 (thành tiền D.W.1–D.W.9 theo hợp đồng)');
for (const c of ['D.W.12', 'D.W.13', 'D.W.14', 'E.2', 'E.5']) set(it(c), 'note', null);
const ci = p.estimate.choiceItems;
set(ci.auxRule, 'text', 'Tính lại vật liệu phụ theo lựa chọn: C.14 = 3% các dòng C.1–C.12; D.W.11 = 5% các dòng D.W.1–D.W.9');
set(p.colorSchemes, 'chosenNote', 'NEW HOUSE đề xuất phương án 1 (Hiện đại trắng – ghi) cho công trình này. Chủ nhà xem và chọn được cả 3 phương án.');
set(p.contracts, 'note', p.contracts.note.replace(' (bản P1b 01/12/2026)', ''));
set(p.designDocs, 'note', 'Hồ sơ thiết kế bản vẽ thi công của công trình mẫu (3 bộ, 83 bản vẽ + 3 bìa). Web hiện danh mục; bản vẽ đầy đủ giao cho chủ nhà khi ký hợp đồng.');
set(p.process[0], 'note', 'Nhà nội thành Đà Nẵng phải xin giấy phép xây dựng');
for (const c of p.contracts.items) { c.no = c.no.replace('/2026/', '/2027/'); }
p.normEstimate.public = {
  note: 'Nguồn, giả định viết cho khách đọc; bản đầy đủ có mã phiên ở D3 (nguon, thamSo.giaDinh) không đưa lên web.',
  sources: ['Khối lượng: đo theo bản vẽ kiến trúc, kết cấu, điện nước', 'Định mức: Thông tư 38/2026, Phụ lục II và III',
    'Giá: nhân công QĐ 1394/QĐ-SXD, ca máy QĐ 1393/QĐ-SXD, vật liệu Thông báo 21084/SXD-QLCL của Sở Xây dựng Đà Nẵng (khu vực IIa); vật tư chưa có giá công bố lấy theo báo giá thị trường; hoàn thiện, thiết bị theo đơn giá hợp đồng',
    'Tổng hợp chi phí: Thông tư 36/2026, Phụ lục II và III; quản lý dự án, tư vấn theo Phụ lục VIII Thông tư 38/2026, nhà cấp IV'],
  assumptions: ['Dự phòng khối lượng 3%', 'Chỉ số giá năm liền kề 1,0529 (QĐ 1213/QĐ-SXD, quý III/2026)', 'Đổ đất thừa cách công trình 5 km', 'Một số vật tư phụ lấy giá ước tính, khoảng 0,1% giá vật liệu'],
};
fs.writeFileSync(f, JSON.stringify(p)); console.log('đã đổi', n);
for (const d of ['tron-goi', 'chia-khoa', 'khoan-tho', 'khoan-nc']) {
  const g = new URL(`../public/hop-dong/${d}.md`, import.meta.url);
  fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace(/(ngày \.+ tháng \.+ năm) 2026/g, '$1 2027').replace('Số: ....../2026/', 'Số: ....../2027/').replace('Ngày khởi công: ....../....../2026.', 'Ngày khởi công: ....../01/2027.'));
}
