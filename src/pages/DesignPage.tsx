import { useMemo, useState } from 'react';
import { designDocs as dd } from '../data/project';
import { trieu, vnd } from '../lib/format';
import { Card, PageHead } from '../components/Ui';
import Icon from '../components/Icon';

const KIND: Record<string, string> = { mat_bang: 'Mặt bằng', mat_cat: 'Mặt cắt', mat_dung: 'Mặt đứng', chi_tiet: 'Chi tiết', bang_thong_ke: 'Thống kê', so_do: 'Sơ đồ' };
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

export default function DesignPage() {
  const total = dd.sets.reduce((a, s) => a + s.sheets.length, 0);
  const [open, setOpen] = useState<string | null>(dd.sets[0].code);
  const [q, setQ] = useState('');
  const hits = useMemo(() => { const n = norm(q.trim()); return n ? dd.sets.map(s => ({ ...s, sheets: s.sheets.filter(b => norm(`${b.no} ${b.name}`).includes(n)) })) : null; }, [q]);
  const sets = hits ?? dd.sets;
  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Hồ sơ thiết kế" sub={`${dd.sets.length} bộ bản vẽ · ${total} bản vẽ · kiến trúc, kết cấu, điện nước, điều hòa, tín hiệu`} ok okText={`${total} bản vẽ trong danh mục`} />

    <section className="grid gap-3 sm:grid-cols-3">
      <div className="card p-4"><div className="text-xs text-navy/60">Giá trị thiết kế (mục A dự toán)</div><div className="num mt-1 text-lg font-bold text-navy line-through decoration-brick/60">{vnd(dd.free.amount)}</div><div className="num text-[12px] text-navy/60">{dd.free.qty} m² × {vnd(dd.free.unitPrice)} · <b className="text-brick">{dd.free.text}</b></div></div>
      <div className="card p-4"><div className="text-xs text-navy/60">Theo định mức nhà nước (tham khảo)</div><div className="num mt-1 text-lg font-bold text-navy">≈ {trieu(dd.normValue.amount)}</div><div className="text-[12px] text-navy/60">{dd.normValue.text}</div></div>
      <div className="card p-4"><div className="text-xs text-navy/60">Thời gian thiết kế</div><div className="num mt-1 text-lg font-bold text-navy">10 + 20 ngày</div><div className="text-[12px] text-navy/60">phương án sơ bộ 10 ngày; bản vẽ thi công 20 ngày từ ngày chủ nhà duyệt phương án</div></div>
    </section>

    <Card title="Sản phẩm thiết kế bàn giao" sub="Theo Phụ lục 4 HĐ chìa khóa trao tay (HĐ trọn gói, khoán thô: thiết kế bản vẽ thi công miễn phí)" right={<a href="#xin-phep" className="text-xs font-medium text-brick">Các bước xin phép →</a>}>
      <ol className="space-y-2">
        {dd.deliverables.map((d, i) => <li key={d.id} className="flex gap-3 rounded-xl bg-beige/40 p-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">{i + 1}</span>
          <div className="min-w-0 flex-1 text-sm"><div className="text-navy">{d.name}</div>
            <div className="mt-0.5 text-[12px] text-navy/60"><b className="num text-navy">{String(d.days).padStart(2, '0')} ngày</b> từ {d.from}{d.note ? ` · ${d.note}` : ''}</div></div>
        </li>)}
      </ol>
    </Card>

    <Card title="Danh mục bản vẽ công trình mẫu" sub={dd.note}>
      <label className="relative mb-3 block">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bản vẽ: móng, cầu thang, WC2, điện…" className="input pl-9" />
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/40">⌕</span>
      </label>
      <div className="space-y-2">
        {sets.map(s => {
          const on = hits ? s.sheets.length > 0 : open === s.code;
          return <div key={s.code} className="overflow-hidden rounded-xl border border-navy/25">
            <button onClick={() => setOpen(o => (o === s.code ? null : s.code))} className="flex w-full items-center gap-3 px-3 py-2.5 text-left" aria-expanded={on}>
              <span className="grid h-7 min-w-9 shrink-0 place-items-center rounded-md bg-navy px-1.5 text-[12px] font-bold text-white">{s.code}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-navy">{s.name}</span><span className="block truncate text-[12px] text-navy/55">{s.file} · {s.sheets.length} bản vẽ{hits ? ' khớp' : ''}</span></span>
              <Icon name="chevron" className={`size-4 shrink-0 text-navy/50 transition ${on ? 'rotate-90' : ''}`} />
            </button>
            {on && <ul className="divide-y divide-navy/15 border-t border-navy/25">
              {s.sheets.map(b => <li key={b.no} className="flex items-baseline gap-2 px-3 py-1.5 text-[14px]">
                <span className="num w-14 shrink-0 text-[12px] font-semibold text-navy">{b.no}</span>
                <span className="min-w-0 flex-1 text-navy/85">{b.name}</span>
                <span className="shrink-0 text-[11px] text-navy/45">{KIND[b.kind] ?? ''}{b.scale ? ` · ${b.scale}` : ''}</span>
              </li>)}
            </ul>}
          </div>;
        })}
      </div>
    </Card>

    <Card title="Hồ sơ bàn giao khi hoàn thành">
      <ul className="space-y-1 text-[14px] text-navy/85">{dd.handover.map(t => <li key={t} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{t}</li>)}</ul>
      <p className="mt-2 text-[12px] text-navy/55">{dd.copyright}</p>
    </Card>
  </div>;
}
