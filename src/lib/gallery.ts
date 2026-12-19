import { gallery, locations, rooms } from '../data/project';
import type { GalleryItem, LevelKey, Room } from '../data/types';

/* ───────── A9: ảnh sa bàn (gallery), vị trí dòng dự toán (estimate.locations) */
const BASE = import.meta.env.BASE_URL;
export const imgUrl = (dir: string, id: string, w: number) => `${BASE}${dir}${id}-${w}.webp`;
export const srcSet = (dir: string, id: string, widths: number[]) => widths.map(w => `${imgUrl(dir, id, w)} ${w}w`).join(', ');
/** Ảnh nhỏ cho dải ảnh thu nhỏ */
export const thumbUrl = (id: string) => imgUrl(gallery.dir, id, 320);

export const galleryItem = (id: string) => gallery.items.find(i => i.id === id);
export const planItem = (lv: LevelKey) => gallery.items.find(i => i.level === lv);
export const PLAN_LEVELS = gallery.items.filter(i => i.level).map(i => i.level!) as LevelKey[];
export const LEVEL_NAME: Record<LevelKey, string> = { T1: 'Tầng 1', T2: 'Tầng 2', Tum: 'Tum', Mai: 'Mái' };
export const groupName = (g: string) => gallery.groups.find(x => x.id === g)?.name ?? g;

/** Phòng hiện nhãn trên ảnh mặt bằng của tầng (bỏ cầu thang — đã thấy trên ảnh) */
export const roomsOnPlan = (lv: LevelKey): Room[] => rooms.filter(r => r.level === lv && r.kind !== 'stair');
/** Vị trí tâm phòng trên ảnh mặt bằng (% bề rộng/cao ảnh): mặt tiền bên trái (y → ngang), trục A ở trên (x → dọc) */
export function pinOf(r: Room) {
  const b = gallery.planBox;
  const cy = (r.y[0] + r.y[1]) / 2, cx = (r.x[0] + r.x[1]) / 2;
  return { left: (b.left + (cy / b.lotLength_m) * b.width) * 100, top: (b.top + (cx / b.lotWidth_m) * b.height) * 100 };
}

/* ───────── Vị trí dòng dự toán */
const LV_TXT: Record<string, string> = { T1: 'tầng 1', T2: 'tầng 2', Tum: 'tầng tum', Mai: 'mái' };
export interface Where { text: string; levels: LevelKey[]; rooms: string[] }
export function whereOf(code: string): Where | null {
  const keys = locations.map[code]; if (!keys) return null;
  return whereOfKeys(keys);
}
/** Khóa vị trí (all · level:<T> · room:<id> · part:<tên>[@<tầng>]) → chữ + tầng có ảnh mặt bằng + phòng tô */
export function whereOfKeys(keys: string[]): Where | null {
  if (!keys.length) return null;
  const lv = new Set<LevelKey>(), rm: string[] = [], txt: string[] = [];
  for (const k0 of keys) {
    const [k, at] = k0.split('@') as [string, LevelKey | undefined];
    if (k === 'all') { txt.push('cả nhà'); PLAN_LEVELS.forEach(l => lv.add(l)); }
    else if (k.startsWith('level:')) { const l = k.slice(6) as LevelKey; txt.push(LV_TXT[l]); lv.add(l); }
    else if (k.startsWith('room:')) { const r = rooms.find(x => x.id === k.slice(5)); if (r) { txt.push(r.name); rm.push(r.id); lv.add(r.level); } }
    else if (k.startsWith('part:')) {
      const p = k.slice(5); txt.push((locations.partLabels[p] ?? p) + (at ? ` ${LV_TXT[at]}` : ''));
      (at ? [at] : locations.partLevels[p] ?? []).forEach(l => lv.add(l));
    }
  }
  return { text: [...new Set(txt)].join(', '), levels: PLAN_LEVELS.filter(l => lv.has(l)), rooms: rm };
}
export type { GalleryItem };
