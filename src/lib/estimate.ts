import { project, sections } from '../data/project';
import type { EstimateItem, EstimateSection } from '../data/types';

export const sectionItems = (s: EstimateSection): EstimateItem[] => s.groups ? s.groups.flatMap(g => g.items) : (s.items ?? []);
export const allItems = sections.flatMap(sectionItems);

export interface Check { ok: boolean; lines: number; total: number; rounded: number; issues: string[] }

/** Cộng lại từ từng dòng, đối chiếu tiểu mục / tổng / HĐ / 9 đợt trong project.json. */
export function checkEstimate(): Check {
  const issues: string[] = [];
  const near = (a: number, b: number, m: string) => { if (Math.round(a) !== Math.round(b)) issues.push(`${m}: ${a} ≠ ${b}`); };
  let total = 0;
  for (const s of sections) {
    let st = 0;
    if (s.groups) for (const g of s.groups) { const gs = g.items.reduce((a, i) => a + i.amount, 0); near(gs, g.subtotal, g.code); st += gs; }
    else st = (s.items ?? []).reduce((a, i) => a + i.amount, 0);
    near(st, s.subtotal, `Mục ${s.code}`);
    if (s.includedInTotal !== false) total += st;
  }
  for (const i of allItems) near(i.unit === '%' ? i.qty * (i.base ?? 0) : i.qty * i.unitPrice, i.amount, i.code);
  const rounded = Math.round(total / 1e5) * 1e5;
  near(total, project.estimate.total, 'Tổng dự toán');
  near(rounded, project.contract.value, 'Giá HĐ');
  const ps = project.paymentSchedule;
  near(ps.stages.reduce((a, s) => a + s.amount, 0) + ps.retention.amount, ps.base, '9 đợt + giữ lại');
  return { ok: issues.length === 0, lines: allItems.length, total, rounded, issues };
}
