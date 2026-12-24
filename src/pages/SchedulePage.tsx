import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gallery, milestones, paymentStages, project, schedule, tasks, vatSchedule } from '../data/project';
import { imgUrl, srcSet, whereOfKeys } from '../lib/gallery';
import type { ProgressItem, ScheduleTask } from '../data/types';
import { TET_MAX, breakDuring, calDay, dateOfDay, diffDays, milestoneDay, paymentPlan, scheduleIssues, setStartDate, setTetDays, stageOfTask, stageStartDay, tasksOfStage, todayIso, useCalendar, type PayPlan, type PayRow, type SiteCalendar } from '../lib/schedule';
import { checkEstimate } from '../lib/estimate';
import { ddmmyyyy, vnd } from '../lib/format';
import Icon from '../components/Icon';
import { PageHead } from '../components/Ui';
import { Input } from '../components/ui/input';
import PrintButton from '../print/PrintButton';
import { TienDoDoc } from '../print/docs';

/** img = thứ tự ảnh trong gallery.progress.items (đợt 1, 2 có nhiều ảnh) */
type Sel = { k: 'stage'; n: number; img: number } | { k: 'task'; id: string } | null;
const N = milestones.length;
const PG = gallery.progress, SHOTS = PG.items;
const lastShot = (n: number) => SHOTS.map(x => x.stage).lastIndexOf(n);
/** Ảnh hợp với một việc: ảnh đầu tiên của đợt chụp từ ngày xong việc trở đi */
const shotOfTask = (t: ScheduleTask) => { const n = stageOfTask(t), i = SHOTS.findIndex(x => x.stage === n && x.day >= t.end); return i < 0 ? lastShot(n) : i; };
const dm = (iso: string) => { const [, m, d] = iso.split('-'); return `${d}/${m}`; };
const taskById = (id: string) => tasks.find(t => t.id === id)!;
const rateCls = (r: number) => (r < 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800');

export default function SchedulePage() {
  const cal = useCalendar(), start = cal.start;
  const plan = useMemo(() => paymentPlan(start), [cal]);
  const [sel, setSel] = useState<Sel>(null);
  const [showImg, setShowImg] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [high, setHigh] = useState(false); // xem từ trên cao (đợt 1–2)
  const issues = useMemo(() => [...scheduleIssues(), ...checkEstimate().issues], [cal]);

  const selTask = sel?.k === 'task' ? taskById(sel.id) : null;
  const selStage = sel?.k === 'stage' ? sel.n : selTask ? stageOfTask(selTask) : null;
  const where = useMemo(() => (selTask ? whereOfKeys(selTask.zones) : null), [selTask]);

  const shot = sel?.k === 'stage' ? sel.img : selTask ? shotOfTask(selTask) : null;
  const at = (i: number): Sel => ({ k: 'stage', n: SHOTS[i].stage, img: i });

  const pickStage = (n: number) => { setPlaying(false); setSel(s => (s?.k === 'stage' && s.n === n ? null : at(lastShot(n)))); if (!showImg) setShowImg(true); };
  const pickTask = (id: string) => { setPlaying(false); setSel(s => (s?.k === 'task' && s.id === id ? null : { k: 'task', id })); if (!showImg) setShowImg(true); };
  const pickShot = (i: number) => { setPlaying(false); setSel(at(i)); };
  const step = (d: number) => pickShot(Math.min(SHOTS.length - 1, Math.max(0, (shot ?? (d > 0 ? -1 : SHOTS.length)) + d)));

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSel(s => {
      const i = s?.k === 'stage' ? s.img + 1 : 0;
      if (i >= SHOTS.length) { setPlaying(false); return s; }
      return at(i);
    }), 1800);
    return () => window.clearInterval(id);
  }, [playing]);
  const play = () => { if (playing) { setPlaying(false); return; } setShowImg(true); setHigh(false); setSel(at(0)); setPlaying(true); };

  return <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,36%)] lg:gap-6 lg:px-8 lg:py-10">
    {/* ───── Ảnh sa bàn: nhà dựng tới đâu ở đợt đang chọn (12 ảnh cùng góc + 5 ảnh từ trên cao) */}
    <div className="sticky top-[var(--hh)] z-20 border-b border-navy/25 bg-paper lg:order-2 lg:top-[calc(var(--hh)+1.5rem)] lg:self-start lg:border lg:bg-card">
      <div className={`${showImg ? '' : 'hidden'} lg:block`}>
        <div className="flex items-center gap-1 px-2 py-1.5">
          <button className="btn !px-2 !py-1 text-xs" onClick={() => step(-1)} aria-label="Ảnh trước"><Icon name="chevron" className="size-4 rotate-180" /></button>
          <button className={`btn whitespace-nowrap !px-2 !py-1 text-xs ${playing ? 'btn-on' : ''}`} onClick={play}>{playing ? 'Dừng' : 'Phát 9 đợt'}</button>
          <button className="btn !px-2 !py-1 text-xs" onClick={() => step(1)} aria-label="Ảnh sau"><Icon name="chevron" className="size-4" /></button>
          <div className="ml-auto flex gap-1" role="group" aria-label="Các ảnh trong đợt">
            {shot !== null && SHOTS.filter(x => x.stage === SHOTS[shot].stage).length > 1 && SHOTS.map((x, i) => x.stage === SHOTS[shot].stage
              && <button key={x.id} className={`btn num !px-2.5 !py-1 text-xs ${i === shot ? 'btn-on' : ''}`} aria-pressed={i === shot} aria-label={`Ảnh ${x.label}: ${x.caption}`} onClick={() => pickShot(i)}>{x.label}</button>)}
          </div>
        </div>
        <StageImage it={shot === null ? null : SHOTS[shot]} next={shot === null ? null : SHOTS[shot + 1] ?? null} high={high} onHigh={setHigh} />
        <div className="min-h-[52px] px-3 py-2 text-xs">
          {sel && shot !== null ? <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              {selTask
                ? <><div className="truncate font-semibold text-navy">{selTask.name}</div>
                  <div className="num text-navy/70">Ngày {selTask.start}–{selTask.end} · {ddmmyyyy(dateOfDay(start, selTask.start))} → {ddmmyyyy(dateOfDay(start, selTask.end))} · thuộc đợt {stageOfTask(selTask)}</div>
                  {where && <div className="truncate text-navy/70">Vị trí: {where.text}</div>}</>
                : <><div className="font-semibold text-navy">{SHOTS[shot].label !== String(SHOTS[shot].stage) && `${SHOTS[shot].label} · `}{SHOTS[shot].caption}</div>
                  <div className="num text-navy/70">{shot === lastShot(SHOTS[shot].stage) ? `Hết đợt ${SHOTS[shot].stage} · ` : `Trong đợt ${SHOTS[shot].stage} · `}{SHOTS[shot].day ? `ngày ${SHOTS[shot].day} · ${ddmmyyyy(dateOfDay(start, SHOTS[shot].day))}` : 'trước ngày khởi công'}</div></>}
            </div>
            <button className="-m-1 p-1" onClick={() => { setPlaying(false); setSel(null); }} aria-label="Bỏ chọn"><Icon name="close" className="size-4 text-navy/60" /></button>
          </div> : <span className="text-navy/70">Nhà hoàn thành. Chạm một <b>đợt</b> hoặc <b>công việc</b> để xem nhà dựng tới đâu.</span>}
        </div>
      </div>
      <button onClick={() => setShowImg(v => !v)} className="flex w-full items-center justify-center gap-1 py-1 text-[12px] font-medium text-navy/70 lg:hidden">
        <Icon name="image" className="size-3.5" />{showImg ? 'Thu gọn ảnh' : 'Hiện ảnh tiến độ'}
      </button>
    </div>

    {/* ───── Nội dung */}
    <div className="min-w-0 space-y-4 px-4 py-6 sm:px-8 lg:order-1 lg:p-0">
      <PageHead title="Tiến độ và thanh toán" sub={`${schedule.durationDays} ngày thi công (${project.contract.durationMonths.toString().replace('.', ',')} tháng, gồm thứ Bảy, Chủ nhật), ${N} đợt và giữ lại ${project.paymentSchedule.retention.percent}%.`} ok={!issues.length} okText={`${tasks.length} việc · 9 đợt cộng đúng ${vnd(plan.base)}`} issues={issues} right={<PrintButton file="Tien do va thanh toan" Doc={TienDoDoc} />} />

      <StartCard cal={cal} finish={plan.finishDate} />
      <StageStrip plan={plan} sel={selStage} onPick={pickStage} />
      <Gantt cal={cal} sel={sel} selStage={selStage} onStage={pickStage} onTask={pickTask} />
      <Payments plan={plan} selStage={selStage} onPick={pickStage} />
      <Terms />
    </div>
  </div>;
}

/* ───────── Ảnh tiến độ (gallery.progress): 12 ảnh trùng khung nên chuyển mờ dần; đợt 1–2 có thêm góc từ trên cao */
function StageImage({ it, next, high, onHigh }: { it: ProgressItem | null; next: ProgressItem | null; high: boolean; onHigh: (v: boolean) => void }) {
  const top = high && !!it?.top;
  const id = it ? (top ? it.top! : it.id) : PG.done;
  const [under, setUnder] = useState<string | null>(null); // ảnh đã hiện xong, nằm dưới trong lúc ảnh mới hiện dần
  const [ready, setReady] = useState<string | null>(null);
  const sizes = '(min-width: 1024px) 36vw, 100vw';
  const nextId = next && (top ? next.top ?? next.id : next.id);
  useEffect(() => { if (ready !== id || !nextId) return; const im = new Image(); im.sizes = sizes; im.srcset = srcSet(PG.dir, nextId, PG.widths); }, [ready, id, nextId]);
  useEffect(() => { if (ready !== id) return; const t = window.setTimeout(() => setUnder(id), 450); return () => window.clearTimeout(t); }, [ready, id]);
  const src = (x: string) => ({ src: imgUrl(PG.dir, x, PG.widths[0]), srcSet: srcSet(PG.dir, x, PG.widths), sizes, width: PG.w, height: PG.h });
  return <div className="relative mx-auto aspect-video max-h-[32dvh] max-w-full overflow-hidden bg-muted lg:max-h-none">
    {under && under !== id && <img {...src(under)} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />}
    <img key={id} {...src(id)} onLoad={() => setReady(id)} decoding="async"
      alt={it ? `Ảnh minh họa${top ? ' nhìn từ trên cao' : ''}, đợt ${it.stage}: ${it.caption}` : 'Ảnh minh họa: nhà hoàn thành'}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[400ms] motion-reduce:transition-none ${ready === id || !under ? 'opacity-100' : 'opacity-0'}`} />
    <span className="pointer-events-none absolute right-2 top-2 bg-card/90 px-2 py-0.5 text-[12px] font-medium text-navy shadow">{gallery.label} · {it ? `đợt ${it.stage}/${N}` : 'hoàn thành'}</span>
    {it?.top && <button className={`btn absolute bottom-2 left-2 !px-2.5 !py-1.5 text-xs shadow ${top ? 'btn-on' : ''}`} aria-pressed={top} onClick={() => onHigh(!top)}>
      <Icon name="eye" className="size-4" />{top ? 'Về góc thường' : 'Xem từ trên cao'}</button>}
  </div>;
}

/* ───────── Ngày khởi công */
function StartCard({ cal, finish }: { cal: SiteCalendar; finish: string }) {
  const { start, tetDays } = cal, tet = breakDuring(cal);
  const isDefault = start === schedule.startDateDefault && tetDays === schedule.tetBreakDays;
  const late = dateOfDay(start, schedule.durationDays + Math.floor(schedule.durationDays * 0.1));
  const Fact = ({ k, v }: { k: string; v: string }) => <div className="px-4 py-3"><div className="label-mono uppercase">{k}</div><div className="num mt-0.5 text-lg font-bold text-ink">{v}</div></div>;
  return <section className="card">
    <div className="grid grid-cols-2 gap-3 p-4">
      <label className="min-w-0 text-[13px] font-medium text-navy">Ngày khởi công dự kiến
        <Input type="date" value={start} min="2026-01-01" max="2028-12-31" onChange={e => setStartDate(e.target.value)} className="num mt-1 font-semibold" /></label>
      <label className="min-w-0 text-[13px] font-medium text-navy">Nghỉ Tết (ngày)
        <Input type="number" inputMode="numeric" min={0} max={TET_MAX} step={1} defaultValue={tetDays} key={tetDays} onChange={e => { if (e.target.value !== '') setTetDays(Number(e.target.value)); }} className="num mt-1 font-semibold" /></label>
    </div>
    <div className="grid grid-cols-2 border-t border-navy/35 [&>*+*]:border-l [&>*+*]:border-navy/35"><Fact k="Bàn giao dự kiến" v={ddmmyyyy(finish)} /><Fact k="Phạt 2% nếu sau" v={ddmmyyyy(late)} /></div>
    <div className="space-y-1.5 border-t border-navy/35 p-4 text-[13px] leading-relaxed text-ink-2">
      <p className="flex items-start gap-2">{tet && <i className="hatch-tet mt-1 inline-block h-3 w-6 shrink-0 border border-brick/60" />}<span>{tet
        ? <>Công trường nghỉ {tet.name} <b className="num text-navy">{ddmmyyyy(tet.from)} đến {ddmmyyyy(tet.to)}</b>. Các mốc sau Tết và ngày bàn giao lùi {tet.days} ngày; {schedule.durationDays} ngày thi công không đổi.</>
        : tetDays > 0 ? <>Khởi công ngày này không vướng nghỉ Tết. Chọn ngày trước Tết để thấy các mốc lùi {tetDays} ngày.</> : <>Đang tính không nghỉ Tết.</>}</span></p>
      <p>{schedule.startDateNote} {!isDefault && <button className="cursor-pointer font-semibold text-brick underline underline-offset-4" onClick={() => { setTetDays(schedule.tetBreakDays); setStartDate(schedule.startDateDefault); }}>Về mặc định ({ddmmyyyy(schedule.startDateDefault)}, nghỉ {schedule.tetBreakDays} ngày)</button>}</p>
    </div>
  </section>;
}

/* ───────── Dải 9 đợt */
function StageStrip({ plan, sel, onPick }: { plan: PayPlan; sel: number | null; onPick: (n: number) => void }) {
  return <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 md:grid md:grid-cols-5">
    {plan.rows.filter(r => r.stage).map(r => {
      const on = sel === r.stage;
      return <button key={r.key} onClick={() => onPick(r.stage!)} className={`min-w-[104px] shrink-0 md:min-w-0 rounded-xl border px-2.5 py-2 text-left transition ${on ? 'border-brick bg-brick text-white' : 'border-navy/25 bg-card text-navy'}`}>
        <div className="flex items-center justify-between gap-1 text-xs font-semibold">Đợt {r.stage}<span className={`chip !px-1.5 ${on ? 'bg-white/20 text-white' : rateCls(r.rate)}`}>{r.rate}%</span></div>
        <div className="num mt-0.5 text-sm font-bold">{r.percent}%</div>
        <div className={`num text-[12px] ${on ? 'text-white/80' : 'text-navy/60'}`}>{ddmmyyyy(r.invoiceDate)}</div>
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

const ROW = 34, HEAD = 40;
function Gantt({ cal, sel, selStage, onStage, onTask }: { cal: SiteCalendar; sel: Sel; selStage: number | null; onStage: (n: number) => void; onTask: (id: string) => void }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const LEFT = w < 640 ? 136 : w < 800 ? 200 : 236;
  const { start, breaks } = cal;
  const span = calDay(start, schedule.durationDays); // số ngày lịch tới bàn giao (gồm nghỉ Tết)
  const WEEKS = Math.ceil((span + 5) / 7), DAYS = WEEKS * 7;
  const rests = breaks.map(b => ({ ...b, a: Math.max(1, diffDays(start, b.from) + 1), z: Math.min(DAYS, diffDays(start, b.to) + 1) })).filter(b => b.z >= 1 && b.a <= span);
  const dayW = Math.max(w < 640 ? 4 : 3.2, (w - LEFT - 2) / DAYS);
  const TW = Math.round(dayW * DAYS);
  const x = (d: number) => (d - 1) * dayW; // mép trái ngày LỊCH thứ d
  const cd = (n: number) => calDay(start, n); // ngày thi công → ngày lịch

  const months = useMemo(() => {
    const seg: { label: string; from: number; to: number }[] = [];
    for (let d = 1; d <= DAYS; d++) {
      const [y, m] = dateOfDay(start, d, []).split('-'); const label = `T${Number(m)}/${y}`;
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
      <div className="flex flex-wrap items-center gap-3 text-[12px] text-navy/70">
        <span className="flex items-center gap-1"><i className="inline-block h-2 w-5 rounded-sm bg-navy" />tổng đợt</span>
        <span className="flex items-center gap-1"><i className="inline-block h-2 w-5 rounded-sm bg-[#7d93b2]" />công việc</span>
        <span className="flex items-center gap-1"><i className="inline-block size-2.5 rotate-45 bg-brick" />mốc thanh toán</span>
        {rests.length > 0 && <span className="flex items-center gap-1"><i className="hatch-tet inline-block h-2.5 w-5 border border-brick/60" />nghỉ Tết {dm(rests[0].from)}–{dm(rests[0].to)}</span>}
      </div>
    </div>
    <div ref={ref} className="overflow-x-auto border-t border-navy/25">
      <div className="relative pb-5" style={{ width: LEFT + TW }}>
        {/* đường dọc: tuần, mốc VAT, hôm nay, vùng đợt chọn */}
        <div className="pointer-events-none absolute bottom-0" style={{ left: LEFT, width: TW, top: 0 }}>
          {selStage && <div className="absolute inset-y-0 bg-brick/8" style={{ left: x(cd(stageStartDay(selStage))), width: x(cd(milestoneDay(selStage)) + 1) - x(cd(stageStartDay(selStage))) }} />}
          {Array.from({ length: WEEKS + 1 }, (_, i) => <div key={i} className="absolute inset-y-0 border-l border-navy/12" style={{ left: i * 7 * dayW }} />)}
          {rests.map(b => <div key={b.from} className="hatch-tet absolute bottom-0 border-x border-brick/50" style={{ left: x(b.a), width: x(b.z + 1) - x(b.a), top: HEAD }} />)}
          {marks.map(m => <div key={m.label} className={`absolute bottom-0 border-l border-dashed ${m.cls}`} style={{ left: x(m.d), top: HEAD }}>
            <span className={`absolute bottom-0.5 left-1 whitespace-nowrap bg-card px-1 text-[10px] font-semibold ${m.cls}`}>{m.label}</span></div>)}
          {selDay && <div className="absolute inset-y-0 border-l-2 border-brick" style={{ left: x(cd(selDay) + 1) }} />}
        </div>
        {/* đầu bảng: tháng + tuần */}
        <div className="flex border-b border-navy/25 text-[11px] text-navy/60" style={{ height: HEAD }}>
          <div className="sticky left-0 z-10 flex shrink-0 items-end border-r border-navy/25 bg-card px-3 pb-1 font-medium" style={{ width: LEFT }}>Công việc</div>
          <div className="relative" style={{ width: TW }}>
            {months.map(m => <div key={m.label} className="absolute top-0 truncate border-l border-navy/25 px-1 pt-0.5 font-semibold text-navy/70" style={{ left: x(m.from), width: (m.to - m.from + 1) * dayW }}>{m.label}</div>)}
            {Array.from({ length: WEEKS }, (_, i) => <div key={i} className="num absolute bottom-0.5 text-center" style={{ left: i * 7 * dayW, width: 7 * dayW }}>{i + 1}</div>)}
          </div>
        </div>
        {rows.map(r => r.kind === 'stage'
          ? <StageRow key={`s${r.n}`} n={r.n} start={start} LEFT={LEFT} TW={TW} x={x} cd={cd} on={selStage === r.n && sel?.k === 'stage'} onClick={() => onStage(r.n)} />
          : <TaskRow key={r.t.id} t={r.t} start={start} LEFT={LEFT} TW={TW} x={x} cd={cd} selDay={selDay} stage={stageOfTask(r.t)} selStage={selStage} on={sel?.k === 'task' && sel.id === r.t.id} onClick={() => onTask(r.t.id)} />)}
      </div>
    </div>
    <p className="px-4 py-2 text-[12px] text-navy/55">Tuần 1 bắt đầu từ ngày khởi công · mỗi cột 7 ngày lịch · thi công {schedule.durationDays} ngày{span > schedule.durationDays ? `, cộng ${span - schedule.durationDays} ngày nghỉ Tết` : ''}.</p>
  </section>;
}

interface RowProps { start: string; LEFT: number; TW: number; x: (d: number) => number; cd: (n: number) => number; on: boolean; onClick: () => void }
function StageRow({ n, start, LEFT, TW, x, cd, on, onClick }: RowProps & { n: number }) {
  const ts = tasksOfStage(n), a = Math.min(...ts.map(t => t.start)), b = Math.max(...ts.map(t => t.end)), md = milestoneDay(n);
  const p = paymentStages[n - 1];
  return <button onClick={onClick} className={`flex w-full border-b border-navy/20 text-left ${on ? 'bg-brick/10' : 'bg-beige/35 hover:bg-beige/60'}`} style={{ height: ROW + 2 }}>
    <div className={`sticky left-0 z-10 flex shrink-0 flex-col justify-center border-r border-navy/25 px-3 ${on ? 'bg-[#f7e5df]' : 'bg-[#f8f3ea]'}`} style={{ width: LEFT }}>
      <div className="truncate text-xs font-bold text-navy">Đợt {n} · {p.percent}%</div>
      <div className="num truncate text-[11px] text-navy/60">mốc ngày {md} · {ddmmyyyy(dateOfDay(start, md))}</div>
    </div>
    <div className="relative" style={{ width: TW }}>
      <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-navy" style={{ left: x(cd(a)), width: x(cd(b) + 1) - x(cd(a)) }} />
      <div className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-white bg-brick shadow" style={{ left: x(cd(md) + 1) }} />
      <span className="absolute top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap text-[11px] font-semibold text-brick" style={{ left: x(cd(md) + 1) }}>{p.percent}%</span>
    </div>
  </button>;
}

function TaskRow({ t, start, LEFT, TW, x, cd, on, onClick, selDay, stage, selStage }: RowProps & { t: ScheduleTask; selDay: number | null; stage: number; selStage: number | null }) {
  const done = selDay !== null && t.end <= selDay;
  const inStage = selStage === stage;
  const color = on ? 'bg-brick' : selDay === null ? 'bg-[#7d93b2]' : inStage && done ? 'bg-brick/80' : done ? 'bg-navy/70' : 'bg-navy/15';
  return <button onClick={onClick} className={`flex w-full border-b border-navy/15 text-left ${on ? 'bg-brick/10' : 'hover:bg-beige/30'}`} style={{ height: ROW }}>
    <div className={`sticky left-0 z-10 flex shrink-0 flex-col justify-center border-r border-navy/25 py-0.5 pl-5 pr-2 ${on ? 'bg-[#f7e5df]' : 'bg-card'}`} style={{ width: LEFT }} title={t.name}>
      <div className="flex items-center gap-1"><span className="truncate text-[12px] leading-tight text-navy">{t.name}</span></div>
      <div className="num truncate text-[11px] text-navy/50">{dm(dateOfDay(start, t.start))}–{dm(dateOfDay(start, t.end))} · {t.end - t.start + 1} ngày</div>
    </div>
    <div className="relative" style={{ width: TW }}>
      <div className={`absolute top-1/2 h-3 -translate-y-1/2 rounded-[3px] ${color}`} style={{ left: x(cd(t.start)), width: Math.max(4, x(cd(t.end) + 1) - x(cd(t.start))) }} />
    </div>
  </button>;
}

/* ───────── Bảng thanh toán + VAT theo ngày hóa đơn */
function Payments({ plan, selStage, onPick }: { plan: PayPlan; selStage: number | null; onPick: (n: number) => void }) {
  const saved = plan.vatFlat10 - plan.vat;
  return <section className="card overflow-hidden">
    <div className="px-4 pt-3 pb-2">
      <h2 className="font-semibold text-navy">Thanh toán 9 đợt + giữ lại 2%</h2>
      <p className="text-[12px] text-navy/60">Giá trị trước VAT tính trên giá hợp đồng {vnd(project.paymentSchedule.base)} đ. VAT theo <b>ngày hóa đơn</b> từng đợt: {vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(', ')}.</p>
    </div>
    <table className="hidden w-full text-sm md:table">
      <thead className="border-y border-navy/25 bg-beige/40 text-[12px] text-navy/60"><tr>
        <th className="px-3 py-1.5 text-left font-medium">Đợt</th><th className="px-2 py-1.5 text-left font-medium">Mốc nghiệm thu</th>
        <th className="px-2 py-1.5 text-right font-medium">Giá trị</th><th className="px-2 py-1.5 text-right font-medium">Ngày HĐ dự kiến</th>
        <th className="px-2 py-1.5 text-right font-medium">VAT</th><th className="px-3 py-1.5 text-right font-medium">Sau VAT</th></tr></thead>
      <tbody>{plan.rows.map(r => <PayTr key={r.key} r={r} on={selStage !== null && selStage === r.stage} onPick={onPick} />)}</tbody>
      <tfoot className="border-t-2 border-navy/35 font-semibold text-navy"><tr>
        <td className="px-3 py-2" colSpan={2}>Cộng (100%)</td><td className="num px-2 py-2 text-right">{vnd(plan.base)}</td><td />
        <td className="num px-2 py-2 text-right">{vnd(plan.vat)}</td><td className="num px-3 py-2 text-right text-brick">{vnd(plan.gross)}</td></tr></tfoot>
    </table>
    <div className="divide-y divide-navy/15 border-t border-navy/25 md:hidden">{plan.rows.map(r => <PayCard key={r.key} r={r} on={selStage !== null && selStage === r.stage} onPick={onPick} />)}</div>
    <div className="space-y-1 border-t border-navy/25 bg-beige/30 px-4 py-3 text-sm">
      <div className="flex justify-between gap-2"><span>Giá hợp đồng trước VAT</span><b className="num">{vnd(plan.base)}</b></div>
      {plan.vatSplit.map(v => <div key={v.rate} className="flex justify-between gap-2 text-navy/80"><span>VAT {v.rate}% trên <span className="num">{vnd(v.base)}</span></span><span className="num">{vnd(v.vat)}</span></div>)}
      <div className="flex justify-between gap-2 text-base"><span className="font-semibold text-navy">Tổng sau VAT dự kiến</span><b className="num text-brick">{vnd(plan.gross)} đ</b></div>
      <div className="text-xs text-navy/60">{saved > 0
        ? <>So với tạm tính 10% toàn bộ ({vnd(project.paymentSchedule.base + plan.vatFlat10)}): thấp hơn <b className="num text-emerald-700">{vnd(saved)} đ</b> nhờ các hóa đơn xuất đến 31/12/2026.</>
        : <>Mọi hóa đơn dự kiến xuất từ 01/01/2027 nên VAT 10% toàn bộ, đúng như tạm tính trong hợp đồng.</>}</div>
      <p className="pt-1 text-[12px] leading-snug text-navy/55">{schedule.invoiceRule}</p>
    </div>
  </section>;
}

function PayTr({ r, on, onPick }: { r: PayRow; on: boolean; onPick: (n: number) => void }) {
  const ret = r.stage === null;
  return <tr onClick={() => onPick(r.stage ?? N)} className={`cursor-pointer border-b border-navy/15 align-top transition ${on ? 'bg-brick/10' : 'hover:bg-beige/40'}`}>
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
    <div className="num mt-1 flex flex-wrap items-center justify-between gap-1 text-[12px] text-navy/70">
      <span>HĐ {ddmmyyyy(r.invoiceDate)} · <span className={`chip ${rateCls(r.rate)}`}>VAT {r.rate}%</span> {vnd(r.vat)}</span>
      <span className="font-semibold text-navy">→ {vnd(r.gross)}</span>
    </div>
    {r.payDate && <div className="num mt-0.5 text-[12px] text-navy/50">Thanh toán dự kiến {ddmmyyyy(r.payDate)}</div>}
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
