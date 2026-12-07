import { useMemo, useState } from 'react';
import HouseCanvas from '../three/HouseCanvas';
import { LEVEL_KEYS, LEVEL_LABEL, LEVEL_BASE, STATS } from '../three/spec';
import { rooms } from '../data/project';
import type { LevelKey } from '../data/types';
import { gridIssues } from '../lib/grid';
import { num } from '../lib/format';
import Icon from '../components/Icon';
import SchemePicker, { SchemeTable } from '../components/SchemePicker';

const lvTag = (lv: LevelKey) => { const z = LEVEL_BASE[lv]; return z === 0 ? '±0,000' : `+${z.toFixed(3).replace('.', ',')}`; };

export default function Model3DPage() {
  const [level, setLevel] = useState<LevelKey | 'all'>('all');
  const [explode, setExplode] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [room, setRoom] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const issues = useMemo(gridIssues, []);
  const sel = rooms.find(r => r.id === room) ?? null;
  const listRooms = rooms.filter(r => level === 'all' || r.level === level);
  const pickRoom = (id: string | null) => { setRoom(id); const r = rooms.find(x => x.id === id); if (r && level !== 'all' && r.level !== level) setLevel(r.level); };

  return <div className="flex flex-col gap-3 p-3 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-xl font-bold text-navy">Mô hình 3D</h1><p className="text-xs text-navy/60">Minh họa theo bản vẽ kiến trúc · chạm vào phòng để xem chi tiết</p></div>
      <a href="#du-toan" className="text-sm font-medium text-brick">Xem dự toán trên 3D →</a>
    </div>
    {issues.length > 0 && <div className="rounded-lg bg-red-50 p-2 text-sm text-red-700">⚠ Lưới trục lệch: {issues.join('; ')}</div>}
    <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <button className={`btn shrink-0 ${level === 'all' ? 'btn-on' : ''}`} onClick={() => { setLevel('all'); setRoom(null); }}>Toàn nhà</button>
      {LEVEL_KEYS.map(lv => <button key={lv} className={`btn shrink-0 ${level === lv ? 'btn-on' : ''}`} onClick={() => { setLevel(lv); setRoom(null); }}>{LEVEL_LABEL[lv]} <span className="num text-[10px] opacity-70">{lvTag(lv)}</span></button>)}
      <span className="mx-1 w-px shrink-0 bg-navy/10" />
      <button className={`btn shrink-0 ${explode ? 'btn-on' : ''}`} onClick={() => setExplode(v => !v)}><Icon name="layers" className="size-4" />Tách tầng</button>
      <button className={`btn shrink-0 ${showGrid ? 'btn-on' : ''}`} onClick={() => setShowGrid(v => !v)}><Icon name="grid" className="size-4" />Trục</button>
      <button className="btn shrink-0" onClick={() => { setLevel('all'); setExplode(false); setRoom(null); setResetKey(k => k + 1); }}><Icon name="reset" className="size-4" />Về đầu</button>
    </div>
    <div className="relative overflow-hidden rounded-2xl border border-navy/10 bg-[#f6f1e8]">
      <HouseCanvas className="h-[62dvh] min-h-[360px] w-full lg:h-[72dvh]" level={level} explode={explode} showGrid={showGrid} selectedRoom={room} onPickRoom={pickRoom} showRoomLabels={level !== 'all'} resetKey={resetKey} />
      {sel && <div className="absolute inset-x-2 bottom-2 rounded-xl bg-white/95 p-3 text-sm shadow-lg backdrop-blur sm:inset-x-auto sm:right-3 sm:w-72">
        <div className="flex items-start justify-between gap-2"><div className="font-semibold text-navy">{sel.name}</div><button onClick={() => setRoom(null)} aria-label="Đóng"><Icon name="close" className="size-4" /></button></div>
        <dl className="num mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs text-navy/80">
          <dt>Tầng</dt><dd>{LEVEL_LABEL[sel.level]} · {lvTag(sel.level)}</dd>
          <dt>Kích thước</dt><dd>{num(sel.x[1] - sel.x[0], 2)} × {num(sel.y[1] - sel.y[0], 2)} m</dd>
          <dt>Diện tích</dt><dd>{sel.areaLabel_m2 ? `${num(sel.areaLabel_m2, 1)} m² (bản vẽ)` : `≈ ${num((sel.x[1] - sel.x[0]) * (sel.y[1] - sel.y[0]), 1)} m²`}</dd>
          {sel.detail && <><dt>Ghi chú</dt><dd>{sel.detail}</dd></>}
        </dl>
      </div>}
    </div>
    <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-navy/70">Phối màu:</span><SchemePicker /></div>
    <div className="flex flex-wrap gap-1.5">
      {listRooms.map(r => <button key={r.id} onClick={() => pickRoom(room === r.id ? null : r.id)} className={`chip border ${room === r.id ? 'border-brick bg-brick text-white' : 'border-navy/15 bg-white text-navy'}`}>{level === 'all' && <span className="opacity-80">{LEVEL_LABEL[r.level]}</span>}{r.name}</button>)}
    </div>
    <SchemeTable />
    <p className="text-[11px] text-navy/50">Mô hình minh họa ({STATS.boxes} khối) — vách, cửa, nội thất đo xấp xỉ từ PDF tỉ lệ 1/100; diện tích “≈” tính theo khung lưới. Mái che poly sân thượng trước (E.2) đã dựng vì đã vào giá hợp đồng.</p>
  </div>;
}
