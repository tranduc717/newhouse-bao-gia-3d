import d3 from '../data/d3_du_toan_dinh_muc.json';
import { project, sections } from '../data/project';

/* ───────── Dự toán định mức tham khảo (D3) — đọc nguyên văn D3/D3_du_toan_dinh_muc.json (schema D3-1.5) */
export interface NormSection { muc: string; hd: number; tHamY: number; tDinhMuc: number; tBaoGia: number; gxdtt: number; chenh: number; tyLe: number }
export interface NormGroup { nhom: string; ten: string; T: number; dong: number }
export interface NormVersion { GXDTT: number; Gxd: number; Gxd_duPhong: number; GXDCT: number; ghiChu: string }
export const norm = d3 as unknown as {
  schema: string; ngay: string; khuVuc: string; tinh: string; donVi: string;
  nguon: Record<'khoiLuong' | 'dinhMuc' | 'gia' | 'tongHop' | 'qldaTv', string>;
  thamSo: { chiSoNam: number; chiSoNamNguon: string; kps: number; vat: number; giaDinh: string[] } & Record<string, unknown>;
  tong: Record<'VL' | 'NC' | 'M' | 'T_dinhMuc' | 'T_baoGia' | 'C' | 'TT' | 'TL' | 'GXDTT' | 'nhaTam' | 'Gxd' | 'vatGxd' | 'GxdSauThue' | 'QLDA' | 'tuVan' | 'thietKeCapIV' | 'duPhongKL' | 'duPhongTruotGia' | 'GXDCT' | 'Gxd_duPhong' | 'hopDong' | 'chenh_Gxd_duPhong_vs_HD' | 'tyLe_Gxd_duPhong_vs_HD', number>;
  soHopDong: NormSection[]; nhom: NormGroup[];
  viec17: { cach: string; dieuChinh: { C: number; D: number } };
  hienThi: { tieuDe: string; cau: string; luuY: string };
} & Record<string, unknown>;

/** Các bản D3 trước (v14 → v10) để so */
export const normHistory = Object.entries(d3 as Record<string, unknown>)
  .filter(([k]) => /^v1\d$/.test(k)).map(([k, v]) => ({ id: k, ...(v as NormVersion) }));
export const sectionName = (m: string) => sections.find(s => s.code === m)?.name ?? m;
/** Đối chiếu nhanh: số D3 khớp giá HĐ và tiểu mục web */
export const normMatches = norm.tong.hopDong === project.contract.value && norm.soHopDong.every(r => r.hd === sections.find(s => s.code === r.muc)?.subtotal);
