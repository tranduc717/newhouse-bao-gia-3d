import { vatSchedule } from '../data/project';
import type { VatPeriod } from '../data/types';

/** Thuế suất theo NGÀY XUẤT HÓA ĐƠN (settings.vat.rateBy = invoiceDate). */
export function vatPeriodAt(dateIso: string): VatPeriod {
  const p = vatSchedule.find(v => dateIso >= v.validFrom && (v.validTo === null || dateIso <= v.validTo));
  return p ?? vatSchedule[vatSchedule.length - 1];
}
export const vatRateAt = (dateIso: string) => vatPeriodAt(dateIso).ratePercent;
export const vatAmount = (base: number, dateIso: string) => Math.round(base * vatRateAt(dateIso) / 100);
export function nextVatPeriod(dateIso: string): VatPeriod | null {
  return vatSchedule.find(v => v.validFrom > dateIso) ?? null;
}
