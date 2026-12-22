// A10 · Lịch công trường: ngày thi công ↔ ngày dương lịch, bỏ qua dải nghỉ Tết.
// Dùng CHUNG cho web (schedule.ts) và `npm run check` — một thuật toán, không chép đôi.
const DAY = 864e5;
const utc = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const addDays = (iso, n) => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10);
export const diffDays = (a, b) => Math.round((utc(b) - utc(a)) / DAY);

/** Dải nghỉ quanh mùng 1: nghỉ trước ⌊n/3⌋ ngày (10 ngày → 27 tháng Chạp đến mùng 7) */
export function tetBreaks(tetDates, days) {
  if (!(days > 0)) return [];
  return tetDates.map(t => { const from = addDays(t.date, -Math.floor(days / 3)); return { name: t.name, from, to: addDays(from, days - 1), days }; })
    .sort((a, b) => (a.from < b.from ? -1 : 1));
}
export const inBreak = (iso, breaks) => breaks.find(b => iso >= b.from && iso <= b.to) ?? null;

/** Ngày thi công thứ n (ngày khởi công = 1) → ISO; ngày nghỉ Tết không tính vào số ngày thi công */
export function dateOfWorkDay(start, n, breaks) {
  let cur = start, left = n - 1;
  for (const b of breaks) {
    if (cur > b.to) continue;
    if (cur < b.from) { const gap = diffDays(cur, b.from); if (left < gap) break; left -= gap; }
    cur = addDays(b.to, 1);
  }
  return addDays(cur, left);
}
