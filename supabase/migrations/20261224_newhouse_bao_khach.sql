-- T3: chống spam form Liên hệ + báo khách mới qua email và Zalo Bot.
-- Bảng, khóa nội bộ nằm ở schema newhouse_private (API công khai không với tới).
create schema if not exists newhouse_private;
revoke all on schema newhouse_private from public, anon, authenticated;

create table if not exists newhouse_private.config (key text primary key, value text not null);
create table if not exists newhouse_private.rate (
  at timestamptz not null default now(), ip_hash text, phone_hash text not null
);
create index if not exists rate_at_idx on newhouse_private.rate (at);
alter table newhouse_private.config enable row level security;
alter table newhouse_private.rate enable row level security;
revoke all on all tables in schema newhouse_private from public, anon, authenticated;

-- Khóa nội bộ sinh ngay trong máy chủ, không ai cần chép ra ngoài
insert into newhouse_private.config (key, value) values
  ('token', encode(extensions.gen_random_bytes(32), 'hex')),
  ('salt', encode(extensions.gen_random_bytes(16), 'hex')),
  ('zalo_webhook_secret', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (key) do nothing;

alter table public.newhouse_leads
  add column if not exists bao_email_luc timestamptz,
  add column if not exists bao_zalo_luc timestamptz,
  add column if not exists bao_bat_dau timestamptz,
  add column if not exists bao_lan smallint not null default 0,
  add column if not exists bao_loi text;
-- Khách có từ trước T3: không báo lại
update public.newhouse_leads set bao_lan = 99 where bao_email_luc is null and bao_lan = 0;

-- ── Chống spam ──
create or replace function newhouse_private.chong_spam() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  h json; ip text; muoi text; ih text; ph text; n_ip int; n_phone int; n_all int;
begin
  if new.ho_ten ~* '(https?://|www\.)' or
     (select count(*) from regexp_matches(coalesce(new.ghi_chu, ''), 'https?://', 'gi')) > 2 then
    raise exception 'Nội dung không hợp lệ' using errcode = 'PT422';
  end if;
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  ip := coalesce(h->>'cf-connecting-ip', btrim(split_part(h->>'x-forwarded-for', ',', 1)));
  select value into muoi from newhouse_private.config where key = 'salt';
  ih := case when coalesce(ip, '') <> '' then encode(extensions.digest(muoi || ip, 'sha256'), 'hex') end;
  ph := encode(extensions.digest(muoi || regexp_replace(new.dien_thoai, '^\+84', '0'), 'sha256'), 'hex');
  perform pg_advisory_xact_lock(hashtext('newhouse_leads_rate'));
  delete from newhouse_private.rate where at < now() - interval '24 hours';
  select count(*) filter (where ip_hash = ih and at > now() - interval '1 hour'),
         count(*) filter (where phone_hash = ph),
         count(*) filter (where at > now() - interval '1 hour')
    into n_ip, n_phone, n_all from newhouse_private.rate;
  if n_ip >= 8 or n_phone >= 3 or n_all >= 60 then
    raise exception 'Gửi quá nhiều lần' using errcode = 'PT429';
  end if;
  insert into newhouse_private.rate (ip_hash, phone_hash) values (ih, ph);
  return new;
end $$;
drop trigger if exists newhouse_chong_spam on public.newhouse_leads;
create trigger newhouse_chong_spam before insert on public.newhouse_leads
  for each row execute function newhouse_private.chong_spam();

-- ── Gọi hàm máy chủ báo khách (chạy nền sau khi dữ liệu đã lưu; lỗi thì bỏ qua) ──
create or replace function newhouse_private.goi_ham(p_action text) returns bigint
language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://uxjzvsftxyabftjgnvzz.supabase.co/functions/v1/newhouse-bao-khach',
    body := jsonb_build_object('action', p_action),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-newhouse-token', (select value from newhouse_private.config where key = 'token')),
    timeout_milliseconds := 30000)
$$;
create or replace function newhouse_private.bao_khach() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin perform newhouse_private.goi_ham('notify');
  exception when others then raise warning 'newhouse bao_khach: %', sqlerrm; end;
  return null;
end $$;
drop trigger if exists newhouse_bao_khach on public.newhouse_leads;
create trigger newhouse_bao_khach after insert on public.newhouse_leads
  for each row execute function newhouse_private.bao_khach();
revoke all on all functions in schema newhouse_private from public, anon, authenticated;

-- ── Hàm cho Edge Function (chỉ service_role gọi được, vẫn phải có khóa nội bộ) ──
-- Lấy khách chưa báo đủ 2 kênh trong 3 ngày; kênh lỗi được gửi lại khi có khách kế tiếp, tối đa 6 lần
create or replace function public.newhouse_notify_claim(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if p_token is distinct from (select value from newhouse_private.config where key = 'token') then return null; end if;
  with c as (
    select id from public.newhouse_leads
    where created_at > now() - interval '3 days' and bao_lan < 6
      and (bao_email_luc is null or bao_zalo_luc is null)
      and (bao_bat_dau is null or bao_bat_dau < now() - interval '2 minutes')
    order by id desc limit 5 for update skip locked
  ), u as (
    update public.newhouse_leads l set bao_lan = bao_lan + 1, bao_bat_dau = now(), bao_loi = null
    from c where l.id = c.id returning l.*
  )
  select jsonb_build_object('leads', coalesce((select jsonb_agg(to_jsonb(u) order by u.id) from u), '[]'::jsonb),
    'config', (select jsonb_object_agg(key, value) from newhouse_private.config where key in ('email_to', 'zalo_chat_id', 'zalo_webhook_secret')))
    into r;
  return r;
end $$;

create or replace function public.newhouse_notify_done(p_token text, p_id bigint, p_email boolean, p_zalo boolean, p_loi text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_token is distinct from (select value from newhouse_private.config where key = 'token') then return; end if;
  update public.newhouse_leads set
    bao_email_luc = case when p_email then coalesce(bao_email_luc, now()) else bao_email_luc end,
    bao_zalo_luc = case when p_zalo then coalesce(bao_zalo_luc, now()) else bao_zalo_luc end,
    bao_loi = left(p_loi, 500)
  where id = p_id;
end $$;

-- Nối Zalo: chỉ nhận người nhắn đúng mã dùng 1 lần, mã hết hạn sau 24 giờ
create or replace function public.newhouse_zalo_link(p_secret text, p_chat text, p_text text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare ma text; han timestamptz;
begin
  if coalesce(p_chat, '') = '' or p_secret is distinct from (select value from newhouse_private.config where key = 'zalo_webhook_secret') then return false; end if;
  select value into ma from newhouse_private.config where key = 'zalo_code';
  select value::timestamptz into han from newhouse_private.config where key = 'zalo_code_han';
  if ma is null or han is null or han < now() or upper(btrim(p_text)) <> ma then return false; end if;
  insert into newhouse_private.config values ('zalo_chat_id', p_chat) on conflict (key) do update set value = excluded.value;
  delete from newhouse_private.config where key in ('zalo_code', 'zalo_code_han');
  return true;
end $$;

revoke all on function public.newhouse_notify_claim(text), public.newhouse_notify_done(text, bigint, boolean, boolean, text), public.newhouse_zalo_link(text, text, text) from public, anon, authenticated;
grant execute on function public.newhouse_notify_claim(text), public.newhouse_notify_done(text, bigint, boolean, boolean, text), public.newhouse_zalo_link(text, text, text) to service_role;

create or replace function public.newhouse_notify_config(p_token text) returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_object_agg(key, value) from newhouse_private.config
  where key in ('email_to', 'zalo_chat_id', 'zalo_webhook_secret')
    and p_token = (select value from newhouse_private.config where key = 'token')
$$;
revoke all on function public.newhouse_notify_config(text) from public, anon, authenticated;
grant execute on function public.newhouse_notify_config(text) to service_role;
