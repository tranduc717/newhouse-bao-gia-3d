import { contact as ct, contractor, project } from '../data/project';
import { Card, PageHead } from '../components/Ui';
import Icon from '../components/Icon';
import AboutCard from '../components/AboutCard';
import LeadForm from '../components/LeadForm';
import { Button } from '../components/ui/button';
import { allItems } from '../lib/estimate';

export default function ContactPage() {
  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Liên hệ" sub="Tư vấn, khảo sát, báo giá nhà phố — thiết kế, xin phép, thi công" />

    <AboutCard />
    <Card title="Văn phòng" right={<Button asChild size="sm" variant="outline"><a href={ct.mapUrl} target="_blank" rel="noopener noreferrer"><Icon name="map" />Mở bản đồ</a></Button>}>
      <p className="flex items-start gap-2 text-[15px] text-ink-2"><Icon name="pin" className="mt-0.5 size-4 shrink-0 text-brick" />{contractor.brand}, {contractor.address}. Điện thoại, Zalo {ct.phone}.</p>
    </Card>

    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <Card title="Gửi yêu cầu báo giá" sub="NEW HOUSE gọi lại để hẹn khảo sát. Trường có * là bắt buộc.">
        <LeadForm />
      </Card>

      <div className="space-y-4">
        <Card title="NEW HOUSE nhận làm">
          <ul className="space-y-1.5 text-[14px] text-navy/85">{ct.services.map(s => <li key={s} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{s}</li>)}</ul>
        </Card>
        <Card title="Trang mẫu này có gì">
          <div className="grid grid-cols-2 gap-1.5 text-[13px]">
            {[['sa-ban', 'Sa bàn'], ['du-toan', `Dự toán ${allItems.length} dòng`], ['tien-do', `Tiến độ ${project.contract.durationDays} ngày`], ['phuong-an', 'Phương án A/B'], ['xin-phep', 'Xin phép'], ['hop-dong', '4 mẫu hợp đồng']].map(([k, l]) =>
              <a key={k} href={`#${k}`} className="flex items-center justify-between rounded-lg border border-navy/25 px-2 py-1.5 text-navy hover:border-brick/50">{l}<Icon name="chevron" className="size-3.5 text-navy/40" /></a>)}
          </div>
        </Card>
      </div>
    </div>
  </div>;
}
