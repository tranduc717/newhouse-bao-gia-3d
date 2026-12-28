import { useState } from 'react';
import { MENU } from '../menu';
import { contact, contractor } from '../data/project';
import Brand from './Brand';
import Icon from './Icon';
import { Button } from './ui/button';
import { Dialog, DialogClose, DialogTitle, SheetContent } from './ui/dialog';

const pick = (ks: string[]) => ks.map(k => MENU.find(m => m.path === k)!);
const TOP = pick(['', 'bao-gia-nhanh', 'sa-ban', 'du-toan', 'tien-do', 'phuong-an', 'lien-he']);
const REST = MENU.filter(m => !TOP.includes(m));
const BOTTOM = pick(['', 'bao-gia-nhanh', 'du-toan', 'lien-he']); // thanh dưới điện thoại: 4 mục + Thêm

export function Header({ route }: { route: string }) {
  const inRest = REST.some(m => m.path === route);
  const link = (on: boolean) => `flex h-full items-center border-b-2 pt-0.5 text-[15px] font-medium whitespace-nowrap transition-colors ${on ? 'border-brick text-brick' : 'border-transparent text-navy hover:text-brick'}`;
  return <header className="sticky top-0 z-30 h-[var(--hh)] border-b border-navy bg-background/95 backdrop-blur-sm print:hidden">
    <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between gap-6 px-4 sm:px-8">
      <a href="#"><Brand small /></a>
      <nav aria-label="Menu chính" className="hidden h-full flex-1 items-center gap-4 lg:flex xl:gap-6">
        {TOP.map(m => <a key={m.path} href={`#${m.path}`} aria-current={route === m.path ? 'page' : undefined} className={link(route === m.path)}>{m.label !== m.short && (m.path === 'phuong-an' || m.path === 'bao-gia-nhanh') ? <><span className="xl:hidden">{m.short}</span><span className="hidden xl:inline">{m.label}</span></> : m.short}</a>)}
        <button popoverTarget="menu-them" className={`${link(inRest)} cursor-pointer gap-1`}>Thêm<Icon name="chevron" className="size-3.5 rotate-90" /></button>
        <div id="menu-them" popover="auto" className="fixed inset-auto top-[calc(var(--hh)-1px)] right-[max(2rem,calc((100vw-1240px)/2+2rem))] m-0 w-64 border border-navy bg-card p-0 text-navy">
          {REST.map(m => <a key={m.path} href={`#${m.path}`} onClick={() => document.getElementById('menu-them')?.hidePopover()} className={`flex items-center gap-3 border-b border-navy/20 px-4 py-3 text-[15px] last:border-0 hover:bg-muted ${route === m.path ? 'font-semibold text-brick' : ''}`}><Icon name={m.icon} className="size-4.5" />{m.label}</a>)}
        </div>
      </nav>
      <Button asChild className="hidden lg:inline-flex"><a href={contact.zalo} target="_blank" rel="noopener noreferrer"><Icon name="chat" />Nhắn Zalo</a></Button>
      <Button asChild size="sm" variant="outline" className="h-10 lg:hidden"><a href={`tel:${contractor.phoneE164}`}><Icon name="phone" />Gọi</a></Button>
    </div>
  </header>;
}

export function MobileNav({ route }: { route: string }) {
  const [more, setMore] = useState(false);
  const inMore = !BOTTOM.some(m => m.path === route);
  const cls = (on: boolean) => `flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 text-[12px] ${on ? 'border-brick font-semibold text-brick' : 'border-transparent text-ink-2'}`;
  return <>
    <nav aria-label="Menu nhanh" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-navy bg-card pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
      {BOTTOM.map(m => <a key={m.path} href={`#${m.path}`} aria-current={route === m.path ? 'page' : undefined} className={cls(route === m.path)}><Icon name={m.icon} />{m.short}</a>)}
      <button onClick={() => setMore(true)} aria-haspopup="dialog" className={cls(inMore)}><Icon name="layers" />Thêm</button>
    </nav>
    <Dialog open={more} onOpenChange={setMore}>
      <SheetContent>
        <div className="mb-3 flex items-center justify-between"><DialogTitle>Mục lục · {MENU.length} mục</DialogTitle><DialogClose className="grid size-11 place-items-center" aria-label="Đóng"><Icon name="close" /></DialogClose></div>
        <div className="grid grid-cols-3 border-t border-l border-navy/40">
          {MENU.map(m => <a key={m.path} href={`#${m.path}`} onClick={() => setMore(false)} className={`flex min-h-20 flex-col items-center justify-center gap-1.5 border-r border-b border-navy/40 p-2 text-center text-[13px] ${route === m.path ? 'bg-muted font-semibold text-brick' : 'text-navy'}`}><Icon name={m.icon} />{m.label}</a>)}
        </div>
        <a href="#dieu-khoan" onClick={() => setMore(false)} className="mt-3 block py-2 text-sm text-ink-2 underline underline-offset-4">Điều khoản và bảo mật</a>
      </SheetContent>
    </Dialog>
  </>;
}
