import { Fragment } from 'react';
import { colorSchemes, schemes, setScheme, useSchemeId, type SchemeItem } from '../lib/scheme';

const dotsOf = (items: SchemeItem[]) => ['wallExt', 'accent', 'floor', 'frame'].map(m => items.find(i => i.mat.includes(m))?.hex ?? '#ccc');

/** Chọn phương án phối màu (dùng chung mọi trang 3D). compact = nằm trên khung 3D */
export default function SchemePicker({ compact = false }: { compact?: boolean }) {
  const cur = useSchemeId();
  return <div className={`flex gap-1.5 ${compact ? 'overflow-x-auto' : 'flex-wrap'}`}>
    {schemes.map((s, i) => {
      const on = s.id === cur;
      return <button key={s.id} onClick={() => setScheme(s.id)} title={s.mood}
        className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium shadow-sm transition ${on ? 'border-brick bg-white text-navy ring-2 ring-brick/40' : 'border-navy/15 bg-white/90 text-navy/75'}`}>
        <span className="flex -space-x-1">{dotsOf(s.items).map((h, k) => <i key={k} className="size-3 rounded-full border border-white" style={{ background: h }} />)}</span>
        {compact ? `Màu ${i + 1}` : `${i + 1}. ${s.name}`}{s.id === colorSchemes.chosen && <span className="text-brick" title={colorSchemes.chosenNote}>{compact ? ' ★' : ' · ★ đã chọn'}</span>}
      </button>;
    })}
  </div>;
}

/** Bảng phối màu: so sánh 3 phương án theo từng bộ phận + phần kết cấu, thô chung */
export function SchemeTable() {
  const cur = useSchemeId();
  const rows = schemes[0].items.map((it, k) => ({ group: it.group, part: it.part, cells: schemes.map(s => s.items[k]) }));
  const groups = [...new Set(rows.map(r => r.group))];
  const Cell = ({ it, on }: { it: SchemeItem; on: boolean }) => <td className={`px-1.5 py-1.5 align-top ${on ? 'bg-brick/[.06]' : ''}`}>
    <div className="flex items-start gap-1.5">
      <i className="mt-0.5 size-4 shrink-0 rounded border border-navy/15" style={{ background: it.hex }} />
      <div className="min-w-0 text-[11px] leading-snug text-navy">{it.color}<div className="num text-[10px] text-navy/45">{it.hex}{it.where && it.where !== '' ? ` · ${it.where}` : ''}</div></div>
    </div>
  </td>;
  return <section className="card overflow-hidden">
    <div className="space-y-1 px-4 pt-3 pb-2">
      <h2 className="font-semibold text-navy">Bảng phối màu — 3 phương án</h2>
      {colorSchemes.chosenNote && <p className="text-[12px] font-medium text-navy">★ {colorSchemes.chosenNote}</p>}
      <p className="text-[11px] leading-snug text-navy/60">{colorSchemes.note.split(' mat = ')[0]}</p>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-t border-navy/10 text-left">
        <thead><tr className="bg-beige/40 text-[11px] text-navy">
          <th className="w-[22%] px-3 py-2 font-medium">Bộ phận</th>
          {schemes.map((s, i) => <th key={s.id} className={`px-1.5 py-2 align-top font-semibold ${s.id === cur ? 'bg-brick/10' : ''}`}>
            <button onClick={() => setScheme(s.id)} className="text-left">{i + 1}. {s.name}{s.id === colorSchemes.chosen && <span className="chip ml-1 bg-amber-100 !py-0 text-amber-900">★ đã chọn</span>}{s.id === cur && <span className="chip ml-1 bg-brick !py-0 text-white">đang xem</span>}
              <div className="text-[10px] font-normal leading-snug text-navy/55">{s.mood}</div></button>
          </th>)}
        </tr></thead>
        <tbody>
          {groups.map(g => <Fragment key={g}>
            <tr><td colSpan={4} className="border-t border-navy/10 bg-beige/25 px-3 py-1 text-[11px] font-semibold text-navy/70">{g}</td></tr>
            {rows.filter(r => r.group === g).map(r => <tr key={r.part} className="border-t border-navy/5">
              <td className="px-3 py-1.5 align-top text-[11px] text-navy/80">{r.part}</td>
              {r.cells.map((it, i) => <Cell key={i} it={it} on={schemes[i].id === cur} />)}
            </tr>)}
          </Fragment>)}
          <tr><td colSpan={4} className="border-t border-navy/10 bg-beige/25 px-3 py-1 text-[11px] font-semibold text-navy/70">Kết cấu & phần thô (chung 3 phương án)</td></tr>
          {colorSchemes.common.map(it => <tr key={it.part} className="border-t border-navy/5">
            <td className="px-3 py-1.5 align-top text-[11px] text-navy/80">{it.part}</td>
            <td colSpan={3} className="px-1.5 py-1.5"><div className="flex items-start gap-1.5"><i className="mt-0.5 size-4 shrink-0 rounded border border-navy/15" style={{ background: it.hex }} /><span className="text-[11px] text-navy">{it.color} <span className="num text-[10px] text-navy/45">{it.hex} · {it.where}</span></span></div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>;
}
