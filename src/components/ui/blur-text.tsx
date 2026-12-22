// React Bits · BlurText (MIT + Commons Clause, reactbits.dev) — điểm nhấn 2/2, chỉ dùng cho tiêu đề Tổng quan.
// Bản rút gọn: hiện dần từng từ; giảm chuyển động → chữ tĩnh.
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';

export function BlurText({ text, className, delay = 0, step = 0.07 }: { text: string; className?: string; delay?: number; step?: number }) {
  const still = useReducedMotion();
  if (still) return <span className={className}>{text}</span>;
  return <span className={className}>{text.split(' ').map((w, i) => <span key={i}>{i > 0 && ' '}
    <m.span className="inline-block" initial={{ opacity: 0, filter: 'blur(8px)', y: -14 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ duration: 0.45, delay: delay + i * step, ease: 'easeOut' }}>{w}</m.span></span>)}</span>;
}
