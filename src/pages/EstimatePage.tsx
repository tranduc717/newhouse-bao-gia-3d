import { Fragment, useEffect, useMemo, useState } from 'react';
import { choiceItems, locations, project, sections } from '../data/project';
import type { ChoiceItem, EstimateItem, EstimateSection, LevelKey } from '../data/types';
import { LEVEL_NAME, planItem, whereOf } from '../lib/gallery';
import { Modal, PlanFigure } from '../components/Photo';
import { checkEstimate, sectionItems } from '../lib/estimate';
import { ddmmyyyy, num, signed, signedTr, trieu, unitLabel, vnd } from '../lib/format';
import { go } from '../lib/router';
import { evaluate, useChoices } from '../lib/choices';
import { vatSchedule } from '../data/project';
import Icon from '../components/Icon';
import VatEstimate from '../components/VatEstimate';
import NormEstimate from '../components/NormEstimate';
import { quantityUpdate } from '../data/project';

const choiceOf = (it: EstimateItem): ChoiceItem | undefined => it.choiceItem ? choiceItems.find(c => c.id === it.choiceItem) : undefined;
const qtyText = (it: EstimateItem) => it.kind === 'adjust' ? '1 khoản' : it.unit === '%' ? `${num(it.qty * 100, 1)}% × ${vnd(it.base ?? 0)}` : `${num(it.qty, 6)} ${unitLabel(it.unit)}`;

type Filter = 'all' | 'ab' | 'hl' | 'vt' | 'kl';
type OpenPlan = (code: string, lv: LevelKey) => void;
/** Dòng đã đổi KL theo bản vẽ (việc 17) hoặc dòng điều chỉnh */
const klChanged = (it: EstimateItem) => it.kind === 'adjust' || (it.qtyContract !== undefined && it.qty !== it.qtyContract);
const passes = (it: EstimateItem, f: Filter) => f === 'all' || (f === 'ab' ? !!it.choiceItem : f === 'hl' ? !!it.highlighted : f === 'kl' ? klChanged(it) : !!locations.map[it.code]);

export default function EstimatePage() {
  const check = useMemo(checkEstimate, []);
  const [open, setOpen] = useState<Set<string>>(() => new Set(window.innerWidth >= 1024 ? sections.map(s => s.code) : ['B']));
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [plan, setPlan] = useState<{ code: string; lv: LevelKey } | null>(null);

  const toggleSec = (c: string) => setOpen(o => { const n = new Set(o); if (n.has(c)) n.delete(c); else n.add(c); return n; });
  const pick = (code: string) => setSelected(s => (s === code ? null : code));
  const openPlan: OpenPlan = (code, lv) => setPlan({ code, lv });
  useEffect(() => { if (filter !== 'all') setOpen(new Set(sections.map(s => s.code))); }, [filter]);

  return <div>
    {/* ───── Bảng */}
    <div className="space-y-3 p-3 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-navy">Dự toán chi tiết</h1>
          <p className="text-xs text-navy/60">{check.lines} dòng · 6 mục A–F · chạm dòng để xem vị trí, mở mặt bằng tầng</p>
        </div>
        <span className={`chip ${check.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{check.ok ? '✓ Cộng lại khớp từng dòng, tiểu mục, tổng' : `⚠ ${check.issues.join('; ')}`}</span>
      </header>

      <div className="flex flex-wrap items-center gap-1.5">
        {([['all', 'Tất cả'], ['kl', 'KL theo bản vẽ'], ['ab', 'Có phương án A/B'], ['hl', 'Điểm nhấn'], ['vt', 'Có vị trí']] as [Filter, string][]).map(([f, l]) =>
          <button key={f} onClick={() => setFilter(f)} className={`chip border ${filter === f ? 'border-navy bg-navy text-white' : 'border-navy/15 bg-white text-navy'}`}>{l}</button>)}
        <span className="flex-1" />
        <button className="text-xs font-medium text-brick" onClick={() => setOpen(o => o.size === sections.length ? new Set() : new Set(sections.map(s => s.code)))}>{open.size === sections.length ? 'Gập tất cả' : 'Mở tất cả'}</button>
      </div>

      <QtyNotice onShow={() => setFilter('kl')} />

      {sections.map(s => <Section key={s.code} s={s} open={open.has(s.code)} onToggle={() => toggleSec(s.code)} selected={selected} onPick={pick} filter={filter} onPlan={openPlan} />)}

      <Totals total={check.total} />
      <NormEstimate />
    </div>
    <PlanModal plan={plan} onClose={() => setPlan(null)} onLevel={lv => setPlan(p => (p ? { ...p, lv } : p))} />
  </div>;
}

/** Hộp thoại "Xem trên mặt bằng": ảnh mặt bằng tầng + phòng của dòng dự toán tô đỏ */
function PlanModal({ plan, onClose, onLevel }: { plan: { code: string; lv: LevelKey } | null; onClose: () => void; onLevel: (lv: LevelKey) => void }) {
  const w = plan ? whereOf(plan.code) : null;
  const it = plan ? planItem(plan.lv) : undefined;
  const item = plan ? sections.flatMap(sectionItems).find(i => i.code === plan.code) : undefined;
  return <Modal open={!!(plan && it)} onClose={onClose} title={item ? `${item.code} · ${item.name}` : 'Mặt bằng'}>
    {plan && it && w && <div className="space-y-3">
      <div className="text-sm text-navy/80">Vị trí: <b className="text-navy">{w.text}</b></div>
      {w.levels.length > 1 && <div className="flex flex-wrap gap-1.5">{w.levels.map(lv => <button key={lv} className={`btn !py-1 text-xs ${lv === plan.lv ? 'btn-on' : ''}`} onClick={() => onLevel(lv)}>{LEVEL_NAME[lv]}</button>)}</div>}
      <PlanFigure it={it} highlight={w.rooms.length ? w.rooms : undefined} eager />
      {!w.rooms.some(r => it.level && r.startsWith(it.level.toLowerCase())) && <p className="text-[11px] text-navy/60">Hạng mục theo bộ phận ({w.text}) — xem vị trí trên ảnh, số phòng để tham chiếu.</p>}
    </div>}
  </Modal>;
}

/** Vị trí của dòng đang chọn + nút mở mặt bằng từng tầng */
function WhereBox({ it, onPlan }: { it: EstimateItem; onPlan: OpenPlan }) {
  const w = whereOf(it.code);
  if (!w) return <div className="px-4 py-2 text-[11px] text-navy/60 md:px-3">Dòng này không gắn vị trí riêng (thiết bị rời, vật liệu phụ hoặc khoản chung).</div>;
  return <div className="flex flex-wrap items-center gap-1.5 bg-brick/[.06] px-4 py-2 text-xs md:px-3">
    <Icon name="pin" className="size-4 text-brick" /><span className="text-navy/80">Vị trí:</span><b className="mr-1 text-navy">{w.text}</b>
    {w.levels.length ? w.levels.map(lv => <button key={lv} onClick={() => onPlan(it.code, lv)} className="chip border border-navy/20 bg-white text-navy"><Icon name="plan" className="size-3.5" />Xem mặt bằng {LEVEL_NAME[lv]}</button>)
      : <span className="text-navy/60">(phần ngầm — không có ảnh mặt bằng)</span>}
  </div>;
}

function Section({ s, open, onToggle, selected, onPick, filter, onPlan }: { s: EstimateSection; open: boolean; onToggle: () => void; selected: string | null; onPick: (c: string) => void; filter: Filter; onPlan: OpenPlan }) {
  const inc = s.includedInTotal !== false;
  const blocks = s.groups ? s.groups.map(g => ({ head: g, items: g.items })) : [{ head: null, items: s.items ?? [] }];
  const count = sectionItems(s).length;
  const shown = sectionItems(s).filter(i => passes(i, filter)).length;
  if (filter !== 'all' && shown === 0) return null;
  return <section className="card overflow-hidden">
    <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left" aria-expanded={open}>
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy text-sm font-bold text-white">{s.code}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-navy">{s.name}</span>
        <span className="block text-[11px] text-navy/60">{filter === 'all' ? `${count} dòng` : `${shown}/${count} dòng`}{s.note ? ` · ${s.note}` : ''}{!inc && ' · miễn phí, không cộng vào tổng'}</span>
      </span>
      <span className={`num text-right text-sm font-semibold ${inc ? 'text-navy' : 'text-navy/40 line-through'}`}>{vnd(s.subtotal)}<span className="block text-[10px] font-normal text-navy/50 no-underline sm:hidden">{trieu(s.subtotal)}</span></span>
      <Icon name="chevron" className={`size-4 shrink-0 text-navy/50 transition ${open ? 'rotate-90' : ''}`} />
    </button>
    {open && <div className="border-t border-navy/10">
      {blocks.map((b, bi) => {
        const items = b.items.filter(i => passes(i, filter));
        if (!items.length) return null;
        return <div key={bi}>
          {b.head && <div className="flex items-baseline justify-between gap-2 bg-beige/60 px-4 py-1.5 text-xs font-semibold text-navy"><span>{b.head.code} · {b.head.name}</span><span className="num whitespace-nowrap">{vnd(b.head.subtotal)}</span></div>}
          {/* bảng (≥ md) */}
          <table className="hidden w-full text-sm md:table">
            <thead className="text-[11px] text-navy/50"><tr className="border-b border-navy/5">
              <th className="w-16 px-3 py-1.5 text-left font-medium">Mã</th><th className="px-2 py-1.5 text-left font-medium">Hạng mục</th>
              <th className="w-24 px-2 py-1.5 text-right font-medium">Khối lượng</th><th className="w-24 px-2 py-1.5 text-right font-medium">Đơn giá</th>
              <th className="w-28 px-3 py-1.5 text-right font-medium">Thành tiền</th></tr></thead>
            <tbody>{items.map(it => <Fragment key={it.code}><Row it={it} sel={selected === it.code} onPick={onPick} inc={inc} />{selected === it.code && <tr><td colSpan={5} className="p-0"><WhereBox it={it} onPlan={onPlan} /></td></tr>}</Fragment>)}</tbody>
          </table>
          {/* thẻ (điện thoại) */}
          <div className="divide-y divide-navy/5 md:hidden">{items.map(it => <Fragment key={it.code}><CardRow it={it} sel={selected === it.code} onPick={onPick} inc={inc} />{selected === it.code && <WhereBox it={it} onPlan={onPlan} />}</Fragment>)}</div>
        </div>;
      })}
      {s.items?.[0]?.normReference && <div className="border-t border-navy/10 bg-beige/40 px-4 py-2 text-xs text-navy/80">
        Tham khảo: {s.items[0].normReference.label} ≈ <b className="num">{trieu(s.items[0].normReference.amount_approx)}</b> — NEW HOUSE miễn phí khi nhận thi công.
      </div>}
    </div>}
  </section>;
}

function Extra({ it }: { it: EstimateItem }) {
  const ch = choiceOf(it);
  return <>
    {it.material && <div className="mt-0.5 text-[11px] text-navy/60">{it.material}</div>}
    {it.qtyContract !== undefined && it.qty !== it.qtyContract && <div className="mt-1"><span className="chip bg-amber-50 text-amber-800">KL theo bản vẽ · HĐ {num(it.qtyContract, 2)} {unitLabel(it.unit)} <span className="num">({signed(it.amount - (it.amountContract ?? it.amount))})</span></span></div>}
    {it.qtyNote && <div className="mt-0.5 text-[11px] italic text-navy/50">{it.qtyNote}</div>}
    {ch && <AbChips ch={ch} />}
    {it.addedAt && <div className="mt-1"><span className="chip bg-amber-50 text-amber-800">Đã vào giá từ {ddmmyyyy(it.addedAt)}</span></div>}
    {it.note && !it.addedAt && <div className="mt-0.5 text-[11px] italic text-navy/50">{it.note}</div>}
  </>;
}

/** Chip A/B → trang Phương án A/B (#/phuong-an?ab=<id>); hiện lựa chọn hiện tại của người xem */
function AbChips({ ch }: { ch: ChoiceItem }) {
  const s = useChoices();
  const side = s.side[ch.id], q = ch.quotes[s.quote[ch.id]];
  const open = (e: React.SyntheticEvent) => { e.stopPropagation(); e.preventDefault(); go(`phuong-an?ab=${ch.id}`); };
  return <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px]">
    <span role="link" tabIndex={0} onClick={open} onKeyDown={e => { if (e.key === 'Enter') open(e); }} className={`chip cursor-pointer ${side === 'A' ? 'bg-navy text-white' : 'border border-navy/25 text-navy/70'}`}>A · {ch.optionA.label}</span>
    <span role="link" tabIndex={0} onClick={open} onKeyDown={e => { if (e.key === 'Enter') open(e); }} className={`chip cursor-pointer ${side === 'B' ? 'bg-brick text-white' : 'border border-dashed border-navy/30 text-navy/70'}`}>B · {side === 'B' ? `báo giá ${s.quote[ch.id] + 1}` : `${ch.quotes.length} báo giá`} <span className="num">{signedTr(side === 'B' ? q.delta : ch.optionB.delta ?? 0)}</span></span>
    <span role="link" tabIndex={0} onClick={open} onKeyDown={e => { if (e.key === 'Enter') open(e); }} className="cursor-pointer font-medium text-brick">So sánh →</span>
  </div>;
}

function Row({ it, sel, onPick, inc }: { it: EstimateItem; sel: boolean; onPick: (c: string) => void; inc: boolean }) {
  const has3d = !!locations.map[it.code];
  return <tr onClick={() => onPick(it.code)} className={`cursor-pointer border-b border-navy/5 align-top transition last:border-0 ${sel ? 'bg-brick/10' : it.kind === 'adjust' ? 'bg-amber-50/60' : 'hover:bg-beige/40'} ${it.amount === 0 ? 'text-navy/75' : ''}`}>
    <td className="px-3 py-2 text-xs font-semibold text-navy"><span className="flex items-center gap-1">{it.highlighted && <span className="size-1.5 rounded-full bg-brick" title="Điểm nhấn" />}{it.code}</span></td>
    <td className="px-2 py-2"><div className="flex items-start gap-1.5"><span className="flex-1 text-navy">{it.name}</span>{has3d && <Icon name="pin" className={`mt-0.5 size-4 shrink-0 ${sel ? 'text-brick' : 'text-navy/35'}`} />}</div><Extra it={it} /></td>
    <td className="num px-2 py-2 text-right text-xs whitespace-nowrap">{qtyText(it)}</td>
    <td className="num px-2 py-2 text-right text-xs">{it.unit === '%' ? '' : vnd(it.unitPrice)}</td>
    <td className={`num px-3 py-2 text-right font-semibold ${inc ? 'text-navy' : 'text-navy/40 line-through'}`}>{vnd(it.amount)}</td>
  </tr>;
}

function CardRow({ it, sel, onPick, inc }: { it: EstimateItem; sel: boolean; onPick: (c: string) => void; inc: boolean }) {
  const has3d = !!locations.map[it.code];
  return <button onClick={() => onPick(it.code)} className={`block w-full px-4 py-3 text-left transition ${sel ? 'bg-brick/10' : it.kind === 'adjust' ? 'bg-amber-50/60' : 'active:bg-beige/50'} ${it.amount === 0 ? 'bg-navy/[.02]' : ''}`}>
    <div className="flex items-start gap-2">
      <span className="mt-0.5 w-12 shrink-0 text-[11px] font-semibold text-navy">{it.code}{it.highlighted && <span className="ml-1 inline-block size-1.5 rounded-full bg-brick align-middle" />}</span>
      <span className="min-w-0 flex-1 text-sm leading-snug text-navy">{it.name}</span>
      {has3d && <Icon name="pin" className={`size-4 shrink-0 ${sel ? 'text-brick' : 'text-navy/35'}`} />}
    </div>
    <div className="ml-14"><Extra it={it} />
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span className="num text-[11px] text-navy/60">{qtyText(it)}{it.unit !== '%' && <> × {vnd(it.unitPrice)}</>}</span>
        <span className={`num text-sm font-semibold ${inc ? 'text-navy' : 'text-navy/40 line-through'}`}>{vnd(it.amount)}</span>
      </div>
    </div>
  </button>;
}

/** Nếu người xem đã chọn B ở trang Phương án A/B: nhắc giá HĐ tham khảo */
function ChoiceNote() {
  const s = useChoices();
  const e = useMemo(() => evaluate(s), [s]);
  if (!e.nB) return <a href="#phuong-an" className="block text-xs font-medium text-brick">So sánh 6 hạng mục phương án A/B →</a>;
  return <a href="#phuong-an" className="block rounded-lg bg-brick/10 p-2 text-xs text-navy">Theo lựa chọn B ({e.nB}/6 hạng mục): chênh <b className="num">{signedTr(e.delta)}</b> → giá HĐ tham khảo <b className="num">{vnd(e.contract)} đ</b> <span className="font-medium text-brick">xem →</span></a>;
}

function Totals({ total }: { total: number }) {
  const adj = project.estimate.adjustments;
  return <section className="card space-y-2 p-4 text-sm">
    <div className="flex justify-between gap-2"><span>Tổng dự toán <span className="text-navy/50">(B + C + D + E + F; mục A miễn phí)</span></span><b className="num">{vnd(total)}</b></div>
    <div className="flex justify-between gap-2 text-base"><span className="font-semibold text-navy">Giá hợp đồng trọn gói</span><b className="num text-brick">{vnd(project.contract.value)} đ</b></div>
    <div className="text-xs text-navy/60">{project.contract.valueInWords} · làm tròn tới hàng trăm nghìn · chưa gồm VAT ({vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `hóa đơn đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(', ')}, theo ngày hóa đơn từng đợt)</div>
    <VatEstimate />
    <ChoiceNote />
    <details className="rounded-lg bg-beige/50 p-2 text-xs text-navy/80">
      <summary className="cursor-pointer font-medium text-navy">So với bảng gốc {vnd(project.estimate.originalSheet.total)}</summary>
      <ul className="mt-1 space-y-0.5">{adj.map(a => <li key={a.code} className="flex justify-between gap-2"><span>{a.code}: {a.text}</span><b className="num whitespace-nowrap">+{vnd(a.delta)}</b></li>)}</ul>
    </details>
  </section>;
}

/** Việc 17: KL dòng C, D theo bản vẽ (K8), giữ đơn giá + giá trọn gói */
function QtyNotice({ onShow }: { onShow: () => void }) {
  const q = quantityUpdate; const n = sections.flatMap(sectionItems).filter(i => i.qtyContract !== undefined && i.qty !== i.qtyContract).length;
  return <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-navy/85">
    <b className="text-navy">Khối lượng mục C, D đã cập nhật theo bản vẽ</b> ({n} dòng, bóc tách K8) — giữ nguyên đơn giá hợp đồng; dòng <b>C.ĐC</b> <span className="num">+{vnd(q.adjustments['C.ĐC'])}</span> và <b>D.ĐC</b> <span className="num">+{vnd(q.adjustments['D.ĐC'])}</span> bù phần chênh nên <b>giá trọn gói không đổi</b>. Sơn C.9 giữ m² sàn (bản vẽ tính m² tường).
    <button onClick={onShow} className="ml-1 font-medium text-brick">Xem các dòng →</button>
  </div>;
}
