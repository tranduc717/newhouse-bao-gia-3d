import { choiceItems, contracts as ct, project, sections } from '../data/project';
import type { EstimateItem, MatrixCell } from '../data/types';
import { sectionItems } from '../lib/estimate';
import { num, unitLabel, vnd } from '../lib/format';
import { Card, PageHead, Who } from '../components/Ui';
import PrintButton from '../print/PrintButton';
import { VatTuDoc } from '../print/docs';

const SUPPLY_ROWS = [2, 3, 4, 5, 6, 7]; // dòng ma trận liên quan vật tư, thiết bị
const fin = sections.filter(s => ['C', 'D', 'E'].includes(s.code));
const abOf = (it: EstimateItem) => (it.choiceItem ? choiceItems.find(c => c.id === it.choiceItem) : undefined);

export default function MaterialsPage() {
  const m = project.materials, w = project.warranty;
  return <div className="space-y-4 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Vật tư" sub="Chủng loại, thương hiệu theo phụ lục hợp đồng · vật tư tương đương khi thay phải được chủ nhà duyệt trước" right={<PrintButton file="Vat tu" Doc={VatTuDoc} />} />

    <Card title="Ai cấp vật tư theo từng loại hợp đồng" right={<a href="#hop-dong" className="text-xs font-medium text-brick">So sánh hợp đồng →</a>}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-[13px]">
          <thead><tr className="text-[12px] text-navy/60"><th className="py-1 pr-2 text-left font-medium">Vật tư</th>{ct.items.map(c => <th key={c.id} className="px-1 py-1 text-left font-medium"><a href={`#hop-dong?hd=${c.id}`} className="hover:text-brick">{c.short}</a></th>)}</tr></thead>
          <tbody>{SUPPLY_ROWS.map(i => ct.matrix[i]).map(r => <tr key={r.item} className="border-t border-navy/15 align-top">
            <td className="py-1.5 pr-2 text-navy/80">{r.item}</td>
            {ct.items.map(c => { const v = r[c.id] as MatrixCell; return <td key={c.id} className="px-1 py-1.5"><Who w={v[0]} />{v[1] && <span className="block text-[11px] text-navy/50">{v[1]}</span>}</td>; })}
          </tr>)}</tbody>
        </table>
      </div>
    </Card>

    <Card title="4 gói vật tư" sub="Tiết kiệm, Tiêu chuẩn, Khá, Cao cấp: bảng hãng và đơn giá mỗi m² để ước tính cho nhà khác. Danh mục bên dưới là vật tư của nhà mẫu." right={<a href="#bao-gia-nhanh?xem=goi" className="text-xs font-medium text-brick">So sánh 4 gói →</a>}>{null}</Card>

    <section className="grid gap-4 md:grid-cols-2">
      <Card title="Phần thô xây dựng">
        <ul className="divide-y divide-navy/15 text-sm">{m.rough.map(r => <li key={r.item} className="py-1.5"><div className="text-navy">{r.item}{r.spec && <span className="text-navy/55"> · {r.spec}</span>}</div><div className="text-[13px] font-medium text-brick">{r.brand}</div></li>)}</ul>
      </Card>
      <Card title="Điện, nước phần thô">
        <ul className="divide-y divide-navy/15 text-sm">{m.mep.map(r => <li key={r.item} className="py-1.5"><div className="text-navy">{r.item}</div><div className="text-[13px] font-medium text-brick">{r.brand}</div></li>)}</ul>
        <p className="mt-2 text-[12px] text-navy/55">Điều hòa, PCCC, chống sét, điện nhẹ: nhà thầu chỉ đi ống, dây chờ — thiết bị do chủ nhà cung cấp, lắp đặt.</p>
      </Card>
    </section>

    {fin.map(s => <Card key={s.code} title={`${s.code}. ${s.name}`} right={<span className="num text-xs text-navy/60">{vnd(s.subtotal)} đ</span>}>
      <ul className="divide-y divide-navy/15">
        {sectionItems(s).filter(it => it.unit !== '%' && it.amount > 0 && it.kind !== 'adjust').map(it => { const ab = abOf(it); return <li key={it.code} className="flex gap-2 py-1.5 text-[14px]">
          <span className="w-12 shrink-0 text-[12px] font-semibold text-navy">{it.code}</span>
          <span className="min-w-0 flex-1"><span className="text-navy">{it.name}</span>
            {it.material && <span className="block text-[13px] font-medium text-brick">{it.material}</span>}
            {ab && <a href={`#phuong-an?ab=${ab.id}`} className="chip mt-0.5 border border-dashed border-navy/45 text-navy/70">Có phương án B · {ab.quotes.length} báo giá →</a>}
          </span>
          <span className="num shrink-0 text-right text-[12px] text-navy/60">{num(it.qty, 3)} {unitLabel(it.unit)}</span>
        </li>; })}
      </ul>
    </Card>)}

    <Card title="Bảo hành của nhà sản xuất" sub="Áp dụng cùng thời hạn bảo hành của hợp đồng">
      <div className="flex flex-wrap gap-1.5">{w.materials.map(x => <span key={x.item} className="chip border border-navy/25 bg-card text-navy">{x.item} · <b>{x.years} năm</b></span>)}</div>
      <a href="#bao-hanh" className="mt-2 inline-block text-xs font-medium text-brick">Bảo hành công trình →</a>
    </Card>
  </div>;
}
