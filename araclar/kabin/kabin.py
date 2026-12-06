# Kervan Yolu · tır kabin içi (markasız, kendi tasarımımız). Blender 5.x betiği: bpy ile modeller, ortam gölgesini (AO) köşe rengine pişirir, GLB verir.
# Koordinatlar oyunun (three.js) tır yerel çerçevesinde yazılır: x sağ, y yukarı, z geri (tırın önü -z). Blender'a T() ile çevrilir.
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/kabin.glb'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def T(x, y, z):  # three -> blender
    return (x, -z, y)

MATS = {}
def mat(ad, renk, purz=0.8, metal=0.0):
    if ad in MATS: return MATS[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal
    MATS[ad] = m; return m

def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)

M_DASH = mat('dash', hx('#2c2f33'), 0.85)
M_TOP = mat('dashTop', hx('#24272b'), 0.9)
M_TRIM = mat('trim', hx('#6d7278'), 0.35, 0.6)
M_PIANO = mat('piano', hx('#0d0e10'), 0.15)
M_FAB = mat('fabric', hx('#b4ada0'), 0.95)
M_DOOR = mat('door', hx('#45494e'), 0.8)
M_SEAT = mat('seat', hx('#3b4048'), 0.95)
M_SEAT2 = mat('seatSide', hx('#25282c'), 0.6)
M_RUB = mat('rubber', hx('#1b1c1d'), 0.95)
M_WHEEL = mat('wheel', hx('#18191b'), 0.55)
M_CHROME = mat('chrome', hx('#c9ced3'), 0.2, 1.0)
M_CURT = mat('curtain', hx('#4a3f36'), 0.95)
M_SCREEN = mat('screen', hx('#050607'), 0.1)

NESNELER = []
def nesne(ad, verts, faces, m, subsurf=0, solid=0.0, bevel=0.0, smooth=True, ust=None):
    me = bpy.data.meshes.new(ad)
    me.from_pydata([T(*v) for v in verts], [], faces)
    me.validate(); me.update()
    ob = bpy.data.objects.new(ad, me); sc.collection.objects.link(ob)
    ob.data.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if solid: md = ob.modifiers.new('k', 'SOLIDIFY'); md.thickness = solid; md.offset = 0
    if bevel: md = ob.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    if subsurf: md = ob.modifiers.new('s', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    if ust: ob.parent = ust
    NESNELER.append(ob)
    return ob

def loft(ad, kesitler, m, kapak=False, kapali=False, **kw):
    """kesitler: aynı sayıda noktalı listeler; ardışık kesitler arasına yüz örer"""
    n = len(kesitler[0]); V = [p for k in kesitler for p in k]; F = []
    for i in range(len(kesitler) - 1):
        for j in range(n - (0 if kapali else 1)):
            a = i * n + j; b = i * n + (j + 1) % n
            F.append((a, b, b + n, a + n))
    if kapak:
        F.append(tuple(range(n - 1, -1, -1)))
        F.append(tuple((len(kesitler) - 1) * n + j for j in range(n)))
    return nesne(ad, V, F, m, **kw)

def kutu(ad, mrk, boy, m, bevel=0.012, rx=0.0, ry=0.0, rz=0.0, **kw):
    """three çerçevesinde merkez + ölçü; dönüş three ekseni etrafında (Euler XYZ)"""
    hx_, hy, hz = boy[0] / 2, boy[1] / 2, boy[2] / 2
    k = [(-hx_, -hy, -hz), (hx_, -hy, -hz), (hx_, hy, -hz), (-hx_, hy, -hz), (-hx_, -hy, hz), (hx_, -hy, hz), (hx_, hy, hz), (-hx_, hy, hz)]
    R = Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X')
    V = [tuple(Vector(mrk) + R @ Vector(p)) for p in k]
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2), (0, 1, 5, 4)]
    return nesne(ad, V, F, m, bevel=bevel, smooth=False, **kw)

def silindir(ad, mrk, eksen, r0, r1, uz, m, n=16, kapak=True, **kw):
    e = Vector(eksen).normalized(); a = e.orthogonal().normalized(); b = e.cross(a)
    V = []
    for r, t in ((r0, 0), (r1, uz)):
        for i in range(n):
            q = 2 * math.pi * i / n; V.append(tuple(Vector(mrk) + e * t + (a * math.cos(q) + b * math.sin(q)) * r))
    F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if kapak: F += [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    return nesne(ad, V, F, m, **kw)

def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------------- torpido ----------------
# kesit (z, y): ön camın dibinden sürücüye doğru üst yüzey, dudak, alt yüz, diz boşluğu, taban
PROF = [(-5.27, 2.78), (-5.15, 2.82), (-4.98, 2.86), (-4.82, 2.88), (-4.70, 2.875), (-4.62, 2.84), (-4.58, 2.74), (-4.56, 2.62), (-4.53, 2.38), (-4.50, 2.16), (-4.56, 1.96)]
kes = []
NX = 33
for i in range(NX):
    x = -1.19 + 2.38 * i / (NX - 1)
    orta = math.exp(-((x - 0.18) / 0.32) ** 2)          # orta konsol sürücüye doğru öne çıkar
    diz = math.exp(-((x + 0.6) / 0.3) ** 2)              # sürücü dizi için girinti
    kenar = ss(0.95, 1.19, abs(x))                       # iki uçta kapıya doğru incelir
    k = []
    for j, (z, y) in enumerate(PROF):
        dz = 0.0; dy = 0.0
        if j >= 6: dz += 0.17 * orta * ss(5, 7, j) - 0.07 * diz * ss(6, 9, j)
        if j <= 5: dy -= 0.05 * kenar * (j / 5)
        k.append((x, y + dy, z + dz))
    kes.append(k)
loft('torpido', kes, M_DASH, kapak=True, subsurf=1)

# torpido üstü kaplama (dikişli koyu üst yüzey): üst yüzeyin biraz üstünde ince kabuk
ust = []
for i in range(NX):
    x = -1.17 + 2.34 * i / (NX - 1); kenar = ss(0.95, 1.19, abs(x))
    ust.append([(x, y + 0.004 - 0.05 * kenar * (j / 5), z) for j, (z, y) in enumerate(PROF[:6])])
loft('torpido ust', ust, M_TOP, subsurf=1)

# gösterge kaputu: sürücü önünde yarım kabuk, iki ucu yuvarlak
# kaput yüksek ve kısa tutulur: sürücünün gözünden göstergeler direksiyonun üst kenarı ile kaput ağzı arasından tam görünür
HOOD = [(-4.99, 2.87), (-4.98, 3.02), (-4.92, 3.11), (-4.83, 3.15), (-4.73, 3.15), (-4.66, 3.125)]
hk = []
for i in range(21):
    x = -1.02 + 0.84 * i / 20; u = (x + 0.60) / 0.42; f = math.sqrt(max(0.0, 1 - u ** 6))
    hk.append([(x, 2.87 + (y - 2.87) * f, z + (1 - f) * 0.05) for (z, y) in HOOD])
loft('gosterge kaputu', hk, M_TOP, solid=0.018, subsurf=1)
# kaput içi (gösterge çevresi koyu)
kutu('gosterge yuvasi', (-0.60, 2.87, -4.86), (0.80, 0.04, 0.08), M_PIANO, bevel=0.01, rx=-0.45)

# ortadaki ekran (torpido üstünde ayakta duran 10 inçlik ekran)
kutu('ekran govde', (0.16, 2.985, -4.79), (0.40, 0.25, 0.03), M_PIANO, bevel=0.008, rx=-0.32)
kutu('ekran ayak', (0.16, 2.88, -4.82), (0.12, 0.08, 0.05), M_DASH, bevel=0.01, rx=-0.32)

# havalandırma ızgaraları (torpido yüzünde, sürücü ve yolcu tarafında, orta konsolda)
for (x, y, z, w) in [(-1.02, 2.70, -4.585, 0.16), (-0.16, 2.70, -4.585, 0.16), (0.42, 2.70, -4.48, 0.16), (0.98, 2.70, -4.6, 0.16)]:
    kutu('menfez', (x, y, z), (w, 0.085, 0.03), M_PIANO, bevel=0.006)
    for k in range(4): kutu('menfez kanat', (x, y - 0.03 + k * 0.02, z + 0.018), (w - 0.02, 0.006, 0.012), M_TRIM, bevel=0)
# orta konsol düğmeleri ve klima düğmeleri
for k, x in enumerate([0.02, 0.10, 0.18, 0.26, 0.34]):
    kutu('dugme', (x, 2.70, -4.405), (0.06, 0.03, 0.015), M_PIANO, bevel=0.003)
for x in (0.04, 0.32):
    silindir('klima', (x, 2.56, -4.41), (0, 0.0, 1), 0.032, 0.03, 0.03, M_TRIM, n=20)
kutu('takograf yuvasi', (0.18, 2.42, -4.40), (0.36, 0.09, 0.02), M_PIANO, bevel=0.005)
# torpidonun yolcu tarafında belge gözü kapağı çizgisi
kutu('goz kapagi', (0.80, 2.62, -4.565), (0.5, 0.26, 0.01), M_DASH, bevel=0.006)

# ---------------- direksiyon (kendi çerçevesinde: simit XY düzleminde, yüzü +z, merkez 0) ----------------
def simit(ad, R, ra, rb, m, n=56, k=12):
    V = []; F = []
    for i in range(n):
        q = 2 * math.pi * i / n
        tut = 1 + 0.18 * (math.exp(-((math.cos(q) - 0.55) / 0.25) ** 2) + math.exp(-((math.cos(q) + 0.55) / 0.25) ** 2)) * (math.sin(q) > 0)  # 10 ve 2 yönünde tutamak kalınlığı
        c = Vector((math.cos(q) * R, math.sin(q) * R, 0)); rd = Vector((math.cos(q), math.sin(q), 0))
        for j in range(k):
            w = 2 * math.pi * j / k
            V.append(tuple(c + rd * math.cos(w) * ra * tut + Vector((0, 0, 1)) * math.sin(w) * rb * tut))
    for i in range(n):
        for j in range(k):
            a = i * k + j; b = i * k + (j + 1) % k; c2 = ((i + 1) % n) * k + (j + 1) % k; d = ((i + 1) % n) * k + j
            F.append((a, d, c2, b))
    return nesne(ad, V, F, m)
dr = simit('direksiyon', 0.235, 0.019, 0.026, M_WHEEL)
# kollar: sol, sağ ve alt; göbekten simide yassı
def kol(ad, aci, gen):
    c = math.cos(aci); s = math.sin(aci); px, py = -s, c
    V = []
    for t, w, z in ((0.07, gen, 0.035), (0.14, gen * 0.85, 0.02), (0.222, gen * 0.6, 0.005)):
        for (u, h) in ((-1, -0.012), (1, -0.012), (1, 0.012), (-1, 0.012)):
            V.append((c * t + px * u * w / 2, s * t + py * u * w / 2, z + h))
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (3, 2, 1, 0), (8, 9, 10, 11)]
    return nesne(ad, V, F, M_WHEEL, subsurf=1)
for a, w in ((0.0, 0.07), (math.pi, 0.07), (-math.pi / 2, 0.06)): kol('direksiyon kol', a, w).parent = dr
# göbek: hava yastığı yastığı (yuvarlak kenarlı yassı)
gb = []
for i in range(7):
    h = 0.012 + 0.05 * i / 6; s = 1 - 0.18 * (i / 6) ** 2
    gb.append([(math.cos(2 * math.pi * j / 28) * 0.085 * s * (1.25 if math.cos(2 * math.pi * j / 28) ** 2 > 0 else 1), math.sin(2 * math.pi * j / 28) * 0.07 * s, h) for j in range(28)])
nesne('direksiyon gobek', [p for k in gb for p in k], [((i * 28 + j), (i * 28 + (j + 1) % 28), ((i + 1) * 28 + (j + 1) % 28), ((i + 1) * 28 + j)) for i in range(6) for j in range(28)] + [tuple(6 * 28 + j for j in range(28))], M_WHEEL).parent = dr
for (x, y) in ((-0.135, 0.012), (-0.135, -0.018), (0.135, 0.012), (0.135, -0.018)):
    kutu('direksiyon dugme', (x, y, 0.045), (0.024, 0.018, 0.008), M_PIANO, bevel=0.002).parent = dr
# kolon kılıfı ve kollar (dönmez): direksiyon çerçevesinde -z yönünde
kl = kutu('kolon', (0, 0.0, -0.17), (0.11, 0.1, 0.28), M_DASH, bevel=0.02)
silindir('sinyal kolu', (-0.05, 0.01, -0.07), (-1, 0.15, 0.05), 0.008, 0.006, 0.16, M_PIANO, n=10).parent = kl
silindir('silecek kolu', (0.05, 0.01, -0.07), (1, 0.15, 0.05), 0.008, 0.006, 0.16, M_PIANO, n=10).parent = kl
silindir('retarder kolu', (0.05, -0.02, -0.09), (1, -0.25, 0.1), 0.007, 0.006, 0.13, M_TRIM, n=10).parent = kl

# ---------------- kabin gövdesi içten ----------------
for s in (-1, 1):
    # A sütunu: ön camla yan cam arası, kumaş kaplı
    a0 = [(s * 1.08, 2.78, -5.30), (s * 1.215, 2.78, -5.30), (s * 1.215, 2.78, -5.10), (s * 1.12, 2.78, -5.16)]
    a1 = [(s * 1.08, 3.86, -5.22), (s * 1.205, 3.86, -5.22), (s * 1.205, 3.86, -5.04), (s * 1.11, 3.86, -5.10)]
    loft('A sutunu', [a0 if s > 0 else a0[::-1], a1 if s > 0 else a1[::-1]], M_FAB, kapali=True, subsurf=1)
    # kapı paneli: pencere altı
    kutu('kapi', (s * 1.205, 2.38, -4.08), (0.06, 0.88, 2.2), M_DOOR, bevel=0.02)
    kutu('kapi esik', (s * 1.165, 2.83, -4.08), (0.11, 0.06, 2.2), M_DASH, bevel=0.02)
    kutu('kol dayama', (s * 1.12, 2.46, -3.85), (0.12, 0.07, 0.8), M_DASH, bevel=0.025)
    kutu('kapi cebi', (s * 1.15, 2.08, -4.25), (0.07, 0.16, 0.9), M_DASH, bevel=0.015)
    silindir('hoparlor', (s * 1.17, 2.25, -4.85), (-s, 0, 0), 0.085, 0.085, 0.012, M_PIANO, n=28)
    kutu('cam dugmeleri', (s * 1.10, 2.505, -3.78), (0.05, 0.012, 0.16), M_PIANO, bevel=0.003)
    silindir('kapi kolu', (s * 1.15, 2.66, -4.35), (0, 0, 1), 0.012, 0.012, 0.18, M_CHROME, n=10)
    # pencere çevresi kaplama ve pencere arkası panel
    kutu('pencere ust', (s * 1.2, 3.69, -4.56), (0.06, 0.08, 1.26), M_FAB, bevel=0.015)
    kutu('pencere arka', (s * 1.2, 3.25, -3.47), (0.06, 0.88, 0.98), M_FAB, bevel=0.015)
    kutu('yan duvar ust', (s * 1.2, 4.08, -4.1), (0.06, 0.7, 2.4), M_FAB, bevel=0.015)
    # B sütunu ve arka duvar köşesi
    kutu('B sutunu', (s * 1.16, 3.2, -2.97), (0.14, 2.5, 0.12), M_FAB, bevel=0.02)

# ön cam üstü başlık ve tavan
kutu('baslik', (0, 3.92, -5.21), (2.36, 0.14, 0.2), M_FAB, bevel=0.03)
kutu('on duvar', (0, 4.2, -5.25), (2.38, 0.5, 0.08), M_FAB, bevel=0.01)
tav = []
for i in range(9):
    z = -5.12 + 2.2 * i / 8
    tav.append([(-1.18 + 2.36 * j / 10, 4.44 + 0.04 * math.sin(math.pi * j / 10), z) for j in range(11)])
loft('tavan', tav, M_FAB, subsurf=1)
# tavan rafı: üç kapaklı dolap, ortada okuma lambaları
kutu('tavan rafi', (0, 4.24, -4.86), (2.3, 0.34, 0.5), M_FAB, bevel=0.04)
for x in (-0.72, 0.0, 0.72):
    kutu('dolap kapagi', (x, 4.2, -4.605), (0.64, 0.22, 0.02), M_DOOR, bevel=0.012)
    kutu('dolap tutamagi', (x, 4.27, -4.59), (0.16, 0.02, 0.02), M_TRIM, bevel=0.004)
for x in (-0.35, 0.35): kutu('okuma lambasi', (x, 4.07, -4.7), (0.1, 0.02, 0.06), M_CHROME, bevel=0.004)

# güneşlikler: sürücününki yarım inik
for x, aci in ((-0.6, -0.95), (0.58, -0.08)):
    p = Vector((x, 3.87, -5.12)); w, h, d = 0.62, 0.2, 0.035
    R = Matrix.Rotation(aci, 3, 'X')
    kutu('gunesli', tuple(p + R @ Vector((0, -h / 2, 0))), (w, h, d), M_FAB, bevel=0.015, rx=aci)
    silindir('gunesli mili', (x - 0.33, 3.87, -5.12), (1, 0, 0), 0.008, 0.008, 0.06, M_TRIM, n=8)

# taban ve sürücü/ yolcu koltuğu
kutu('taban', (0, 1.94, -4.05), (2.36, 0.04, 2.3), M_RUB, bevel=0)
def koltuk(x, ad):
    kutu(ad + ' ayak', (x, 2.2, -3.68), (0.42, 0.42, 0.42), M_SEAT2, bevel=0.03)
    kutu(ad + ' minder', (x, 2.5, -3.72), (0.52, 0.14, 0.52), M_SEAT, bevel=0.06, subsurf=1)
    for s in (-1, 1): kutu(ad + ' yan', (x + s * 0.24, 2.55, -3.72), (0.08, 0.12, 0.5), M_SEAT2, bevel=0.035, subsurf=1)
    kutu(ad + ' sirt', (x, 3.02, -3.42), (0.52, 0.86, 0.14), M_SEAT, bevel=0.06, rx=0.16, subsurf=1)
    for s in (-1, 1): kutu(ad + ' sirt yan', (x + s * 0.25, 3.0, -3.39), (0.08, 0.72, 0.15), M_SEAT2, bevel=0.035, rx=0.16, subsurf=1)
    kutu(ad + ' basluk', (x, 3.58, -3.31), (0.32, 0.2, 0.12), M_SEAT, bevel=0.05, rx=0.16, subsurf=1)
koltuk(0.62, 'yolcu koltugu'); koltuk(-0.6, 'surucu koltugu')
# yatak perdesi (arkada, kıvrımlı)
pd = []
for i in range(2):
    y = 2.2 + 2.2 * i
    pd.append([(-1.15 + 2.3 * j / 60, y, -2.9 + 0.035 * math.sin(j * 0.9)) for j in range(61)])
loft('perde', pd, M_CURT, subsurf=0)
# vites/ park freni kolu (torpido sağ altında)
silindir('park freni', (-0.18, 2.42, -4.43), (0.3, 0.4, 1), 0.012, 0.012, 0.08, M_PIANO, n=10)

# ---------------- değiştiricileri uygula, köşe rengine AO pişir ----------------
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
for ob in list(NESNELER):
    if not ob.modifiers: continue
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear(); old = ob.data; ob.data = me; bpy.data.meshes.remove(old)

# direksiyon grubunu oyundaki yerine koy (pişirme sırasında çevresiyle gölgelensin)
SW = Matrix.Translation(Vector(T(-0.6, 2.86, -4.52))) @ Matrix.Rotation(-1.05, 4, 'X')
yon = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # three->blender eksen çevrimi (T ile aynı)
# T() zaten noktaları çevirdi; direksiyon nesneleri kendi çerçevesinde three-XY düzleminde kuruldu. Oyundaki dönüş three x ekseni etrafında -1.05.
# Blender'da three x ekseni = blender x; three -1.05 x dönüşü blender x etrafında da -1.05 (y->-z, z->y çevriminde x aynı kalır).
for ob in (dr, kl):
    ob.matrix_world = Matrix.Translation(Vector(T(-0.6, 2.86, -4.52))) @ Matrix.Rotation(-1.05, 4, 'X')

for ob in NESNELER:
    if ob.type == 'MESH': ob.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT') if not ob.data.color_attributes else None

sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
sc.world = bpy.data.worlds.new('dunya'); sc.world.use_nodes = True
sc.render.bake.target = 'VERTEX_COLORS'
for ob in sc.objects: ob.select_set(False)
for ob in NESNELER: ob.select_set(True)
bpy.context.view_layer.objects.active = NESNELER[0]
sc.world.light_settings.distance = 0.6
bpy.ops.object.bake(type='AO')

# AO'yu yumuşat: tam kara yerine 0,38..1 aralığı (oyunda ışıkla çarpılır)
for ob in NESNELER:
    try: ca = ob.data.color_attributes.active_color
    except ReferenceError: continue
    if not ca: continue
    for d in ca.data:
        c = d.color; v = 0.38 + 0.62 * c[0]; d.color = (v, v, v, 1)
# direksiyon ve kolonu kendi çerçevesine geri al (oyunda dönen gruba konacak)
for ob in (dr, kl): ob.matrix_world = Matrix.Identity(4)

# önce direksiyon ve kolon kendi parçalarıyla birleşir, sonra kalan parçalar malzemeye göre (çağrı sayısı az olsun)
from collections import defaultdict
def kokOf(o):
    while o.parent: o = o.parent
    return o
drAd = {o.name for o in NESNELER if kokOf(o) == dr}; klAd = {o.name for o in NESNELER if kokOf(o) == kl}
digerAd = [o.name for o in NESNELER if o.name not in drAd and o.name not in klAd]
def birlestir(adlar, yeni):
    obs = [sc.objects[a] for a in adlar if a in sc.objects]
    for o in sc.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    obs[0].name = yeni
    return obs[0]
drN, klN = dr.name, kl.name
birlestir([drN] + sorted(drAd - {drN}), 'direksiyon')
birlestir([klN] + sorted(klAd - {klN}), 'kolon')
grup = defaultdict(list)
for a in digerAd: grup[sc.objects[a].data.materials[0].name].append(a)
for ad, adlar in grup.items(): birlestir(adlar, 'kabin_' + ad)

# UV: küp izdüşümü (ince doku tekrarı için)
for ob in sc.objects:
    if ob.type != 'MESH': continue
    for o in sc.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    try: bpy.ops.uv.cube_project(cube_size=0.4)
    except Exception as e: print('uv', e)
    bpy.ops.object.mode_set(mode='OBJECT')

ucgen = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in sc.objects if o.type == 'MESH')
print('UCGEN', ucgen, 'NESNE', len([o for o in sc.objects if o.type == 'MESH']))
for o in sc.objects: o.select_set(True)
kw = dict(filepath=CIKTI, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True)
for k, v in (('export_vertex_color', 'ACTIVE'), ('export_colors', True)):
    try: bpy.ops.export_scene.gltf(**kw, **{k: v}); print('GLB', k); break
    except TypeError as e: print('dene', e)
