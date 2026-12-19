import { useCallback, useEffect, useMemo, useState } from 'react';
import { gallery, rooms } from '../data/project';
import type { LevelKey } from '../data/types';
import { LEVEL_NAME, PLAN_LEVELS, galleryItem, groupName, imgUrl, planItem, srcSet, thumbUrl } from '../lib/gallery';
import { hashParam } from '../lib/router';
import { num } from '../lib/format';
import { GalleryImg, IllusLabel, Modal, RoomLegend, RoomPins, useSwipe } from '../components/Photo';
import SchemePicker, { SchemeTable } from '../components/SchemePicker';
import Icon from '../components/Icon';

const ALL = 'tat-ca';
const items = gallery.items;
const startId = () => { const a = hashParam('anh'); return a && galleryItem(a) ? a : gallery.dayNight.day; };

export default function SaBanPage() {
  const [id, setId] = useState(startId);
  const [group, setGroup] = useState(() => (hashParam('anh') ? galleryItem(startId())!.group : ALL));
  const [zoom, setZoom] = useState(false);
  const [pins, setPins] = useState(true);
  const [room, setRoom] = useState<string | null>(null);
  const list = useMemo(() => (group === ALL ? items : items.filter(i => i.group === group)), [group]);
  const it = galleryItem(id)!;
  const idx = Math.max(0, list.findIndex(i => i.id === id));
  const go = useCallback((d: number) => { const n = list[(idx + d + list.length) % list.length]; setId(n.id); setRoom(null); }, [list, idx]);
  const sw = useSwipe(() => go(-1), () => go(1));
  const night = id === gallery.dayNight.night;
  const show = (nid: string, g?: string) => { setId(nid); setRoom(null); if (g && group !== ALL && g !== group) setGroup(g); };
  const pickGroup = (g: string) => { setGroup(g); const l = g === ALL ? items : items.filter(i => i.group === g); if (!l.some(i => i.id === id)) setId(l[0].id); setRoom(null); };
  const pickRoom = (rid: string) => { const r = rooms.find(x => x.id === rid)!; const p = planItem(r.level); if (!p) return; show(p.id, 'mat-bang'); setRoom(rm => (rm === rid && it.id === p.id ? null : rid)); setPins(true); };

  useEffect(() => { // phím ← → khi không mở ảnh lớn
    if (zoom) return;
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.tagName === 'INPUT') return; if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [go, zoom]);
  useEffect(() => { // ảnh kế tiếp tải trước (trình duyệt rảnh)
    const n = list[(idx + 1) % list.length]; const im = new Image(); im.sizes = '(min-width: 1024px) 1100px, 100vw'; im.srcset = srcSet(gallery.dir, n.id, n.widths);
  }, [list, idx]);

  return <div className="flex flex-col gap-3 p-3 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-xl font-bold text-navy">Sa bàn</h1><p className="text-xs text-navy/75">{items.length} ảnh sa bàn & phối cảnh làm theo bản vẽ kiến trúc · vuốt hoặc bấm mũi tên để chuyển, chạm ảnh để phóng to</p></div>
      <a href="#du-toan" className="text-sm font-medium text-brick">Xem dự toán →</a>
    </div>

    {/* Nhóm ảnh */}
    <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Nhóm ảnh">
      {[{ id: ALL, name: 'Tất cả' }, ...gallery.groups].map(g => <button key={g.id} role="tab" aria-selected={group === g.id} className={`btn shrink-0 ${group === g.id ? 'btn-on' : ''}`} onClick={() => pickGroup(g.id)}>
        {g.name} <span className="num text-[10px] opacity-75">{g.id === ALL ? items.length : items.filter(i => i.group === g.id).length}</span></button>)}
    </div>
    {/* Ngày/Đêm · Mặt bằng */}
    <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <button className={`btn shrink-0 ${it.group === 'pho' && id !== 'at3-flycam' ? 'btn-on' : ''}`} aria-pressed={night} onClick={() => show(night ? gallery.dayNight.day : gallery.dayNight.night, 'pho')}>
        <Icon name={night ? 'moon' : 'sun'} className="size-4" />{night ? 'Đêm' : 'Ngày'}<span className="text-[10px] opacity-75">· đổi {night ? 'ngày' : 'đêm'}</span></button>
      <span className="mx-1 w-px shrink-0 bg-navy/10" />
      <span className="self-center whitespace-nowrap text-xs font-medium text-navy/75">Mặt bằng:</span>
      {PLAN_LEVELS.map(lv => { const p = planItem(lv)!; return <button key={lv} className={`btn shrink-0 ${id === p.id ? 'btn-on' : ''}`} onClick={() => show(p.id, 'mat-bang')}><Icon name="plan" className="size-4" />{LEVEL_NAME[lv]}</button>; })}
    </div>

    {/* Ảnh lớn */}
    <figure className="card overflow-hidden bg-[#e9e4dc]">
      <div className="relative select-none bg-[#e9e4dc]" style={{ aspectRatio: '4 / 3', width: 'min(100%, calc(74dvh * 4 / 3))', touchAction: 'pan-y', marginInline: 'auto' }} {...sw.handlers}>
        <button className="block h-full w-full cursor-zoom-in" onClick={() => { if (!sw.moved) setZoom(true); }} aria-label={`Phóng to: ${it.caption}`}>
          <GalleryImg key={it.id} it={it} sizes="(min-width: 1280px) 1100px, (min-width: 1024px) 75vw, 100vw" eager />
        </button>
        {it.level && pins && <RoomPins level={it.level} highlight={room ? [room] : undefined} />}
        <IllusLabel />
        <span className="num pointer-events-none absolute right-2 top-2 rounded-full bg-navy/80 px-2 py-0.5 text-[11px] font-medium text-white">{idx + 1}/{list.length}</span>
        <button onClick={() => go(-1)} aria-label="Ảnh trước" className="absolute left-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-navy shadow sm:left-3"><Icon name="chevron" className="size-5 rotate-180" /></button>
        <button onClick={() => go(1)} aria-label="Ảnh sau" className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-navy shadow sm:right-3"><Icon name="chevron" className="size-5" /></button>
        <button onClick={() => setZoom(true)} aria-label="Phóng to" className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-white/85 text-navy shadow"><Icon name="zoom" className="size-5" /></button>
      </div>
      <figcaption className="space-y-2 bg-white px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-sm text-navy"><span className="chip mr-1.5 bg-beige text-navy">{groupName(it.group)}</span>{it.caption}</div>
          {it.level && <label className="flex cursor-pointer items-center gap-1.5 text-xs text-navy/75"><input type="checkbox" className="accent-[#C8553D]" checked={pins} onChange={e => setPins(e.target.checked)} />Tên phòng</label>}
        </div>
        {it.level && <RoomLegend level={it.level} highlight={room ? [room] : undefined} onPick={pickRoom} />}
      </figcaption>
    </figure>

    {/* Dải ảnh nhỏ */}
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0" aria-label="Danh sách ảnh">
      {list.map((x, i) => <button key={x.id} onClick={() => show(x.id)} aria-label={`Ảnh ${i + 1}: ${x.caption}`} aria-current={x.id === id}
        className={`relative h-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 ${x.id === id ? 'border-brick' : 'border-transparent opacity-80 hover:opacity-100'}`} style={{ aspectRatio: `${x.w} / ${x.h}` }}>
        <img src={thumbUrl(x.id)} alt="" width={320} height={Math.round((320 * x.h) / x.w)} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </button>)}
    </div>

    {/* Các phòng → mặt bằng */}
    <section className="card p-4">
      <h2 className="text-sm font-semibold text-navy">Các phòng</h2>
      <p className="mt-0.5 text-[11px] text-navy/60">Chạm tên phòng để mở mặt bằng tầng đó và đánh dấu phòng.</p>
      <div className="mt-2 space-y-1.5">
        {PLAN_LEVELS.map(lv => <div key={lv} className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-[11px] font-semibold text-navy/75">{LEVEL_NAME[lv]}</span>
          {rooms.filter(r => r.level === lv).map(r => <button key={r.id} onClick={() => pickRoom(r.id)} className={`chip border ${room === r.id ? 'border-brick bg-brick text-white' : 'border-navy/15 bg-white text-navy'}`}>
            {r.name}{r.areaLabel_m2 ? <span className="num opacity-75">{num(r.areaLabel_m2, 1)} m²</span> : null}</button>)}
        </div>)}
      </div>
    </section>

    <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-navy/75">Phối màu:</span><SchemePicker /></div>
    <SchemeTable />
    <p className="text-[11px] text-navy/75">Mọi ảnh là <b>ảnh minh họa</b> làm bằng AI từ bản vẽ kiến trúc (nhà phố 5 × 20 m, 2 tầng + tum, mặt tiền, cửa, ban công theo hồ sơ), đã soát khớp hình dáng với bản vẽ. Nội thất, cây, xe, nhà hàng xóm chỉ để thấy tỷ lệ; vật liệu, màu thật theo bảng phối màu và hợp đồng. Mặt bằng: mặt tiền ở bên trái, số phòng theo bản vẽ.</p>

    <Lightbox open={zoom} onClose={() => setZoom(false)} list={list} idx={idx} onGo={go} room={room} pins={pins} />
  </div>;
}

/** Xem ảnh lớn: chạm ảnh để phóng 100% (kéo để xem), vuốt / ← → để chuyển */
function Lightbox({ open, onClose, list, idx, onGo, room, pins }: { open: boolean; onClose: () => void; list: typeof items; idx: number; onGo: (d: number) => void; room: string | null; pins: boolean }) {
  const [full, setFull] = useState(false);
  const it = list[idx];
  const sw = useSwipe(() => { if (!full) onGo(-1); }, () => { if (!full) onGo(1); });
  useEffect(() => { setFull(false); }, [idx, open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') onGo(-1); if (e.key === 'ArrowRight') onGo(1); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open, onGo]);
  const big = it.widths.at(-1)!;
  return <Modal open={open} onClose={onClose} title={it.caption} dark>
    <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
      <span className="num">{idx + 1}/{list.length} · {gallery.label}</span>
      <div className="flex gap-1.5">
        <button className="rounded-lg bg-white/15 px-2.5 py-1.5" onClick={() => setFull(f => !f)}>{full ? 'Vừa màn hình' : 'Phóng 100%'}</button>
        <button className="rounded-lg bg-white/15 px-2.5 py-1.5" onClick={onClose} aria-label="Đóng"><Icon name="close" className="size-4" /></button>
      </div>
    </div>
    <div className={`relative min-h-0 flex-1 ${full ? 'overflow-auto' : 'grid place-items-center overflow-hidden'}`} {...(full ? {} : sw.handlers)} style={{ touchAction: full ? 'auto' : 'pan-y' }}>
      <div className="relative" style={full ? { width: big } : { aspectRatio: `${it.w} / ${it.h}`, width: `min(100vw, calc((100dvh - 96px) * ${it.w} / ${it.h}))` }} onClick={() => { if (!sw.moved) setFull(f => !f); }}>
        <img src={imgUrl(gallery.dir, it.id, big)} srcSet={full ? undefined : srcSet(gallery.dir, it.id, it.widths)} sizes="100vw" alt={`${gallery.label}: ${it.caption}`} className={`block h-full w-full object-contain ${full ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} draggable={false} />
        {it.level && pins && <RoomPins level={it.level as LevelKey} highlight={room ? [room] : undefined} />}
        <IllusLabel />
      </div>
      {!full && <>
        <button onClick={() => onGo(-1)} aria-label="Ảnh trước" className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20"><Icon name="chevron" className="size-6 rotate-180" /></button>
        <button onClick={() => onGo(1)} aria-label="Ảnh sau" className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20"><Icon name="chevron" className="size-6" /></button>
      </>}
    </div>
    <div className="px-3 py-2 text-center text-xs text-white/85">{it.caption}</div>
  </Modal>;
}
