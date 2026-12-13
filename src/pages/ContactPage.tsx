import { useState, type FormEvent } from 'react';
import { contact as ct, contractor, project } from '../data/project';
import type { FormField } from '../data/types';
import { Card, PageHead } from '../components/Ui';
import Icon from '../components/Icon';
import { allItems } from '../lib/estimate';
import { sendLead } from '../lib/leads';

type Vals = Record<string, string>;
const fields = ct.form.fields;
const empty = (): Vals => Object.fromEntries(fields.map(f => [f.name, '']));
const digits = (s: string) => s.replace(/[\s.\-()]/g, '');

function validate(v: Vals, agree: boolean): Record<string, string> {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const x = v[f.name].trim();
    if (f.required && !x) e[f.name] = 'Vui lòng nhập';
    else if (x && f.pattern && !new RegExp(f.pattern).test(digits(x))) e[f.name] = 'Số điện thoại 10 số, bắt đầu bằng 0';
  }
  if (!agree) e.agree = 'Cần đồng ý để NEW HOUSE liên hệ lại';
  return e;
}
/** Tin nhắn soạn sẵn từ form — dùng khi gửi lên máy chủ lỗi: khách chép gửi qua Zalo / SMS */
const message = (v: Vals) => ['Chào NEW HOUSE, tôi cần tư vấn xây nhà:', ...fields.filter(f => v[f.name].trim()).map(f => `- ${f.label}: ${v[f.name].trim()}`), `(gửi từ trang báo giá mẫu ${project.site.street})`].join('\n');

export default function ContactPage() {
  const [v, setV] = useState<Vals>(empty);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle');
  const [failWhy, setFailWhy] = useState('');
  const [trap, setTrap] = useState(''); // ô ẩn chống bot: người thật không thấy, không điền
  const [copied, setCopied] = useState(false);
  const set = (k: string, x: string) => { setV(o => ({ ...o, [k]: x })); if (err[k]) setErr(o => { const n = { ...o }; delete n[k]; return n; }); };
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (state === 'sending' || state === 'ok') return;
    const e = validate(v, agree); setErr(e);
    if (Object.keys(e).length) { document.getElementById(`f-${Object.keys(e)[0]}`)?.focus(); return; }
    setSent(message(v)); setCopied(false); setState('sending');
    const r = trap ? { ok: true as const } : await sendLead(v, `${location.pathname}${location.hash}`);
    if (r.ok) setState('ok'); else { setState('fail'); setFailWhy(r.reason); }
    window.setTimeout(() => document.getElementById('lead-done')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };
  const again = () => { setV(empty()); setAgree(false); setSent(null); setState('idle'); setFailWhy(''); };
  const copy = async () => { try { await navigator.clipboard.writeText(sent ?? ''); setCopied(true); } catch { setCopied(false); } };

  return <div className="space-y-4 p-3 sm:p-6">
    <PageHead title="Liên hệ" sub="Tư vấn, khảo sát, báo giá nhà phố — thiết kế, xin phép, thi công" />

    <section className="overflow-hidden rounded-3xl bg-navy p-5 text-beige sm:p-6">
      <div className="text-xs uppercase tracking-[.2em] text-beige/60">{contractor.brand}</div>
      <div className="mt-1 text-xl font-bold text-white">{contractor.title} {contractor.representative}</div>
      <a href={`tel:${ct.phoneE164}`} className="num mt-1 block text-2xl font-bold text-white">{ct.phone}</a>
      <div className="mt-1 flex items-start gap-1.5 text-sm text-beige/85"><Icon name="pin" className="mt-0.5 size-4 shrink-0" />{contractor.address}</div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <a href={`tel:${ct.phoneE164}`} className="btn justify-center !border-transparent !bg-brick-deep !text-white"><Icon name="phone" className="size-4" />Gọi</a>
        <a href={ct.zalo} target="_blank" rel="noopener noreferrer" className="btn justify-center !border-white/20 !bg-white/10 !text-white"><Icon name="chat" className="size-4" />Zalo</a>
        <a href={ct.mapUrl} target="_blank" rel="noopener noreferrer" className="btn justify-center !border-white/20 !bg-white/10 !text-white"><Icon name="map" className="size-4" />Bản đồ</a>
      </div>
    </section>

    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <Card title="Gửi yêu cầu báo giá" sub="NEW HOUSE gọi lại để hẹn khảo sát. Trường có * là bắt buộc.">
        <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
          {fields.map(f => <Field key={f.name} f={f} value={v[f.name]} error={err[f.name]} onChange={x => set(f.name, x)} />)}
          <label className="flex cursor-pointer items-start gap-2 text-[12px] leading-snug text-navy/75 sm:col-span-2">
            <input id="f-agree" type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); if (err.agree) setErr(o => { const n = { ...o }; delete n.agree; return n; }); }} className="mt-0.5 size-4 shrink-0 accent-[#C8553D]" />
            <span>{ct.form.consent} *{err.agree && <span className="block text-red-600">{err.agree}</span>}</span>
          </label>
          <input type="text" name="website" value={trap} onChange={e => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <button type="submit" disabled={state === 'sending' || state === 'ok'} className="btn btn-on disabled:opacity-60"><Icon name="send" className="size-4" />{state === 'sending' ? 'Đang gửi…' : state === 'ok' ? 'Đã gửi' : 'Gửi yêu cầu'}</button>
            <span className="text-[11px] text-navy/50">{ct.form.privacyNote}</span>
          </div>
        </form>
        {state === 'ok' && <div id="lead-done" role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><Icon name="check" className="size-4" />Đã gửi yêu cầu</div>
          <p className="mt-1 text-[12px] text-emerald-900/80">{ct.form.status}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a href={`tel:${ct.phoneE164}`} className="btn btn-on !py-1 text-xs"><Icon name="phone" className="size-4" />Cần gấp? Gọi ngay</a>
            <a href={ct.zalo} target="_blank" rel="noopener noreferrer" className="btn !py-1 text-xs"><Icon name="chat" className="size-4" />Nhắn Zalo</a>
            <button type="button" onClick={again} className="btn !py-1 text-xs">Gửi yêu cầu khác</button>
          </div>
        </div>}
        {state === 'fail' && sent && <div id="lead-done" role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900"><Icon name="send" className="size-4" />Chưa gửi được ({failWhy})</div>
          <p className="mt-1 text-[12px] text-amber-900/80">{ct.form.fallback}</p>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-white p-2 text-[12px] text-navy">{sent}</pre>
          <div className="mt-2 flex flex-wrap gap-2">
            <button onClick={copy} className="btn !py-1 text-xs"><Icon name="copy" className="size-4" />{copied ? 'Đã chép' : 'Chép nội dung'}</button>
            <a href={ct.zalo} target="_blank" rel="noopener noreferrer" className="btn !py-1 text-xs"><Icon name="chat" className="size-4" />Mở Zalo, dán gửi</a>
            <a href={`sms:${ct.phoneE164}?&body=${encodeURIComponent(sent)}`} className="btn !py-1 text-xs"><Icon name="send" className="size-4" />Gửi SMS</a>
            <a href={`tel:${ct.phoneE164}`} className="btn btn-on !py-1 text-xs"><Icon name="phone" className="size-4" />Gọi ngay</a>
            <button type="button" onClick={() => { setState('idle'); setSent(null); }} className="btn !py-1 text-xs">Thử gửi lại</button>
          </div>
        </div>}
      </Card>

      <div className="space-y-4">
        <Card title="NEW HOUSE nhận làm">
          <ul className="space-y-1.5 text-[13px] text-navy/85">{ct.services.map(s => <li key={s} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />{s}</li>)}</ul>
        </Card>
        <Card title="Trang mẫu này có gì">
          <div className="grid grid-cols-2 gap-1.5 text-[12px]">
            {[['mo-hinh-3d', 'Mô hình 3D'], ['du-toan', `Dự toán ${allItems.length} dòng`], ['tien-do', `Tiến độ ${project.contract.durationDays} ngày`], ['phuong-an', 'Phương án A/B'], ['xin-phep', 'Xin phép'], ['hop-dong', '4 mẫu hợp đồng']].map(([k, l]) =>
              <a key={k} href={`#${k}`} className="flex items-center justify-between rounded-lg border border-navy/10 px-2 py-1.5 text-navy hover:border-brick/50">{l}<Icon name="chevron" className="size-3.5 text-navy/40" /></a>)}
          </div>
        </Card>
        <p className="text-[11px] text-navy/50">{ct.form.privacyNote}</p>
      </div>
    </div>
  </div>;
}

function Field({ f, value, error, onChange }: { f: FormField; value: string; error?: string; onChange: (v: string) => void }) {
  const id = `f-${f.name}`;
  const cls = `input ${error ? '!border-red-400' : ''}`;
  const wide = f.type === 'textarea';
  return <label htmlFor={id} className={`block text-[12px] text-navy/75 ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="mb-1 block font-medium text-navy">{f.label}{f.required && ' *'}</span>
    {f.type === 'select'
      ? <select id={id} value={value} onChange={e => onChange(e.target.value)} className={cls}><option value="">— chọn —</option>{f.options!.map(o => <option key={o}>{o}</option>)}</select>
      : f.type === 'textarea'
        ? <textarea id={id} value={value} rows={3} placeholder={f.placeholder} onChange={e => onChange(e.target.value)} className={cls} />
        : <input id={id} type={f.type} inputMode={f.type === 'tel' ? 'tel' : undefined} autoComplete={f.type === 'tel' ? 'tel' : f.name === 'ho_ten' ? 'name' : undefined} value={value} placeholder={f.placeholder} onChange={e => onChange(e.target.value)} className={cls} />}
    {error && <span className="mt-0.5 block text-red-600">{error}</span>}
  </label>;
}
