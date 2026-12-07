export default function Brand({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  return <div className="flex items-center gap-2.5">
    <img src={light ? 'brand/newhouse-icon-light.svg' : 'brand/newhouse-icon.svg'} alt="" className={small ? 'size-8' : 'size-10'} />
    <div className="leading-tight">
      <div className={`font-bold tracking-wide ${light ? 'text-beige' : 'text-navy'} ${small ? 'text-base' : 'text-lg'}`}>NEW <span className="text-brick">HOUSE</span></div>
      <div className={`text-[11px] ${light ? 'text-beige/70' : 'text-navy/60'}`}>Thiết kế · Xây dựng</div>
    </div>
  </div>;
}
