import { BOXES, type Box } from './spec';

/** Lan can kính → sắt hộp (phương án B hạng mục ab5): mỗi tấm kính thay bằng song đứng 20×20 + thanh dưới; tay vịn gỗ → sắt hộp. */
function steelFor(b: Box, spacing: number): Box[] {
  const part = b.part, lv = b.lv;
  if (b.mat === 'wood') return [{ ...b, mat: 'steel' }];
  if (b.mat !== 'glass') return [b];
  const alongX = b.x[1] - b.x[0] >= b.y[1] - b.y[0];
  const [a0, a1] = alongX ? b.x : b.y, mid = alongX ? (b.y[0] + b.y[1]) / 2 : (b.x[0] + b.x[1]) / 2;
  const t: [number, number] = [mid - 0.01, mid + 0.01];
  const out: Box[] = [];
  const n = Math.max(1, Math.round((a1 - a0) / spacing));
  for (let i = 0; i < n; i++) {
    const c = a0 + ((i + 0.5) * (a1 - a0)) / n;
    const s: [number, number] = [c - 0.01, c + 0.01];
    out.push({ lv, mat: 'steel', part, x: alongX ? s : t, y: alongX ? t : s, z: b.z });
  }
  out.push({ lv, mat: 'steel', part, x: alongX ? b.x : t, y: alongX ? t : b.y, z: [b.z[0], b.z[0] + 0.03] });
  return out;
}

const cache = new Map<number, Box[]>();
/** Danh sách khối dùng cho 3D theo kiểu lan can (glass = như bản vẽ) */
export function boxesFor(railing: 'glass' | 'steel', spacing = 0.11): Box[] {
  if (railing === 'glass') return BOXES;
  let v = cache.get(spacing);
  if (!v) { v = BOXES.flatMap(b => (b.part?.includes('railings') ? steelFor(b, spacing) : [b])); cache.set(spacing, v); }
  return v;
}
