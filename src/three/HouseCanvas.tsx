import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { CameraControls, ContactShadows, Html, PerformanceMonitor } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { BOXES, LEVEL_KEYS, LEVEL_BASE, type Box, type Mat } from './spec';
import type { Zone } from './zones';
import type { LevelKey, Room } from '../data/types';
import { rooms } from '../data/project';
import { AXIS, LEVEL_Z } from '../lib/grid';
import { num } from '../lib/format';
import { schemeLook, useSchemeId } from '../lib/scheme';
import { scene as SC } from '../data/project';
import Diorama, { StudioLights } from './Diorama';
import { anim, ease } from './anim';
import { floorMaterial, floorGeometry } from './floors';

/** mặt bằng (x, y, z) → thế giới three (X, Y lên, Z). A8: X = 2,5 − x (bản A3 lật gương: nhìn từ trên trục A phải ở trên, mặt tiền bên trái như KIẾN TRÚC.pdf) */
const W = (x: number, y: number, z: number) => new THREE.Vector3(2.5 - x, z, y - 10);
export const EXPLODE_GAP = 2.6;

const MAT_DEF: Record<Mat, THREE.MeshStandardMaterialParameters> = {
  concrete: { color: '#d9d6d0', roughness: 0.9 },
  beam: { color: '#cfcac2', roughness: 0.9 },
  footing: { color: '#a9a49b', roughness: 1 },
  wall: { color: '#f6f3ee', roughness: 0.95 },
  wallExt: { color: '#efe6d8', roughness: 0.95 },
  accent: { color: '#efe6d8', roughness: 0.95 },
  facade: { color: '#8d8a86', roughness: 0.6 },
  glass: { color: '#9fc4d6', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35, depthWrite: false },
  frame: { color: '#3b4148', roughness: 0.5, metalness: 0.4 },
  granite: { color: '#26262a', roughness: 0.35 },
  wood: { color: '#9a6a43', roughness: 0.7 },
  floor: { color: '#e9e2d6', roughness: 0.8 },
  tile: { color: '#cbbfae', roughness: 0.85 },
  ton: { color: '#6d7f93', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide },
  poly: { color: '#dfeef2', roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide },
  steel: { color: '#3a3f45', roughness: 0.5, metalness: 0.5 },
  conwood: { color: '#b07d4f', roughness: 0.7 },
  furniture: { color: '#c9bba6', roughness: 0.8 },
  fabric: { color: '#7f8ea3', roughness: 1 },
  alu: { color: '#5b5f63', roughness: 0.4, metalness: 0.6 },
  inox: { color: '#d4d8dc', roughness: 0.25, metalness: 0.8 },
  // A8: nội thất low-poly
  linen: { color: '#f4f1ea', roughness: 0.95 },
  ceramic: { color: '#fbfbf9', roughness: 0.3 },
  leaf: { color: '#5c8a45', roughness: 0.9, flatShading: true },
  rug: { color: '#d8cdbb', roughness: 1 },
  brick: { color: '#a8432d', roughness: 0.6 },
};
const CUT = SC.plan.cutHeight_m;
/** Vật liệu tường/cột bị cắt ở mặt bằng → đầu tường màu trắng */
const CAP_MATS = new Set<Mat>(['wall', 'wallExt', 'accent', 'facade', 'concrete', 'beam']);
const capMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const isFurniture = (b: Box) => !!b.part?.includes('furniture');
const BRICK = '#C8553D';

const tmp = new THREE.Object3D();
function setBox(o: THREE.Object3D, b: Pick<Box, 'x' | 'y' | 'z' | 'slope'>, pad = 0) {
  const s = b.slope ?? 0;
  const len = (b.y[1] - b.y[0]) / Math.cos(s);
  o.position.copy(W((b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2));
  o.rotation.set(-s, 0, 0);
  o.scale.set(b.x[1] - b.x[0] + pad, b.z[1] - b.z[0] + pad, len + pad);
  o.updateMatrix();
}

function Instanced({ boxes, material, pad = 0, renderOrder = 0 }: { boxes: Box[]; material: THREE.Material; pad?: number; renderOrder?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    boxes.forEach((b, i) => { setBox(tmp, b, pad); m.setMatrixAt(i, tmp.matrix); });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  }, [boxes, pad]);
  if (!boxes.length) return null;
  return <instancedMesh ref={ref} args={[geo, material, boxes.length]} renderOrder={renderOrder} castShadow={false} />;
}

function Cyl({ b, material }: { b: Box; material: THREE.Material }) {
  const r = (b.z[1] - b.z[0]) / 2, len = b.x[1] - b.x[0];
  const p = W((b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2);
  return <mesh position={p} rotation={[0, 0, Math.PI / 2]} material={material}><cylinderGeometry args={[r, r, len, 20]} /></mesh>;
}

const overlaySolid = new THREE.MeshStandardMaterial({ color: BRICK, emissive: BRICK, emissiveIntensity: 0.35, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 });
const overlayXray = new THREE.MeshBasicMaterial({ color: BRICK, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false });
const volumeMat = new THREE.MeshBasicMaterial({ color: BRICK, transparent: true, opacity: 0.08, depthTest: false, depthWrite: false });
const edgeMat = new THREE.LineBasicMaterial({ color: BRICK, transparent: true, opacity: 0.9, depthTest: false });

function Volume({ x, y, z }: { x: [number, number]; y: [number, number]; z: [number, number] }) {
  const geo = useMemo(() => new THREE.BoxGeometry(x[1] - x[0], z[1] - z[0], y[1] - y[0]), [x, y, z]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  const p = W((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2);
  return <group position={p}>
    <mesh geometry={geo} material={volumeMat} renderOrder={10} raycast={() => null} />
    <lineSegments geometry={edges} material={edgeMat} renderOrder={11} raycast={() => null} />
  </group>;
}

export interface HouseProps {
  level: LevelKey | 'all';
  explode: boolean;
  showGrid: boolean;
  zone?: Zone | null;
  selectedRoom?: string | null;
  onPickRoom?: (id: string | null) => void;
  showRoomLabels?: boolean;
  compact?: boolean;
  resetKey?: number;
  /** Trang Tiến độ: khối chưa dựng (false) vẽ mờ — xem nhà theo từng đợt */
  isBuilt?: (b: Box) => boolean;
  /** Trang Phương án A/B: danh sách khối thay thế (vd lan can sắt), màu vật liệu, màu gạch nền từng phòng, tô vùng nhẹ (không che vật liệu) */
  boxes?: Box[];
  matColors?: Partial<Record<Mat, string>>;
  roomTints?: Record<string, string>;
  zoneSoft?: boolean;
  /** A8 — trang Mô hình 3D: kiểu sa bàn, ban đêm, xem mặt bằng tầng (nhấc mái), hàm chụp ảnh PNG */
  diorama?: boolean;
  night?: boolean;
  plan?: LevelKey | null;
  captureRef?: React.MutableRefObject<CaptureFn | null>;
}
export type CaptureFn = (w: number, h: number) => Promise<Blob | null>;

const ghostMat = new THREE.MeshBasicMaterial({ color: '#8a9bb0', transparent: true, opacity: 0.07, depthWrite: false });
const roomFloorMat = new THREE.MeshStandardMaterial({ color: '#e9e2d6', transparent: true, opacity: 0.001, depthWrite: false });
const roomSelMat = new THREE.MeshStandardMaterial({ color: BRICK, emissive: BRICK, emissiveIntensity: 0.3, transparent: true, opacity: 0.9 });
const overlaySoft = new THREE.MeshBasicMaterial({ color: BRICK, transparent: true, opacity: 0.1, depthTest: false, depthWrite: false });
const tintMats = new Map<string, THREE.MeshStandardMaterial>();
const tintMat = (c: string) => { let m = tintMats.get(c); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.05 }); tintMats.set(c, m); } return m; };

function roomFloorZ(r: Room) { return LEVEL_BASE[r.level] + (r.level === 'T1' && r.kind === 'outdoor' ? -0.03 : 0.02); }

function House({ level, explode, showGrid, zone, selectedRoom, onPickRoom, showRoomLabels, isBuilt, boxes, matColors, roomTints, zoneSoft, diorama, plan }: HouseProps) {
  const { invalidate } = useThree();
  const mats = useMemo(() => Object.fromEntries(Object.entries(MAT_DEF).map(([k, v]) => [k, new THREE.MeshStandardMaterial(v)])) as Record<Mat, THREE.MeshStandardMaterial>, []);
  const list = boxes ?? BOXES;
  const colorKey = JSON.stringify(matColors ?? {});
  // A8: bản sao trong suốt để các tầng trên bay lên rồi mờ dần khi xem mặt bằng
  const fade = useMemo(() => Object.fromEntries(Object.entries(mats).map(([k, m]) => { const c = m.clone(); c.transparent = true; c.depthWrite = false; return [k, c]; })) as Record<Mat, THREE.MeshStandardMaterial>, [mats]);
  useEffect(() => { for (const [k, m] of Object.entries(mats)) { m.color.set(matColors?.[k as Mat] ?? (MAT_DEF[k as Mat].color as string)); fade[k as Mat].color.copy(m.color); } invalidate(); }, [colorKey, mats, fade, invalidate]); // eslint-disable-line react-hooks/exhaustive-deps
  // Xem mặt bằng: giữ tầng đang xem tới khi chuyển cảnh về xong
  const [activePlan, setActivePlan] = useState<LevelKey | null>(plan ?? null);
  useEffect(() => { if (plan) setActivePlan(plan); }, [plan]);
  const upperRefs = useRef<(THREE.Group | null)[]>([]);
  const warm = useMemo(() => new THREE.Color('#ffb867'), []);
  useFrame(() => {
    if (!diorama) return;
    const n = ease(anim.night), g = mats.glass;
    g.emissive.copy(warm); g.emissiveIntensity = n * 1.5; g.opacity = 0.35 + n * 0.5;
    const e = ease(anim.plan);
    upperRefs.current.forEach(gr => { if (!gr) return; gr.position.y = e * 7; gr.visible = e < 0.995; });
    for (const [k, m] of Object.entries(fade)) m.opacity = (1 - e) * ((MAT_DEF[k as Mat].opacity as number | undefined) ?? 1);
    if (!plan && activePlan && anim.plan <= 0) setActivePlan(null);
  });
  const planIdx = activePlan ? LEVEL_KEYS.indexOf(activePlan) : -1;
  /** Tầng đang xem mặt bằng: cắt mọi khối ở +1,2 m so với sàn tầng, thêm nắp trắng trên đầu tường */
  const cut = useMemo(() => {
    if (!activePlan) return null;
    const zc = LEVEL_BASE[activePlan] + CUT, g: Record<string, Box[]> = {}, caps: Box[] = [];
    for (const b of list) {
      if (b.lv !== activePlan || b.cyl || b.z[0] >= zc) continue;
      if (isBuilt && !isBuilt(b)) continue;
      const clipped = b.z[1] > zc + 1e-6;
      (g[b.mat] ??= []).push(clipped ? { ...b, z: [b.z[0], zc] } : b);
      if (clipped && CAP_MATS.has(b.mat)) caps.push({ ...b, z: [zc - 0.002, zc + 0.006] });
    }
    return { g, caps };
  }, [activePlan, list, isBuilt]);
  const { groups, ghosts, cyls } = useMemo(() => {
    const g: Record<string, Record<string, Box[]>> = {}, gh: Record<string, Box[]> = {};
    for (const b of list) {
      if (isBuilt && !isBuilt(b)) { if (!isFurniture(b)) (gh[b.lv] ??= []).push(b); continue; }
      if (b.cyl) continue;
      ((g[b.lv] ??= {})[b.mat] ??= []).push(b);
    }
    return { groups: g, ghosts: gh, cyls: list.filter(b => b.cyl && (!isBuilt || isBuilt(b))) };
  }, [isBuilt, list]);
  const visibleIdx = activePlan || level === 'all' ? 3 : LEVEL_KEYS.indexOf(level);
  const foundationVisible = !!zone?.showFoundation;
  useEffect(() => { invalidate(); }, [level, explode, zone, selectedRoom, showGrid, isBuilt, list, roomTints, activePlan, invalidate]);

  const block = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); };
  const pick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return; // kéo xoay không tính là chạm
    onPickRoom?.(selectedRoom === id ? null : id);
  };

  return (
    <group>
      {/* nền đất / vỉa hè (sa bàn có đế riêng) */}
      {!diorama && <><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, LEVEL_Z.T1 - 0.26, 0]} receiveShadow onClick={onPickRoom ? (e) => { if (e.delta <= 6) onPickRoom(null); } : undefined}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#dcd6cb" transparent opacity={foundationVisible ? 0.25 : 1} depthWrite={!foundationVisible} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.255, -10 - 2]} raycast={() => null}>
        <planeGeometry args={[60, 4]} /><meshStandardMaterial color="#bdb6aa" transparent opacity={foundationVisible ? 0.25 : 1} />
      </mesh></>}
      {LEVEL_KEYS.map((lv, idx) => {
        const visible = idx <= visibleIdx;
        const dy = explode ? idx * EXPLODE_GAP : 0;
        const g = groups[lv] ?? {};
        const zParts = zone?.parts.filter(b => b.lv === lv && !b.cyl) ?? [];
        const lvRooms = rooms.filter(r => r.level === lv);
        const isPlan = activePlan === lv, upper = planIdx >= 0 && idx > planIdx;
        const gg = isPlan && cut ? cut.g : g, mset = upper ? fade : mats;
        return (
          <group key={lv} position={[0, dy, 0]} visible={visible}>
            <group ref={el => { upperRefs.current[idx] = upper ? el : null; if (!upper && el) el.position.y = 0, el.visible = true; }} onClick={onPickRoom ? block : undefined}>
              {Object.entries(gg).map(([mat, boxes]) => <Instanced key={mat + (isPlan ? ':cut' : '')} boxes={boxes} material={mset[mat as Mat]} renderOrder={upper ? 6 : mat === 'glass' || mat === 'poly' ? 2 : 0} />)}
              {isPlan && cut && <Instanced boxes={cut.caps} material={capMat} />}
              {!isPlan && cyls.filter(b => b.lv === lv).map((b, i) => <Cyl key={i} b={b} material={mset[b.mat]} />)}
              {ghosts[lv] && <Instanced boxes={ghosts[lv]} material={ghostMat} renderOrder={3} />}
            </group>
            {/* sàn phòng chạm được */}
            {visible && !upper && lvRooms.map(r => {
              const sel = selectedRoom === r.id || (!zoneSoft && zone?.rooms.some(z => z.id === r.id));
              const tint = roomTints?.[r.id];
              const z = roomFloorZ(r);
              if (isPlan) return <mesh key={r.id + ':plan'} position={W((r.x[0] + r.x[1]) / 2, (r.y[0] + r.y[1]) / 2, z + 0.012)} geometry={floorGeometry(r)} material={sel ? roomSelMat : floorMaterial(r, tint)}
                onClick={onPickRoom ? pick(r.id) : undefined} />;
              return <mesh key={r.id} position={W((r.x[0] + r.x[1]) / 2, (r.y[0] + r.y[1]) / 2, z + 0.01)} material={sel ? roomSelMat : tint ? tintMat(tint) : roomFloorMat}
                onClick={onPickRoom ? pick(r.id) : undefined}>
                <boxGeometry args={[r.x[1] - r.x[0], 0.02, r.y[1] - r.y[0]]} />
              </mesh>;
            })}
            {/* vùng tô từ trang Dự toán */}
            {zParts.length > 0 && (zoneSoft
              ? <Instanced boxes={zParts} material={overlaySoft} pad={0.03} renderOrder={12} />
              : <><Instanced boxes={zParts} material={overlaySolid} pad={0.03} renderOrder={5} /><Instanced boxes={zParts} material={overlayXray} pad={0.03} renderOrder={12} /></>)}
            {zone?.rooms.filter(r => r.level === lv && !(zoneSoft && roomTints?.[r.id])).map(r => <Volume key={r.id} x={r.x} y={r.y} z={[roomFloorZ(r), roomFloorZ(r) + (lv === 'Mai' ? 0.8 : 2.4)]} />)}
            {zone?.volumes.filter(v => v.lv === lv).map((v, i) => <Volume key={i} {...v} />)}
            {/* nhãn phòng */}
            {visible && !upper && (showRoomLabels || selectedRoom || isPlan) && lvRooms.map(r => {
              const isSel = selectedRoom === r.id;
              if (!isSel && !(isPlan || (showRoomLabels && !activePlan && level === lv))) return null;
              const area = r.areaLabel_m2 ?? (r.x[1] - r.x[0]) * (r.y[1] - r.y[0]);
              const ly = r.kind === 'stair' ? r.y[0] + 0.7 : (r.y[0] + r.y[1]) / 2; // nhãn cầu thang đặt đầu thang, không đè nhãn phòng bên
              return <Html key={r.id} position={W((r.x[0] + r.x[1]) / 2, ly, roomFloorZ(r) + 0.3)} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                <div className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-medium shadow ${isSel ? 'bg-brick text-white' : 'bg-white/90 text-navy'}`}>
                  {r.name}{isSel && <> · {r.areaLabel_m2 ? '' : '≈'}{num(area, 1)} m²</>}
                </div>
              </Html>;
            })}
          </group>
        );
      })}
      {showGrid && <GridAxes />}
    </group>
  );
}

const gridMat = new THREE.MeshBasicMaterial({ color: '#1F3A5F', transparent: true, opacity: 0.7, depthTest: false });
function GridAxes() {
  const ys = ['1', '2', '3', '4', '5'];
  return <group>
    {ys.map(k => <group key={k}>
      <mesh position={W(2.5, AXIS[k], 0.03)} material={gridMat} renderOrder={20}><boxGeometry args={[7, 0.01, 0.03]} /></mesh>
      <Html position={W(-1.0, AXIS[k], 0.05)} center style={{ pointerEvents: 'none' }}><span className="grid-bubble">{k}</span></Html>
    </group>)}
    {[0.1, 4.9].map((x, i) => <group key={x}>
      <mesh position={W(x, 10, 0.03)} material={gridMat} renderOrder={20}><boxGeometry args={[0.03, 0.01, 22]} /></mesh>
      <Html position={W(x, -1.2, 0.05)} center style={{ pointerEvents: 'none' }}><span className="grid-bubble">{i ? 'B' : 'A'}</span></Html>
    </group>)}
    {([['±0.000', LEVEL_Z.T1], [`+${LEVEL_Z.T2.toFixed(3)}`, LEVEL_Z.T2], [`+${LEVEL_Z.Tum.toFixed(3)}`, LEVEL_Z.Tum], [`+${LEVEL_Z.Mai.toFixed(3)}`, LEVEL_Z.Mai], [`+${LEVEL_Z.Top.toFixed(3)}`, LEVEL_Z.Top]] as [string, number][]).map(([t, z]) =>
      <Html key={t} position={W(5.6, 0.2, z)} style={{ pointerEvents: 'none' }}><span className="level-tag">{t.replace('.', ',')}</span></Html>)}
  </group>;
}

/** Máy quay: theo tầng / theo vùng tô / sa bàn / mặt bằng nhìn từ trên xuống */
function Rig({ level, explode, zone, controls, compact, resetKey, diorama, plan }: { level: LevelKey | 'all'; explode: boolean; zone?: Zone | null; controls: React.RefObject<CameraControls | null>; compact?: boolean; resetKey?: number; diorama?: boolean; plan?: LevelKey | null }) {
  const { size } = useThree();
  const portrait = size.height > size.width * 1.05;
  useEffect(() => {
    const c = controls.current; if (!c) return;
    const dist = (portrait ? (diorama ? 1.3 : 1.55) : 1) * (compact ? 1.1 : 1);
    if (plan) {
      // nhìn thẳng từ trên xuống: điện thoại dọc → lô chạy dọc màn hình (mặt tiền ở dưới); màn ngang → mặt tiền bên trái
      const z = LEVEL_BASE[plan] + CUT * 0.5, t = Math.tan((40 * Math.PI) / 360), a = size.width / size.height;
      const L = 21.5 / 2, Wd = 6.4 / 2;
      const d = portrait ? Math.max(L / t, Wd / (t * a)) : Math.max(Wd / t, L / (t * a));
      if (portrait) void c.setLookAt(0, z + d, -0.01 * d, 0, z, 0, true);
      else void c.setLookAt(-0.01 * d, z + d, 0, 0, z, 0, true);
      return;
    }
    if (zone?.bbox) {
      const lvOf = (v: { lv: LevelKey }) => LEVEL_KEYS.indexOf(v.lv);
      const items = [...zone.parts, ...zone.volumes, ...zone.rooms.map(r => ({ lv: r.level }))];
      const maxIdx = Math.max(0, ...items.map(lvOf));
      const dy = explode ? maxIdx * EXPLODE_GAP : 0;
      const { min, max } = zone.bbox;
      const box = new THREE.Box3(W(min[0], min[1], min[2]), W(max[0], max[1], max[2] + dy));
      box.expandByScalar(0.4);
      // nhìn từ phía trước-trái (mặt tiền ở Z âm), khoảng cách vừa khung bao theo cả hai chiều màn hình
      const center = box.getCenter(new THREE.Vector3());
      const radius = box.getSize(new THREE.Vector3()).length() / 2;
      const vfov = (40 * Math.PI) / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height));
      const d = Math.max(4, (radius / Math.sin(Math.min(vfov, hfov) / 2)) * 0.95);
      const az = Math.PI + 0.6, pol = 0.95;
      const eye = center.clone().add(new THREE.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az)).multiplyScalar(d));
      void c.setLookAt(eye.x, eye.y, eye.z, center.x, center.y, center.z, true);
      return;
    }
    if (level === 'all') {
      const h = explode ? 9 : 6;
      if (diorama) void c.setLookAt(-25 * dist, 19 * dist + (explode ? 4 : 0), -38 * dist, 0.5, explode ? 5 : 1.6, -4, true);
      else void c.setLookAt(-15 * dist, 13 * dist + (explode ? 4 : 0), -24 * dist, 0, h, 0, true);
    } else {
      const idx = LEVEL_KEYS.indexOf(level);
      const z = LEVEL_BASE[level] + (explode ? idx * EXPLODE_GAP : 0);
      void c.setLookAt(-6 * dist, z + 13 * dist, -13 * dist, 0, z, 0.5, true);
    }
  }, [level, explode, zone, controls, portrait, compact, resetKey, size.width, size.height, diorama, plan]);
  return null;
}

/** Chạy chuyển cảnh ngày/đêm + mặt bằng (≈ 0,6 s); đứng yên thì không xin vẽ khung */
function Animator({ night, plan }: { night: boolean; plan: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => { anim.nightTarget = night ? 1 : 0; anim.planTarget = plan ? 1 : 0; invalidate(); }, [night, plan, invalidate]);
  useFrame((_, dt) => {
    let moving = false;
    for (const k of ['night', 'plan'] as const) {
      const v = anim[k], t = anim[`${k}Target`];
      if (v === t) continue;
      const step = Math.min(dt, 0.1) / SC.transition_s;
      anim[k] = t > v ? Math.min(t, v + step) : Math.max(t, v - step); moving = true;
    }
    if (moving) invalidate();
  });
  return null;
}

/** Chụp ảnh sa bàn: vẽ lại 1 khung ở cỡ w × h (giữ khung nhìn ngang hiện tại), thêm logo NEW HOUSE ở góc */
function Capture({ captureRef, plan }: { captureRef?: React.MutableRefObject<CaptureFn | null>; plan?: LevelKey | null }) {
  const { gl, scene, camera, size, invalidate } = useThree();
  useEffect(() => {
    if (!captureRef) return;
    captureRef.current = async (w, h) => {
      const cam = camera as THREE.PerspectiveCamera;
      const old = { pr: gl.getPixelRatio(), fov: cam.fov, aspect: cam.aspect };
      const a = w / h;
      if (a < old.aspect) { const hf = 2 * Math.atan(Math.tan((old.fov * Math.PI) / 360) * old.aspect); cam.fov = (360 / Math.PI) * Math.atan(Math.tan(hf / 2) / a); }
      cam.aspect = a; cam.updateProjectionMatrix();
      gl.setPixelRatio(1); gl.setSize(w, h, false);
      gl.render(scene, cam);
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      const g = out.getContext('2d')!; g.drawImage(gl.domElement, 0, 0, w, h);
      // mặt bằng: vẽ nhãn tên phòng (nhãn trên màn hình là HTML nên không có trong ảnh WebGL)
      if (plan) {
        const s = Math.min(w, h) / 1080;
        g.font = `600 ${22 * s}px "Be Vietnam Pro", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const r of rooms.filter(r => r.level === plan)) {
          const ly = r.kind === 'stair' ? r.y[0] + 0.7 : (r.y[0] + r.y[1]) / 2;
          const v = W((r.x[0] + r.x[1]) / 2, ly, roomFloorZ(r) + 0.3).project(cam);
          const px = (v.x + 1) / 2 * w, py = (1 - v.y) / 2 * h, tw = g.measureText(r.name).width + 20 * s, th = 36 * s;
          g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(px - tw / 2, py - th / 2, tw, th, 8 * s); g.fill();
          g.fillStyle = '#1F3A5F'; g.fillText(r.name, px, py + 1);
        }
        g.textAlign = 'left';
      }
      gl.setPixelRatio(old.pr); gl.setSize(size.width, size.height, false);
      cam.fov = old.fov; cam.aspect = old.aspect; cam.updateProjectionMatrix(); invalidate();
      await drawLogo(g, w, h);
      return new Promise<Blob | null>(res => out.toBlob(res, 'image/png'));
    };
    return () => { captureRef.current = null; };
  }, [captureRef, gl, scene, camera, size, invalidate, plan]);
  return null;
}

async function drawLogo(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = Math.min(w, h) / 1080, pad = 36 * s, bh = 76 * s;
  const icon = await new Promise<HTMLImageElement | null>(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `${import.meta.env.BASE_URL}brand/newhouse-icon.svg`; });
  g.font = `700 ${30 * s}px "Be Vietnam Pro", system-ui, sans-serif`;
  const tw = g.measureText(SC.snapshot.logo).width, bw = tw + bh + 28 * s;
  const x = w - pad - bw, y = h - pad - bh;
  g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.roundRect(x, y, bw, bh, 14 * s); g.fill();
  if (icon) g.drawImage(icon, x + 12 * s, y + 12 * s, bh - 24 * s, bh - 24 * s);
  g.fillStyle = '#1F3A5F'; g.textBaseline = 'middle'; g.fillText(SC.snapshot.logo, x + bh + 4 * s, y + bh / 2 + 1);
  g.font = `500 ${17 * s}px "Be Vietnam Pro", system-ui, sans-serif`; g.textAlign = 'left';
  const cw = g.measureText(SC.snapshot.caption).width + 24 * s, chh = 34 * s;
  g.fillStyle = 'rgba(31,58,95,.72)'; g.beginPath(); g.roundRect(pad, h - pad - bh / 2 - chh / 2, cw, chh, chh / 2); g.fill();
  g.fillStyle = '#ffffff'; g.fillText(SC.snapshot.caption, pad + 12 * s, h - pad - bh / 2 + 1);
}

export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function HouseCanvas(props: HouseProps & { className?: string }) {
  const controls = useRef<CameraControls>(null);
  // Phối màu đang chọn (colorSchemes): làm nền, prop của trang (vd lan can sắt A/B) đè lên; trang Tiến độ không tô sàn phòng (sàn chưa lát)
  const schemeId = useSchemeId();
  const look = schemeLook(schemeId);
  const matColors = useMemo(() => ({ ...look.mats, ...props.matColors }), [look, props.matColors]);
  const roomTints = useMemo(() => (props.isBuilt ? props.roomTints : { ...look.rooms, ...props.roomTints }), [look, props.roomTints, props.isBuilt]);
  // T1: máy yếu (≤ 4 nhân hoặc ≤ 4 GB RAM) giới hạn độ phân giải 1,5× — giảm ~44% điểm ảnh phải vẽ so với 2×
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  const [dpr, setDpr] = useState(Math.min(lowEnd ? 1.5 : 2, window.devicePixelRatio || 1));
  const [ok] = useState(hasWebGL);
  // vào trang: đặt sẵn trạng thái (không chạy chuyển cảnh lúc mở)
  useState(() => { anim.night = anim.nightTarget = props.night ? 1 : 0; anim.plan = anim.planTarget = props.plan ? 1 : 0; return 0; });
  if (!ok) return <div className={`grid place-items-center bg-beige/60 p-6 text-center text-sm text-navy ${props.className ?? ''}`}>Thiết bị này không hỗ trợ WebGL nên không hiện được mô hình 3D. Anh/chị vẫn xem đầy đủ số liệu bên dưới.</div>;
  return (
    <div className={props.className} style={{ touchAction: 'none' }}>
      <Canvas frameloop="demand" dpr={dpr} camera={{ position: [-15, 13, -24], fov: 40, near: 0.1, far: props.diorama ? 500 : 300 }} gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => props.onPickRoom?.(null)}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        {props.diorama && <Animator night={!!props.night} plan={!!props.plan} />}
        <StudioLights diorama={!!props.diorama} />
        <House {...props} matColors={matColors} roomTints={roomTints} />
        {props.diorama && <Diorama plan={!!props.plan} />}
        {props.diorama
          ? <ContactShadows frames={1} position={[0, -0.235, -6]} scale={[18, 38]} blur={2.2} opacity={0.4} far={14} resolution={512} />
          : <ContactShadows frames={1} position={[0, -0.25, 0]} scale={40} blur={2.4} opacity={0.35} far={14} />}
        <CameraControls ref={controls} makeDefault minDistance={3} maxDistance={props.diorama ? 110 : 70} maxPolarAngle={Math.PI * 0.49} dollyToCursor />
        <Rig level={props.level} explode={props.explode} zone={props.zone} controls={controls} compact={props.compact} resetKey={props.resetKey} diorama={props.diorama} plan={props.plan} />
        <Capture captureRef={props.captureRef} plan={props.plan} />
      </Canvas>
    </div>
  );
}
