// A9: project.json 2.3 → 2.4 — bỏ 3D (scene, zones3d, builds, view3d), thêm gallery (ảnh sa bàn) + ảnh tĩnh tiến độ, A/B
// Chạy: node tools/a9_data.mjs && node tools/fmt.mjs src/data/project.json
import fs from 'node:fs';
const F = new URL('../src/data/project.json', import.meta.url);
const p = JSON.parse(fs.readFileSync(F, 'utf8'));
if (p.schemaVersion !== '2.3') { console.error(`Cần project.json 2.3, đang là ${p.schemaVersion}`); process.exit(1); }
const pub = id => new URL(`../public/anh/${id}`, import.meta.url);
const big = id => [1600, 1152, 864].find(w => fs.existsSync(pub(`${id}-${w}.webp`)));

// ── Thư viện ảnh sa bàn (17 ảnh làm từ bản vẽ, anh soát 19/12)
const G = [
  ['sa-ban', 'sb-15-phoi-canh-ngang', 'Sa bàn góc 3/4 mặt tiền, trong studio kiến trúc', 1152, 864],
  ['sa-ban', 'sb-15b-phoi-canh-doc', 'Sa bàn góc 3/4 mặt tiền (khổ dọc)', 864, 1152],
  ['sa-ban', 'sb-16-chinh-dien', 'Sa bàn chính diện mặt tiền', 1152, 864],
  ['sa-ban', 'sb-18-goc-sau', 'Sa bàn góc sau — tum, sân phơi, sân sau', 1920, 1440],
  ['sa-ban', 'sb-19-tu-tren', 'Sa bàn nhìn thẳng từ trên xuống: mái, tum, sân thượng', 1920, 1440],
  ['pho', 'at1-pho-ban-ngay', 'Nhà trên đường Phạm Như Hiền — ban ngày', 1920, 1440],
  ['pho', 'at2-pho-ban-dem', 'Nhà trên đường Phạm Như Hiền — ban đêm', 1920, 1440],
  ['pho', 'at3-flycam', 'Nhìn từ trên cao (flycam) — mặt tiền và dãy phố', 1920, 1440],
  ['mat-bang', 'mb1-tang-1', 'Mặt bằng tầng 1 — sân trước để xe, khách, bếp ăn, WC1, P.ngủ 1, sân sau', 1920, 1440, 'T1'],
  ['mat-bang', 'mb2-tang-2', 'Mặt bằng tầng 2 — ban công, P.ngủ Master, sinh hoạt chung, WC2, WC3, P.ngủ 2', 1920, 1440, 'T2'],
  ['mat-bang', 'mb3-tum', 'Mặt bằng tầng tum — sân thượng trước, P.thờ, sân phơi', 1920, 1440, 'Tum'],
  ['mat-bang', 'mb4-mai', 'Mặt bằng mái — sân mái (bồn nước, năng lượng mặt trời)', 1920, 1440, 'Mai'],
  ['noi-that', 'nd1-phong-khach', 'Phòng khách tầng 1 nhìn ra sân trước', 1920, 1440],
  ['noi-that', 'nd2-bep-an', 'Bếp ăn tầng 1 — bếp chữ L, bàn ăn 6 ghế', 1920, 1440],
  ['noi-that', 'nd3-phong-ngu-master', 'Phòng ngủ Master tầng 2 nhìn ra ban công', 1920, 1440],
  ['noi-that', 'nd4-phong-ngu-2', 'Phòng ngủ 2 tầng 2', 1920, 1440],
  ['noi-that', 'nd5-phong-tho', 'Phòng thờ tầng tum', 1920, 1440],
];
p.gallery = {
  note: 'A9: ảnh sa bàn + ảnh thật làm bằng AI từ bản vẽ KIẾN TRÚC.pdf (A9_PROMPT_SA_BAN.md, anh soát khớp bản vẽ 19/12/2026). Mọi ảnh ghi nhãn "Ảnh minh họa". File: public/<dir><id>-<rộng>.webp, mỗi ảnh 2 cỡ (800 px cho điện thoại, 1600 px — hoặc cỡ gốc nếu nhỏ hơn — cho máy tính), ≤ 250 KB. planBox: khung lô 5 × 20 m trên ảnh mặt bằng (tỷ lệ 0–1 theo bề rộng/cao ảnh; mặt tiền bên trái, trục A ở trên) để đặt nhãn phòng từ building.rooms.',
  label: 'Ảnh minh họa',
  dir: 'anh/',
  groups: [{ id: 'sa-ban', name: 'Sa bàn' }, { id: 'pho', name: 'Phố' }, { id: 'mat-bang', name: 'Mặt bằng' }, { id: 'noi-that', name: 'Nội thất' }],
  items: G.map(([group, id, caption, w, h, level]) => ({ id, group, caption, w, h, widths: [800, big(id)], ...(level ? { level } : {}) })),
  dayNight: { day: 'at1-pho-ban-ngay', night: 'at2-pho-ban-dem' },
  planBox: { left: 0.2536, top: 0.4063, width: 0.6318, height: 0.2049, lotLength_m: 20, lotWidth_m: 5, front: 'left', axisA: 'top' },
  progress: {
    note: 'Ảnh tĩnh chụp tự động từ mô hình 3D A8 (tag git a8-3d) — nhà dựng tới hết từng đợt, cùng một góc. Màu đỏ: việc làm trong đợt; khối mờ: chưa làm. done = nhà hoàn thành, không tô (hiện khi chưa chọn đợt).',
    dir: 'anh/tien-do/', w: 1200, h: 800, widths: [600, 1200],
    items: p.schedule.milestones.map(m => ({ stage: m.stage, id: `dot-${m.stage}` })),
    done: 'hoan-thanh',
  },
};

// ── Ảnh bìa = ảnh phố ban ngày; og:image 1200 × 630 (public/anh/og-bia.jpg)
p.overview = { heroImage: 'at1-pho-ban-ngay', heroAlt: 'Ảnh minh họa nhà phố 2 tầng + tum, lô 5 × 20 m trên đường Phạm Như Hiền, ban ngày', heroLabel: 'Ảnh minh họa', ogImage: 'anh/og-bia.jpg',
  note: 'A9: heroImage = id ảnh trong gallery.items. Luôn hiện nhãn "Ảnh minh họa".' };

// ── Dự toán: zones3d → locations (vị trí dạng chữ + mặt bằng tầng nào)
const z = p.estimate.zones3d; delete p.estimate.zones3d;
p.estimate.locations = {
  note: 'A9: dòng dự toán → vị trí (chip tầng/khu vực + nút "Xem trên mặt bằng"). room:<id> = phòng trong building.rooms; part:<tên> = bộ phận (partLabels, partLevels); level:<T1|T2|Tum|Mai>; all = cả nhà. Thay estimate.zones3d (3D đã bỏ ở A9).',
  partLabels: { foundation: 'móng băng, đà kiềng', walls: 'tường xây', gate: 'cổng + trụ cổng', fence: 'tường rào', parapet: 'tường bao, cánh gà sân thượng & sàn mái', facadeT1: 'ốp gạch mặt tiền T1', stairs: 'cầu thang', ceilings: 'trần các phòng', railings: 'lan can kính, tay vịn', windows: 'cửa nhôm kính', conwood: 'trần Conwood dưới ban công', tank: 'bồn nước inox', roofBack: 'mái tôn sân phơi', roofPoly: 'mái poly sân thượng trước', roofTop: 'mái tôn sàn mái', louvers: 'lam nhôm mặt tiền', skylight: 'kính giếng trời' },
  partLevels: { foundation: [], walls: ['T1', 'T2', 'Tum'], gate: ['T1'], fence: ['T1'], parapet: ['Tum', 'Mai'], facadeT1: ['T1'], stairs: ['T1', 'T2'], ceilings: ['T1', 'T2', 'Tum'], railings: ['T2', 'Tum'], windows: ['T1', 'T2', 'Tum'], conwood: ['T1'], tank: ['Mai'], roofBack: ['Tum'], roofPoly: ['Tum'], roofTop: ['Mai'], louvers: ['T2', 'Tum'], skylight: ['Mai'] },
  map: z.map,
};

// ── Tiến độ: bỏ builds (khối 3D); zones giữ làm vị trí dạng chữ
for (const t of p.schedule.tasks) delete t.builds;
p.schedule.note = p.schedule.note.replace(/ zones = vùng tô trên 3D.*$/, ' zones = vị trí công việc (cú pháp như estimate.locations, thêm part:<tên>@<tầng>), hiện dạng chữ. Ảnh nhà dựng tới hết từng đợt: gallery.progress.');

// ── Phương án A/B: view3d → visual (ảnh tĩnh A ↔ B)
const VIS = {
  ab1: { img: 'ab1', note: 'Vùng lát gạch 800 × 800 (tô đỏ): phòng khách, bếp, hành lang, phòng ngủ T1–T2' },
  ab2: { img: 'ab2', note: 'Cửa, vách nhôm kính các tầng (tô đỏ)' },
  ab3: { img: 'ab3', note: 'Vị trí 3 WC (tô đỏ): WC1 tầng 1, WC2 + WC3 tầng 2' },
  ab4: { img: 'ab4', note: 'Tường sơn trong + ngoài (tô đỏ)' },
  ab5: { img: 'ab5-a', imgB: 'ab5-b', note: 'A: lan can kính, tay vịn gỗ · B: song đứng sắt hộp sơn tĩnh điện (minh họa)' },
  ab6: { img: 'ab6', note: 'Vùng chống thấm (tô đỏ): WC tầng 2, ban công, sân thượng, sân phơi, sân mái' },
};
for (const c of p.estimate.choiceItems.items) { delete c.view3d; c.visual = VIS[c.id]; }
p.estimate.choiceItems.visualNote = 'A9: ảnh tĩnh chụp từ mô hình 3D A8 (tag git a8-3d), public/anh/phuong-an/<img>-<rộng>.webp. Màu vật liệu xem ở ô màu phối màu PA1–PA3.';
p.estimate.choiceItems.visualDir = 'anh/phuong-an/';

// ── Bỏ sa bàn 3D
delete p.scene;
p.building.levels.note = p.building.levels.note.replace(' Mô hình 3D dùng cao độ kiến trúc.', '');
p.colorSchemes.note = p.colorSchemes.note.replace('web/3D', 'web');
p.contact.services = p.contact.services.map(s => s.replace('Báo giá 3D như trang mẫu này', 'Hồ sơ báo giá dạng trang web như trang mẫu này'));

p.schemaVersion = '2.4';
p.meta.updatedAt = '2026-12-19'; p.meta.session = 'A9';
p.meta.changelog.push({ session: 'A9', date: '2026-12-19', text: 'v2.4: bỏ hẳn 3D (anh chốt 14/12; mã 3D giữ ở tag git a8-3d) — thêm gallery 17 ảnh sa bàn (Sa bàn 5 · Phố 3 · Mặt bằng 4 · Nội thất 5, nhãn "Ảnh minh họa", nhãn phòng trên mặt bằng), ảnh bìa at1-pho-ban-ngay + og:image; tiến độ 9 ảnh tĩnh (gallery.progress); A/B ảnh tĩnh (choiceItems.visual); estimate.zones3d → estimate.locations; bỏ scene, schedule.tasks.builds, view3d. Số liệu không đổi.' });
fs.writeFileSync(F, JSON.stringify(p));
console.log('project.json → 2.4', p.gallery.items.length, 'ảnh');
