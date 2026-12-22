import { Fragment, useMemo, type ReactNode } from 'react';
import { choiceItems, choiceMeta, contracts, project, schedule, sections, tasks, vatSchedule } from '../data/project';
import type { EstimateItem } from '../data/types';
import { evaluate, useChoices, type Eval } from '../lib/choices';
import { sectionItems } from '../lib/estimate';
import { ddmmyyyy, num, signed, unitLabel, vnd } from '../lib/format';
import { breakDuring, dateOfDay, paymentPlan, stageOfTask, todayIso, useCalendar } from '../lib/schedule';
import { whoLabel } from '../components/Ui';

/* Nội dung 4 bản PDF. Tên chủ nhà = settings mask (XXXXX); không in số thửa/tờ/lô. */
const Head = ({ title, extra }: { title: string; extra?: [string, ReactNode][] }) => <>
  <h1>{title}</h1>
  <div className="tb">
    {([['Công trình', `${project.building.type} · ${project.building.grade}`], ['Địa điểm', project.site.address], ['Chủ đầu tư', project.parties.owner.name],
      ['Quy mô', `2 tầng + tum · ${project.building.totalFloorArea_m2} m² sàn`], ['Giá trọn gói trước VAT', `${vnd(project.contract.value)} đ`], ['Ngày xuất', ddmmyyyy(todayIso())], ...(extra ?? [])] as [string, ReactNode][])
      .map(([k, v]) => <div key={k}><span className="mono">{k}</span>{v}</div>)}
  </div>
</>;
const Sum = ({ rows }: { rows: [ReactNode, ReactNode, boolean?][] }) => <table className="sum"><tbody>{rows.map(([k, v, big], i) => <tr key={i} className={big ? 'big' : ''}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>;
const vatText = vatSchedule.map(v => `${v.ratePercent}% ${v.validTo ? `hóa đơn đến ${ddmmyyyy(v.validTo)}` : `từ ${ddmmyyyy(v.validFrom)}`}`).join(', ');
const abUnit = (id: string, u: string) => (id === 'ab4' ? 'm² sàn' : unitLabel(u));

/** Lựa chọn A/B hiện hành → giá tham khảo */
function AbSummary({ e }: { e: Eval }) {
  if (!e.nB) return <p className="note">Phương án vật liệu: tất cả theo phương án A (đúng hợp đồng).</p>;
  return <>
    <h2>Lựa chọn phương án B đang xem ({e.nB}/{e.rows.length} hạng mục)</h2>
    <table className="pt"><thead><tr><th>Hạng mục</th><th>Vật liệu B</th><th className="r">Phương án A</th><th className="r">Phương án B</th><th className="r">Chênh</th></tr></thead>
      <tbody>{e.rows.filter(r => r.side === 'B').map(r => <tr key={r.item.id}><td>{r.item.name}</td><td>{r.item.quotes[r.quote].label}</td><td className="r">{vnd(r.amountA)}</td><td className="r">{vnd(r.amount)}</td><td className="r">{signed(r.delta)}</td></tr>)}</tbody></table>
    <Sum rows={[['Vật liệu phụ tính lại', signed(e.auxDelta)], ['Tổng dự toán tham khảo', vnd(e.total)], ['Giá HĐ tham khảo theo lựa chọn', <span className="hl">{vnd(e.contract)} đ</span>, true]]} />
  </>;
}

const qty = (it: EstimateItem) => (it.kind === 'adjust' ? '1' : it.unit === '%' ? `${num(it.qty * 100, 1)}` : num(it.qty, 3));
export function DuToanDoc() {
  const s = useChoices(), e = useMemo(() => evaluate(s), [s]);
  const cal = useCalendar(), plan = useMemo(() => paymentPlan(cal.start), [cal]);
  const row = (it: EstimateItem, inc: boolean) => { const r = it.choiceItem ? e.rows.find(x => x.item.id === it.choiceItem) : undefined;
    return <tr key={it.code}><td>{it.code}</td><td>{it.name}{it.material && <i>{it.material}</i>}{r?.side === 'B' && <i className="hl">Đang chọn B: {r.item.quotes[r.quote].label} (xem cuối bảng)</i>}</td><td>{it.kind === 'adjust' ? 'khoản' : unitLabel(it.unit)}</td><td className="r">{qty(it)}</td><td className="r">{it.unit === '%' ? vnd(it.base ?? 0) : vnd(it.unitPrice)}</td><td className="r">{inc ? vnd(it.amount) : 'Miễn phí'}</td></tr>; };
  return <>
    <Head title="Dự toán chi tiết" />
    <table className="pt"><thead><tr><th style={{ width: '14mm' }}>Mã</th><th>Hạng mục</th><th style={{ width: '13mm' }}>ĐVT</th><th className="r" style={{ width: '17mm' }}>Khối lượng</th><th className="r" style={{ width: '23mm' }}>Đơn giá</th><th className="r" style={{ width: '27mm' }}>Thành tiền</th></tr></thead>
      <tbody>{sections.map(sec => { const inc = sec.includedInTotal !== false; return <Fragment key={sec.code}>
        <tr className="sec"><td>{sec.code}</td><td colSpan={4}>{sec.name}</td><td className="r">{inc ? vnd(sec.subtotal) : 'Miễn phí'}</td></tr>
        {sec.groups ? sec.groups.map(g => <Fragment key={g.code}><tr className="sub"><td>{g.code}</td><td colSpan={4}>{g.name}</td><td className="r">{vnd(g.subtotal)}</td></tr>{g.items.map(it => row(it, inc))}</Fragment>) : sectionItems(sec).map(it => row(it, inc))}
      </Fragment>; })}
        <tr className="tot"><td colSpan={5}>Tổng dự toán (B + C + D + E + F, mục A miễn phí)</td><td className="r">{vnd(project.estimate.total)}</td></tr>
      </tbody></table>
    <Sum rows={[['Giá hợp đồng trọn gói trước VAT', <span className="hl">{vnd(project.contract.value)} đ</span>, true], [`VAT dự kiến (khởi công ${ddmmyyyy(cal.start)})`, vnd(plan.vat)], ['Tổng sau VAT dự kiến', vnd(plan.gross)]]} />
    <p className="note">Bằng chữ: {project.contract.valueInWords}. Giá hợp đồng làm tròn tới hàng trăm nghìn, chưa gồm VAT ({vatText}, theo ngày hóa đơn từng đợt). Khối lượng mục C, D theo bản vẽ; dòng điều chỉnh C.ĐC, D.ĐC giữ giá trọn gói không đổi.</p>
    <AbSummary e={e} />
  </>;
}

export function TienDoDoc() {
  const cal = useCalendar(), plan = useMemo(() => paymentPlan(cal.start), [cal]), tet = breakDuring(cal);
  return <>
    <Head title="Tiến độ và thanh toán" extra={[['Khởi công dự kiến', ddmmyyyy(cal.start)], ['Bàn giao dự kiến', ddmmyyyy(plan.finishDate)], ['Thời gian thi công', `${schedule.durationDays} ngày`]]} />
    <p>{tet ? `Nghỉ ${tet.name} ${tet.days} ngày (${ddmmyyyy(tet.from)} đến ${ddmmyyyy(tet.to)}), không tính vào ${schedule.durationDays} ngày thi công; các mốc sau Tết đã lùi theo.` : 'Thời gian thi công không vướng nghỉ Tết.'}</p>
    <h2>Thanh toán {project.paymentSchedule.stages.length} đợt và giữ lại {project.paymentSchedule.retention.percent}%</h2>
    <table className="pt"><thead><tr><th style={{ width: '16mm' }}>Đợt</th><th>Mốc nghiệm thu</th><th className="r" style={{ width: '20mm' }}>Ngày hóa đơn</th><th className="r" style={{ width: '25mm' }}>Trước VAT</th><th className="r" style={{ width: '27mm' }}>VAT</th><th className="r" style={{ width: '26mm' }}>Sau VAT</th></tr></thead>
      <tbody>{plan.rows.map(r => <tr key={r.key}><td>{r.label}{r.stage && <i>{r.percent}% · ngày {r.day}</i>}</td><td>{r.milestone}{r.payDate && <i>Thanh toán {ddmmyyyy(r.payDate)}</i>}</td><td className="r">{ddmmyyyy(r.invoiceDate)}</td><td className="r">{vnd(r.amount)}</td><td className="r">{vnd(r.vat)}<i>{r.rate}%</i></td><td className="r">{vnd(r.gross)}</td></tr>)}
        <tr className="tot"><td colSpan={3}>Cộng</td><td className="r">{vnd(plan.base)}</td><td className="r">{vnd(plan.vat)}</td><td className="r hl">{vnd(plan.gross)}</td></tr></tbody></table>
    <p className="note">VAT {vatText}. {schedule.invoiceRule}</p>
    <h2>Công việc theo đợt</h2>
    <table className="pt"><thead><tr><th style={{ width: '12mm' }}>Đợt</th><th>Công việc</th><th className="r" style={{ width: '20mm' }}>Ngày thứ</th><th className="r" style={{ width: '22mm' }}>Từ</th><th className="r" style={{ width: '22mm' }}>Đến</th></tr></thead>
      <tbody>{[...tasks].sort((a, b) => stageOfTask(a) - stageOfTask(b) || a.start - b.start).map(t => <tr key={t.id}><td>{stageOfTask(t)}</td><td>{t.name}</td><td className="r">{t.start}–{t.end}</td><td className="r">{ddmmyyyy(dateOfDay(cal.start, t.start))}</td><td className="r">{ddmmyyyy(dateOfDay(cal.start, t.end))}</td></tr>)}</tbody></table>
  </>;
}

export function VatTuDoc() {
  const m = project.materials;
  return <>
    <Head title="Vật tư — phụ lục chủng loại" />
    <h2>Phần thô xây dựng</h2>
    <table className="pt"><thead><tr><th>Vật tư</th><th style={{ width: '45mm' }}>Quy cách</th><th style={{ width: '65mm' }}>Thương hiệu, nguồn</th></tr></thead><tbody>{m.rough.map(r => <tr key={r.item}><td>{r.item}</td><td>{r.spec}</td><td>{r.brand}</td></tr>)}</tbody></table>
    <h2>Điện, nước phần thô</h2>
    <table className="pt"><thead><tr><th>Vật tư</th><th style={{ width: '65mm' }}>Thương hiệu</th></tr></thead><tbody>{m.mep.map(r => <tr key={r.item}><td>{r.item}</td><td>{r.brand}</td></tr>)}</tbody></table>
    {sections.filter(s => ['C', 'D', 'E'].includes(s.code)).map(s => <Fragment key={s.code}><h2>{s.code}. {s.name}</h2>
      <table className="pt"><thead><tr><th style={{ width: '16mm' }}>Mã</th><th>Hạng mục</th><th style={{ width: '62mm' }}>Chủng loại</th><th className="r" style={{ width: '24mm' }}>Khối lượng</th></tr></thead>
        <tbody>{sectionItems(s).filter(it => it.unit !== '%' && it.amount > 0 && it.kind !== 'adjust').map(it => <tr key={it.code}><td>{it.code}</td><td>{it.name}</td><td>{it.material ?? 'Theo hồ sơ thiết kế'}</td><td className="r">{num(it.qty, 3)} {unitLabel(it.unit)}</td></tr>)}</tbody></table></Fragment>)}
    <h2>Ai cấp vật tư theo từng loại hợp đồng</h2>
    <table className="pt"><thead><tr><th>Vật tư</th>{contracts.items.map(c => <th key={c.id}>{c.short}</th>)}</tr></thead><tbody>{contracts.matrix.slice(2, 8).map(r => <tr key={r.item}><td>{r.item}</td>{contracts.items.map(c => <td key={c.id}>{whoLabel((r[c.id] as string[])[0])}{(r[c.id] as string[])[1] && <i>{(r[c.id] as string[])[1]}</i>}</td>)}</tr>)}</tbody></table>
    <p className="note">Vật tư tương đương khi thay phải được chủ nhà duyệt trước. Bảo hành nhà sản xuất: {project.warranty.materials.map(x => `${x.item} ${x.years} năm`).join(' · ')}.</p>
  </>;
}

export function PhuongAnDoc() {
  const s = useChoices(), e = useMemo(() => evaluate(s), [s]);
  return <>
    <Head title="Phương án vật liệu A/B" />
    <p>A = theo hợp đồng. B = vật liệu thay thế, mỗi hạng mục 3 báo giá thị trường, đã quy về chưa VAT.</p>
    <table className="pt"><thead><tr><th>Phương án</th><th className="r" style={{ width: '32mm' }}>Đơn giá</th><th className="r" style={{ width: '27mm' }}>Thành tiền</th><th className="r" style={{ width: '27mm' }}>Chênh so với A</th><th style={{ width: '20mm' }}>Đang chọn</th></tr></thead>
      <tbody>{choiceItems.map(c => { const r = e.rows.find(x => x.item.id === c.id)!, u = abUnit(c.id, c.unit); return <Fragment key={c.id}>
        <tr className="sec"><td colSpan={5}>{c.name} · {c.qtyLabel}</td></tr>
        <tr><td><b>A</b> · {c.optionA.label}</td><td className="r">{c.optionA.unitPrice ? `${vnd(c.optionA.unitPrice)} đ/${u}` : ''}</td><td className="r">{vnd(c.optionA.amount)}</td><td className="r">0</td><td>{r.side === 'A' ? '● A' : ''}</td></tr>
        {c.quotes.map((q, i) => <tr key={i}><td><b>B{i + 1}</b> · {q.label}</td><td className="r">{vnd(q.unitPrice)} đ/{u}</td><td className="r">{vnd(q.amount)}</td><td className="r">{signed(q.delta)}</td><td>{r.side === 'B' && r.quote === i ? <span className="hl">● B{i + 1}</span> : ''}</td></tr>)}
      </Fragment>; })}</tbody></table>
    <Sum rows={[['Dự toán theo hợp đồng (phương án A)', vnd(project.estimate.total)], [`Chênh lệch hạng mục (B ${e.nB}/${e.rows.length})`, signed(e.direct)], ['Vật liệu phụ tính lại', signed(e.auxDelta)], ['Tổng dự toán tham khảo', vnd(e.total)], ['Giá HĐ tham khảo', <span className="hl">{vnd(e.contract)} đ</span>, true]]} />
    <p className="note">Giá hợp đồng ký {vnd(project.contract.value)} đ tính theo phương án A. {choiceMeta.priceNote} Khi chủ nhà chốt B, hai bên lập phụ lục hợp đồng.</p>
  </>;
}
