import { useState } from 'react';
import { permit as pm } from '../data/project';
import { ddmmyyyy, vnd } from '../lib/format';
import { Card, PageHead, Who } from '../components/Ui';
import Icon from '../components/Icon';

const BAR: Record<string, string> = { A: 'bg-amber-400', B: 'bg-navy', AB: 'bg-brick', CQ: 'bg-sky-500' };

export default function PermitPage() {
  const total = Math.max(...pm.steps.map(s => s.end));
  const [done, setDone] = useState<Set<number>>(new Set());
  const req = pm.ownerDocs.filter(d => d.required).length;
  const reqDone = pm.ownerDocs.filter((d, i) => d.required && done.has(i)).length;
  const toggle = (i: number) => setDone(s => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const pct = (d: number) => (d / (total + 1)) * 100;

  return <div className="space-y-4 p-3 sm:p-6">
    <PageHead title="Xin phép xây dựng" sub={`${pm.authority} · ${pm.submit}`} />

    <section className="rounded-2xl border border-brick/30 bg-brick/[.06] p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brick text-white"><Icon name="stamp" className="size-5" /></span>
        <div className="min-w-0 text-sm">
          <div className="text-base font-bold text-navy">{pm.conclusion}</div>
          <p className="mt-1 leading-relaxed text-navy/80">{pm.reason}</p>
          {pm.confirmed && <span className="chip mt-2 bg-emerald-50 text-emerald-700">✓ Đã hỏi {pm.confirmed.by} · {ddmmyyyy(pm.confirmed.date)}</span>}
          <p className="mt-1 text-xs text-navy/60">{pm.verifyNote}</p>
        </div>
      </div>
    </section>

    <Card title="Các bước & thời hạn" sub="Theo Điều 2 và Phụ lục 4 HĐ chìa khóa trao tay — ngày tính từ khi ký hợp đồng, nhận đủ giấy tờ">
      {/* dải thời gian */}
      <div className="mb-3 hidden sm:block">
        <div className="relative ml-[38%] h-5 border-b border-navy/10 text-[10px] text-navy/50">
          {[0, 10, 20, 30].map(d => <span key={d} className="num absolute -translate-x-1/2" style={{ left: `${pct(d)}%` }}>ngày {d}</span>)}
        </div>
        {pm.steps.map(s => <div key={s.id} className="flex items-center gap-2 py-0.5">
          <div className="w-[38%] truncate text-[11px] text-navy/80" title={s.name}>{s.name}</div>
          <div className="relative h-3 flex-1 rounded bg-beige/40">
            <div className={`absolute inset-y-0 rounded ${BAR[s.who]}`} style={{ left: `${pct(s.start)}%`, width: `${Math.max(1.2, pct(s.end - s.start + 1))}%` }} />
          </div>
        </div>)}
        <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-navy/60">{(['B', 'A', 'CQ', 'AB'] as const).map(w => <span key={w} className="flex items-center gap-1"><i className={`inline-block h-2 w-4 rounded ${BAR[w]}`} /><Who w={w} /></span>)}</div>
      </div>
      <ol className="space-y-2">
        {pm.steps.map((s, i) => <li key={s.id} className="flex gap-3 rounded-xl border border-navy/10 p-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-beige text-xs font-bold text-navy">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
              <span className="text-sm font-medium text-navy">{s.name}</span>
              <span className="flex items-center gap-1"><Who w={s.who} /><span className="num chip bg-white text-navy/70">{s.start === s.end ? `ngày ${s.start}` : `ngày ${s.start}–${s.end}`}</span></span>
            </div>
            <div className="mt-0.5 text-[11px] text-navy/60">{s.note}</div>
            {s.pay && <div className="mt-1 chip bg-brick/10 text-brick">Thanh toán {vnd(s.pay)} đ (không VAT)</div>}
          </div>
        </li>)}
      </ol>
      <p className="mt-3 rounded-lg bg-beige/50 p-2 text-xs text-navy/75"><b className="text-navy">≈ {total} ngày</b> — {pm.totalNote} <a href="#tien-do" className="font-medium text-brick">Tiến độ thi công →</a></p>
    </Card>

    <section className="grid gap-4 md:grid-cols-2">
      <Card title="Giấy tờ chủ nhà chuẩn bị" right={<span className="chip bg-beige text-navy">{reqDone}/{req} bắt buộc</span>} sub="Đánh dấu để tự kiểm (không lưu, không gửi đi)">
        <ul className="space-y-1.5">
          {pm.ownerDocs.map((d, i) => <li key={d.name}><label className="flex cursor-pointer gap-2.5 rounded-lg p-1.5 hover:bg-beige/40">
            <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="mt-0.5 size-4 shrink-0 accent-[#C8553D]" />
            <span className="min-w-0 text-sm"><span className={`text-navy ${done.has(i) ? 'line-through decoration-navy/30' : ''}`}>{d.name}</span>{!d.required && <span className="chip ml-1 bg-white !py-0 text-navy/50">nếu có</span>}
              <span className="block text-[11px] leading-snug text-navy/55">{d.note}</span></span>
          </label></li>)}
        </ul>
      </Card>
      <Card title="NEW HOUSE thực hiện" sub={pm.service.text}>
        <ul className="space-y-1.5 text-[13px] text-navy/85">{pm.contractorDocs.map(t => <li key={t} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{t}</li>)}</ul>
        <a href="#hop-dong?hd=chia-khoa" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brick">Xem HĐ chìa khóa trao tay (gồm dịch vụ xin phép) →</a>
      </Card>
    </section>

    <Card title="Câu hỏi thường gặp">
      <div className="divide-y divide-navy/10">
        {pm.faq.map(f => <details key={f.q} className="group py-2">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-navy">{f.q}<Icon name="chevron" className="size-4 shrink-0 text-navy/40 transition group-open:rotate-90" /></summary>
          <p className="mt-1 text-[13px] leading-relaxed text-navy/75">{f.a}</p>
        </details>)}
      </div>
      <p className="mt-2 text-[11px] text-navy/50">Căn cứ: {pm.legal.join(' · ')}. Thông tin để tham khảo; hồ sơ cụ thể theo yêu cầu của UBND phường tại thời điểm nộp.</p>
    </Card>
  </div>;
}
