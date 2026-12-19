import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gallery } from '../data/project';
import type { GalleryItem, LevelKey } from '../data/types';
import { LEVEL_NAME, imgUrl, pinOf, roomsOnPlan, srcSet } from '../lib/gallery';
import Icon from './Icon';

/** Nhãn "Ảnh minh họa" (bắt buộc trên mọi ảnh sa bàn / phối cảnh) */
export const IllusLabel = ({ className = '' }: { className?: string }) =>
  <span className={`pointer-events-none absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-navy shadow ${className}`}>{gallery.label}</span>;

/** Ảnh trong thư viện: srcset 2 cỡ, tải lười trừ ảnh đầu màn hình */
export function GalleryImg({ it, sizes, eager, className = '', fit = 'contain' }: { it: GalleryItem; sizes: string; eager?: boolean; className?: string; fit?: 'contain' | 'cover' }) {
  return <img src={imgUrl(gallery.dir, it.id, it.widths[0])} srcSet={srcSet(gallery.dir, it.id, it.widths)} sizes={sizes} width={it.w} height={it.h}
    alt={`${gallery.label}: ${it.caption}`} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async"
    className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`} draggable={false} />;
}

/** Nhãn phòng (chấm số + tên) phủ lên ảnh mặt bằng — vị trí đọc từ building.rooms + gallery.planBox */
export function RoomPins({ level, highlight, names = true }: { level: LevelKey; highlight?: string[]; names?: boolean }) {
  const list = roomsOnPlan(level);
  return <div className="pointer-events-none absolute inset-0">
    {list.map((r, i) => {
      const p = pinOf(r), on = !highlight?.length || highlight.includes(r.id), hl = !!highlight?.length && highlight.includes(r.id);
      return <span key={r.id} className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full px-1 py-0.5 text-[10px] font-semibold leading-none shadow transition ${hl ? 'bg-brick text-white ring-2 ring-white' : on ? 'bg-white/95 text-navy' : 'bg-white/60 text-navy/60'}`}
        style={{ left: `${p.left}%`, top: `${p.top}%` }}>
        <i className={`grid size-4 place-items-center rounded-full not-italic ${hl ? 'bg-white text-brick' : 'bg-navy text-white'}`}>{i + 1}</i>
        {names && <span className="hidden pr-0.5 md:inline">{r.name}</span>}
      </span>;
    })}
  </div>;
}

/** Chú giải số phòng dưới ảnh mặt bằng */
export function RoomLegend({ level, highlight, onPick }: { level: LevelKey; highlight?: string[]; onPick?: (id: string) => void }) {
  return <ol className="flex flex-wrap gap-1.5 text-[11px]">
    {roomsOnPlan(level).map((r, i) => {
      const hl = highlight?.includes(r.id);
      const body = <><i className={`grid size-4 place-items-center rounded-full text-[10px] not-italic ${hl ? 'bg-white text-brick' : 'bg-navy text-white'}`}>{i + 1}</i>{r.name}{r.areaLabel_m2 ? <span className="num opacity-75">· {String(r.areaLabel_m2).replace('.', ',')} m²</span> : null}</>;
      const cls = `chip border ${hl ? 'border-brick bg-brick text-white' : 'border-navy/15 bg-white text-navy'}`;
      return <li key={r.id}>{onPick ? <button className={cls} onClick={() => onPick(r.id)}>{body}</button> : <span className={cls}>{body}</span>}</li>;
    })}
  </ol>;
}

/** Ảnh mặt bằng 1 tầng + nhãn phòng (dùng ở Dự toán "xem trên mặt bằng") */
export function PlanFigure({ it, highlight, eager }: { it: GalleryItem; highlight?: string[]; eager?: boolean }) {
  return <figure>
    <div className="relative overflow-hidden rounded-xl bg-[#d9d6d0]" style={{ aspectRatio: `${it.w} / ${it.h}` }}>
      <GalleryImg it={it} sizes="(min-width: 1024px) 900px, 100vw" eager={eager} />
      <RoomPins level={it.level!} highlight={highlight} />
      <IllusLabel />
      <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-navy/85 px-2 py-0.5 text-[11px] font-medium text-white">Mặt bằng {LEVEL_NAME[it.level!]}</span>
    </div>
    <figcaption className="mt-2 space-y-1.5"><RoomLegend level={it.level!} highlight={highlight} /><div className="text-[11px] text-navy/60">Mặt tiền (đường Phạm Như Hiền) ở bên trái ảnh · {it.caption}</div></figcaption>
  </figure>;
}

/** Hộp thoại toàn màn hình — đóng bằng Esc, nút ✕ hoặc chạm nền */
export function Modal({ open, onClose, title, children, dark }: { open: boolean; onClose: () => void; title: string; children: ReactNode; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`fixed inset-0 z-50 flex flex-col outline-none ${dark ? 'bg-black text-white' : 'bg-navy/60 p-2 backdrop-blur-sm sm:p-6'}`} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    {dark ? children : <div className="mx-auto flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-navy/10 px-4 py-2.5"><h2 className="font-semibold text-navy">{title}</h2><button onClick={onClose} aria-label="Đóng" className="btn !px-2 !py-1"><Icon name="close" className="size-4" /></button></div>
      <div className="overflow-y-auto p-3 sm:p-4">{children}</div>
    </div>}
  </div>;
}

/** Vuốt trái/phải (chạm hoặc chuột) */
export function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [moved, setMoved] = useState(false);
  return {
    moved,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; setMoved(false); },
      onPointerUp: (e: React.PointerEvent) => {
        const s = start.current; start.current = null; if (!s) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { setMoved(true); if (dx < 0) onNext(); else onPrev(); }
      },
      onPointerCancel: () => { start.current = null; },
    },
  };
}
