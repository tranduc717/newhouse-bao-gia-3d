import { useEffect, useMemo, useState } from 'react';
import { auxRule, choiceItems, choiceMeta, gallery, project } from '../data/project';
import { imgUrl, srcSet } from '../lib/gallery';
import { colorSchemes, schemeById, schemes, useSchemeId } from '../lib/scheme';
import type { ChoiceItem } from '../data/types';
import { cheapest, defaultState, evaluate, isDefault, setAll, setAux, setChoices, setQuote, setSide, useChoices, type Eval, type ItemEval } from '../lib/choices';
import SchemePicker, { SchemeCards } from '../components/SchemePicker';
import { checkEstimate } from '../lib/estimate';
import { paymentPlan, useCalendar } from '../lib/schedule';
import { ddmmyyyy, num, signed, signedTr, trieu, unitLabel, vnd } from '../lib/format';
import { go } from '../lib/router';
import Icon from '../components/Icon';
import { PageHead } from '../components/Ui';
import PrintButton from '../print/PrintButton';
import { PhuongAnDoc } from '../print/docs';

const abFromHash = () => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('ab');
const dCls = (d: number) => (d < 0 ? 'text-emerald-700' : d > 0 ? 'text-brick' : 'text-navy/60');
const unitTxt = (c: ChoiceItem) => (c.id === 'ab4' ? 'm² sàn' : unitLabel(c.unit));

/** Kiểm cộng A/B ngay trên trang: ΣA = Σ dòng dự toán, báo giá = KL × ĐG, tổng mặc định khớp project.json */
function abIssues(): string[] {
  const out: string[] = [];
  const e = evaluate(defaultState());
  if (e.sumA !== choiceMeta.totals.optionA) out.push(`ΣA ${e.sumA} ≠ ${choiceMeta.totals.optionA}`);
  if (e.delta !== 0 || e.contract !== project.contract.value) out.push('Mặc định (tất cả A) phải bằng giá HĐ');
  for (const c of choiceItems) for (const q of c.quotes) if (Math.round(c.qty * q.unitPrice) !== q.amount) out.push(`${c.id}: ${q.label} KL × ĐG`);
  const sb = choiceItems.reduce((a, c) => a + c.quotes[c.defaultQuote].amount, 0);
  if (sb !== choiceMeta.totals.optionBDefault) out.push(`ΣB ${sb} ≠ ${choiceMeta.totals.optionBDefault}`);
  return [...out, ...checkEstimate().issues];
}

export default function ChoicesPage() {
  const s = useChoices();
  const e = useMemo(() => evaluate(s), [s]);
  const cal = useCalendar(), start = cal.start;
  const plan = useMemo(() => paymentPlan(start, e.contract), [cal, e.contract]);
  const planA = useMemo(() => paymentPlan(start), [cal]);
  const issues = useMemo(abIssues, []);
  const [focus, setFocus] = useState<string | null>(abFromHash);
  const [showImg, setShowImg] = useState(true);

  useEffect(() => {
    const onHash = () => { const ab = abFromHash(); if (ab) setFocus(ab); };
    window.addEventListener('hashchange', onHash);
    const ab = abFromHash();
    if (ab) window.setTimeout(() => document.getElementById(`ab-${ab}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const focusItem = choiceItems.find(c => c.id === focus) ?? null;
  const view = (id: string) => { setFocus(f => (f === id ? null : id)); if (!showImg) setShowImg(true); };
  const focusRow = focusItem ? e.rows.find(r => r.item.id === focusItem.id)! : null;

  return <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,40%)] lg:gap-6 lg:px-8 lg:py-10">
    {/* ───── Ảnh tĩnh hạng mục (A ↔ B) + ô màu phối màu */}
    <div className="sticky top-[var(--hh)] z-20 border-b border-navy/25 bg-paper lg:order-2 lg:top-[calc(var(--hh)+1.5rem)] lg:h-[460px] lg:rounded-2xl lg:border lg:bg-[#f6f1e8]">
      <div className={`flex flex-col overflow-hidden transition-[height] ${showImg ? 'h-[44dvh]' : 'h-0'} lg:!h-full`}>
        <div className="shrink-0 px-2 pt-2" onClick={() => setFocus(null)}><SchemePicker compact /></div>
        <div className="min-h-0 flex-1 p-2">{showImg && (focusItem ? <ItemImage c={focusItem} side={focusRow?.side ?? 'A'} /> : <SchemeImage />)}</div>
        <div className="shrink-0 border-t border-navy/15 bg-card px-3 py-1.5 text-xs">
          {focusRow ? <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-navy">{focusRow.item.name} · <span className={focusRow.side === 'B' ? 'text-brick' : ''}>{focusRow.side === 'A' ? 'A' : `B${focusRow.quote + 1}`}</span> <span className="font-normal text-navy/70">{focusRow.side === 'A' ? focusRow.item.optionA.label : focusRow.item.quotes[focusRow.quote].label}</span></div>
              {focusRow.item.visual.note && <div className="line-clamp-2 text-[11px] text-navy/70">{focusRow.item.visual.note}</div>}
            </div>
            <button onClick={() => setFocus(null)} aria-label="Bỏ chọn"><Icon name="close" className="size-4 text-navy/60" /></button>
          </div> : <div className="num text-navy/80">
            {e.nB ? <>B {e.nB}/6 · chênh <b className={dCls(e.delta)}>{signedTr(e.delta)}</b> · HĐ tham khảo <b className="text-navy">{trieu(e.contract)}</b></> : <>Đang xem phương án A (đúng hợp đồng) · chạm <Icon name="eye" className="inline size-3.5" /> để xem vị trí hạng mục</>}
          </div>}
        </div>
      </div>
      <button onClick={() => setShowImg(v => !v)} className="flex w-full items-center justify-center gap-1 py-1 text-[12px] font-medium text-navy/70 lg:hidden">
        <Icon name="image" className="size-3.5" />{showImg ? 'Thu gọn ảnh' : 'Hiện ảnh hạng mục'}
      </button>
    </div>

    {/* ───── Nội dung */}
    <div className="min-w-0 space-y-4 px-4 py-6 sm:px-8 lg:order-1 lg:p-0">
      <PageHead title="Phương án A/B" sub="6 hạng mục. A là vật liệu theo hợp đồng; B là vật liệu thay thế, mỗi hạng mục 3 báo giá thị trường." ok={!issues.length} okText={`18 báo giá cộng khớp · A ${vnd(choiceMeta.totals.optionA)}`} issues={issues} right={<PrintButton file="Phuong an A-B" Doc={PhuongAnDoc} />} />

      <Summary e={e} plan={plan} planA={planA} start={start} />
      {choiceItems.map(c => <ItemCard key={c.id} c={c} r={e.rows.find(r => r.item.id === c.id)!} focused={focus === c.id} onView={() => view(c.id)} />)}
      <section className="card space-y-2 p-4">
        <h2 className="text-sm font-semibold text-navy">Phối màu mặt tiền: 3 phương án</h2>
        {colorSchemes.chosenNote && <p className="text-xs text-navy/75">★ {colorSchemes.chosenNote} Đổi màu không đổi giá.</p>}
        <SchemeCards onPick={() => { setFocus(null); setShowImg(true); }} />
        <a href="#sa-ban" className="block text-xs font-medium text-brick">Bảng màu từng bộ phận ở trang Sa bàn →</a>
      </section>
      <section className="card p-4 text-xs leading-relaxed text-navy/75">
        <h2 className="mb-1 text-sm font-semibold text-navy">Cách áp dụng</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Giá hợp đồng ký {vnd(project.contract.value)} đ tính theo <b>phương án A</b>. Chọn B ở trang này chỉ để so sánh — tổng và giá HĐ ở đây là <b>tham khảo</b>.</li>
          <li>{choiceMeta.priceNote}</li>
          <li>Khi chủ nhà chốt B: hai bên lập phụ lục, chênh lệch tính như phát sinh — {project.contract.changeOrders.toLowerCase()}.</li>
          <li>Ảnh hạng mục là ảnh minh họa (tô đỏ = vị trí hạng mục); màu vật liệu xem ở ô màu theo phương án phối màu đang chọn (đổi ở phía trên ảnh hoặc trang Sa bàn); kiểu lan can B là minh họa.</li>
        </ul>
      </section>
    </div>
  </div>;
}

/* ───────── Ảnh tĩnh hạng mục: ab5 có ảnh riêng A (kính) ↔ B (sắt hộp); hạng mục khác 1 ảnh vị trí */
const VD = choiceMeta.visualDir;
function Pic({ dir, id, w, h, alt, tag }: { dir: string; id: string; w: number; h: number; alt: string; tag: string }) {
  const W = [600, 1200];
  return <div className="relative h-full w-full">
    <img key={id} src={imgUrl(dir, id, W[0])} srcSet={srcSet(dir, id, W)} sizes="(min-width: 1024px) 40vw, 100vw" width={w} height={h} alt={`${gallery.label}: ${alt}`} className="absolute inset-0 h-full w-full object-contain" decoding="async" />
    <span className="pointer-events-none absolute bottom-0 left-0 bg-card/90 px-2 py-0.5 text-[12px] font-medium text-navy shadow">{tag}</span>
  </div>;
}
function ItemImage({ c, side }: { c: ChoiceItem; side: 'A' | 'B' }) {
  const v = c.visual, two = !!v.imgB;
  return <Pic dir={VD} id={side === 'B' && v.imgB ? v.imgB : v.img} w={v.w} h={v.h} alt={`${c.name}${two ? `, phương án ${side}` : ''}`} tag={`${gallery.label}${two ? ` · ${side}` : ''}`} />;
}
/** Chưa chọn hạng mục: mặt tiền theo phương án phối màu đang chọn */
function SchemeImage() {
  const s = schemeById(useSchemeId()), i = schemes.indexOf(s);
  return <Pic dir={colorSchemes.imageDir} id={s.image.img} w={s.image.w} h={s.image.h} alt={`phối màu ${i + 1}, ${s.name}`} tag={`${gallery.label} · Màu ${i + 1}${s.id === colorSchemes.chosen ? ' ★ đã chọn' : ''}`} />;
}

/** Ô màu vật liệu của hạng mục theo phương án phối màu đang chọn */
const SWATCH_MATS: Record<string, string[]> = { ab1: ['floor'], ab2: ['frame', 'glass'], ab3: ['tile'], ab4: ['wall', 'wallExt', 'accent'], ab5: ['steel', 'wood', 'glass'], ab6: [] };
function Swatches({ id }: { id: string }) {
  const sc = schemeById(useSchemeId());
  const mats = SWATCH_MATS[id] ?? [];
  const list = sc.items.filter(i => i.mat.some(m => mats.includes(m))).slice(0, 4);
  if (!list.length) return null;
  return <div className="flex flex-wrap items-center gap-1.5 px-4 pb-1 text-[12px] text-navy/70">
    <span>Màu ({sc.name}):</span>
    {list.map(i => <span key={i.part} className="inline-flex items-center gap-1 border border-navy/25 bg-card px-1.5 py-0.5"><i className="size-3 rounded-full border border-navy/35" style={{ background: i.hex }} />{i.part}</span>)}
  </div>;
}

/* ───────── Tổng theo lựa chọn */
function Summary({ e, plan, planA, start }: { e: Eval; plan: ReturnType<typeof paymentPlan>; planA: ReturnType<typeof paymentPlan>; start: string }) {
  const s = useChoices();
  const allBDef = choiceItems.every(c => s.side[c.id] === 'B' && s.quote[c.id] === c.defaultQuote);
  const allBCheap = choiceItems.every(c => s.side[c.id] === 'B' && s.quote[c.id] === cheapest(c));
  const split = plan.vatSplit.map(v => `${v.rate}%`).join(' + ');
  const Row = ({ k, v, cls = '', sub }: { k: React.ReactNode; v: React.ReactNode; cls?: string; sub?: React.ReactNode }) =>
    <div className={`flex items-baseline justify-between gap-3 ${cls}`}><span>{k}{sub && <span className="block text-[12px] font-normal text-navy/55">{sub}</span>}</span><span className="num whitespace-nowrap">{v}</span></div>;
  return <section className="card overflow-hidden">
    <div className="flex flex-wrap gap-1.5 border-b border-navy/25 px-4 py-3">
      <button className={`chip border ${isDefault(s) || (e.nB === 0) ? 'border-navy bg-navy text-white' : 'border-navy/35 bg-card text-navy'}`} onClick={() => setAll('A')}>Tất cả A (hợp đồng)</button>
      <button className={`chip border ${allBDef ? 'border-brick bg-brick text-white' : 'border-navy/35 bg-card text-navy'}`} onClick={() => setAll('B', 'default')}>Tất cả B · báo giá mặc định</button>
      {choiceItems.some(c => cheapest(c) !== c.defaultQuote) && <button className={`chip border ${allBCheap && !allBDef ? 'border-brick bg-brick text-white' : 'border-navy/35 bg-card text-navy'}`} onClick={() => setAll('B', 'cheapest')}>Tất cả B · rẻ nhất</button>}
      {!isDefault(s) && <button className="ml-auto text-xs font-medium text-brick" onClick={() => setChoices(() => defaultState())}>Đặt lại</button>}
    </div>
    <div className="grid gap-4 p-4 md:grid-cols-[1fr_auto]">
      <div className="space-y-1.5 text-sm">
        <Row k="Dự toán theo hợp đồng (phương án A)" v={vnd(project.estimate.total)} />
        <Row k={<>Chênh lệch 6 hạng mục <span className="text-navy/50">(B {e.nB}/6)</span></>} v={<b className={dCls(e.direct)}>{signed(e.direct)}</b>} sub={<>A {vnd(e.sumA)} → đang chọn {vnd(e.sum)}</>} />
        {s.aux && <Row k="Vật liệu phụ tính lại" v={<span className={dCls(e.auxDelta)}>{signed(e.auxDelta)}</span>} sub={e.aux.map(a => `${a.line} ${num(a.rate * 100, 0)}%: ${signed(a.delta)}`).join(' · ')} />}
        <Row k={<b className="text-navy">Tổng dự toán tham khảo</b>} v={<b>{vnd(e.total)}</b>} cls="border-t border-navy/25 pt-1.5" />
        <Row k={<b className="text-navy">Giá HĐ tham khảo <span className="font-normal text-navy/50">(làm tròn trăm nghìn)</span></b>} v={<b className="text-base text-brick">{vnd(e.contract)} đ</b>}
          sub={e.contractDelta ? <>so với HĐ ký {vnd(project.contract.value)}: <b className={dCls(e.contractDelta)}>{signed(e.contractDelta)}</b></> : 'bằng giá hợp đồng ký'} />
        {plan.vat > 0 && <>
          <Row k={<>VAT dự kiến <span className="text-navy/50">({split}, khởi công {ddmmyyyy(start)})</span></>} v={vnd(plan.vat)} cls="text-navy/80" />
          <Row k={<span className="font-medium text-navy">Tổng sau VAT tham khảo</span>} v={<b className="text-navy">{vnd(plan.gross)}</b>}
            sub={plan.gross !== planA.gross ? <>so với hợp đồng {vnd(planA.gross)}: <b className={dCls(plan.gross - planA.gross)}>{signed(plan.gross - planA.gross)}</b></> : undefined} />
        </>}
        <a href="#tien-do" className="block pt-1 text-xs font-medium text-brick">VAT theo ngày hóa đơn 9 đợt — đổi ngày khởi công ở trang Tiến độ →</a>
      </div>
      <div className="md:w-56">
        <Bars e={e} />
        <label className="mt-3 flex cursor-pointer items-start gap-2 text-[12px] leading-snug text-navy/70">
          <input type="checkbox" className="mt-0.5 accent-[#B04A33]" checked={s.aux} onChange={ev => setAux(ev.target.checked)} />
          <span>{auxRule.text}</span>
        </label>
      </div>
    </div>
  </section>;
}

function Bars({ e }: { e: Eval }) {
  const max = Math.max(...e.rows.map(r => Math.max(r.amountA, r.amount)));
  return <div className="space-y-1.5">
    <div className="flex items-center gap-3 text-[11px] text-navy/60"><span className="flex items-center gap-1"><i className="inline-block h-1.5 w-4 bg-navy/25" />A</span><span className="flex items-center gap-1"><i className="inline-block h-1.5 w-4 bg-brick" />đang chọn</span></div>
    {e.rows.map(r => <a key={r.item.id} href={`#phuong-an?ab=${r.item.id}`} className="block">
      <div className="flex justify-between text-[11px] text-navy/70"><span className="truncate">{r.item.name}</span><span className={`num ${dCls(r.delta)}`}>{r.delta ? signedTr(r.delta) : 'A'}</span></div>
      <div className="relative h-2 bg-beige">
        <div className="absolute inset-y-0 left-0 bg-navy/25" style={{ width: `${(r.amountA / max) * 100}%` }} />
        <div className={`absolute left-0 h-1 translate-y-0.5 ${r.side === 'B' ? 'bg-brick' : 'bg-navy/60'}`} style={{ width: `${(r.amount / max) * 100}%` }} />
      </div>
    </a>)}
  </div>;
}

/* ───────── Một hạng mục */
function ItemCard({ c, r, focused, onView }: { c: ChoiceItem; r: ItemEval; focused: boolean; onView: () => void }) {
  const u = unitTxt(c);
  return <section id={`ab-${c.id}`} className={`card scroll-mt-[60dvh] overflow-hidden lg:scroll-mt-28 ${focused ? 'ring-2 ring-brick/50' : ''}`}>
    <div className="flex items-start gap-3 px-4 pt-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy text-[12px] font-bold uppercase text-white">{c.id}</span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-navy">{c.name}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[12px] text-navy/60">
          <span className="num">{c.qtyLabel}</span>·
          {c.lines.map(l => <button key={l} onClick={() => go('du-toan')} className="chip border border-navy/35 bg-card !px-1.5 text-navy">{l}</button>)}
        </div>
      </div>
      <button onClick={onView} className={`btn !px-2 !py-1 text-xs ${focused ? 'btn-on' : ''}`} aria-label="Xem ảnh hạng mục"><Icon name="eye" className="size-4" /><span className="hidden sm:inline">Ảnh</span></button>
    </div>

    <div className="mt-2"><Swatches id={c.id} /></div>
    {/* A | B */}
    <div className="mx-4 mt-3 grid grid-cols-2 rounded-lg bg-beige/60 p-0.5 text-sm font-semibold">
      {(['A', 'B'] as const).map(sd => <button key={sd} onClick={() => setSide(c.id, sd)} className={`rounded-md py-1.5 transition ${r.side === sd ? (sd === 'A' ? 'bg-navy text-white shadow' : 'bg-brick text-white shadow') : 'text-navy/70'}`}>
        Phương án {sd}{sd === 'B' && <span className="num ml-1 text-[12px] font-normal">· {signedTr(c.quotes[r.quote].delta)}</span>}
      </button>)}
    </div>

    <div className="space-y-2 p-4">
      {/* A */}
      <button onClick={() => setSide(c.id, 'A')} className={`block w-full rounded-xl border p-3 text-left transition ${r.side === 'A' ? 'border-navy bg-navy/[.04]' : 'border-navy/25 opacity-75'}`}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium text-navy"><span className="chip mr-1 bg-navy text-white">A</span>{c.optionA.label}</span>
          <span className="num text-sm font-semibold text-navy">{vnd(c.optionA.amount)}</span>
        </div>
        <div className="num mt-0.5 text-[12px] text-navy/60">{c.optionA.unitPrice ? <>{vnd(c.optionA.unitPrice)} đ/{u} × {num(c.qty, 3)} · </> : null}{c.optionA.note}</div>
      </button>

      {/* B: 3 báo giá */}
      <div className={`space-y-1.5 rounded-xl border p-2 transition ${r.side === 'B' ? 'border-brick/50 bg-brick/[.03]' : 'border-dashed border-navy/35'}`}>
        <div className="px-1 text-[12px] font-medium text-navy/60">Phương án B — chọn 1 trong 3 báo giá{c.optionB.note ? ` · ${c.optionB.note}` : ''}</div>
        {c.quotes.map((q, i) => {
          const on = r.side === 'B' && r.quote === i;
          return <div key={i} role="radio" aria-checked={on} tabIndex={0} onClick={() => setQuote(c.id, i)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setQuote(c.id, i); } }}
            className={`cursor-pointer rounded-lg border bg-card p-2.5 transition ${on ? 'border-brick shadow-sm' : 'border-navy/25 hover:border-navy/45'}`}>
            <div className="flex items-start gap-2">
              <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brick' : 'border-navy/45'}`}>{on && <i className="size-2 rounded-full bg-brick" />}</span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] leading-snug text-navy"><b>Báo giá {i + 1}</b>{q.default && <span className="chip ml-1 bg-beige !py-0 text-navy">mặc định</span>} · {q.label}</div>
                <div className="num mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3 text-[12px] text-navy/70">
                  <span>{vnd(q.unitPrice)} đ/{u} × {num(c.qty, 3)} = <b className="text-navy">{vnd(q.amount)}</b></span>
                  <b className={dCls(q.delta)}>{signed(q.delta)}</b>
                </div>
                <div className="mt-0.5 text-[12px] leading-snug text-navy/50">
                  Giá báo {vnd(q.unitPriceGross)} đ (gồm VAT {choiceMeta.priceVat.ratePercent}%) · khoảng giá {q.range}{q.note ? ` · ${q.note}` : ''} · <a href={q.url} target="_blank" rel="noopener noreferrer" onClick={ev => ev.stopPropagation()} className="underline decoration-navy/30 hover:text-brick">{q.source}</a>
                </div>
              </div>
            </div>
          </div>;
        })}
      </div>


      <div className="flex items-center justify-between gap-2 border-t border-navy/25 pt-2 text-sm">
        <span className="text-navy/70">Đang chọn: <b className={r.side === 'B' ? 'text-brick' : 'text-navy'}>{r.side === 'A' ? 'A' : `B · báo giá ${r.quote + 1}`}</b></span>
        <span className="num">{vnd(r.amount)} <b className={`ml-1 ${dCls(r.delta)}`}>{r.delta ? signed(r.delta) : ''}</b></span>
      </div>
    </div>
  </section>;
}
