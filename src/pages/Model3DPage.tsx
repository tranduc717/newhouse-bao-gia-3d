import { useEffect, useMemo, useRef, useState } from 'react';
import HouseCanvas from '../three/House3D';
import type { CaptureFn } from '../three/HouseCanvas';
import { LEVEL_KEYS, LEVEL_LABEL, LEVEL_BASE, STATS } from '../three/spec';
import { rooms, scene } from '../data/project';
import type { LevelKey } from '../data/types';
import { gridIssues } from '../lib/grid';
import { num } from '../lib/format';
import Icon from '../components/Icon';
import SchemePicker, { SchemeTable } from '../components/SchemePicker';

const lvTag = (lv: LevelKey) => { const z = LEVEL_BASE[lv]; return z === 0 ? '±0,000' : `+${z.toFixed(3).replace('.', ',')}`; };
const NIGHT_KEY = 'newhouse.saBan.dem';
const readNight = () => { try { const v = localStorage.getItem(NIGHT_KEY); return v === null ? scene.defaultMode === 'night' : v === '1'; } catch { return scene.defaultMode === 'night'; } };

export default function Model3DPage() {
  const [level, setLevel] = useState<LevelKey | 'all'>('all');
  const [explode, setExplode] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [room, setRoom] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [night, setNight] = useState(readNight);
  const [plan, setPlan] = useState<LevelKey | null>(null);
  const [shot, setShot] = useState<'' | 'busy' | 'ok' | 'err'>('');
  const capture = useRef<CaptureFn | null>(null);
  const issues = useMemo(gridIssues, []);
  const sel = rooms.find(r => r.id === room) ?? null;
  const listRooms = rooms.filter(r => (plan ? r.level === plan : level === 'all' || r.level === level));
  const pickRoom = (id: string | null) => { setRoom(id); const r = rooms.find(x => x.id === id); if (!r) return; if (plan) { if (r.level !== plan && scene.plan.levels.includes(r.level)) setPlan(r.level); } else if (level !== 'all' && r.level !== level) setLevel(r.level); };
  useEffect(() => { try { localStorage.setItem(NIGHT_KEY, night ? '1' : '0'); } catch { /* trình duyệt chặn lưu: bỏ qua */ } }, [night]);
  const togglePlan = () => { setRoom(null); if (plan) { setPlan(null); return; } setExplode(false); setPlan(level !== 'all' && scene.plan.levels.includes(level) ? level : 'T1'); setLevel('all'); };
  const snap = async (w: number, h: number) => {
    if (!capture.current) return; setShot('busy');
    try {
      const blob = await capture.current(w, h); if (!blob) throw new Error('blob');
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `newhouse-sa-ban-${plan ? `mat-bang-${plan.toLowerCase()}` : night ? 'dem' : 'ngay'}-${w}x${h}.png`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); setShot('ok');
    } catch { setShot('err'); }
    setTimeout(() => setShot(''), 2500);
  };

  return <div className="flex flex-col gap-3 p-3 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-xl font-bold text-navy">Mô hình 3D</h1><p className="text-xs text-navy/75">Sa bàn theo bản vẽ kiến trúc · chạm vào phòng để xem chi tiết</p></div>
      <a href="#du-toan" className="text-sm font-medium text-brick">Xem dự toán trên 3D →</a>
    </div>
    {issues.length > 0 && <div className="rounded-lg bg-red-50 p-2 text-sm text-red-700">⚠ Lưới trục lệch: {issues.join('; ')}</div>}
    <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {plan ? <>
        <span className="self-center whitespace-nowrap text-xs font-medium text-navy/75">Mặt bằng:</span>
        {scene.plan.levels.map(lv => <button key={lv} className={`btn shrink-0 ${plan === lv ? 'btn-on' : ''}`} onClick={() => { setPlan(lv); setRoom(null); }}>{LEVEL_LABEL[lv]} <span className="num text-[10px] opacity-80">{lvTag(lv)}</span></button>)}
      </> : <>
        <button className={`btn shrink-0 ${level === 'all' ? 'btn-on' : ''}`} onClick={() => { setLevel('all'); setRoom(null); }}>Toàn nhà</button>
        {LEVEL_KEYS.map(lv => <button key={lv} className={`btn shrink-0 ${level === lv ? 'btn-on' : ''}`} onClick={() => { setLevel(lv); setRoom(null); }}>{LEVEL_LABEL[lv]} <span className="num text-[10px] opacity-80">{lvTag(lv)}</span></button>)}
        <span className="mx-1 w-px shrink-0 bg-navy/10" />
        <button className={`btn shrink-0 ${explode ? 'btn-on' : ''}`} onClick={() => setExplode(v => !v)}><Icon name="layers" className="size-4" />Tách tầng</button>
        <button className={`btn shrink-0 ${showGrid ? 'btn-on' : ''}`} onClick={() => setShowGrid(v => !v)}><Icon name="grid" className="size-4" />Trục</button>
      </>}
      <button className="btn shrink-0" onClick={() => { setLevel('all'); setExplode(false); setRoom(null); setPlan(null); setResetKey(k => k + 1); }}><Icon name="reset" className="size-4" />Về đầu</button>
    </div>
    <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <button className={`btn shrink-0 ${plan ? 'btn-on' : ''}`} onClick={togglePlan} aria-pressed={!!plan}><Icon name="plan" className="size-4" />{plan ? 'Về sa bàn' : 'Xem mặt bằng'}</button>
      <button className={`btn shrink-0 ${night ? 'btn-on' : ''}`} onClick={() => setNight(v => !v)} aria-pressed={night}><Icon name={night ? 'moon' : 'sun'} className="size-4" />{night ? 'Đêm' : 'Ngày'}</button>
      <span className="mx-1 w-px shrink-0 bg-navy/10" />
      <button className="btn shrink-0" disabled={shot === 'busy'} onClick={() => snap(...scene.snapshot.sizes[0])}><Icon name="camera" className="size-4" />Chụp dọc <span className="num text-[10px] opacity-80">{scene.snapshot.sizes[0].join('×')}</span></button>
      <button className="btn shrink-0" disabled={shot === 'busy'} onClick={() => snap(...scene.snapshot.sizes[1])}><Icon name="camera" className="size-4" />Chụp ngang <span className="num text-[10px] opacity-80">{scene.snapshot.sizes[1].join('×')}</span></button>
      {shot && <span className="self-center whitespace-nowrap text-xs text-navy/75" role="status">{shot === 'busy' ? 'Đang chụp…' : shot === 'ok' ? '✓ Đã lưu ảnh PNG' : 'Chưa chụp được, thử lại'}</span>}
    </div>
    <div className={`relative overflow-hidden rounded-2xl border border-navy/10 transition-colors duration-500 ${night ? 'bg-[#0e1c31]' : 'bg-[#efe9df]'}`}>
      <HouseCanvas className="h-[62dvh] min-h-[360px] w-full lg:h-[72dvh]" level={level} explode={explode} showGrid={showGrid} selectedRoom={room} onPickRoom={pickRoom} showRoomLabels={level !== 'all'} resetKey={resetKey}
        diorama night={night} plan={plan} captureRef={capture} />
      {plan && <div className="pointer-events-none absolute left-2 top-2 rounded-lg bg-white/90 px-2 py-1 text-[11px] text-navy shadow">Mặt bằng {LEVEL_LABEL[plan]} · tường cắt ở +{num(scene.plan.cutHeight_m, 1)} m · nội thất minh họa</div>}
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
    <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-navy/75">Phối màu:</span><SchemePicker /></div>
    <div className="flex flex-wrap gap-1.5">
      {listRooms.map(r => <button key={r.id} onClick={() => pickRoom(room === r.id ? null : r.id)} className={`chip border ${room === r.id ? 'border-brick bg-brick text-white' : 'border-navy/15 bg-white text-navy'}`}>{level === 'all' && !plan && <span className="opacity-80">{LEVEL_LABEL[r.level]}</span>}{r.name}</button>)}
    </div>
    <SchemeTable />
    <p className="text-[11px] text-navy/75">Sa bàn minh họa ({STATS.boxes} khối) — vách, cửa, nội thất đo xấp xỉ từ PDF tỉ lệ 1/100; diện tích “≈” tính theo khung lưới. Bối cảnh (vỉa hè {scene.context.sidewalk_m} m, lòng đường {scene.context.road_m} m {scene.context.street}, nhà hàng xóm khối trắng, cây, đèn, xe) chỉ để thấy tỷ lệ nhà phố. Mái che poly sân thượng trước (E.2) đã dựng vì đã vào giá hợp đồng. Nút Chụp lưu ảnh PNG có logo để làm ảnh minh họa.</p>
  </div>;
}
