// Báo giá nhanh: diện tích quy đổi × đơn giá gói. Dùng chung cho web và npm run check.
const r2 = n => Math.round(n * 100) / 100;
/** v: { width, length, floors, tum, tumPercent, foundation, roof, pack } */
export function quickQuote(q, v) {
  const s = v.width * v.length;
  const f = q.foundations.find(x => x.id === v.foundation), r = q.roofs.find(x => x.id === v.roof), p = q.packs.find(x => x.id === v.pack);
  const rows = [
    { id: 'mong', name: f.name, base: s, percent: f.percent },
    { id: 'tang', name: v.floors > 1 ? `Sàn ${v.floors} tầng` : 'Sàn tầng 1', base: s * v.floors, percent: 100 },
    ...(v.tum ? [{ id: 'tum', name: 'Tum', base: s, percent: v.tumPercent }] : []),
    { id: 'mai', name: `Mái ${r.name.charAt(0).toLowerCase()}${r.name.slice(1)}`, base: s, percent: r.percent },
  ].map(x => ({ ...x, base: r2(x.base), area: r2(x.base * x.percent / 100) }));
  const area = r2(rows.reduce((a, x) => a + x.area, 0)), mid = area * p.price, k = q.rangePercent / 100;
  return { footprint: r2(s), rows, area, price: p.price, mid: Math.round(mid), low: Math.round(mid * (1 - k)), high: Math.round(mid * (1 + k)) };
}
