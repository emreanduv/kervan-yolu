#!/usr/bin/env python3
"""Kervan Yolu (three.js) gerçek bölge verisini Unity prototipine aktarır.

Kaynak: www/veri/{rota,dem,bina,res}-<bölge>.js (OpenStreetMap ODbL, Copernicus DEM / SRTM).
Dönüşüm www/js/rota.js -> tek() ile birebir: kes/son/duz, ilk 400 m'nin yönü oyunda -z, başlangıç (0,40).
Unity sol el koordinatı: ux = x, uz = -z (three.js'deki -z ileri, Unity'de +z ileri; deniz yine solda).
Çıktı: unity/KervanYolu/Assets/Resources/Bolge/<bölge>.json

Kullanım: python3 unity/araclar/veri_aktar.py [trakya]
"""
import json, math, os, re, sys

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VERI = os.path.join(KOK, 'www', 'veri')
CIKTI = os.path.join(KOK, 'unity', 'KervanYolu', 'Assets', 'Resources', 'Bolge')

AYAR = {'trakya': dict(kes=4, son=6, duz=160,
                       ad={'tr': 'Trakya', 'en': 'Thrace'},
                       nereden={'tr': 'Tekirdağ Limanı', 'en': 'Tekirdağ Port'},
                       nereye={'tr': 'Ganos RES', 'en': 'Ganos Wind Farm'}, yatirimci='Sanbor Enerji', uretici='TASVEK',
                       kasaba='Kumbağ')}
ON = 400.0
EGIM = 0.08
YARD_Y = 3.0


def js_deger(ad, metin):
    """window.X='...' ya da window.X={...} biçimini çözer."""
    m = re.search(r"window\.\w+\s*=\s*'([^']*)'", metin)
    if m:
        return m.group(1)
    m = re.search(r"window\.\w+\s*=\s*(\{.*\})\s*;?\s*$", metin, re.S)
    if not m:
        raise ValueError(ad)
    s = m.group(1)
    s = re.sub(r"([{,])\s*([A-Za-z_]\w*)\s*:", r'\1"\2":', s)
    s = s.replace("'", '"')
    return json.loads(s)


def oku(tur, bolge):
    yol = os.path.join(VERI, f'{tur}-{bolge}.js')
    if not os.path.exists(yol):
        return None
    return js_deger(tur, open(yol, encoding='utf-8').read())


def sstep(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def tek(bolge):
    k = AYAR[bolge]
    ham = oku('rota', bolge)
    E, N, H = [], [], []
    e = n = 0.0
    for t in ham.split(';'):
        if not t:
            continue
        a = t.split(',')
        e += float(a[0]); n += float(a[1])
        E.append(e); N.append(n); H.append(float(a[2]))
    if k.get('son'):
        q = k['son']; E, N, H = E[:-q], N[:-q], H[:-q]
    if k.get('duz'):
        m = round(k['duz'] / 40); nn = len(E)
        if nn > 2 * m + 2:
            A = nn - 1 - m; B = A - m
            dx = E[A] - E[B]; dn = N[A] - N[B]; l = math.hypot(dx, dn) or 1
            dx /= l; dn /= l
            for q in range(1, m + 1):
                E[A + q] = E[A] + dx * 40 * q; N[A + q] = N[A] + dn * 40 * q
    O = [0.0, 0.0]
    if k.get('kes'):
        q = k['kes']; E, N, H = E[q:], N[q:], H[q:]
        O = [E[0], N[0]]
        E = [v - O[0] for v in E]; N = [v - O[1] for v in N]
    j = 0; s = 0.0
    while j < len(E) - 1 and s < k.get('on', ON):
        s += math.hypot(E[j + 1] - E[j], N[j + 1] - N[j]); j += 1
    hx = E[j] - E[0]; hz = -(N[j] - N[0])
    a0 = math.atan2(hx, hz); fi = math.pi - a0
    B0 = [0.0, 40.0]; c = math.cos(fi); si = math.sin(fi)

    def ileri(ee, nn):
        x = ee - O[0]; z = -(nn - O[1])
        return (x * c + z * si + B0[0], -x * si + z * c + B0[1])

    def geri(x, z):
        x -= B0[0]; z -= B0[1]
        bx = x * c - z * si; bz = x * si + z * c
        return (bx + O[0], -bz + O[1])

    X, Z = [], []
    for i in range(len(E)):
        p = ileri(E[i] + O[0], N[i] + O[1]); X.append(p[0]); Z.append(p[1])
    return X, Z, H, ileri, geri


def catmull(P, adim=10.0):
    """40 m'lik noktaları Catmull-Rom ile ~10 m'ye sıklaştırır."""
    out = []
    n = len(P)
    for i in range(n - 1):
        p0 = P[max(0, i - 1)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(n - 1, i + 2)]
        L = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
        m = max(1, int(round(L / adim)))
        for q in range(m):
            t = q / m; t2 = t * t; t3 = t2 * t
            r = []
            for d in range(len(p1)):
                r.append(0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3))
            out.append(r)
    out.append(list(P[-1]))
    return out


def profil(S, Hh, ds):
    n = len(Hh)
    out = list(Hh)
    R = max(1, round(150 / ds)); sg = 60 / ds
    w = [math.exp(-q * q / (2 * sg * sg)) for q in range(-R, R + 1)]; ws = sum(w)
    for _ in range(2):
        t = out[:]
        for i in range(n):
            a = 0.0
            for q in range(-R, R + 1):
                a += t[min(n - 1, max(0, i + q))] * w[q + R]
            out[i] = a / ws
    g = EGIM * ds
    for _ in range(3):
        for i in range(1, n):
            out[i] = min(out[i - 1] + g, max(out[i - 1] - g, out[i]))
        for i in range(n - 2, -1, -1):
            out[i] = min(out[i + 1] + g, max(out[i + 1] - g, out[i]))
    return out


def dusey(Y, ds, R=600.0):
    """Düşey kıvrım (CLAUDE.md DIKEY_R): kayan ortalama, eğim değişimi metre başına <= 1/R'ye yakın."""
    W = max(3, int(round(2 * EGIM * R / ds / 2)))
    n = len(Y); out = Y[:]
    for _ in range(2):
        t = out[:]; acc = [0.0]
        for v in t:
            acc.append(acc[-1] + v)
        for i in range(n):
            a = max(0, i - W); b = min(n, i + W + 1)
            out[i] = (acc[b] - acc[a]) / (b - a)
    return out


def main():
    bolge = sys.argv[1] if len(sys.argv) > 1 else 'trakya'
    k = AYAR[bolge]
    X, Z, H, ileri, geri = tek(bolge)
    # --- yol: 10 m'lik eğri, profil
    P = catmull([(X[i], Z[i], H[i]) for i in range(len(X))], 10.0)
    S = [0.0]
    for i in range(1, len(P)):
        S.append(S[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
    L = S[-1]; ds = L / (len(P) - 1)
    Hh = [p[2] for p in P]
    # liman ve saha düzlükleri (önce ham veride, sonra profil; en son eğim sınırı yeniden)
    sEnd = next(i for i in range(len(P)) if S[i] > L - 160)
    for i in range(len(P)):
        if S[i] < 160: Hh[i] = YARD_Y
        if i >= sEnd: Hh[i] = Hh[sEnd]
    Y = profil(S, Hh, ds)
    Y = dusey(Y, ds)
    yEnd = Y[-1]
    sabit = [S[i] < 120 or S[i] > L - 120 for i in range(len(P))]
    for i in range(len(P)):
        if S[i] < 120: Y[i] = YARD_Y
        elif S[i] > L - 120: Y[i] = yEnd
    for _ in range(4):
        for i in range(1, len(P)):
            if sabit[i]: continue
            g = EGIM * (S[i] - S[i - 1]); Y[i] = min(Y[i - 1] + g, max(Y[i - 1] - g, Y[i]))
        for i in range(len(P) - 2, -1, -1):
            if sabit[i]: continue
            g = EGIM * (S[i + 1] - S[i]); Y[i] = min(Y[i + 1] + g, max(Y[i + 1] - g, Y[i]))
    yol = [[round(p[0], 2), round(Y[i], 2), round(-p[1], 2)] for i, p in enumerate(P)]

    # --- DEM: Unity koordinatında 100 m ızgara
    D = oku('dem', bolge)
    nx = round((D['x1'] - D['x0']) / D['C']) + 1; nz = round((D['z1'] - D['z0']) / D['C']) + 1
    g = [[float('nan')] * nx for _ in range(nz)]
    for r, row in enumerate(D['v'].split('|')[:nz]):
        for q, v in enumerate(row.split(',')[:nx]):
            if v != '': g[r][q] = float(v)

    def dem(x, z):
        e, nn = geri(x, z)
        fx = (e - D['x0']) / D['C']; fz = (nn - D['z0']) / D['C']
        if fx < 0 or fz < 0 or fx >= nx - 1 or fz >= nz - 1: return None
        i = int(fx); j = int(fz); fx -= i; fz -= j
        vs = [g[j][i], g[j][i + 1], g[j + 1][i], g[j + 1][i + 1]]
        ws_ = [(1 - fx) * (1 - fz), fx * (1 - fz), (1 - fx) * fz, fx * fz]
        t = sw = 0.0
        for v, w in zip(vs, ws_):
            if v == v: t += v * w; sw += w
        return t / sw if sw > .2 else None

    ux = [p[0] for p in yol]; uz = [p[2] for p in yol]
    PAY = 2000; C = 100
    gx0 = math.floor((min(ux) - PAY) / C) * C; gx1 = math.ceil((max(ux) + PAY) / C) * C
    gz0 = math.floor((min(uz) - PAY) / C) * C; gz1 = math.ceil((max(uz) + PAY) / C) * C
    GX = int((gx1 - gx0) / C) + 1; GZ = int((gz1 - gz0) / C) + 1
    hg = []
    for j in range(GZ):
        for i in range(GX):
            x = gx0 + i * C; z = -(gz0 + j * C)
            v = dem(x, z)
            hg.append(v)
    # boşlukları komşu ortalamasıyla doldur
    for _ in range(60):
        bos = [q for q, v in enumerate(hg) if v is None]
        if not bos: break
        yeni = {}
        for q in bos:
            i = q % GX; j = q // GX; t = []
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a = i + di; b = j + dj
                if 0 <= a < GX and 0 <= b < GZ and hg[b * GX + a] is not None: t.append(hg[b * GX + a])
            if t: yeni[q] = sum(t) / len(t)
        for q, v in yeni.items(): hg[q] = v
    hg = [round(v if v is not None else 0.0, 1) for v in hg]

    # --- yol yakınlığı (binalar için)
    hucre = {}
    for i, p in enumerate(yol):
        hucre.setdefault((int(p[0] // 50), int(p[2] // 50)), []).append(i)

    def yolUzak(x, z):
        cx, cz = int(x // 50), int(z // 50); b = 1e18; bi = 0
        for a in range(cx - 2, cx + 3):
            for c2 in range(cz - 2, cz + 3):
                for i in hucre.get((a, c2), ()):
                    d = (yol[i][0] - x) ** 2 + (yol[i][2] - z) ** 2
                    if d < b: b = d; bi = i
        return math.sqrt(b), bi

    site = yol[-1]

    def liman(x, z):  # Unity koordinatı; Arazi.cs: avlu x[-70,57] z[-55,45], havza x[-340,-70] |z+5|<300
        if -100 < x < 85 and -85 < z < 75: return True
        return -350 < x < -60 and abs(z + 5) < 310

    def saha(x, z):
        return math.hypot(x - site[0], z - site[2]) < 110

    # --- binalar
    import random
    rnd = random.Random(1923)
    B = oku('bina', bolge)
    p0 = ileri(0, 0); p1 = ileri(1, 0)
    rot = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    binalar = []; dolu = set(); kentSay = [0] * len(yol)
    for s_ in B['H'].split(';'):
        if not s_: continue
        i, j, nb, a10, ad = [float(v) for v in s_.split(',')]
        A = a10 * 10; nb = int(nb)
        kat0 = 4 if nb >= 10 else 2 if nb >= 4 else 1; kat1 = 7 if nb >= 10 else 4 if nb >= 4 else 2
        for q in range(nb):
            e = (i + rnd.random()) * 80; nn = (j + rnd.random()) * 80
            tx, tz = ileri(e, nn); x, z = tx, -tz
            big = A > 800
            asp = 1 + rnd.random() * .8
            w = min(60, math.sqrt(A * asp)); d = min(60, A / w)
            rd, ri = yolUzak(x, z)
            if rd < 12 + math.hypot(w, d) / 2: continue
            if liman(x, z) or saha(x, z): continue
            key = (int(x // 20), int(z // 20))
            if key in dolu: continue
            # three.js'deki açı (y ekseni) -(ad+rot) (+90); Unity'de z ters: açı işareti değişir
            ang3 = -(ad * math.pi / 180 + rot) + (0 if rnd.random() < .5 else math.pi / 2)
            kat = 0 if big else round(kat0 + rnd.random() * (kat1 - kat0))
            h = 8 + rnd.random() * 2 if big else kat * 3 + .6
            dolu.add(key)
            binalar.append([round(x, 1), round(z, 1), round(w, 1), round(d, 1), round(h, 1), round(-ang3 * 180 / math.pi, 1), kat, rnd.randrange(9)])
            if rd < 90: kentSay[ri] += 1
    camiler = []
    for s_ in B['C'].split(';'):
        if not s_: continue
        e, nn, A = [float(v) for v in s_.split(',')]
        tx, tz = ileri(e, nn); x, z = tx, -tz; r = math.sqrt(A) / 2
        rd, _ = yolUzak(x, z)
        if rd < 14 + r * 1.5: continue
        camiler.append([round(x, 1), round(z, 1), round(r, 1), round(-(-rot) * 180 / math.pi, 1)])
    # hız sınırı: yol boyunca ±150 m'de 8+ bina → kent içi 50 km/sa
    kent = []
    win = int(150 / ds)
    pref = [0]
    for v in kentSay: pref.append(pref[-1] + v)
    for i in range(len(yol)):
        a = max(0, i - win); b = min(len(yol), i + win + 1)
        kent.append(1 if pref[b] - pref[a] >= 8 else 0)
    # --- gerçek türbinler
    turb = []
    R = oku('res', bolge) or ''
    for s_ in R.split(';'):
        if not s_: continue
        e, nn = [float(v) for v in s_.split(',')]
        tx, tz = ileri(e, nn); x, z = tx, -tz
        rd, _ = yolUzak(x, z)
        if math.hypot(x - site[0], z - site[2]) < 260 or rd < 35: continue
        turb.append([round(x, 1), round(z, 1)])

    os.makedirs(CIKTI, exist_ok=True)
    cikti = dict(bolge=bolge, ad=k['ad'], nereden=k['nereden'], nereye=k['nereye'], kasaba=k['kasaba'], yatirimci=k['yatirimci'], uretici=k['uretici'],
                 kaynak='OpenStreetMap (ODbL), OSRM, Copernicus DEM / SRTM (NASA/USGS)',
                 uzunluk=round(L, 1), adim=round(ds, 3), limanY=YARD_Y,
                 yol=[v for p in yol for v in p], kent=kent,
                 dem=dict(x0=gx0, z0=gz0, c=C, nx=GX, nz=GZ, h=hg),
                 bina=[v for b in binalar for v in b], cami=[v for c_ in camiler for v in c_],
                 turbin=[v for t in turb for v in t])
    yolu = os.path.join(CIKTI, f'{bolge}.json')
    with open(yolu, 'w', encoding='utf-8') as f:
        json.dump(cikti, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{yolu}: yol {len(yol)} nokta ({L/1000:.1f} km), dem {GX}x{GZ}, bina {len(binalar)}, cami {len(camiler)}, türbin {len(turb)}, kent noktası {sum(kent)}')


if __name__ == '__main__':
    main()
