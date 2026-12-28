import { Fragment } from 'react';
import { gallery } from '../data/project';
import { imgUrl, srcSet } from '../lib/gallery';
import { colorSchemes, schemes, setScheme, useSchemeId, type SchemeItem } from '../lib/scheme';

const dotsOf = (items: SchemeItem[]) => ['wallExt', 'accent', 'floor', 'frame'].map(m => items.find(i => i.mat.includes(m))?.hex ?? '#ccc');

/** Chọn phương án phối màu (ô màu). compact = dạng gọn trên ảnh */
export default function SchemePicker({ compact = false }: { compact?: boolean }) {
  const cur = useSchemeId();
  return <div className={`flex gap-1.5 ${compact ? 'overflow-x-auto' : 'flex-wrap'}`}>
    {schemes.map((s, i) => {
      const on = s.id === cur;
      return <button key={s.id} onClick={() => setScheme(s.id)} title={s.mood}
        className={`flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[12px] font-medium shadow-sm transition ${on ? 'border-brick bg-card text-navy ring-2 ring-brick/40' : 'border-navy/35 bg-card/90 text-navy/75'}`}>
        <span className="flex -space-x-1">{dotsOf(s.items).map((h, k) => <i key={k} className="size-3 rounded-full border border-white" style={{ background: h }} />)}</span>
        {compact ? `Màu ${i + 1}` : `${i + 1}. ${s.name}`}{s.id === colorSchemes.chosen && <span className="text-brick" title={colorSchemes.chosenNote}>{compact ? ' ★' : ' · ★ đã chọn'}</span>}
      </button>;
    })}
  </div>;
}

/** Ảnh mặt tiền 3 phương án phối màu; chạm ảnh = chọn phương án */
export function SchemeCards({ onPick }: { onPick?: () => void }) {
  const cur = useSchemeId(), W = [600, 1200];
  return <div className="grid gap-3 sm:grid-cols-3">
    {schemes.map((s, i) => {
      const on = s.id === cur;
      return <button key={s.id} onClick={() => { setScheme(s.id); onPick?.(); }} aria-pressed={on} className={`flex flex-col overflow-hidden border bg-card text-left transition ${on ? 'border-brick ring-2 ring-brick/40' : 'border-navy/25 hover:border-navy/50'}`}>
        <span className="relative block w-full bg-[#f6f1e8]">
          <img src={imgUrl(colorSchemes.imageDir, s.image.img, W[0])} srcSet={srcSet(colorSchemes.imageDir, s.image.img, W)} sizes="(min-width: 640px) 30vw, 100vw" width={s.image.w} height={s.image.h} loading="lazy" decoding="async" alt={`${gallery.label}: phối màu ${i + 1}, ${s.name}`} className="block h-auto w-full" />
          <span className="absolute left-1.5 top-1.5 bg-card/90 px-1.5 py-0.5 text-[11px] font-medium text-navy shadow">{gallery.label}</span>
        </span>
        <span className="block px-2.5 py-2 text-[13px] font-semibold leading-snug text-navy">{i + 1}. {s.name}
          {s.id === colorSchemes.chosen && <span className="chip ml-1 bg-amber-100 !py-0 text-amber-900">★ đã chọn</span>}{on && <span className="chip ml-1 bg-brick !py-0 text-white">đang xem</span>}
        </span>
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
      <i className="mt-0.5 size-4 shrink-0 border border-navy/35" style={{ background: it.hex }} />
      <div className="min-w-0 text-[12px] leading-snug text-navy">{it.color}<div className="num text-[11px] text-navy/45">{it.hex}{it.where && it.where !== '' ? ` · ${it.where}` : ''}</div></div>
    </div>
  </td>;
  return <section className="card overflow-hidden">
    <div className="space-y-1 px-4 pt-3 pb-2">
      <h2 className="font-semibold text-navy">Bảng phối màu — 3 phương án</h2>
      {colorSchemes.chosenNote && <p className="text-[13px] font-medium text-navy">★ {colorSchemes.chosenNote}</p>}
      <p className="text-[12px] leading-snug text-navy/60">{colorSchemes.note.split(' mat = ')[0]}</p>
      <div className="pt-1"><SchemeCards /></div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-t border-navy/25 text-left">
        <thead><tr className="bg-beige/40 text-[12px] text-navy">
          <th className="w-[22%] px-3 py-2 font-medium">Bộ phận</th>
          {schemes.map((s, i) => <th key={s.id} className={`px-1.5 py-2 align-top font-semibold ${s.id === cur ? 'bg-brick/10' : ''}`}>
            <button onClick={() => setScheme(s.id)} className="text-left">{i + 1}. {s.name}{s.id === colorSchemes.chosen && <span className="chip ml-1 bg-amber-100 !py-0 text-amber-900">★ đã chọn</span>}{s.id === cur && <span className="chip ml-1 bg-brick !py-0 text-white">đang xem</span>}
              <div className="text-[11px] font-normal leading-snug text-navy/55">{s.mood}</div></button>
          </th>)}
        </tr></thead>
        <tbody>
          {groups.map(g => <Fragment key={g}>
            <tr><td colSpan={4} className="border-t border-navy/25 bg-beige/25 px-3 py-1 text-[12px] font-semibold text-navy/70">{g}</td></tr>
            {rows.filter(r => r.group === g).map(r => <tr key={r.part} className="border-t border-navy/15">
              <td className="px-3 py-1.5 align-top text-[12px] text-navy/80">{r.part}</td>
              {r.cells.map((it, i) => <Cell key={i} it={it} on={schemes[i].id === cur} />)}
            </tr>)}
          </Fragment>)}
          <tr><td colSpan={4} className="border-t border-navy/25 bg-beige/25 px-3 py-1 text-[12px] font-semibold text-navy/70">Kết cấu & phần thô (chung 3 phương án)</td></tr>
          {colorSchemes.common.map(it => <tr key={it.part} className="border-t border-navy/15">
            <td className="px-3 py-1.5 align-top text-[12px] text-navy/80">{it.part}</td>
            <td colSpan={3} className="px-1.5 py-1.5"><div className="flex items-start gap-1.5"><i className="mt-0.5 size-4 shrink-0 border border-navy/35" style={{ background: it.hex }} /><span className="text-[12px] text-navy">{it.color} <span className="num text-[11px] text-navy/45">{it.hex} · {it.where}</span></span></div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>;
}
