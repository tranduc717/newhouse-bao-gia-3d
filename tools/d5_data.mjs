// Phiên D5: project.json 1.9 → 2.0
// (1) settings.showNormEstimate = true + khối normEstimate (đọc src/data/d3_du_toan_dinh_muc.json = Project D3/D3_du_toan_dinh_muc.json, schema D3-1.5)
// (2) Việc 17: KL dòng C, D theo K8 (D3 viec17.dong), giữ đơn giá HĐ, thêm dòng "Điều chỉnh khối lượng — giá trọn gói giữ nguyên" cuối C và D
// (3) Anh chốt 06/12: phối màu PA1 (s1) mặc định; có xin GPXD (đã hỏi UBND phường); Zalo đã xác nhận 03/12
// Chạy: node tools/d5_data.mjs src/data/project.json src/data/d3_du_toan_dinh_muc.json && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const [path, d3path] = process.argv.slice(2);
const p = JSON.parse(fs.readFileSync(path, 'utf8'));
const d3 = JSON.parse(fs.readFileSync(d3path, 'utf8'));
if (p.schemaVersion !== '1.9') throw new Error(`Cần project.json 1.9, đang là ${p.schemaVersion}`);
if (d3.schema !== 'D3-1.5') throw new Error(`Cần D3-1.5, đang là ${d3.schema}`);
const fail = m => { throw new Error(m); };

p.schemaVersion = '2.0';
p.meta.updatedAt = '2026-12-07';
p.meta.session = 'D5';
p.meta.changelog.push({ session: 'D5', date: '2026-12-07', text: 'v2.0: bật dự toán định mức tham khảo (settings.showNormEstimate, normEstimate đọc D3-1.5: Gxd + dự phòng 1.979.725.899 = 93,3% giá HĐ); việc 17: KL dòng C, D theo K8 (giữ đơn giá HĐ, C.9 giữ m² sàn), thêm dòng điều chỉnh C.ĐC +28.840.990 và D.ĐC +1.145.705 → tổng 2.122.887.750, giá HĐ không đổi; A/B tính theo KL K8; phối màu PA1 (s1) đã chốt 06/12; xin phép: đã hỏi UBND phường 06/12 — phải xin GPXD; Zalo đã xác nhận 03/12' });

// ───────── (1) Dự toán định mức
p.settings.showNormEstimate = true;
p.settings.showNormEstimateNote = 'Bật từ D5 (07/12/2026): khung "Dự toán định mức tham khảo" ở trang Dự toán + Tổng quan, đọc src/data/d3_du_toan_dinh_muc.json (= Project D3/D3_du_toan_dinh_muc.json, schema D3-1.5). Cập nhật D3 thì chép đè file này rồi npm run check.';
p.normEstimate = {
  file: 'src/data/d3_du_toan_dinh_muc.json', schema: d3.schema, date: d3.ngay, source: 'Project D3/D3_du_toan_dinh_muc.json (phiên D3.5)',
  compareBasis: 'Từng mục B–F: thành tiền HĐ (trọn gói) so với GXDTT định mức (đã gồm chi phí chung, thu nhập chịu thuế tính trước; chưa gồm nhà tạm, dự phòng, VAT). Tổng: Gxd + dự phòng so với giá HĐ.',
};

// ───────── (2) Việc 17
const v17 = Object.fromEntries(d3.viec17.dong.map(r => [r[0], Object.fromEntries(d3.viec17.cotDong.map((c, i) => [c, r[i]]))]));
const secs = Object.fromEntries(p.estimate.sections.map(s => [s.code, s]));
const itemsOf = s => s.groups ? s.groups.flatMap(g => g.items) : s.items;
const sum = a => a.reduce((x, y) => x + y, 0);
const chenh = { C: 0, D: 0 };
for (const sc of ['C', 'D']) for (const it of itemsOf(secs[sc])) {
  const r = v17[it.code]; if (!r) continue;
  if (Math.abs(r.klHD - it.qty) > 1e-9 || r.donGiaHD !== it.unitPrice) fail(`${it.code}: KL/đơn giá HĐ khác D3 (${it.qty}/${it.unitPrice} vs ${r.klHD}/${r.donGiaHD})`);
  if (!r.doiKL) { // C.9 sơn: K8 tính m² tường (1.063,166), HĐ tính m² sàn → giữ
    it.qtyNote = `K8: ${String(r.klK8).replace('.', ',')} m² tường sơn — khác đơn vị (HĐ tính theo m² sàn) nên giữ ${it.qty} m² sàn`;
    continue;
  }
  const amount = it.amount + r.chenhThanhTien;
  const exact = Math.abs(r.klK8 * it.unitPrice - amount) < 0.5;
  it.qtyContract = it.qty; it.amountContract = it.amount;
  it.qty = exact ? r.klK8 : amount / it.unitPrice; it.amount = amount; it.qtySource = 'K8';
  if (Math.abs(it.qty - r.klK8) > 0.001) fail(`${it.code}: KL ${it.qty} lệch K8 ${r.klK8}`);
  chenh[sc] += r.chenhThanhTien;
}
for (const sc of ['C', 'D']) if (-chenh[sc] !== d3.viec17.dieuChinh[sc]) fail(`Σ chênh ${sc} ${chenh[sc]} ≠ −${d3.viec17.dieuChinh[sc]}`);
const adjNote = 'Khối lượng các dòng trên đã cập nhật theo bản vẽ (bóc tách K8), giữ nguyên đơn giá hợp đồng. Dòng này bù phần chênh để giá trọn gói không đổi (anh chốt 02/12 và 03/12/2026 — việc 17).';
const adj = (code, sc) => ({ code, name: 'Điều chỉnh khối lượng — giá trọn gói giữ nguyên', unit: 'khoản', qty: 1, unitPrice: d3.viec17.dieuChinh[sc], amount: d3.viec17.dieuChinh[sc], kind: 'adjust', note: adjNote });
// C: sau C.14; C.14 (vật liệu phụ 3%) giữ cơ sở 495.275.000 = Σ C.1–C.12 theo KL HĐ
const c14 = secs.C.items.find(i => i.code === 'C.14');
c14.note = '3% × 495.275.000 = Σ thành tiền C.1–C.12 theo khối lượng hợp đồng (giá trọn gói) — giữ nguyên khi cập nhật KL theo bản vẽ; bảng gốc không gồm Conwood C.13';
secs.C.items.push(adj('C.ĐC', 'C'));
// D: nhóm riêng cuối mục D
for (const g of secs.D.groups) g.subtotal = sum(g.items.map(i => i.amount));
secs.D.groups.push({ code: 'D.ĐC', name: 'Điều chỉnh khối lượng', subtotal: d3.viec17.dieuChinh.D, items: [adj('D.ĐC', 'D')] });
for (const sc of ['C', 'D']) { const s = sum(itemsOf(secs[sc]).map(i => i.amount)); if (s !== secs[sc].subtotal) fail(`Mục ${sc} ${s} ≠ ${secs[sc].subtotal}`); }
secs.C.note = 'Khối lượng theo bản vẽ (K8) – đơn giá hợp đồng – chủng loại thực tế; dòng C.ĐC giữ giá trọn gói';
secs.D.note = 'Số lượng theo bản vẽ điện, nước (K7/K8) – đơn giá hợp đồng; dòng D.ĐC giữ giá trọn gói';
p.estimate.quantityUpdate = {
  session: 'D5', date: '2026-12-07', source: 'K8/KL_K8.json → doi_chieu (K8 v1.1); D3/D3_du_toan_dinh_muc.json → viec17',
  rule: d3.viec17.cach, adjustments: { 'C.ĐC': d3.viec17.dieuChinh.C, 'D.ĐC': d3.viec17.dieuChinh.D },
  keep: 'C.9 sơn giữ 215 m² sàn (K8 tính m² tường, khác đơn vị); C.14 vật liệu phụ giữ 3% × 495.275.000 (KL HĐ); dòng có qtyContract/amountContract = KL, thành tiền theo HĐ gốc',
  why: 'Không đổi đơn giá vì có dòng sẽ vô lý (D.E.8 0,27 cuộn → 16,4 tr/cuộn).',
};
p.estimate.adjustments.push({ code: 'Việc 17', delta: 0, text: `KL dòng C, D theo bản vẽ (K8), giữ đơn giá HĐ; C.ĐC +${d3.viec17.dieuChinh.C.toLocaleString('vi-VN')} và D.ĐC +${d3.viec17.dieuChinh.D.toLocaleString('vi-VN')} giữ nguyên tổng (D5, 07/12/2026)` });

// A/B: KL theo dòng dự toán mới
const line = Object.fromEntries(p.estimate.sections.flatMap(itemsOf).map(i => [i.code, i]));
const ci = p.estimate.choiceItems; const vi = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
for (const c of ci.items) {
  const ls = c.lines.map(l => line[l]);
  if (!ls.some(l => l.qtySource && l.qty !== l.qtyContract)) continue;
  if (ls.length !== 1) fail(`${c.id}: nhiều dòng`);
  c.qtyContract = c.qty; c.qty = ls[0].qty;
  c.qtyLabel = `${vi(c.qty)} ${c.unit === 'md' ? 'm' : c.unit === 'm2' ? 'm²' : c.unit} (theo bản vẽ; HĐ ${vi(c.qtyContract)})`;
  c.optionA.amount = ls[0].amount;
  for (const q of c.quotes) { q.amount = Math.round(c.qty * q.unitPrice); q.delta = q.amount - c.optionA.amount; }
  const d = c.quotes[c.defaultQuote]; c.optionB.amount = d.amount; c.optionB.delta = d.delta;
}
ci.totals.optionA = sum(ci.items.map(c => c.optionA.amount));
ci.totals.optionBDefault = sum(ci.items.map(c => c.quotes[c.defaultQuote].amount));
ci.totals.delta = ci.totals.optionBDefault - ci.totals.optionA;
ci.qtyNote = 'Từ D5: chênh A/B tính theo khối lượng bản vẽ (K8) của dòng dự toán; vật liệu phụ C.14, D.W.11 tính theo chênh lệch dòng.';

// ───────── (3) Anh chốt 06/12
const cs = p.colorSchemes;
cs.default = 's1'; cs.chosen = 's1'; cs.chosenAt = '2026-12-06';
cs.chosenNote = 'NEW HOUSE chốt phương án 1 (Hiện đại trắng – ghi) cho công trình này ngày 06/12/2026; chủ nhà vẫn xem được cả 3 phương án.';
const pm = p.permit;
pm.required = true;
pm.confirmed = { date: '2026-12-06', by: 'UBND phường Ngũ Hành Sơn', text: 'Đã hỏi UBND phường Ngũ Hành Sơn (06/12/2026): công trình phải xin giấy phép xây dựng.' };
pm.verifyNote = 'NEW HOUSE đã hỏi UBND phường Ngũ Hành Sơn (06/12/2026): công trình phải xin giấy phép xây dựng. Hồ sơ cụ thể theo yêu cầu của UBND phường tại thời điểm nộp.';
p.contact.zaloStatus = 'Đã xác nhận 03/12/2026 (Zalo cùng số điện thoại)';

fs.writeFileSync(path, JSON.stringify(p, null, 1) + '\n');
console.log('D5 ok · C', chenh.C, '· D', chenh.D, '· A/B ΣA', ci.totals.optionA, 'ΣB', ci.totals.optionBDefault);
