/**
 * Sa bàn kiến trúc (A8): đế gỗ sồi + mặt cỏ/rêu trên bục trắng, phòng trưng bày sáng; bối cảnh nhà phố đúng thực tế
 * (vỉa hè 4 m + lòng đường 9 m Phạm Như Hiền, 2 nhà hàng xóm khối trắng mờ), cây low-poly, đèn sân, lối đá, sỏi, xe con.
 * Mọi chi tiết lặp đều vẽ bằng InstancedMesh → cả sa bàn ≈ 30 lệnh vẽ. Ngày/đêm đọc anim.night (0 → 1).
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { scene as SC } from '../data/project';
import { anim, ease } from './anim';

/** mặt bằng (x, y, z) → thế giới three — giống HouseCanvas */
const W = (x: number, y: number, z: number) => new THREE.Vector3(2.5 - x, z, y - 10);
type R = [number, number];

// ── Kích thước sa bàn (m, toạ độ mặt bằng)
const SW = SC.context.sidewalk_m, RD = SC.context.road_m;
export const BASE = { x: [-5.6, 10.6] as R, y: [-(SW + 0.15 + RD) - 0.4, 21.6] as R, top: -0.25, frame: 0.45, bottom: -1.7, pedestal: -9 };
const GROUND = -0.26;
const STREET_LAMPS = [-2.6, 9.6];

// ── Kết cấu vẽ bằng canvas (không tải ảnh ngoài)
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const speckle = (g: CanvasRenderingContext2D, w: number, h: number, base: string, cols: string[], n: number, r: [number, number], seed = 7) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const rnd = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; const s = r[0] + rnd() * (r[1] - r[0]); g.fillRect(rnd() * w, rnd() * h, s, s); }
};

function useTextures() {
  return useMemo(() => {
    const moss = canvasTex(256, 256, g => speckle(g, 256, 256, '#6f8f4e', ['#5e7f40', '#7fa05a', '#8aa863', '#54733a', '#93ad6b'], 2600, [1, 4]), [14, 28]);
    const stone = canvasTex(256, 256, g => {
      speckle(g, 256, 256, '#b9b6b0', ['#aeaba5', '#c4c1bb', '#a6a39d'], 900, [1, 3], 3);
      g.strokeStyle = '#8f8c86'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(256, i * 128); g.stroke(); }
    }, [(BASE.x[1] - BASE.x[0]) / 0.8, SW / 0.8]);
    const gravel = canvasTex(128, 128, g => speckle(g, 128, 128, '#efede8', ['#ffffff', '#dcd9d2', '#e6e3dc', '#cfccc4'], 900, [1, 3], 11), [3, 6]);
    // lòng đường: nhựa + vạch giữa đứt + tên đường (đọc được từ phía trước sa bàn)
    const rw = BASE.x[1] - BASE.x[0], cw = 1024, ch = Math.round((cw * RD) / rw);
    const road = canvasTex(cw, ch, g => {
      speckle(g, cw, ch, '#5d6066', ['#55585e', '#666970', '#4f5257', '#6c6f75'], 4000, [1, 2], 5);
      g.fillStyle = '#e9e6dc'; const y = ch / 2, dash = cw / 26;
      for (let x = 0; x < cw; x += dash * 2) g.fillRect(x, y - 2, dash, 4);
      g.fillRect(0, 5, cw, 3); g.fillRect(0, ch - 8, cw, 3);
      g.font = `600 ${Math.round(ch * 0.13)}px "Be Vietnam Pro", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(240,236,226,.85)'; g.fillText(`ĐƯỜNG ${SC.context.street.toUpperCase()}`, cw * 0.5, ch * 0.74);
    });
    const plate = canvasTex(1024, 160, g => {
      g.fillStyle = '#1F3A5F'; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#d9c39a'; g.lineWidth = 6; g.strokeRect(10, 10, 1004, 140);
      g.fillStyle = '#F2E8DA'; g.font = '700 84px "Be Vietnam Pro", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SC.context.plate, 512, 84);
    });
    const glow = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,150,1)'); r.addColorStop(0.35, 'rgba(255,190,110,.45)'); r.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    const moon = canvasTex(256, 256, g => { g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(178, 100, 105, 0, Math.PI * 2); g.fill(); });
    return { moss, stone, gravel, road, plate, glow, moon };
  }, []);
}

// ── Vật liệu
const M = {
  oak: new THREE.MeshStandardMaterial({ color: '#c79a66', roughness: 0.55 }),
  oakDark: new THREE.MeshStandardMaterial({ color: '#8a6440', roughness: 0.6 }),
  white: new THREE.MeshStandardMaterial({ color: '#f5f3ef', roughness: 0.85 }),
  studio: new THREE.MeshStandardMaterial({ color: '#d8d3cb', roughness: 0.95 }),
  curb: new THREE.MeshStandardMaterial({ color: '#c9c6bf', roughness: 0.9 }),
  ghost: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.38, depthWrite: false }),
  band: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.6, depthWrite: false }),
  far: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.45, depthWrite: false }),
  trunk: new THREE.MeshStandardMaterial({ color: '#7a5a3e', roughness: 0.9, flatShading: true }),
  crown: new THREE.MeshStandardMaterial({ color: '#5f8a48', roughness: 0.9, flatShading: true }),
  palm: new THREE.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.8, flatShading: true, side: THREE.DoubleSide }),
  stoneStep: new THREE.MeshStandardMaterial({ color: '#a9a8a3', roughness: 0.9 }),
  post: new THREE.MeshStandardMaterial({ color: '#2f3338', roughness: 0.5, metalness: 0.4 }),
  lamp: new THREE.MeshStandardMaterial({ color: '#f3ead8', emissive: '#ffc77a', emissiveIntensity: 0.15, roughness: 0.4 }),
  car: new THREE.MeshStandardMaterial({ color: '#b9bcc0', roughness: 0.3, metalness: 0.7 }),
  carGlass: new THREE.MeshStandardMaterial({ color: '#2a3038', roughness: 0.1, metalness: 0.3 }),
  tire: new THREE.MeshStandardMaterial({ color: '#1e1f22', roughness: 0.9 }),
};

/** Hộp theo toạ độ mặt bằng */
interface HB { x: R; y: R; z: R; rotY?: number }
const tmp = new THREE.Object3D();
function Boxes({ items, material, renderOrder }: { items: HB[]; material: THREE.Material; renderOrder?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    items.forEach((b, i) => {
      tmp.position.copy(W((b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2));
      tmp.rotation.set(0, b.rotY ?? 0, 0); tmp.scale.set(b.x[1] - b.x[0], b.z[1] - b.z[0], b.y[1] - b.y[0]); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, material, items.length]} renderOrder={renderOrder} raycast={() => null} />;
}

/** Mặt phẳng nằm ngang có kết cấu; flip = chữ đọc được từ phía mặt tiền */
function Ground({ x, y, z, material, flip }: { x: R; y: R; z: number; material: THREE.Material; flip?: boolean }) {
  return <mesh position={W((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, z)} rotation={[-Math.PI / 2, 0, flip ? Math.PI : 0]} material={material} raycast={() => null}>
    <planeGeometry args={[x[1] - x[0], y[1] - y[0]]} />
  </mesh>;
}

// ── Cây: tán tròn low-poly (vỉa hè, bụi viền đế) + cau/dừa mini (lá xòe)
interface Tree { x: number; y: number; h: number; r: number }
function RoundTrees({ trees }: { trees: Tree[] }) {
  const trunks = useRef<THREE.InstancedMesh>(null), crowns = useRef<THREE.InstancedMesh>(null);
  const tg = useMemo(() => new THREE.CylinderGeometry(0.08, 0.12, 1, 5), []);
  const cg = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  useLayoutEffect(() => {
    trees.forEach((t, i) => {
      const th = t.h * 0.55;
      tmp.position.copy(W(t.x, t.y, BASE.top + th / 2)); tmp.rotation.set(0, 0, 0); tmp.scale.set(t.r * 0.9 + 0.3, th, t.r * 0.9 + 0.3); tmp.updateMatrix(); trunks.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.copy(W(t.x, t.y, BASE.top + t.h - t.r * 0.7)); tmp.rotation.set(0, i * 1.7, 0); tmp.scale.set(t.r, t.r * 0.85, t.r); tmp.updateMatrix(); crowns.current!.setMatrixAt(i, tmp.matrix);
    });
    for (const m of [trunks.current!, crowns.current!]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, [trees]);
  return <>
    <instancedMesh ref={trunks} args={[tg, M.trunk, trees.length]} raycast={() => null} />
    <instancedMesh ref={crowns} args={[cg, M.crown, trees.length]} raycast={() => null} />
  </>;
}

function Palms({ palms }: { palms: { x: number; y: number; h: number }[] }) {
  const trunks = useRef<THREE.InstancedMesh>(null), leaves = useRef<THREE.InstancedMesh>(null);
  const N = 8;
  const tg = useMemo(() => new THREE.CylinderGeometry(0.045, 0.07, 1, 6), []);
  const lg = useMemo(() => { const g = new THREE.ConeGeometry(0.16, 1.1, 3, 1); g.scale(1, 1, 0.12); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.55); return g; }, []);
  useLayoutEffect(() => {
    let k = 0;
    palms.forEach((p, i) => {
      const lean = ((i % 3) - 1) * 0.07;
      tmp.position.copy(W(p.x, p.y, -0.05 + p.h / 2)); tmp.rotation.set(lean, 0, -lean); tmp.scale.set(1, p.h, 1); tmp.updateMatrix(); trunks.current!.setMatrixAt(i, tmp.matrix);
      const top = W(p.x, p.y, -0.05 + p.h); top.x += -lean * p.h / 2; top.z += lean * p.h / 2;
      for (let j = 0; j < N; j++) {
        tmp.position.copy(top); tmp.rotation.set(0, 0, 0); tmp.rotateY((j / N) * Math.PI * 2 + i); tmp.rotateX(0.35 + (j % 2) * 0.25);
        const s = 0.8 + (p.h / 3.2) * 0.35; tmp.scale.set(s, s, s); tmp.updateMatrix(); leaves.current!.setMatrixAt(k++, tmp.matrix);
      }
    });
    for (const m of [trunks.current!, leaves.current!]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, [palms]);
  return <>
    <instancedMesh ref={trunks} args={[tg, M.trunk, palms.length]} raycast={() => null} />
    <instancedMesh ref={leaves} args={[lg, M.palm, palms.length * N]} raycast={() => null} />
  </>;
}

/** Xe con trong sân trước (đầu xe quay ra đường) */
function Car({ x, y }: { x: R; y: R }) {
  const w = x[1] - x[0], l = y[1] - y[0], cx = (x[0] + x[1]) / 2;
  const body: HB[] = [{ x: [x[0] + 0.05, x[1] - 0.05], y, z: [0.18, 0.72] }];
  const cabin: HB[] = [{ x: [x[0] + 0.15, x[1] - 0.15], y: [y[0] + l * 0.3, y[1] - l * 0.12], z: [0.7, 1.14] }];
  body.push({ x: [x[0] + 0.2, x[1] - 0.2], y: [y[0] + l * 0.34, y[1] - l * 0.16], z: [1.14, 1.24] });
  const wheels: HB[] = [];
  for (const yy of [y[0] + 0.75, y[1] - 0.8]) for (const xx of [x[0] + 0.02, x[1] - 0.24]) wheels.push({ x: [xx, xx + 0.22], y: [yy - 0.33, yy + 0.33], z: [-0.05, 0.6] });
  void w; void cx;
  return <group position={[0, -0.05, 0]}><Boxes items={body} material={M.car} /><Boxes items={cabin} material={M.carGlass} /><Boxes items={wheels} material={M.tire} /></group>;
}

function Stars() {
  const geo = useMemo(() => {
    const r = rng(42), pts: number[] = [];
    for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.25, d = 140; pts.push(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: '#ffffff', size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }), []);
  const ref = useRef<THREE.Points>(null);
  useFrame(() => { const n = ease(anim.night); mat.opacity = n * 0.85; if (ref.current) ref.current.visible = n > 0.01; });
  return <points ref={ref} geometry={geo} material={mat} raycast={() => null} />;
}

export default function Diorama({ plan }: { plan: boolean }) {
  const tex = useTextures();
  const { camera } = useThree();
  const mats = useMemo(() => ({
    moss: new THREE.MeshStandardMaterial({ map: tex.moss, roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ map: tex.stone, roughness: 0.95 }),
    gravel: new THREE.MeshStandardMaterial({ map: tex.gravel, roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ map: tex.road, roughness: 0.95 }),
    plate: new THREE.MeshStandardMaterial({ map: tex.plate, roughness: 0.4 }),
    glow: new THREE.MeshBasicMaterial({ map: tex.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
    moon: new THREE.MeshBasicMaterial({ map: tex.moon, transparent: true, opacity: 0, depthWrite: false, fog: false }),
  }), [tex]);

  const X = BASE.x, Y = BASE.y, T = BASE.top, F = BASE.frame;
  const yCurb = -SW, yRoad: R = [Y[0], -SW - 0.15];
  // trái/phải nhìn từ đường vào nhà (X thế giới = 2,5 − x → bên trái là x < 0)
  const neighbors = SC.context.neighbors.map(n => ({ ...n, x: (n.side === 'trai' ? [X[0] + 0.25, -0.06] : [5.06, X[1] - 0.25]) as R }));

  // ── Đế: khung gỗ sồi 4 cạnh (gờ cao hơn mặt 0,1 m), thân đế, bục trắng
  const frame: HB[] = [
    { x: [X[0] - F, X[1] + F], y: [Y[0] - F, Y[0]], z: [BASE.bottom, T + 0.1] },
    { x: [X[0] - F, X[1] + F], y: [Y[1], Y[1] + F], z: [BASE.bottom, T + 0.1] },
    { x: [X[0] - F, X[0]], y: [Y[0], Y[1]], z: [BASE.bottom, T + 0.1] },
    { x: [X[1], X[1] + F], y: [Y[0], Y[1]], z: [BASE.bottom, T + 0.1] },
  ];
  const trim: HB[] = frame.map(b => ({ ...b, z: [BASE.bottom - 0.12, BASE.bottom] as R }));
  const pedestal: HB[] = [{ x: [X[0] + 0.6, X[1] - 0.6], y: [Y[0] + 0.6, Y[1] - 0.6], z: [BASE.pedestal, BASE.bottom - 0.12] }];
  const body: HB[] = [{ x: X, y: Y, z: [BASE.bottom, T - 0.32] }];

  // ── Hàng xóm: khối trắng mờ + gờ sàn từng tầng
  const nbBoxes: HB[] = neighbors.map(n => ({ x: n.x, y: n.y, z: [GROUND, n.height_m] }));
  const bands: HB[] = neighbors.flatMap(n => Array.from({ length: n.floors }, (_, k) => {
    const z = k === n.floors - 1 ? n.height_m : ((k + 1) * n.height_m) / n.floors;
    return { x: [n.x[0] - 0.03, n.x[1] + 0.03] as R, y: [n.y[0] - 0.03, n.y[1] + 0.03] as R, z: [z - 0.12, z] as R };
  }));

  // ── Cây: vỉa hè (bóng mát) + bụi viền đế phía sau/hai bên
  const trees = useMemo<Tree[]>(() => {
    const r = rng(9), out: Tree[] = [];
    const xs = [-4.4, -1.5, 10.0]; // tránh che mặt tiền khi nhìn từ phía trước-phải
    for (let i = 0; i < SC.context.streetTrees; i++) out.push({ x: xs[i % xs.length], y: -SW + 0.9, h: 4.6 + (i % 2) * 0.6, r: 1.35 });
    for (let i = 0; i < 14; i++) out.push({ x: X[0] + 0.5 + r() * (X[1] - X[0] - 1), y: Y[1] - 0.5 - r() * 1.1, h: 0.7 + r() * 0.9, r: 0.35 + r() * 0.35 });
    for (const xx of [X[0] + 0.12, X[1] - 0.12]) for (let i = 0; i < 4; i++) out.push({ x: xx, y: 1.5 + i * 5 + r() * 2, h: 0.6 + r() * 0.6, r: 0.25 + r() * 0.2 });
    return out;
  }, [X, Y]);

  // ── Sân: lối đá bước, sỏi trắng, đèn sân, đèn gắn tường
  const yd = SC.yard;
  const stones: HB[] = Array.from({ length: yd.stones.n }, (_, i) => {
    const yy = yd.stones.y[0] + ((i + 0.5) * (yd.stones.y[1] - yd.stones.y[0])) / yd.stones.n;
    return { x: yd.stones.x, y: [yy - 0.2, yy + 0.2] as R, z: [-0.05, -0.0] as R, rotY: (i % 2 ? 1 : -1) * 0.06 };
  });
  const gravel: HB[] = yd.gravel.map(g => ({ x: g.x, y: g.y, z: [-0.03, -0.006] as R }));
  const posts: HB[] = [
    ...yd.lamps.map(l => ({ x: [l.x - 0.035, l.x + 0.035] as R, y: [l.y - 0.035, l.y + 0.035] as R, z: [-0.05, 0.5] as R })),
    ...STREET_LAMPS.map(x => ({ x: [x - 0.05, x + 0.05] as R, y: [-SW + 0.35, -SW + 0.45] as R, z: [T, T + 5.2] as R })), // đèn đường
  ];
  const heads: HB[] = [
    ...yd.lamps.map(l => ({ x: [l.x - 0.07, l.x + 0.07] as R, y: [l.y - 0.07, l.y + 0.07] as R, z: [0.5, 0.66] as R })),
    ...yd.wallLights.map(l => ({ x: [l.x - 0.08, l.x + 0.08] as R, y: [l.y - 0.06, l.y + 0.03] as R, z: [l.z - 0.12, l.z + 0.12] as R })),
    ...STREET_LAMPS.map(x => ({ x: [x - 0.25, x + 0.25] as R, y: [-SW + 0.3, -SW + 0.9] as R, z: [T + 5.1, T + 5.25] as R })),
  ];
  const glows = useMemo(() => [
    ...yd.lamps.map(l => ({ x: l.x, y: l.y, z: -0.02, s: 1.4 })),
    ...yd.wallLights.map(l => ({ x: l.x, y: l.y - 0.4, z: l.y < 0 ? T + 0.012 : -0.025, s: 1.8 })),
    ...STREET_LAMPS.map(x => ({ x, y: -SW + 0.6, z: T + 0.012, s: 4.5 })),
  ], [yd, T]);
  const glowRef = useRef<THREE.InstancedMesh>(null);
  const glowGeo = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  useLayoutEffect(() => {
    const m = glowRef.current!; glows.forEach((g, i) => { tmp.position.copy(W(g.x, g.y, g.z)); tmp.rotation.set(0, 0, 0); tmp.scale.set(g.s, 1, g.s); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  }, [glows]);

  // ── Phòng trưng bày phía xa: vài khối mờ (không dựng chi tiết)
  const far: HB[] = [
    { x: [-26, -16], y: [34, 36], z: [BASE.pedestal, -2] }, { x: [-14, -10], y: [40, 42], z: [BASE.pedestal, -5] },
    { x: [16, 30], y: [36, 38], z: [BASE.pedestal, 0] }, { x: [20, 24], y: [30, 33], z: [BASE.pedestal, -4] },
  ];

  const moonRef = useRef<THREE.Mesh>(null), glowMesh = glowRef;
  useFrame(() => {
    const n = ease(anim.night);
    M.lamp.emissiveIntensity = 0.15 + n * 2.6;
    mats.glow.opacity = n * 0.9; if (glowMesh.current) glowMesh.current.visible = n > 0.01;
    mats.moon.opacity = n; if (moonRef.current) { moonRef.current.visible = n > 0.01; moonRef.current.quaternion.copy(camera.quaternion); }
  });

  const plateW = 4.4;
  return <group>
    {/* phòng trưng bày */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, BASE.pedestal, 0]} material={M.studio} raycast={() => null}><planeGeometry args={[400, 400]} /></mesh>
    <Boxes items={far} material={M.far} />
    {/* bục + đế + khung gỗ */}
    <Boxes items={pedestal} material={M.white} />
    <Boxes items={trim} material={M.oakDark} />
    <Boxes items={frame} material={M.oak} />
    <Boxes items={body} material={M.oakDark} />
    <mesh position={W(2.5, Y[0] - F - 0.012, (BASE.bottom + T) / 2 + 0.05)} rotation={[0, Math.PI, 0]} material={mats.plate} raycast={() => null}><planeGeometry args={[plateW, plateW * 0.156]} /></mesh>
    {/* mặt đế: cỏ/rêu, vỉa hè đá xám, bó vỉa, lòng đường */}
    <Ground x={X} y={[0, Y[1]]} z={GROUND} material={mats.moss} />
    <Ground x={[0, 5]} y={[0, 20]} z={GROUND + 0.004} material={M.studio} />
    <Ground x={X} y={[yCurb, 0]} z={T} material={mats.stone} />
    <Boxes items={[{ x: X, y: [yCurb - 0.15, yCurb], z: [T - 0.15, T] }]} material={M.curb} />
    <Ground x={X} y={yRoad} z={T - 0.15} material={mats.road} flip />
    {/* nhà hàng xóm */}
    <Boxes items={nbBoxes} material={M.ghost} renderOrder={1} />
    <Boxes items={bands} material={M.band} />
    {/* cây, sân, đèn */}
    <RoundTrees trees={trees} />
    <group visible={!plan}><Palms palms={yd.palms} /></group>
    <Boxes items={gravel} material={mats.gravel} />
    <Boxes items={stones} material={M.stoneStep} />
    <Boxes items={posts} material={M.post} />
    <Boxes items={heads} material={M.lamp} />
    <instancedMesh ref={glowRef} args={[glowGeo, mats.glow, glows.length]} renderOrder={4} raycast={() => null} />
    {yd.car && <Car x={yd.car.x} y={yd.car.y} />}
    {/* trăng khuyết + sao (đêm) */}
    <mesh ref={moonRef} position={[17, 10.5, 62]} material={mats.moon} raycast={() => null}><planeGeometry args={[6, 6]} /></mesh>
    <Stars />
  </group>;
}

/** Ánh sáng studio ngày ↔ đêm (đèn ray mềm / ánh trăng lạnh) + nền, sương */
export function StudioLights({ diorama }: { diorama: boolean }) {
  const { scene } = useThree();
  const hemi = useRef<THREE.HemisphereLight>(null), key = useRef<THREE.DirectionalLight>(null), fill = useRef<THREE.DirectionalLight>(null);
  const moon = useRef<THREE.DirectionalLight>(null), p1 = useRef<THREE.PointLight>(null), p2 = useRef<THREE.PointLight>(null);
  const C = useMemo(() => ({
    bgDay: new THREE.Color(diorama ? '#efe9df' : '#f6f1e8'), bgNight: new THREE.Color('#0e1c31'),
    skyDay: new THREE.Color('#ffffff'), skyNight: new THREE.Color('#4d6290'), gDay: new THREE.Color('#cfc6b8'), gNight: new THREE.Color('#1b2436'),
  }), [diorama]);
  const bg = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    scene.background = bg.copy(C.bgDay);
    scene.fog = diorama ? new THREE.Fog(C.bgDay.getHex(), 70, 190) : null;
    return () => { scene.fog = null; };
  }, [scene, bg, C, diorama]);
  useFrame(() => {
    const n = diorama ? ease(anim.night) : 0;
    bg.copy(C.bgDay).lerp(C.bgNight, n); if (scene.fog) (scene.fog as THREE.Fog).color.copy(bg);
    if (hemi.current) { hemi.current.color.copy(C.skyDay).lerp(C.skyNight, n); hemi.current.groundColor.copy(C.gDay).lerp(C.gNight, n); hemi.current.intensity = 1.1 - n * 0.55; }
    if (key.current) key.current.intensity = 1.6 * (1 - n);
    if (fill.current) fill.current.intensity = 0.4 * (1 - n);
    if (moon.current) moon.current.intensity = 0.95 * n;
    if (p1.current) p1.current.intensity = 9 * n;
    if (p2.current) p2.current.intensity = 9 * n;
  });
  return <>
    <hemisphereLight ref={hemi} args={['#ffffff', '#cfc6b8', 1.1]} />
    <directionalLight ref={key} position={[-12, 20, -14]} intensity={1.6} />
    <directionalLight ref={fill} position={[10, 8, 12]} intensity={0.4} />
    {diorama && <>
      <directionalLight ref={moon} position={[-18, 26, 30]} intensity={0} color="#9fb6ff" />
      {/* ánh đèn trong nhà hắt ra cửa kính (đêm) */}
      <pointLight ref={p1} position={W(2.5, 5.6, 1.9)} intensity={0} distance={9} decay={2} color="#ffbf73" />
      <pointLight ref={p2} position={W(2.5, 3.2, 5.8)} intensity={0} distance={9} decay={2} color="#ffbf73" />
    </>}
  </>;
}
