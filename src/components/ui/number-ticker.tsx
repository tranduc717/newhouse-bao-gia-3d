// Magic UI · NumberTicker (MIT, magicui.design) — điểm nhấn 1/2, chỉ dùng cho giá trọn gói ở Tổng quan.
// Chỉnh: định dạng vi-VN; người dùng giảm chuyển động và trình đọc màn hình nhận ngay số cuối.
import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { vnd } from '@/lib/format';
import { cn } from '@/lib/utils';

export function NumberTicker({ value, startValue = 0, className }: { value: number; startValue?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  const mv = useMotionValue(startValue);
  const spring = useSpring(mv, { damping: 30, stiffness: 200 });
  const seen = useInView(ref, { once: true });
  // chờ trang tải xong mới đếm, không tranh máy với ảnh bìa
  useEffect(() => {
    if (!seen || still) return;
    let t = 0;
    const go = () => { t = window.setTimeout(() => mv.set(value), 300); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener('load', go); };
  }, [seen, still, mv, value]);
  useEffect(() => spring.on('change', v => { if (ref.current) ref.current.textContent = vnd(Math.abs(v - value) < value * 1e-3 ? value : v); }), [spring, value]);
  return <><span ref={ref} aria-hidden className={cn('num', className)}>{vnd(still ? value : startValue)}</span><span className="sr-only">{vnd(value)}</span></>;
}
