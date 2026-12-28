// A11: project.json 2.9 → 2.10 (Báo giá nhanh, 4 gói vật tư, điều khoản + bảo mật). Chạy: node tools/a11_data.mjs && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url), p = JSON.parse(fs.readFileSync(f, 'utf8'));
if (p.schemaVersion !== '2.9') throw new Error(`cần 2.9, đang ${p.schemaVersion}`);
p.schemaVersion = '2.10'; p.meta.updatedAt = '2026-12-28'; p.meta.session = 'A11';
p.meta.changelog.push({ session: 'A11', date: '2026-12-28', text: 'v2.10: quickQuote (đơn giá/m² 4 gói 6,0 / 6,2 / 6,6 / 7,1 tr, hệ số móng, mái, bảng hãng theo gói — anh duyệt 28/12); điều khoản + bảo mật nêu trang Báo giá nhanh. Số liệu nhà Phạm Như Hiền không đổi.' });
p.quickQuote = {
  disclaimer: 'Giá tham khảo, giá chính thức theo hợp đồng.',
  rangePercent: 10,
  noteInternal: 'Anh duyệt 28/12/2026. Đơn giá = (giá HĐ + chênh báo giá A/B theo pick) ÷ diện tích quy đổi nhà mẫu theo sample; check kiểm lệch ≤ 0,06 tr/m².',
  limits: { width: [3, 20], length: [5, 40], floors: [1, 5], tumPercent: [10, 100] },
  sample: { width: 5, length: 19.4, floors: 2, tum: true, tumPercent: 30, foundation: 'bang', roof: 'btct', pack: 'kha' },
  foundations: [
    { id: 'don', name: 'Móng đơn', percent: 30 },
    { id: 'bang', name: 'Móng băng', percent: 50 },
    { id: 'coc', name: 'Móng cọc', percent: 50, note: 'Chưa gồm cọc và công ép cọc' },
    { id: 'be', name: 'Móng bè', percent: 70 },
  ],
  roofs: [
    { id: 'btct', name: 'Bê tông', percent: 50 },
    { id: 'ton', name: 'Tôn', percent: 30 },
    { id: 'ngoi-keo', name: 'Ngói vì kèo', percent: 70 },
    { id: 'btct-ngoi', name: 'Bê tông dán ngói', percent: 100 },
  ],
  packs: [
    { id: 'tiet-kiem', name: 'Tiết kiệm', price: 6000000, pick: { ab1: 'A', ab2: 0, ab3: 'A', ab4: 0, ab5: 0, ab6: 0 } },
    { id: 'tieu-chuan', name: 'Tiêu chuẩn', price: 6200000, pick: { ab1: 'A', ab2: 1, ab3: 'A', ab4: 1, ab5: 0, ab6: 1 } },
    { id: 'kha', name: 'Khá', price: 6600000, note: 'Vật tư như nhà mẫu', pick: { ab1: 'A', ab2: 'A', ab3: 'A', ab4: 'A', ab5: 'A', ab6: 'A' } },
    { id: 'cao-cap', name: 'Cao cấp', price: 7100000, pick: { ab1: 2, ab2: 'A', ab3: 2, ab4: 'A', ab5: 2, ab6: 'A' } },
  ],
  brands: [
    { id: 'ab1', name: 'Gạch lát 800×800', values: ['Viglacera', 'Viglacera', 'Viglacera', 'Nhập Tây Ban Nha'] },
    { id: 'ab2', name: 'Cửa nhôm kính', values: ['Nhôm Việt Pháp hệ 4400', 'Topal Prima (Austdoor)', 'Xingfa nhập tem đỏ', 'Xingfa nhập tem đỏ'] },
    { id: 'ab3', name: 'Thiết bị vệ sinh', values: ['Inax / Caesar', 'Inax / Caesar', 'Inax / Caesar', 'Toto (bồn cầu MS625DT8)'] },
    { id: 'ab4', name: 'Sơn nước', values: ['Dulux, không bả', 'Dulux, 2 lớp bả', 'Jotun, có bả', 'Jotun, có bả'] },
    { id: 'ab5', name: 'Lan can', values: ['Sắt hộp sơn tĩnh điện', 'Sắt hộp sơn tĩnh điện', 'Kính cường lực 10 mm, tay vịn gỗ', 'Sắt hoa văn CNC sơn tĩnh điện'] },
    { id: 'ab6', name: 'Chống thấm', values: ['Kova CT-11A Plus', 'Kova CT-11A + xi măng', 'Mapei / Sika', 'Mapei / Sika'] },
  ],
  brandsNote: 'Có thể thay bằng vật tư tương đương khi chủ nhà duyệt trước. Phần thô, điện, nước như nhau ở cả 4 gói.',
  included: ['Phần thô và hoàn thiện', 'Điện, nước, thiết bị vệ sinh theo gói', 'Cổng, tường rào, mái che ở mức như nhà mẫu', 'Bản vẽ thiết kế khi nhận thi công trọn gói'],
  excluded: ['VAT', 'Cọc và ép cọc, xử lý nền yếu', 'Phá dỡ nhà cũ, thang máy', 'Máy điều hòa, nội thất rời', 'Xin phép, hoàn công'],
};
const L = p.legal; L.updatedAt = '2026-12-28';
const part = (a, h) => { const x = a.find(y => y.h === h); if (!x) throw new Error(h); return x; };
part(L.terms, 'Giá trên trang').t.push('Trang Báo giá nhanh nhân diện tích quy đổi với đơn giá mỗi m² của gói vật tư, cho khoảng giá ±10%, chưa gồm VAT. Đây là giá tham khảo, giá chính thức theo hợp đồng sau khi khảo sát và lập dự toán.');
L.terms.splice(2, 0, { h: 'Tra cứu cấp phối', t: ['Số liệu cấp phối bê tông, vữa trích từ Phụ lục VII Thông tư 38/2026/TT-BXD để tham khảo. Cấp phối dùng cho công trình theo thiết kế và kết quả thí nghiệm vật liệu tại chỗ.'] });
const n = part(L.privacy, 'Thông tin NEW HOUSE nhận');
n.t[0] = n.t[0].replace('ở form Liên hệ', 'ở form Liên hệ hoặc form Báo giá nhanh');
n.t.splice(1, 0, 'Form Báo giá nhanh gửi kèm kích thước nhà, số tầng, loại móng, mái, gói vật tư và khoảng giá đang xem.');
fs.writeFileSync(f, JSON.stringify(p));
