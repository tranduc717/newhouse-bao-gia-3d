import { contact } from '../data/project';

/** Gửi một yêu cầu báo giá vào bảng Supabase (khách chỉ được thêm dòng, không đọc lại được). */
export type LeadResult = { ok: true } | { ok: false; reason: string };

const clean = (s: string) => s.trim().replace(/\s+/g, ' ');
const phone = (s: string) => s.replace(/[\s.\-()]/g, '');

export async function sendLead(vals: Record<string, string>, page: string): Promise<LeadResult> {
  const { url, publishableKey } = contact.form.endpoint;
  const row: Record<string, string | boolean | null> = { dong_y: true, trang: page.slice(0, 200) };
  for (const f of contact.form.fields) {
    const x = f.name === 'dien_thoai' ? phone(vals[f.name] ?? '') : (f.type === 'textarea' ? (vals[f.name] ?? '').trim() : clean(vals[f.name] ?? ''));
    row[f.name] = x || null;
  }
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(`${url}/rest/v1/${contact.form.table}`, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
      signal: ctl.signal,
    });
    if (res.ok) return { ok: true };
    if (res.status === 429) return { ok: false, reason: 'đã gửi nhiều lần, chờ một lúc hoặc nhắn Zalo' };
    if (res.status === 422) return { ok: false, reason: 'nội dung có đường link, vui lòng bỏ link' };
    return { ok: false, reason: `máy chủ trả lỗi ${res.status}` };
  } catch (e) {
    return { ok: false, reason: (e as Error).name === 'AbortError' ? 'quá thời gian chờ' : 'không kết nối được' };
  } finally {
    window.clearTimeout(timer);
  }
}
