import { useMemo } from 'react';
import { paymentPlan, showVat, useCalendar } from '../lib/schedule';
import { ddmmyyyy, vnd } from '../lib/format';

/** VAT dự kiến theo ngày hóa đơn từng đợt (settings.vat.showOnWeb). compact = cột phải. */
export default function VatEstimate({ compact = false }: { compact?: boolean }) {
  const cal = useCalendar(), start = cal.start;
  const plan = useMemo(() => paymentPlan(start), [cal]);
  if (!showVat) return null;
  const split = plan.vatSplit.map(v => `${v.rate}%`).join(' + ');
  if (compact) return <div className="text-xs text-navy/70">
    <div>VAT dự kiến ({split}): <b className="num">{vnd(plan.vat)}</b></div>
    <div>Sau VAT: <b className="num text-navy">{vnd(plan.gross)} đ</b></div>
    <a href="#tien-do" className="text-brick">Khởi công {ddmmyyyy(start)} · xem từng đợt →</a>
  </div>;
  return <>
    <div className="flex justify-between gap-2 text-navy/80"><span>VAT dự kiến <span className="text-navy/50">(theo ngày hóa đơn 9 đợt, khởi công {ddmmyyyy(start)})</span></span><span className="num">{vnd(plan.vat)}</span></div>
    <div className="flex justify-between gap-2"><span className="font-medium text-navy">Tổng sau VAT dự kiến</span><b className="num text-navy">{vnd(plan.gross)}</b></div>
    <a href="#tien-do" className="block text-xs font-medium text-brick">Xem tiến độ & VAT từng đợt →</a>
  </>;
}
