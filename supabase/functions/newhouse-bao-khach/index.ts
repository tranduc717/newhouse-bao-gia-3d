// Báo khách mới (T3): đọc khách chưa báo trong newhouse_leads → gửi email (Resend) + Zalo Bot.
// Khóa ở Supabase → Edge Functions → Secrets: NEWHOUSE_RESEND_API_KEY, NEWHOUSE_ZALO_BOT_TOKEN.
// verify_jwt = false vì hàm tự kiểm: x-newhouse-token (trigger trong CSDL) hoặc X-Bot-Api-Secret-Token (Zalo).
import { createClient } from 'jsr:@supabase/supabase-js@2';

const RESEND = Deno.env.get('NEWHOUSE_RESEND_API_KEY')?.trim() ?? '';
const ZALO = Deno.env.get('NEWHOUSE_ZALO_BOT_TOKEN')?.trim() ?? '';
const SELF = `${Deno.env.get('SUPABASE_URL')}/functions/v1/newhouse-bao-khach`;
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

type Lead = Record<string, string | null> & { id: number };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
const hide = (s: string) => [RESEND, ZALO].filter(Boolean).reduce((a, k) => a.replaceAll(k, '***'), s).slice(0, 200);
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sdt = (l: Lead) => (l.dien_thoai ?? '').replace(/^\+84/, '0');

const ROWS: [string, string][] = [['dia_diem', 'Địa điểm'], ['kich_thuoc_lo', 'Lô đất'], ['so_tang', 'Số tầng'], ['hinh_thuc', 'Hình thức'], ['ngan_sach', 'Ngân sách'], ['khoi_cong', 'Khởi công'], ['ghi_chu', 'Nhu cầu']];
const rows = (l: Lead) => ROWS.filter(([k]) => l[k]).map(([k, t]) => [t, String(l[k])] as const);
const gio = (l: Lead) => new Date(l.created_at!).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' });

/** Gọi API, thử lại 1 lần khi mạng lỗi hoặc máy chủ 5xx; trả lời null = thành công, chuỗi = lỗi (đã che khóa) */
async function call(url: string, init: RequestInit, good: (b: Record<string, unknown>) => boolean): Promise<string | null> {
  let why = '';
  for (let i = 0; i < 2; i++) {
    if (i) await new Promise(r => setTimeout(r, 1500));
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
      const b = await res.json().catch(() => ({}));
      if (res.ok && good(b)) return null;
      why = hide(`${res.status} ${b.message ?? b.description ?? ''}`);
      if (res.status < 500) return why;
    } catch (e) { why = hide(String((e as Error).name)); }
  }
  return why;
}
const zalo = (fn: string, body: unknown) => call(`https://bot-api.zaloplatforms.com/bot${ZALO}/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, b => b.ok === true);

function sendMail(l: Lead, to: string) {
  const p = sdt(l), ten = l.ho_ten ?? '';
  const btn = (h: string, t: string, c: string) => `<a href="${h}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;background:${c};color:#fff;text-decoration:none;font-weight:600">${t}</a>`;
  const html = `<div style="font-family:Arial,sans-serif;color:#1F3A5F;max-width:560px"><h2 style="margin:0 0 4px">Khách mới: ${esc(ten)}</h2>
<p style="margin:0 0 16px;font-size:18px">${esc(p)}</p><p>${btn(`tel:${p}`, 'Gọi khách', '#B04A33')}${btn(`https://zalo.me/${p}`, 'Mở Zalo khách', '#1F3A5F')}</p>
<table style="border-collapse:collapse;font-size:15px">${rows(l).map(([t, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#667;vertical-align:top;white-space:nowrap">${t}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
<p style="color:#667;font-size:13px">Gửi lúc ${gio(l)} từ form Liên hệ.</p></div>`;
  const text = [`Khách mới: ${ten}`, `Điện thoại: ${p}`, ...rows(l).map(([t, v]) => `${t}: ${v}`), `Gọi: tel:${p}`, `Zalo: https://zalo.me/${p}`].join('\n');
  return call('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json', 'Idempotency-Key': `newhouse-lead-${l.id}` },
    body: JSON.stringify({ from: 'NEW HOUSE <onboarding@resend.dev>', to: [to], subject: `Khách mới: ${ten.replace(/\s+/g, ' ')} - ${p}`, html, text }),
  }, b => !!b.id);
}
function sendZalo(l: Lead, chat: string) {
  const p = sdt(l);
  const text = [`KHÁCH MỚI: ${l.ho_ten}`, `Gọi: ${p}`, `Zalo: https://zalo.me/${p}`, '', ...rows(l).map(([t, v]) => `${t}: ${v.length > 900 ? v.slice(0, 900) + '…' : v}`), '', `Gửi lúc ${gio(l)}`].join('\n');
  return zalo('sendMessage', { chat_id: chat, text: text.slice(0, 1990) });
}

async function notify(token: string) {
  const { data, error } = await db.rpc('newhouse_notify_claim', { p_token: token });
  if (error) return json({ error: 'claim' }, 500);
  if (!data) return json({ error: 'unauthorized' }, 401);
  const cfg = data.config ?? {}, out = [];
  for (const l of data.leads as Lead[]) {
    const [e, z] = await Promise.all([
      l.bao_email_luc ? null : !RESEND || !cfg.email_to ? 'chưa cấu hình' : sendMail(l, cfg.email_to),
      l.bao_zalo_luc ? null : !ZALO || !cfg.zalo_chat_id ? 'chưa cấu hình' : sendZalo(l, cfg.zalo_chat_id),
    ]);
    const loi = [e && `email: ${e}`, z && `zalo: ${z}`].filter(Boolean).join(' | ') || null;
    await db.rpc('newhouse_notify_done', { p_token: token, p_id: l.id, p_email: !e, p_zalo: !z, p_loi: loi });
    out.push({ id: l.id, email: e ?? 'ok', zalo: z ?? 'ok' });
  }
  return json({ sent: out });
}

/** Kiểm khóa đã dán + (zalo-setup) đăng ký nhận tin để bắt mã nối. Không gửi gì cho khách, không trả khóa ra ngoài. */
async function setup(token: string, action: string) {
  const { data } = await db.rpc('newhouse_notify_config', { p_token: token });
  if (!data) return json({ error: 'unauthorized' }, 401);
  const st: Record<string, unknown> = { resend: !!RESEND, zalo: !!ZALO, email_to: !!data.email_to, zalo_linked: !!data.zalo_chat_id };
  if (ZALO) st.zalo_token = (await zalo('getMe', {})) ?? 'ok';
  if (ZALO && action === 'zalo-setup') st.webhook = (await zalo('setWebhook', { url: SELF, secret_token: data.zalo_webhook_secret })) ?? 'ok';
  return json(st);
}

async function webhook(secret: string, body: Record<string, any>) {
  const m = body?.message ?? body?.result?.message, chat = m?.chat?.id;
  if (chat && typeof m.text === 'string') {
    const { data } = await db.rpc('newhouse_zalo_link', { p_secret: secret, p_chat: String(chat), p_text: m.text.slice(0, 50) });
    if (data === true) {
      await zalo('sendMessage', { chat_id: String(chat), text: 'Đã nối với web NEW HOUSE. Khi có khách điền form, thông tin sẽ gửi vào đây.' });
      await zalo('deleteWebhook', {});
    }
  }
  return json({ ok: true });
}

Deno.serve(async req => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const token = req.headers.get('x-newhouse-token'), secret = req.headers.get('x-bot-api-secret-token');
  if (!token && !secret) return json({ error: 'unauthorized' }, 401);
  const body = await req.json().catch(() => ({}));
  if (token) return body.action === 'notify' ? notify(token) : setup(token, String(body.action));
  return webhook(secret!, body);
});
