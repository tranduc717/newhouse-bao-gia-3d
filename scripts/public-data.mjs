// Dữ liệu đưa lên web: bỏ phần nội bộ của project.json và D3 (vite.config.ts dùng khi build/dev, check-estimate.mjs quét lại).
// Ghi chú nội bộ: đặt tên khóa kết thúc bằng "Internal" thì không lên web.
const HIDE = k => /Internal$/.test(k) || /[a-z]Status$/.test(k);
const strip = v => Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !HIDE(k)).map(([k, x]) => [k, strip(x)])) : v;
const drop = (o, ...ks) => { for (const k of ks) delete o[k]; };
export function publicProject(src) {
  const p = strip(src), e = p.estimate;
  drop(p.meta, 'changelog', 'sources', 'purpose', 'session'); drop(p, 'privacy');
  drop(e, 'dataIssues', 'originalSheet', 'adjustments'); e.quantityUpdate = { adjustments: e.quantityUpdate.adjustments };
  drop(e.choiceItems, 'description', 'source', 'qtyNote', 'visualNote'); drop(e.choiceItems.priceVat, 'rule');
  for (const c of e.choiceItems.items) drop(c.optionB, 'priceSource');
  for (const s of e.sections) for (const i of [...(s.items ?? []), ...(s.groups ?? []).flatMap(g => g.items)]) { drop(i, 'qtySource'); if (i.normReference) drop(i.normReference, 'source'); }
  drop(e.locations, 'note'); drop(p.settings, 'showNormEstimateNote'); drop(p.settings.vat, 'note'); drop(p.schedule, 'note', 'tetNote');
  drop(p.normEstimate, 'schema', 'source', 'file', 'compareBasis', 'date'); drop(p.normEstimate.public, 'note');
  drop(p.overview, 'note'); drop(p.gallery, 'note'); drop(p.gallery.progress, 'note'); drop(p.about, 'note');
  for (const s of p.process) drop(s, 'doc');
  p.colorSchemes.note = p.colorSchemes.note.split(' mat = ')[0];
  return p;
}
export function publicNorm(d) {
  const t = d.thamSo;
  return { khuVuc: d.khuVuc, tinh: d.tinh, tong: d.tong, soHopDong: d.soHopDong, nhom: d.nhom, thamSo: Object.fromEntries(Object.entries(t).filter(([k]) => k !== 'giaDinh')), hienThi: d.hienThi, ngay: d.ngay };
}
/** Dấu vết nội bộ không được có trong dữ liệu công khai */
export const INTERNAL = /anh chốt|chốt \d|[Vv]iệc \d|[Pp]hiên [A-Z]|\bK[78]\b|\bP1[abc]?\b|\bD[123]\.\d|\bD3-|bóc tách|[Bb]ảng gốc|dự toán gốc|SQLite|\bA\d+[bc]?:|[Tt]ừ [AD]\d/;
