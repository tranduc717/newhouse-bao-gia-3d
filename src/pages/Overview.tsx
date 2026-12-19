import { contact, contractor, contracts, overview, project, sections } from '../data/project';
import { galleryItem } from '../lib/gallery';
import { GalleryImg } from '../components/Photo';
import { checkEstimate } from '../lib/estimate';
import { ddmmyyyy, num, trieu, ty, vnd } from '../lib/format';
import { vatSchedule } from '../data/project';
import Icon from '../components/Icon';
import VatEstimate from '../components/VatEstimate';
import NormEstimate from '../components/NormEstimate';

export default function Overview() {
  const c = checkEstimate();
  const ps = project.paymentSchedule;
  const stats = [
    { k: 'Giá hợp đồng trọn gói', v: ty(project.contract.value), s: `${vnd(project.contract.value)} đ · chưa gồm VAT`, href: '#hop-dong' },
    { k: 'Diện tích sàn', v: `${project.building.totalFloorArea_m2} m²`, s: `T1 ${project.building.floorAreas_m2.tang1} · T2 ${project.building.floorAreas_m2.tang2} · Tum ${project.building.floorAreas_m2.tum}`, href: '#cong-trinh' },
    { k: 'Thời gian thi công', v: `${project.contract.durationDays} ngày`, href: '#tien-do', s: `${num(project.contract.durationMonths, 1)} tháng · ${ps.stages.length} đợt thanh toán` },
    { k: 'Đơn giá phần thô', v: '3,9 tr/m²', s: 'gồm NC hoàn thiện toàn bộ', href: '#du-toan' },
  ];
  const hero = overview.heroImage ? galleryItem(overview.heroImage) : undefined;
  return <div className="space-y-6 p-4 sm:p-8">
    {hero && <a href={`#sa-ban?anh=${hero.id}`} className="relative block overflow-hidden rounded-3xl bg-beige" aria-label={`${overview.heroAlt} — xem thư viện ảnh sa bàn`}>
      <div className="aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-[21/9]"><GalleryImg it={hero} sizes="(min-width: 1024px) 960px, 100vw" eager fit="cover" className="object-[50%_60%]" /></div>
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-navy shadow">{overview.heroLabel}</span>
      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-navy/85 px-3 py-1 text-xs font-medium text-white">Xem sa bàn <Icon name="chevron" className="size-3.5" /></span>
    </a>}
    <section className="overflow-hidden rounded-3xl bg-navy p-6 text-beige sm:p-8">
      <div className="text-xs uppercase tracking-[.2em] text-beige/60">Hồ sơ báo giá · {project.building.grade}</div>
      <h1 className="mt-2 text-2xl font-bold leading-snug text-white sm:text-3xl">Nhà phố 2 tầng + tum, lô 5 × 20 m</h1>
      <p className="mt-1 text-beige/80">{project.site.address}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href="#sa-ban" className="btn !border-transparent !bg-brick-deep !text-white"><Icon name="image" className="size-4" />Xem sa bàn</a>
        <a href="#du-toan" className="btn !border-white/20 !bg-white/10 !text-white"><Icon name="table" className="size-4" />Dự toán chi tiết</a>
        <a href="#tien-do" className="btn !border-white/20 !bg-white/10 !text-white"><Icon name="calendar" className="size-4" />Tiến độ & thanh toán</a>
        <a href="#phuong-an" className="btn !border-white/20 !bg-white/10 !text-white"><Icon name="swap" className="size-4" />Phương án A/B</a>
        <a href="#hop-dong" className="btn !border-white/20 !bg-white/10 !text-white"><Icon name="pen" className="size-4" />4 mẫu hợp đồng</a>
      </div>
    </section>

    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(s => <a key={s.k} href={s.href} className="card block p-4"><div className="text-xs text-navy/60">{s.k}</div><div className="num mt-1 text-lg font-bold text-navy sm:text-xl">{s.v}</div><div className="num mt-0.5 text-[11px] text-navy/60">{s.s}</div></a>)}
    </section>

    <section className="card p-5">
      <h2 className="font-semibold text-navy">Quy trình trọn gói</h2>
      <ol className="mt-3 grid gap-3 sm:grid-cols-3">
        {project.process.map(p => <li key={p.step}><a href={`#${p.href}`} className="flex h-full gap-3 rounded-xl bg-beige/50 p-3 transition hover:bg-beige">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">{p.step}</span>
          <div className="min-w-0 flex-1 text-sm"><div className="font-medium text-navy">{p.name}</div>{'note' in p && p.note && <div className="text-xs text-navy/60">{p.note}</div>}</div>
          <Icon name="chevron" className="mt-1 size-4 shrink-0 text-navy/40" />
        </a></li>)}
      </ol>
    </section>

    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-navy">Cơ cấu giá</h2>
        <span className={`chip ${c.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{c.ok ? `✓ ${c.lines} dòng · tổng, tiểu mục, 9 đợt đều khớp` : c.issues.join('; ')}</span>
      </div>
      <div className="mt-3 space-y-2">
        {sections.map(s => {
          const inc = s.includedInTotal !== false;
          const pct = inc ? s.subtotal / c.total : 0;
          return <a href="#du-toan" key={s.code} className="block">
            <div className="flex items-baseline justify-between gap-3 text-sm"><span className="text-navy"><b>{s.code}.</b> {s.name}</span><span className={`num whitespace-nowrap font-medium ${inc ? 'text-navy' : 'text-navy/40 line-through'}`}>{vnd(s.subtotal)}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-beige"><div className="h-full rounded-full bg-brick" style={{ width: `${Math.max(pct * 100, inc ? 1 : 0)}%` }} /></div>
          </a>;
        })}
      </div>
      <div className="mt-4 grid gap-1 border-t border-navy/10 pt-3 text-sm">
        <div className="flex justify-between"><span>Tổng dự toán (B → F, mục A miễn phí)</span><b className="num">{vnd(c.total)}</b></div>
        <div className="flex justify-between text-navy"><span>Giá hợp đồng (làm tròn)</span><b className="num text-brick">{vnd(project.contract.value)}</b></div>
        <div className="text-xs text-navy/60">Chưa gồm VAT {vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `hóa đơn đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(', ')} — tính theo ngày hóa đơn từng đợt.</div>
        <VatEstimate />
      </div>
    </section>

    <NormEstimate compact />

    <section className="card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-semibold text-navy">4 hình thức hợp đồng</h2><a href="#hop-dong" className="text-xs font-medium text-brick">So sánh chi tiết →</a></div>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {contracts.items.map(k => <a key={k.id} href={`#hop-dong?hd=${k.id}`} className="rounded-xl border border-navy/10 p-3 transition hover:border-brick/50">
          <div className="text-xs font-semibold text-navy">{k.name}</div>
          <div className="num mt-1 text-base font-bold text-navy">{trieu(k.base)}</div>
          <div className="text-[11px] leading-snug text-navy/60">{k.fixed ? 'giá chốt' : 'tạm tính theo KL'} · chưa VAT</div>
        </a>)}
      </div>
    </section>

    <section className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div><div className="font-semibold text-navy">{contractor.brand}</div><div className="text-sm text-navy/70">{contractor.title} {contractor.representative} · {contractor.address}</div></div>
      <div className="flex flex-wrap gap-2">
        <a href={`tel:${contractor.phoneE164}`} className="btn btn-on justify-center"><Icon name="phone" className="size-4" />{contractor.phone}</a>
        <a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="btn justify-center"><Icon name="chat" className="size-4" />Zalo</a>
        <a href="#lien-he" className="btn justify-center"><Icon name="send" className="size-4" />Gửi yêu cầu</a>
      </div>
    </section>
  </div>;
}
