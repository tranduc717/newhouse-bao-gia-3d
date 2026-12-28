"""A11: trích cấp phối bê tông, vữa (TT 38/2026, Phụ lục VII) từ SQLite D1.11 → src/tra-cuu/cap-phoi-tt38.json
Chạy: python3 tools/a11_cap_phoi.py <DinhMuc_TT38_D1.11.sqlite>"""
import json, pathlib, re, sqlite3, sys
db = sqlite3.connect(f'file:{sys.argv[1]}?mode=ro', uri=True)
out = pathlib.Path(__file__).resolve().parent.parent / 'src/tra-cuu/cap-phoi-tt38.json'
BT = re.compile(r'^Bê tông mác (\d+), (xi măng .+?), độ (sụt|xòe) (.+?), đá Dmax (\d+)mm(?: \[?\(.*?)?(?:, phụ gia (.+))?$')
VUA = re.compile(r'^Vữa (tam hợp|xi măng) (cát vàng|cát mịn) \(mô đun (.+?)\), mác (\d+), xi măng (.+)$')
XM = {'xi măng PCB30': 'PCB30', 'xi măng PC40/PCB40': 'PC40/PCB40', 'xi măng PCB40 + xỉ hạt lò cao S95': 'PCB40 + xỉ S95'}
KIND = [('VL.XI_MANG', 'xm', 'kg'), ('VL.XI_HAT', 'xi', 'kg'), ('VL.VOI_CUC', 'voi', 'kg'), ('VL.CAT', 'cat', 'm3'), ('VL.DA_', 'da', 'm3'), ('VL.NUOC', 'nuoc', 'lít')]
def hao_phi(ma):
    h = {}
    for tn, sl, dv in db.execute("select ma_tn, so_luong_goc, don_vi_goc from v_hao_phi_day_du where tap='TT38-2026-PL7' and ma_hieu=? and la_mac_dinh=1", (ma,)):
        k, u = next((k, u) for p, k, u in KIND if tn.startswith(p))
        assert u == dv and k not in h, (ma, tn, dv)
        h[k] = int(sl) if sl == int(sl) else sl
    return h
rows = db.execute("""select ma_hieu, ten_day_du, trang, loi_in_cho_dinh_chinh from dinh_muc d join tap_dinh_muc t on t.id=d.tap_id
  where t.ma='TT38-2026-PL7' and (ma_hieu between '11.111' and '11.2' or ma_hieu between '12.101' and '12.1026') order by 1""").fetchall()
bt, vua = [], []
for ma, ten, tr, loi in rows:
    h = hao_phi(ma)
    if ma < '12':
        mac, xm, kieu, sut, dmax, pg = BT.match(ten).groups()
        sut = re.sub(r'\s*([÷±])\s*', r' \1 ', sut).replace('cm', ' cm')
        bt.append([ma, tr, XM[xm], ('Độ xòe ' if kieu == 'xòe' else '') + sut, int(dmax), int(mac), pg or '', h['xm'], h['cat'], h['da'], h['nuoc'], h.get('xi', 0), loi])
    else:
        loai, cat, m, mac, xm = VUA.match(ten).groups()
        m = 'M ' + re.sub(r'\s*÷\s*', ' ÷ ', re.sub(r'^M\s*=?\s*', '', m))
        vua.append([ma, tr, xm.replace(' ', ''), loai, f'{cat[0].upper()}{cat[1:]} ({m})', int(mac), h['xm'], h.get('voi', 0), h['cat'], h['nuoc']])
ben = {str(m): b for m, b in db.execute('select mac, cap_do_ben from mac_cap_do_ben_pl7')}
d = {'cotBt': ['ma', 'trang', 'xm', 'sut', 'dmax', 'mac', 'phuGia', 'xiMang', 'cat', 'da', 'nuoc', 'xi', 'nghiInSai'],
     'cotVua': ['ma', 'trang', 'xm', 'loai', 'cat', 'mac', 'xiMang', 'voi', 'catM3', 'nuoc'], 'ben': ben, 'benTrang': 4,
     'haoHut': {'thuCong': 2.5, 'bom': 1.5, 'trang': 128}, 'bt': bt, 'vua': vua}
for t, a, n in (('bt', bt, 7), ('vua', vua, 6)):
    ks = [tuple(r[2:n]) for r in a]; assert len(ks) == len(set(ks)), f'{t} trùng điều kiện'
s = json.dumps(d, ensure_ascii=False, separators=(',', ':')); out.write_text(s, encoding='utf8')
print(len(bt), len(vua), f'{len(s.encode()) / 1024:.1f} KB', bt[0], vua[0], sorted({r[4] for r in vua}), sorted({r[3] for r in bt}))
