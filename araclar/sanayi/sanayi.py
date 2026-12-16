# Kervan Yolu · yol kenarı sanayi yapıları (markasız, kendi tasarımımız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/sanayi/sanayi.py -- www/model/sanayi.glb   (pip'teki bpy yeter).
# Oyun çerçevesi: x sağ, y yukarı, z ön (yola bakan cephe +z). Ölçüler js/kenar.js'teki kutularla birebir:
#   depo   : gövde 32 × 9 × 20, ortası (0, 4,5, -2) → x −16..16, z −12..8. Ön cephede x = −9, 0, 9'da 6 × 5,4 kepenk (oyunda kalır), tabela (0, 7,3, 8,1).
#   fabrika: hol 30 × 8 × 18, ortası (−4, 4, −4) → x −19..11, z −13..5; ofis 10 × 7,5 × 8, ortası (14, ., 0) → x 9..19, z −4..4. Baca ve kepenk oyunda kalır.
# İki düğüm: 'depo', 'fabrika'; altında malzemeye göre nesneler. Malzemeler (oyun anahtarı): sac (duvar, oyun rengi + oluklu sac dokusu),
# cati (çatı sacı), beton, koyu (oluk, tampon, doğrama), isik (ışıklık, yarı saydam), cam, siva (ofis), serit (kapı/köşe ikaz).
import bpy, bmesh, math, sys
CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/sanayi.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
MATS = {}
def mat(ad, renk, purz=.7, metal=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal
    MATS[ad] = m; return m
for ad, r, p_, mt in (('sac', '#a7adb2', .5, .3), ('cati', '#b9bec2', .45, .4), ('beton', '#b4b0a8', .95, 0), ('koyu', '#2c3034', .5, .4),
                      ('isik', '#dfe8ea', .2, 0), ('cam', '#34495a', .1, .3), ('siva', '#ece6da', .9, 0), ('serit', '#e2b21a', .6, 0)):
    mat(ad, r, p_, mt)

class Yapi:
    def __init__(s, ad): s.ad = ad; s.bm = {}
    def B(s, m):
        if m not in s.bm:
            b = bmesh.new(); b.loops.layers.uv.new('UVMap'); s.bm[m] = b
        return s.bm[m]
    def yuz(s, m, P, UV=None):
        b = s.B(m); uv = b.loops.layers.uv.active
        f = b.faces.new([b.verts.new(T(*p)) for p in P])
        for l, t in zip(f.loops, UV or [(0, 0), (1, 0), (1, 1), (0, 1)][:len(P)]): l[uv].uv = t
    def kutu(s, m, x0, x1, y0, y1, z0, z1, alt=False, k=1.):
        s.yuz(m, [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], [(x0/k, y0/k), (x1/k, y0/k), (x1/k, y1/k), (x0/k, y1/k)])
        s.yuz(m, [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], [(-x1/k, y0/k), (-x0/k, y0/k), (-x0/k, y1/k), (-x1/k, y1/k)])
        s.yuz(m, [(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], [(-z1/k, y0/k), (-z0/k, y0/k), (-z0/k, y1/k), (-z1/k, y1/k)])
        s.yuz(m, [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], [(z0/k, y0/k), (z1/k, y0/k), (z1/k, y1/k), (z0/k, y1/k)])
        s.yuz(m, [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], [(x0/k, z1/k), (x1/k, z1/k), (x1/k, z0/k), (x0/k, z0/k)])
        if alt: s.yuz(m, [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)])
    def yaz(s, kok):
        bos = bpy.data.objects.new(kok, None); bpy.context.collection.objects.link(bos)
        for m, b in s.bm.items():
            me = bpy.data.meshes.new(f'{kok}_{m}'); b.normal_update(); b.to_mesh(me); b.free()
            me.materials.append(MATS[m]); o = bpy.data.objects.new(f'{kok}_{m}', me); bpy.context.collection.objects.link(o); o.parent = bos
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')

def duvarlar(Y, x0, x1, z0, z1, y0, y1, m='sac', bol=4.):
    """dört cephe, UV u = metre/bol, v = metre/(y1-y0) (oluklu sac dokusu dikey)"""
    for P, L in (([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], x1 - x0), ([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], x1 - x0),
                 ([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], z1 - z0), ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], z1 - z0)):
        Y.yuz(m, P, [(0, 0), (L / bol, 0), (L / bol, 1), (0, 1)])

def besik(Y, x0, x1, z0, z1, y, egim, tasma=.35):
    """beşik çatı: mahya x boyunca (uzun kenar), uçlarda alın üçgeni sac; ışıklık şeritleri"""
    zc = (z0 + z1) / 2; h = (z1 - z0) / 2 * math.tan(math.radians(egim)); X0, X1 = x0 - tasma, x1 + tasma; Z0, Z1 = z0 - tasma, z1 + tasma
    yt = y - tasma * math.tan(math.radians(egim))
    Y.yuz('cati', [(X0, yt, Z1), (X1, yt, Z1), (X1, y + h, zc), (X0, y + h, zc)], [(0, 0), ((X1 - X0) / 4, 0), ((X1 - X0) / 4, 1), (0, 1)])
    Y.yuz('cati', [(X1, yt, Z0), (X0, yt, Z0), (X0, y + h, zc), (X1, y + h, zc)], [(0, 0), ((X1 - X0) / 4, 0), ((X1 - X0) / 4, 1), (0, 1)])
    Y.yuz('sac', [(x1, y, z1), (x1, y, z0), (x1, y + h, zc)], [(0, 0), ((z1 - z0) / 4, 0), ((z1 - z0) / 8, .3)])
    Y.yuz('sac', [(x0, y, z0), (x0, y, z1), (x0, y + h, zc)], [(0, 0), ((z1 - z0) / 4, 0), ((z1 - z0) / 8, .3)])
    # ışıklık şeritleri (çatıya paralel, biraz üstünde): her yamaçta 3 adet
    for sgn, za, zb in ((1, Z1, zc), (-1, Z0, zc)):
        for xi in range(3):
            xc = X0 + (X1 - X0) * (xi + .5) / 3; w = 2.2
            ta, tb = .35, .75   # yamaç boyunca konum
            p = lambda t: (za + (zb - za) * t, yt + (y + h - yt) * t + .03)
            (z_a, y_a), (z_b, y_b) = p(ta), p(tb)
            P = [(xc - w, y_a, z_a), (xc + w, y_a, z_a), (xc + w, y_b, z_b), (xc - w, y_b, z_b)]
            Y.yuz('isik', P if sgn > 0 else [P[1], P[0], P[3], P[2]])
    # oluk (dere) iki uzun kenarda
    for zz in (Z1, Z0 - .18):
        Y.kutu('koyu', X0, X1, yt - .22, yt, zz, zz + .18)
    return h

def depo():
    Y = Yapi('depo'); x0, x1, z0, z1, H = -16, 16, -12, 8, 9
    Y.kutu('beton', x0 - .05, x1 + .05, 0, .9, z0 - .05, z1 + .05)            # beton subasman
    duvarlar(Y, x0, x1, z0, z1, .9, H)
    # saçak altı ışıklık bandı (polikarbonat) uzun cephelerde
    for zz, yon in ((z1 + .02, 1), (z0 - .02, -1)):
        P = [(x0 + .5, H - 1.6, zz), (x1 - .5, H - 1.6, zz), (x1 - .5, H - .7, zz), (x0 + .5, H - .7, zz)]
        Y.yuz('isik', P if yon > 0 else [P[1], P[0], P[3], P[2]])
    besik(Y, x0, x1, z0, z1, H, 6)
    # kapı üstü saçak (kanopi) ve yükleme rampası, tampon lastikleri; kapı kasaları ve ikaz şeridi
    Y.kutu('koyu', -13, 13, 6.1, 6.35, z1, z1 + 3.0)
    for x in (-12.6, 12.6): Y.kutu('koyu', x - .1, x + .1, 0, 6.1, z1 + 2.8, z1 + 3.0)
    for xc in (-9, 0, 9):
        Y.kutu('beton', xc - 3.6, xc + 3.6, 0, 1.15, z1, z1 + 1.6)        # rampa (dock)
        for s in (-1, 1): Y.kutu('koyu', xc + s * 3.15 - .18, xc + s * 3.15 + .18, .55, 1.05, z1 + 1.6, z1 + 1.78)   # tampon
        for s in (-1, 1): Y.kutu('serit', xc + s * 3.1 - .12, xc + s * 3.1 + .12, 1.15, 5.6, z1, z1 + .08)            # kapı kasası (sarı)
        Y.kutu('koyu', xc - 3.2, xc + 3.2, 5.45, 5.75, z1, z1 + .12)
    # personel kapısı ve köşe direkleri
    Y.kutu('koyu', 13.2, 14.4, .9, 3.1, z1, z1 + .06); Y.kutu('cam', 13.4, 14.2, 2.2, 2.9, z1 + .061, z1 + .07)
    for x in (x0, x1):
        for z in (z0, z1): Y.kutu('koyu', x - .14, x + .14, .9, H, z - .14, z + .14)
    # çatıda havalandırma bacaları
    for x in (-8, 0, 8): Y.kutu('koyu', x - .45, x + .45, H + 1.0, H + 2.0, -2.45, -1.55)
    Y.yaz('depo')

def fabrika():
    Y = Yapi('fabrika')
    x0, x1, z0, z1, H = -19, 11, -13, 5, 8
    Y.kutu('beton', x0 - .05, x1 + .05, 0, .8, z0 - .05, z1 + .05)
    duvarlar(Y, x0, x1, z0, z1, .8, H)
    # testere dişli çatı: z boyunca 4 diş, cam yüzler kuzeye (-z) bakar
    n = 4; d = (z1 - z0) / n; hd = 2.6
    for i in range(n):
        za, zb = z1 - i * d, z1 - (i + 1) * d   # za ön (yüksek nokta arkada, zb)
        # eğik sac yüz (önden arkaya yükselir)
        Y.yuz('cati', [(x0 - .3, H, za + (.3 if i == 0 else 0)), (x1 + .3, H, za + (.3 if i == 0 else 0)), (x1 + .3, H + hd, zb), (x0 - .3, H + hd, zb)], [(0, 0), (8, 0), (8, 1), (0, 1)])
        # dik cam yüz (kuzey)
        Y.yuz('isik', [(x1 + .3, H, zb), (x0 - .3, H, zb), (x0 - .3, H + hd, zb), (x1 + .3, H + hd, zb)])
        Y.yuz('koyu', [(x0 - .3, H, zb - .002), (x1 + .3, H, zb - .002), (x1 + .3, H + hd, zb - .002), (x0 - .3, H + hd, zb - .002)])   # içten koyu (arkadan bakınca boşluk görünmesin)
        # yan alın üçgenleri
        Y.yuz('sac', [(x1, H, za), (x1, H, zb), (x1, H + hd, zb)], [(0, 0), (d / 4, 0), (d / 4, .3)])
        Y.yuz('sac', [(x0, H, zb), (x0, H, za), (x0, H + hd, zb)], [(0, 0), (d / 4, 0), (0, .3)])
    # cepheye yüksek pencere bandı (hol), saçak altında
    for zz, yon in ((z1 + .02, 1), (z0 - .02, -1)):
        P = [(x0 + 1, H - 2.4, zz), (x1 - 1, H - 2.4, zz), (x1 - 1, H - 1.2, zz), (x0 + 1, H - 1.2, zz)]
        Y.yuz('cam', P if yon > 0 else [P[1], P[0], P[3], P[2]])
    for x in (x0, x1):
        for z in (z0, z1): Y.kutu('koyu', x - .16, x + .16, .8, H, z - .16, z + .16)
    # ofis bloğu: iki kat, bant pencere, giriş saçağı, korniş
    ox0, ox1, oz0, oz1, OH = 9, 19, -4, 4, 7.5
    Y.kutu('beton', ox0 - .05, ox1 + .05, 0, .6, oz0 - .05, oz1 + .05)
    duvarlar(Y, ox0, ox1, oz0, oz1, .6, OH, m='siva', bol=4.)
    Y.kutu('siva', ox0, ox1, OH, OH + .1, oz0, oz1)
    Y.kutu('koyu', ox0 - .25, ox1 + .25, OH, OH + .35, oz0 - .25, oz1 + .25)            # korniş
    for yb in (1.5, 4.9):   # bant pencereler (ön, arka, yan)
        Y.kutu('cam', ox0 + .6, ox1 - .6, yb, yb + 1.5, oz1, oz1 + .04)
        Y.kutu('cam', ox0 + .6, ox1 - .6, yb, yb + 1.5, oz0 - .04, oz0)
        Y.kutu('cam', ox1, ox1 + .04, yb, yb + 1.5, oz0 + .6, oz1 - .6)
        Y.kutu('koyu', ox0 + .55, ox1 - .55, yb - .08, yb, oz1, oz1 + .12)              # denizlik/kasa
    Y.kutu('koyu', 11.2, 16.8, 3.55, 3.75, oz1, oz1 + 1.8)                               # giriş saçağı (tabela üstünde değil: tabela y 6,3)
    Y.kutu('cam', 12.6, 15.4, .6, 3.0, oz1 + .02, oz1 + .06)
    Y.yaz('fabrika')

depo(); fabrika()
ob = [o for o in bpy.context.scene.objects if o.type == 'MESH']
print('UCGEN', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in ob))
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True)
print('GLB', CIKTI)
