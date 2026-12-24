# A9c: ảnh tiến độ 2720x1530 → vá ✦ (tâm 2464,1277), đặt logo NEW HOUSE, nén WebP 600/1200. Cần badge.py + font + icon.png của a9b_logo.
# python3 td.py <thư mục zip Anh_tien_do_da_soat> <thư mục ra>
import cv2,numpy as np,os,sys
from PIL import Image
from badge import badge
src,out=sys.argv[1:3]
K='1a 1b 2a 2b 2c 3 4 5 6 7 8 9 1a-can 1b-can 2a-can 2b-can 2c-can'.split()
b=badge(140);cx,cy=2464,1277
for k in K:
    p=f"{src}/{'tien-do-goc-cao' if 'can' in k else 'tien-do'}/dot-{k}.jpg"
    im=cv2.imread(p);m=np.zeros(im.shape[:2],np.uint8)
    t=np.linspace(0,2*np.pi,400);cv2.fillPoly(m,[np.stack([cx+58*np.cos(t)**3,cy+58*np.sin(t)**3],1).astype(np.int32)],255);m=cv2.dilate(m,np.ones((9,9),np.uint8))
    im=cv2.inpaint(im,m,6,cv2.INPAINT_TELEA)
    P=Image.fromarray(im[...,::-1]).convert('RGBA');P.alpha_composite(b,(int(min(cx-b.width/2,2720-b.width-54)),cy-b.height//2));P=P.convert('RGB')
    s=[]
    for w in(600,1200):
        f=f'{out}/dot-{k}-{w}.webp'
        for q in(82,78,74,70,65,60,55,50):
            P.resize((w,round(w*9/16)),Image.LANCZOS).save(f,quality=q,method=6)
            if os.path.getsize(f)<=118*1024:break
        s.append(f'{w}:{os.path.getsize(f)//1024}KB q{q}')
    print(k,*s,b.size)
