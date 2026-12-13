-- T4: lưu yêu cầu báo giá từ form Liên hệ (web báo giá 3D NEW HOUSE)
-- Bảng nằm chung project Supabase với app khác nên đặt tiền tố newhouse_.
-- Khách (anon) chỉ được THÊM dòng; không ai đọc được qua API công khai.
-- NEW HOUSE xem danh sách trong Supabase Dashboard → Table Editor → newhouse_leads.
create table if not exists public.newhouse_leads (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  ho_ten        text not null check (char_length(btrim(ho_ten)) between 1 and 100),
  dien_thoai    text not null check (dien_thoai ~ '^(0|\+84)[0-9]{9}$'),
  dia_diem      text check (char_length(dia_diem) <= 200),
  kich_thuoc_lo text check (char_length(kich_thuoc_lo) <= 100),
  so_tang       text check (char_length(so_tang) <= 50),
  hinh_thuc     text check (char_length(hinh_thuc) <= 80),
  ngan_sach     text check (char_length(ngan_sach) <= 50),
  khoi_cong     text check (char_length(khoi_cong) <= 50),
  ghi_chu       text check (char_length(ghi_chu) <= 2000),
  dong_y        boolean not null check (dong_y),
  trang         text check (char_length(trang) <= 200),
  trang_thai    text not null default 'moi' check (trang_thai in ('moi', 'da_goi', 'hen_khao_sat', 'da_bao_gia', 'khong_lien_he_duoc', 'dong'))
);

comment on table public.newhouse_leads is 'Yêu cầu báo giá từ form Liên hệ — web báo giá 3D NEW HOUSE (T4)';

alter table public.newhouse_leads enable row level security;

revoke all on public.newhouse_leads from anon, authenticated;
grant insert (ho_ten, dien_thoai, dia_diem, kich_thuoc_lo, so_tang, hinh_thuc, ngan_sach, khoi_cong, ghi_chu, dong_y, trang)
  on public.newhouse_leads to anon;

drop policy if exists "khach gui yeu cau" on public.newhouse_leads;
create policy "khach gui yeu cau" on public.newhouse_leads
  for insert to anon
  with check (dong_y and trang_thai = 'moi');
