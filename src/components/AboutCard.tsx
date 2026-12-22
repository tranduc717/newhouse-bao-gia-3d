import { about, contact, contractor, pastProjects, showAbout } from '../data/project';
import { imgUrl, srcSet } from '../lib/gallery';
import Icon from './Icon';
import { Button } from './ui/button';

/** Người phụ trách (A10 mục 6). Không có ảnh và số năm → ẩn; "công trình đã làm" ẩn tới khi settings.showPastProjects + có dữ liệu */
export default function AboutCard({ n }: { n?: string }) {
  if (!showAbout) return null;
  const ph = about.photo;
  return <section aria-label="Người phụ trách" className="border-2 border-navy bg-card">
    <div className="flex">
      {ph && <img src={imgUrl(ph.dir, ph.id, ph.widths[0])} srcSet={srcSet(ph.dir, ph.id, ph.widths)} sizes="(min-width: 640px) 220px, 38vw" width={ph.w} height={ph.h} alt={ph.alt} loading="lazy" decoding="async"
        className="w-[38%] max-w-[220px] shrink-0 self-stretch border-r border-navy object-cover" />}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:gap-3 sm:p-8">
        <p className="label-mono uppercase">{n && `${n} · `}Người phụ trách</p>
        <h2 className="text-xl leading-tight font-extrabold text-ink sm:text-[32px]">{contractor.title} {contractor.representative}</h2>
        <p className="text-[15px] text-ink-2 sm:text-base">{contractor.brand}{about.years ? <><br className="sm:hidden" /><span className="hidden sm:inline"> · </span><b className="text-navy">{about.years} năm</b> kinh nghiệm</> : null}</p>
        <p className="hidden text-[15px] text-ink-2 sm:block">{contractor.address}</p>
        <div className="hidden flex-wrap gap-2 pt-1 sm:flex"><Actions /></div>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2 border-t border-navy p-3 sm:hidden"><Actions /></div>
    {pastProjects.length > 0 && <ul className="grid gap-px border-t border-navy bg-navy sm:grid-cols-3">{pastProjects.map(p => <li key={p.name} className="bg-card p-4"><b className="block text-navy">{p.name}</b><span className="text-sm text-ink-2">{p.place} · {p.year}</span></li>)}</ul>}
  </section>;
}
const Actions = () => <>
  <Button asChild variant="brand"><a href={contact.zalo} target="_blank" rel="noopener noreferrer"><Icon name="chat" />Zalo<span className="hidden sm:inline">{contact.phone}</span></a></Button>
  <Button asChild variant="outline"><a href={`tel:${contact.phoneE164}`}><Icon name="phone" />Gọi ngay</a></Button>
</>;
