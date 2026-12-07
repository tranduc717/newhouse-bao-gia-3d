import { contractor, project } from '../data/project';
import { ty, vnd } from '../lib/format';
import { checkEstimate } from '../lib/estimate';
import VatEstimate from './VatEstimate';

export default function RightPanel() {
  const c = checkEstimate();
  return <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-4 overflow-y-auto border-l border-navy/10 bg-white p-5 2xl:flex">
    <div>
      <div className="text-xs uppercase tracking-wide text-navy/50">Giá hợp đồng trọn gói</div>
      <div className="num mt-1 text-2xl font-bold text-navy">{ty(project.contract.value)}</div>
      <div className="num text-sm text-navy/70">{vnd(project.contract.value)} đ · chưa gồm VAT</div>
      <div className="mt-2"><VatEstimate compact /></div>
      <div className={`chip mt-2 ${c.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{c.ok ? `✓ ${c.lines} dòng cộng khớp` : `⚠ ${c.issues.length} chỗ lệch`}</div>
    </div>
    <div className="card p-4 text-sm">
      <div className="font-semibold text-navy">Liên hệ</div>
      <div className="mt-1">{contractor.title} {contractor.representative}</div>
      <a className="num font-semibold text-brick" href={`tel:${contractor.phoneE164}`}>{contractor.phone}</a>
      <div className="mt-2 text-xs text-navy/70">{contractor.address}</div>
      <a href="#lien-he" className="mt-2 block text-xs font-medium text-brick">Gửi yêu cầu báo giá →</a>
    </div>
    <div className="text-xs text-navy/50">Dữ liệu: project.json v{project.schemaVersion} · {project.meta.updatedAt.split('-').reverse().join('/')}</div>
  </aside>;
}
