/** Gạch lát sàn theo phòng khi xem mặt bằng (A8) — project.json → scene.plan.floorFinish (theo K5).
 *  Kết cấu vẽ bằng canvas (1 viên + ron), màu nhân theo phối màu đang chọn. */
import * as THREE from 'three';
import { scene } from '../data/project';
import type { Room } from '../data/types';

interface Finish { w: number; d: number; draw: (g: CanvasRenderingContext2D, W: number, H: number) => void; px: [number, number]; base: string }
const grout = (g: CanvasRenderingContext2D, W: number, H: number, c = '#b9b2a6', lw = 2) => { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, W - lw, H - lw); };
const speck = (g: CanvasRenderingContext2D, W: number, H: number, cols: string[], n: number, seed: number) => {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + r() * 0.35; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  g.globalAlpha = 1;
};
const FIN: Record<string, Finish> = {
  gach800: { w: 0.8, d: 0.8, px: [128, 128], base: '#ffffff', draw: (g, W, H) => { g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#e7e2d9', '#efebe4'], 220, 3); grout(g, W, H); } },
  gach300x600: { w: 0.3, d: 0.6, px: [64, 128], base: '#ffffff', draw: (g, W, H) => { g.fillStyle = '#f3f1ee'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#dcd8d1'], 90, 5); grout(g, W, H, '#a9a39a', 2); } },
  gach400: { w: 0.4, d: 0.4, px: [64, 64], base: '#ffffff', draw: (g, W, H) => { g.fillStyle = '#ebe6dd'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#d6d0c5', '#f5f1ea'], 200, 7); grout(g, W, H, '#a59e92', 2); } },
  gach500: { w: 0.5, d: 0.5, px: [64, 64], base: '#ffffff', draw: (g, W, H) => { g.fillStyle = '#e6e0d6'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#d0c9bd', '#f1ece4'], 220, 9); grout(g, W, H, '#a09888', 2); } },
  go: { w: 1.2, d: 0.15, px: [256, 32], base: '#ffffff', draw: (g, W, H) => { g.fillStyle = '#c99a6b'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#b5875a', '#d6ab7e'], 300, 11); grout(g, W, H, '#9a7148', 1); } },
};
const DEFAULT_TINT: Record<Room['kind'], string> = { room: '#efe9df', stair: '#efe9df', wet: '#e9e6e1', outdoor: '#d9d2c6' };

export function finishOf(r: Room): string {
  return scene.plan.floorFinish.byRoom[r.id] ?? scene.plan.floorFinish.byKind[r.kind] ?? 'gach800';
}

const texCache = new Map<string, THREE.CanvasTexture>();
function tex(key: string) {
  let t = texCache.get(key);
  if (!t) {
    const f = FIN[key] ?? FIN.gach800, c = document.createElement('canvas'); [c.width, c.height] = f.px;
    f.draw(c.getContext('2d')!, c.width, c.height);
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t);
  }
  return t;
}
const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function floorMaterial(r: Room, tint?: string) {
  const key = `${finishOf(r)}|${tint ?? DEFAULT_TINT[r.kind]}`;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: tex(finishOf(r)), color: tint ?? DEFAULT_TINT[r.kind], roughness: 0.55 }); matCache.set(key, m); }
  return m;
}
const geoCache = new Map<string, THREE.PlaneGeometry>();
/** Mặt phẳng sàn nằm ngang, UV theo kích thước viên gạch (x: ngang lô, y: dọc lô) */
export function floorGeometry(r: Room) {
  let g = geoCache.get(r.id);
  if (!g) {
    const w = r.x[1] - r.x[0], d = r.y[1] - r.y[0], f = FIN[finishOf(r)] ?? FIN.gach800;
    g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / f.w, (uv.getY(i) * d) / f.d);
    uv.needsUpdate = true; geoCache.set(r.id, g);
  }
  return g;
}
