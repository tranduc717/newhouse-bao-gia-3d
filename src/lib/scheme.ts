import { useSyncExternalStore } from 'react';
import { project } from '../data/project';
import type { Mat } from '../three/spec';

/* ───────── Phương án phối màu (colorSchemes trong project.json) — người xem chọn, dùng chung mọi trang 3D */
export interface SchemeItem { group: string; part: string; color: string; hex: string; where: string; mat: string[]; rooms: string[] }
export interface Scheme { id: string; name: string; mood: string; items: SchemeItem[] }
export const colorSchemes = project.colorSchemes as unknown as { note: string; default: string; chosen?: string; chosenAt?: string; chosenNote?: string; common: SchemeItem[]; items: Scheme[] };
export const schemes = colorSchemes.items;

const KEY = 'newhouse.scheme';
const listeners = new Set<() => void>();
let current: string = (() => { try { const v = localStorage.getItem(KEY); if (v && schemes.some(s => s.id === v)) return v; } catch { /* không có storage */ } return colorSchemes.default; })();
export function setScheme(id: string) {
  if (!schemes.some(s => s.id === id)) return;
  current = id;
  try { if (id === colorSchemes.default) localStorage.removeItem(KEY); else localStorage.setItem(KEY, id); } catch { /* bỏ qua */ }
  listeners.forEach(l => l());
}
export const useSchemeId = () => useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => current, () => colorSchemes.default);
export const schemeById = (id: string) => schemes.find(s => s.id === id) ?? schemes[0];

export interface SchemeLook { mats: Partial<Record<Mat, string>>; rooms: Record<string, string> }
const cache = new Map<string, SchemeLook>();
/** Màu vật liệu + màu sàn phòng cho 3D (phần chung kết cấu/thô + phương án) */
export function schemeLook(id: string): SchemeLook {
  let v = cache.get(id);
  if (!v) {
    v = { mats: {}, rooms: {} };
    for (const it of [...colorSchemes.common, ...schemeById(id).items]) {
      for (const m of it.mat) v.mats[m as Mat] = it.hex;
      for (const r of it.rooms) v.rooms[r] = it.hex;
    }
    cache.set(id, v);
  }
  return v;
}
