import { useMemo } from 'react';
import { contact, contracts as ct, project, warranty as w } from '../data/project';
import { addMonths, paymentPlan, useStartDate } from '../lib/schedule';
import { vatAmount } from '../lib/vat';
import { ddmmyyyy, vnd } from '../lib/format';
import { Card, PageHead } from '../components/Ui';
import Icon from '../components/Icon';

const MAX = 8; // năm — thang của dải thời gian
const short = (s: string) => s.split(' (')[0];

export default function WarrantyPage() {
  const start = useStartDate();
  const plan = useMemo(() => paymentPlan(start), [start]);
  const handover = plan.finishDate;
  const ret = project.paymentSchedule.retention, retRow = plan.rows.find(r => r.stage === null)!;
  const bars = [...w.contract.map(x => ({ ...x, src: 'HĐ' })), ...w.materials.map(x => ({ ...x, src: 'NSX' }))];
  return <div className="space-y-4 p-3 sm:p-6">
    <PageHead title="Bảo hành" sub={<>Tính từ ngày bàn giao dự kiến <b className="num text-navy">{ddmmyyyy(handover)}</b> (khởi công {ddmmyyyy(start)} + {project.contract.durationDays} ngày — đổi ở <a href="#tien-do" className="text-brick underline">trang Tiến độ</a>)</>} />

    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {w.contract.map(x => <div key={x.item} className="card p-4">
        <div className="num text-2xl font-bold text-navy">{x.years} <span className="text-base font-semibold">năm</span></div>
        <div className="text-[13px] font-medium text-navy">{short(x.item)}</div>
        <div className="num mt-0.5 text-[11px] text-navy/55">đến {ddmmyyyy(addMonths(handover, x.years * 12))}</div>
      </div>)}
    </section>

    <Card title="Thời hạn bảo hành" sub="HĐ = NEW HOUSE bảo hành theo hợp đồng trọn gói · NSX = nhà sản xuất vật liệu">
      <div className="space-y-1.5">
        <div className="relative ml-[40%] h-4 text-[10px] text-navy/45">{Array.from({ length: MAX + 1 }, (_, y) => <span key={y} className="num absolute -translate-x-1/2" style={{ left: `${(y / MAX) * 100}%` }}>{y}</span>)}</div>
        {bars.map(x => <div key={x.item + x.src} className="flex items-center gap-2">
          <div className="w-[40%] text-[11.5px] leading-tight text-navy/80"><span className={`chip mr-1 !px-1 !py-0 ${x.src === 'HĐ' ? 'bg-navy text-white' : 'bg-beige text-navy'}`}>{x.src}</span>{short(x.item)}</div>
          <div className="relative h-3 flex-1 rounded bg-beige/50">
            <div className={`absolute inset-y-0 left-0 rounded ${x.src === 'HĐ' ? 'bg-brick' : 'bg-navy/40'}`} style={{ width: `${(x.years / MAX) * 100}%` }} />
            <span className={`num absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-[9.5px] font-semibold ${x.years / MAX < 0.25 ? 'text-navy/70' : 'left-1 text-white'}`} style={x.years / MAX < 0.25 ? { left: `calc(${(x.years / MAX) * 100}% + 4px)` } : undefined}>{x.years} năm</span>
          </div>
        </div>)}
        <div className="flex items-center gap-2 pt-1"><div className="w-[40%] text-[11.5px] text-navy/80"><span className="chip mr-1 !px-1 !py-0 bg-amber-100 text-amber-900">2%</span>Khoản giữ lại</div>
          <div className="relative h-3 flex-1 rounded bg-beige/50"><div className="absolute inset-y-0 left-0 rounded bg-amber-400" style={{ width: `${(1 / MAX) * 100}%` }} /></div></div>
      </div>
    </Card>

    <section className="grid gap-4 md:grid-cols-2">
      <Card title="Khoản giữ lại bảo đảm bảo hành">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-2"><span className="text-navy/75">{ret.percent}% giá hợp đồng trước VAT</span><b className="num text-navy">{vnd(ret.amount)}</b></div>
          <div className="flex justify-between gap-2 text-navy/75"><span>VAT ({retRow.rate}%, hóa đơn cùng đợt 9)</span><span className="num">{vnd(vatAmount(ret.amount, retRow.invoiceDate))}</span></div>
          <div className="flex justify-between gap-2"><span className="text-navy/75">Chủ nhà trả cho NEW HOUSE</span><b className="num text-brick">{ddmmyyyy(retRow.payDate!)}</b></div>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-navy/65">{ret.note}. {w.terms[1]}.</p>
      </Card>
      <Card title="Quy trình bảo hành">
        <ol className="space-y-1.5">{w.process.map((t, i) => <li key={t} className="flex gap-2 text-[13px] text-navy/85"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">{i + 1}</span>{t}</li>)}</ol>
        <p className="mt-2 text-[11.5px] text-navy/60">NEW HOUSE bắt đầu xử lý trong <b>{String(w.responseDays).padStart(2, '0')} ngày</b> kể từ khi nhận yêu cầu bằng văn bản.</p>
        <div className="mt-2 flex flex-wrap gap-2"><a href={`tel:${contact.phoneE164}`} className="btn btn-on !py-1 text-xs"><Icon name="phone" className="size-4" />Gọi bảo hành</a><a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="btn !py-1 text-xs"><Icon name="chat" className="size-4" />Zalo</a></div>
      </Card>
    </section>

    <Card title="Điều khoản">
      <ul className="space-y-1 text-[13px] text-navy/80">{w.terms.map(t => <li key={t} className="flex gap-2"><Icon name="shield" className="mt-0.5 size-4 shrink-0 text-navy/40" />{t}.</li>)}<li className="flex gap-2"><Icon name="shield" className="mt-0.5 size-4 shrink-0 text-navy/40" />{w.insurance}.</li></ul>
    </Card>

    <Card title="Theo từng loại hợp đồng" right={<a href="#hop-dong" className="text-xs font-medium text-brick">Hợp đồng →</a>} sub="HĐ khoán chỉ bảo hành chất lượng thi công; vật tư, thiết bị chủ nhà cấp bảo hành theo nhà sản xuất">
      <div className="grid gap-2 sm:grid-cols-2">{ct.items.map(c => <div key={c.id} className="rounded-xl border border-navy/10 p-3">
        <div className="text-sm font-semibold text-navy">{c.name}</div>
        <ul className="mt-1 space-y-0.5 text-[12px] text-navy/75">{c.warranty.map(x => <li key={x.item} className="flex justify-between gap-2"><span>{x.item}</span><b className="num shrink-0 text-navy">{x.years ? `${x.years} năm` : `${x.months} tháng`}</b></li>)}</ul>
      </div>)}</div>
    </Card>
  </div>;
}
