# Kervan Yolu · Türk taşra yapıları (markasız, kendi tasarımımız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/bina/bina.py -- www/model/bina.glb   (pip'teki bpy yeter).
# Oyun çerçevesi: x sağ, y yukarı, z ön (balkonlu cephe +z). Taban y=0, ortası x=z=0.
# Kat yüksekliği oyundakiyle birebir (js/dunya.js yapiKur): duvar boyu = 0,6 (subasman) + kat × 3.
# Varyantlar: k1 köy evi, k2 iki katlı ev, k3..k7 apartman (zemin kat dükkân). Her varyant malzemeye göre ayrı nesne: '<varyant>_<malzeme>'.
# Bina başına üçgen az tutulur (Hatay'da 2.500+ bina): pencereler duvar dokusundan (oyundaki cephe(), kat başına bir sıra, 4 m'de bir bölme),
# hacmi görüntüyü değiştiren parçalar gerçek geometri: çıkmalı balkon döşemesi + parapet + korkuluk, saçaklı kırma çatı, dükkân tentesi,
# çatıda güneş enerjili su ısıtıcısı, baca, anten, klima dış ünitesi.
# UV: duvarlarda u = yatay metre / 4 (bir bölme), v = kat (subasman üstünden 3 m'de bir); zemin kat dükkânında u = metre / 4, v 0..1.
import bpy, bmesh, math, sys
CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/bina.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)   # three (x sağ, y yukarı, z ön) → blender
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
MATS = {}
def mat(ad, renk, purz=.7, metal=0.):
    if ad in MATS: return MATS[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal
    MATS[ad] = m; return m
# malzeme adları oyunda anahtar: siva (cephe dokusu + bina rengi), dukkan (zemin kat dokusu), parapet (bina rengine yakın açık), beton, demir, kiremit, tente, panel, tank, baca, klima
for ad, r, p, mt in (('siva', '#ffffff', .9, 0), ('dukkan', '#ffffff', .6, 0), ('parapet', '#f2ede4', .9, 0), ('beton', '#c9c5bd', .95, 0),
                     ('demir', '#3d4247', .45, .6), ('kiremit', '#a4492f', .8, 0), ('tente', '#2f6b4f', .85, 0), ('panel', '#1d2f4a', .25, .4),
                     ('tank', '#e9ecee', .35, .3), ('baca', '#8a5a44', .9, 0), ('klima', '#eceeef', .5, .1)):
    mat(ad, r, p, mt)

# Çizim çağrısı az olsun (16 Ara 2026 ölçümü: kasabada +%10 çağrı): beton, demir, panel, depo, baca, klima ve tente tek 'yapi' malzemesinde
# birleşir, rengi köşe renginden (COLOR_0) gelir. Oyunda 5 malzeme kalır: siva, dukkan, parapet, kiremit, yapi.
DETAY = {'beton': '#c9c5bd', 'demir': '#3d4247', 'panel': '#1d2f4a', 'tank': '#e9ecee', 'baca': '#8a5a44', 'klima': '#eceeef', 'tente': '#2f6b4f'}
mat('yapi', '#ffffff', .8, 0)
class Yapi:
    """Bir varyantın malzeme başına bmesh'leri."""
    def __init__(s, ad): s.ad = ad; s.bm = {}
    def B(s, m):
        m = 'yapi' if m in DETAY else m
        if m not in s.bm:
            b = bmesh.new(); b.loops.layers.uv.new('UVMap')
            if m == 'yapi': b.loops.layers.float_color.new('Col')
            s.bm[m] = b
        return s.bm[m]
    def dortgen(s, m, P, UV):
        b = s.B(m); uv = b.loops.layers.uv.active
        vs = [b.verts.new(T(*p)) for p in P]; f = b.faces.new(vs)
        for l, t in zip(f.loops, UV): l[uv].uv = t
        if m in DETAY:
            cl = b.loops.layers.float_color.active; c = (*hx(DETAY[m]), 1)
            for l in f.loops: l[cl] = c
        return f
    def ucgen(s, m, P, UV): return s.dortgen(m, P, UV)
    def kutu(s, m, x0, x1, y0, y1, z0, z1, alt=True, olcek=1.):
        """eksenlere hizalı kutu, dış yüzler; UV metre/ölçek"""
        k = olcek
        s.dortgen(m, [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], [(x0/k, y0/k), (x1/k, y0/k), (x1/k, y1/k), (x0/k, y1/k)])  # ön +z
        s.dortgen(m, [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], [(x1/k, y0/k), (x0/k, y0/k), (x0/k, y1/k), (x1/k, y1/k)])  # arka
        s.dortgen(m, [(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], [(z1/k, y0/k), (z0/k, y0/k), (z0/k, y1/k), (z1/k, y1/k)])  # sağ
        s.dortgen(m, [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], [(z0/k, y0/k), (z1/k, y0/k), (z1/k, y1/k), (z0/k, y1/k)])  # sol
        s.dortgen(m, [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], [(x0/k, z1/k), (x1/k, z1/k), (x1/k, z0/k), (x0/k, z0/k)])  # üst
        if alt: s.dortgen(m, [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], [(x0/k, z0/k), (x1/k, z0/k), (x1/k, z1/k), (x0/k, z1/k)])
    def silindir(s, m, x, y, z, r, uz, eks='x', n=8):
        """yatay (x ekseni) ya da dikey (y) silindir"""
        b = s.B(m); uv = b.loops.layers.uv.active; cl = b.loops.layers.float_color.active if m in DETAY else None; cc = (*hx(DETAY[m]), 1) if m in DETAY else None
        halka = []
        for u in (-uz/2, uz/2):
            h = []
            for i in range(n):
                a = i / n * math.tau; c, sn = math.cos(a) * r, math.sin(a) * r
                p = (x + u, y + c, z + sn) if eks == 'x' else (x + c, y + u + uz/2, z + sn)
                h.append(b.verts.new(T(*p)))
            halka.append(h)
        for i in range(n):
            j = (i + 1) % n; f = b.faces.new([halka[0][i], halka[0][j], halka[1][j], halka[1][i]] if eks == 'y' else [halka[0][j], halka[0][i], halka[1][i], halka[1][j]])
            for l in f.loops:
                l[uv].uv = (i / n, 0)
                if cl: l[cl] = cc
        for h, ters in ((halka[0], eks == 'y'), (halka[1], eks != 'y')):
            f = b.faces.new(list(reversed(h)) if ters else h)
            if cl:
                for l in f.loops: l[cl] = cc
    def yaz(s):
        obs = []
        for m, b in s.bm.items():
            me = bpy.data.meshes.new(f'{s.ad}_{m}'); b.normal_update(); b.to_mesh(me); b.free()
            me.materials.append(MATS[m]); o = bpy.data.objects.new(f'{s.ad}_{m}', me); bpy.context.collection.objects.link(o); obs.append(o)
        for o in obs:   # normaller dışa
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
        return obs

SUB = .6; KH = 3.0; BOL = 4.0
def duvar(Y, m, W, D, y0, y1, v0, v1, bol=BOL):
    """dört cephe, UV: u = metre/bol (bölme), v kat"""
    x0, x1, z0, z1 = -W/2, W/2, -D/2, D/2
    for P, L in (([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], W), ([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], W),
                 ([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], D), ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], D)):
        u = round(L / bol) or 1   # tam bölme: pencere köşeye kesilmez
        Y.dortgen(m, P, [(0, v0), (u, v0), (u, v1), (0, v1)])

def cati(Y, W, D, y, egim, sacak=.55, kiremit='kiremit'):
    """kırma çatı: saçaklı, mahya uzun kenar boyunca; alt yüzü (saçak altı) beton"""
    a, b = W/2 + sacak, D/2 + sacak; kisa = min(a, b); h = kisa * math.tan(math.radians(egim))
    if a >= b: r0, r1 = (-(a - kisa), y + h, 0), ((a - kisa), y + h, 0)
    else: r0, r1 = (0, y + h, -(b - kisa)), (0, y + h, (b - kisa))
    A, Bk, C, Dk = (-a, y, b), (a, y, b), (a, y, -b), (-a, y, -b)
    sl = math.hypot(h, kisa) / 2   # UV: eğim boyunca kiremit sırası
    if a >= b:   # mahya x boyunca: ön/arka yamuk, yanlar üçgen
        Y.dortgen(kiremit, [A, Bk, r1, r0], [(-a/2, 0), (a/2, 0), (r1[0]/2, sl), (r0[0]/2, sl)])
        Y.dortgen(kiremit, [C, Dk, r0, r1], [(a/2, 0), (-a/2, 0), (r0[0]/2, sl), (r1[0]/2, sl)])
        Y.ucgen(kiremit, [Bk, C, r1], [(-b/2, 0), (b/2, 0), (0, sl)]); Y.ucgen(kiremit, [Dk, A, r0], [(-b/2, 0), (b/2, 0), (0, sl)])
    else:        # mahya z boyunca: yanlar yamuk, ön/arka üçgen (r0 arka, r1 ön)
        Y.dortgen(kiremit, [Bk, C, r0, r1], [(-b/2, 0), (b/2, 0), (r0[2]/2, sl), (r1[2]/2, sl)])
        Y.dortgen(kiremit, [Dk, A, r1, r0], [(-b/2, 0), (b/2, 0), (r1[2]/2, sl), (r0[2]/2, sl)])
        Y.ucgen(kiremit, [A, Bk, r1], [(-a/2, 0), (a/2, 0), (0, sl)]); Y.ucgen(kiremit, [C, Dk, r0], [(-a/2, 0), (a/2, 0), (0, sl)])
    Y.dortgen('beton', [A, Dk, C, Bk], [(0, 0), (1, 0), (1, 1), (0, 1)])   # saçak altı
    # saçak alnı (ince tahta/beton bant)
    for P in ([(-a, y - .18, b), (a, y - .18, b), (a, y, b), (-a, y, b)], [(a, y - .18, -b), (-a, y - .18, -b), (-a, y, -b), (a, y, -b)],
              [(a, y - .18, b), (a, y - .18, -b), (a, y, -b), (a, y, b)], [(-a, y - .18, -b), (-a, y - .18, b), (-a, y, b), (-a, y, -b)]):
        Y.dortgen('beton', P, [(0, 0), (1, 0), (1, 1), (0, 1)])
    return h

def balkon(Y, xc, y, z, gen, der=1.25, yuk=.95, korkuluk=True):
    """çıkmalı balkon: beton döşeme + tek parça U biçimli sıvalı parapet (Türkiye'de en yaygın) + üstte ince demir lama"""
    Y.kutu('beton', xc - gen/2, xc + gen/2, y - .16, y, z, z + der)
    t = .1; h = y + yuk * .62; x0, x1, z1 = xc - gen/2, xc + gen/2, z + der
    dis = [(x0, z), (x0, z1), (x1, z1), (x1, z)]; ic = [(x0 + t, z), (x0 + t, z1 - t), (x1 - t, z1 - t), (x1 - t, z)]
    for P in (dis, ):
        for (ax, az), (bx, bz) in zip(P, P[1:]):   # dış yüzler
            L = math.hypot(bx - ax, bz - az); Y.dortgen('parapet', [(ax, y, az), (bx, y, bz), (bx, h, bz), (ax, h, az)], [(0, 0), (L, 0), (L, 1), (0, 1)])
    for (ax, az), (bx, bz) in zip(ic, ic[1:]):     # iç yüzler (ters yön)
        L = math.hypot(bx - ax, bz - az); Y.dortgen('parapet', [(bx, y, bz), (ax, y, az), (ax, h, az), (bx, h, bz)], [(0, 0), (L, 0), (L, 1), (0, 1)])
    for (a1, a2), (b1, b2) in zip(zip(dis, ic), zip(dis[1:], ic[1:])):   # üst kapak
        Y.dortgen('parapet', [(a2[0], h, a2[1]), (b2[0], h, b2[1]), (b1[0], h, b1[1]), (a1[0], h, a1[1])], [(0, 0), (1, 0), (1, 1), (0, 1)])
    if korkuluk:   # tek demir lama, iki uç dikmesi
        Y.kutu('demir', x0, x1, y + yuk - .04, y + yuk, z1 - .07, z1 - .03, alt=False)
        for xx in (x0 + .02, x1 - .06): Y.kutu('demir', xx, xx + .04, h, y + yuk, z1 - .07, z1 - .03, alt=False)

def gunes(Y, x, y, z):
    """güneş enerjili su ısıtıcısı: eğik kollektör + yatay beyaz depo + ayaklar (Türkiye çatılarının imzası)"""
    a = math.radians(40)
    for dx in (-.55, .55):
        x0, x1 = x + dx - .5, x + dx + .5; zb, zt = z + .9, z + .9 - 1.9 * math.cos(a); yb, yt = y + .35, y + .35 + 1.9 * math.sin(a)
        Y.dortgen('panel', [(x0, yb, zb), (x1, yb, zb), (x1, yt, zt), (x0, yt, zt)], [(0, 0), (1, 0), (1, 1), (0, 1)])
        Y.dortgen('demir', [(x1, yb - .03, zb), (x0, yb - .03, zb), (x0, yt - .03, zt), (x1, yt - .03, zt)], [(0, 0), (1, 0), (1, 1), (0, 1)])
    Y.silindir('tank', x, y + .35 + 1.9 * math.sin(a) + .32, z + .9 - 1.9 * math.cos(a) - .25, .3, 2.1, 'x', 8)
    for dx in (-1, 1):
        Y.kutu('demir', x + dx * .95, x + dx * .95 + .05, y, y + 1.6, z - .55, z - .5, alt=False)
        Y.kutu('demir', x + dx * .95, x + dx * .95 + .05, y, y + .4, z + .85, z + .9, alt=False)

def baca(Y, x, y, z, h=1.3):
    Y.kutu('baca', x - .3, x + .3, y, y + h, z - .3, z + .3, alt=False, olcek=.5)
    Y.kutu('beton', x - .38, x + .38, y + h, y + h + .08, z - .38, z + .38)

def anten(Y, x, y, z):
    Y.kutu('demir', x - .025, x + .025, y, y + 2.2, z - .025, z + .025, alt=False)
    for k, yy in enumerate((y + 1.6, y + 1.85, y + 2.1)):
        w = .9 - k * .2; Y.kutu('demir', x - w/2, x + w/2, yy, yy + .03, z - .015, z + .015, alt=False)

def klima(Y, x, y, z, yon):
    """yan duvarda dış ünite: yon +1 sağ (x+), -1 sol"""
    x0 = x if yon > 0 else x - .32; Y.kutu('klima', x0, x0 + .32, y, y + .58, z - .4, z + .4)

def apartman(n, W=12., D=10., gunesli=True, seed=0):
    Y = Yapi(f'k{n}'); H = SUB + n * KH
    # zemin kat dükkân bandı (subasman dahil) + üst katlar sıva
    duvar(Y, 'dukkan', W, D, 0, SUB + KH, 0, 1, bol=4.)
    duvar(Y, 'siva', W, D, SUB + KH, H, 1, n)
    Y.dortgen('beton', [(-W/2, H, D/2), (W/2, H, D/2), (W/2, H, -D/2), (-W/2, H, -D/2)], [(0, 0), (1, 0), (1, 1), (0, 1)])
    # dükkân tentesi: ön cephe boyunca eğik
    yt, zt = SUB + KH - .25, D/2
    Y.dortgen('tente', [(-W/2 + .3, yt - .7, zt + 1.3), (W/2 - .3, yt - .7, zt + 1.3), (W/2 - .3, yt, zt + .02), (-W/2 + .3, yt, zt + .02)], [(0, 0), (1, 0), (1, 1), (0, 1)])
    Y.dortgen('tente', [(-W/2 + .3, yt - .95, zt + 1.3), (W/2 - .3, yt - .95, zt + 1.3), (W/2 - .3, yt - .7, zt + 1.3), (-W/2 + .3, yt - .7, zt + 1.3)], [(0, 0), (1, 0), (1, .2), (0, .2)])
    # balkonlar: üst katlarda ön cephede iki çıkma; arka cephede birer küçük
    for f in range(1, n):
        y = SUB + f * KH + .02
        for xc in (-W * .26, W * .26): balkon(Y, xc, y, D/2, W * .36)
        balkon(Y, 0, y, -D/2 - 1.0, W * .3, der=1.0, korkuluk=False)
    # kat silmesi (çatı altı kornişi)
    Y.kutu('beton', -W/2 - .06, W/2 + .06, H - .22, H, -D/2 - .06, D/2 + .06)
    h = cati(Y, W, D, H, 22)
    if gunesli: gunes(Y, -W * .22, H + h * .25, D * .05)
    baca(Y, W * .28, H + h * .35, -D * .18, 1.5); anten(Y, W * .1, H + h * .7, -D * .05)
    klima(Y, W/2, SUB + KH * 1.4, -D * .2, 1); klima(Y, -W/2, SUB + KH * (2.4 if n > 3 else 1.4), D * .15, -1)
    return Y.yaz()

def ev(n, W, D, egim, seed=0):
    Y = Yapi(f'k{n}'); H = SUB + n * KH
    duvar(Y, 'siva', W, D, 0, H, 0, n + SUB / KH, bol=BOL)   # subasman dahil (v 0'dan): pencereler kat bandına oturur
    Y.kutu('beton', -W/2 - .05, W/2 + .05, 0, SUB, -D/2 - .05, D/2 + .05, alt=False)   # subasman taşı
    if n >= 2: balkon(Y, 0, SUB + KH + .02, D/2, W * .45, der=1.1)
    else:   # kapı önü saçağı
        Y.kutu('beton', -1.1, 1.1, 2.55, 2.68, D/2, D/2 + 1.0)
    h = cati(Y, W, D, H, egim)
    baca(Y, W * .2, H + h * .3, -D * .15, 1.2)
    if n == 1: gunes(Y, -W * .15, H + h * .3, D * .1)
    return Y.yaz()

obs = []
obs += ev(1, 8.5, 7.5, 28)
obs += ev(2, 9.5, 8.5, 26)
obs += apartman(3, 12., 10., gunesli=True)
obs += apartman(4, 13., 11., gunesli=True)
obs += apartman(5, 14., 11., gunesli=False)
obs += apartman(6, 15., 12., gunesli=True)
obs += apartman(7, 16., 12., gunesli=False)
ucgen = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in obs)
from collections import Counter
c = Counter()
for o in obs: c[o.name.split('_')[0]] += sum(len(p.vertices) - 2 for p in o.data.polygons)
print('UCGEN', ucgen, dict(c))
for o in bpy.context.scene.objects: o.select_set(True)
RENK = {}
import inspect
try:
    props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    if 'export_vertex_color' in props: RENK = {'export_vertex_color': 'ACTIVE'}
    elif 'export_colors' in props: RENK = {'export_colors': True}
except Exception as e: print('renk', e)
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True, **RENK)
print('GLB', CIKTI)
