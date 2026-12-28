import { useMemo } from 'react';
import { contracts, contractor, designDocs, gallery, overview, permit, project, sections, showAbout, vatSchedule, warranty } from '../data/project';
import { galleryItem } from '../lib/gallery';
import { GalleryImg } from '../components/Photo';
import { SecHead } from '../components/Ui';
import AboutCard from '../components/AboutCard';
import Icon from '../components/Icon';
import NormEstimate from '../components/NormEstimate';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { BlurText } from '../components/ui/blur-text';
import { NumberTicker } from '../components/ui/number-ticker';
import { checkEstimate } from '../lib/estimate';
import { breakDuring, paymentPlan, useCalendar } from '../lib/schedule';
import { ddmmyyyy, trieu, vnd } from '../lib/format';

const Img = ({ id, sizes, eager, label }: { id: string; sizes: string; eager?: boolean; label: string }) =>
  <a href={`#sa-ban?anh=${id}`} className="relative block border border-navy bg-card p-2">
    <span className="block aspect-[4/3] overflow-hidden"><GalleryImg it={galleryItem(id)!} sizes={sizes} eager={eager} fit="cover" /></span>
    <span className="label-mono absolute top-4 left-4 border border-navy bg-background px-2 py-1 uppercase">{label}</span>
  </a>;
const Row = ({ k, v, last }: { k: React.ReactNode; v: React.ReactNode; last?: boolean }) =>
  <div className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4 ${last ? 'border-b-2 border-navy font-semibold' : 'border-b border-dashed border-navy/40'}`}><span className="text-ink-2">{k}</span><span className="num font-bold text-ink">{v}</span></div>;

export default function Overview() {
  const c = checkEstimate(), cal = useCalendar();
  const plan = useMemo(() => paymentPlan(cal.start), [cal]);
  const tet = breakDuring(cal);
  const b = project.building, price = project.contract.value;
  const wy = warranty.contract.map(w => w.years);
  const permitDays = Math.max(...permit.steps.map(s => s.end));
  const steps: Record<string, string> = {
    'xin-phep': `Hồ sơ giấy phép xây dựng, khoảng ${permitDays} ngày`,
    'ho-so': `${designDocs.sets.reduce((a, s) => a + s.sheets.length, 0)} bản vẽ thi công, miễn phí`,
    'du-toan': `${c.lines} dòng, có vị trí trên mặt bằng`,
    'hop-dong': `${contracts.items.length} mẫu hợp đồng để chủ nhà chọn`,
    'tien-do': `${project.contract.durationDays} ngày, nghiệm thu ${project.paymentSchedule.stages.length} đợt`,
    'bao-hanh': `Bảo hành ${Math.min(...wy)}–${Math.max(...wy)} năm theo hạng mục`,
  };
  const block = [
    ['Công trình', 'Nhà ở gia đình'], ['Địa điểm', project.site.address.replace(/^Đường [^,]+, /, '')], ['Quy mô', `2 tầng + tum · ${b.grade}`],
    ['Diện tích sàn', `${b.totalFloorArea_m2} m²`], ['Thi công', `${project.contract.durationDays} ngày · ${project.paymentSchedule.stages.length} đợt`],
  ];
  return <div className="px-4 pb-10 sm:px-8">
    {/* ───── Ảnh bìa + giá trọn gói */}
    <section className="grid items-start gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-12 lg:pt-14">
      <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
        <p className="label-mono uppercase">Bản BG-01 · Hồ sơ báo giá xây nhà · Tỷ lệ 1:1</p>
        <h1 className="flex flex-col gap-2 tracking-tight">
          <BlurText text="Nhà phố 2 tầng + tum" className="text-[34px] leading-[1.08] font-extrabold text-ink sm:text-[54px] lg:text-[46px] xl:text-[49px]" />
          <span className="text-2xl leading-tight font-semibold text-navy sm:text-[34px]">{project.site.street} · Đà&nbsp;Nẵng</span>
        </h1>
        <p className="max-w-[520px] text-base leading-relaxed text-ink-2 sm:text-lg">Trọn quy trình xin phép, thiết kế, dự toán, ký hợp đồng, thi công và bàn giao. Mọi con số trên trang khớp với hợp đồng và dự toán chi tiết.</p>
        <div className="flex max-w-[520px] flex-col gap-1.5 border border-navy bg-card px-5 py-5 sm:px-7 sm:py-6">
          <span className="label-mono uppercase">Giá trọn gói trước VAT</span>
          <span className="text-[34px] leading-tight font-extrabold tracking-tight text-brick sm:text-5xl"><NumberTicker value={price} startValue={Math.floor(price * 0.9 / 1e8) * 1e8 + 1e8} /> đ</span>
          <span className="text-sm text-ink-2">Theo hợp đồng · thiết kế miễn phí · {b.totalFloorArea_m2} m² sàn</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg"><a href="#du-toan">Xem dự toán chi tiết</a></Button>
          <Button asChild size="lg" variant="brand"><a href="#bao-gia-nhanh">Tính giá nhà của bạn</a></Button>
          <Button asChild size="lg" variant="outline"><a href="#sa-ban">Xem sa bàn {gallery.items.length} ảnh</a></Button>
        </div>
      </div>
      <figure className="flex min-w-0 flex-col gap-2.5">
        <div className="flex items-center gap-2.5" aria-hidden><div className="dim flex-1" /><span className="font-mono text-[13px] text-navy">{vnd(project.site.lotWidth_m * 1000)}</span><div className="dim flex-1" /></div>
        <Img id={overview.heroImage} sizes="(min-width: 1024px) 600px, 100vw" eager label={overview.heroLabel} />
        <figcaption className="label-mono flex flex-wrap justify-between gap-x-4 gap-y-1"><span>Phối cảnh mặt tiền, làm theo bản vẽ kiến trúc</span><span>Lô {project.site.lotWidth_m} × {project.site.lotDepth_m} m</span></figcaption>
      </figure>
    </section>

    {/* ───── Khung tên */}
    <section aria-label="Khung tên công trình" className="grid grid-cols-2 gap-px border-2 border-navy bg-navy lg:grid-cols-6">
      {block.map(([k, v]) => <div key={k} className="bg-card px-4 py-4"><div className="label-mono uppercase">{k}</div><div className="num mt-1 font-semibold text-ink">{v}</div></div>)}
      <div className="bg-navy px-4 py-4 text-primary-foreground"><div className="label-mono !text-[#D9CFC0] uppercase">Đơn vị thi công</div><div className="mt-1 font-bold">{contractor.brand}</div></div>
    </section>

    {/* ───── 01 */}
    <section className="defer-paint space-y-6 pt-16 lg:pt-20">
      <SecHead n="01">Quy trình {project.process.length} bước</SecHead>
      <ol className="grid border-t border-navy sm:grid-cols-3 lg:grid-cols-6">
        {project.process.map(p => <li key={p.step} className="border-b border-navy/30 sm:border-0"><a href={`#${p.href}`} className="group flex h-full gap-4 py-4 pr-4 sm:flex-col sm:gap-2.5 sm:py-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] border-navy bg-card font-mono font-medium text-navy group-hover:bg-navy group-hover:text-primary-foreground">{p.step}</span>
          <span><span className="block text-lg font-bold text-ink">{p.short}</span><span className="mt-0.5 block text-sm leading-normal text-ink-2">{steps[p.href]}</span></span>
        </a></li>)}
      </ol>
    </section>

    {/* ───── 02 */}
    <section className="defer-paint space-y-8 pt-14 lg:pt-20">
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-5">
          <SecHead n="02">Giá trị hợp đồng</SecHead>
          <div className="border-t border-navy">
            <Row k="Giá trọn gói trước VAT" v={`${vnd(price)} đ`} />
            <Row k="VAT theo ngày hóa đơn từng đợt" v={vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(' · ')} />
            <Row k={`VAT dự kiến (${plan.vatSplit.map(v => `${v.rate}%`).join(' + ')})`} v={`${vnd(plan.vat)} đ`} />
            <Row last k={`Sau VAT (khởi công dự kiến ${ddmmyyyy(cal.start)})`} v={<span className="text-[22px] font-extrabold text-brick">{vnd(plan.gross)} đ</span>} />
          </div>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-navy">Cơ cấu giá</h3><Badge variant={c.ok ? 'ok' : 'error'}>{c.ok ? `✓ ${c.lines} dòng cộng khớp` : c.issues.join('; ')}</Badge></div>
            {sections.map(s => { const inc = s.includedInTotal !== false; return <a href="#du-toan" key={s.code} className="block text-sm">
              <span className="flex items-baseline justify-between gap-3"><span className="text-ink-2"><b className="text-navy">{s.code}.</b> {s.name}</span><span className="num font-semibold whitespace-nowrap text-ink">{inc ? vnd(s.subtotal) : 'Miễn phí'}</span></span>
              {inc && <span className="mt-1 block h-1.5 border border-navy/40 bg-card"><span className="block h-full bg-navy" style={{ width: `${Math.max((s.subtotal / c.total) * 100, 0.5)}%` }} /></span>}
            </a>; })}
          </div>
        </div>
        <NormEstimate compact />
      </div>
      <div className="grid grid-cols-2 gap-px border border-navy bg-navy lg:grid-cols-4">
        {contracts.items.map(k => <a key={k.id} href={`#hop-dong?hd=${k.id}`} className="bg-card p-4 transition-colors hover:bg-muted">
          <span className="block text-sm font-semibold text-navy">{k.name}</span>
          <span className="num mt-1 block text-xl font-extrabold text-ink">{trieu(k.base)}</span>
          <span className="block text-[13px] text-ink-3">{k.fixed ? 'giá chốt' : 'tạm tính theo khối lượng'} · chưa VAT</span>
        </a>)}
      </div>
    </section>

    {/* ───── 03 */}
    <section className="defer-paint space-y-6 pt-14 lg:pt-20">
      <SecHead n="03">Tiến độ và {project.paymentSchedule.stages.length} đợt thanh toán</SecHead>
      <div className="grid grid-cols-2 gap-px border border-navy bg-navy/35 sm:grid-cols-5 lg:grid-cols-10">
        {plan.rows.map(r => <a key={r.key} href="#tien-do" className="flex flex-col gap-1 bg-card px-3 py-3.5 transition-colors hover:bg-muted">
          <span className="label-mono uppercase">{r.stage ? r.label : 'Giữ lại'}</span>
          <span className="num text-2xl font-extrabold text-navy">{r.percent}%</span>
          <span className="num text-[13px] text-ink-2">{r.stage ? <>Ngày {r.day}<br />{ddmmyyyy(r.invoiceDate)}</> : <>Trả sau<br />{project.paymentSchedule.retention.releaseAfterMonths} tháng</>}</span>
        </a>)}
      </div>
      <p className="text-[15px] text-ink-2">Khởi công dự kiến <b className="num text-navy">{ddmmyyyy(cal.start)}</b>, bàn giao <b className="num text-navy">{ddmmyyyy(plan.finishDate)}</b>. {tet ? <>Đã trừ nghỉ {tet.name} <span className="num">{tet.days}</span> ngày.</> : 'Thời gian này không vướng nghỉ Tết.'} <a href="#tien-do" className="font-semibold text-brick underline underline-offset-4">Đổi ngày khởi công</a></p>
    </section>

    {/* ───── 04 */}
    <section className="defer-paint grid items-center gap-6 pt-14 lg:grid-cols-[1.6fr_1fr] lg:gap-10 lg:pt-20">
      <div className="space-y-4 lg:order-2">
        <SecHead n="04">Sa bàn ngôi nhà</SecHead>
        <p className="text-base leading-relaxed text-ink-2">{gallery.items.length} ảnh minh họa làm theo bản vẽ kiến trúc: sa bàn, phối cảnh phố ngày và đêm, mặt bằng từng tầng, nội thất.</p>
        <Button asChild size="lg" variant="outline"><a href="#sa-ban">Mở thư viện ảnh<Icon name="chevron" /></a></Button>
      </div>
      <Img id="sb-15-phoi-canh-ngang" sizes="(min-width: 1024px) 720px, 100vw" label={gallery.label} />
    </section>

    {/* ───── 05 */}
    {showAbout && <div className="defer-paint pt-14 lg:pt-20"><AboutCard n="05" /></div>}
  </div>;
}
