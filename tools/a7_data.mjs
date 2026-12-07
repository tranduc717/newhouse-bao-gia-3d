// Phiên A7: bổ sung project.json 1.8 → 1.9 (designDocs, permit, contracts, contact, warranty.terms, process.href)
// Nguồn: 4 HĐ bản chữ (Project HOP_DONG_*.docx, P1b 01/12/2026), K0/danh_muc_ban_ve.json (chỉ tên bản vẽ), KE_HOACH_TONG mục 2.
import fs from 'node:fs';
const path = process.argv[2];
const p = JSON.parse(fs.readFileSync(path, 'utf8'));
const k0 = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));

p.schemaVersion = '1.9';
p.meta.updatedAt = '2026-12-03';
p.meta.session = 'A7';
p.meta.changelog.push({ session: 'A7', date: '2026-12-03', text: 'v1.9: designDocs (danh mục 83 bản vẽ KT/KC/MEP + sản phẩm thiết kế PL4), permit (phải xin GPXD, 8 bước + thời hạn theo PL4 HĐ chìa khóa trao tay, giấy tờ chủ nhà chuẩn bị), contracts (4 loại HĐ: giá, VAT, đợt thanh toán, phạm vi, ai cấp vật tư, bảo hành, bản mẫu đã ẩn thông tin public/hop-dong/*.md), contact (Zalo, bản đồ, form thu yêu cầu — chưa gửi, Supabase ở T4), warranty.terms; process.href; menu 12 mục' });

// ───────── Hồ sơ thiết kế: tên bản vẽ từ K0 (bỏ bìa; không lấy tên công trình/đơn vị thiết kế gốc)
const sets = [
  { code: 'KT', name: 'Kiến trúc', file: 'KIẾN TRÚC.pdf' },
  { code: 'KC', name: 'Kết cấu', file: 'KẾT CẤU.pdf' },
  { code: 'MEP', name: 'Điện · nước · điều hòa · tín hiệu', file: 'MEP - ĐIỆN - NƯỚC - WIFI.pdf' },
].map(s => ({ ...s, sheets: k0.ban_ve.filter(b => b.bo_mon === s.code && b.loai !== 'bia').map(b => ({ no: b.so_ban_ve, name: b.ten, scale: b.ty_le ?? null, kind: b.loai })) }));
p.designDocs = {
  note: 'Hồ sơ thiết kế bản vẽ thi công của công trình mẫu (3 bộ, 83 bản vẽ + 3 bìa). Bản vẽ gốc đã che khung tên, chữ ký, tên đơn vị thiết kế trước khi đăng; web chỉ hiện danh mục. Số KT, MEP đánh tạm theo thứ tự trang (khung tên để trống).',
  free: { amount: 30100000, unit: 'm2', qty: 215, unitPrice: 140000, text: 'Miễn phí khi NEW HOUSE nhận thi công (mục A dự toán)' },
  normValue: { amount: 62000000, text: 'Giá trị thiết kế BVTC theo định mức PL VIII TT 36/2026, công trình cấp IV (tham khảo)' },
  deliverables: [
    { id: 'd1', name: 'Phương án kiến trúc sơ bộ: mặt bằng công năng các tầng, phối cảnh 3D mặt tiền', days: 10, from: 'ký HĐ và nhận đủ giấy tờ', note: 'Chỉnh sửa tối đa 03 lần không tính phí' },
    { id: 'd2', name: 'Hồ sơ thiết kế xin phép: mặt bằng, mặt đứng, mặt cắt, mặt bằng móng, sơ đồ vị trí, đấu nối hạ tầng', days: 5, from: 'ngày chủ nhà duyệt phương án', note: 'Theo hồ sơ quy định tại NĐ 217/2026/NĐ-CP' },
    { id: 'd3', name: 'Bản vẽ thi công kiến trúc: mặt bằng, mặt đứng, mặt cắt, lát sàn, trần, cửa, cầu thang, WC', days: 20, from: 'ngày chủ nhà duyệt phương án', note: null },
    { id: 'd4', name: 'Kết cấu: móng, cột, dầm, sàn, cầu thang, bảng thống kê thép', days: 20, from: 'ngày chủ nhà duyệt phương án', note: 'Cùng thời hạn bản vẽ kiến trúc' },
    { id: 'd5', name: 'Điện, cấp thoát nước, điều hòa – thông gió, tín hiệu (wifi, TV, camera); bể tự hoại, hố ga', days: 20, from: 'ngày chủ nhà duyệt phương án', note: 'Cùng thời hạn bản vẽ kiến trúc' },
    { id: 'd6', name: 'Bảng tính dự toán xây dựng chi tiết', days: 20, from: 'ngày chủ nhà duyệt phương án', note: 'Làm cơ sở các phụ lục vật tư, hạng mục của hợp đồng' },
  ],
  handover: ['Bản vẽ hoàn công kiến trúc, kết cấu, tuyến điện nước âm thực tế — 02 bộ giấy + 01 bản điện tử', 'Biên bản nghiệm thu các giai đoạn, nhật ký thi công', 'Phiếu bảo hành thiết bị, hướng dẫn sử dụng, hướng dẫn bảo trì', 'Chìa khóa các cửa, mật khẩu thiết bị (nếu có)'],
  copyright: 'Chủ nhà được sử dụng hồ sơ thiết kế cho công trình này; NEW HOUSE giữ quyền tác giả đối với thiết kế.',
  sets,
};

// ───────── Xin phép xây dựng (KE_HOACH mục 2 + HĐ chìa khóa trao tay Điều 1A.2, Điều 2, Điều 3, Điều 9, PL4)
p.permit = {
  required: true,
  conclusion: 'Công trình này phải xin giấy phép xây dựng',
  reason: 'Luật Xây dựng 135/2025/QH15 chỉ miễn giấy phép cho nhà ở riêng lẻ dưới 7 tầng, dưới 500 m² sàn khi nhà không nằm trong khu chức năng, khu vực phát triển đô thị theo quy hoạch chung và không thuộc khu vực có quy chế quản lý kiến trúc. Lô đất ở P. Ngũ Hành Sơn (nội thành Đà Nẵng) nằm trong khu vực đô thị nên không thuộc diện miễn.',
  verifyNote: 'NEW HOUSE hỏi lại UBND phường Ngũ Hành Sơn để xác nhận trước khi nộp hồ sơ. Kể cả khi được miễn phép, nhà ở riêng lẻ của hộ gia đình cũng không phải gửi thông báo khởi công.',
  authority: 'UBND phường Ngũ Hành Sơn (cấp xã) — cơ quan cấp giấy phép xây dựng nhà ở riêng lẻ',
  submit: 'Nộp trực tuyến hoặc trực tiếp; NEW HOUSE nộp thay theo văn bản ủy quyền',
  legal: ['Luật Xây dựng số 135/2025/QH15 (hiệu lực 01/7/2026)', 'Nghị định 217/2026/NĐ-CP ngày 19/6/2026 (quản lý hoạt động xây dựng, cấp giấy phép)'],
  service: { amount: 10000000, vat: false, text: 'Dịch vụ xin giấy phép xây dựng trong HĐ chìa khóa trao tay: 10.000.000 đ (gồm lệ phí nộp thay, không tính thuế GTGT), thanh toán khi NEW HOUSE nộp hồ sơ (Giai đoạn 1)' },
  steps: [
    { id: 'p1', name: 'Ký hợp đồng, chủ nhà giao bản sao giấy tờ đất, CCCD', who: 'AB', start: 0, end: 0, note: 'Thời hạn của NEW HOUSE tính từ ngày nhận đủ giấy tờ' },
    { id: 'p2', name: 'Khảo sát hiện trạng, lập phương án kiến trúc sơ bộ (mặt bằng công năng, phối cảnh 3D mặt tiền)', who: 'B', start: 1, end: 10, note: '10 ngày · sửa tối đa 03 lần không tính phí' },
    { id: 'p3', name: 'Chủ nhà xem, duyệt phương án', who: 'A', start: 11, end: 13, note: 'Không quá 03 ngày mỗi lần, không tính vào thời gian của NEW HOUSE' },
    { id: 'p4', name: 'Lập hồ sơ thiết kế xin phép', who: 'B', start: 14, end: 18, note: '05 ngày từ ngày duyệt phương án' },
    { id: 'p5', name: 'Chủ nhà ký đơn đề nghị cấp phép + văn bản ủy quyền; NEW HOUSE nộp hồ sơ', who: 'B', start: 19, end: 21, note: '03 ngày từ ngày chủ nhà ký đơn · thanh toán Giai đoạn 1 (10.000.000 đ) khi nộp', pay: 10000000 },
    { id: 'p6', name: 'UBND phường thẩm định, cấp giấy phép xây dựng', who: 'CQ', start: 22, end: 30, note: '07 ngày làm việc theo quy định (≈ 9 ngày lịch); thời gian bổ sung giấy tờ của chủ nhà không tính vào thời gian của NEW HOUSE' },
    { id: 'p7', name: 'Thiết kế bản vẽ thi công kiến trúc, kết cấu, điện nước + dự toán chi tiết (làm song song)', who: 'B', start: 14, end: 33, note: '20 ngày từ ngày duyệt phương án' },
    { id: 'p8', name: 'Nhận giấy phép, chủ nhà chốt ngày tốt mở móng, bàn giao mặt bằng → khởi công', who: 'AB', start: 34, end: 34, note: 'Tạm ứng đợt 1 (15% giá thi công) khi có giấy phép và NEW HOUSE triển khai nhân lực, vật tư trên công trường' },
  ],
  totalNote: 'Khoảng 34 ngày từ khi ký hợp đồng tới khởi công nếu chủ nhà duyệt nhanh và hồ sơ không phải bổ sung. Ngày khởi công 15/12/2026 trên trang Tiến độ là ngày giả định để tính VAT.',
  ownerDocs: [
    { name: 'Giấy chứng nhận quyền sử dụng đất (sổ đỏ / sổ hồng) — bản sao', note: 'Mang bản chính để đối chiếu nếu nộp trực tiếp. Chủ nhà chịu trách nhiệm về tính hợp pháp, ranh giới, tranh chấp (nếu có)', required: true },
    { name: 'CCCD của người đứng tên trên giấy chứng nhận — bản sao', note: 'Cả vợ và chồng nếu cùng đứng tên', required: true },
    { name: 'Ký đơn đề nghị cấp giấy phép xây dựng', note: 'Theo Mẫu số 01 Phụ lục II NĐ 217/2026 — NEW HOUSE soạn sẵn, chủ nhà là người đề nghị cấp phép', required: true },
    { name: 'Ký văn bản ủy quyền cho NEW HOUSE', note: 'Để NEW HOUSE nộp, theo dõi, bổ sung hồ sơ và nhận giấy phép thay', required: true },
    { name: 'Thông tin quy hoạch, chỉ giới xây dựng của lô đất (nếu có)', note: 'Giúp thiết kế đúng chỉ giới, mật độ, tầng cao ngay từ đầu', required: false },
    { name: 'Yêu cầu về công năng, phong cách, ngân sách', note: 'Để lập phương án kiến trúc sơ bộ', required: false },
  ],
  contractorDocs: ['Hồ sơ thiết kế xin phép: mặt bằng vị trí trên lô đất, mặt bằng các tầng, mặt đứng, mặt cắt, mặt bằng móng, sơ đồ đấu nối hạ tầng', 'Điền đơn, nộp hồ sơ, nộp thay lệ phí cấp phép', 'Theo dõi, bổ sung hồ sơ theo yêu cầu của cơ quan cấp phép; báo ngay cho chủ nhà khi bị yêu cầu bổ sung hoặc từ chối', 'Nhận giấy phép và bàn giao cho chủ nhà; lưu trong hồ sơ bàn giao'],
  faq: [
    { q: 'Nếu không được cấp phép thì sao?', a: 'Nếu do lỗi hồ sơ thiết kế của NEW HOUSE: NEW HOUSE sửa và nộp lại, không tính phí. Nếu do giấy tờ đất, quy hoạch, tranh chấp hoặc lý do khác từ phía chủ nhà: hai bên có quyền chấm dứt hợp đồng, chủ nhà thanh toán phần thiết kế đã làm theo 140.000 đ/m² (không áp dụng ưu đãi) và dịch vụ xin phép đã thực hiện.' },
    { q: 'Hình thức hợp đồng khác thì ai xin phép?', a: 'Chỉ HĐ chìa khóa trao tay gồm dịch vụ xin phép. HĐ trọn gói: chủ nhà nộp phí, lệ phí cấp phép (nếu có). HĐ khoán nhân công và khoán thô + nhân công hoàn thiện: thủ tục cấp phép, hoàn công không thuộc phạm vi hợp đồng.' },
    { q: 'Sau khi xây xong cần làm gì?', a: 'NEW HOUSE cung cấp bản vẽ hoàn công; chủ nhà làm thủ tục đăng ký biến động, cập nhật tài sản trên giấy chứng nhận và nộp các khoản phí, lệ phí liên quan.' },
  ],
};

// ───────── 4 loại hợp đồng (HĐ bản chữ P1b 01/12/2026)
const ps = p.paymentSchedule;
const st = (pct, amount, milestone) => ({ percent: pct, amount, milestone });
const sec = c => p.estimate.sections.find(s => s.code === c).subtotal;
const stagesTG = ps.stages.map(s => st(s.percent, s.amount, s.milestone));
const ck = stagesTG.map((s, i) => ({ ...s }));
ck[0].milestone = 'Tạm ứng khi có giấy phép xây dựng, hai bên ký biên bản bàn giao mặt bằng và Bên B triển khai nhân lực, vật tư, thiết bị';
ck[6].milestone = 'Chống thấm WC, ban công, sân thượng; ốp lát xong tầng 1, tầng 2';
ck[7].milestone = 'Chống thấm tường ngoài, trần thạch cao, sơn trít hoàn thiện 70%, lắp dựng hệ cửa, lan can, mái che sân thượng, lắp đặt thiết bị điện nước hoàn thiện';
const tho = 1431795000, nc = 594990000;
const pctOf = (base, pct) => Math.round(base * pct / 100 * 100) / 100;
p.contracts = {
  note: '4 hình thức hợp đồng NEW HOUSE soạn cho công trình mẫu (bản P1b 01/12/2026). Giá trước VAT theo HĐ; VAT trong HĐ tạm tính 10%, thực tế tính theo ngày lập hóa đơn từng đợt (8% đến 31/12/2026, 10% từ 01/01/2027). Căn cứ: Luật Xây dựng 135/2025/QH15, NĐ 210/2026/NĐ-CP về hợp đồng xây dựng.',
  vatRateContract: 10,
  maskNote: 'Bản mẫu đã ẩn thông tin cá nhân: tên chủ nhà = XXXXX; CCCD, địa chỉ, điện thoại, tài khoản = xxxxxx; số hợp đồng, ngày ký để trống.',
  items: [
    {
      id: 'tron-goi', name: 'Thi công trọn gói', short: 'Trọn gói', no: '....../2026/HĐTCXD-NH', recommended: true,
      tagline: 'NEW HOUSE lo toàn bộ vật tư, nhân công phần thô + hoàn thiện; một giá chốt',
      priceType: 'Giá trọn gói — không đổi trong suốt hợp đồng (điểm a khoản 2 Điều 6 NĐ 210/2026)', fixed: true,
      base: 2122900000, vat: 212290000, gross: 2335190000, perM2: 'tương đương ≈ 9,87 tr/m² sàn (215 m²)',
      breakdown: [
        { code: 'B', name: 'Phần thô (gồm NC hoàn thiện toàn bộ)', amount: sec('B') },
        { code: 'C', name: 'Phần hoàn thiện (vật tư)', amount: sec('C') },
        { code: 'D', name: 'Thiết bị điện, nước', amount: sec('D') },
        { code: 'E', name: 'Hạng mục cơ khí', amount: sec('E') },
        { code: 'F', name: 'Vận chuyển, vệ sinh bàn giao', amount: sec('F') },
        { code: 'A', name: 'Khảo sát, thiết kế 215 m² × 140.000 — miễn phí', amount: 0 },
        { code: '±', name: 'Làm tròn tới hàng trăm nghìn', amount: 2122900000 - p.estimate.total },
      ],
      payments: { advance: 'Đợt 1 tạm ứng 15% không lãi', stages: stagesTG, retention: { percent: 2, amount: 42458000, months: 12 }, byQuantity: false, note: 'Tỷ lệ các đợt sau là phần còn lại sau khi đã trừ tạm ứng; thanh toán trong 03 ngày làm việc' },
      scope: ['Toàn bộ phần thô: móng, bể tự hoại, kết cấu, xây tô, cán nền, điện nước âm', 'Vật tư + thi công hoàn thiện: gạch, đá, trần thạch cao, sơn, chống thấm, lan can kính, cửa nhôm Xingfa, Conwood', 'Cung cấp, lắp đặt thiết bị điện, vệ sinh, bồn, bơm, NLMT, bình nóng', 'Cơ khí: mái che trước + sau, tôn sàn mái, lam nhôm, giếng trời, cổng', 'Thiết kế bản vẽ thi công miễn phí; vận chuyển đất thừa, vệ sinh công nghiệp'],
      excludes: ['Lệ phí cấp phép (nếu có), hoàn công', 'Đấu nối điện, nước từ mạng lưới chung', 'Hạng mục ghi "không thi công" / "chủ đầu tư cung cấp" (điều hòa, PCCC, chống sét, điện nhẹ…)', 'Khối lượng phát sinh ngoài thiết kế và dự toán'],
      warranty: [{ item: 'Kết cấu', years: 3 }, { item: 'Chống thấm (kể cả sơn, gạch hư do thấm)', years: 5 }, { item: 'Nứt tường', years: 2 }, { item: 'Thiết bị — Bên B thay thế nếu lỗi', years: 1 }],
      risk: 'Biến động giá vật tư, nhân công: Bên B chịu (trừ biến động bất thường)',
      penalty: 'Chậm quá 13,5 ngày: phạt 2% giá trước VAT',
      fits: 'Chủ nhà bận, muốn một giá chốt và một đầu mối chịu trách nhiệm',
      doc: 'hop-dong/tron-goi.md',
    },
    {
      id: 'chia-khoa', name: 'Chìa khóa trao tay', short: 'Chìa khóa', no: '....../2026/HĐCKTT-NH',
      tagline: 'Như trọn gói + NEW HOUSE thiết kế, xin giấy phép, bàn giao hồ sơ hoàn công',
      priceType: 'Giá trọn gói (điểm h khoản 2 Điều 8 + điểm a khoản 2 Điều 6 NĐ 210/2026)', fixed: true,
      base: 2132900000, vat: 212290000, gross: 2345190000, perM2: 'thi công 2.122.900.000 + dịch vụ xin phép 10.000.000 (không tính VAT)',
      breakdown: [
        { code: 'I', name: 'Khảo sát, thiết kế 215 m² × 140.000', amount: 30100000 },
        { code: '', name: 'Ưu đãi miễn phí thiết kế', amount: -30100000 },
        { code: 'II', name: 'Dịch vụ xin GPXD (gồm lệ phí nộp thay, không tính VAT)', amount: 10000000 },
        { code: 'III', name: 'Thi công trọn gói, bàn giao chìa khóa', amount: 2122900000 },
      ],
      vatNote: 'VAT chỉ tính trên phần thi công (mục III); dịch vụ xin phép không tính VAT',
      payments: { advance: 'Giai đoạn 1: 10.000.000 khi nộp hồ sơ xin phép · Đợt 1 tạm ứng 15% khi có giấy phép', pre: [{ label: 'GĐ 1', amount: 10000000, vat: 0, milestone: 'Thiết kế (miễn phí) + dịch vụ xin phép: thanh toán khi Bên B nộp hồ sơ đề nghị cấp phép' }], stages: ck, retention: { percent: 2, amount: 42458000, months: 12 }, byQuantity: false, note: 'Đợt 1–9 và giữ lại tính trên giá thi công 2.122.900.000' },
      scope: ['Khảo sát, phương án kiến trúc, phối cảnh 3D mặt tiền (sửa 03 lần miễn phí)', 'Hồ sơ xin phép + bản vẽ thi công kiến trúc, kết cấu, điện nước, điều hòa, tín hiệu + dự toán', 'Xin giấy phép xây dựng thay chủ nhà (ủy quyền)', 'Toàn bộ thi công như HĐ trọn gói', 'Vận hành thử, bàn giao chìa khóa + bản vẽ hoàn công, biên bản nghiệm thu, phiếu bảo hành'],
      excludes: ['Lệ phí đăng ký biến động, cập nhật tài sản sau hoàn công', 'Đấu nối điện, nước từ mạng lưới chung', 'Hạng mục "không thi công" / "chủ đầu tư cung cấp"', 'Khối lượng phát sinh ngoài thiết kế và dự toán'],
      warranty: [{ item: 'Kết cấu', years: 3 }, { item: 'Chống thấm (kể cả sơn, gạch hư do thấm)', years: 5 }, { item: 'Nứt tường', years: 2 }, { item: 'Thiết bị — Bên B thay thế nếu lỗi', years: 1 }],
      risk: 'Biến động giá vật tư, nhân công: Bên B chịu (trừ biến động bất thường)',
      penalty: 'Chậm quá 13,5 ngày: phạt 2% giá trước VAT',
      fits: 'Chủ nhà chưa có thiết kế, giấy phép — muốn một đầu mối từ bản vẽ tới chìa khóa',
      doc: 'hop-dong/chia-khoa.md',
    },
    {
      id: 'khoan-tho', name: 'Khoán thô + nhân công hoàn thiện', short: 'Khoán thô', no: '....../2026/HĐTH-NH',
      tagline: 'NEW HOUSE cấp vật tư thô + làm toàn bộ nhân công; chủ nhà tự mua vật tư hoàn thiện, thiết bị',
      priceType: 'Đơn giá cố định — thanh toán theo khối lượng thực tế nghiệm thu (điểm b khoản 2 Điều 6 NĐ 210/2026)', fixed: false,
      base: tho, vat: 143179500, gross: 1574974500, perM2: 'phần thô 3.900.000 đ/m² sàn quy đổi + điện nước thô 460.000 đ/m² sàn',
      breakdown: [
        { code: 'A', name: 'Phần thô: vật tư thô + NC thô + NC hoàn thiện (292,6 m² quy đổi)', amount: 1240040000 },
        { code: 'B', name: 'Phần xây ngoài diện tích sàn', amount: 115080000 },
        { code: 'C', name: 'Chống thấm (vật tư + nhân công)', amount: 67375000 },
        { code: 'D', name: 'Vận chuyển, vệ sinh bàn giao', amount: 9300000 },
      ],
      ownerBuys: { lines: ['C', '-C.10', 'D', 'E'], text: 'Chủ nhà tự mua/thuê theo dự toán: vật tư hoàn thiện (mục C trừ chống thấm), thiết bị (D), cơ khí, cửa, lan can, trần (E và C) — theo đơn giá dự toán' },
      payments: { advance: 'Đợt 1 tạm ứng 15% không lãi', stages: [st(15, 214769250, 'Tạm ứng: ký hợp đồng, Bên B tập kết nhân lực, vật tư, thiết bị'), st(10, 143179500, 'Nghiệm thu xong phần móng, đà kiềng, bể tự hoại, lấp đất, cát nền'), st(15, 214769250, 'Đổ bê tông xong sàn tầng 2'), st(15, 214769250, 'Đổ bê tông xong sàn tầng Tum'), st(10, 143179500, 'Đổ bê tông xong sàn mái; xây tường xong tầng 1'), st(10, 143179500, 'Xây tô, điện nước âm xong toàn bộ; xong phần xây ngoài diện tích sàn'), st(10, 143179500, 'Chống thấm xong (đã ngâm thử); ốp lát xong'), st(13, 186133350, 'Sơn bả, lắp đặt thiết bị xong; nghiệm thu bàn giao, quyết toán theo khối lượng thực tế')], retention: { percent: 2, amount: 28635900, months: 12 }, byQuantity: true, note: 'Đợt 8 điều chỉnh tăng/giảm theo giá trị quyết toán thực tế' },
      scope: ['Vật tư + thi công phần thô, điện nước âm (dây, ống, hộp) theo PL2', 'Chống thấm WC, ban công, sân thượng, sàn mái (vật tư + nhân công)', 'Nhân công hoàn thiện: ốp lát, bả sơn, lắp thiết bị điện nước', 'Phần xây ngoài sàn: cổng, tường rào, cánh gà, lan can xây', 'Vận chuyển giá hạ, vệ sinh công nghiệp; thiết kế BVTC miễn phí'],
      excludes: ['Vật tư, thiết bị hoàn thiện (gạch, đá, sơn, thiết bị điện, vệ sinh, bồn, bơm, NLMT…)', 'Cửa nhôm, lan can kính, trần thạch cao, Conwood, cơ khí — chủ nhà tự thuê', 'Điều hòa, điện nhẹ, PCCC, chống sét; ép cọc, gia cố nền', 'Thủ tục cấp phép, hoàn công, đấu nối điện nước'],
      warranty: [{ item: 'Kết cấu', years: 3 }, { item: 'Chống thấm (kể cả sơn, gạch hư do thấm)', years: 5 }, { item: 'Nứt tường', years: 2 }, { item: 'Điện nước âm (vật tư Bên B)', years: 2 }, { item: 'Ốp lát, sơn bả, lắp đặt (lỗi tay nghề)', months: 12 }],
      risk: 'Giá vật tư thô, nhân công: Bên B chịu · giá vật tư hoàn thiện: chủ nhà chịu',
      penalty: 'Chậm quá 13,5 ngày (do Bên B): phạt 2% giá tạm tính trước VAT',
      fits: 'Chủ nhà muốn tự chọn, tự mua gạch, sơn, thiết bị nhưng giao trọn phần thô',
      doc: 'hop-dong/khoan-tho.md',
    },
    {
      id: 'khoan-nc', name: 'Khoán nhân công', short: 'Khoán NC', no: '....../2026/HĐNC-NH',
      tagline: 'NEW HOUSE làm nhân công + dụng cụ, cốp pha, giàn giáo; chủ nhà cấp toàn bộ vật tư, thiết bị',
      priceType: 'Đơn giá cố định — thanh toán theo khối lượng thực tế nghiệm thu (điểm b khoản 2 Điều 6 NĐ 210/2026)', fixed: false,
      base: nc, vat: 59499000, gross: 654489000, perM2: 'phần thô 1.550.000 đ/m² sàn quy đổi (292,6 m²); cả HĐ ≈ 2.033.000 đ/m² quy đổi',
      breakdown: [
        { code: 'A', name: 'Nhân công phần thô (gồm NC điện nước âm)', amount: 453530000 },
        { code: 'B', name: 'Nhân công phần xây ngoài diện tích sàn', amount: 35560000 },
        { code: 'C', name: 'Nhân công ốp lát, sơn bả, chống thấm', amount: 95150000 },
        { code: 'D', name: 'Nhân công lắp đặt thiết bị điện, nước', amount: 10750000 },
      ],
      payments: { advance: 'Tạm ứng 10% (59.499.000) khi tập kết nhân lực; thu hồi 10% mỗi lần thanh toán', advanceAmount: Math.round(nc * 0.1), stages: [st(null, null, 'Nghiệm thu móng, đà kiềng, bể tự hoại, lấp đất, cát nền → 100% giá trị A.1'), st(null, null, 'Đổ bê tông xong sàn tầng 2 → 70% giá trị A.2'), st(null, null, 'Đổ bê tông xong sàn tầng Tum → 70% giá trị A.3'), st(null, null, 'Đổ bê tông xong sàn mái; xây tô, điện nước âm xong tầng 1 → 70% A.4 + 30% A.2'), st(null, null, 'Xây tô, điện nước âm xong tầng 2, Tum; xong nhóm B → 30% A.3, A.4 + 100% nhóm B'), st(null, null, 'Hoàn thành chống thấm (đã ngâm thử), ốp lát → giá trị C.1–C.9, C.11'), st(null, null, 'Nghiệm thu bàn giao: sơn bả, lắp thiết bị, vận hành thử → giá trị còn lại theo quyết toán')], retention: { percent: 2, amount: null, months: 12, perPayment: true }, byQuantity: true, note: 'Mỗi lần = giá trị nghiệm thu − thu hồi tạm ứng − giữ lại 2%, cộng VAT' },
      scope: ['Nhân công phần thô: móng, kết cấu, xây tô, cán nền, điện nước âm', 'Nhân công phần xây ngoài sàn: cổng, tường rào, cánh gà, lan can xây', 'Nhân công ốp lát, bả sơn, chống thấm (gồm ngâm thử)', 'Nhân công lắp đặt thiết bị điện, nước theo danh mục chủ nhà cấp', 'Dụng cụ, máy thi công, cốp pha, cây chống, giàn giáo, vận thăng; bảo quản vật tư chủ nhà giao'],
      excludes: ['Mọi vật tư, vật liệu, thiết bị lắp vào công trình', 'Cửa nhôm, lan can kính, tay vịn, trần thạch cao, Conwood, cơ khí', 'Xe chở đất thừa, xà bần (Bên B chỉ xúc, tập kết); vệ sinh công nghiệp', 'Máy đào hỗ trợ đào móng; điện, nước thi công', 'Thủ tục cấp phép, hoàn công, đấu nối điện nước'],
      warranty: [{ item: 'Kết cấu', years: 3 }, { item: 'Chống thấm', years: 5 }, { item: 'Nứt tường', years: 2 }, { item: 'Ốp lát, sơn bả, lắp đặt điện nước (lỗi thi công)', months: 12 }],
      risk: 'Giá vật tư: chủ nhà chịu · giá nhân công: Bên B chịu · hao hụt vượt mức cho phép (thép 2%, gạch ốp lát 3–5%): Bên B bồi thường',
      penalty: 'Chậm quá 13,5 ngày (do Bên B): phạt 2% giá tạm tính trước VAT',
      fits: 'Chủ nhà có thời gian, quen nhà cung cấp, muốn tự mua và kiểm soát toàn bộ vật tư',
      doc: 'hop-dong/khoan-nc.md',
    },
  ],
  // Ai cấp / ai làm: B = NEW HOUSE · A = chủ nhà · AB = chia nhau · - = không thuộc HĐ
  matrix: [
    { item: 'Thiết kế bản vẽ thi công', 'tron-goi': ['B', 'Miễn phí'], 'chia-khoa': ['B', 'Miễn phí'], 'khoan-tho': ['B', 'Miễn phí'], 'khoan-nc': ['A', 'Theo hồ sơ có sẵn'] },
    { item: 'Xin giấy phép xây dựng', 'tron-goi': ['A', 'Chủ nhà nộp phí, lệ phí'], 'chia-khoa': ['B', '10 tr, nộp thay lệ phí'], 'khoan-tho': ['A'], 'khoan-nc': ['A'] },
    { item: 'Vật tư thô: thép, xi măng, cát, đá, gạch, bê tông', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['A'] },
    { item: 'Điện nước âm: dây, ống, hộp, phụ kiện', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['A'] },
    { item: 'Chống thấm (vật liệu)', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['A', 'B thi công'] },
    { item: 'Gạch, đá, sơn, keo, vật liệu phụ hoàn thiện', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['A'], 'khoan-nc': ['A'] },
    { item: 'Thiết bị điện, vệ sinh, bồn, bơm, NLMT, bình nóng', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['A', 'B lắp đặt'], 'khoan-nc': ['A', 'B lắp đặt'] },
    { item: 'Cửa nhôm, lan can kính, trần thạch cao, Conwood, cơ khí', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['A', 'Chủ nhà tự thuê'], 'khoan-nc': ['A', 'Chủ nhà tự thuê'] },
    { item: 'Nhân công phần thô + hoàn thiện', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['B'] },
    { item: 'Máy, cốp pha, giàn giáo, vận thăng', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['AB', 'Máy đào: chủ nhà'] },
    { item: 'Chở đất thừa, vệ sinh công nghiệp', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['B'], 'khoan-nc': ['AB', 'B xúc, A thuê xe'] },
    { item: 'Điện, nước thi công', 'tron-goi': ['B'], 'chia-khoa': ['B'], 'khoan-tho': ['A'], 'khoan-nc': ['A'] },
    { item: 'Bản vẽ hoàn công, hồ sơ bàn giao', 'tron-goi': ['-'], 'chia-khoa': ['B'], 'khoan-tho': ['B', 'Ghi nhận tuyến điện nước'], 'khoan-nc': ['B', 'Ghi nhận tuyến điện nước'] },
  ],
  matrixNote: 'Theo nội dung từng hợp đồng (Điều 1, các phụ lục vật tư, phân định trách nhiệm). Ô “Điện, nước thi công” của HĐ trọn gói, chìa khóa: chi phí nằm trong giá trọn gói của Bên B.',
};

// ───────── Bảo hành: bổ sung điều khoản (HĐ trọn gói Điều 8)
p.warranty.terms = [
  'Thời hạn tính từ ngày bàn giao công trình',
  'Bên B bắt đầu bảo hành trong 07 ngày kể từ khi nhận yêu cầu bằng văn bản; quá hạn hoặc sửa không đạt, chủ nhà được dùng khoản giữ lại 2% để thuê đơn vị khác sửa',
  'Các thời hạn dài hơn 12 tháng vẫn có hiệu lực sau khi khoản giữ lại đã được trả',
  'Không bảo hành thiết bị bị làm hỏng, dùng quá công suất, do tác động vật lý hoặc yếu tố bên ngoài',
  'Thời hạn bảo hành của nhà sản xuất áp dụng cùng thời hạn bảo hành của hợp đồng',
];
p.warranty.responseDays = 7;
p.warranty.insurance = 'Bên B mua bảo hiểm người lao động và bảo hiểm trách nhiệm dân sự với bên thứ ba; bảo hiểm công trình trong thời gian xây dựng không bắt buộc (chủ nhà muốn mua thì chịu phí)';

// ───────── Liên hệ + form (chưa gửi — T4 nối Supabase)
const c = p.parties.contractor;
p.contact = {
  phone: c.phone, phoneE164: c.phoneE164,
  zalo: 'https://zalo.me/0908652469', zaloStatus: 'Giả định Zalo cùng số điện thoại — chờ anh xác nhận',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Khu dân cư Tu Lễ - Lâm Sa, Phường Hội An, Đà Nẵng'),
  services: ['Thiết kế kiến trúc, kết cấu, điện nước', 'Xin giấy phép xây dựng', 'Thi công trọn gói, chìa khóa trao tay', 'Khoán thô + nhân công hoàn thiện, khoán nhân công', 'Báo giá 3D như trang mẫu này'],
  form: {
    status: 'Chưa gửi đi — form sẽ nối Supabase ở phiên T4. Hiện web chỉ soạn sẵn tin nhắn để khách gửi qua Zalo / gọi điện.',
    table: 'leads',
    consent: 'Tôi đồng ý để NEW HOUSE dùng thông tin trên để liên hệ tư vấn, báo giá. NEW HOUSE không chia sẻ thông tin cho bên thứ ba.',
    fields: [
      { name: 'ho_ten', label: 'Họ tên', type: 'text', required: true, placeholder: 'Anh/chị …' },
      { name: 'dien_thoai', label: 'Số điện thoại / Zalo', type: 'tel', required: true, placeholder: '09xx xxx xxx', pattern: '^(0|\\+84)\\d{9}$' },
      { name: 'dia_diem', label: 'Địa điểm xây (phường/xã, tỉnh)', type: 'text', required: false, placeholder: 'VD: P. Ngũ Hành Sơn, Đà Nẵng' },
      { name: 'kich_thuoc_lo', label: 'Kích thước / diện tích lô', type: 'text', required: false, placeholder: 'VD: 5 × 20 m' },
      { name: 'so_tang', label: 'Số tầng dự kiến', type: 'select', required: false, options: ['1 tầng', '1 tầng + tum', '2 tầng', '2 tầng + tum', '3 tầng trở lên', 'Chưa xác định'] },
      { name: 'hinh_thuc', label: 'Hình thức hợp đồng quan tâm', type: 'select', required: false, options: ['Thi công trọn gói', 'Chìa khóa trao tay', 'Khoán thô + nhân công hoàn thiện', 'Khoán nhân công', 'Chưa biết, cần tư vấn'] },
      { name: 'ngan_sach', label: 'Ngân sách dự kiến', type: 'select', required: false, options: ['Dưới 1 tỷ', '1 – 2 tỷ', '2 – 3 tỷ', 'Trên 3 tỷ', 'Chưa xác định'] },
      { name: 'khoi_cong', label: 'Muốn khởi công', type: 'select', required: false, options: ['Trong 1 tháng', '1 – 3 tháng', '3 – 6 tháng', 'Chưa xác định'] },
      { name: 'ghi_chu', label: 'Nhu cầu, câu hỏi', type: 'textarea', required: false, placeholder: 'Đã có bản vẽ / giấy phép chưa, số phòng ngủ, phong cách…' },
    ],
  },
};

// ───────── Quy trình: liên kết trang
const hrefs = ['xin-phep', 'ho-so', 'du-toan', 'hop-dong', 'tien-do', 'bao-hanh'];
p.process.forEach((s, i) => { s.href = hrefs[i]; });
p.process[3].doc = '4 mẫu hợp đồng (bản đã ẩn thông tin)';

fs.writeFileSync(path, JSON.stringify(p, null, 1) + '\n');
console.log('OK', p.schemaVersion, 'sheets', sets.map(s => `${s.code} ${s.sheets.length}`).join(' · '));
