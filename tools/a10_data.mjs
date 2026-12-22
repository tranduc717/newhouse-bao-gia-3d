// A10: project.json 2.4 → 2.5 (khởi công 15/02/2027, nghỉ Tết 10 ngày, người phụ trách, điều khoản & bảo mật, quy trình ngắn)
// Chạy: node tools/a10_data.mjs && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const f = new URL('../src/data/project.json', import.meta.url);
const p = JSON.parse(fs.readFileSync(f, 'utf8'));
if (p.schemaVersion !== '2.4') { console.error(`Cần 2.4, đang ${p.schemaVersion}`); process.exit(1); }
p.schemaVersion = '2.5';
Object.assign(p.meta, { updatedAt: '2026-12-23', session: 'A10' });
p.meta.changelog.push({ session: 'A10', date: '2026-12-23', text: 'v2.5: khởi công dự kiến 15/02/2027 + nghỉ Tết 10 ngày (schedule.tetBreakDays, tetDates) — 135 ngày thi công không đổi; about (người phụ trách, projects ẩn); legal (điều khoản, bảo mật form); process.short. Số liệu giá không đổi.' });
p.settings.showPastProjects = false;
const s = p.schedule, out = {};
for (const [k, v] of Object.entries(s)) {
  out[k] = v;
  if (k === 'startDateStatus') {
    out.tetBreakDays = 10;
    out.tetDates = [{ name: 'Tết Đinh Mùi', date: '2027-02-06' }, { name: 'Tết Mậu Thân', date: '2028-01-26' }, { name: 'Tết Kỷ Dậu', date: '2029-02-13' }];
    out.tetNote = 'Ngày nghỉ Tết không tính vào 135 ngày thi công: mốc và ngày bàn giao sau Tết lùi theo. Dải nghỉ bắt đầu trước mùng 1 bằng ⌊số ngày / 3⌋ (10 ngày: 27 tháng Chạp đến mùng 7).';
    out.tetStatus = 'Chốt 23/12/2026: 10 ngày';
  }
}
out.startDateDefault = '2027-02-15';
out.startDateStatus = 'Dự kiến — chốt 23/12/2026 (thay 15/12/2026 đã qua)';
out.startDateNote = 'Ngày khởi công trên trang là dự kiến. Ngày chính thức: sau khi có giấy phép xây dựng, theo ngày tốt mở móng do chủ nhà chốt. Anh/chị đổi được để xem lại ngày hóa đơn và VAT.';
p.schedule = out;
p.permit.totalNote = p.permit.totalNote.replace(/Ngày khởi công 15\/12\/2026 trên trang Tiến độ là ngày giả định để tính VAT\./, 'Ngày khởi công trên trang Tiến độ là ngày dự kiến để tính lịch và VAT.');
const short = ['Xin phép', 'Thiết kế', 'Dự toán', 'Hợp đồng', 'Thi công', 'Bàn giao'];
p.process.forEach((x, i) => { x.short = short[i]; });
p.about = {
  note: 'Người phụ trách — tên, chức danh, điện thoại, địa chỉ đọc từ parties.contractor. Ẩn khối khi photo và years đều trống. projects chỉ hiện khi settings.showPastProjects = true và danh sách không rỗng.',
  years: 15, yearsStatus: 'Anh Đức cung cấp 23/12/2026',
  photo: { dir: 'anh/', id: 'nguoi-phu-trach', w: 600, h: 800, widths: [300, 600], alt: 'Chân dung KTXD Trần Đức' },
  projects: [],
};
p.legal = {
  updatedAt: '2026-12-23',
  terms: [
    { h: 'Trang này là gì', t: ['Đây là hồ sơ báo giá mẫu của NEW HOUSE cho một nhà phố tại Đà Nẵng. Thông tin cá nhân của chủ nhà, số thửa, số tờ bản đồ đã được ẩn.'] },
    { h: 'Giá trên trang', t: ['Số liệu trên trang và trong file PDF là báo giá tham khảo. Giá có hiệu lực là giá ghi trong hợp đồng hai bên ký.', 'Giá trọn gói chỉ áp dụng cho đúng công trình, bản vẽ và phạm vi công việc của hồ sơ mẫu. Nhà của anh/chị cần khảo sát và lập dự toán riêng.', 'Giá phương án A/B lấy từ báo giá thị trường tại thời điểm ghi trên trang và có thể thay đổi. VAT tính theo ngày xuất hóa đơn từng đợt.'] },
    { h: 'Tiến độ', t: ['Ngày khởi công, ngày hóa đơn và ngày bàn giao trên trang là dự kiến. Ngày chính thức theo hợp đồng và giấy phép xây dựng.'] },
    { h: 'Hình ảnh và bản vẽ', t: ['Ảnh sa bàn, phối cảnh, mặt bằng, tiến độ là ảnh minh họa. Kích thước, vật liệu và màu thật theo bản vẽ và hợp đồng.', 'Hồ sơ thiết kế, hình ảnh và nội dung trên trang thuộc NEW HOUSE. Vui lòng hỏi trước khi dùng lại cho mục đích thương mại.'] },
    { h: 'Mẫu hợp đồng', t: ['4 mẫu hợp đồng để tham khảo cách làm việc của NEW HOUSE, không thay cho tư vấn pháp lý.'] },
  ],
  privacy: [
    { h: 'Thông tin NEW HOUSE nhận', t: ['Chỉ những gì anh/chị tự điền và bấm gửi ở form Liên hệ: {fields}. Bắt buộc: {required}.', 'Kèm theo là thời điểm gửi, trang đang xem và việc anh/chị đã đồng ý.'] },
    { h: 'Dùng để làm gì', t: ['Gọi lại, hẹn khảo sát, tư vấn và lập báo giá. NEW HOUSE không bán và không chia sẻ cho bên khác để quảng cáo.'] },
    { h: 'Lưu ở đâu, ai xem được', t: ['Dữ liệu lưu trên dịch vụ cơ sở dữ liệu Supabase (máy chủ Singapore); trang web chạy trên Vercel. Hai đơn vị này cung cấp hạ tầng kỹ thuật.', 'Người gửi chỉ gửi được, không ai đọc lại được qua trang web. Chỉ NEW HOUSE xem được danh sách.'] },
    { h: 'Lưu bao lâu', t: ['Trong thời gian tư vấn, báo giá và thực hiện hợp đồng nếu có. Anh/chị yêu cầu xóa lúc nào thì NEW HOUSE xóa theo thời hạn luật định, trừ phần pháp luật buộc phải giữ.'] },
    { h: 'Quyền của anh/chị', t: ['Xem, sửa, rút lại đồng ý, yêu cầu ngừng dùng hoặc xóa thông tin: gọi hoặc nhắn Zalo {phone}.', 'Căn cứ: Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.'] },
    { h: 'Lưu trong trình duyệt', t: ['Trang không dùng cookie quảng cáo hay công cụ theo dõi. Lựa chọn của anh/chị (ngày khởi công, số ngày nghỉ Tết, phương án A/B, phối màu) chỉ lưu trong trình duyệt trên máy này.'] },
  ],
};
fs.writeFileSync(f, JSON.stringify(p));
