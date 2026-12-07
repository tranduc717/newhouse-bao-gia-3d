export interface MenuItem { path: string; label: string; short: string; ready: boolean; icon: string }
/** 12 mục — đủ trang từ phiên A7 */
export const MENU: MenuItem[] = [
  { path: '', label: 'Tổng quan', short: 'Tổng quan', ready: true, icon: 'home' },
  { path: 'mo-hinh-3d', label: 'Mô hình 3D', short: '3D', ready: true, icon: 'cube' },
  { path: 'du-toan', label: 'Dự toán chi tiết', short: 'Dự toán', ready: true, icon: 'table' },
  { path: 'tien-do', label: 'Tiến độ & thanh toán', short: 'Tiến độ', ready: true, icon: 'calendar' },
  { path: 'phuong-an', label: 'Phương án A/B', short: 'A/B', ready: true, icon: 'swap' },
  { path: 'cong-trinh', label: 'Công trình', short: 'Công trình', ready: true, icon: 'pin' },
  { path: 'ho-so', label: 'Hồ sơ thiết kế', short: 'Hồ sơ', ready: true, icon: 'doc' },
  { path: 'xin-phep', label: 'Xin phép xây dựng', short: 'Xin phép', ready: true, icon: 'stamp' },
  { path: 'hop-dong', label: 'Hợp đồng', short: 'Hợp đồng', ready: true, icon: 'pen' },
  { path: 'vat-tu', label: 'Vật tư', short: 'Vật tư', ready: true, icon: 'box' },
  { path: 'bao-hanh', label: 'Bảo hành', short: 'Bảo hành', ready: true, icon: 'shield' },
  { path: 'lien-he', label: 'Liên hệ', short: 'Liên hệ', ready: true, icon: 'phone' },
];
