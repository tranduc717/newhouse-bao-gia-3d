import { project, rooms } from '../data/project';
import type { LevelKey } from '../data/types';
import { num, vnd } from '../lib/format';
import { Card, KV, PageHead } from '../components/Ui';
import Icon from '../components/Icon';

const LV: { k: LevelKey; label: string; z: number }[] = [
  { k: 'T1', label: 'Tầng 1', z: project.building.levels.cot_0_m }, { k: 'T2', label: 'Tầng 2', z: project.building.levels.san_tang2_m },
  { k: 'Tum', label: 'Tầng tum', z: project.building.levels.san_tum_m }, { k: 'Mai', label: 'Mái', z: project.building.levels.san_mai_m },
];
const KIND: Record<string, string> = { room: 'phòng', wet: 'WC', outdoor: 'ngoài trời', stair: 'thang' };
const area = (r: typeof rooms[number]) => r.areaLabel_m2 ?? (r.x[1] - r.x[0]) * (r.y[1] - r.y[0]);
const z = (v: number) => (v === 0 ? '±0,000' : `${v > 0 ? '+' : ''}${v.toFixed(3).replace('.', ',')}`);

export default function SitePage() {
  const s = project.site, b = project.building, fa = b.floorAreas_m2;
  const spans = b.grid.spansLong_mm;
  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Công trình" sub={`${b.type} · ${b.grade} · ${s.address}`} />

    <section className="grid gap-3 sm:grid-cols-2">
      <Card title="Lô đất">
        <div className="space-y-1.5 text-sm">
          <KV k="Địa chỉ" v={<span className="font-normal">{s.address}</span>} />
          <KV k="Kích thước" v={`${s.lotWidth_m} × ${s.lotDepth_m} m = ${s.lotArea_m2} m²`} />
          <KV k="Mặt tiền" v={<span className="font-normal">{s.frontRoad}</span>} />
          <KV k="Thửa · tờ · lô" v={`${s.parcel.thuaDat} · ${s.parcel.toBanDo} · ${s.parcel.lo}`} sub="đã ẩn (trang mẫu công khai)" />
          <KV k="Khu vực giá Đà Nẵng" v={s.priceZone} sub="dùng cho dự toán theo định mức" />
        </div>
      </Card>
      <Card title="Quy mô">
        <div className="space-y-1.5 text-sm">
          <KV k="Số tầng" v="2 tầng + tum + sân mái" />
          <KV k="Diện tích sàn" v={`${b.totalFloorArea_m2} m²`} sub={`T1 ${fa.tang1} · T2 ${fa.tang2} · Tum ${fa.tum} m²`} />
          <KV k="Móng (tính thêm)" v={`${num(fa.foundation, 1)} m²`} sub={b.foundation} />
          <KV k="Chiều cao" v={`${num(b.levels.totalHeight_m, 1)} m`} sub="đỉnh tường bao mái +11,900" />
          <KV k="Kết cấu" v={<span className="font-normal">BT {b.concrete}</span>} sub={`Thép ${b.rebar}`} />
          <KV k="Phòng vệ sinh" v={b.wc} />
        </div>
      </Card>
    </section>

    <Card title="Cao độ & lưới trục" sub={b.levels.note}>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-1 text-sm">
          {[...LV].reverse().map(l => <KV key={l.k} k={l.label} v={z(l.z)} />)}
          <KV k="Sân trước" v={z(b.levels.sanTruoc_m)} />
          <KV k="Vỉa hè" v={z(b.levels.viaHe_m)} />
        </div>
        <div>
          <div className="mb-1 text-[12px] text-navy/60">Nhịp theo chiều sâu lô (mm) — tổng {vnd(spans.reduce((a, x) => a + x, 0))}</div>
          <div className="flex h-9 overflow-hidden rounded-lg border border-navy/35 text-[11px]">
            {spans.map((w, i) => <div key={i} className={`num grid place-items-center border-r border-white/60 last:border-0 ${i === 0 || i === spans.length - 1 ? 'bg-beige text-navy/70' : 'bg-navy/80 text-white'}`} style={{ width: `${(w / 20000) * 100}%` }}><span className={i === 0 || i === spans.length - 1 ? 'hidden sm:inline' : ''}>{vnd(w)}</span></div>)}
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-navy/50"><span>chỉ giới mặt tiền</span><span>trục 1 → 5</span><span>ranh sau</span></div>
          <p className="mt-2 text-[12px] text-navy/55">{b.grid.spansLongNote} Trục phụ {b.grid.auxAxes[0].name}: {b.grid.auxAxes[0].note}.</p>
        </div>
      </div>
    </Card>

    <Card title="Các phòng" right={<a href="#sa-ban?anh=mb1-tang-1" className="text-xs font-medium text-brick">Xem trên mặt bằng →</a>} sub={b.rooms.note.split('areaLabel_m2')[0]}>
      <div className="grid gap-3 md:grid-cols-2">
        {LV.map(l => {
          const rs = rooms.filter(r => r.level === l.k);
          return <div key={l.k} className="rounded-xl border border-navy/25">
            <div className="flex items-baseline justify-between bg-beige/50 px-3 py-1.5 text-xs font-semibold text-navy"><span>{l.label} <span className="num font-normal text-navy/50">{z(l.z)}</span></span><span className="num font-normal text-navy/60">{rs.length} không gian</span></div>
            <ul className="divide-y divide-navy/15 text-sm">
              {rs.map(r => <li key={r.id} className="flex items-baseline justify-between gap-2 px-3 py-1.5">
                <span className="text-navy">{r.name} <span className="text-[11px] text-navy/45">{KIND[r.kind]}</span>{r.detail && <span className="block text-[12px] text-navy/50">{r.detail}</span>}</span>
                <span className="num whitespace-nowrap text-xs text-navy/70">{r.areaLabel_m2 ? '' : '≈ '}{num(area(r), 1)} m²</span>
              </li>)}
            </ul>
          </div>;
        })}
      </div>
      <p className="mt-2 text-[12px] text-navy/50">Diện tích “≈” tính theo khung lưới trục (gồm tường), số không có “≈” ghi trên bản vẽ.</p>
    </Card>

    <Card title="Phạm vi thi công trong giá" sub="Theo hợp đồng trọn gói — chi tiết từng loại hợp đồng ở trang Hợp đồng">
      <div className="grid gap-4 md:grid-cols-2">
        <ul className="space-y-1 text-[14px] text-navy/85">{project.scope.included.map(t => <li key={t} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{t}</li>)}</ul>
        <ul className="space-y-1 text-[14px] text-navy/70">{project.scope.excluded.map(t => <li key={t} className="flex gap-2"><Icon name="close" className="mt-0.5 size-4 shrink-0 text-navy/35" />{t}</li>)}</ul>
      </div>
    </Card>
  </div>;
}
