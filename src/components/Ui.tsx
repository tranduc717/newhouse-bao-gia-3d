import type { ReactNode } from 'react';
import { MENU } from '../menu';
import { useRoute } from '../lib/router';
import Icon from './Icon';
import { Badge } from './ui/badge';
import { Card as Box, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

/** Đầu trang chung kiểu bản vẽ: số bản + tiêu đề + đường kích thước + mô tả + nhãn kiểm (✓ / ⚠) */
export function PageHead({ title, sub, ok, okText, issues, right }: { title: string; sub?: ReactNode; ok?: boolean; okText?: string; issues?: string[]; right?: ReactNode }) {
  const route = useRoute(), n = MENU.findIndex(m => m.path === route) + 1;
  return <header className="space-y-3 pb-1">
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <p className="label-mono uppercase">{n ? `Bản BG-${String(n).padStart(2, '0')}` : 'Phụ lục'} · Hồ sơ báo giá xây nhà</p>
        <h1 className="mt-1 text-[28px] leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
      </div>
      {right && <div className="flex flex-wrap items-center gap-2 print:hidden">{right}</div>}
    </div>
    <div className="dim" aria-hidden />
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 pt-1">
      {sub && <p className="max-w-3xl text-[15px] leading-relaxed text-ink-2">{sub}</p>}
      {ok !== undefined && <Badge variant={ok ? 'ok' : 'error'}>{ok ? `✓ ${okText}` : `⚠ ${issues?.join('; ')}`}</Badge>}
    </div>
  </header>;
}

export function Card({ title, sub, children, className = '', right, id }: { title?: ReactNode; sub?: ReactNode; children: ReactNode; className?: string; right?: ReactNode; id?: string }) {
  return <Box id={id} className={className}>
    {(title || sub) && <CardHeader>{title && <CardTitle>{title}</CardTitle>}{right}{sub && <CardDescription>{sub}</CardDescription>}</CardHeader>}
    <CardContent>{children}</CardContent>
  </Box>;
}

/** Tiêu đề mục đánh số (Tổng quan 01–05) */
export function SecHead({ n, children, right }: { n: string; children: ReactNode; right?: ReactNode }) {
  return <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1"><span className="font-mono text-sm text-brick">{n}</span><h2 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">{children}</h2>{right && <span className="ml-auto">{right}</span>}</div>;
}

const WHO: Record<string, [string, string]> = {
  A: ['Chủ nhà', 'bg-amber-50 text-amber-800 border-amber-200'],
  B: ['NEW HOUSE', 'bg-navy text-white border-navy'],
  AB: ['Hai bên', 'bg-beige text-navy border-navy/35'],
  CQ: ['UBND phường', 'bg-sky-50 text-sky-800 border-sky-200'],
  '-': ['Không gồm', 'bg-card text-navy/40 border-navy/25'],
};
export const whoLabel = (w: string) => WHO[w]?.[0] ?? w;
export function Who({ w, short = false }: { w: string; short?: boolean }) {
  const [l, cls] = WHO[w] ?? [w, 'bg-card text-navy border-navy/25'];
  return <span className={`chip shrink-0 whitespace-nowrap border !px-1.5 ${cls}`}>{short ? (w === 'B' ? 'NH' : w === 'A' ? 'CN' : w === 'AB' ? 'A+B' : w === 'CQ' ? 'P' : '–') : l}</span>;
}

export function Tick({ on }: { on: boolean }) {
  return on ? <Icon name="check" className="size-4 shrink-0 text-emerald-600" /> : <Icon name="close" className="size-4 shrink-0 text-navy/30" />;
}

/** Hàng khóa – giá trị */
export function KV({ k, v, sub, cls = '' }: { k: ReactNode; v: ReactNode; sub?: ReactNode; cls?: string }) {
  return <div className={`flex items-baseline justify-between gap-3 ${cls}`}><span className="text-navy/75">{k}{sub && <span className="block text-[12px] text-navy/50">{sub}</span>}</span><span className="num text-right font-medium text-navy">{v}</span></div>;
}
