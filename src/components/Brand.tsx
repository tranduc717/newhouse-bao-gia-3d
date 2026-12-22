export default function Brand({ small = false }: { small?: boolean }) {
  return <span className="flex items-center gap-2.5 text-left">
    <img src="brand/newhouse-icon.svg" alt="" width={40} height={40} className={small ? 'size-9' : 'size-10'} />
    <span className="leading-tight">
      <span className={`block font-extrabold tracking-[.06em] text-navy ${small ? 'text-base' : 'text-lg'}`}>NEW <span className="text-brick">HOUSE</span></span>
      <span className="label-mono block !tracking-normal">Thiết kế · Xây dựng</span>
    </span>
  </span>;
}
