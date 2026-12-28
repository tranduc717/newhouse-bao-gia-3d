// Kiểm cộng project.json: dòng, tiểu mục, tổng, HĐ, 9 đợt, vị trí dòng, tiến độ, A/B, phối màu, hồ sơ, xin phép, 4 HĐ (A7), việc 17 + dự toán định mức (D5)
import fs from 'node:fs';
import { INTERNAL, publicNorm, publicProject } from './public-data.mjs';
import { quickQuote } from '../src/lib/quickquote.mjs';
import { addDays, dateOfWorkDay, diffDays, inBreak, tetBreaks } from '../src/lib/calendar.mjs';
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
}
for (const s of ps.stages) if (!perStage[s.stage]) errs.push(`Đợt ${s.stage} không có công việc`);
// ── A10: khởi công + nghỉ Tết — mốc không rơi vào dải Tết, đủ 135 ngày thi công, VAT theo ngày hóa đơn
{
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(sc.startDateDefault)) errs.push('schedule.startDateDefault sai dạng ngày');
  if (sc.startDateDefault <= p.meta.updatedAt) errs.push(`Khởi công dự kiến ${sc.startDateDefault} đã qua (dữ liệu ngày ${p.meta.updatedAt})`);
  if (!(Number.isInteger(sc.tetBreakDays) && sc.tetBreakDays >= 0 && sc.tetBreakDays <= 30)) errs.push(`schedule.tetBreakDays ${sc.tetBreakDays} sai`);
  // Mùng 1 Tết (âm lịch VN, UTC+7): sóc 06/02/2027 22:56 · 26/01/2028 22:12 · 13/02/2029 17:31
  const TET = { 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13' };
  for (const [y, d] of Object.entries(TET)) if (!sc.tetDates.some(t => t.date === d)) errs.push(`tetDates thiếu mùng 1 năm ${y}: ${d}`);
  const rateAt = d => p.settings.vat.schedule.find(v => d >= v.validFrom && (v.validTo === null || d <= v.validTo)).ratePercent;
  let n = 0;
  const test = (start, days) => {
    n++; const br = tetBreaks(sc.tetDates, days); let prev = '';
    for (const m of sc.milestones) { const d = dateOfWorkDay(start, m.day, br);
      if (inBreak(d, br)) errs.push(`Khởi công ${start}, nghỉ ${days}: mốc đợt ${m.stage} (${d}) rơi vào nghỉ Tết`);
      if (d <= prev) errs.push(`Khởi công ${start}, nghỉ ${days}: mốc đợt ${m.stage} không tăng dần`); prev = d; }
    let work = 0; for (let d = start; d <= prev; d = addDays(d, 1)) if (!inBreak(d, br)) work++;
    if (work !== sc.durationDays) errs.push(`Khởi công ${start}, nghỉ ${days}: ${work} ngày thi công ≠ ${sc.durationDays}`);
  };
  test(sc.startDateDefault, sc.tetBreakDays);
  for (let d = '2026-12-01'; d <= '2028-12-31'; d = addDays(d, 3)) for (const k of [0, 7, sc.tetBreakDays, 14, 30]) test(d, k);
  // mẫu tính tay: 04/01/2027, nghỉ 10 ngày (03–12/02) → đợt 3 (ngày 38) = 20/02, bàn giao 28/05/2027
  const b10 = tetBreaks(sc.tetDates, 10);
  if (b10[0].from !== '2027-02-03' || b10[0].to !== '2027-02-12') errs.push(`Dải Tết 2027 10 ngày sai: ${b10[0].from}–${b10[0].to}`);
  if (dateOfWorkDay('2027-01-04', 38, b10) !== '2027-02-20' || dateOfWorkDay('2027-01-04', 135, b10) !== '2027-05-28') errs.push('Lùi mốc sau Tết sai mẫu tính tay');
  const br = tetBreaks(sc.tetDates, sc.tetBreakDays), at = k => dateOfWorkDay(sc.startDateDefault, k, br), fin = at(sc.durationDays);
  const vat = ps.stages.reduce((a, s, i) => a + Math.round(s.amount * rateAt(at(sc.milestones[i].day)) / 100), 0) + Math.round(ps.retention.amount * rateAt(fin) / 100);
  console.log(`A10: khởi công ${sc.startDateDefault} · nghỉ Tết ${sc.tetBreakDays} ngày (${br.map(b => `${b.from}→${b.to}`)[0]}) · bàn giao ${fin} (${diffDays(sc.startDateDefault, fin) + 1} ngày lịch) · VAT ${vat.toLocaleString('vi-VN')} → sau VAT ${(ps.base + vat).toLocaleString('vi-VN')} · thử ${n} lịch, không mốc nào rơi vào Tết`);
  // người phụ trách, công trình đã làm, điều khoản
  const ab = p.about; if (p.settings.showPastProjects && !ab.projects.length) errs.push('showPastProjects bật nhưng about.projects rỗng');
  if (ab.photo) for (const w of ab.photo.widths) { const f = new URL(`../public/${ab.photo.dir}${ab.photo.id}-${w}.webp`, import.meta.url); if (!fs.existsSync(f)) errs.push(`Thiếu ảnh người phụ trách ${w}`); else if (fs.statSync(f).size > 120 * 1024) errs.push(`Ảnh người phụ trách ${w} > 120 KB`); }
  if (ab.years !== null && !(Number.isInteger(ab.years) && ab.years > 0)) errs.push('about.years sai');
  if (!p.legal?.terms?.length || !p.legal?.privacy?.length) errs.push('Thiếu điều khoản / bảo mật (legal)');
  if (p.process.some(x => !x.short)) errs.push('process thiếu short');
}
// ── A10b: dữ liệu công khai không còn dấu vết nội bộ; mẫu HĐ năm 2027
{
  let n = 0;
  const walk = (v, path) => { if (typeof v === 'string') { n++; if (INTERNAL.test(v)) errs.push(`Ghi chú nội bộ lọt lên web: ${path} = "${v.slice(0, 90)}" → đổi chữ hoặc đặt khóa …Internal`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`); };
  walk(publicProject(p), 'project');
  walk(publicNorm(JSON.parse(fs.readFileSync(new URL('../src/data/d3_du_toan_dinh_muc.json', import.meta.url), 'utf8'))), 'd3');
  for (const c of p.contracts.items) {
    const md = fs.readFileSync(new URL(`../public/${c.doc}`, import.meta.url), 'utf8');
    if (/năm 2026\b|\.\/2026|Số: \.+\/2026/.test(md) || c.no.includes('/2026/')) errs.push(`${c.id}: mẫu HĐ còn để trống theo năm 2026`);
    if (INTERNAL.test(md)) errs.push(`${c.id}: mẫu HĐ còn ghi chú nội bộ`);
  }
  console.log(`A10b: quét ${n} chuỗi dữ liệu công khai, không còn ghi chú nội bộ`);
}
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
    if (/thửa|tờ bản đồ/i.test(md)) errs.push(`${c.doc}: có số thửa/tờ`);
    // ngày khởi công dự kiến trong mẫu HĐ phải trùng trang Tiến độ (chốt 24/12/2026)
    const kc = md.match(/Ngày khởi công:[^\n]*?dự kiến (\d{2}\/\d{2}\/\d{4})/)?.[1], web = p.schedule.startDateDefault.split('-').reverse().join('/');
    if (kc !== web) errs.push(`${c.doc}: khởi công ${kc ?? 'không ghi'} ≠ trang Tiến độ ${web}`); }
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
// ── T3: địa chỉ web một chỗ, chế độ công khai khớp vercel.json, bảo mật nêu đủ kênh, không lộ khóa
{ const st = p.settings.site, vj = fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'), ht = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  if (!/^https:\/\/[a-z0-9.-]+$/.test(st?.url ?? '')) errs.push('settings.site.url phải dạng https://ten-mien (không có / ở cuối)');
  if (st.indexable === vj.includes('X-Robots-Tag')) errs.push(`settings.site.indexable = ${st.indexable} không khớp X-Robots-Tag trong vercel.json`);
  if (/content="https:|href="https:/.test(ht)) errs.push('index.html ghi cứng địa chỉ web → dùng %SITE_URL%');
  const pv = JSON.stringify(p.legal.privacy) + p.contact.form.consent; for (const k of ['Supabase', 'Vercel', 'Resend', 'Zalo Bot', 'email và Zalo']) if (!pv.includes(k)) errs.push(`Bảo mật thiếu "${k}"`);
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]);
  for (const d of ['../src/', '../supabase/', '../public/hop-dong/']) for (const f of walk(new URL(d, import.meta.url))) if (/\bre_[A-Za-z0-9]{8,}_|\bsb_secret_|\beyJ[A-Za-z0-9_-]{20,}|\b\d{8,}:[A-Za-z0-9_-]{20,}/.test(fs.readFileSync(f, 'utf8'))) errs.push(`Có khóa bí mật trong ${f.pathname}`); }
p.process.forEach(s => { if (!s.href) errs.push(`process ${s.step} thiếu href`); });
// ── D5: việc 17 (KL C, D theo K8, giữ đơn giá + giá trọn gói) và dự toán định mức D3
const d3 = JSON.parse(fs.readFileSync(new URL('../src/data/d3_du_toan_dinh_muc.json', import.meta.url)));
if (!p.settings.showNormEstimate) errs.push('settings.showNormEstimate phải true (D5)');
if (d3.schema !== p.normEstimate?.schema || d3.schema !== 'D3-1.6') errs.push(`D3 schema ${d3.schema} ≠ normEstimate ${p.normEstimate?.schema} / D3-1.6`);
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
// ── A9: thư viện ảnh sa bàn (gallery) + ảnh tĩnh tiến độ, A/B + ảnh bìa; 3D đã gỡ
{
  const g = p.gallery, LIM = 250 * 1024, LIM_S = 120 * 1024;
  const pub = f => new URL(`../public/${f}`, import.meta.url);
  const file = (f, lim, label) => { if (!fs.existsSync(pub(f))) { errs.push(`${label}: thiếu public/${f}`); return 0; } const n = fs.statSync(pub(f)).size; if (n > lim) errs.push(`${label}: public/${f} ${Math.round(n / 1024)} KB > ${Math.round(lim / 1024)} KB`); return n; };
  if (p.scene) errs.push('Còn khối scene (3D đã bỏ ở A9)');
  if (p.estimate.zones3d) errs.push('Còn estimate.zones3d (A9 đổi thành estimate.locations)');
  if (sc.tasks.some(t => 'builds' in t)) errs.push('Còn schedule.tasks[].builds (3D đã bỏ)');
  if (ci.items.some(c => 'view3d' in c)) errs.push('Còn choiceItems[].view3d (A9 đổi thành visual)');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url)));
  for (const d of ['three', '@react-three/fiber', '@react-three/drei', '@types/three']) if (pkg.dependencies?.[d] || pkg.devDependencies?.[d]) errs.push(`package.json còn ${d}`);
  if (!g) errs.push('Thiếu gallery (A9)');
  else {
    if (g.label !== 'Ảnh minh họa') errs.push('gallery.label phải là "Ảnh minh họa"');
    const groups = new Set(g.groups.map(x => x.id)); const ids = new Set(); let bytes = 0;
    if (JSON.stringify(g.groups.map(x => x.name)) !== JSON.stringify(['Sa bàn', 'Phố', 'Mặt bằng', 'Nội thất'])) errs.push('gallery.groups phải là Sa bàn · Phố · Mặt bằng · Nội thất');
    for (const it of g.items) {
      if (ids.has(it.id)) errs.push(`gallery trùng ${it.id}`); ids.add(it.id);
      if (!groups.has(it.group)) errs.push(`gallery ${it.id}: nhóm lạ ${it.group}`);
      if (!it.caption) errs.push(`gallery ${it.id}: thiếu chú thích`);
      if (it.widths.length !== 2 || it.widths[0] !== 800 || it.widths[1] <= 800) errs.push(`gallery ${it.id}: cần 2 cỡ (800 điện thoại + lớn cho máy tính)`);
      for (const w of it.widths) bytes += file(`${g.dir}${it.id}-${w}.webp`, LIM, `Ảnh ${it.id}`);
      file(`${g.dir}${it.id}-320.webp`, 30 * 1024, `Ảnh nhỏ ${it.id}`);
      if (it.level && !LV.has(it.level)) errs.push(`gallery ${it.id}: tầng ${it.level}`);
    }
    if (g.items.length !== 17) errs.push(`gallery ${g.items.length} ảnh ≠ 17`);
    const levels = g.items.filter(i => i.level).map(i => i.level);
    if (JSON.stringify(levels) !== JSON.stringify(['T1', 'T2', 'Tum', 'Mai'])) errs.push(`Ảnh mặt bằng phải đủ T1, T2, Tum, Mái (đang ${levels})`);
    for (const lv of levels) if (!p.building.rooms.items.some(r => r.level === lv && r.kind !== 'stair')) errs.push(`Mặt bằng ${lv}: không có phòng để ghi nhãn`);
    // nhãn phòng nằm trong khung lô trên ảnh
    const b = g.planBox; if (!(b.left > 0 && b.top > 0 && b.left + b.width < 1 && b.top + b.height < 1)) errs.push('gallery.planBox ra ngoài ảnh');
    for (const r of p.building.rooms.items) if (!(r.y[0] >= 0 && r.y[1] <= b.lotLength_m && r.x[0] >= 0 && r.x[1] <= b.lotWidth_m)) errs.push(`Phòng ${r.id} ra ngoài lô — nhãn lệch ảnh`);
    for (const k of ['day', 'night']) if (!ids.has(g.dayNight[k])) errs.push(`gallery.dayNight.${k} không có ảnh`);
    { // A9c: 12 ảnh cùng góc (1A, 1B · 2A, 2B, 2C · 3–9) + 5 ảnh từ trên cao cho đợt 1–2; ảnh cuối mỗi đợt = ngày mốc
      const pg = g.progress, IDS = ['1a', '1b', '2a', '2b', '2c', '3', '4', '5', '6', '7', '8', '9'].map(x => `dot-${x}`);
      if (JSON.stringify(pg.items.map(x => x.id)) !== JSON.stringify(IDS)) errs.push(`Ảnh tiến độ phải đúng thứ tự ${IDS.join(', ')}`);
      if (Math.abs(pg.w / pg.h - 16 / 9) > 0.001) errs.push('Ảnh tiến độ phải khổ 16:9');
      pg.items.forEach((x, i) => {
        if (x.label.toLowerCase() !== x.id.slice(4) || x.stage !== parseInt(x.label)) errs.push(`Ảnh tiến độ ${x.id}: sai đợt/nhãn`);
        if (!x.caption) errs.push(`Ảnh tiến độ ${x.id}: thiếu chú thích`);
        if (i && x.day <= pg.items[i - 1].day) errs.push(`Ảnh tiến độ ${x.id}: ngày không tăng`);
        if (pg.items[i + 1]?.stage !== x.stage && x.day !== sc.milestones.find(m => m.stage === x.stage)?.day) errs.push(`Ảnh tiến độ ${x.id}: ngày ≠ mốc đợt ${x.stage}`);
        if ((x.stage <= 2) !== !!x.top || (x.top && x.top !== `${x.id}-can`)) errs.push(`Ảnh tiến độ ${x.id}: ảnh từ trên cao chỉ và phải có ở đợt 1–2`);
        for (const id of [x.id, x.top].filter(Boolean)) for (const w of pg.widths) file(`${pg.dir}${id}-${w}.webp`, LIM_S, `Ảnh tiến độ ${id}`);
      });
      if (!pg.items.some(x => x.id === pg.done && x.stage === ps.stages.length)) errs.push('Ảnh nhà hoàn thành phải là ảnh đợt cuối');
    }
    for (const c of ci.items) { const v = c.visual; if (!v?.img) { errs.push(`${c.id}: thiếu visual.img`); continue; }
      if (!(v.w > 0 && v.h > 0)) errs.push(`${c.id}: visual thiếu cỡ ảnh w, h`);
      for (const id of [v.img, v.imgB].filter(Boolean)) for (const w of [600, 1200]) file(`${ci.visualDir}${id}-${w}.webp`, LIM_S, `Ảnh A/B ${c.id}`); }
    csch.items.forEach((s, i) => { if (s.image?.img !== `pa${i + 1}` || !(s.image.w > 0 && s.image.h > 0)) { errs.push(`Phối màu ${s.id}: ảnh phải là pa${i + 1}`); return; }
      for (const w of [600, 1200]) file(`${csch.imageDir}${s.image.img}-${w}.webp`, LIM_S, `Ảnh phối màu ${s.id}`); });
    if (csch.chosen !== 's1' || csch.default !== 's1') errs.push('Phối màu đã chọn phải là PA1 (s1)');
    const loc = p.estimate.locations;
    for (const [c, keys] of Object.entries(loc.map)) { if (!codes.has(c)) errs.push(`locations: không có dòng ${c}`);
      for (const k of keys) { if (k.startsWith('room:') && !roomIds.has(k.slice(5))) errs.push(`locations ${c}: không có phòng ${k}`); if (k.startsWith('part:') && !(k.slice(5) in loc.partLabels && k.slice(5) in loc.partLevels)) errs.push(`locations ${c}: bộ phận ${k} chưa có nhãn/tầng`); } }
    const hero = p.overview?.heroImage;
    if (hero !== 'at1-pho-ban-ngay') errs.push(`Ảnh bìa phải là at1-pho-ban-ngay (đang "${hero}")`);
    else if (!ids.has(hero)) errs.push('Ảnh bìa không có trong gallery');
    if (p.overview?.heroLabel !== 'Ảnh minh họa') errs.push('Ảnh bìa phải ghi nhãn "Ảnh minh họa"');
    file(p.overview.ogImage, 300 * 1024, 'og:image');
    const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    if (!html.includes(`/${p.overview.ogImage}"`)) errs.push('index.html thiếu og:image = overview.ogImage');
    console.log(`Sa bàn ảnh: ${g.items.length} ảnh (${g.groups.map(x => `${x.name} ${g.items.filter(i => i.group === x.id).length}`).join(' · ')}) · ${Math.round(bytes / 1024)} KB cả 2 cỡ · tiến độ ${g.progress.items.length} ảnh + ${g.progress.items.filter(x => x.top).length} từ trên cao · A/B ${ci.items.length} hạng mục`);
  }
}
// ── A11: báo giá nhanh, gói vật tư, tra cứu cấp phối TT38; số nhà mẫu giữ nguyên
{
  const q = p.quickQuote, ci = p.estimate.choiceItems.items;
  eq(p.contract.value, 2122900000, 'A11: giá HĐ nhà mẫu'); eq(p.estimate.total, 2122887750, 'A11: tổng dự toán nhà mẫu');
  if (q.disclaimer !== 'Giá tham khảo, giá chính thức theo hợp đồng.') errs.push('quickQuote.disclaimer phải ghi "Giá tham khảo, giá chính thức theo hợp đồng."');
  if (q.rangePercent !== 10) errs.push('quickQuote.rangePercent phải 10');
  const same = (a, want, m) => { const g = a.map(x => `${x.id}:${x.percent ?? x.price}`).join(' '); if (g !== want) errs.push(`${m}: ${g} khác bản duyệt ${want}`); };
  same(q.foundations, 'don:30 bang:50 coc:50 be:70', 'Hệ số móng'); same(q.roofs, 'btct:50 ton:30 ngoi-keo:70 btct-ngoi:100', 'Hệ số mái');
  same(q.packs, 'tiet-kiem:6000000 tieu-chuan:6200000 kha:6600000 cao-cap:7100000', 'Đơn giá gói');
  const r = quickQuote(q, q.sample), out = [];
  eq(r.area * 100, r.rows.reduce((a, x) => a + x.area, 0) * 100, 'Diện tích quy đổi = tổng các phần');
  if (Math.abs(r.mid / p.contract.value - 1) > 0.01) errs.push(`Nhà mẫu tính nhanh ${r.mid} lệch HĐ quá 1%`);
  for (const k of q.packs) { let d = 0;
    for (const c of ci) { const x = k.pick[c.id]; if (x !== 'A' && !c.quotes[x]) errs.push(`Gói ${k.id}: ${c.id} không có báo giá ${x}`); else if (x !== 'A') d += c.quotes[x].delta; }
    const u = (p.contract.value + d) / r.area; out.push(`${k.name} ${(u / 1e6).toFixed(2)}→${k.price / 1e6}`);
    if (Math.abs(u - k.price) > 60000) errs.push(`Gói ${k.id}: đơn giá ${k.price} lệch tính từ báo giá A/B ${Math.round(u)}`); }
  if (q.brands.map(b => b.id).join() !== ci.map(c => c.id).join() || q.brands.some(b => b.values.length !== q.packs.length)) errs.push('Bảng hãng phải đủ 6 hạng mục × 4 gói');
  const f = new URL('../src/tra-cuu/cap-phoi-tt38.json', import.meta.url), kb = fs.statSync(f).size / 1024, d = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (kb >= 100) errs.push(`Dữ liệu tra cứu ${kb.toFixed(1)} KB ≥ 100 KB`);
  if (d.bt.length !== 358 || d.vua.length !== 51) errs.push(`Cấp phối ${d.bt.length} + ${d.vua.length} ≠ 358 + 51`);
  for (const [a, n] of [[d.bt, 7], [d.vua, 6]]) if (new Set(a.map(x => x.slice(2, n).join('|'))).size !== a.length) errs.push('Cấp phối trùng điều kiện');
  if (d.bt.some(x => x.length !== d.cotBt.length || !(x[7] > 100 && x[8] > 0.3 && x[9] > 0.5 && x[10] > 100)) || d.vua.some(x => x.length !== d.cotVua.length || !(x[6] > 30 && x[8] > 0.8 && x[9] > 150))) errs.push('Cấp phối có số ngoài khoảng');
  if (d.bt.filter(x => x[12]).map(x => x[0]).join() !== '11.12441,11.12478') errs.push('Cờ nghi in sai phải ở 11.12441, 11.12478');
  console.log(`A11: nhà mẫu ${r.area} m² quy đổi → ${r.mid.toLocaleString('vi-VN')} (${((r.mid / p.contract.value - 1) * 100).toFixed(1)}% so HĐ) · ${out.join(' · ')} tr/m² · cấp phối ${d.bt.length} bê tông + ${d.vua.length} vữa, ${kb.toFixed(1)} KB`);
}
console.log(errs.length ? 'LỖI:\n' + errs.slice(0, 60).join('\n') : 'ĐẠT: mọi dòng, tiểu mục, tổng, HĐ, 9 đợt, vị trí dòng, tiến độ, nghỉ Tết, phương án A/B, phối màu, hồ sơ, xin phép, 4 hợp đồng, việc 17, dự toán định mức, ảnh sa bàn, báo giá nhanh, cấp phối TT38 khớp');
process.exit(errs.length ? 1 : 0);
