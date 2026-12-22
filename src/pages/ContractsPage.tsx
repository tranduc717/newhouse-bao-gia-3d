import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { contracts as ct, permit, project, sections } from '../data/project';
import type { Contract, MatrixCell } from '../data/types';
import { paymentPlan, useCalendar } from '../lib/schedule';
import { allItems } from '../lib/estimate';
import { ddmmyyyy, trieu, vnd } from '../lib/format';
import { go, hashParam } from '../lib/router';
import { KV, PageHead, Who } from '../components/Ui';
import DocViewer from '../components/DocViewer';
import Icon from '../components/Icon';

const ids = ct.items.map(c => c.id);
const byId = (id: string) => ct.items.find(c => c.id === id) ?? ct.items[0];
const yrs = (w: Contract['warranty'][number]) => (w.years ? `${w.years} năm` : `${w.months} tháng`);
const sec = (c: string) => sections.find(s => s.code === c)!.subtotal;
/** Thành tiền theo KL hợp đồng (từ D5 các dòng C, D hiện KL bản vẽ; khoán thô chốt theo KL HĐ) */
const line = (c: string) => { const i = allItems.find(x => x.code === c)!; return i.amountContract ?? i.amount; };
/** Khoán thô: phần chủ nhà tự mua/thuê theo đơn giá dự toán = C − C.10 (KL HĐ) + D + E */
const ownerBuys = sec('C') - line('C.10') + sec('D') + sec('E');

/** Kiểm lại trên trang: Σ cơ cấu = giá, VAT 10%, Σ đợt + giữ lại = giá */
function issues(): string[] {
  const out: string[] = [];
  for (const c of ct.items) {
    if (c.breakdown.reduce((a, b) => a + b.amount, 0) !== c.base) out.push(`${c.short}: Σ cơ cấu`);
    const vb = c.id === 'chia-khoa' ? c.base - permit.service.amount : c.base;
    if (Math.round(vb * 0.1 * 10) / 10 !== c.vat || c.base + c.vat !== c.gross) out.push(`${c.short}: VAT`);
    const p = c.payments; if (p.stages[0].amount !== null) {
      const s = p.stages.reduce((a, x) => a + (x.amount ?? 0), 0) + (p.retention.amount ?? 0) + (p.pre ?? []).reduce((a, x) => a + x.amount, 0);
      if (s !== c.base) out.push(`${c.short}: Σ đợt ${s}`);
    }
  }
  if (byId('tron-goi').base !== project.contract.value) out.push('Trọn gói ≠ giá HĐ');
  if (byId('khoan-tho').base + ownerBuys !== project.estimate.total) out.push('Khoán thô + phần chủ nhà ≠ dự toán');
  return out;
}

export default function ContractsPage() {
  const [sel, setSel] = useState<string>(() => (ids.includes(hashParam('hd') ?? '') ? hashParam('hd')! : 'tron-goi'));
  const [doc, setDoc] = useState<Contract | null>(null);
  const cal = useCalendar(), start = cal.start;
  const plan = useMemo(() => paymentPlan(start), [cal]);
  const bad = useMemo(issues, []);
  useEffect(() => { const f = () => { const h = hashParam('hd'); if (h && ids.includes(h)) setSel(h); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const pick = (id: string) => { setSel(id); history.replaceState(null, '', `#hop-dong?hd=${id}`); };
  const c = byId(sel);
  /** VAT dự kiến theo ngày hóa đơn (chỉ HĐ trọn gói / chìa khóa có lịch 9 đợt cố định) */
  const vatPlan = (k: Contract) => (k.fixed ? plan.vat : null);

  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Hợp đồng" sub={<>4 hình thức hợp đồng cho cùng công trình · giá chưa VAT · {ct.maskNote}</>} ok={!bad.length} okText="4 hợp đồng cộng khớp dự toán, 9 đợt" issues={bad} />

    {/* ───── Chọn hợp đồng */}
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {ct.items.map(k => {
        const on = k.id === sel;
        return <button key={k.id} onClick={() => pick(k.id)} className={`relative rounded-2xl border p-3 text-left transition ${on ? 'border-brick bg-card shadow-md ring-2 ring-brick/30' : 'border-navy/25 bg-card hover:border-navy/50'}`}>
          {k.recommended && <span className="chip absolute -top-2 right-2 bg-brick text-white">phổ biến</span>}
          <div className="text-[14px] font-semibold leading-tight text-navy">{k.name}</div>
          <div className="num mt-1 text-lg font-bold text-navy sm:text-xl">{trieu(k.base)}</div>
          <div className="text-[12px] leading-snug text-navy/60">{k.fixed ? 'giá chốt trọn gói' : 'tạm tính · theo KL thực tế'} · chưa VAT</div>
          <div className="mt-1.5 line-clamp-3 text-[12px] leading-snug text-navy/70">{k.tagline}</div>
        </button>;
      })}
    </div>

    <Compare sel={sel} onPick={pick} vatPlan={vatPlan} start={start} />

    {/* ───── Chi tiết hợp đồng đang chọn */}
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy/25 bg-beige/30 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-navy">{c.name}</h2>
          <div className="text-[12px] text-navy/60">Số: {c.no} · {c.priceType}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDoc(c)} className="btn btn-on"><Icon name="doc" className="size-4" />Xem bản mẫu</button>
          <button onClick={() => go('lien-he')} className="btn"><Icon name="send" className="size-4" />Nhận bản Word</button>
        </div>
      </div>
      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h3 className="mb-1 text-sm font-semibold text-navy">Giá hợp đồng</h3>
            <div className="space-y-1 text-sm">
              {c.breakdown.map((b, i) => <KV key={i} k={<>{b.code && <b className="mr-1 text-navy">{b.code}.</b>}{b.name}</>} v={b.amount < 0 ? `−${vnd(-b.amount)}` : vnd(b.amount)} />)}
              <KV k={<b className="text-navy">Trước VAT</b>} v={<b className="text-base text-brick">{vnd(c.base)}</b>} cls="border-t border-navy/25 pt-1" sub={c.perM2} />
              <KV k={`VAT tạm tính ${ct.vatRateContract}% (theo HĐ)`} v={vnd(c.vat)} sub={c.vatNote} />
              <KV k="Sau VAT (theo HĐ)" v={vnd(c.gross)} />
              {c.fixed ? <KV k={<>VAT dự kiến theo ngày hóa đơn <span className="text-navy/50">(khởi công {ddmmyyyy(start)})</span></>} v={vnd(plan.vat)} sub={<a href="#tien-do" className="text-brick underline">8% hóa đơn đến 31/12/2026, 10% từ 01/01/2027 — xem từng đợt →</a>} cls="text-navy/80" />
                : <p className="text-[12px] text-navy/55">VAT theo ngày lập hóa đơn từng lần thanh toán: 8% đến 31/12/2026, 10% từ 01/01/2027.</p>}
              {c.ownerBuys && <div className="mt-2 rounded-lg bg-amber-50 p-2 text-[13px] text-amber-900">
                <div className="flex justify-between gap-2"><span>+ Chủ nhà tự mua/thuê (theo đơn giá dự toán)</span><b className="num">{vnd(ownerBuys)}</b></div>
                <div className="flex justify-between gap-2"><span>≈ Tổng chi phí xây dựng</span><b className="num">{vnd(c.base + ownerBuys)}</b></div>
                <div className="mt-0.5 text-[12px] text-amber-900/80">{c.ownerBuys.text}. Bằng đúng tổng dự toán {vnd(project.estimate.total)} — khoán thô rẻ hơn khi chủ nhà mua được giá tốt hơn dự toán, nhưng tự lo đặt hàng, giao nhận, hao hụt.</div>
              </div>}
              {c.id === 'khoan-nc' && <div className="mt-2 rounded-lg bg-amber-50 p-2 text-[13px] text-amber-900">Chưa gồm toàn bộ vật tư, thiết bị, cửa, cơ khí — chủ nhà tự mua theo kế hoạch cung ứng NEW HOUSE lập (báo trước 03 ngày mỗi đợt).</div>}
            </div>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold text-navy">Phạm vi</h3>
            <ul className="space-y-1 text-[14px] text-navy/85">{c.scope.map(t => <li key={t} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{t}</li>)}</ul>
            <ul className="mt-2 space-y-1 text-[14px] text-navy/65">{c.excludes.map(t => <li key={t} className="flex gap-2"><Icon name="close" className="mt-0.5 size-4 shrink-0 text-navy/35" />{t}</li>)}</ul>
          </div>
        </div>
        <div className="space-y-4">
          <Payments c={c} />
          <div>
            <h3 className="mb-1 text-sm font-semibold text-navy">Bảo hành <span className="font-normal text-navy/50">(từ ngày bàn giao)</span></h3>
            <div className="flex flex-wrap gap-1.5">{c.warranty.map(w => <span key={w.item} className="chip border border-navy/25 bg-card text-navy">{w.item} · <b>{yrs(w)}</b></span>)}</div>
            <a href="#bao-hanh" className="mt-1 inline-block text-xs font-medium text-brick">Chi tiết bảo hành →</a>
          </div>
          <div className="space-y-1 rounded-xl bg-beige/40 p-3 text-[13.5px] text-navy/80">
            <div><b className="text-navy">Rủi ro giá:</b> {c.risk}</div>
            <div><b className="text-navy">Chậm tiến độ:</b> {c.penalty}</div>
            <div><b className="text-navy">Hợp với:</b> {c.fits}</div>
          </div>
        </div>
      </div>
    </section>

    <p className="text-[12px] leading-relaxed text-navy/55">{ct.note}</p>
    {doc && <DocViewer doc={doc.doc} title={`HĐ ${doc.name} — bản mẫu`} note={ct.maskNote} onClose={() => setDoc(null)} />}
  </div>;
}

/* ───────── Bảng so sánh 4 hợp đồng */
function Compare({ sel, onPick, vatPlan, start }: { sel: string; onPick: (id: string) => void; vatPlan: (k: Contract) => number | null; start: string }) {
  const rows: { k: string; v: (c: Contract) => ReactNode; group?: string }[] = [
    { k: 'Loại giá', v: c => c.fixed ? 'Trọn gói, giá chốt' : 'Đơn giá cố định × KL thực tế' },
    { k: 'Giá trước VAT', v: c => <b className="text-navy">{vnd(c.base)}</b> },
    { k: 'VAT tạm tính 10%', v: c => vnd(c.vat) },
    { k: 'Sau VAT (theo HĐ)', v: c => vnd(c.gross) },
    { k: 'VAT dự kiến theo ngày hóa đơn', v: c => { const v = vatPlan(c); return v === null ? <span className="text-navy/50">theo ngày từng lần</span> : <>{vnd(v)}<span className="block text-[11px] text-navy/45">khởi công {ddmmyyyy(start)}</span></>; } },
    { k: 'Tạm ứng', v: c => c.payments.advance },
    { k: 'Số lần thanh toán', v: c => `${(c.payments.pre?.length ?? 0) + c.payments.stages.length} lần${c.payments.byQuantity ? ' theo KL nghiệm thu' : ''}` },
    { k: 'Giữ lại bảo hành', v: c => `${c.payments.retention.percent}%${c.payments.retention.perPayment ? ' mỗi lần' : ''}${c.payments.retention.amount ? ` = ${vnd(c.payments.retention.amount)}` : ''} · trả sau ${c.payments.retention.months} tháng` },
    ...ct.matrix.map(m => ({ k: m.item, group: 'Ai cấp vật tư / ai làm', v: (c: Contract) => { const cell = m[c.id] as MatrixCell; return <span className="flex flex-col items-start gap-0.5"><Who w={cell[0]} />{cell[1] && <span className="text-[11px] leading-tight text-navy/55">{cell[1]}</span>}</span>; } })),
    { k: 'Bảo hành kết cấu / chống thấm / nứt', v: c => c.warranty.slice(0, 3).map(yrs).join(' / '), group: 'Bảo hành & rủi ro' },
    { k: 'Bảo hành khác', v: c => c.warranty.slice(3).map(w => `${w.item.split(' (')[0].split(' —')[0]} ${yrs(w)}`).join(' · ') || '—' },
    { k: 'Rủi ro giá', v: c => c.risk },
    { k: 'Hợp với', v: c => c.fits },
  ];
  let lastGroup = '';
  return <section className="card overflow-hidden">
    <div className="px-4 pt-3 pb-2"><h2 className="font-semibold text-navy">So sánh 4 hợp đồng</h2><p className="text-[12px] leading-snug text-navy/60">{ct.matrixNote}</p></div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-t border-navy/25 text-left text-[13px]">
        <thead><tr className="bg-beige/40">
          <th className="sticky left-0 z-10 w-[24%] bg-[#f8f3ea] px-3 py-2 text-[12px] font-medium text-navy/60">Tiêu chí</th>
          {ct.items.map(c => <th key={c.id} className={`px-2 py-2 align-top ${c.id === sel ? 'bg-brick/10' : ''}`}>
            <button onClick={() => onPick(c.id)} className="text-left text-[13px] font-semibold text-navy">{c.short}{c.id === sel && <span className="chip ml-1 bg-brick !py-0 text-white">đang xem</span>}</button>
          </th>)}
        </tr></thead>
        <tbody>
          {rows.map(r => {
            const head = r.group && r.group !== lastGroup ? r.group : null; if (r.group) lastGroup = r.group;
            return [head && <tr key={`g-${head}`}><td colSpan={5} className="border-t border-navy/25 bg-beige/25 px-3 py-1 text-[12px] font-semibold text-navy/70">{head}</td></tr>,
              <tr key={r.k} className="border-t border-navy/15 align-top">
                <td className="sticky left-0 z-10 bg-card px-3 py-1.5 text-[13px] text-navy/75">{r.k}</td>
                {ct.items.map(c => <td key={c.id} className={`num px-2 py-1.5 text-navy/85 ${c.id === sel ? 'bg-brick/[.05]' : ''}`}>{r.v(c)}</td>)}
              </tr>];
          })}
        </tbody>
      </table>
    </div>
    <div className="flex flex-wrap gap-3 border-t border-navy/25 px-4 py-2 text-[12px] text-navy/60">{(['B', 'A', 'AB', '-'] as const).map(w => <span key={w} className="flex items-center gap-1"><Who w={w} /></span>)}<span className="lg:hidden">· cuộn ngang để xem đủ 4 cột</span></div>
  </section>;
}

/* ───────── Đợt thanh toán của hợp đồng đang chọn */
function Payments({ c }: { c: Contract }) {
  const p = c.payments;
  return <div>
    <h3 className="mb-1 text-sm font-semibold text-navy">Thanh toán <span className="font-normal text-navy/50">· {p.advance}</span></h3>
    <div className="overflow-hidden rounded-xl border border-navy/25">
      <table className="w-full text-[13px]">
        <thead className="bg-beige/40 text-[12px] text-navy/60"><tr><th className="px-2 py-1 text-left font-medium">Đợt</th><th className="px-2 py-1 text-left font-medium">Mốc</th><th className="px-2 py-1 text-right font-medium">Trước VAT</th></tr></thead>
        <tbody>
          {(p.pre ?? []).map(x => <tr key={x.label} className="border-t border-navy/15 align-top"><td className="px-2 py-1 font-semibold text-navy">{x.label}</td><td className="px-2 py-1 text-navy/75">{x.milestone}</td><td className="num px-2 py-1 text-right">{vnd(x.amount)}<span className="block text-[11px] text-navy/45">không VAT</span></td></tr>)}
          {p.stages.map((s, i) => <tr key={i} className="border-t border-navy/15 align-top">
            <td className="px-2 py-1 font-semibold whitespace-nowrap text-navy">{p.byQuantity && s.percent === null ? `Lần ${i + 1}` : `Đợt ${i + 1}`}{s.percent !== null && <span className="num block font-normal text-navy/50">{s.percent}%</span>}</td>
            <td className="px-2 py-1 text-navy/75">{s.milestone}</td>
            <td className="num px-2 py-1 text-right">{s.amount !== null ? vnd(s.amount) : <span className="text-navy/45">theo KL</span>}</td>
          </tr>)}
          <tr className="border-t border-navy/25 bg-beige/20 align-top"><td className="px-2 py-1 font-semibold text-navy">Giữ lại</td><td className="px-2 py-1 text-navy/75">{p.retention.percent}%{p.retention.perPayment ? ' mỗi lần thanh toán' : ''} bảo đảm bảo hành — trả sau {p.retention.months} tháng kể từ bàn giao</td><td className="num px-2 py-1 text-right">{p.retention.amount ? vnd(p.retention.amount) : '—'}</td></tr>
        </tbody>
      </table>
    </div>
    <p className="mt-1 text-[12px] text-navy/55">{p.note}{c.id === 'tron-goi' && <> · <a href="#tien-do" className="text-brick underline">Ngày hóa đơn, VAT từng đợt →</a></>}</p>
  </div>;
}
