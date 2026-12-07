import { useEffect, useMemo, useRef, useState } from 'react';
import { mdToHtml } from '../lib/md';
import Icon from './Icon';

/** Xem bản mẫu hợp đồng (đã ẩn thông tin) — toàn màn hình, tải lười file .md trong public/hop-dong */
export default function DocViewer({ doc, title, note, onClose }: { doc: string; title: string; note: string; onClose: () => void }) {
  const [md, setMd] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    fetch(doc).then(r => (r.ok ? r.text() : Promise.reject(r.status))).then(t => { if (live) setMd(t); }).catch(() => live && setErr(true));
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { live = false; window.removeEventListener('keydown', esc); document.body.style.overflow = prev; };
  }, [doc, onClose]);
  const r = useMemo(() => (md ? mdToHtml(md) : null), [md]);
  const jump = (id: string) => body.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return <div className="fixed inset-0 z-[60] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label={title}>
    <div className="flex items-center gap-2 border-b border-navy/10 bg-white px-3 py-2 sm:px-5">
      <Icon name="doc" className="size-5 shrink-0 text-brick" />
      <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-navy">{title}</div><div className="truncate text-[10.5px] text-navy/55">{note}</div></div>
      {r && r.headings.length > 0 && <select aria-label="Đi tới điều" defaultValue="" onChange={e => { if (e.target.value) jump(e.target.value); e.target.value = ''; }} className="max-w-[38vw] rounded-lg border border-navy/15 bg-white px-2 py-1 text-xs text-navy">
        <option value="" disabled>Mục lục</option>
        {r.headings.map(h => <option key={h.id} value={h.id}>{h.text.length > 48 ? `${h.text.slice(0, 46)}…` : h.text}</option>)}
      </select>}
      <button onClick={onClose} className="btn !px-2 !py-1" aria-label="Đóng"><Icon name="close" className="size-4" /></button>
    </div>
    <div ref={body} className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-8">
        <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">Bản mẫu công khai — {note}</div>
        {err ? <p className="text-sm text-red-700">Không tải được bản mẫu. Vui lòng thử lại hoặc liên hệ NEW HOUSE để nhận bản Word.</p>
          : !r ? <p className="text-sm text-navy/60">Đang tải bản mẫu…</p>
          : <article className="doc" dangerouslySetInnerHTML={{ __html: r.html }} />}
      </div>
    </div>
  </div>;
}
