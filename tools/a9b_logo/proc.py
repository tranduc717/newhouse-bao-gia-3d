import cv2, numpy as np, os, sys
from PIL import Image
from badge import badge
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SECOND = {'at1-pho-ban-ngay', 'at2-pho-ban-dem', 'sb-15b-phoi-canh-doc', 'sb-16-chinh-dien'}
def star(d):
    r = d / 2; t = np.linspace(0, 2*np.pi, 400)
    pts = np.stack([r + r*np.cos(t)**3, r + r*np.sin(t)**3], 1).astype(np.int32)
    m = np.zeros((int(d)+1, int(d)+1), np.uint8); cv2.fillPoly(m, [pts], 255); return m
def refine(g, cx, cy, d, rad):
    """tìm tâm dấu ✦ quanh (cx, cy) ± rad"""
    w = g.shape[1]; r = g - cv2.GaussianBlur(g, (0, 0), w * 0.02)
    t = star(d).astype(np.float32); t -= t.mean()
    x0, y0 = int(cx - d/2 - rad), int(cy - d/2 - rad)
    R = r[y0:y0 + d + 2*rad + 1, x0:x0 + d + 2*rad + 1]
    mm = cv2.matchTemplate(R, t, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(mm)
    return x0 + loc[0] + d/2, y0 + loc[1] + d/2, v
log = []
for f in sorted(os.listdir(src)):
    name = f.rsplit('.', 1)[0]
    im = cv2.imread(f'{src}/{f}'); h, w = im.shape[:2]; M = max(w, h)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    mask = np.zeros((h, w), np.uint8); spots = [('chính', 0.125, 0.052)] + ([('phụ', 0.047, 0.044)] if name in SECOND else [])
    centers = []
    for kind, off, dia in spots:
        d = int(M * dia); cx, cy, v = refine(g, w - M*off, h - M*off, d, int(M * 0.012))
        centers.append((kind, cx, cy, d, v))
        sm = cv2.dilate(star(d * 1.12), np.ones((7, 7), np.uint8))
        x0, y0 = int(cx - sm.shape[1]/2), int(cy - sm.shape[0]/2)
        mask[y0:y0+sm.shape[0], x0:x0+sm.shape[1]] = np.maximum(mask[y0:y0+sm.shape[0], x0:x0+sm.shape[1]], sm)
    fixed = cv2.inpaint(im, mask, 6, cv2.INPAINT_TELEA)
    cv2.imwrite(f'{out}/_vá_{name}.png', fixed)
    pil = Image.fromarray(cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB)).convert('RGBA')
    _, cx, cy, d, _ = centers[0]; b = badge(int(M * 0.055))
    bx = int(min(cx - b.width/2, w - b.width - M*0.02)); by = int(cy - b.height/2)
    pil.alpha_composite(b, (bx, by))
    pil.convert('RGB').save(f'{out}/{name}.webp', quality=95, method=6)
    log.append(f"{name} {w}x{h} " + ' · '.join(f'{k} ({cx:.0f},{cy:.0f}) d{d} khớp {v:.2f}' for k, cx, cy, d, v in centers) + f' · logo {b.width}x{b.height} tại ({bx},{by})')
print('\n'.join(log))
