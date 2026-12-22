import { useSyncExternalStore } from 'react';
import { milestones, paymentStages, project, schedule, tasks } from '../data/project';
import type { ScheduleTask } from '../data/types';
import { addDays, dateOfWorkDay, diffDays, inBreak, tetBreaks, type TetBreak } from './calendar.mjs';
import { vatAmount, vatRateAt } from './vat';

/* ───────── Ngày (ISO yyyy-mm-dd, tính theo UTC để không lệch múi giờ) */
const toUtc = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export { addDays, diffDays, inBreak };
export type { TetBreak };
/** Ngày thi công thứ n (ngày khởi công = 1) → ISO, bỏ qua dải nghỉ Tết đang chọn */
export const dateOfDay = (start: string, day: number, breaks: TetBreak[] = currentBreaks) => dateOfWorkDay(start, day, breaks);
/** Thứ tự ngày LỊCH kể từ khởi công (để vẽ Gantt) của ngày thi công thứ n */
export const calDay = (start: string, day: number) => diffDays(start, dateOfDay(start, day)) + 1;
export const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUtc(s));
export const todayIso = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
export const addMonths = (iso: string, n: number) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(Date.UTC(y, m - 1 + n, d)); return dt.toISOString().slice(0, 10); };

/* ───────── Ngày khởi công + số ngày nghỉ Tết: mặc định trong project.json, người xem đổi được (nhớ trong trình duyệt nếu được) */
const KEY = 'newhouse.startDate', KEY_TET = 'newhouse.tetDays';
export const TET_MAX = 30;
const load = <T,>(key: string, parse: (v: string) => T | null, def: T): T => { try { const v = localStorage.getItem(key); const x = v === null ? null : parse(v); return x === null ? def : x; } catch { return def; } };
const save = (key: string, v: string, isDef: boolean) => { try { if (isDef) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch { /* không có storage */ } };
const okTet = (n: number) => Number.isInteger(n) && n >= 0 && n <= TET_MAX;
export interface SiteCalendar { start: string; tetDays: number; breaks: TetBreak[] }
const make = (start: string, tetDays: number): SiteCalendar => ({ start, tetDays, breaks: tetBreaks(schedule.tetDates, tetDays) });
const DEFAULT_CAL = make(schedule.startDateDefault, schedule.tetBreakDays);
const listeners = new Set<() => void>();
let cal: SiteCalendar = make(load(KEY, v => (isIsoDate(v) ? v : null), schedule.startDateDefault), load(KEY_TET, v => (okTet(Number(v)) ? Number(v) : null), schedule.tetBreakDays));
let currentBreaks: TetBreak[] = cal.breaks;
const update = (c: SiteCalendar) => { cal = c; currentBreaks = c.breaks; listeners.forEach(l => l()); };
export function setStartDate(iso: string) {
  if (!isIsoDate(iso)) return;
  save(KEY, iso, iso === schedule.startDateDefault); update(make(iso, cal.tetDays));
}
export function setTetDays(n: number) {
  if (!okTet(n)) return;
  save(KEY_TET, String(n), n === schedule.tetBreakDays); update(make(cal.start, n));
}
/** Lịch đang xem (khởi công + nghỉ Tết). Đối tượng mới mỗi lần đổi → dùng làm phụ thuộc của useMemo */
export const useCalendar = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => cal, () => DEFAULT_CAL);
/** Dải nghỉ Tết rơi vào thời gian thi công (null nếu không vướng) */
export const breakDuring = (c: SiteCalendar) => c.breaks.find(b => b.to >= c.start && b.from <= dateOfDay(c.start, schedule.durationDays, c.breaks)) ?? null;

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

/** Kiểm lịch: tiến độ khớp hợp đồng, mốc cuối = bàn giao, Σ đợt = giá HĐ */
export function scheduleIssues(): string[] {
  const out: string[] = [];
  if (schedule.durationDays !== project.contract.durationDays) out.push('Thời gian ≠ hợp đồng');
  if (milestones.at(-1)?.day !== schedule.durationDays) out.push('Mốc cuối ≠ ngày bàn giao');
  for (const m of milestones) if (inBreak(dateOfDay(cal.start, m.day), cal.breaks)) out.push(`Mốc đợt ${m.stage} rơi vào nghỉ Tết`);
  const pp = paymentPlan(schedule.startDateDefault);
  if (pp.base !== project.paymentSchedule.base) out.push(`Σ đợt + giữ lại ${pp.base} ≠ ${project.paymentSchedule.base}`);
  return out;
}

export const showVat = project.settings.vat.showOnWeb;
