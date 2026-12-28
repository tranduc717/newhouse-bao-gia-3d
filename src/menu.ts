export interface MenuItem { path: string; label: string; short: string; ready: boolean; icon: string }
/** 14 mục — A11 thêm Báo giá nhanh, Tra cứu cấp phối (để cuối: giữ số bản BG-01…12) */
export const MENU: MenuItem[] = [
  { path: '', label: 'Tổng quan', short: 'Tổng quan', ready: true, icon: 'home' },
  { path: 'sa-ban', label: 'Sa bàn', short: 'Sa bàn', ready: true, icon: 'image' },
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
  { path: 'bao-gia-nhanh', label: 'Báo giá nhanh', short: 'Báo giá', ready: true, icon: 'calc' },
  { path: 'tra-cuu', label: 'Tra cứu cấp phối', short: 'Tra cứu', ready: true, icon: 'zoom' },
];
