import { Component, lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react';
import Icon from '../components/Icon';

/**
 * Tăng tốc điện thoại: gói 3D (three + R3F, ~1 MB, ~260 KB nén) KHÔNG nằm trong gói của trang.
 * Trang hiện chữ, bảng số liệu ngay; khung 3D hiện ô chờ nhẹ rồi tự thay bằng mô hình khi tải xong.
 */
const load = () => import('./HouseCanvas');
type Props = ComponentProps<typeof import('./HouseCanvas').default>;

function Box({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={`grid place-items-center bg-[#f6f1e8] p-4 text-center text-xs text-navy/70 ${className ?? ''}`}>{children}</div>;
}

class Guard extends Component<{ fallback: (retry: () => void) => ReactNode; onRetry: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? this.props.fallback(() => { this.setState({ failed: false }); this.props.onRetry(); }) : this.props.children;
  }
}

export default function House3D(props: Props) {
  // Mạng chập chờn: gói 3D tải hỏng thì cho bấm thử lại (tạo lazy mới để tải lại), trang vẫn dùng bình thường
  const [Lazy, setLazy] = useState(() => lazy(load));
  const wait = <Box className={props.className}>
    <div className="flex flex-col items-center gap-2">
      <Icon name="cube" className="size-7 animate-pulse text-navy/40" />
      <span>Đang tải mô hình 3D…</span>
    </div>
  </Box>;
  return <Guard onRetry={() => setLazy(() => lazy(load))} fallback={retry => <Box className={props.className}>
    <div className="flex flex-col items-center gap-2">
      <span>Chưa tải được mô hình 3D (mạng yếu). Số liệu bên dưới vẫn xem đầy đủ.</span>
      <button className="btn" onClick={retry}>Tải lại 3D</button>
    </div>
  </Box>}>
    <Suspense fallback={wait}><Lazy {...props} /></Suspense>
  </Guard>;
}

/** Tải sẵn gói 3D khi trang đã rảnh, chỉ khi mạng tốt và không bật tiết kiệm dữ liệu */
export function warm3D() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c?.saveData || (c?.effectiveType && c.effectiveType !== '4g')) return;
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const go = () => { load().catch(() => {}); };
  const start = () => setTimeout(() => (idle ? idle(go, { timeout: 4000 }) : go()), 2500);
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
}
