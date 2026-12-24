// T3: project.json 2.7 → 2.8 (địa chỉ web một chỗ, câu đồng ý + bảo mật có email/Zalo). Chạy: node tools/t3_data.mjs && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url), p = JSON.parse(fs.readFileSync(f, 'utf8'));
if (p.schemaVersion !== '2.7') throw new Error(`cần 2.7, đang ${p.schemaVersion}`);
p.schemaVersion = '2.8'; p.meta.updatedAt = '2026-12-24'; p.meta.session = 'T3';
p.meta.changelog.push({ session: 'T3', date: '2026-12-24', text: 'v2.8: settings.site (url + indexable) dùng cho og:image, canonical, robots, sitemap; câu đồng ý và bảo mật ghi rõ chuyển qua dịch vụ email (Resend) và Zalo. Số liệu không đổi.' });
p.settings.site = { url: 'https://newhouse-bao-gia-3d.vercel.app', indexable: false };
const fm = p.contact.form;
fm.consent = 'Tôi đồng ý để NEW HOUSE dùng thông tin trên để liên hệ tư vấn, báo giá. Thông tin được chuyển qua dịch vụ email và Zalo để báo cho NEW HOUSE, không dùng để quảng cáo.';
fm.privacyNote = 'Thông tin anh/chị gửi chỉ dùng để NEW HOUSE liên hệ tư vấn, báo giá.';
p.legal.updatedAt = '2026-12-24';
const s = h => { const x = p.legal.privacy.find(y => y.h === h); if (!x) throw new Error(h); return x; };
s('Thông tin NEW HOUSE nhận').t.push('Để chặn tin rác, máy chủ giữ mã băm của địa chỉ mạng và số điện thoại (không đọc ngược trực tiếp ra nội dung gốc). Mã cũ hơn 24 giờ được xóa khi có lượt gửi tiếp theo.');
const l = s('Lưu ở đâu, ai xem được');
l.t = [
  'Dữ liệu lưu trên dịch vụ cơ sở dữ liệu Supabase (máy chủ Singapore); trang web chạy trên Vercel.',
  'Khi anh/chị bấm gửi, máy chủ tự báo cho NEW HOUSE qua 2 kênh: email (dịch vụ gửi thư Resend, hộp thư Gmail) và Zalo (Zalo Bot). Nội dung báo gồm họ tên, số điện thoại và nhu cầu anh/chị đã điền, nên các đơn vị này có xử lý thông tin để chuyển tin. Máy chủ email có thể đặt ngoài Việt Nam.',
  'Người gửi chỉ gửi được, không ai đọc lại được qua trang web. Danh sách khách do NEW HOUSE quản lý.',
];
s('Lưu bao lâu').t.push('Yêu cầu xóa áp dụng cho cả bản trong cơ sở dữ liệu, email và tin nhắn Zalo mà NEW HOUSE đang giữ.');
fs.writeFileSync(f, JSON.stringify(p));
