import { contact, contractor, project } from '../data/project';
import Brand from './Brand';

export default function Footer() {
  return <footer className="mt-10 border-t border-navy/10 bg-white px-4 py-6 text-sm text-navy/80 sm:px-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <Brand small />
      <div className="space-y-1 sm:text-right">
        <div className="font-semibold text-navy">{contractor.brand}</div>
        <div>Đại diện: {contractor.title} {contractor.representative} · <a className="font-medium text-brick" href={`tel:${contractor.phoneE164}`}>{contractor.phone}</a> · <a className="font-medium text-brick" href={contact.zalo} target="_blank" rel="noopener noreferrer">Zalo</a></div>
        <div>Văn phòng: {contractor.address}</div>
        <div className="text-xs text-navy/50">Công trình mẫu: {project.site.address} · thông tin chủ nhà đã ẩn · <a href="#lien-he" className="underline">Gửi yêu cầu báo giá</a></div>
      </div>
    </div>
  </footer>;
}
