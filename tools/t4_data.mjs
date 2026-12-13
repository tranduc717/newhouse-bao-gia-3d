// Phiên T4: project.json 2.1 → 2.2 — form Liên hệ gửi thẳng lên Supabase (bảng newhouse_leads)
// Bảng + quyền: supabase/migrations/20261213_newhouse_leads.sql (khách chỉ được thêm dòng, không đọc được)
// Chạy: node tools/t4_data.mjs src/data/project.json && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const [path] = process.argv.slice(2);
const p = JSON.parse(fs.readFileSync(path, 'utf8'));
if (p.schemaVersion !== '2.1') throw new Error(`Cần project.json 2.1, đang là ${p.schemaVersion}`);
const f = p.contact.form;
f.table = 'newhouse_leads';
f.endpoint = { url: 'https://uxjzvsftxyabftjgnvzz.supabase.co', publishableKey: 'sb_publishable_ijB9Wl5wt2eab3p2fKWJsQ_R9R1v9S-' };
f.status = 'Đã gửi tới NEW HOUSE. Chúng tôi sẽ gọi lại theo số anh/chị để lại để hẹn khảo sát.';
f.fallback = 'Chưa gửi được (mạng yếu hoặc máy chủ bận). Anh/chị chép nội dung bên dưới gửi qua Zalo, SMS hoặc gọi thẳng cho NEW HOUSE.';
f.privacyNote = 'Thông tin anh/chị gửi chỉ NEW HOUSE xem được, dùng để liên hệ tư vấn, báo giá.';
p.schemaVersion = '2.2';
p.meta.session = 'T4';
p.meta.updatedAt = '2026-12-13';
p.meta.changelog.push({ session: 'T4', date: '2026-12-13', text: 'v2.2: form Liên hệ gửi thẳng lên Supabase (bảng newhouse_leads, khách chỉ thêm, không đọc được; kiểm số điện thoại và độ dài ở máy chủ); gửi lỗi thì vẫn soạn sẵn tin nhắn Zalo/SMS như cũ. Số liệu không đổi.' });
fs.writeFileSync(path, JSON.stringify(p, null, 1) + '\n');
console.log('T4 ok · bảng', f.table);
