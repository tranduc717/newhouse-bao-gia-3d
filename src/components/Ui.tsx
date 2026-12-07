import type { ReactNode } from 'react';
import Icon from './Icon';

/** Đầu trang chung: tiêu đề + mô tả + chip kiểm (✓ / ⚠) */
export function PageHead({ title, sub, ok, okText, issues, right }: { title: string; sub?: ReactNode; ok?: boolean; okText?: string; issues?: string[]; right?: ReactNode }) {
  return <header className="flex flex-wrap items-end justify-between gap-2">
    <div><h1 className="text-xl font-bold text-navy">{title}</h1>{sub && <p className="text-xs text-navy/60">{sub}</p>}</div>
    {ok !== undefined && <span className={`chip ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{ok ? `✓ ${okText}` : `⚠ ${issues?.join('; ')}`}</span>}
    {right}
  </header>;
}

export function Card({ title, sub, children, className = '', right, id }: { title?: ReactNode; sub?: ReactNode; children: ReactNode; className?: string; right?: ReactNode; id?: string }) {
  return <section id={id} className={`card scroll-mt-20 p-4 ${className}`}>
    {title && <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-semibold text-navy">{title}</h2>{right}</div>}
    {sub && <p className="-mt-1 mb-2 text-[11px] leading-snug text-navy/60">{sub}</p>}
    {children}
  </section>;
}

const WHO: Record<string, [string, string]> = {
  A: ['Chủ nhà', 'bg-amber-50 text-amber-800 border-amber-200'],
  B: ['NEW HOUSE', 'bg-navy text-white border-navy'],
  AB: ['Hai bên', 'bg-beige text-navy border-navy/15'],
  CQ: ['UBND phường', 'bg-sky-50 text-sky-800 border-sky-200'],
  '-': ['Không gồm', 'bg-white text-navy/40 border-navy/10'],
};
export const whoLabel = (w: string) => WHO[w]?.[0] ?? w;
export function Who({ w, short = false }: { w: string; short?: boolean }) {
  const [l, cls] = WHO[w] ?? [w, 'bg-white text-navy border-navy/10'];
  return <span className={`chip shrink-0 whitespace-nowrap border !px-1.5 ${cls}`}>{short ? (w === 'B' ? 'NH' : w === 'A' ? 'CN' : w === 'AB' ? 'A+B' : w === 'CQ' ? 'P' : '–') : l}</span>;
}

export function Tick({ on }: { on: boolean }) {
  return on ? <Icon name="check" className="size-4 shrink-0 text-emerald-600" /> : <Icon name="close" className="size-4 shrink-0 text-navy/30" />;
}

/** Hàng khóa – giá trị */
export function KV({ k, v, sub, cls = '' }: { k: ReactNode; v: ReactNode; sub?: ReactNode; cls?: string }) {
  return <div className={`flex items-baseline justify-between gap-3 ${cls}`}><span className="text-navy/75">{k}{sub && <span className="block text-[11px] text-navy/50">{sub}</span>}</span><span className="num text-right font-medium text-navy">{v}</span></div>;
}
