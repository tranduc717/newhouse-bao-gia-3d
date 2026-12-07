import { grid, levels } from '../data/project';

/** Trục dọc (theo chiều sâu lô) → mét tính từ chỉ giới mặt tiền. */
export const AXIS: Record<string, number> = (() => {
  const a: Record<string, number> = {};
  let acc = grid.spansLong_mm[0];
  grid.axesLong.forEach((name, i) => { a[name] = acc / 1000; acc += grid.spansLong_mm[i + 1] ?? 0; });
  for (const x of grid.auxAxes) a[x.name] = a[x.from] + x.offset_mm / 1000;
  return a;
})();
export const LOT_DEPTH = grid.spansLong_mm.reduce((a, b) => a + b, 0) / 1000;
export const LOT_WIDTH = grid.widthShort_mm / 1000;
export const LEVEL_Z = { T1: levels.cot_0_m, T2: levels.san_tang2_m, Tum: levels.san_tum_m, Mai: levels.san_mai_m, Top: levels.totalHeight_m } as const;

/** Đối chiếu lưới trục với axisOffsets_mm và chiều sâu lô — trả danh sách lỗi (rỗng = khớp). */
export function gridIssues(): string[] {
  const out: string[] = [];
  if (Math.abs(LOT_DEPTH - 20) > 1e-6) out.push(`Tổng nhịp ${LOT_DEPTH} m ≠ chiều sâu lô 20 m`);
  for (const [k, v] of Object.entries(grid.axisOffsets_mm)) if (Math.abs(AXIS[k] * 1000 - v) > 1) out.push(`Trục ${k}: ${AXIS[k] * 1000} ≠ ${v}`);
  return out;
}
