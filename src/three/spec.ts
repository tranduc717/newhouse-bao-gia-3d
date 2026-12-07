/**
 * Hình học nhà (minh họa) — đo từ mặt bằng KT T1/T2/Tum/Mái + mặt cắt A-A, tỉ lệ 1/100.
 * Hệ toạ độ mặt bằng: x = 0 (trục A) → 5 (trục B); y = 0 (chỉ giới mặt tiền) → 20 (ranh sau); z = cao độ (m).
 * Mọi vị trí theo trục dùng AXIS['3']…, cao độ dùng LEVEL_Z. `part` = nhóm cấu kiện để tô từ trang Dự toán (estimate.zones3d).
 */
import { AXIS, LEVEL_Z } from '../lib/grid';
import type { LevelKey } from '../data/types';

export type Mat = 'concrete' | 'beam' | 'wall' | 'wallExt' | 'accent' | 'glass' | 'frame' | 'granite' | 'wood' | 'floor' | 'tile' | 'ton' | 'poly' | 'steel' | 'conwood' | 'furniture' | 'fabric' | 'alu' | 'footing' | 'inox' | 'facade';
export interface Box { lv: LevelKey; mat: Mat; x: [number, number]; y: [number, number]; z: [number, number]; part?: string[]; slope?: number; cyl?: boolean }

const B: Box[] = [];
const add = (lv: LevelKey, mat: Mat, x: [number, number], y: [number, number], z: [number, number], part?: string[], extra?: Partial<Box>) =>
  B.push({ lv, mat, x, y, z, part, ...extra });

const W = 5; // bề rộng lô
const A = AXIS; // 1: 1.2 · 1': 2.6 · 2: 5 · 3: 9.5 · 4: 14 · 5: 19.2
const Z = LEVEL_Z; // T1 0 · T2 3.9 · Tum 7.5 · Mai 11.1 · Top 11.9
const BEAM_H = 0.35, SLAB_T = 0.1;

// ───────── Móng (B.I.1) — đáy lót −1,95; đà kiềng mặt +0,05 (mục 2 kế hoạch)
{
  const lines = [A['1'], A['2'], A['3'], A['4'], A['5']];
  for (const x0 of [0, W - 0.9]) add('T1', 'footing', [x0, x0 + 0.9], [A['1'] - 0.45, A['5'] + 0.45], [-1.95, -1.6], ['foundation']);
  for (const y of lines) add('T1', 'footing', [0, W], [y - 0.45, y + 0.45], [-1.95, -1.6], ['foundation']);
  for (const xc of [0.1, W - 0.1]) add('T1', 'footing', [xc - 0.15, xc + 0.15], [A['1'] - 0.15, A['5'] + 0.15], [-1.6, -0.25], ['foundation']);
  for (const xc of [0.1, W - 0.1]) add('T1', 'beam', [xc - 0.1, xc + 0.1], [A['1'] - 0.1, A['5'] + 0.1], [-0.25, 0.05], ['foundation']);
  for (const y of lines) add('T1', 'beam', [0, W], [y - 0.1, y + 0.1], [-0.25, 0.05], ['foundation']);
}

// ───────── Sàn
const Y_T1_FRONT = A['2'], Y_T1_BACK = 17.95;
add('T1', 'floor', [0, W], [Y_T1_FRONT, Y_T1_BACK], [-0.12, 0], ['floorT1']);
add('T1', 'tile', [0, W], [0, Y_T1_FRONT], [-0.2, -0.05], ['floorT1']);
add('T1', 'tile', [0, W], [Y_T1_BACK, 20], [-0.2, -0.05], ['floorT1']);

const STAIR_X: [number, number] = [3.9, 4.8];
const VOID_X: [number, number] = [3.1, 3.9], VOID_Y: [number, number] = [10.5, 13.0];
/** Sàn có lỗ cầu thang + ô thông tầng trong dải trục 3–4 */
function slabWithHoles(lv: LevelKey, zTop: number, y0: number, y1: number) {
  const z: [number, number] = [zTop - SLAB_T, zTop];
  add(lv, 'concrete', [0, W], [y0, A['3']], z, ['slab']);
  add(lv, 'concrete', [0, VOID_X[0]], [A['3'], A['4']], z, ['slab']);
  add(lv, 'concrete', [VOID_X[0], VOID_X[1]], [A['3'], VOID_Y[0]], z, ['slab']);
  add(lv, 'concrete', [VOID_X[0], VOID_X[1]], [VOID_Y[1], A['4']], z, ['slab']);
  add(lv, 'concrete', [STAIR_X[1], W], [A['3'], A['4']], z, ['slab']);
  add(lv, 'concrete', [0, W], [A['4'], y1], z, ['slab']);
}
slabWithHoles('T2', Z.T2, 0.3, A['5']);
slabWithHoles('Tum', Z.Tum, A["1'"], A['5']);
// Sàn mái trục 3–4, lỗ giếng trời 1,2 × 2,4 (E.5)
const SKY_X: [number, number] = [3.1, 4.3], SKY_Y: [number, number] = [10.5, 12.9];
{
  const z: [number, number] = [Z.Mai - SLAB_T, Z.Mai];
  add('Mai', 'concrete', [0, W], [A['3'], SKY_Y[0]], z, ['slab']);
  add('Mai', 'concrete', [0, W], [SKY_Y[1], A['4']], z, ['slab']);
  add('Mai', 'concrete', [0, SKY_X[0]], [SKY_Y[0], SKY_Y[1]], z, ['slab']);
  add('Mai', 'concrete', [SKY_X[1], W], [SKY_Y[0], SKY_Y[1]], z, ['slab']);
}

// ───────── Cột 200×300, dầm 200×350
const col = (lv: LevelKey, y: number, z0: number, z1: number, part?: string[]) => {
  for (const xc of [0.1, W - 0.1]) add(lv, 'concrete', [xc - 0.1, xc + 0.1], [y - 0.15, y + 0.15], [z0, z1], part ?? ['columns']);
};
for (const k of ['1', '2', '3', '4', '5']) col('T1', A[k], 0, Z.T2 - SLAB_T);
for (const k of ["1'", '2', '3', '4', '5']) col('T2', A[k], Z.T2, Z.Tum - SLAB_T);
for (const k of ['3', '4']) col('Tum', A[k], Z.Tum, Z.Mai - SLAB_T);
for (const k of ["1'", '2']) col('Tum', A[k], Z.Tum, Z.Tum + 1.0);
col('Tum', A['5'], Z.Tum, 10.0, ['columns', 'roofBack']);

function beams(lv: LevelKey, zTop: number, y0: number, y1: number, axes: string[]) {
  const z: [number, number] = [zTop - BEAM_H, zTop - SLAB_T];
  for (const xc of [0.1, W - 0.1]) add(lv, 'beam', [xc - 0.1, xc + 0.1], [y0, y1], z, ['beams']);
  for (const k of axes) add(lv, 'beam', [0, W], [A[k] - 0.1, A[k] + 0.1], z, ['beams']);
}
beams('T2', Z.T2, 0.3, A['5'], ['1', '2', '3', '4', '5']);
beams('Tum', Z.Tum, A["1'"], A['5'], ["1'", '2', '3', '4', '5']);
beams('Mai', Z.Mai, A['3'], A['4'], ['3', '4']);

// ───────── Tường có lỗ cửa
interface Opening { a: number; b: number; sill: number; top: number; kind: 'door' | 'window' | 'glassdoor' }
const addGlass = (lv: LevelKey, x: [number, number], y: [number, number], z: [number, number]) => {
  add(lv, 'glass', x, y, z, ['windows']);
  // khung nhôm: 2 đố đứng + đố trên/dưới
  const alongX = x[1] - x[0] > y[1] - y[0];
  const f = 0.05;
  if (alongX) {
    add(lv, 'frame', [x[0], x[0] + f], y, z, ['windows']); add(lv, 'frame', [x[1] - f, x[1]], y, z, ['windows']);
    add(lv, 'frame', x, y, [z[1] - f, z[1]], ['windows']); add(lv, 'frame', x, y, [z[0], z[0] + f], ['windows']);
    const n = Math.max(1, Math.round((x[1] - x[0]) / 1.1));
    for (let i = 1; i < n; i++) { const xm = x[0] + (i * (x[1] - x[0])) / n; add(lv, 'frame', [xm - 0.025, xm + 0.025], y, z, ['windows']); }
  } else {
    add(lv, 'frame', x, [y[0], y[0] + f], z, ['windows']); add(lv, 'frame', x, [y[1] - f, y[1]], z, ['windows']);
    add(lv, 'frame', x, y, [z[1] - f, z[1]], ['windows']); add(lv, 'frame', x, y, [z[0], z[0] + f], ['windows']);
  }
};
const addDoor = (lv: LevelKey, x: [number, number], y: [number, number], z: [number, number]) => add(lv, 'wood', x, y, z, ['doors']);

/** Tường chạy theo phương x (ngang lô) tại y; t = dày */
function wallX(lv: LevelKey, y: number, x0: number, x1: number, z0: number, h: number, t: number, ops: Opening[] = [], mat: Mat = 'wall', part: string[] = ['walls']) {
  const yy: [number, number] = [y - t / 2, y + t / 2];
  let cur = x0;
  for (const o of [...ops].sort((p, q) => p.a - q.a)) {
    if (o.a > cur) add(lv, mat, [cur, o.a], yy, [z0, z0 + h], part);
    if (o.sill > 0) add(lv, mat, [o.a, o.b], yy, [z0, z0 + o.sill], part);
    if (o.top < h) add(lv, mat, [o.a, o.b], yy, [z0 + o.top, z0 + h], part);
    const gy: [number, number] = [y - 0.02, y + 0.02];
    if (o.kind === 'door') addDoor(lv, [o.a + 0.04, o.b - 0.04], gy, [z0, z0 + o.top - 0.02]);
    else addGlass(lv, [o.a, o.b], gy, [z0 + o.sill, z0 + o.top]);
    cur = o.b;
  }
  if (cur < x1) add(lv, mat, [cur, x1], yy, [z0, z0 + h], part);
}
/** Tường chạy theo phương y (dọc lô) tại x */
function wallY(lv: LevelKey, x: number, y0: number, y1: number, z0: number, h: number, t: number, ops: Opening[] = [], mat: Mat = 'wall', part: string[] = ['walls']) {
  const xx: [number, number] = [x - t / 2, x + t / 2];
  let cur = y0;
  for (const o of [...ops].sort((p, q) => p.a - q.a)) {
    if (o.a > cur) add(lv, mat, xx, [cur, o.a], [z0, z0 + h], part);
    if (o.sill > 0) add(lv, mat, xx, [o.a, o.b], [z0, z0 + o.sill], part);
    if (o.top < h) add(lv, mat, xx, [o.a, o.b], [z0 + o.top, z0 + h], part);
    const gx: [number, number] = [x - 0.02, x + 0.02];
    if (o.kind === 'door') addDoor(lv, gx, [o.a + 0.04, o.b - 0.04], [z0, z0 + o.top - 0.02]);
    else addGlass(lv, gx, [o.a, o.b], [z0 + o.sill, z0 + o.top]);
    cur = o.b;
  }
  if (cur < y1) add(lv, mat, xx, [cur, y1], [z0, z0 + h], part);
}

// T1 (cao tới đáy sàn T2)
{
  const z0 = Z.T1, h = Z.T2 - SLAB_T;
  wallY('T1', 0.1, Y_T1_FRONT, Y_T1_BACK, z0, h, 0.2, [], 'wallExt');
  wallY('T1', W - 0.1, Y_T1_FRONT, Y_T1_BACK, z0, h, 0.2, [], 'wallExt');
  wallX('T1', Y_T1_FRONT, 0, W, z0, h, 0.2, [{ a: 0.5, b: 4.5, sill: 0, top: 2.9, kind: 'glassdoor' }], 'wallExt'); // cửa kính 4 cánh trục 2
  wallX('T1', Y_T1_BACK, 0, W, z0, h, 0.2, [{ a: 1.0, b: 2.4, sill: 1.0, top: 2.2, kind: 'window' }, { a: 3.8, b: 4.6, sill: 0, top: 2.4, kind: 'glassdoor' }], 'wallExt');
  wallX('T1', 14.0, 0.2, 2.6, z0, h, 0.1);                                                         // bếp | WC1
  wallY('T1', 2.6, 14.0, 15.3, z0, h, 0.1, [{ a: 14.3, b: 15.0, sill: 0, top: 2.2, kind: 'door' }]); // cửa WC1
  wallX('T1', 15.3, 0.2, 3.6, z0, h, 0.1);
  wallY('T1', 3.6, 15.3, Y_T1_BACK, z0, h, 0.1, [{ a: 15.6, b: 16.5, sill: 0, top: 2.2, kind: 'door' }]); // cửa P.Ngủ 1
  // Ốp gạch mặt tiền T1 600×1200 (C.6): hai bên cửa + lanh tô
  add('T1', 'facade', [0, 0.5], [Y_T1_FRONT - 0.13, Y_T1_FRONT - 0.1], [0, h], ['facadeT1']);
  add('T1', 'facade', [4.5, W], [Y_T1_FRONT - 0.13, Y_T1_FRONT - 0.1], [0, h], ['facadeT1']);
  add('T1', 'facade', [0.5, 4.5], [Y_T1_FRONT - 0.13, Y_T1_FRONT - 0.1], [2.9, h], ['facadeT1']);
}
// T2
{
  const z0 = Z.T2, h = Z.Tum - SLAB_T - Z.T2;
  wallY('T2', 0.1, A["1'"], A['5'], z0, h, 0.2, [], 'wallExt');
  wallY('T2', W - 0.1, A["1'"], A['5'], z0, h, 0.2, [], 'wallExt');
  wallX('T2', A["1'"], 0, W, z0, h, 0.2, [{ a: 0.5, b: 4.5, sill: 0, top: 2.7, kind: 'glassdoor' }], 'wallExt'); // cửa ra ban công
  wallX('T2', A['5'], 0, W, z0, h, 0.2, [{ a: 1.2, b: 3.8, sill: 1.0, top: 2.4, kind: 'window' }], 'wallExt');
  wallX('T2', 7.95, 0.2, 4.8, z0, h, 0.1, [{ a: 0.4, b: 1.3, sill: 0, top: 2.2, kind: 'door' }]);
  wallY('T2', 1.8, 7.95, 9.5, z0, h, 0.1, [{ a: 8.3, b: 9.1, sill: 0, top: 2.2, kind: 'door' }]); // cửa WC3
  wallX('T2', 9.5, 1.8, 3.1, z0, h, 0.1);
  wallX('T2', 14.0, 1.6, 4.8, z0, h, 0.1);
  wallY('T2', 1.6, 14.0, 15.5, z0, h, 0.1, [{ a: 14.3, b: 15.1, sill: 0, top: 2.2, kind: 'door' }]); // cửa WC2
  wallX('T2', 15.5, 0.2, 4.8, z0, h, 0.1, [{ a: 0.4, b: 1.3, sill: 0, top: 2.2, kind: 'door' }]);
}
// Tum (P.Thờ + lồng thang trục 3–4)
{
  const z0 = Z.Tum, h = Z.Mai - SLAB_T - Z.Tum;
  wallY('Tum', 0.1, A['3'], A['4'], z0, h, 0.2, [], 'wallExt');
  wallY('Tum', W - 0.1, A['3'], A['4'], z0, h, 0.2, [], 'wallExt');
  wallX('Tum', A['3'], 0, W, z0, h, 0.2, [{ a: 1.0, b: 2.2, sill: 0, top: 2.4, kind: 'glassdoor' }, { a: 3.5, b: 4.5, sill: 0, top: 2.3, kind: 'door' }], 'wallExt');
  wallX('Tum', A['4'], 0, W, z0, h, 0.2, [{ a: 0.8, b: 2.2, sill: 1.0, top: 2.2, kind: 'window' }, { a: 3.6, b: 4.5, sill: 0, top: 2.3, kind: 'door' }], 'wallExt');
  wallY('Tum', 3.1, A['3'], A['4'], z0, h, 0.1);
}

// ───────── Lan can, tường bao (B.II.3, C.11)
const glassRail = (lv: LevelKey, x: [number, number], y: [number, number], z0: number, h = 1.0) => {
  add(lv, 'glass', x, y, [z0 + 0.05, z0 + h - 0.05], ['railings']);
  const alongX = x[1] - x[0] > y[1] - y[0];
  add(lv, 'wood', alongX ? x : [x[0] - 0.02, x[1] + 0.02], alongX ? [y[0] - 0.02, y[1] + 0.02] : y, [z0 + h - 0.05, z0 + h], ['railings']);
};
// Ban công T2: trước 5 m + hông 1,8 m / 1,2 m
glassRail('T2', [0, W], [0.32, 0.36], Z.T2);
glassRail('T2', [0.08, 0.12], [0.36, 2.16], Z.T2);
glassRail('T2', [W - 0.12, W - 0.08], [1.4, A["1'"] - 0.1], Z.T2);
// Sân thượng trước Tum: lan can kính 4,6 m + cánh gà 2 bên
glassRail('Tum', [0.2, W - 0.2], [A["1'"] + 0.02, A["1'"] + 0.06], Z.Tum);
for (const x0 of [0, W - 0.2]) {
  add('Tum', 'accent', [x0, x0 + 0.2], [A["1'"], A['3']], [Z.Tum, Z.Tum + 1.0], ['parapet']);
  add('Tum', 'accent', [x0, x0 + 0.2], [A["1'"] - 0.1, A["1'"] + 0.7], [Z.Tum, Z.Tum + 2.6], ['parapet']); // cánh gà
}
// Sân phơi Tum: tường bao 1 m
for (const x0 of [0, W - 0.15]) add('Tum', 'accent', [x0, x0 + 0.15], [A['4'], A['5']], [Z.Tum, Z.Tum + 1.0], ['parapet']);
add('Tum', 'accent', [0, W], [A['5'] - 0.15, A['5']], [Z.Tum, Z.Tum + 1.0], ['parapet']);
// Sàn mái: tường bao 0,8 m (đỉnh +11.900)
{
  const h = Z.Top - Z.Mai;
  add('Mai', 'accent', [0, 0.15], [A['3'], A['4']], [Z.Mai, Z.Mai + h], ['parapet']);
  add('Mai', 'accent', [W - 0.15, W], [A['3'], A['4']], [Z.Mai, Z.Mai + h], ['parapet']);
  add('Mai', 'accent', [0, W], [A['3'], A['3'] + 0.15], [Z.Mai, Z.Mai + h], ['parapet']);
  add('Mai', 'accent', [0, W], [A['4'] - 0.15, A['4']], [Z.Mai, Z.Mai + h], ['parapet']);
}
// Lan can quanh ô thông tầng (T2, Tum)
for (const lv of ['T2', 'Tum'] as LevelKey[]) {
  const z0 = lv === 'T2' ? Z.T2 : Z.Tum;
  glassRail(lv, [VOID_X[0] - 0.02, VOID_X[0] + 0.02], VOID_Y, z0);
  glassRail(lv, VOID_X, [VOID_Y[0] - 0.02, VOID_Y[0] + 0.02], z0);
  glassRail(lv, VOID_X, [VOID_Y[1] - 0.02, VOID_Y[1] + 0.02], z0);
}

// ───────── Cầu thang 21 bậc/tầng, đá granit đen (C.7), lan can kính + tay vịn gỗ
function stair(lv: LevelKey, z0: number, z1: number) {
  const n = 21, y0 = A['3'] + 0.1, y1 = A['4'] - 0.1, r = (y1 - y0) / n, h = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const zt = z0 + (i + 1) * h;
    add(lv, 'granite', STAIR_X, [y0 + i * r, y0 + (i + 1) * r], [Math.max(z0, zt - 0.22), zt], ['stairs']);
    add(lv, 'glass', [STAIR_X[0] - 0.02, STAIR_X[0] + 0.02], [y0 + i * r, y0 + (i + 1) * r], [zt, zt + 0.85], ['railings']);
    add(lv, 'wood', [STAIR_X[0] - 0.03, STAIR_X[0] + 0.03], [y0 + i * r, y0 + (i + 1) * r], [zt + 0.85, zt + 0.9], ['railings']);
  }
}
stair('T1', Z.T1, Z.T2);
stair('T2', Z.T2, Z.Tum);

// ───────── Conwood dưới ban công (C.13)
add('T2', 'conwood', [0, W], [0.3, A['2']], [Z.T2 - SLAB_T - 0.03, Z.T2 - SLAB_T], ['conwood']);

// ───────── Cổng + tường rào (B.II.1, B.II.2, E.6)
add('T1', 'accent', [0, 0.3], [0, 0.3], [-0.05, 2.8], ['gate']);
add('T1', 'accent', [W - 0.3, W], [0, 0.3], [-0.05, 2.8], ['gate']);
add('T1', 'accent', [0, W], [0, 0.3], [2.6, 2.8], ['gate']);
add('T1', 'steel', [0.3, W - 0.3], [0.12, 0.18], [0.0, 2.2], ['gate']);
for (let i = 1; i < 12; i++) { const x = 0.3 + (i * (W - 0.6)) / 12; add('T1', 'steel', [x - 0.015, x + 0.015], [0.1, 0.2], [0, 2.2], ['gate']); }
for (const x0 of [0, W - 0.1]) {
  add('T1', 'wallExt', [x0, x0 + 0.1], [0.3, 1.3], [-0.05, 2.0], ['fence']);
  add('T1', 'wallExt', [x0, x0 + 0.1], [19.4, 20], [-0.05, 2.0], ['fence']);
}
add('T1', 'wallExt', [0, W], [19.9, 20], [-0.05, 2.0], ['fence']);

// ───────── Lam nhôm mặt tiền 14 thanh × 3,2 m (E.4)
for (let i = 0; i < 14; i++) { const x = 2.75 + i * 0.15; add('T2', 'alu', [x - 0.019, x + 0.019], [0.3, 0.376], [Z.T2 + 0.1, Z.T2 + 3.3], ['louvers']); }

// ───────── Mái che sân thượng trước — khung kèo sắt, tấm poly 5 × 5 m (E.2, vào giá từ 26/11)
{
  const yF = A['3'] - 5, yB = A['3'] - 0.1, zF = 10.15, zB = 10.65; // dốc về mặt tiền
  const slope = Math.atan2(zB - zF, yB - yF), at = (y: number) => zF + ((y - yF) * (zB - zF)) / (yB - yF);
  const P = ['roofPoly'];
  for (const xc of [0.12, W - 0.12]) add('Tum', 'steel', [xc - 0.05, xc + 0.05], [yF, yF + 0.1], [Z.Tum, zF - 0.08], P); // trụ sắt hộp
  add('Tum', 'steel', [0, W], [yF, yF + 0.1], [zF - 0.18, zF - 0.06], P);                                              // dầm đầu kèo
  for (const xc of [0.12, 1.3, 2.5, 3.7, W - 0.12])                                                                     // 5 kèo
    add('Tum', 'steel', [xc - 0.03, xc + 0.03], [yF, yB], [(zF + zB) / 2 - 0.13, (zF + zB) / 2 - 0.03], P, { slope });
  for (let k = 0; k <= 5; k++) { const y = yF + 0.1 + (k * (yB - yF - 0.2)) / 5; add('Tum', 'steel', [0, W], [y - 0.03, y + 0.03], [at(y) - 0.04, at(y) + 0.0], P); } // xà gồ
  add('Tum', 'poly', [-0.05, W + 0.05], [yF - 0.15, yB], [(zF + zB) / 2 + 0.0, (zF + zB) / 2 + 0.015], P, { slope });
}
// ───────── Mái tôn sân phơi trục 4 → 5 (E.1), xà gồ hộp 40×80
{
  const y0 = A['4'], y1 = A['5'] + 0.3, z0 = 10.45, z1 = 10.05, slope = Math.atan2(z1 - z0, y1 - y0);
  for (let k = 0; k <= 6; k++) { const y = y0 + 0.15 + (k * (y1 - y0 - 0.3)) / 6, zz = z0 + ((y - y0) * (z1 - z0)) / (y1 - y0); add('Tum', 'steel', [0, W], [y - 0.02, y + 0.02], [zz - 0.08, zz], ['roofBack']); }
  add('Tum', 'ton', [-0.05, W + 0.05], [y0, y1], [(z0 + z1) / 2, (z0 + z1) / 2 + 0.02], ['roofBack'], { slope });
}
// ───────── Mái tôn che sàn mái + bồn nước (E.3), cao 1,8 m
{
  const y0 = A['3'] - 0.2, y1 = A['4'] + 0.2, z0 = Z.Mai + 1.95, z1 = Z.Mai + 1.75, slope = Math.atan2(z1 - z0, y1 - y0);
  for (const x of [0.1, W - 0.1]) for (const y of [A['3'] + 0.1, A['4'] - 0.1]) add('Mai', 'steel', [x - 0.04, x + 0.04], [y - 0.04, y + 0.04], [Z.Mai, (z0 + z1) / 2 - 0.08], ['roofTop']);
  add('Mai', 'ton', [-0.1, W + 0.1], [y0, y1], [(z0 + z1) / 2, (z0 + z1) / 2 + 0.02], ['roofTop'], { slope });
}
// ───────── Giếng trời kính cường lực (E.5)
add('Mai', 'glass', SKY_X, SKY_Y, [Z.Mai + 0.18, Z.Mai + 0.2], ['skylight']);
add('Mai', 'frame', [SKY_X[0] - 0.05, SKY_X[1] + 0.05], [SKY_Y[0] - 0.05, SKY_Y[0]], [Z.Mai, Z.Mai + 0.2], ['skylight']);
add('Mai', 'frame', [SKY_X[0] - 0.05, SKY_X[1] + 0.05], [SKY_Y[1], SKY_Y[1] + 0.05], [Z.Mai, Z.Mai + 0.2], ['skylight']);
add('Mai', 'frame', [SKY_X[0] - 0.05, SKY_X[0]], SKY_Y, [Z.Mai, Z.Mai + 0.2], ['skylight']);
add('Mai', 'frame', [SKY_X[1], SKY_X[1] + 0.05], SKY_Y, [Z.Mai, Z.Mai + 0.2], ['skylight']);
// ───────── Bồn inox 1500 L (D.W.6) trên giá
add('Mai', 'steel', [0.6, 2.6], [12.9, 13.7], [Z.Mai, Z.Mai + 0.4], ['tank']);
add('Mai', 'inox', [0.55, 2.65], [12.8, 13.8], [Z.Mai + 0.4, Z.Mai + 1.4], ['tank'], { cyl: true });

// ───────── Nội thất tối giản
const F = (lv: LevelKey, mat: Mat, x: [number, number], y: [number, number], z: [number, number]) => add(lv, mat, x, y, z, ['furniture']);
F('T1', 'fabric', [0.3, 1.1], [6.0, 8.4], [0, 0.42]); F('T1', 'fabric', [0.3, 0.5], [6.0, 8.4], [0.42, 0.8]);
F('T1', 'wood', [1.7, 2.5], [6.6, 7.8], [0, 0.4]);
F('T1', 'furniture', [0.2, 0.8], [10.0, 13.6], [0, 0.85]); F('T1', 'wood', [1.3, 2.3], [11.0, 12.6], [0, 0.75]);
F('T1', 'fabric', [0.3, 1.9], [15.6, 17.6], [0, 0.45]);
F('T2', 'fabric', [1.1, 2.9], [4.6, 6.6], [Z.T2, Z.T2 + 0.45]); F('T2', 'furniture', [3.9, 4.75], [3.0, 5.4], [Z.T2, Z.T2 + 2.2]);
F('T2', 'fabric', [0.3, 1.1], [10.2, 12.4], [Z.T2, Z.T2 + 0.42]);
F('T2', 'fabric', [1.4, 3.2], [16.8, 18.8], [Z.T2, Z.T2 + 0.45]);
F('Tum', 'wood', [0.4, 2.8], [13.2, 13.85], [Z.Tum, Z.Tum + 1.1]);

export const BOXES: Box[] = B;
export const LEVEL_KEYS: LevelKey[] = ['T1', 'T2', 'Tum', 'Mai'];
export const LEVEL_BASE: Record<LevelKey, number> = { T1: Z.T1, T2: Z.T2, Tum: Z.Tum, Mai: Z.Mai };
/** Khoảng z (m) để tô cả tầng và để tách tầng */
export const LEVEL_RANGE: Record<LevelKey, { z: [number, number]; y: [number, number] }> = {
  T1: { z: [0, Z.T2 - SLAB_T], y: [0, 20] },
  T2: { z: [Z.T2 - SLAB_T, Z.Tum - SLAB_T], y: [0.3, A['5']] },
  Tum: { z: [Z.Tum - SLAB_T, Z.Mai - SLAB_T], y: [A["1'"], A['5']] },
  Mai: { z: [Z.Mai - SLAB_T, Z.Mai + 2.0], y: [A['3'], A['4']] },
};
export const LEVEL_LABEL: Record<LevelKey, string> = { T1: 'T1', T2: 'T2', Tum: 'Tum', Mai: 'Mái' };
export const STATS = { boxes: B.length };
