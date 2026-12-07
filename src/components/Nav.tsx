import { useState } from 'react';
import { MENU } from '../menu';
import { go } from '../lib/router';
import { contractor } from '../data/project';
import Brand from './Brand';
import Icon from './Icon';

export function Sidebar({ route }: { route: string }) {
  return <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto bg-navy px-4 py-5 text-beige lg:flex">
    <Brand light />
    <nav className="mt-8 flex flex-col gap-0.5">
      {MENU.map(m => {
        const on = route === m.path;
        return <a key={m.path} href={`#${m.path}`} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${on ? 'bg-white/12 font-semibold text-white' : 'text-beige/80 hover:bg-white/6'} ${m.ready ? '' : 'opacity-60'}`}>
          <Icon name={m.icon} className="size-4.5" />{m.label}
          {!m.ready && <span className="ml-auto text-[10px] text-beige/50">sắp có</span>}
        </a>;
      })}
    </nav>
    <div className="mt-auto pt-6 text-[11px] leading-relaxed text-beige/60">Hồ sơ báo giá mẫu · thông tin chủ nhà đã ẩn</div>
  </aside>;
}

export function MobileNav({ route }: { route: string }) {
  const [more, setMore] = useState(false);
  const main = ['', 'mo-hinh-3d', 'du-toan', 'lien-he'].map(k => MENU.find(m => m.path === k)!); // thanh dưới điện thoại: 4 mục + Thêm
  const inMore = !main.some(m => m.path === route);
  return <>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-navy/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {main.map(m => <a key={m.path} href={`#${m.path}`} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${route === m.path ? 'font-semibold text-brick' : 'text-navy/70'}`}><Icon name={m.icon} />{m.short}</a>)}
      <button onClick={() => setMore(true)} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${inMore ? 'font-semibold text-brick' : 'text-navy/70'}`}><Icon name="layers" />Thêm</button>
    </nav>
    {more && <div className="fixed inset-0 z-50 bg-black/30 lg:hidden" onClick={() => setMore(false)}>
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={e => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><span className="font-semibold text-navy">Mục lục · {MENU.length} mục</span><button onClick={() => setMore(false)} aria-label="Đóng"><Icon name="close" /></button></div>
        <div className="grid grid-cols-3 gap-2">
          {MENU.map(m => <button key={m.path} onClick={() => { setMore(false); go(m.path); }} className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs ${route === m.path ? 'border-brick text-brick' : 'border-navy/10 text-navy'} ${m.ready ? '' : 'opacity-55'}`}><Icon name={m.icon} />{m.label}</button>)}
        </div>
      </div>
    </div>}
  </>;
}

export function MobileHeader() {
  return <header className="sticky top-0 z-30 flex items-center justify-between border-b border-navy/10 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
    <Brand small />
    <a href={`tel:${contractor.phoneE164}`} className="btn !px-2.5 !py-1 text-xs"><Icon name="phone" className="size-4" />Gọi</a>
  </header>;
}
