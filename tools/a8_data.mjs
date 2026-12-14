// Phiên A8: project.json 2.2 → 2.3 — sa bàn 3D (scene) + ảnh bìa Tổng quan (overview.heroImage)
// Nội thất đặt theo KIẾN TRÚC.pdf: tr.3 MB bố trí công năng T1, tr.5 T2 (+ tr.6 xây tường T2), tr.7 Tum. Toạ độ theo khung phòng
// building.rooms (x: trục A = 0 → trục B = 5; y: chỉ giới mặt tiền = 0 → ranh sau = 20), đơn vị m.
// Chạy: node tools/a8_data.mjs src/data/project.json && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const [path] = process.argv.slice(2);
const p = JSON.parse(fs.readFileSync(path, 'utf8'));
if (p.schemaVersion !== '2.2') throw new Error(`Cần project.json 2.2, đang là ${p.schemaVersion}`);

/** t = loại (templates trong src/three/furniture.ts); back = phía lưng/đầu giường (-x: tường trục A, +x: trục B, -y: phía mặt tiền, +y: phía sau) */
const F = (t, room, x, y, extra = {}) => ({ t, room, x, y, ...extra });
const furniture = {
  T1: [
    F('ke-tv', 't1-khach', [0.2, 0.6], [6.3, 8.3], { back: '-x' }),
    F('sofa', 't1-khach', [4.0, 4.8], [6.2, 8.6], { back: '+x' }),
    F('tham', 't1-khach', [2.2, 3.9], [6.1, 8.7]),
    F('ban-tra', 't1-khach', [2.75, 3.35], [6.9, 7.9]),
    F('ghe-don', 't1-khach', [2.7, 3.4], [5.6, 6.3], { back: '-y' }),
    F('ghe-don', 't1-khach', [2.7, 3.4], [8.5, 9.2], { back: '+y' }),
    F('cay-chau', 't1-khach', [0.3, 0.7], [5.25, 5.65]),
    F('cay-chau', 't1-khach', [0.3, 0.7], [8.8, 9.2]),
    F('tu-lanh', 't1-bep', [0.2, 0.85], [9.6, 10.3], { back: '-x' }),
    F('bep', 't1-bep', [0.2, 0.8], [10.3, 13.3], { back: '-x' }),
    F('bep-tu', 't1-bep', [0.28, 0.72], [11.3, 11.95]),
    F('bep', 't1-bep', [0.2, 2.4], [13.3, 13.9], { back: '+y' }),
    F('chau-rua', 't1-bep', [1.2, 1.9], [13.4, 13.8]),
    F('ban-an', 't1-bep', [1.1, 2.95], [10.5, 12.5], { seats: 6 }),
    F('bon-cau', 't1-wc1', [0.25, 0.95], [14.45, 14.95], { back: '-x' }),
    F('lavabo', 't1-wc1', [1.6, 2.4], [14.08, 14.55], { back: '-y' }),
    F('tu', 't1-hanh-lang', [4.4, 4.75], [14.3, 15.5], { back: '+x', h: 1.0 }),
    F('giuong', 't1-ngu1', [0.2, 2.2], [15.75, 17.3], { back: '-x' }),
    F('tab', 't1-ngu1', [0.2, 0.6], [15.33, 15.72]),
    F('tu', 't1-ngu1', [0.2, 1.8], [17.38, 17.9], { back: '+y' }),
    F('ban-lam-viec', 't1-ngu1', [2.95, 3.55], [15.9, 17.0], { back: '+x' }),
    F('ban-tron', 't1-san-sau', [1.0, 2.2], [18.4, 19.6]),
  ],
  T2: [
    F('ban-tron', 't2-ban-cong', [3.0, 4.2], [0.8, 2.0]),
    F('cay-chau', 't2-ban-cong', [0.3, 0.7], [0.6, 1.0]),
    F('tu', 't2-master', [0.2, 2.4], [2.75, 3.35], { back: '-y' }),
    F('giuong', 't2-master', [2.8, 4.8], [4.9, 6.7], { back: '+x' }),
    F('tab', 't2-master', [4.35, 4.8], [4.4, 4.85]),
    F('tab', 't2-master', [4.35, 4.8], [6.75, 7.2]),
    F('ke-tv', 't2-master', [0.2, 0.6], [5.0, 6.6], { back: '-x' }),
    F('tham', 't2-master', [1.4, 2.6], [4.6, 7.0]),
    F('tu', 't2-master', [2.1, 4.75], [7.3, 7.9], { back: '+y' }),
    F('lavabo', 't2-wc3', [1.9, 2.5], [9.0, 9.45], { back: '+y' }),
    F('bon-cau', 't2-wc3', [4.1, 4.75], [8.7, 9.3], { back: '+x' }),
    F('vach-tam', 't2-wc3', [3.4, 3.45], [8.0, 9.0]),
    F('sofa', 't2-shc', [0.2, 1.0], [10.4, 12.6], { back: '-x' }),
    F('tham', 't2-shc', [1.2, 2.6], [10.4, 12.6]),
    F('ban-tra', 't2-shc', [1.45, 2.05], [11.0, 12.0]),
    F('cay-chau', 't2-shc', [0.3, 0.7], [13.4, 13.85]),
    F('lavabo', 't2-wc2', [1.7, 2.3], [15.0, 15.45], { back: '+y' }),
    F('bon-cau', 't2-wc2', [4.1, 4.75], [14.6, 15.2], { back: '+x' }),
    F('vach-tam', 't2-wc2', [3.3, 3.35], [14.05, 15.1]),
    F('tu', 't2-ngu2', [0.2, 0.8], [17.0, 19.1], { back: '-x' }),
    F('giuong', 't2-ngu2', [2.6, 4.2], [17.1, 19.1], { back: '+y' }),
    F('tab', 't2-ngu2', [2.1, 2.55], [18.6, 19.05]),
    F('tab', 't2-ngu2', [4.25, 4.7], [18.6, 19.05]),
    F('ban-lam-viec', 't2-ngu2', [4.2, 4.75], [15.8, 17.0], { back: '+x' }),
  ],
  Tum: [
    F('ban-tho', 'tum-tho', [0.25, 2.2], [12.1, 12.9], { back: '+y' }),
    F('ban-le', 'tum-tho', [0.6, 1.6], [11.4, 11.9]),
    F('cay-chau', 'tum-san-thuong', [0.3, 0.75], [2.9, 3.35]),
    F('cay-chau', 'tum-san-thuong', [4.25, 4.7], [2.9, 3.35]),
    F('cay-chau', 'tum-san-thuong', [4.25, 4.7], [8.9, 9.35]),
    F('ghe-thu-gian', 'tum-san-thuong', [1.2, 1.9], [5.0, 6.8], { back: '-y' }),
    F('ghe-thu-gian', 'tum-san-thuong', [2.4, 3.1], [5.0, 6.8], { back: '-y' }),
    F('gian-phoi', 'tum-san-phoi', [1.0, 4.0], [15.5, 17.5]),
  ],
};

p.scene = {
  note: 'A8 (14/12/2026): trang Mô hình 3D hiển thị kiểu sa bàn kiến trúc (đế gỗ sồi, mặt cỏ/rêu, bục trắng, phòng trưng bày sáng). Hình dáng nhà = mô hình R3F theo bản vẽ (nhà phố 5 × 20 m, 2 tầng + tum); ảnh AI chỉ làm ảnh minh họa, làm từ ảnh chụp sa bàn.',
  style: 'sa-ban',
  defaultMode: 'day',
  transition_s: 0.6,
  base: { frame: 'Khung gỗ sồi có viền', surface: 'Cỏ/rêu', pedestal: 'Bục trắng', studio: 'Nền be sáng, sàn bê tông nhạt, đèn ray mềm' },
  context: {
    street: 'Phạm Như Hiền',
    sidewalk_m: 4,
    road_m: 9,
    streetTrees: 3,
    neighbors: [
      { side: 'trai', floors: 3, height_m: 11.0, y: [0.8, 18.5] },
      { side: 'phai', floors: 2, height_m: 8.2, y: [0.4, 17.6] },
    ],
    plate: 'NEW HOUSE',
  },
  yard: {
    car: { room: 't1-san-truoc', x: [2.55, 4.35], y: [0.55, 4.75], note: 'Sân trước 4,6 × 4,7 m đủ chỗ 1 xe con' },
    palms: [
      { x: 0.55, y: 0.7, h: 3.2 }, { x: 0.55, y: 4.35, h: 2.6 },
      { x: 4.45, y: 19.55, h: 3.0 }, { x: 0.5, y: 19.5, h: 2.4 },
    ],
    stones: { x: [0.7, 1.4], y: [0.5, 4.8], n: 7 },
    gravel: [{ x: [0.25, 2.1], y: [0.35, 4.85] }, { x: [2.4, 4.75], y: [18.1, 19.85] }],
    lamps: [{ x: 1.95, y: 1.0 }, { x: 1.95, y: 4.3 }, { x: 2.6, y: 18.3 }, { x: 4.6, y: 18.3 }],
    wallLights: [{ x: 0.3, y: 4.88, z: 2.3 }, { x: 4.7, y: 4.88, z: 2.3 }, { x: 0.15, y: -0.02, z: 2.4 }, { x: 4.85, y: -0.02, z: 2.4 }],
  },
  plan: {
    levels: ['T1', 'T2', 'Tum'],
    cutHeight_m: 1.2,
    floorFinish: {
      byKind: { room: 'gach800', stair: 'gach800', wet: 'gach300x600', outdoor: 'gach400' },
      byRoom: { 'tum-san-thuong': 'gach500', 'tum-san-phoi': 'gach500', 'mai-san': 'gach500' },
      note: 'Theo K5: phòng lát 800 TL-01 (gồm P.thờ) · sân + ban công 400 × 400 TL-02 · sân thượng, sân phơi 500 × 500 · WC lát 300 × 600 TL-03. Màu gạch theo phối màu đang chọn.',
    },
    furniture,
  },
  snapshot: { sizes: [[1080, 1920], [1920, 1080]], logo: 'NEW HOUSE', caption: 'Sa bàn mô hình · Nhà phố 5 × 20 m · Phạm Như Hiền, Đà Nẵng' },
};
p.overview = {
  heroImage: '',
  heroAlt: 'Ảnh minh họa nhà phố 5 × 20 m (làm từ ảnh chụp sa bàn)',
  heroLabel: 'Ảnh minh họa',
  note: 'A8: để trống thì trang Tổng quan không hiện ảnh. Ảnh AI làm từ ảnh chụp sa bàn (nút Chụp ảnh ở trang Mô hình 3D), chép vào public/ (vd public/anh/bia.jpg) rồi ghi "anh/bia.jpg". Luôn hiện nhãn "Ảnh minh họa".',
};
p.schemaVersion = '2.3';
p.meta.session = 'A8';
p.meta.updatedAt = '2026-12-14';
p.meta.changelog.push({ session: 'A8', date: '2026-12-14', text: 'v2.3: trang Mô hình 3D kiểu sa bàn (đế gỗ sồi, cỏ/rêu, bục trắng; vỉa hè + lòng đường Phạm Như Hiền, 2 nhà hàng xóm khối trắng mờ, cổng, tường rào, cau mini, đèn sân, lối đá, sỏi, xe con sân trước); chế độ ngày/đêm; nút Xem mặt bằng T1/T2/Tum (nhấc mái, tường cắt +1,2 m, gạch theo phòng, nội thất theo KIẾN TRÚC.pdf); chụp ảnh sa bàn PNG 1080 × 1920 / 1920 × 1080; thêm scene + overview.heroImage. Số liệu không đổi.' });
fs.writeFileSync(path, JSON.stringify(p, null, 1) + '\n');
console.log('A8 ok · nội thất', Object.entries(furniture).map(([k, v]) => `${k} ${v.length}`).join(' · '));
