import { useSyncExternalStore } from 'react';
import { project } from '../data/project';

/* ───────── Phương án phối màu (colorSchemes trong project.json) — người xem chọn (ô màu ở trang Sa bàn, Phương án A/B) */
export interface SchemeItem { group: string; part: string; color: string; hex: string; where: string; mat: string[]; rooms: string[] }
export interface Scheme { id: string; name: string; mood: string; image: { img: string; w: number; h: number }; items: SchemeItem[] }
export const colorSchemes = project.colorSchemes as unknown as { note: string; imageDir: string; default: string; chosen?: string; chosenAt?: string; chosenNote?: string; common: SchemeItem[]; items: Scheme[] };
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
