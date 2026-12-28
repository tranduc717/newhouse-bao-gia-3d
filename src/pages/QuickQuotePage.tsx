import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { choiceItems, project, quick as q } from '../data/project';
import { Card, PageHead } from '../components/Ui';
import Icon from '../components/Icon';
import LeadForm from '../components/LeadForm';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { quickQuote, type QuickInput } from '../lib/quickquote.mjs';
import { num, trieu, vnd } from '../lib/format';
import { hashParam } from '../lib/router';

const LEAD_FIELDS = ['ho_ten', 'dien_thoai', 'dia_diem', 'khoi_cong', 'ghi_chu'];
const parse = (s: string) => { const t = s.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
const round10tr = (n: number) => Math.round(n / 1e7) * 1e7;
const tyText = (n: number) => (n >= 1e9 ? `${num(n / 1e9, 2)} tỷ` : `${num(n / 1e6, 0)} triệu`);
const range = (low: number, high: number) => `${tyText(round10tr(low))} – ${tyText(round10tr(high))}`;
const s0 = q.sample;

export default function QuickQuotePage() {
  const [w, setW] = useState(num(s0.width)), [l, setL] = useState(num(s0.length)), [tumP, setTumP] = useState(String(s0.tumPercent));
  const [o, setO] = useState({ floors: s0.floors, tum: s0.tum, foundation: s0.foundation, roof: s0.roof, pack: s0.pack });
  const set = (x: Partial<typeof o>) => setO(v => ({ ...v, ...x }));

  useEffect(() => {
    if (hashParam('xem') !== 'goi') return;
    const t = window.setTimeout(() => document.getElementById('goi-vat-tu')?.scrollIntoView(), 80);
    return () => window.clearTimeout(t);
  }, []);

  const bad = (s: string, [a, b]: number[]) => { const n = parse(s); return n >= a && n <= b ? '' : `Nhập số từ ${a} đến ${b}`; };
  const errW = bad(w, q.limits.width), errL = bad(l, q.limits.length), errT = o.tum ? bad(tumP, q.limits.tumPercent) : '';
  const input: QuickInput | null = useMemo(() => (errW || errL || errT ? null : { ...o, width: parse(w), length: parse(l), tumPercent: o.tum ? parse(tumP) : 0 }), [w, l, tumP, o, errW, errL, errT]);
  const r = useMemo(() => (input ? quickQuote(q, input) : null), [input]);
  const pack = q.packs.find(p => p.id === o.pack)!, fnd = q.foundations.find(f => f.id === o.foundation)!, roof = q.roofs.find(f => f.id === o.roof)!;
  const atSample = !!input && (Object.keys(s0) as (keyof QuickInput)[]).every(k => input[k] === s0[k]);
  const wide = !!r && (o.floors === 1 || o.floors > 3 || r.footprint < 50);
  const floorsText = `${o.floors} tầng${o.tum ? ' + tum' : ''}`;

  const extra = (v: Record<string, string>): Record<string, string> => (r && input ? {
    kich_thuoc_lo: `Nhà ${num(input.width)} × ${num(input.length)} m`,
    so_tang: floorsText,
    hinh_thuc: 'Thi công trọn gói',
    ngan_sach: range(r.low, r.high),
    ghi_chu: [
      `[Báo giá nhanh] Gói ${pack.name}, ${vnd(r.price)} đ/m² × ${num(r.area)} m² quy đổi = ${vnd(r.mid)} đ (khoảng ±${q.rangePercent}%, chưa VAT)`,
      `${fnd.name}, mái ${roof.name.toLowerCase()}${o.tum ? `, tum ${num(input.tumPercent)}%` : ''}`,
      v.ghi_chu.trim().slice(0, 1500),
    ].filter(Boolean).join('\n'),
  } : {});

  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Báo giá nhanh" sub={<>Nhập kích thước nhà để có khoảng giá trọn gói. <b className="text-ink">{q.disclaimer}</b></>} />

    <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0">
      <Card title="Nhà của bạn">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <NumField id="bg-ngang" label="Ngang (m)" value={w} onChange={setW} error={errW} />
            <NumField id="bg-dai" label="Dài (m)" value={l} onChange={setL} error={errL} />
            <p className="col-span-2 text-[13px] leading-snug text-ink-3">Kích thước phần xây nhà ở tầng 1, không tính phần đất để trống.</p>
          </div>
          <Pick label="Số tầng (chưa kể tum)" value={String(o.floors)} onChange={v => set({ floors: Number(v) })} cols="grid-cols-5"
            items={Array.from({ length: q.limits.floors[1] }, (_, i) => ({ id: String(i + 1), name: String(i + 1) }))} />
          <div className="grid grid-cols-2 items-end gap-3">
            <Pick label="Tum" value={o.tum ? 'co' : 'khong'} onChange={v => set({ tum: v === 'co' })} cols="grid-cols-2" items={[{ id: 'khong', name: 'Không' }, { id: 'co', name: 'Có' }]} />
            {o.tum && <NumField id="bg-tum" label="Tum chiếm (% tầng 1)" value={tumP} onChange={setTumP} error={errT} />}
          </div>
          <Pick label="Móng" value={o.foundation} onChange={v => set({ foundation: v })} items={q.foundations.map(f => ({ id: f.id, name: f.name, sub: `${f.percent}%` }))} />
          {fnd.note && <p className="!mt-2 text-[13px] text-brick">{fnd.note}.</p>}
          <Pick label="Mái" value={o.roof} onChange={v => set({ roof: v })} items={q.roofs.map(f => ({ id: f.id, name: f.name, sub: `${f.percent}%` }))} />
          <Pick label="Gói vật tư" value={o.pack} onChange={v => set({ pack: v })} items={q.packs.map(p => ({ id: p.id, name: p.name, sub: `${num(p.price / 1e6, 1)} tr/m²` }))} />
        </div>
      </Card>
      {/* điện thoại: khoảng giá luôn thấy khi đang chọn */}
      {r && <a href="#bao-gia-nhanh" onClick={e => { e.preventDefault(); document.getElementById('ket-qua')?.scrollIntoView({ behavior: 'smooth' }); }} className="num sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 flex min-h-12 items-center justify-between gap-3 bg-navy px-4 py-2 text-primary-foreground lg:hidden">
        <span className="text-[13px]">Gói {pack.name}, ±{q.rangePercent}%</span><b className="text-lg whitespace-nowrap">{range(r.low, r.high)}</b></a>}
      </div>

      <div id="ket-qua" className="scroll-mt-24 space-y-4 lg:sticky lg:top-[calc(var(--hh)+1rem)]">
        <Card title="Khoảng giá tham khảo" sub={`Gói ${pack.name}, chưa gồm VAT`}>
          {r ? <>
            <div aria-live="polite">
              <div className="num text-[30px] leading-tight font-extrabold tracking-tight text-brick sm:text-4xl" id="bg-khoang">{range(r.low, r.high)}</div>
              <div className="num mt-1 text-[15px] text-ink-2">Giữa khoảng {trieu(r.mid)}, dao động ±{q.rangePercent}%</div>
            </div>
            <table className="num mt-4 w-full text-[14px]">
              <caption className="sr-only">Diện tích quy đổi</caption>
              <thead><tr className="border-b border-navy text-left text-[12px] text-ink-3"><th className="py-1.5 font-medium">Phần</th><th className="py-1.5 text-right font-medium">m²</th><th className="py-1.5 text-right font-medium">Hệ số</th><th className="py-1.5 text-right font-medium">Quy đổi</th></tr></thead>
              <tbody>{r.rows.map(x => <tr key={x.id} className="border-b border-navy/20 text-navy"><td className="py-1.5">{x.name}</td><td className="text-right">{num(x.base)}</td><td className="text-right">{num(x.percent)}%</td><td className="text-right">{num(x.area)}</td></tr>)}</tbody>
              <tfoot><tr className="font-bold text-ink"><td className="py-2" colSpan={3}>Diện tích quy đổi</td><td className="text-right" id="bg-dtqd">{num(r.area)}</td></tr>
                <tr className="text-ink-2"><td className="pb-1" colSpan={3}>Đơn giá gói {pack.name}</td><td className="pb-1 text-right whitespace-nowrap">{vnd(r.price)} đ</td></tr></tfoot>
            </table>
            {wide && <p className="mt-3 flex gap-2 text-[13px] leading-snug text-brick"><Icon name="warn" className="size-4 shrink-0" />Nhà 1 tầng, trên 3 tầng hoặc mặt bằng dưới 50 m² có thể lệch quá ±{q.rangePercent}%. Cần khảo sát để có giá sát.</p>}
            {atSample && <p className="mt-3 text-[13px] leading-snug text-ink-3">Đang điền sẵn theo nhà mẫu {project.site.street}. Giá hợp đồng của nhà mẫu là {vnd(project.contract.value)} đ, tính theo <a href="#du-toan" className="text-brick underline underline-offset-4">dự toán chi tiết</a>.</p>}
            <Button size="lg" variant="brand" className="mt-4 w-full" onClick={() => document.getElementById('gui')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="send" />Gửi cho NEW HOUSE</Button>
          </> : <p className="text-[15px] text-ink-2">Kiểm lại ô báo đỏ để tính giá.</p>}
          <p className="mt-3 border-t border-navy/25 pt-3 text-[13px] font-semibold text-navy">{q.disclaimer}</p>
        </Card>
      </div>
    </div>

    <Card id="goi-vat-tu" className="scroll-mt-24" title={`${q.packs.length} gói vật tư`} sub={q.brandsNote}>
      <Packs value={o.pack} onPick={v => set({ pack: v })} area={r?.area} />
      <div className="mt-5 grid gap-5 border-t border-navy/25 pt-4 sm:grid-cols-2">
        <List title="Đơn giá đã gồm" items={q.included} icon="check" cls="text-emerald-700" />
        <List title="Chưa gồm" items={q.excluded} icon="close" cls="text-brick" />
      </div>
    </Card>

    <Card id="gui" className="scroll-mt-24" title="Gửi cho NEW HOUSE" sub="NEW HOUSE gọi lại, hẹn khảo sát và lập dự toán riêng. Trường có * là bắt buộc.">
      {r ? <>
        <p className="mb-4 border-l-2 border-navy pl-3 text-[14px] leading-relaxed text-ink-2">Gửi kèm: nhà {w} × {l} m, {floorsText}, {fnd.name.toLowerCase()}, mái {roof.name.toLowerCase()}, gói {pack.name}, khoảng {range(r.low, r.high)}.</p>
        <LeadForm names={LEAD_FIELDS} extra={extra} submitLabel="Gửi cho NEW HOUSE" />
      </> : <p className="text-[15px] text-ink-2">Nhập đúng kích thước nhà ở trên trước khi gửi.</p>}
    </Card>
  </div>;
}

function NumField({ id, label, value, onChange, error }: { id: string; label: string; value: string; onChange: (v: string) => void; error: string }) {
  return <label htmlFor={id} className="block text-[13px]"><span className="mb-1 block font-medium text-navy">{label}</span>
    <Input id={id} inputMode="decimal" autoComplete="off" value={value} aria-invalid={!!error} onChange={e => onChange(e.target.value)} />
    {error && <span role="alert" className="mt-0.5 block text-red-700">{error}</span>}</label>;
}

function Pick({ label, items, value, onChange, cols = 'grid-cols-2 sm:grid-cols-4' }: { label: string; items: { id: string; name: string; sub?: ReactNode }[]; value: string; onChange: (id: string) => void; cols?: string }) {
  return <fieldset className="min-w-0"><legend className="mb-1 text-[13px] font-medium text-navy">{label}</legend>
    <div className={`grid gap-1.5 ${cols}`}>{items.map(i => { const on = i.id === value; return <button key={i.id} type="button" aria-pressed={on} onClick={() => onChange(i.id)}
      className={`flex min-h-11 cursor-pointer flex-col items-center justify-center border px-1.5 py-1 text-center text-[14px] leading-tight font-semibold transition-colors ${on ? 'border-navy bg-navy text-primary-foreground' : 'border-navy/50 bg-card text-navy hover:bg-muted'}`}>
      {i.name}{i.sub && <span className={`num mt-0.5 text-[12px] font-normal ${on ? '' : 'text-ink-3'}`}>{i.sub}</span>}</button>; })}</div></fieldset>;
}

function Packs({ value, onPick, area }: { value: string; onPick: (id: string) => void; area?: number }) {
  const at = q.packs.findIndex(p => p.id === value);
  return <>
    {/* điện thoại: xem từng gói */}
    <div className="md:hidden">
      <Pick label="Chọn gói để xem hãng" value={value} onChange={onPick} items={q.packs.map(p => ({ id: p.id, name: p.name, sub: `${num(p.price / 1e6, 1)} tr/m²` }))} />
      <dl className="mt-3 divide-y divide-navy/20">{q.brands.map(b => <div key={b.id} className="py-2"><dt className="text-[13px] text-ink-3">{b.name}</dt><dd className="font-semibold text-navy">{b.values[at]}</dd></div>)}</dl>
    </div>
    <table className="hidden w-full table-fixed text-[14px] md:table">
      <thead><tr className="border-b border-navy align-bottom"><th className="w-[17%] py-2 text-left font-medium text-ink-3">Hạng mục</th>
        {q.packs.map((p, i) => <th key={p.id} className={`p-0 text-left ${i === at ? 'bg-navy text-primary-foreground' : 'text-navy'}`}><button type="button" aria-pressed={i === at} onClick={() => onPick(p.id)} className="w-full cursor-pointer px-3 py-2.5 text-left">
          <span className="block text-base font-bold">{p.name}</span><span className="num block text-[13px] font-medium">{vnd(p.price)} đ/m²</span>{area !== undefined && <span className="num block text-[12px] font-normal">≈ {tyText(round10tr(area * p.price))}</span>}</button></th>)}</tr></thead>
      <tbody>{q.brands.map(b => <tr key={b.id} className="border-b border-navy/20 align-top"><th scope="row" className="py-2.5 pr-2 text-left font-medium text-ink-2">{b.name}</th>
        {b.values.map((v, i) => <td key={i} className={`px-3 py-2.5 text-navy ${i === at ? 'bg-muted font-semibold' : ''}`}>{v}</td>)}</tr>)}</tbody>
    </table>
    <p className="mt-3 text-[13px] text-ink-3">Gói Khá dùng vật tư như nhà mẫu. {choiceItems.length} hạng mục này có báo giá từng loại ở trang <a href="#phuong-an" className="text-brick underline underline-offset-4">Phương án A/B</a>; vật tư phần thô, điện, nước xem trang <a href="#vat-tu" className="text-brick underline underline-offset-4">Vật tư</a>.</p>
  </>;
}

const List = ({ title, items, icon, cls }: { title: string; items: string[]; icon: string; cls: string }) => <div>
  <h3 className="mb-1.5 text-sm font-semibold text-navy">{title}</h3>
  <ul className="space-y-1 text-[14px] text-ink-2">{items.map(x => <li key={x} className="flex gap-2"><Icon name={icon} className={`mt-0.5 size-4 shrink-0 ${cls}`} />{x}</li>)}</ul>
</div>;

