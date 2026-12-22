import { useEffect } from 'react';
import { contact, legal } from '../data/project';
import type { LegalPart } from '../data/types';
import { ddmmyyyy } from '../lib/format';
import { PageHead } from '../components/Ui';
import { hashParam } from '../lib/router';

const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const VARS: Record<string, string> = {
  fields: contact.form.fields.map(f => low(f.label)).join('; '),
  required: contact.form.fields.filter(f => f.required).map(f => low(f.label)).join(', '),
  phone: contact.phone,
};
const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => VARS[k] ?? '');
const List = ({ id, title, parts }: { id: string; title: string; parts: LegalPart[] }) => <section id={id} className="scroll-mt-24 border border-navy bg-card">
  <h2 className="border-b border-navy px-4 py-3 text-xl font-bold text-ink sm:px-6">{title}</h2>
  <dl className="divide-y divide-navy/25">{parts.map(p => <div key={p.h} className="grid gap-1 px-4 py-4 sm:grid-cols-[220px_1fr] sm:gap-6 sm:px-6">
    <dt className="font-semibold text-navy">{p.h}</dt><dd className="max-w-[65ch] space-y-2 text-[15px] leading-relaxed text-ink-2">{p.t.map(t => <p key={t}>{fill(t)}</p>)}</dd></div>)}</dl>
</section>;

export default function LegalPage() {
  useEffect(() => {
    const go = () => { const m = hashParam('muc'); window.setTimeout(() => (m ? document.getElementById(m)?.scrollIntoView() : window.scrollTo(0, 0)), 60); };
    go(); window.addEventListener('hashchange', go); return () => window.removeEventListener('hashchange', go);
  }, []);
  return <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-10">
    <PageHead title="Điều khoản và bảo mật" sub={<>Cập nhật {ddmmyyyy(legal.updatedAt)}. <a className="font-semibold text-brick underline underline-offset-4" href="#dieu-khoan?muc=dieu-khoan-su-dung">Điều khoản sử dụng</a> · <a className="font-semibold text-brick underline underline-offset-4" href="#dieu-khoan?muc=bao-mat">Bảo mật thông tin</a></>} />
    <List id="dieu-khoan-su-dung" title="Điều khoản sử dụng" parts={legal.terms} />
    <List id="bao-mat" title="Bảo mật thông tin form Liên hệ" parts={legal.privacy} />
  </div>;
}
