import { rooms, zones3d } from '../data/project';
import type { LevelKey, Room } from '../data/types';
import { BOXES, LEVEL_KEYS, LEVEL_RANGE, LEVEL_BASE, type Box } from './spec';
import { LEVEL_Z } from '../lib/grid';

export interface Zone {
  keys: string[];
  parts: Box[];              // cấu kiện tô đặc
  rooms: Room[];             // sàn phòng tô + khối x-quang
  volumes: { lv: LevelKey; x: [number, number]; y: [number, number]; z: [number, number] }[]; // khối x-quang (tầng / cả nhà / trần)
  bbox: { min: [number, number, number]; max: [number, number, number] } | null; // toạ độ mặt bằng x, y, z
  focusLevel: LevelKey | 'all';
  showFoundation: boolean;
}

const NEXT: Record<LevelKey, number> = { T1: LEVEL_Z.T2, T2: LEVEL_Z.Tum, Tum: LEVEL_Z.Mai, Mai: LEVEL_Z.Top };

/** Vùng theo mã dòng dự toán (estimate.zones3d) */
export function zoneFor(code: string | null): Zone | null {
  if (!code) return null;
  return zoneFromKeys(zones3d[code]);
}

/** Vùng theo danh sách khóa: all · level:<T> · room:<id> · part:<tên> · part:<tên>@<tầng> (chỉ cấu kiện của tầng đó) */
export function zoneFromKeys(input: string[] | undefined | null, boxes: Box[] = BOXES): Zone | null {
  const keys = [...new Set(input ?? [])];
  if (!keys.length) return null;
  const z: Zone = { keys, parts: [], rooms: [], volumes: [], bbox: null, focusLevel: 'all', showFoundation: false };
  for (const k of keys) {
    if (k === 'all') {
      for (const lv of LEVEL_KEYS) z.volumes.push({ lv, x: [0, 5], y: LEVEL_RANGE[lv].y, z: LEVEL_RANGE[lv].z });
    } else if (k.startsWith('level:')) {
      const lv = k.slice(6) as LevelKey;
      z.volumes.push({ lv, x: [0, 5], y: LEVEL_RANGE[lv].y, z: LEVEL_RANGE[lv].z });
    } else if (k.startsWith('room:')) {
      const r = rooms.find(r => r.id === k.slice(5)); if (r) z.rooms.push(r);
    } else if (k === 'part:ceilings') {
      for (const r of rooms) if ((r.kind === 'room' || r.kind === 'wet') && r.level !== 'Mai')
        z.volumes.push({ lv: r.level, x: r.x, y: r.y, z: [NEXT[r.level] - 0.2, NEXT[r.level] - 0.12] });
    } else if (k.startsWith('part:')) {
      const [name, lv] = k.slice(5).split('@');
      if (name === 'foundation') z.showFoundation = true;
      for (const b of boxes) if (b.part?.includes(name) && (!lv || b.lv === lv) && !z.parts.includes(b)) z.parts.push(b);
    }
  }
  // khung bao để đưa máy quay tới
  const mn: [number, number, number] = [Infinity, Infinity, Infinity], mx: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  const ext = (x: [number, number], y: [number, number], zz: [number, number]) => {
    mn[0] = Math.min(mn[0], x[0]); mn[1] = Math.min(mn[1], y[0]); mn[2] = Math.min(mn[2], zz[0]);
    mx[0] = Math.max(mx[0], x[1]); mx[1] = Math.max(mx[1], y[1]); mx[2] = Math.max(mx[2], zz[1]);
  };
  z.parts.forEach(b => ext(b.x, b.y, b.z));
  z.volumes.forEach(v => ext(v.x, v.y, v.z));
  z.rooms.forEach(r => ext(r.x, r.y, [LEVEL_BASE[r.level], LEVEL_BASE[r.level] + 2.4]));
  z.bbox = isFinite(mn[0]) ? { min: mn, max: mx } : null;
  // chọn tầng: chỉ phòng → tầng cao nhất có phòng (ẩn tầng trên để thấy sàn)
  if (z.rooms.length && !z.parts.length && !z.volumes.length) {
    const order = LEVEL_KEYS;
    z.focusLevel = z.rooms.map(r => r.level).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0];
    if (z.focusLevel === 'Mai') z.focusLevel = 'all';
  }
  return z;
}
