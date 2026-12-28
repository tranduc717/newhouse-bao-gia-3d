import { useMemo, useState } from 'react';
import raw from '../tra-cuu/cap-phoi-tt38.json';
import { Card, PageHead } from '../components/Ui';
import { Input } from '../components/ui/input';
import { num } from '../lib/format';

type Bt = [ma: string, trang: number, xm: string, sut: string, dmax: number, mac: number, phuGia: string, xiMang: number, cat: number, da: number, nuoc: number, xi: number, nghi: number];
type Vua = [ma: string, trang: number, xm: string, loai: string, cat: string, mac: number, xiMang: number, voi: number, catM3: number, nuoc: number];
const BT = raw.bt as unknown as Bt[], VUA = raw.vua as unknown as Vua[], BEN = raw.ben as Record<string, string>;
const uniq = <T,>(a: T[]) => [...new Set(a)];
const DA: Record<number, string> = { 10: 'Đá 0,5×1', 20: 'Đá 1×2', 40: 'Đá 2×4', 70: 'Đá 4×6' };
const POUR = { khong: 0, thuCong: raw.haoHut.thuCong, bom: raw.haoHut.bom } as const;
const parse = (s: string) => { const t = s.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };

export default function LookupPage() {
  const [tab, setTab] = useState<'bt' | 'vua'>('bt');
  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Tra cứu cấp phối" sub="Lượng xi măng, cát, đá, nước cho bê tông và vữa theo định mức Thông tư 38/2026/TT-BXD." />
    <div role="group" aria-label="Loại cấp phối" className="grid max-w-md grid-cols-2 border border-navy">
      {([['bt', 'Bê tông'], ['vua', 'Vữa xây, trát']] as const).map(([k, t]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`h-12 cursor-pointer font-semibold ${tab === k ? 'bg-navy text-primary-foreground' : 'bg-card text-navy hover:bg-muted'}`}>{t}</button>)}
    </div>
    {tab === 'bt' ? <Concrete /> : <Mortar />}
    <Card title="Nguồn và cách hiểu">
      <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-2">
        <li>Phụ lục VII, Định mức sử dụng vật liệu xây dựng, <b>Thông tư 38/2026/TT-BXD</b>, theo bản phụ lục gửi kèm <b>Công văn 9947/BXD-VPB</b>. Mỗi kết quả ghi mã định mức và số trang.</li>
        <li>Số liệu là lượng vật liệu cho 1 m³ bê tông hoặc vữa thành phẩm, <b>chưa gồm hao hụt</b> khi vận chuyển, trộn, thi công.</li>
        <li>Dùng để dự trù vật tư. Cấp phối đưa vào công trình theo thiết kế và thí nghiệm vật liệu tại chỗ.</li>
      </ul>
    </Card>
  </div>;
}

/** Lọc lần lượt từng điều kiện: lựa chọn cũ còn hợp lệ thì giữ, không thì lấy lựa chọn gần nhất */
function useCascade<R extends readonly unknown[]>(rows: R[], cols: number[], init: Record<number, unknown>) {
  const [want, setWant] = useState(init);
  return useMemo(() => {
    let left = rows; const opts: Record<number, unknown[]> = {}, val: Record<number, unknown> = {};
    for (const c of cols) {
      const o = uniq(left.map(r => r[c])); if (typeof o[0] === 'number') (o as number[]).sort((a, b) => a - b);
      const x = want[c];
      opts[c] = o; val[c] = o.includes(x) ? x : typeof x === 'number' ? (o as number[]).reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)) : o[0];
      left = left.filter(r => r[c] === val[c]);
    }
    return { opts, val, row: left[0], set: (c: number, x: unknown) => setWant(w => ({ ...w, [c]: x })) };
  }, [rows, want]);
}

function Concrete() {
  const { opts, val, row, set } = useCascade(BT, [2, 3, 4, 5, 6], { 2: 'PC40/PCB40', 3: '6 ÷ 8 cm', 4: 20, 5: 250, 6: '' });
  const [vol, setVol] = useState('1'), [pour, setPour] = useState<keyof typeof POUR>('khong');
  const [ma, trang, xm, , dmax, mac, pg, x, c, d, n, xi, nghi] = row;
  const v = parse(vol), k = v * (1 + POUR[pour] / 100);
  return <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
    <Card title="Điều kiện">
      <div className="grid gap-3 sm:grid-cols-2">
        <Sel id="bt-xm" label="Xi măng" value={val[2]} opts={opts[2]} onChange={y => set(2, y)} />
        <Sel id="bt-mac" label="Mác bê tông" value={val[5]} opts={opts[5]} text={m => `M${m}${BEN[String(m)] ? ` (${BEN[String(m)]})` : ''}`} onChange={y => set(5, Number(y))} />
        <Sel id="bt-sut" label="Độ sụt" value={val[3]} opts={opts[3]} onChange={y => set(3, y)} />
        <Sel id="bt-da" label="Cỡ đá lớn nhất" value={val[4]} opts={opts[4]} text={m => `Dmax ${m} mm`} onChange={y => set(4, Number(y))} />
        {(opts[6].length > 1 || pg) && <Sel id="bt-pg" label="Phụ gia" value={val[6]} opts={opts[6]} text={p => (p ? `Phụ gia ${p}` : 'Không phụ gia')} onChange={y => set(6, y)} />}
        <Vol value={vol} onChange={setVol} />
        <Sel id="bt-do" label="Cộng hao hụt đổ bê tông" value={pour} opts={['khong', 'thuCong', 'bom']} text={p => ({ khong: 'Không cộng', thuCong: `Đổ thủ công, cẩu +${num(raw.haoHut.thuCong)}%`, bom: `Đổ bằng bơm +${num(raw.haoHut.bom)}%` })[p as keyof typeof POUR]} onChange={y => setPour(y as keyof typeof POUR)} />
      </div>
    </Card>
    <Result title={`Bê tông mác ${mac}`} sub={`${xm}, đá Dmax ${dmax} mm${pg ? `, phụ gia ${pg}` : ''}`} ma={ma} trang={trang} vol={v} k={k}
      rows={[['Xi măng', x, 'kg'], ...(xi ? [['Xỉ hạt lò cao S95', xi, 'kg'] as Row] : []), ['Cát vàng', c, 'm³'], [DA[dmax], d, 'm³'], ['Nước', n, 'lít']]}
      notes={[pour !== 'khong' && v > 0 ? `Đã cộng ${num(POUR[pour])}% hao hụt vữa bê tông (Phụ lục VII, trang ${raw.haoHut.trang}).` : '', pg ? 'Liều lượng phụ gia theo hướng dẫn của nhà sản xuất.' : '', nghi ? 'Số in trong văn bản ở mã này có dấu hiệu lệch, đang chờ đính chính. Nên đối chiếu bản gốc trước khi dùng.' : '']} />
    <Card title="Mác và cấp độ bền" className="lg:col-span-2" sub={`Phụ lục VII, trang ${raw.benTrang}`}>
      <dl className="num grid grid-cols-3 gap-px border border-navy/30 bg-navy/30 sm:grid-cols-6">{Object.entries(BEN).map(([m, b]) => <div key={m} className={`px-2 py-2 text-center ${Number(m) === mac ? 'bg-navy text-primary-foreground' : 'bg-card text-navy'}`}><dt className="font-bold">M{m}</dt><dd className="text-[13px]">{b}</dd></div>)}</dl>
    </Card>
  </div>;
}

function Mortar() {
  const { opts, val, row, set } = useCascade(VUA, [2, 3, 4, 5], { 2: 'PC40/PCB40', 3: 'xi măng', 4: 'Cát mịn (M 1,5 ÷ 2)', 5: 75 });
  const [vol, setVol] = useState('1');
  const [ma, trang, xm, loai, cat, mac, x, voi, c, n] = row, v = parse(vol);
  return <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
    <Card title="Điều kiện">
      <div className="grid gap-3 sm:grid-cols-2">
        <Sel id="v-xm" label="Xi măng" value={val[2]} opts={opts[2]} onChange={y => set(2, y)} />
        <Sel id="v-mac" label="Mác vữa" value={val[5]} opts={opts[5]} text={m => `M${m}`} onChange={y => set(5, Number(y))} />
        <Sel id="v-loai" label="Loại vữa" value={val[3]} opts={opts[3]} text={t => (t === 'tam hợp' ? 'Tam hợp (xi măng, vôi, cát)' : 'Xi măng cát')} onChange={y => set(3, y)} />
        <Sel id="v-cat" label="Cát (mô đun độ lớn)" value={val[4]} opts={opts[4]} onChange={y => set(4, y)} />
        <Vol value={vol} onChange={setVol} />
      </div>
    </Card>
    <Result title={`Vữa ${loai === 'tam hợp' ? 'tam hợp' : 'xi măng cát'} mác ${mac}`} sub={`${xm}, ${cat.charAt(0).toLowerCase()}${cat.slice(1)}`} ma={ma} trang={trang} vol={v} k={v}
      rows={[['Xi măng', x, 'kg'], ...(voi ? [['Vôi cục', voi, 'kg'] as Row] : []), [cat.split(' (')[0], c, 'm³'], ['Nước', n, 'lít']]} notes={[]} />
  </div>;
}

type Row = [name: string, per: number, unit: string];
function Result({ title, sub, ma, trang, rows, vol, k, notes }: { title: string; sub: string; ma: string; trang: number; rows: Row[]; vol: number; k: number; notes: string[] }) {
  const ok = vol > 0;
  return <Card title={title} sub={sub}>
    <table className="num w-full text-[15px]" aria-live="polite">
      <thead><tr className="border-b border-navy text-left text-[13px] text-ink-3"><th className="py-2 font-medium">Vật liệu</th><th className="py-2 text-right font-medium">Cho 1 m³</th><th className="py-2 text-right font-medium">{ok ? `Tổng cho ${num(vol, 3)} m³` : 'Tổng'}</th></tr></thead>
      <tbody>{rows.map(([name, per, u]) => <tr key={name} className="border-b border-navy/20 text-navy"><td className="py-2.5">{name}{name === 'Xi măng' && ok && <span className="block text-[13px] text-ink-3">cần {num(Math.ceil(per * k / 50 - 1e-9))} bao 50 kg</span>}</td>
        <td className="text-right whitespace-nowrap">{num(per, 3)} {u}</td><td className="text-right font-bold whitespace-nowrap text-ink">{ok ? `${num(per * k, u === 'm³' ? 3 : 0)} ${u}` : '–'}</td></tr>)}</tbody>
    </table>
    {notes.filter(Boolean).map(t => <p key={t} className="mt-3 text-[13px] text-brick">{t}</p>)}
    <p className="label-mono mt-3">Mã {ma} · TT 38/2026, Phụ lục VII, trang {trang}</p>
  </Card>;
}

function Sel({ id, label, value, opts, text = String, onChange }: { id: string; label: string; value: unknown; opts: unknown[]; text?: (x: unknown) => string; onChange: (x: string) => void }) {
  return <label htmlFor={id} className="block min-w-0 text-[13px]"><span className="mb-1 block font-medium text-navy">{label}</span>
    <select id={id} className="input h-11" value={String(value)} onChange={e => onChange(e.target.value)}>{opts.map(o => <option key={String(o)} value={String(o)}>{text(o)}</option>)}</select></label>;
}
function Vol({ value, onChange }: { value: string; onChange: (x: string) => void }) {
  const bad = !(parse(value) > 0);
  return <label htmlFor="kl" className="block text-[13px]"><span className="mb-1 block font-medium text-navy">Khối lượng cần (m³)</span>
    <Input id="kl" inputMode="decimal" autoComplete="off" value={value} aria-invalid={bad} onChange={e => onChange(e.target.value)} />{bad && <span role="alert" className="mt-0.5 block text-red-700">Nhập số lớn hơn 0</span>}</label>;
}
