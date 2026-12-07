#!/usr/bin/env python3
"""Ufuk dağları (7 Aralık 2026): her rota parçası için gerçek arazinin geniş çevresi.
Kaynak: AWS Terrain Tiles (Terrarium, açık veri; SRTM/GMTED/ETOPO1 ve diğerleri, Mapzen derlemesi).
Rota DEM dosyasındaki başlangıç noktası ve ızgara sınırları okunur; sınırlar KENAR metre genişletilir; C metrelik ızgarada yükseklik örneklenir.
Çıktı: www/veri/ufuk-<ad>.js → window.UFUK_<AD>={x0,z0,nx,nz,C,v:'<base64 Uint16, (h+200)/2 m>'}  (DEM dosyasıyla aynı koordinat: doğu x, kuzey z, başlangıca göre metre)
Kullanım: python3 araclar/ufuk/ufuk_uret.py [ad ...]"""
import sys, os, re, math, io, base64, struct, urllib.request
from PIL import Image
KOK = os.path.join(os.path.dirname(__file__), '..', '..', 'www', 'veri')
KENAR, C, Z = 30000, 600, 10
KENAR2, C2, Z2 = 75000, 1500, 9  # dış halka: Erciyes, Uludağ, Kaçkarlar gibi uzak doruklar
ONB = {}
ZZ = [Z]
def karo(x, y):
    k = (ZZ[0], x, y)
    if k not in ONB:
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZZ[0]}/{x}/{y}.png'
        ONB[k] = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=60).read())).convert('RGB').load()
    return ONB[k]
def piks(lat, lon):
    n = 2 ** ZZ[0]; fx = (lon + 180) / 360 * n * 256
    lr = math.radians(lat); fy = (1 - math.log(math.tan(lr) + 1 / math.cos(lr)) / math.pi) / 2 * n * 256
    return fx, fy
def ham(px, py):
    tx, ty = int(px // 256), int(py // 256); p = karo(tx, ty)[int(px) % 256, int(py) % 256]
    return p[0] * 256 + p[1] + p[2] / 256 - 32768
def yuk(lat, lon):
    fx, fy = piks(lat, lon); x0, y0 = math.floor(fx - .5), math.floor(fy - .5); ax, ay = fx - .5 - x0, fy - .5 - y0
    a, b, c, d = ham(x0, y0), ham(x0 + 1, y0), ham(x0, y0 + 1), ham(x0 + 1, y0 + 1)
    return (a * (1 - ax) + b * ax) * (1 - ay) + (c * (1 - ax) + d * ax) * ay
def uret(ad):
    s = open(os.path.join(KOK, f'dem-{ad}.js'), encoding='utf-8').read()
    m = re.search(r'\(([\d.]+) K, ([\d.]+) D\)', s); lat0, lon0 = float(m.group(1)), float(m.group(2))
    b = {k: float(v) for k, v in re.findall(r'(x0|z0|x1|z1):(-?[\d.]+)', s)}
    kx = 111320 * math.cos(math.radians(lat0)); parca = []
    for (KE, CC, ZQ, bayt) in [(KENAR, C, Z, 2), (KENAR2, C2, Z2, 1)]:
        ZZ[0] = ZQ
        x0, z0 = b['x0'] - KE, b['z0'] - KE; nx = int((b['x1'] + KE - x0) // CC) + 1; nz = int((b['z1'] + KE - z0) // CC) + 1
        out = []
        for j in range(nz):
            for i in range(nx):
                e, n = x0 + i * CC, z0 + j * CC
                h = yuk(lat0 + n / 111320, lon0 + e / kx)
                out.append(max(0, min(65535, round((h + 200) / 2))) if bayt == 2 else max(0, min(255, round((h + 200) / 18))))
        v = base64.b64encode(struct.pack('<%dH' % len(out), *out) if bayt == 2 else bytes(out)).decode()
        parca.append(f"{{x0:{x0:.0f},z0:{z0:.0f},nx:{nx},nz:{nz},C:{CC},b:{bayt},v:'{v}'}}")
        hs = [o * 2 - 200 for o in out] if bayt == 2 else [o * 18 - 200 for o in out]
        print(ad, CC, nx, nz, 'en yüksek', max(hs))
    open(os.path.join(KOK, f'ufuk-{ad}.js'), 'w', encoding='utf-8').write(
        f"/* Ufuk dağları: {ad}. AWS Terrain Tiles (Terrarium; SRTM, GMTED, ETOPO1; Mapzen). İç: {C} m ızgara, rota çevresinde {KENAR//1000} km; dış: {C2} m, {KENAR2//1000} km. Üretim: araclar/ufuk/ufuk_uret.py */\n"
        f"window.UFUK_{ad.upper()}=[{','.join(parca)}];\n")
if __name__ == '__main__':
    adlar = sys.argv[1:] or sorted(re.match(r'dem-(.+)\.js', f).group(1) for f in os.listdir(KOK) if f.startswith('dem-'))
    for a in adlar: uret(a)
