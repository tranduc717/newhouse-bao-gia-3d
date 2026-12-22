import { contact, contractor, gallery, project } from '../data/project';
import Brand from './Brand';

export default function Footer() {
  return <footer className="mt-10 border-t border-navy bg-card print:hidden">
    <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-4 py-6 text-sm text-ink-2 sm:px-8 md:flex-row md:items-start md:justify-between">
      <Brand small />
      <div className="space-y-1 md:text-right">
        <div className="font-semibold text-navy">{contractor.brand}</div>
        <div>Đại diện: {contractor.title} {contractor.representative} · <a className="font-medium text-brick" href={`tel:${contractor.phoneE164}`}>{contractor.phone}</a> · <a className="font-medium text-brick" href={contact.zalo} target="_blank" rel="noopener noreferrer">Zalo</a></div>
        <div>Văn phòng: {contractor.address}</div>
      </div>
    </div>
    <div className="border-t border-navy/30"><div className="label-mono mx-auto flex max-w-[1240px] flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-8">
      <span>{gallery.label} trên trang không thay bản vẽ. Báo giá tham khảo, giá trọn gói theo hợp đồng. Công trình mẫu: {project.site.street}, thông tin chủ nhà đã ẩn.</span>
      <span className="flex gap-4"><a className="underline underline-offset-4" href="#dieu-khoan">Điều khoản</a><a className="underline underline-offset-4" href="#dieu-khoan?muc=bao-mat">Bảo mật</a></span>
    </div></div>
  </footer>;
}
