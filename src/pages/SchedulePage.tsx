import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gallery, milestones, paymentStages, project, schedule, tasks, vatSchedule } from '../data/project';
import { imgUrl, srcSet, whereOfKeys } from '../lib/gallery';
import type { ScheduleTask } from '../data/types';
import { dateOfDay, diffDays, milestoneDay, paymentPlan, scheduleIssues, setStartDate, stageOfTask, stageStartDay, tasksOfStage, todayIso, useStartDate, type PayPlan, type PayRow } from '../lib/schedule';
import { checkEstimate } from '../lib/estimate';
import { ddmmyyyy, vnd } from '../lib/format';
import Icon from '../components/Icon';

type Sel = { k: 'stage'; n: number } | { k: 'task'; id: string } | null;
const N = milestones.length;
const dm = (iso: string) => { const [, m, d] = iso.split('-'); return `${d}/${m}`; };
const taskById = (id: string) => tasks.find(t => t.id === id)!;
const rateCls = (r: number) => (r < 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800');

export default function SchedulePage() {
  const start = useStartDate();
  const plan = useMemo(() => paymentPlan(start), [start]);
  const [sel, setSel] = useState<Sel>(null);
  const [showImg, setShowImg] = useState(true);
  const [playing, setPlaying] = useState(false);
  const issues = useMemo(() => [...scheduleIssues(), ...checkEstimate().issues], []);

  const selTask = sel?.k === 'task' ? taskById(sel.id) : null;
  const selStage = sel?.k === 'stage' ? sel.n : selTask ? stageOfTask(selTask) : null;
  const where = useMemo(() => (selTask ? whereOfKeys(selTask.zones) : null), [selTask]);

  const pickStage = (n: number) => { setPlaying(false); setSel(s => (s?.k === 'stage' && s.n === n ? null : { k: 'stage', n })); if (!showImg) setShowImg(true); };
  const pickTask = (id: string) => { setPlaying(false); setSel(s => (s?.k === 'task' && s.id === id ? null : { k: 'task', id })); if (!showImg) setShowImg(true); };
  const step = (d: number) => { setPlaying(false); setSel({ k: 'stage', n: Math.min(N, Math.max(1, (selStage ?? (d > 0 ? 0 : N + 1)) + d)) }); };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSel(s => {
      const n = s?.k === 'stage' ? s.n + 1 : 1;
      if (n > N) { setPlaying(false); return s; }
      return { k: 'stage', n };
    }), 1600);
    return () => window.clearInterval(id);
  }, [playing]);
  const play = () => { if (playing) { setPlaying(false); return; } setShowImg(true); setSel({ k: 'stage', n: 1 }); setPlaying(true); };

  return <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,36%)] lg:gap-5 lg:p-6">
    {/* ───── Ảnh tĩnh: nhà dựng tới hết đợt đang chọn (chụp từ mô hình A8) */}
    <div className="sticky top-[53px] z-20 border-b border-navy/10 bg-paper lg:order-2 lg:top-6 lg:h-[calc(100dvh-3rem)] lg:rounded-2xl lg:border lg:bg-[#f6f1e8]">
      <div className={`relative overflow-hidden transition-[height] lg:h-full ${showImg ? 'h-[36dvh]' : 'h-0'} lg:!h-full`}>
        {showImg && <StageImage stage={selStage} />}
        <div className="absolute left-2 top-2 flex gap-1">
          <button className="btn !px-2 !py-1 text-xs" onClick={() => step(-1)} aria-label="Đợt trước"><Icon name="chevron" className="size-4 rotate-180" /></button>
          <button className={`btn !px-2 !py-1 text-xs ${playing ? 'btn-on' : ''}`} onClick={play}>{playing ? 'Dừng' : 'Phát 9 đợt'}</button>
          <button className="btn !px-2 !py-1 text-xs" onClick={() => step(1)} aria-label="Đợt sau"><Icon name="chevron" className="size-4" /></button>
        </div>
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
          <div className="pointer-events-auto max-w-full rounded-xl bg-white/95 px-3 py-2 text-xs shadow backdrop-blur">
            {sel ? <div className="flex items-start gap-2">
              <div className="min-w-0">
                {selTask
                  ? <><div className="truncate font-semibold text-navy">{selTask.name}</div>
                    <div className="num text-navy/70">Ngày {selTask.start}–{selTask.end} · {ddmmyyyy(dateOfDay(start, selTask.start))} → {ddmmyyyy(dateOfDay(start, selTask.end))} · thuộc đợt {stageOfTask(selTask)}</div>
                    {where && <div className="truncate text-navy/70">Vị trí: {where.text}</div>}</>
                  : <><div className="font-semibold text-navy">Hết đợt {selStage} · ngày {milestoneDay(selStage!)} · <span className="num">{ddmmyyyy(dateOfDay(start, milestoneDay(selStage!)))}</span></div>
                    <div className="text-navy/70"><span className="font-medium text-brick">Tô đỏ</span>: {tasksOfStage(selStage!).length} việc làm trong đợt · khối mờ: chưa làm</div></>}
              </div>
              <button onClick={() => { setPlaying(false); setSel(null); }} aria-label="Bỏ chọn"><Icon name="close" className="size-4 text-navy/60" /></button>
            </div> : <span className="text-navy/70">Nhà hoàn thành · chạm một <b>đợt</b> hoặc <b>công việc</b> để xem nhà dựng tới đâu</span>}
          </div>
        </div>
      </div>
      <button onClick={() => setShowImg(v => !v)} className="flex w-full items-center justify-center gap-1 py-1 text-[11px] font-medium text-navy/70 lg:hidden">
        <Icon name="image" className="size-3.5" />{showImg ? 'Thu gọn ảnh' : 'Hiện ảnh tiến độ'}
      </button>
    </div>

    {/* ───── Nội dung */}
    <div className="min-w-0 space-y-4 p-3 sm:p-6 lg:order-1 lg:p-0">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-navy">Tiến độ & thanh toán</h1>
          <p className="text-xs text-navy/60">{schedule.durationDays} ngày ({project.contract.durationMonths.toString().replace('.', ',')} tháng, gồm thứ Bảy, Chủ nhật) · {schedule.weeks} tuần · {N} đợt + giữ lại {project.paymentSchedule.retention.percent}%</p>
        </div>
        <span className={`chip ${issues.length ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{issues.length ? `⚠ ${issues.join('; ')}` : `✓ ${tasks.length} việc · 9 đợt cộng đúng ${vnd(plan.base)}`}</span>
      </header>

      <StartCard start={start} finish={plan.finishDate} />
      <StageStrip plan={plan} sel={selStage} onPick={pickStage} />
      <Gantt start={start} sel={sel} selStage={selStage} onStage={pickStage} onTask={pickTask} />
      <Payments plan={plan} selStage={selStage} onPick={pickStage} />
      <Terms />
    </div>
  </div>;
}

/* ───────── Ảnh nhà dựng tới hết đợt (gallery.progress) — cùng một góc nhìn, ảnh tĩnh nhẹ */
const PG = gallery.progress;
function StageImage({ stage }: { stage: number | null }) {
  const id = stage ? PG.items.find(x => x.stage === stage)!.id : PG.done;
  return <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#f6f1e8]">
    <img key={id} src={imgUrl(PG.dir, id, PG.widths[0])} srcSet={srcSet(PG.dir, id, PG.widths)} sizes="(min-width: 1024px) 36vw, 100vw" width={PG.w} height={PG.h}
      alt={stage ? `Ảnh minh họa: nhà dựng tới hết đợt ${stage}` : 'Ảnh minh họa: nhà hoàn thành'} className="h-full w-full object-contain" decoding="async" />
    <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-navy shadow">{gallery.label} · {stage ? `đợt ${stage}/${PG.items.length}` : 'hoàn thành'}</span>
  </div>;
}

/* ───────── Ngày khởi công */
function StartCard({ start, finish }: { start: string; finish: string }) {
  const isDefault = start === schedule.startDateDefault;
  return <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
    <label className="flex flex-col gap-1 text-xs text-navy/70">
      <span>Ngày khởi công {isDefault && <span className="chip bg-beige text-navy">dự kiến</span>}</span>
      <input type="date" value={start} min="2026-01-01" max="2028-12-31" onChange={e => setStartDate(e.target.value)}
        className="num rounded-lg border border-navy/15 bg-white px-3 py-1.5 text-sm font-semibold text-navy" />
    </label>
    <div className="flex flex-1 flex-wrap gap-x-6 gap-y-1 text-sm">
      <div><div className="text-xs text-navy/60">Bàn giao dự kiến</div><div className="num font-semibold text-navy">{ddmmyyyy(finish)}</div></div>
      <div><div className="text-xs text-navy/60">Phạt 2% nếu bàn giao sau</div><div className="num font-semibold text-navy">{ddmmyyyy(dateOfDay(start, schedule.durationDays + Math.floor(schedule.durationDays * 0.1)))}</div></div>
    </div>
    <div className="text-[11px] leading-snug text-navy/60 sm:max-w-[45%]">
      {schedule.startDateNote}
      {!isDefault && <button className="ml-1 font-medium text-brick" onClick={() => setStartDate(schedule.startDateDefault)}>Về {ddmmyyyy(schedule.startDateDefault)}</button>}
    </div>
  </section>;
}

/* ───────── Dải 9 đợt */
function StageStrip({ plan, sel, onPick }: { plan: PayPlan; sel: number | null; onPick: (n: number) => void }) {
  return <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
    {plan.rows.filter(r => r.stage).map(r => {
      const on = sel === r.stage;
      return <button key={r.key} onClick={() => onPick(r.stage!)} className={`min-w-[104px] shrink-0 rounded-xl border px-2.5 py-2 text-left transition ${on ? 'border-brick bg-brick text-white' : 'border-navy/10 bg-white text-navy'}`}>
        <div className="flex items-center justify-between gap-1 text-xs font-semibold">Đợt {r.stage}<span className={`chip !px-1.5 ${on ? 'bg-white/20 text-white' : rateCls(r.rate)}`}>{r.rate}%</span></div>
        <div className="num mt-0.5 text-sm font-bold">{r.percent}%</div>
        <div className={`num text-[11px] ${on ? 'text-white/80' : 'text-navy/60'}`}>{ddmmyyyy(r.invoiceDate)}</div>
      </button>;
    })}
  </div>;
}

/* ───────── Biểu đồ Gantt kiểu MS-Project */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(720);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

const ROW = 30, HEAD = 40;
function Gantt({ start, sel, selStage, onStage, onTask }: { start: string; sel: Sel; selStage: number | null; onStage: (n: number) => void; onTask: (id: string) => void }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const LEFT = w < 640 ? 136 : 236;
  const DAYS = schedule.weeks * 7;
  const dayW = Math.max(4, (w - LEFT - 2) / DAYS);
  const TW = Math.round(dayW * DAYS);
  const x = (d: number) => (d - 1) * dayW; // mép trái ngày d

  const months = useMemo(() => {
    const seg: { label: string; from: number; to: number }[] = [];
    for (let d = 1; d <= DAYS; d++) {
      const [y, m] = dateOfDay(start, d).split('-'); const label = `T${Number(m)}/${y}`;
      const last = seg.at(-1); if (last?.label === label) last.to = d; else seg.push({ label, from: d, to: d });
    }
    return seg;
  }, [start, DAYS]);
  const marks = useMemo(() => {
    const out: { d: number; label: string; cls: string }[] = [];
    for (const v of vatSchedule) { const d = diffDays(start, v.validFrom) + 1; if (d > 1 && d <= DAYS) out.push({ d, label: `VAT ${v.ratePercent}% →`, cls: 'border-amber-500 text-amber-700' }); }
    const t = diffDays(start, todayIso()) + 1; if (t >= 1 && t <= DAYS) out.push({ d: t, label: 'Hôm nay', cls: 'border-sky-500 text-sky-700' });
    return out;
  }, [start, DAYS]);
  const selDay = sel?.k === 'stage' ? milestoneDay(sel.n) : sel?.k === 'task' ? taskById(sel.id).end : null;

  const rows: ({ kind: 'stage'; n: number } | { kind: 'task'; t: ScheduleTask })[] = [];
  for (let n = 1; n <= N; n++) { rows.push({ kind: 'stage', n }); for (const t of [...tasksOfStage(n)].sort((a, b) => a.start - b.start)) rows.push({ kind: 'task', t }); }

  return <section className="card overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-2">
      <h2 className="font-semibold text-navy">Biểu đồ tiến độ</h2>
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-navy/70">
        <span className="flex items-center gap-1"><i className="inline-block h-2 w-5 rounded-sm bg-navy" />tổng đợt</span>
        <span className="flex items-center gap-1"><i className="inline-block h-2 w-5 rounded-sm bg-[#7d93b2]" />công việc</span>
        <span className="flex items-center gap-1"><i className="inline-block size-2.5 rotate-45 bg-brick" />mốc thanh toán</span>
      </div>
    </div>
    <div ref={ref} className="overflow-x-auto border-t border-navy/10">
      <div className="relative pb-5" style={{ width: LEFT + TW }}>
        {/* đường dọc: tuần, mốc VAT, hôm nay, vùng đợt chọn */}
        <div className="pointer-events-none absolute bottom-0" style={{ left: LEFT, width: TW, top: 0 }}>
          {selStage && <div className="absolute inset-y-0 bg-brick/8" style={{ left: x(stageStartDay(selStage)), width: x(milestoneDay(selStage) + 1) - x(stageStartDay(selStage)) }} />}
          {Array.from({ length: schedule.weeks + 1 }, (_, i) => <div key={i} className="absolute inset-y-0 border-l border-navy/6" style={{ left: i * 7 * dayW }} />)}
          {marks.map(m => <div key={m.label} className={`absolute bottom-0 border-l border-dashed ${m.cls}`} style={{ left: x(m.d), top: HEAD }}>
            <span className={`absolute bottom-0.5 left-1 whitespace-nowrap rounded bg-white px-1 text-[9px] font-semibold ${m.cls}`}>{m.label}</span></div>)}
          {selDay && <div className="absolute inset-y-0 border-l-2 border-brick" style={{ left: x(selDay + 1) }} />}
        </div>
        {/* đầu bảng: tháng + tuần */}
        <div className="flex border-b border-navy/10 text-[10px] text-navy/60" style={{ height: HEAD }}>
          <div className="sticky left-0 z-10 flex shrink-0 items-end border-r border-navy/10 bg-white px-3 pb-1 font-medium" style={{ width: LEFT }}>Công việc</div>
          <div className="relative" style={{ width: TW }}>
            {months.map(m => <div key={m.label} className="absolute top-0 truncate border-l border-navy/10 px-1 pt-0.5 font-semibold text-navy/70" style={{ left: x(m.from), width: (m.to - m.from + 1) * dayW }}>{m.label}</div>)}
            {Array.from({ length: schedule.weeks }, (_, i) => <div key={i} className="num absolute bottom-0.5 text-center" style={{ left: i * 7 * dayW, width: 7 * dayW }}>{i + 1}</div>)}
          </div>
        </div>
        {rows.map(r => r.kind === 'stage'
          ? <StageRow key={`s${r.n}`} n={r.n} start={start} LEFT={LEFT} TW={TW} x={x} on={selStage === r.n && sel?.k === 'stage'} onClick={() => onStage(r.n)} />
          : <TaskRow key={r.t.id} t={r.t} start={start} LEFT={LEFT} TW={TW} x={x} selDay={selDay} stage={stageOfTask(r.t)} selStage={selStage} on={sel?.k === 'task' && sel.id === r.t.id} onClick={() => onTask(r.t.id)} />)}
      </div>
    </div>
    <p className="px-4 py-2 text-[11px] text-navy/55">Tuần 1 bắt đầu từ ngày khởi công · cột dọc mỗi tuần 7 ngày · {schedule.weeks} tuần = {schedule.weeks * 7} ngày (thi công {schedule.durationDays} ngày + {schedule.weeks * 7 - schedule.durationDays} ngày dự phòng hiển thị).</p>
  </section>;
}

interface RowProps { start: string; LEFT: number; TW: number; x: (d: number) => number; on: boolean; onClick: () => void }
function StageRow({ n, start, LEFT, TW, x, on, onClick }: RowProps & { n: number }) {
  const ts = tasksOfStage(n), a = Math.min(...ts.map(t => t.start)), b = Math.max(...ts.map(t => t.end)), md = milestoneDay(n);
  const p = paymentStages[n - 1];
  return <button onClick={onClick} className={`flex w-full border-b border-navy/8 text-left ${on ? 'bg-brick/10' : 'bg-beige/35 hover:bg-beige/60'}`} style={{ height: ROW + 2 }}>
    <div className={`sticky left-0 z-10 flex shrink-0 flex-col justify-center border-r border-navy/10 px-3 ${on ? 'bg-[#f7e5df]' : 'bg-[#f8f3ea]'}`} style={{ width: LEFT }}>
      <div className="truncate text-xs font-bold text-navy">Đợt {n} · {p.percent}%</div>
      <div className="num truncate text-[10px] text-navy/60">mốc ngày {md} · {ddmmyyyy(dateOfDay(start, md))}</div>
    </div>
    <div className="relative" style={{ width: TW }}>
      <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-navy" style={{ left: x(a), width: x(b + 1) - x(a) }} />
      <div className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-white bg-brick shadow" style={{ left: x(md + 1) }} />
      <span className="absolute top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-brick" style={{ left: x(md + 1) }}>{p.percent}%</span>
    </div>
  </button>;
}

function TaskRow({ t, start, LEFT, TW, x, on, onClick, selDay, stage, selStage }: RowProps & { t: ScheduleTask; selDay: number | null; stage: number; selStage: number | null }) {
  const done = selDay !== null && t.end <= selDay;
  const inStage = selStage === stage;
  const color = on ? 'bg-brick' : selDay === null ? 'bg-[#7d93b2]' : inStage && done ? 'bg-brick/80' : done ? 'bg-navy/70' : 'bg-navy/15';
  return <button onClick={onClick} className={`flex w-full border-b border-navy/5 text-left ${on ? 'bg-brick/10' : 'hover:bg-beige/30'}`} style={{ height: ROW }}>
    <div className={`sticky left-0 z-10 flex shrink-0 flex-col justify-center border-r border-navy/10 py-0.5 pl-5 pr-2 ${on ? 'bg-[#f7e5df]' : 'bg-white'}`} style={{ width: LEFT }} title={t.name}>
      <div className="flex items-center gap-1"><span className="truncate text-[11px] leading-tight text-navy">{t.name}</span></div>
      <div className="num truncate text-[9.5px] text-navy/50">{dm(dateOfDay(start, t.start))}–{dm(dateOfDay(start, t.end))} · {t.end - t.start + 1} ngày</div>
    </div>
    <div className="relative" style={{ width: TW }}>
      <div className={`absolute top-1/2 h-3 -translate-y-1/2 rounded-[3px] ${color}`} style={{ left: x(t.start), width: Math.max(4, x(t.end + 1) - x(t.start)) }} />
    </div>
  </button>;
}

/* ───────── Bảng thanh toán + VAT theo ngày hóa đơn */
function Payments({ plan, selStage, onPick }: { plan: PayPlan; selStage: number | null; onPick: (n: number) => void }) {
  const saved = plan.vatFlat10 - plan.vat;
  return <section className="card overflow-hidden">
    <div className="px-4 pt-3 pb-2">
      <h2 className="font-semibold text-navy">Thanh toán 9 đợt + giữ lại 2%</h2>
      <p className="text-[11px] text-navy/60">Giá trị trước VAT tính trên giá hợp đồng {vnd(project.paymentSchedule.base)} đ. VAT theo <b>ngày hóa đơn</b> từng đợt: {vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(', ')}.</p>
    </div>
    <table className="hidden w-full text-sm md:table">
      <thead className="border-y border-navy/10 bg-beige/40 text-[11px] text-navy/60"><tr>
        <th className="px-3 py-1.5 text-left font-medium">Đợt</th><th className="px-2 py-1.5 text-left font-medium">Mốc nghiệm thu</th>
        <th className="px-2 py-1.5 text-right font-medium">Giá trị</th><th className="px-2 py-1.5 text-right font-medium">Ngày HĐ dự kiến</th>
        <th className="px-2 py-1.5 text-right font-medium">VAT</th><th className="px-3 py-1.5 text-right font-medium">Sau VAT</th></tr></thead>
      <tbody>{plan.rows.map(r => <PayTr key={r.key} r={r} on={selStage === r.stage} onPick={onPick} />)}</tbody>
      <tfoot className="border-t-2 border-navy/15 font-semibold text-navy"><tr>
        <td className="px-3 py-2" colSpan={2}>Cộng (100%)</td><td className="num px-2 py-2 text-right">{vnd(plan.base)}</td><td />
        <td className="num px-2 py-2 text-right">{vnd(plan.vat)}</td><td className="num px-3 py-2 text-right text-brick">{vnd(plan.gross)}</td></tr></tfoot>
    </table>
    <div className="divide-y divide-navy/5 border-t border-navy/10 md:hidden">{plan.rows.map(r => <PayCard key={r.key} r={r} on={selStage === r.stage} onPick={onPick} />)}</div>
    <div className="space-y-1 border-t border-navy/10 bg-beige/30 px-4 py-3 text-sm">
      <div className="flex justify-between gap-2"><span>Giá hợp đồng trước VAT</span><b className="num">{vnd(plan.base)}</b></div>
      {plan.vatSplit.map(v => <div key={v.rate} className="flex justify-between gap-2 text-navy/80"><span>VAT {v.rate}% trên <span className="num">{vnd(v.base)}</span></span><span className="num">{vnd(v.vat)}</span></div>)}
      <div className="flex justify-between gap-2 text-base"><span className="font-semibold text-navy">Tổng sau VAT dự kiến</span><b className="num text-brick">{vnd(plan.gross)} đ</b></div>
      <div className="text-xs text-navy/60">{saved > 0
        ? <>So với tạm tính 10% toàn bộ ({vnd(project.paymentSchedule.base + plan.vatFlat10)}): thấp hơn <b className="num text-emerald-700">{vnd(saved)} đ</b> nhờ các hóa đơn xuất đến 31/12/2026.</>
        : <>Mọi hóa đơn dự kiến xuất từ 01/01/2027 nên VAT 10% toàn bộ, đúng như tạm tính trong hợp đồng.</>}</div>
      <p className="pt-1 text-[11px] leading-snug text-navy/55">{schedule.invoiceRule}</p>
    </div>
  </section>;
}

function PayTr({ r, on, onPick }: { r: PayRow; on: boolean; onPick: (n: number) => void }) {
  const ret = r.stage === null;
  return <tr onClick={() => onPick(r.stage ?? N)} className={`cursor-pointer border-b border-navy/5 align-top transition ${on ? 'bg-brick/10' : 'hover:bg-beige/40'}`}>
    <td className="px-3 py-2 text-xs font-semibold whitespace-nowrap text-navy">{r.label}<div className="num font-normal text-navy/50">{r.percent}%</div></td>
    <td className="px-2 py-2 text-xs text-navy/80">{r.milestone}{ret && r.payDate && <div className="num mt-0.5 text-navy/50">Thanh toán dự kiến {ddmmyyyy(r.payDate)}</div>}</td>
    <td className="num px-2 py-2 text-right text-xs">{vnd(r.amount)}</td>
    <td className="num px-2 py-2 text-right text-xs whitespace-nowrap">{ddmmyyyy(r.invoiceDate)}<div className="text-navy/45">ngày {r.day}</div></td>
    <td className="num px-2 py-2 text-right text-xs whitespace-nowrap"><span className={`chip ${rateCls(r.rate)}`}>{r.rate}%</span><div className="mt-0.5">{vnd(r.vat)}</div></td>
    <td className="num px-3 py-2 text-right font-semibold text-navy">{vnd(r.gross)}</td>
  </tr>;
}

function PayCard({ r, on, onPick }: { r: PayRow; on: boolean; onPick: (n: number) => void }) {
  return <button onClick={() => onPick(r.stage ?? N)} className={`block w-full px-4 py-3 text-left ${on ? 'bg-brick/10' : 'active:bg-beige/50'}`}>
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-sm font-semibold text-navy">{r.label} <span className="num font-normal text-navy/60">· {r.percent}%</span></span>
      <span className="num text-sm font-semibold text-navy">{vnd(r.amount)}</span>
    </div>
    <div className="mt-0.5 text-xs leading-snug text-navy/70">{r.milestone}</div>
    <div className="num mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-navy/70">
      <span>HĐ {ddmmyyyy(r.invoiceDate)} · <span className={`chip ${rateCls(r.rate)}`}>VAT {r.rate}%</span> {vnd(r.vat)}</span>
      <span className="font-semibold text-navy">→ {vnd(r.gross)}</span>
    </div>
    {r.payDate && <div className="num mt-0.5 text-[11px] text-navy/50">Thanh toán dự kiến {ddmmyyyy(r.payDate)}</div>}
  </button>;
}

function Terms() {
  return <section className="card p-4 text-sm">
    <h2 className="font-semibold text-navy">Điều khoản thanh toán</h2>
    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-navy/80">
      <li>Hình thức: {project.paymentSchedule.method}.</li>
      {project.paymentSchedule.terms.map(t => <li key={t}>{t}.</li>)}
      <li>{project.contract.latePenalty}.</li>
    </ul>
  </section>;
}
