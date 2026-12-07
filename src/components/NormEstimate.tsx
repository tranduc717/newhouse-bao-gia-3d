import { project } from '../data/project';
import { norm, normHistory, normMatches, sectionName } from '../lib/norm';
import { ddmmyyyy, num, signed, signedTr, trieu, vnd } from '../lib/format';

const t = norm.tong;
const pct = (x: number, d = 1) => `${num(x * 100, d)}%`;

/** Hai thanh so sánh: giá HĐ trọn gói ↔ Gxd + dự phòng theo định mức */
function Bars() {
  const max = Math.max(t.hopDong, t.Gxd_duPhong);
  const rows = [
    { k: 'Giá hợp đồng trọn gói', v: t.hopDong, c: 'bg-navy', s: 'chưa VAT' },
    { k: 'Định mức: chi phí xây dựng + dự phòng', v: t.Gxd_duPhong, c: 'bg-brick', s: `${pct(t.tyLe_Gxd_duPhong_vs_HD)} giá HĐ` },
  ];
  return <div className="space-y-2">
    {rows.map(r => <div key={r.k}>
      <div className="flex items-baseline justify-between gap-2 text-[13px]"><span className="text-navy/80">{r.k}</span><b className="num whitespace-nowrap text-navy">{trieu(r.v)}</b></div>
      <div className="mt-1 h-2 rounded-full bg-beige"><div className={`h-full rounded-full ${r.c}`} style={{ width: `${(r.v / max) * 100}%` }} /></div>
      <div className="num mt-0.5 text-right text-[10.5px] text-navy/50">{vnd(r.v)} đ · {r.s}</div>
    </div>)}
    <div className="flex items-baseline justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-[13px] text-emerald-800">
      <span>Định mức thấp hơn giá HĐ</span><b className="num whitespace-nowrap">{signedTr(t.chenh_Gxd_duPhong_vs_HD)} ({pct(t.tyLe_Gxd_duPhong_vs_HD - 1)})</b>
    </div>
  </div>;
}

/** So từng mục B–F: thành tiền HĐ ↔ GXDTT định mức */
function BySection() {
  return <div>
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 border-b border-navy/10 pb-1 text-[10.5px] font-medium text-navy/50 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
      <span>Mục</span><span className="text-right">Hợp đồng</span><span className="text-right">Định mức</span><span className="hidden text-right sm:block">Chênh</span>
    </div>
    {norm.soHopDong.map(r => <div key={r.muc} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-x-3 border-b border-navy/5 py-1.5 text-[12.5px] last:border-0 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
      <span className="min-w-0 text-navy"><b>{r.muc}.</b> {sectionName(r.muc)}
        <span className={`num block text-[10.5px] sm:hidden ${r.chenh < 0 ? 'text-emerald-700' : 'text-brick'}`}>chênh {signedTr(r.chenh)} ({r.tyLe > 0 ? '+' : ''}{pct(r.tyLe)})</span></span>
      <span className="num text-right text-navy/80">{trieu(r.hd)}</span>
      <span className="num text-right font-semibold text-navy">{trieu(r.gxdtt)}</span>
      <span className={`num hidden text-right sm:block ${r.chenh < 0 ? 'text-emerald-700' : 'text-brick'}`}>{signedTr(r.chenh)} <span className="text-[10.5px]">({r.tyLe > 0 ? '+' : ''}{pct(r.tyLe)})</span></span>
    </div>)}
    <p className="mt-1.5 text-[10.5px] leading-snug text-navy/55">Định mức từng mục = chi phí trực tiếp (vật liệu, nhân công, máy theo định mức; hạng mục báo giá theo đơn giá HĐ) + chi phí chung + thu nhập chịu thuế tính trước — chưa gồm nhà tạm, dự phòng, VAT. Mục E, F, cửa, lan can, Conwood, máy NLMT, bơm lấy theo đơn giá hợp đồng nên chênh chỉ do chi phí chung.</p>
  </div>;
}

const STEPS: [string, number, string?][] = [
  ['Vật liệu (VL)', t.VL], ['Nhân công (NC — QĐ 1394)', t.NC], ['Máy thi công (M — QĐ 1393)', t.M],
  ['Hạng mục lấy theo báo giá / đơn giá HĐ', t.T_baoGia],
  ['Chi phí chung', t.C], ['Công việc không xác định KL từ thiết kế', t.TT], ['Thu nhập chịu thuế tính trước', t.TL],
  ['= Chi phí xây dựng trước thuế (GXDTT)', t.GXDTT, 'b'], ['Nhà tạm để ở và điều hành thi công', t.nhaTam],
  ['= Chi phí xây dựng Gxd (chưa VAT)', t.Gxd, 'b'], ['Dự phòng (khối lượng 3% + trượt giá) phần chi phí xây dựng', t.Gxd_duPhong - t.Gxd],
  ['= Gxd + dự phòng — so với giá HĐ', t.Gxd_duPhong, 'h'],
];

export default function NormEstimate({ compact = false }: { compact?: boolean }) {
  if (!project.settings.showNormEstimate) return null;
  return <section className="card overflow-hidden" aria-labelledby="norm-title">
    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="chip bg-sky-50 text-sky-800">Tham khảo · {norm.tinh} khu vực {norm.khuVuc}</span>
          <h2 id="norm-title" className="mt-1.5 font-semibold text-navy">{norm.hienThi.tieuDe}</h2>
        </div>
        {!normMatches && <span className="chip bg-red-50 text-red-700">⚠ Số D3 không khớp giá HĐ / tiểu mục</span>}
      </div>
      <Bars />
      <p className="text-[12.5px] leading-relaxed text-navy/80">{norm.hienThi.cau}</p>
      {compact
        ? <a href="#du-toan" className="inline-block text-xs font-medium text-brick">So từng mục B–F, cách tính, giả định →</a>
        : <>
          <BySection />
          <details className="rounded-lg bg-beige/50 p-2.5 text-[12.5px]">
            <summary className="cursor-pointer font-medium text-navy">Cách tính (TT 36/2026, PL III)</summary>
            <ul className="mt-2 space-y-0.5">{STEPS.map(([k, v, w]) => <li key={k} className={`flex justify-between gap-3 ${w ? 'border-t border-navy/10 pt-0.5 font-semibold text-navy' : 'text-navy/75'} ${w === 'h' ? 'text-brick' : ''}`}>
              <span>{k}</span><span className="num whitespace-nowrap">{vnd(v)}</span></li>)}</ul>
            <p className="mt-2 text-[11px] text-navy/60">Thêm quản lý dự án {trieu(t.QLDA)} + tư vấn {trieu(t.tuVan)} (thiết kế cấp IV {trieu(t.thietKeCapIV)}) + dự phòng cả tổng mức (khối lượng {trieu(t.duPhongKL)}, trượt giá {trieu(t.duPhongTruotGia)}) → tổng mức theo định mức đầy đủ (GXDCT) <b className="num">{trieu(t.GXDCT)}</b>. Các khoản này thuộc chi phí của chủ đầu tư theo định mức, không nằm trong giá thi công; NEW HOUSE miễn phí thiết kế (mục A). Dự phòng trượt giá theo chỉ số {num(norm.thamSo.chiSoNam, 4)} — {norm.thamSo.chiSoNamNguon}.</p>
          </details>
          <details className="rounded-lg bg-beige/50 p-2.5 text-[12.5px]">
            <summary className="cursor-pointer font-medium text-navy">Chi phí trực tiếp theo nhóm công tác</summary>
            <ul className="mt-2 space-y-1">{norm.nhom.map(n => <li key={n.nhom}>
              <div className="flex justify-between gap-2 text-navy/80"><span>{n.nhom}. {n.ten} <span className="text-navy/45">· {n.dong} dòng</span></span><span className="num whitespace-nowrap">{trieu(n.T)}</span></div>
              <div className="mt-0.5 h-1 rounded-full bg-white"><div className="h-full rounded-full bg-navy/60" style={{ width: `${(n.T / Math.max(...norm.nhom.map(x => x.T))) * 100}%` }} /></div>
            </li>)}</ul>
          </details>
          <details className="rounded-lg bg-beige/50 p-2.5 text-[12.5px]">
            <summary className="cursor-pointer font-medium text-navy">Nguồn, giả định</summary>
            <ul className="mt-2 list-disc space-y-0.5 pl-4 text-navy/75">
              <li>Khối lượng: {norm.nguon.khoiLuong}</li><li>Định mức: {norm.nguon.dinhMuc}</li><li>Giá: {norm.nguon.gia}</li>
              <li>Tổng hợp: {norm.nguon.tongHop}; QLDA, tư vấn: {norm.nguon.qldaTv}</li>
              {norm.thamSo.giaDinh.map(g => <li key={g}>{g}</li>)}
            </ul>
            <p className="mt-1.5 text-[11px] text-navy/55">Các bản trước: {normHistory.map(h => `${h.id.replace('v1', 'v1.')} ${trieu(h.Gxd_duPhong)}`).join(' · ')} → bản hiện hành {norm.schema.replace('D3-', 'v')} ({ddmmyyyy(norm.ngay)}) {trieu(t.Gxd_duPhong)}.</p>
          </details>
        </>}
      <p className="text-[11px] italic text-navy/55">{norm.hienThi.luuY} Chênh tổng {signed(t.chenh_Gxd_duPhong_vs_HD)} đ.</p>
    </div>
  </section>;
}
