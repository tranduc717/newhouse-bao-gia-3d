import { useState, type ComponentType } from 'react';
import { createPortal, flushSync } from 'react-dom';
import Icon from '../components/Icon';
import { Button } from '../components/ui/button';
import { contractor } from '../data/project';

/** Trình duyệt trong app (Zalo, Facebook, Instagram, TikTok) không in được → nhắc mở bằng trình duyệt máy */
const IN_APP = /FBAN|FBAV|Zalo|Instagram|musical_ly|TikTok|BytedanceWebview/i;

/** Nút "Tải PDF": dựng trang A4 riêng rồi mở hộp thoại in của trình duyệt (chọn "Lưu dạng PDF") — không cần thư viện */
export default function PrintButton({ file, Doc }: { file: string; Doc: ComponentType }) {
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState('');
  const run = async () => {
    if (IN_APP.test(navigator.userAgent) || typeof window.print !== 'function') { setMsg('Trình duyệt trong ứng dụng không lưu được PDF. Mở trang bằng Chrome hoặc Safari rồi bấm lại.'); return; }
    flushSync(() => setOn(true));
    setMsg('Trong hộp thoại in, chọn “Lưu dạng PDF”.');
    const logo = document.querySelector<HTMLImageElement>('#print-root img');
    await Promise.race([Promise.all([logo?.decode().catch(() => undefined), document.fonts.ready]), new Promise(r => setTimeout(r, 600))]);
    const old = document.title;
    document.title = `NEW HOUSE - ${file}`; // tên file PDF gợi ý
    const back = () => { document.title = old; window.removeEventListener('afterprint', back); };
    window.addEventListener('afterprint', back);
    window.print();
  };
  return <>
    <Button variant="outline" onClick={run}><Icon name="download" />Tải PDF</Button>
    {msg && <span role="status" className="max-w-56 text-[13px] leading-snug text-ink-2">{msg}</span>}
    {on && createPortal(<div id="print-root">
      <table className="sheet"><thead><tr><td><div className="phead">
        <div className="pbrand"><img src="brand/newhouse-icon.svg" alt="" /><span>NEW <span className="hl">HOUSE</span><br /><small>Thiết kế · Xây dựng</small></span></div>
        <div className="mono" style={{ textAlign: 'right' }}>{contractor.brand}<br />{contractor.title} {contractor.representative} · {contractor.phone}<br />{contractor.address}</div>
      </div></td></tr></thead>
        <tbody><tr><td><Doc /></td></tr></tbody>
        <tfoot><tr><td><div className="pfoot">Báo giá tham khảo — giá trọn gói theo HĐ</div></td></tr></tfoot></table>
    </div>, document.body)}
  </>;
}
