/**
 * Nội thất low-poly (A8) — đọc project.json → scene.plan.furniture (đặt theo KIẾN TRÚC.pdf, mặt bằng bố trí công năng T1, T2, Tum).
 * Mỗi món là vài khối hộp; gom theo vật liệu nên cả nhà chỉ thêm vài lệnh vẽ (InstancedMesh theo vật liệu).
 */
import type { LevelKey } from '../data/types';
import type { Box, Mat } from './spec';

export type Side = '-x' | '+x' | '-y' | '+y';
export interface FurnitureItem { t: string; room: string; x: [number, number]; y: [number, number]; back?: Side; h?: number; seats?: number }

type R = [number, number];
const P = ['furniture'];

/** Khối trong khung (x, y) với độ cao tương đối z0 + [a, b] */
function make(lv: LevelKey, z0: number) {
  const out: Box[] = [];
  const box = (mat: Mat, x: R, y: R, z: R) => out.push({ lv, mat, x, y, z: [z0 + z[0], z0 + z[1]], part: P });
  return { out, box };
}

/** Cắt một dải sát phía `side` của khung, dày d (âm = phần còn lại) */
function strip(x: R, y: R, side: Side, d: number): { x: R; y: R } {
  switch (side) {
    case '-x': return { x: [x[0], x[0] + d], y };
    case '+x': return { x: [x[1] - d, x[1]], y };
    case '-y': return { x, y: [y[0], y[0] + d] };
    case '+y': return { x, y: [y[1] - d, y[1]] };
  }
}
const opp = (s: Side): Side => (s[0] === '-' ? '+' : '-') + s[1] as Side;
const inset = (r: R, d: number): R => [r[0] + d, r[1] - d];
const alongX = (s: Side) => s[1] === 'y'; // lưng nằm theo trục y → chiều dài món chạy theo x

export function furnitureBoxes(lv: LevelKey, z0: number, it: FurnitureItem): Box[] {
  const { out, box } = make(lv, z0);
  const { x, y } = it, back = it.back ?? '-x';
  switch (it.t) {
    case 'giuong': {
      box('wood', x, y, [0, 0.28]);
      box('linen', inset(x, 0.04), inset(y, 0.04), [0.28, 0.5]);
      const hb = strip(x, y, back, 0.08); box('wood', hb.x, hb.y, [0, 1.0]);
      // 2 gối sát đầu giường
      const pz = strip(x, y, back, 0.55), pl = strip(pz.x, pz.y, opp(back), 0.4);
      const [a0, a1] = alongX(back) ? x : y, mid = (a0 + a1) / 2;
      for (const r of [[a0 + 0.12, mid - 0.06], [mid + 0.06, a1 - 0.12]] as R[])
        box('linen', alongX(back) ? r : pl.x, alongX(back) ? pl.y : r, [0.5, 0.64]);
      // chăn phủ 55% phía chân giường
      const bl = strip(inset(x, 0.02) as R, inset(y, 0.02) as R, opp(back), ((alongX(back) ? y[1] - y[0] : x[1] - x[0]) - 0.04) * 0.55);
      box('fabric', bl.x, bl.y, [0.5, 0.54]);
      break;
    }
    case 'tab': box('wood', x, y, [0, 0.5]); break;
    case 'tu': box('furniture', x, y, [0, it.h ?? 2.2]); break;
    case 'sofa': case 'ghe-don': {
      box('fabric', x, y, [0.12, 0.42]);
      box('wood', inset(x, 0.05), inset(y, 0.05), [0, 0.12]);
      const bk = strip(x, y, back, 0.2); box('fabric', bk.x, bk.y, [0.42, 0.82]);
      const ends: Side[] = alongX(back) ? ['-x', '+x'] : ['-y', '+y'];
      for (const e of ends) { const a = strip(x, y, e, 0.16); box('fabric', a.x, a.y, [0.42, 0.62]); }
      // gối tựa (màu sáng)
      if (it.t === 'sofa') { const c = strip(x, y, back, 0.34), cc = strip(c.x, c.y, opp(back), 0.14); box('linen', alongX(back) ? inset(cc.x, 0.25) : cc.x, alongX(back) ? cc.y : inset(cc.y, 0.25), [0.42, 0.7]); }
      break;
    }
    case 'ghe-thu-gian': {
      box('wood', x, y, [0, 0.25]); box('fabric', inset(x, 0.04), inset(y, 0.04), [0.25, 0.32]);
      const bk = strip(x, y, back, 0.55); box('fabric', inset(bk.x, 0.04), bk.y, [0.32, 0.55]);
      break;
    }
    case 'tham': box('rug', x, y, [0.035, 0.05]); break;
    case 'ban-tra': box('wood', x, y, [0.3, 0.4]); box('wood', inset(x, 0.08), inset(y, 0.08), [0, 0.3]); break;
    case 'ke-tv': {
      box('wood', x, y, [0, 0.45]);
      const tv = strip(x, y, back, 0.05); const [a0, a1] = alongX(back) ? x : y, m = (a0 + a1) / 2, w = Math.min(0.75, (a1 - a0) / 2 - 0.05);
      box('granite', alongX(back) ? [m - w, m + w] : tv.x, alongX(back) ? tv.y : [m - w, m + w], [0.75, 1.5]);
      break;
    }
    case 'ban-an': case 'ban-lam-viec': case 'ban-tron': case 'ban-le': {
      const seats = it.seats ?? (it.t === 'ban-tron' ? 4 : it.t === 'ban-lam-viec' ? 1 : 0);
      const longX = x[1] - x[0] >= y[1] - y[0];
      // bàn ăn: chừa 0,45 m mỗi bên dài cho ghế; bàn tròn: ghế 4 phía
      let tx = x, ty = y;
      if (it.t === 'ban-an') { if (longX) ty = inset(y, 0.45); else tx = inset(x, 0.45); }
      if (it.t === 'ban-tron') { tx = inset(x, 0.32); ty = inset(y, 0.32); }
      if (it.t === 'ban-lam-viec') { const d = strip(x, y, back, 0.6); tx = d.x; ty = d.y; }
      const top = it.t === 'ban-le' ? 0.75 : 0.74;
      box('wood', tx, ty, [top - 0.04, top]);
      box('wood', inset(tx, 0.12), inset(ty, 0.12), [0, top - 0.04]);
      const chair = (cx: R, cy: R, bs: Side) => { box('wood', cx, cy, [0.4, 0.46]); box('wood', inset(cx, 0.06), inset(cy, 0.06), [0, 0.4]); const b = strip(cx, cy, bs, 0.05); box('wood', b.x, b.y, [0.46, 0.9]); };
      if (it.t === 'ban-an') {
        const n = Math.max(1, Math.floor(seats / 2));
        const [a0, a1] = longX ? tx : ty;
        for (let i = 0; i < n; i++) {
          const c = a0 + ((i + 0.5) * (a1 - a0)) / n, r: R = [c - 0.21, c + 0.21];
          if (longX) { chair(r, [y[0], y[0] + 0.42], '-y'); chair(r, [y[1] - 0.42, y[1]], '+y'); }
          else { chair([x[0], x[0] + 0.42], r, '-x'); chair([x[1] - 0.42, x[1]], r, '+x'); }
        }
      } else if (it.t === 'ban-tron') {
        const cx = (x[0] + x[1]) / 2, cy = (y[0] + y[1]) / 2;
        chair([cx - 0.18, cx + 0.18], [y[0], y[0] + 0.36], '-y'); chair([cx - 0.18, cx + 0.18], [y[1] - 0.36, y[1]], '+y');
        if (seats >= 4) { chair([x[0], x[0] + 0.36], [cy - 0.18, cy + 0.18], '-x'); chair([x[1] - 0.36, x[1]], [cy - 0.18, cy + 0.18], '+x'); }
      } else if (it.t === 'ban-lam-viec') {
        const rest = strip(x, y, opp(back), Math.max(0.4, (alongX(back) ? y[1] - y[0] : x[1] - x[0]) - 0.6));
        const [a0, a1] = alongX(back) ? x : y, m = (a0 + a1) / 2;
        chair(alongX(back) ? [m - 0.2, m + 0.2] : rest.x, alongX(back) ? rest.y : [m - 0.2, m + 0.2], opp(back));
      }
      break;
    }
    case 'bep': {
      box('furniture', x, y, [0, 0.85]);
      box('granite', x, y, [0.85, 0.89]);
      break;
    }
    case 'bep-tu': box('granite', x, y, [0.89, 0.91]); break;
    case 'chau-rua': box('inox', x, y, [0.86, 0.9]); break;
    case 'tu-lanh': box('inox', x, y, [0, 1.8]); break;
    case 'bon-cau': {
      const tk = strip(x, y, back, 0.18); box('ceramic', tk.x, tk.y, [0.35, 0.75]);
      const bw = strip(x, y, opp(back), (alongX(back) ? y[1] - y[0] : x[1] - x[0]) - 0.16);
      box('ceramic', alongX(back) ? inset(x, 0.12) : bw.x, alongX(back) ? bw.y : inset(y, 0.12), [0, 0.4]);
      break;
    }
    case 'lavabo': {
      box('furniture', x, y, [0, 0.78]);
      box('ceramic', inset(x, 0.05), inset(y, 0.05), [0.78, 0.86]);
      break;
    }
    case 'vach-tam': box('glass', x, y, [0, 2.0]); break;
    case 'ban-tho': {
      box('wood', x, y, [0, 0.95]);
      const up = strip(x, y, back, 0.35); box('wood', inset(up.x, alongX(back) ? 0.15 : 0), inset(up.y, alongX(back) ? 0 : 0.15), [0.95, 1.3]);
      box('brick', inset(up.x, alongX(back) ? 0.25 : 0.05), inset(up.y, alongX(back) ? 0.05 : 0.25), [1.3, 1.36]);
      break;
    }
    case 'cay-chau': {
      const cx = inset(x, 0.08), cy = inset(y, 0.08);
      box('ceramic', cx, cy, [0, 0.38]);
      box('leaf', x, y, [0.38, 0.8]);
      box('leaf', inset(x, 0.06), inset(y, 0.06), [0.8, 1.05]);
      break;
    }
    case 'gian-phoi': {
      for (const xs of [x[0], x[1] - 0.04]) for (const ys of [y[0], y[1] - 0.04]) box('steel', [xs, xs + 0.04], [ys, ys + 0.04], [0, 1.7]);
      for (let k = 0; k < 5; k++) { const yy = y[0] + (k * (y[1] - y[0] - 0.02)) / 4; box('steel', x, [yy, yy + 0.02], [1.68, 1.7]); }
      // quần áo phơi
      for (let k = 0; k < 4; k++) { const yy = y[0] + 0.25 + k * 0.45; box(k % 2 ? 'linen' : 'fabric', [x[0] + 0.4 + k * 0.5, x[0] + 1.0 + k * 0.5], [yy, yy + 0.02], [1.0, 1.66]); }
      break;
    }
    default: box('furniture', x, y, [0, 0.6]);
  }
  return out;
}

export const FURNITURE_TYPES = ['giuong', 'tab', 'tu', 'sofa', 'ghe-don', 'ghe-thu-gian', 'tham', 'ban-tra', 'ke-tv', 'ban-an', 'ban-lam-viec', 'ban-tron', 'ban-le', 'bep', 'bep-tu', 'chau-rua', 'tu-lanh', 'bon-cau', 'lavabo', 'vach-tam', 'ban-tho', 'cay-chau', 'gian-phoi'];
