import { useSyncExternalStore } from 'react';
import { auxRule, choiceItems, project } from '../data/project';
import type { ChoiceItem, Look3d } from '../data/types';
import { allItems } from './estimate';
import { paymentPlan, type PayPlan } from './schedule';

/* ───────── Lựa chọn của người xem: A/B + báo giá từng hạng mục (nhớ trong trình duyệt nếu được) */
export type Side = 'A' | 'B';
export interface ChoiceState { side: Record<string, Side>; quote: Record<string, number>; aux: boolean }
const KEY = 'newhouse.choices';
export const defaultState = (): ChoiceState => ({
  side: Object.fromEntries(choiceItems.map(c => [c.id, c.selected])),
  quote: Object.fromEntries(choiceItems.map(c => [c.id, c.defaultQuote])),
  aux: auxRule.default,
});
const valid = (s: ChoiceState) => choiceItems.every(c => (s.side[c.id] === 'A' || s.side[c.id] === 'B') && Number.isInteger(s.quote[c.id]) && s.quote[c.id] >= 0 && s.quote[c.id] < c.quotes.length);
let state: ChoiceState = (() => {
  try { const v = localStorage.getItem(KEY); if (v) { const { side, quote, aux } = { ...defaultState(), ...JSON.parse(v) } as ChoiceState; const s = { side, quote, aux }; if (valid(s)) return s; } } catch { /* không có storage */ }
  return defaultState();
})();
const listeners = new Set<() => void>();
export function setChoices(fn: (s: ChoiceState) => ChoiceState) {
  const n = fn(state); if (!valid(n)) return;
  state = n;
  try { if (isDefault(n)) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* bỏ qua */ }
  listeners.forEach(l => l());
}
export const isDefault = (s: ChoiceState) => JSON.stringify(s) === JSON.stringify(defaultState());
export const useChoices = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => state, () => state);
export const setSide = (id: string, side: Side) => setChoices(s => ({ ...s, side: { ...s.side, [id]: side } }));
export const setQuote = (id: string, q: number) => setChoices(s => ({ ...s, side: { ...s.side, [id]: 'B' }, quote: { ...s.quote, [id]: q } }));
export const setAux = (on: boolean) => setChoices(s => ({ ...s, aux: on }));
export const setAll = (side: Side, pick?: 'default' | 'cheapest') => setChoices(s => ({
  ...s,
  side: Object.fromEntries(choiceItems.map(c => [c.id, side])),
  quote: pick ? Object.fromEntries(choiceItems.map(c => [c.id, pick === 'default' ? c.defaultQuote : cheapest(c)])) : s.quote,
}));
export const cheapest = (c: ChoiceItem) => c.quotes.reduce((m, q, i) => (q.amount < c.quotes[m].amount ? i : m), 0);

/* ───────── Cộng lại */
export interface ItemEval { item: ChoiceItem; side: Side; quote: number; amountA: number; amount: number; delta: number }
export interface Eval { rows: ItemEval[]; direct: number; aux: { line: string; rate: number; delta: number }[]; auxDelta: number; delta: number; total: number; contract: number; contractDelta: number; nB: number; sumA: number; sum: number }
const lineAmount = Object.fromEntries(allItems.map(i => [i.code, i.amount]));

/** Chênh lệch từng dòng dự toán khi hạng mục chọn B (chia theo tỷ lệ thành tiền A của các dòng) */
function lineDeltas(rows: ItemEval[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    if (!r.delta) continue;
    for (const l of r.item.lines) out[l] = (out[l] ?? 0) + (r.delta * lineAmount[l]) / r.amountA;
  }
  return out;
}

export function evaluate(s: ChoiceState): Eval {
  const rows = choiceItems.map(item => {
    const side = s.side[item.id] ?? 'A', quote = s.quote[item.id] ?? item.defaultQuote;
    const amountA = item.optionA.amount, amount = side === 'A' ? amountA : item.quotes[quote].amount;
    return { item, side, quote, amountA, amount, delta: amount - amountA };
  });
  const direct = rows.reduce((a, r) => a + r.delta, 0);
  const ld = lineDeltas(rows);
  const aux = Object.entries(auxRule.lines).map(([line, r]) => ({ line, rate: r.rate, delta: s.aux ? Math.round(r.rate * r.of.reduce((a, l) => a + (ld[l] ?? 0), 0)) : 0 }));
  const auxDelta = aux.reduce((a, x) => a + x.delta, 0);
  const delta = direct + auxDelta, total = project.estimate.total + delta;
  const contract = Math.round(total / 1e5) * 1e5;
  return { rows, direct, aux, auxDelta, delta, total, contract, contractDelta: contract - project.contract.value, nB: rows.filter(r => r.side === 'B').length,
    sumA: rows.reduce((a, r) => a + r.amountA, 0), sum: rows.reduce((a, r) => a + r.amount, 0) };
}
export const planFor = (start: string, e: Eval): PayPlan => paymentPlan(start, e.contract);

/* ───────── Hình 3D theo lựa chọn: kiểu lan can (ab5); màu sơn, gạch, nhôm theo phương án phối màu (lib/scheme.ts) */
export interface Look { railing: 'glass' | 'steel'; spacing: number }
export function lookOf(s: ChoiceState): Look {
  const out: Look = { railing: 'glass', spacing: 0.11 };
  for (const c of choiceItems) {
    const v = c.view3d; const l: Look3d | undefined = s.side[c.id] === 'A' ? v.A : v.quotes?.[s.quote[c.id]];
    if (l?.railing) out.railing = l.railing;
    if (l?.spacing) out.spacing = l.spacing;
  }
  return out;
}
