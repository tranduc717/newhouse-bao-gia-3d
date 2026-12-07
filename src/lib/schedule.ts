import { useSyncExternalStore } from 'react';
import { milestones, paymentStages, project, schedule, tasks } from '../data/project';
import type { ScheduleTask } from '../data/types';
import { BOXES, type Box } from '../three/spec';
import { vatAmount, vatRateAt } from './vat';

/* ───────── Ngày (ISO yyyy-mm-dd, tính theo UTC để không lệch múi giờ) */
const toUtc = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const addDays = (iso: string, n: number) => new Date(toUtc(iso) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / 864e5);
/** ngày thứ n của công trình (ngày khởi công = ngày 1) → ISO */
export const dateOfDay = (start: string, day: number) => addDays(start, day - 1);
export const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUtc(s));
export const todayIso = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
export const addMonths = (iso: string, n: number) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(Date.UTC(y, m - 1 + n, d)); return dt.toISOString().slice(0, 10); };

/* ───────── Ngày khởi công: mặc định trong project.json, người xem đổi được (nhớ trong trình duyệt nếu được) */
const KEY = 'newhouse.startDate';
const listeners = new Set<() => void>();
let current: string = (() => { try { const v = localStorage.getItem(KEY); if (v && isIsoDate(v)) return v; } catch { /* không có storage */ } return schedule.startDateDefault; })();
export function setStartDate(iso: string) {
  if (!isIsoDate(iso)) return;
  current = iso;
  try { if (iso === schedule.startDateDefault) localStorage.removeItem(KEY); else localStorage.setItem(KEY, iso); } catch { /* bỏ qua */ }
  listeners.forEach(l => l());
}
export const useStartDate = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => current, () => schedule.startDateDefault);

/* ───────── Công việc ↔ đợt */
export const stageOfTask = (t: ScheduleTask) => milestones.find(m => m.day >= t.end)?.stage ?? milestones.length;
export const tasksOfStage = (stage: number) => tasks.filter(t => stageOfTask(t) === stage);
export const milestoneDay = (stage: number) => milestones.find(m => m.stage === stage)!.day;
export const stageStartDay = (stage: number) => (stage === 1 ? 1 : milestoneDay(stage - 1) + 1);

/* ───────── Thanh toán + VAT theo ngày hóa đơn */
export interface PayRow { key: string; stage: number | null; label: string; milestone: string; percent: number; amount: number; day: number; invoiceDate: string; rate: number; vat: number; gross: number; payDate?: string }
export interface PayPlan { rows: PayRow[]; base: number; vat: number; gross: number; vatFlat10: number; finishDate: string; vatSplit: { rate: number; base: number; vat: number }[] }

/** contractBase: giá HĐ dùng để chia đợt (mặc định giá HĐ ký; trang A/B truyền giá HĐ tham khảo → đợt = base × %). */
export function paymentPlan(start: string, contractBase?: number): PayPlan {
  const ps = project.paymentSchedule;
  const own = contractBase === undefined || contractBase === ps.base;
  const amt = (fixed: number, pct: number) => (own ? fixed : Math.round((contractBase! * pct) / 100));
  const rows: PayRow[] = paymentStages.map(s => {
    const day = milestoneDay(s.stage), invoiceDate = dateOfDay(start, day), a = amt(s.amount, s.percent);
    const rate = vatRateAt(invoiceDate), vat = vatAmount(a, invoiceDate);
    return { key: `s${s.stage}`, stage: s.stage, label: `Đợt ${s.stage}`, milestone: s.milestone, percent: s.percent, amount: a, day, invoiceDate, rate, vat, gross: a + vat };
  });
  const finishDay = schedule.durationDays, finishDate = dateOfDay(start, finishDay);
  const r = ps.retention, ra = amt(r.amount, r.percent), rv = vatAmount(ra, finishDate);
  rows.push({ key: 'ret', stage: null, label: `Giữ lại ${r.percent}%`, milestone: `Bảo hành — hóa đơn cùng đợt 9 khi nghiệm thu bàn giao, thanh toán sau ${r.releaseAfterMonths} tháng`, percent: r.percent, amount: ra, day: finishDay, invoiceDate: finishDate, rate: vatRateAt(finishDate), vat: rv, gross: ra + rv, payDate: addMonths(finishDate, r.releaseAfterMonths) });
  const base = rows.reduce((a, x) => a + x.amount, 0), vat = rows.reduce((a, x) => a + x.vat, 0);
  const split = new Map<number, { rate: number; base: number; vat: number }>();
  for (const x of rows) { const g = split.get(x.rate) ?? { rate: x.rate, base: 0, vat: 0 }; g.base += x.amount; g.vat += x.vat; split.set(x.rate, g); }
  return { rows, base, vat, gross: base + vat, vatFlat10: Math.round(base * 0.1), finishDate, vatSplit: [...split.values()].sort((a, b) => a.rate - b.rate) };
}

/* ───────── Mô hình 3D dựng dần: ngày xong của từng khối */
const buildEnd = new Map<string, number>(); // "<part>@<tầng>" → ngày xong sớm nhất
for (const t of tasks) for (const k of t.builds) buildEnd.set(k, Math.min(buildEnd.get(k) ?? Infinity, t.end));
const boxDay = new Map<Box, number>();
const orphans: string[] = [];
for (const b of BOXES) {
  const ds = (b.part ?? []).map(p => buildEnd.get(`${p}@${b.lv}`)).filter((d): d is number => d !== undefined);
  if (ds.length) boxDay.set(b, Math.min(...ds)); else { boxDay.set(b, 0); orphans.push(`${(b.part ?? ['?']).join('+')}@${b.lv}`); }
}
/** Khối đã dựng xong tới hết ngày `day` (null = cả nhà hoàn thành) */
export const builtBy = (day: number | null) => (b: Box) => day === null || (boxDay.get(b) ?? 0) <= day;

/** Kiểm lịch: mọi khối 3D có công việc dựng, mọi builds trỏ tới cấu kiện có thật, tiến độ khớp hợp đồng */
export function scheduleIssues(): string[] {
  const out: string[] = [];
  const exist = new Set(BOXES.flatMap(b => (b.part ?? []).map(p => `${p}@${b.lv}`)));
  for (const k of buildEnd.keys()) if (!exist.has(k)) out.push(`builds ${k}: không có khối nào`);
  for (const o of new Set(orphans)) out.push(`Khối ${o} chưa gán công việc dựng`);
  if (schedule.durationDays !== project.contract.durationDays) out.push('Thời gian ≠ hợp đồng');
  if (milestones.at(-1)?.day !== schedule.durationDays) out.push('Mốc cuối ≠ ngày bàn giao');
  const pp = paymentPlan(schedule.startDateDefault);
  if (pp.base !== project.paymentSchedule.base) out.push(`Σ đợt + giữ lại ${pp.base} ≠ ${project.paymentSchedule.base}`);
  return out;
}

export const showVat = project.settings.vat.showOnWeb;
