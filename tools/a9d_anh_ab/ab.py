# A9d: ảnh trang Phương án A/B + 3 phối màu → WebP 600/1200 trong public/anh/phuong-an/.
# python3 ab.py <thư mục ảnh SketchUp phuong-an> <thư mục ảnh Gemini | -> <thư mục ra>
# ab1–4, ab6: ảnh SketchUp. ab5-a/b, pa1–3: ảnh Gemini, che ✦ bằng logo. "-" = CHỈ ĐỂ THỬ GIAO DIỆN, dùng tạm ảnh SketchUp.
# Cần badge.py + font + icon.png của tools/a9b_logo (xem README ở đó), chạy trong thư mục chứa chúng.
import glob, os, sys
import cv2, numpy as np
from PIL import Image
su, gm, out = sys.argv[1:4]
STAR = (2464 / 2720, 1277 / 1530)  # tâm dấu ✦ (như ảnh tiến độ A9c)
def save(P, k):
    s = []
    for w in (600, 1200):
        f = f'{out}/{k}-{w}.webp'
        for q in (84, 80, 76, 72, 68, 64, 60, 55, 50):
            P.resize((w, round(w * P.height / P.width)), Image.LANCZOS).save(f, quality=q, method=6)
            if os.path.getsize(f) <= 118 * 1024: break
        s.append(f'{w}: {os.path.getsize(f) // 1024} KB q{q}')
    print(k, P.size, *s)
def rgb(p): return Image.open(p).convert('RGB')
def ab1():
    # mô hình tô đỏ cả sân sau (y ≥ 17,95 m) nhưng sân sau thuộc C.2, không phải gạch 800 → trả về màu gạch sân trước
    a = np.array(rgb(f'{su}/ab1.png')); y0, y1, x0, x1 = 120, 510, 1512, 1674
    z = a[y0:y1, x0:x1].astype(int)
    red = (z[..., 0] > 150) & (z[..., 0] - z[..., 1] > 90) & (z[..., 0] - z[..., 2] > 90)
    tile = np.full(z.shape, (150, 149, 144)); tile[::33] = (140, 139, 134); tile[:, ::33] = (140, 139, 134)
    z[red] = tile[red]; a[y0:y1, x0:x1] = z
    return Image.fromarray(a)
def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m
def tint(a, m, rgb_, lo):
    # đổi sang màu rgb_ mà giữ độ sáng từng điểm (chỉ điểm tối, ít màu: bỏ lá, hoa, trời)
    L = a @ np.array([.299, .587, .114]); ch = a.max(2) - a.min(2); c = np.array(rgb_, float)
    k = (m / 255.) * np.clip((lo - L) / 15, 0, 1) * np.clip((34 - ch) / 10, 0, 1)
    k = cv2.GaussianBlur(k, (0, 0), .7)[..., None]; t = L[..., None] * c / (c @ np.array([.299, .587, .114]))
    return a * (1 - k) + t * k
def fix_pa(P, k):
    # soát 28/12: Gemini khoét thêm 1 ô ở cánh gà phải (mô hình đặc) → lấp; pa3 giữ cổng, mái, lam theo màu PA1 → đổi theo bảng màu PA3. Tọa độ trên ảnh 2720×1530.
    assert P.size == (2720, 1530), P.size
    a = np.array(P).astype(float); m = poly(a.shape, [(1540, 270), (1580, 285), (1580, 445), (1537, 441)])
    f = a.copy(); rng = np.random.default_rng(1); wall = a[462:512, 1528:1588]; nz = wall - cv2.GaussianBlur(wall, (0, 0), 3)
    for y in range(265, 450):
        l = a[max(y - 6, 0):y + 7, 1524:1535].mean((0, 1)); r = a[y - 6:y + 7, 1582:1589].mean((0, 1)); t = np.linspace(0, 1, 50)[:, None]
        f[y, 1535:1585] = l * (1 - t) + r * t + nz[y % 50, 5:55]
    w = (cv2.GaussianBlur(m, (0, 0), 1) / 255.)[..., None]; a = a * (1 - w) + f * w
    if k == 'pa3':
        m = poly(a.shape, [(1129, 559), (1227, 561), (1231, 843), (1136, 834)]) / 255.
        w = cv2.GaussianBlur(m * np.clip((a[..., 0] - a[..., 2] - 12) / 12, 0, 1), (0, 0), .7)[..., None]
        a = a * (1 - w) + np.clip(a * (1.22, 1.33, 1.2), 0, 255) * w
        a = tint(a, poly(a.shape, [(1112, 1033), (1376, 1074), (1376, 1307), (1118, 1249)]), (27, 42, 61), 75)
        a = tint(a, poly(a.shape, [(1342, 158), (1677, 121), (1746, 190), (1737, 193), (1583, 205), (1525, 167), (1505, 168), (1504, 205), (1446, 216), (1351, 164)]), (44, 69, 96), 130)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
save(ab1(), 'ab1')
for k in ('ab3', 'ab6'): save(rgb(f'{su}/{k}.png'), k)
for k in ('ab2', 'ab4'): save(rgb(f'{su}/{k}.png').crop((440, 40, 2000, 1210)), k)  # cắt 4:3 quanh nhà
for k in ('ab5-a', 'ab5-b', 'pa1', 'pa2', 'pa3'):
    if gm == '-': save(rgb(f'{su}/{k}.png'), k); continue
    from badge import badge
    f = [p for p in glob.glob(f'{gm}/{k}.*')]
    if len(f) != 1: sys.exit(f'{k}: cần đúng 1 ảnh Gemini, đang có {f}')
    P = rgb(f[0]); P = fix_pa(P, k) if k[:2] == 'pa' else P; W, H = P.size; cx, cy = round(W * STAR[0]), round(H * STAR[1]); r = round(W * 58 / 2720)
    im = np.array(P); m = np.zeros((H, W), np.uint8); t = np.linspace(0, 2 * np.pi, 400)
    cv2.fillPoly(m, [np.stack([cx + r * np.cos(t) ** 3, cy + r * np.sin(t) ** 3], 1).astype(np.int32)], 255)
    im = cv2.inpaint(im, cv2.dilate(m, np.ones((9, 9), np.uint8)), 6, cv2.INPAINT_TELEA)
    b = badge(round(W * 140 / 2720)); P = Image.fromarray(im).convert('RGBA')
    P.alpha_composite(b, (int(min(cx - b.width / 2, W - b.width - W * 0.02)), cy - b.height // 2)); save(P.convert('RGB'), k)
