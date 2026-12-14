// Kiểm cộng project.json: dòng, tiểu mục, tổng, HĐ, 9 đợt, zones3d, tiến độ, A/B, phối màu, hồ sơ, xin phép, 4 HĐ (A7), việc 17 + dự toán định mức (D5)
import fs from 'node:fs';
const p = JSON.parse(fs.readFileSync(new URL('../src/data/project.json', import.meta.url)));
const errs = []; let lines = 0;
const signedVN = n => (n > 0 ? '+' : '') + n.toLocaleString('vi-VN');
const eq = (a, b, m) => { if (Math.round(a) !== Math.round(b)) errs.push(`${m}: ${a} ≠ ${b}`); };
const codes = new Set();
const items = (arr, label) => { let s = 0; for (const it of arr) { lines++; codes.add(it.code);
  if (it.unit !== '%' ) eq(it.qty * it.unitPrice, it.amount, `${it.code} KL×ĐG`); else eq(it.qty * it.base, it.amount, `${it.code} %`);
  if (it.qtyContract !== undefined) eq(it.qtyContract * it.unitPrice, it.amountContract, `${it.code} KL HĐ×ĐG`);
  s += it.amount; } return s; };
let total = 0;
for (const sec of p.estimate.sections) {
  let s = 0;
  if (sec.groups) for (const g of sec.groups) { const gs = items(g.items); eq(gs, g.subtotal, g.code); s += gs; }
  else s = items(sec.items);
  eq(s, sec.subtotal, sec.code);
  if (sec.includedInTotal !== false) total += s;
}
eq(total, p.estimate.total, 'Tổng B–F');
eq(Math.round(total / 1e5) * 1e5, p.estimate.contractValueRounded, 'Làm tròn HĐ');
eq(p.contract.value, p.estimate.contractValueRounded, 'contract.value');
eq(p.contract.estimateTotal, p.estimate.total, 'contract.estimateTotal');
const ps = p.paymentSchedule; eq(ps.base, p.contract.value, 'base đợt');
let sp = 0, pc = 0; for (const s of ps.stages) { eq(ps.base * s.percent / 100, s.amount, `Đợt ${s.stage}`); sp += s.amount; pc += s.percent; }
eq(ps.base * ps.retention.percent / 100, ps.retention.amount, 'Giữ lại');
eq(sp + ps.retention.amount, ps.base, 'Σ đợt + giữ lại'); eq(pc + ps.retention.percent, 100, 'Σ %');
const roomIds = new Set(p.building.rooms.items.map(r => r.id));
for (const [c, keys] of Object.entries(p.estimate.zones3d.map)) { if (!codes.has(c)) errs.push(`zones3d: không có dòng ${c}`);
  for (const k of keys) if (k.startsWith('room:') && !roomIds.has(k.slice(5))) errs.push(`zones3d ${c}: không có phòng ${k}`); }
if (lines !== 61) errs.push(`Số dòng ${lines} ≠ 61 (59 + C.ĐC + D.ĐC)`);
// ── Tiến độ (A5)
const sc = p.schedule; const LV = new Set(['T1', 'T2', 'Tum', 'Mai']);
if (sc.durationDays !== p.contract.durationDays) errs.push(`schedule.durationDays ${sc.durationDays} ≠ contract ${p.contract.durationDays}`);
if (sc.weeks * 7 < sc.durationDays) errs.push('schedule.weeks × 7 < durationDays');
if (sc.milestones.length !== ps.stages.length) errs.push('Số mốc ≠ số đợt');
sc.milestones.forEach((m, i) => { if (m.stage !== i + 1) errs.push(`Mốc ${i + 1} sai số đợt`); if (i && m.day <= sc.milestones[i - 1].day) errs.push(`Mốc ${m.stage} không tăng dần`); });
if (sc.milestones.at(-1).day !== sc.durationDays) errs.push('Mốc cuối ≠ ngày cuối');
const stageOf = t => sc.milestones.find(m => m.day >= t.end)?.stage;
const perStage = {}; const ids = new Set();
for (const t of sc.tasks) {
  if (ids.has(t.id)) errs.push(`Trùng id ${t.id}`); ids.add(t.id);
  if (!(t.start >= 1 && t.start <= t.end && t.end <= sc.durationDays)) errs.push(`${t.id}: ngày ${t.start}–${t.end} sai`);
  perStage[stageOf(t)] = (perStage[stageOf(t)] ?? 0) + 1;
  for (const k of t.zones) { const [base, lv] = k.split('@');
    if (k === 'all') continue;
    if (lv && !LV.has(lv)) errs.push(`${t.id}: tầng ${lv}`);
    if (base.startsWith('room:') && !roomIds.has(base.slice(5))) errs.push(`${t.id}: không có phòng ${base}`);
    if (!/^(room|part|level):/.test(base)) errs.push(`${t.id}: vùng ${k} sai cú pháp`); }
  for (const b of t.builds) { const [, lv] = b.split('@'); if (!LV.has(lv)) errs.push(`${t.id}: builds ${b} thiếu tầng`); }
}
for (const s of ps.stages) if (!perStage[s.stage]) errs.push(`Đợt ${s.stage} không có công việc`);
// ── Phương án A/B (A6)
const ci = p.estimate.choiceItems; const lineMap = {}; const sec_ = c => p.estimate.sections.find(s => s.code === c).subtotal;
for (const sec of p.estimate.sections) for (const it of (sec.groups ? sec.groups.flatMap(g => g.items) : sec.items)) lineMap[it.code] = it;
let sumA = 0, sumB = 0; const abIds = new Set();
if (ci.items.length !== 6) errs.push(`A/B: ${ci.items.length} hạng mục ≠ 6`);
for (const c of ci.items) {
  if (abIds.has(c.id)) errs.push(`A/B trùng id ${c.id}`); abIds.add(c.id);
  let a = 0; for (const l of c.lines) { const it = lineMap[l]; if (!it) { errs.push(`${c.id}: không có dòng ${l}`); continue; } a += it.amount; if (it.choiceItem !== c.id) errs.push(`${c.id}: dòng ${l} thiếu choiceItem`); }
  eq(a, c.optionA.amount, `${c.id} A = Σ dòng`);
  if (c.optionA.unitPrice) eq(c.qty * c.optionA.unitPrice, c.optionA.amount, `${c.id} A KL×ĐG`);
  if (c.quotes.length !== 3) errs.push(`${c.id}: ${c.quotes.length} báo giá ≠ 3`);
  c.quotes.forEach((q, i) => { eq(c.qty * q.unitPrice, q.amount, `${c.id} báo giá ${i + 1} KL×ĐG`); eq(q.amount - c.optionA.amount, q.delta, `${c.id} báo giá ${i + 1} chênh`); });
  const def = c.quotes.map((q, i) => q.default ? i : -1).filter(i => i >= 0);
  if (def.length !== 1 || def[0] !== c.defaultQuote) errs.push(`${c.id}: báo giá mặc định ${def} ≠ ${c.defaultQuote}`);
  const d = c.quotes[c.defaultQuote]; eq(d.amount, c.optionB.amount, `${c.id} optionB = báo giá mặc định`); eq(d.delta, c.optionB.delta, `${c.id} optionB chênh`);
  if (c.selected !== 'A') errs.push(`${c.id}: selected phải là A (giá HĐ theo A)`);
  for (const k of c.view3d?.zones ?? []) if (k.startsWith('room:') && !roomIds.has(k.slice(5))) errs.push(`${c.id}: không có phòng ${k}`);
  sumA += c.optionA.amount; sumB += d.amount;
}
for (const it of Object.values(lineMap)) if (it.choiceItem && !abIds.has(it.choiceItem)) errs.push(`${it.code}: choiceItem ${it.choiceItem} không có`);
eq(sumA, ci.totals.optionA, 'ΣA'); eq(sumB, ci.totals.optionBDefault, 'ΣB'); eq(sumB - sumA, ci.totals.delta, 'Σ chênh');
for (const [l, r] of Object.entries(ci.auxRule.lines)) { const it = lineMap[l]; if (!it) errs.push(`auxRule: không có ${l}`); else if (Math.abs(it.qty - r.rate) > 1e-9) errs.push(`auxRule ${l}: tỷ lệ ${r.rate} ≠ ${it.qty}`);
  if (it) { const base = r.of.reduce((s, c) => s + (lineMap[c]?.amountContract ?? lineMap[c]?.amount ?? NaN), 0); eq(base, it.base, `auxRule ${l} cơ sở (KL HĐ)`); } }
// giá B quy về chưa VAT (A6b): unitPrice = unitPriceGross ÷ (1 + r), làm tròn 100 đ
const vr = ci.priceVat.ratePercent / 100;
for (const c of ci.items) c.quotes.forEach((q, i) => { const want = Math.round(q.unitPriceGross / (1 + vr) / 100) * 100; if (want !== q.unitPrice) errs.push(`${c.id} báo giá ${i + 1}: chưa VAT ${q.unitPrice} ≠ ${want}`); });
// ── Phối màu (A6b)
const MATS = new Set(['concrete', 'beam', 'footing', 'wall', 'wallExt', 'accent', 'facade', 'glass', 'frame', 'granite', 'wood', 'floor', 'tile', 'ton', 'poly', 'steel', 'conwood', 'furniture', 'fabric', 'alu', 'inox']);
const csch = p.colorSchemes; const hexOk = h => /^#[0-9A-Fa-f]{6}$/.test(h);
if (csch.items.length !== 3) errs.push(`Phối màu: ${csch.items.length} phương án ≠ 3`);
if (!csch.items.some(s => s.id === csch.default)) errs.push('Phối màu: default không có');
const needMat = ['wallExt', 'accent', 'facade', 'wall', 'frame', 'wood', 'granite', 'steel', 'alu', 'conwood', 'ton', 'floor', 'tile'];
for (const s of [{ id: 'common', items: csch.common }, ...csch.items]) {
  const mats = new Set();
  for (const it of s.items) { if (!hexOk(it.hex)) errs.push(`${s.id} ${it.part}: hex ${it.hex}`);
    for (const m of it.mat) { if (!MATS.has(m)) errs.push(`${s.id} ${it.part}: mat ${m}`); if (mats.has(m)) errs.push(`${s.id}: mat ${m} gán 2 lần`); mats.add(m); }
    for (const r of it.rooms) if (!roomIds.has(r)) errs.push(`${s.id} ${it.part}: không có phòng ${r}`); }
  if (s.id !== 'common') for (const m of needMat) if (!mats.has(m)) errs.push(`${s.id}: thiếu màu cho ${m}`);
}

// ── Hồ sơ, xin phép, hợp đồng, liên hệ (A7)
const dd = p.designDocs; const nSheets = dd.sets.reduce((a, s) => a + s.sheets.length, 0);
if (nSheets !== 83) errs.push(`designDocs: ${nSheets} bản vẽ ≠ 83`);
for (const s of dd.sets) s.sheets.forEach((b, i) => { if (!b.no.startsWith(s.code + '-')) errs.push(`designDocs ${s.code}: ${b.no}`); if (Number(b.no.split('-')[1]) !== i + 1) errs.push(`designDocs ${b.no}: sai thứ tự`); });
eq(dd.free.qty * dd.free.unitPrice, dd.free.amount, 'Thiết kế 215 × 140.000'); eq(dd.free.amount, lineMap['A'].amount, 'Thiết kế = dòng A');
const pm = p.permit; if (!pm.required) errs.push('permit.required phải true (KE_HOACH mục 2)');
pm.steps.forEach(s => { if (!(s.start <= s.end)) errs.push(`permit ${s.id}: ngày ${s.start}–${s.end}`); if (!['A', 'B', 'AB', 'CQ'].includes(s.who)) errs.push(`permit ${s.id}: who ${s.who}`); });
const sp2 = pm.steps.find(s => s.id === 'p2'), sp4 = pm.steps.find(s => s.id === 'p4'), sp7 = pm.steps.find(s => s.id === 'p7');
if (sp2.end - sp2.start + 1 !== 10) errs.push('permit p2 ≠ 10 ngày (PL4 mục 1)');
if (sp4.end - sp4.start + 1 !== 5) errs.push('permit p4 ≠ 05 ngày (PL4 mục 2)');
if (sp7.end - sp4.start + 1 !== 20) errs.push('permit p7 ≠ 20 ngày từ duyệt phương án (PL4 mục 3)');
const ct = p.contracts; const cIds = ct.items.map(c => c.id);
if (ct.items.length !== 4) errs.push(`contracts: ${ct.items.length} ≠ 4`);
const r10 = x => Math.round(x * ct.vatRateContract / 100 * 10) / 10;
for (const c of ct.items) {
  const sb = c.breakdown.reduce((a, b) => a + b.amount, 0); eq(sb, c.base, `${c.id} Σ cơ cấu = giá`);
  const vatBase = c.id === 'chia-khoa' ? c.base - pm.service.amount : c.base;
  eq(r10(vatBase), c.vat, `${c.id} VAT 10%`); eq(c.base + c.vat, c.gross, `${c.id} sau VAT`);
  const pay = c.payments;
  if (!pay.byQuantity || pay.stages[0].amount !== null) {
    const stBase = c.id === 'chia-khoa' ? p.contract.value : c.base;
    let sa = 0, sp = 0; pay.stages.forEach((s, i) => { eq(stBase * s.percent / 100, s.amount, `${c.id} đợt ${i + 1}`); sa += s.amount; sp += s.percent; });
    eq(stBase * pay.retention.percent / 100, pay.retention.amount, `${c.id} giữ lại`);
    eq(sp + pay.retention.percent, 100, `${c.id} Σ %`); eq(sa + pay.retention.amount + (pay.pre ?? []).reduce((a, x) => a + x.amount, 0), c.base, `${c.id} Σ đợt = giá`);
  } else eq(c.base * 0.1, pay.advanceAmount, `${c.id} tạm ứng 10%`);
  if (!fs.existsSync(new URL(`../public/${c.doc}`, import.meta.url))) errs.push(`${c.id}: thiếu ${c.doc}`);
  else { const md = fs.readFileSync(new URL(`../public/${c.doc}`, import.meta.url), 'utf8');
    if (!md.includes('XXXXX')) errs.push(`${c.doc}: không thấy tên chủ nhà đã ẩn XXXXX`);
    for (const m of md.match(/\d[\d .]{7,}\d/g) ?? []) { const d = m.replace(/[ .]/g, ''); if (d.length >= 9 && d !== '0908652469' && !/^(\d{1,3}\.)+\d{3}$/.test(m.trim())) errs.push(`${c.doc}: số lạ ${m}`); }
    if (/thửa|tờ bản đồ/i.test(md)) errs.push(`${c.doc}: có số thửa/tờ`); }
}
const tg = ct.items.find(c => c.id === 'tron-goi'); eq(tg.base, p.contract.value, 'HĐ trọn gói = contract.value');
tg.payments.stages.forEach((s, i) => eq(s.amount, ps.stages[i].amount, `trọn gói đợt ${i + 1} = paymentSchedule`));
const ck = ct.items.find(c => c.id === 'chia-khoa'); eq(ck.base, p.contract.value + pm.service.amount, 'Chìa khóa = thi công + xin phép');
const kt = ct.items.find(c => c.id === 'khoan-tho');
const c10 = lineMap['C.10'].amountContract ?? lineMap['C.10'].amount; // khoán thô chốt theo KL HĐ
eq(kt.base, sec_('B') + c10 + sec_('F'), 'Khoán thô = B + C.10 (KL HĐ) + F');
const own = sec_('C') - c10 + sec_('D') + sec_('E'); eq(kt.base + own, p.estimate.total, 'Khoán thô + phần chủ nhà mua = tổng dự toán');
for (const row of ct.matrix) for (const id of cIds) { const v = row[id]; if (!v || !['A', 'B', 'AB', '-'].includes(v[0])) errs.push(`matrix ${row.item}: ${id}`); }
const fNames = new Set(); for (const f of p.contact.form.fields) { if (fNames.has(f.name)) errs.push(`form trùng ${f.name}`); fNames.add(f.name); }
if (!p.contact.form.fields.some(f => f.required && f.type === 'tel')) errs.push('form thiếu điện thoại bắt buộc');
{ const fm = p.contact.form; if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(fm.endpoint?.url ?? '') || !/^sb_publishable_/.test(fm.endpoint?.publishableKey ?? '')) errs.push('form: thiếu endpoint Supabase hoặc khóa không phải publishable'); if (fm.table !== 'newhouse_leads') errs.push(`form: bảng ${fm.table} khác newhouse_leads (migration T4)`); }
p.process.forEach(s => { if (!s.href) errs.push(`process ${s.step} thiếu href`); });
// ── D5: việc 17 (KL C, D theo K8, giữ đơn giá + giá trọn gói) và dự toán định mức D3
const d3 = JSON.parse(fs.readFileSync(new URL('../src/data/d3_du_toan_dinh_muc.json', import.meta.url)));
if (!p.settings.showNormEstimate) errs.push('settings.showNormEstimate phải true (D5)');
if (d3.schema !== p.normEstimate?.schema || d3.schema !== 'D3-1.5') errs.push(`D3 schema ${d3.schema} ≠ normEstimate ${p.normEstimate?.schema} / D3-1.5`);
eq(d3.tong.hopDong, p.contract.value, 'D3 tong.hopDong = giá HĐ');
for (const r of d3.soHopDong) eq(r.hd, sec_(r.muc), `D3 soHopDong ${r.muc} = mục ${r.muc}`);
eq(d3.soHopDong.reduce((a, r) => a + r.hd, 0), p.estimate.total, 'D3 Σ mục B–F = tổng dự toán');
for (const r of d3.soHopDong) { eq(r.gxdtt - r.hd, r.chenh, `D3 ${r.muc} chênh`); }
eq(d3.tong.Gxd_duPhong - d3.tong.hopDong, d3.tong.chenh_Gxd_duPhong_vs_HD, 'D3 chênh tổng');
if (Math.abs(d3.tong.Gxd_duPhong / d3.tong.hopDong - d3.tong.tyLe_Gxd_duPhong_vs_HD) > 5e-5) errs.push('D3 tỷ lệ Gxd + dự phòng / HĐ');
if (!(d3.tong.Gxd < d3.tong.Gxd_duPhong && d3.tong.Gxd_duPhong < d3.tong.GXDCT)) errs.push('D3: Gxd < Gxd + dự phòng < GXDCT');
if (Math.abs(d3.nhom.reduce((a, n) => a + n.T, 0) - d3.tong.T_dinhMuc) > 10) errs.push('D3 Σ nhóm ≠ T định mức (sai số làm tròn ≤ 10 đ)');
if (Math.abs(d3.tong.VL + d3.tong.NC + d3.tong.M - d3.tong.T_dinhMuc) > 10) errs.push('D3 VL + NC + M ≠ T định mức');
if (!/1213/.test(d3.thamSo.chiSoNamNguon ?? '') || d3.thamSo.chiSoNam !== 1.0529) errs.push('D3 chỉ số năm liền kề phải 1,0529 (QĐ 1213)');
const v17cols = d3.viec17.cotDong; const v17 = d3.viec17.dong.map(r => Object.fromEntries(v17cols.map((c, i) => [c, r[i]])));
const sumCh = { C: 0, D: 0 };
for (const r of v17) { const it = lineMap[r.dong]; if (!it) { errs.push(`việc 17: không có dòng ${r.dong}`); continue; }
  if (it.unitPrice !== r.donGiaHD) errs.push(`${r.dong}: đơn giá đổi ${it.unitPrice} ≠ HĐ ${r.donGiaHD}`);
  if (r.doiKL) { if (it.qtyContract !== r.klHD) errs.push(`${r.dong}: KL HĐ ${it.qtyContract} ≠ ${r.klHD}`); if (Math.abs(it.qty - r.klK8) > 0.001) errs.push(`${r.dong}: KL ${it.qty} ≠ K8 ${r.klK8}`);
    eq(it.amount - it.amountContract, r.chenhThanhTien, `${r.dong} chênh thành tiền`); sumCh[r.dong[0]] += it.amount - it.amountContract; }
  else if (it.qty !== r.klHD || it.qtyContract !== undefined) errs.push(`${r.dong}: phải giữ KL HĐ ${r.klHD} (khác đơn vị)`); }
if (lineMap['C.9'].qty !== 215) errs.push('C.9 phải giữ 215 m² sàn');
for (const sc of ['C', 'D']) { const a = lineMap[`${sc}.ĐC`]; if (!a) { errs.push(`thiếu dòng ${sc}.ĐC`); continue; }
  eq(a.amount, d3.viec17.dieuChinh[sc], `${sc}.ĐC = D3 viec17`); eq(a.amount, -sumCh[sc], `${sc}.ĐC = −Σ chênh KL`); }
const lastC = p.estimate.sections.find(s => s.code === 'C').items.at(-1), lastD = p.estimate.sections.find(s => s.code === 'D').groups.at(-1).items.at(-1);
if (lastC.code !== 'C.ĐC' || lastD.code !== 'D.ĐC') errs.push('Dòng điều chỉnh phải ở cuối mục C, D');
eq(p.estimate.total, 2122887750, 'Tổng dự toán giữ 2.122.887.750'); eq(p.contract.value, 2122900000, 'Giá HĐ giữ 2.122.900.000');
for (const c of ci.items) { const a = c.lines.reduce((s, l) => s + lineMap[l].qty, 0); if (c.lines.length === 1 && Math.abs(a - c.qty) > 1e-9) errs.push(`${c.id}: KL ${c.qty} ≠ dòng ${a}`); }
if (csch.default !== 's1' || csch.chosen !== 's1') errs.push('Phối màu mặc định phải PA1 (s1, anh chốt 06/12)');
if (!pm.confirmed || /hỏi lại|chờ/i.test(pm.verifyNote)) errs.push('permit: phải ghi đã hỏi UBND (06/12), bỏ "hỏi lại/chờ"');
if (/chờ/i.test(p.contact.zaloStatus)) errs.push('contact.zaloStatus còn "chờ"');
console.log(`D5: KL C/D theo K8 ${v17.filter(r => r.doiKL).length} dòng · C.ĐC +${lineMap['C.ĐC']?.amount.toLocaleString('vi-VN')} · D.ĐC +${lineMap['D.ĐC']?.amount.toLocaleString('vi-VN')} · định mức ${d3.schema}: Gxd + dự phòng ${d3.tong.Gxd_duPhong.toLocaleString('vi-VN')} = ${(d3.tong.tyLe_Gxd_duPhong_vs_HD * 100).toFixed(1)}% HĐ`);
console.log(`A7: ${nSheets} bản vẽ · xin phép ${pm.steps.length} bước ≈ ${Math.max(...pm.steps.map(s => s.end))} ngày · HĐ ${ct.items.map(c => `${c.short} ${c.base.toLocaleString('vi-VN')}`).join(' · ')} · phần chủ nhà mua (khoán thô) ${own.toLocaleString('vi-VN')}`);
console.log(`Phối màu: ${csch.items.map(s => `${s.id} ${s.items.length} mục`).join(' · ')} · chung ${csch.common.length} mục`);
const allB = p.estimate.total + sumB - sumA, allBc = Math.round(allB / 1e5) * 1e5;
// T1: chọn hết B + tính lại vật liệu phụ (auxRule.default — như web hiện mặc định), cùng cách lib/choices.ts
const ld = {}; for (const c of ci.items) { const d = c.quotes[c.defaultQuote].amount - c.optionA.amount; for (const l of c.lines) ld[l] = (ld[l] ?? 0) + d * lineMap[l].amount / c.optionA.amount; }
const auxB = ci.auxRule.default ? Object.values(ci.auxRule.lines).reduce((s, r) => s + Math.round(r.rate * r.of.reduce((a, l) => a + (ld[l] ?? 0), 0)), 0) : 0;
const allBaux = allB + auxB, allBauxC = Math.round(allBaux / 1e5) * 1e5;
console.log(`A/B: ${ci.items.length} hạng mục · ΣA ${sumA.toLocaleString('vi-VN')} · ΣB (báo giá mặc định) ${sumB.toLocaleString('vi-VN')} · chênh ${(sumB - sumA).toLocaleString('vi-VN')} → chọn hết B, KHÔNG tính lại VL phụ: tổng ${allB.toLocaleString('vi-VN')}, HĐ tham khảo ${allBc.toLocaleString('vi-VN')} · CÓ tính lại VL phụ (mặc định web) ${signedVN(auxB)}: tổng ${allBaux.toLocaleString('vi-VN')}, HĐ tham khảo ${allBauxC.toLocaleString('vi-VN')}`);
console.log(`Tiến độ: ${sc.tasks.length} công việc · ${sc.milestones.length} mốc · ${sc.durationDays} ngày / ${sc.weeks} tuần · công việc theo đợt ${JSON.stringify(perStage)}`);
console.log(`Dòng: ${lines} · Tổng: ${total.toLocaleString('vi-VN')} · HĐ: ${p.contract.value.toLocaleString('vi-VN')} · Đợt+giữ: ${(sp + ps.retention.amount).toLocaleString('vi-VN')}`);
// ── A8: sa bàn 3D (scene) + ảnh bìa
{
  const sc = p.scene, TYPES = new Set(['giuong', 'tab', 'tu', 'sofa', 'ghe-don', 'ghe-thu-gian', 'tham', 'ban-tra', 'ke-tv', 'ban-an', 'ban-lam-viec', 'ban-tron', 'ban-le', 'bep', 'bep-tu', 'chau-rua', 'tu-lanh', 'bon-cau', 'lavabo', 'vach-tam', 'ban-tho', 'cay-chau', 'gian-phoi']);
  const roomBy = Object.fromEntries(p.building.rooms.items.map(r => [r.id, r]));
  const inside = (r, x, y, tol = 0.06) => x[0] >= r.x[0] - tol && x[1] <= r.x[1] + tol && y[0] >= r.y[0] - tol && y[1] <= r.y[1] + tol && x[0] < x[1] && y[0] < y[1];
  if (!sc) errs.push('Thiếu scene (A8)');
  else {
    if (!['day', 'night'].includes(sc.defaultMode)) errs.push('scene.defaultMode phải là day/night');
    if (!(sc.transition_s > 0 && sc.transition_s <= 1.5)) errs.push('scene.transition_s ngoài 0–1,5 s');
    if (sc.plan.cutHeight_m !== 1.2) errs.push(`scene.plan.cutHeight_m ${sc.plan.cutHeight_m} ≠ 1,2`);
    if (JSON.stringify(sc.plan.levels) !== JSON.stringify(['T1', 'T2', 'Tum'])) errs.push('scene.plan.levels phải là T1, T2, Tum');
    if (sc.context.street !== p.site.street) errs.push('scene.context.street ≠ site.street');
    if (sc.context.plate !== 'NEW HOUSE') errs.push('Biển nhà trên sa bàn chỉ ghi NEW HOUSE');
    if (sc.context.neighbors.length !== 2 || sc.context.neighbors.some(n => n.floors < 2 || n.floors > 3)) errs.push('Cần 2 nhà hàng xóm cao 2–3 tầng');
    let nf = 0;
    for (const [lv, list] of Object.entries(sc.plan.furniture)) for (const it of list) {
      nf++; const r = roomBy[it.room];
      if (!TYPES.has(it.t)) errs.push(`Nội thất ${lv}: loại lạ ${it.t}`);
      if (!r) { errs.push(`Nội thất ${it.t}: không có phòng ${it.room}`); continue; }
      if (r.level !== lv) errs.push(`Nội thất ${it.t} (${it.room}) khai ở tầng ${lv} ≠ ${r.level}`);
      if (!inside(r, it.x, it.y)) errs.push(`Nội thất ${it.t} ra ngoài phòng ${it.room}: x ${it.x} y ${it.y}`);
    }
    const need = ['giuong', 'tu', 'sofa', 'ban-an', 'bep', 'bon-cau', 'lavabo', 'ban-tho'];
    const have = new Set(Object.values(sc.plan.furniture).flat().map(i => i.t));
    for (const t of need) if (!have.has(t)) errs.push(`Thiếu nội thất ${t}`);
    for (const r of p.building.rooms.items) { const f = sc.plan.floorFinish.byRoom[r.id] ?? sc.plan.floorFinish.byKind[r.kind]; if (!f) errs.push(`Phòng ${r.id} chưa có vật liệu sàn`); if (r.kind === 'wet' && f !== 'gach300x600') errs.push(`WC ${r.id} phải lát 300 × 600`); }
    if (sc.yard.car && !inside(roomBy[sc.yard.car.room], sc.yard.car.x, sc.yard.car.y)) errs.push('Xe con không nằm trong sân trước');
    if (JSON.stringify(sc.snapshot.sizes) !== JSON.stringify([[1080, 1920], [1920, 1080]])) errs.push('Ảnh chụp phải 1080 × 1920 và 1920 × 1080');
    console.log(`Sa bàn: nội thất ${nf} món (${Object.entries(sc.plan.furniture).map(([k, v]) => `${k} ${v.length}`).join(' · ')}) · nhà hàng xóm ${sc.context.neighbors.map(n => n.floors + ' tầng').join(', ')} · đường ${sc.context.street}`);
  }
  if (typeof p.overview?.heroImage !== 'string') errs.push('Thiếu overview.heroImage (chuỗi, mặc định trống)');
  if (p.overview?.heroImage && !fs.existsSync(new URL(`../public/${p.overview.heroImage}`, import.meta.url))) errs.push(`Không có ảnh bìa public/${p.overview.heroImage}`);
  if (p.overview?.heroLabel !== 'Ảnh minh họa') errs.push('Ảnh bìa phải ghi nhãn "Ảnh minh họa"');
}
console.log(errs.length ? 'LỖI:\n' + errs.join('\n') : 'ĐẠT: mọi dòng, tiểu mục, tổng, HĐ, 9 đợt, zones3d, tiến độ, phương án A/B, phối màu, hồ sơ, xin phép, 4 hợp đồng, việc 17, dự toán định mức, sa bàn 3D khớp');
process.exit(errs.length ? 1 : 0);
