from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
NAVY, BRICK = (31, 58, 95), (200, 85, 61)
def font_pair(size, wt):
    return [ImageFont.truetype(f'bvp{wt}.ttf' if wt == '700' else 'bvp600.ttf', size), ImageFont.truetype(f'bvp-vietnamese-{wt}.ttf', size)]
CMAP = {}
def has(path, ch):
    if path not in CMAP: CMAP[path] = set(TTFont(path).getBestCmap())
    return ord(ch) in CMAP[path]
def draw_text(d, xy, text, size, wt, fill):
    paths = [f'bvp{wt}.ttf' if wt == '700' else 'bvp600.ttf', f'bvp-vietnamese-{wt}.ttf']
    fonts = [ImageFont.truetype(p, size) for p in paths]
    x, y = xy
    for ch in text:
        fnt = fonts[0] if has(paths[0], ch) or ch == ' ' else fonts[1]
        d.text((x, y), ch, font=fnt, fill=fill); x += fnt.getlength(ch)
    return x
def width(text, size, wt):
    paths = [f'bvp{wt}.ttf' if wt == '700' else 'bvp600.ttf', f'bvp-vietnamese-{wt}.ttf']
    fonts = [ImageFont.truetype(p, size) for p in paths]
    return sum((fonts[0] if has(paths[0], c) or c == ' ' else fonts[1]).getlength(c) for c in text)
def badge(H, scale=4):
    H4 = H * scale; pad = int(H4 * 0.16); ic = H4 - 2 * pad
    t1, s1 = 'NEW HOUSE', int(H4 * 0.36); t2, s2 = 'THIẾT KẾ · XÂY DỰNG', int(H4 * 0.15)
    tw = max(width(t1, s1, '700'), width(t2, s2, '600') )
    W4 = int(pad + ic + pad * 0.7 + tw + pad * 1.1)
    im = Image.new('RGBA', (W4, H4), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, W4 - 1, H4 - 1), radius=int(H4 * 0.22), fill=(255, 255, 255, 238))
    icon = Image.open('icon.png').convert('RGBA').resize((ic, ic), Image.LANCZOS); im.alpha_composite(icon, (pad, pad))
    tx = int(pad + ic + pad * 0.7)
    draw_text(d, (tx, int(H4 * 0.17)), t1, s1, '700', NAVY)
    draw_text(d, (tx + 2, int(H4 * 0.60)), t2, s2, '600', BRICK)
    return im.resize((W4 // scale, H), Image.LANCZOS)
if __name__ == '__main__':
    badge(120).save('badge_test.png')
