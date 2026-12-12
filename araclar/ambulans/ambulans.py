# Kervan Yolu · ambulans (markasız, kendi tasarımımız: dolmuş gövdesinin camsız, yüksek tavanlı panel van hâli). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/ambulans/ambulans.py -- www/model/ambulans.glb
# Dama şerit, 112 yazıları ve tepe lambaları oyundan (js/araclar.js acilArac).   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); aracın ortası z=0, ön dingil z=-1,95, arka dingil z=2,0, yer y=0.
# Ölçüler js/araclar.js'teki eski dolmuş gövdesiyle aynı (boy 6,0 m, en 2,0 m, tavan 2,6 m), oyundaki tabela ve plakalar yerini korur.
# Gövde kesitlerden örülür (loft), Subdivision Surface ile yumuşatılır; camlar, sütunlar ve alt gövde yüz malzemesiyle ayrılır; çamurluk boşlukları boolean.
import bpy, bmesh, math, sys
from mathutils import Vector

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/otomobil.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
MATS = {}
def mat(ad, renk, purz=.6, metal=0., alfa=1., isik=None):
    if ad in MATS: return MATS[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal
    if alfa < 1:
        b.inputs['Alpha'].default_value = alfa
        try: m.surface_render_method = 'BLENDED'
        except Exception: m.blend_method = 'BLEND'
    if isik:
        b.inputs['Emission Color'].default_value = (*hx(isik), 1); b.inputs['Emission Strength'].default_value = 0.0
    MATS[ad] = m; return m
M_BOYA = mat('boya', '#f7f7f4', .3, .15)
M_SERIT = mat('serit', '#d9a21b', .4, .1)
M_CAM = mat('cam', '#0c1216', .04, .45, .7)
M_SIYAH = mat('siyah', '#141516', .55)
M_ALT = mat('alt', '#0c0c0d', .9)
M_PLAS = mat('plastik', '#2a2c2e', .7)
M_KROM = mat('krom', '#d8dde1', .18, 1.)
M_FAR = mat('far', '#eef2f4', .08, .3, 1., '#fff1c8')
M_FARIC = mat('farIc', '#9aa3aa', .25, .9)
M_STOP = mat('stop', '#8a0f12', .3, 0., 1., '#ff2020')
M_SINYAL = mat('sinyal', '#c97812', .3, 0., 1., '#ffa31a')
M_GERI = mat('geri', '#e9ebe6', .25)
M_LASTIK = mat('lastik', '#151515', .85)
M_JANT = mat('jant', '#9aa1a6', .35, .8)
M_GOBEK = mat('gobek', '#c3c8cc', .22, 1.)

def nesne(ad, me):
    o = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(o); return o
def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def uygula(o, tip, **kw):
    sec(o); m = o.modifiers.new('m', tip)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)


# ---------------- gövde kesitleri ----------------
# (z, w yarı en, yb alt, ybel cam altı, yw cam üstü, yt tavan, wg tavan yarı en, bölge) g: burun, o: ön cam, k: kabin, r: arka
K = [
 (-3.00, .90, .40, .95, 1.00, 1.02, .78, 'g'),
 (-2.97, .97, .36, 1.00, 1.06, 1.10, .86, 'g'),
 (-2.86, 1.0, .34, 1.06, 1.14, 1.20, .90, 'g'),
 (-2.55, 1.0, .34, 1.12, 1.22, 1.33, .92, 'g'),
 (-2.22, 1.0, .34, 1.16, 1.28, 1.44, .93, 'g'),   # ön cam altı
 (-1.98, 1.0, .34, 1.18, 1.70, 1.86, .92, 'o'),
 (-1.72, 1.0, .34, 1.18, 2.12, 2.36, .91, 'o'),
 (-1.52, 1.0, .34, 1.18, 2.16, 2.55, .90, 'k'),   # ön cam üstü
 (-1.30, 1.0, .34, 1.18, 2.16, 2.60, .90, 'k'),
 (-0.60, 1.0, .34, 1.18, 2.16, 2.60, .90, 'k'),
 ( 0.60, 1.0, .34, 1.18, 2.16, 2.60, .90, 'k'),
 ( 2.70, 1.0, .34, 1.18, 2.16, 2.60, .90, 'k'),
 ( 2.90, .995, .35, 1.18, 2.16, 2.59, .89, 'k'),
 ( 2.98, .97, .38, 1.16, 2.14, 2.55, .86, 'r'),
 ( 3.00, .93, .42, 1.12, 2.10, 2.50, .82, 'r'),
]
def kesit(z, w, yb, ybel, yw, yt, wg, b):
    P = [(0, yb), (w * .92, yb), (w, yb + .1), (w, ybel), (w * .985, ybel + .04), (w * .975, yw), (wg + .03, yt - .07), (wg * .7, yt - .004), (0, yt)]
    sag = P[1:-1]; sol = [(-x, y) for (x, y) in reversed(sag)]
    return [(0, yb)] + sag + [(0, yt)] + sol  # 1 + 7 + 1 + 7 = 16 nokta
bm = bmesh.new(); L = []
for k in K:
    L.append([bm.verts.new(T(x, y, k[0])) for (x, y) in kesit(*k)])
bm.verts.ensure_lookup_table()
mlist = [M_BOYA, M_CAM, M_SIYAH, M_ALT]
N = len(L[0])
for i in range(len(L) - 1):
    a, b = L[i], L[i + 1]; ba, bb = K[i][7], K[i + 1][7]; za, zb = K[i][0], K[i + 1][0]
    for j in range(N):
        j2 = (j + 1) % N; f = bm.faces.new((a[j], a[j2], b[j2], b[j]))
        seg = j if j <= 7 else 15 - j
        mi = 0
        if seg == 0: mi = 3
        elif seg == 4:   # yan cam bandı: ön kapı camı, arada siyah sütunlar, sürgülü kapı ve yolcu camları
            if bb in 'ok' and ba in 'gok' and za >= -2.0 and zb <= -1.3: mi = 1
            if ba == 'k' and bb == 'r': mi = 2
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1   # ön cam sarar
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
for z in (-1.95, 2.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.43, depth=2.4, location=T(0, .37, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(G, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.425, depth=1.5, location=T(0, .37, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .34], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
# tamponlar
kutu('tampon', 2.02, .26, .18, 0, .5, -3.02, M_PLAS, .07, 5)
kutu('tampon', 2.02, .24, .16, 0, .5, 3.01, M_PLAS, .07, 5)
kutu('basamak', 1.7, .05, .3, 0, .3, 3.1, M_SIYAH, .015)
# ızgara, farlar, sinyaller
kutu('izgara', 1.0, .26, .03, 0, .8, -2.995, M_SIYAH, .02)
for k in range(4): kutu('izgaraCubuk', .96, .014, .012, 0, .71 + k * .06, -3.012, M_KROM, .004, 1)
for s in (-1, 1):
    kutu('farKasa', .4, .22, .05, s * .72, .87, -2.97, M_SIYAH, .03)
    kutu('far', .3, .16, .02, s * .7, .88, -2.995, M_FAR, .02)
    kutu('farIc', .08, .1, .022, s * .66, .88, -2.993, M_FARIC, .01)
    kutu('sinyal', .1, .14, .03, s * .9, .87, -2.96, M_SINYAL, .02)
    kutu('sis', .16, .06, .02, s * .7, .48, -3.11, M_FAR, .012)
    # arka: dik stop lambası (üstte sinyal, ortada stop, altta geri)
    kutu('sinyal', .14, .16, .03, s * .9, 1.62, 3.0, M_SINYAL, .015)
    kutu('stop', .14, .34, .03, s * .9, 1.36, 3.0, M_STOP, .015)
    kutu('geri', .14, .14, .03, s * .9, 1.1, 3.0, M_GERI, .015)
    # yan şerit, kapı kolu, ayna, çamur lastiği, yan sinyal
    kutu('yanCam', .02, .5, .75, s * 1.002, 2.05, .2, M_CAM, .01)   # hasta bölümü küçük buzlu cam
    kutu('aynaKol', .2, .03, .03, s * 1.06, 1.62, -1.9, M_SIYAH, .01)
    kutu('ayna', .08, .34, .2, s * 1.16, 1.58, -1.9, M_SIYAH, .03, 3)
    kutu('aynaCam', .006, .3, .17, s * 1.16, 1.58, -1.79, M_KROM, .004)
    kutu('kapiKolu', .025, .03, .16, s * 1.0, 1.08, -1.25, M_SIYAH, .008)
    kutu('camuk', .035, .22, .02, s * .85, .24, -1.45, M_ALT, .006)
    kutu('camuk', .035, .22, .02, s * .85, .24, 2.5, M_ALT, .006)
    kutu('yanSinyal', .02, .04, .1, s * 1.003, 1.1, -2.3, M_SINYAL, .006)
    # cam sütunları (siyah): ön kapı arkası, yolcu camları arası
    kutu('silecek', .7, .014, .025, s * .36 - .1, 1.52, -2.06, M_SIYAH, .004)
# sürgülü kapı rayı ve ek yeri (sağ yan, yolcu kapısı)
kutu('ray', .02, .03, 1.5, 1.004, 2.13, -.45, M_SIYAH, .006)
kutu('kapiCizgi', .015, .95, .015, 1.003, .8, -1.25, M_SIYAH, .004)
kutu('kapiCizgi', .015, 1.8, .015, 1.003, 1.25, .25, M_SIYAH, .004)
kutu('kapiCizgi', .015, 1.8, .015, 1.003, 1.25, -1.2, M_SIYAH, .004)
kutu('surguKolu', .025, .03, .2, 1.01, 1.1, .1, M_SIYAH, .008)
# arka kapı: cam, orta çizgi, kol
[kutu('arkaCam', .62, .5, .02, x, 1.9, 3.005, M_CAM, .03) for x in (-.36, .36)]
kutu('arkaCizgi', .015, 1.6, .015, 0, 1.28, 3.012, M_SIYAH, .004)
kutu('arkaKol', .2, .04, .03, .12, 1.12, 3.02, M_SIYAH, .01)
# tavan: ön üstte tabela yuvası oyunda; anten, havalandırma kapağı
kutu('tavanKapak', .55, .06, .6, 0, 2.62, .8, M_PLAS, .03); kutu('klima', .9, .18, .8, 0, 2.68, 2.0, M_BOYA, .05, 3)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.004, depth=.5, location=T(.6, 2.85, 2.5)); bpy.context.active_object.data.materials.append(M_SIYAH)
# plaka yuvaları (plakayı oyun çizer), egzoz
kutu('plakaYuva', .54, .13, .01, 0, .5, -3.115, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .6, 3.1, M_SIYAH, .004)
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.035, depth=.2, location=T(-.6, .28, 2.95), rotation=(math.pi / 2, 0, 0)); bpy.context.active_object.data.materials.append(M_KROM)

# ---------------- tekerler ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.37, depth=.23, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.05, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.23, depth=.235, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.012, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.17, depth=.03, location=(s * .118, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object
    uygula(g, 'BEVEL', width=.012, segments=3, limit_method='NONE'); g.data.materials.append(M_GOBEK); sec(g); bpy.ops.object.shade_smooth()
    parca = [l, j, g]
    for k in range(6):
        a = k / 6 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.024, depth=.02, location=(s * .135, math.cos(a) * .12, math.sin(a) * .12), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_ALT); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .37, z); return l
for ad, x, z in (('teker_on_sol', -.86, -1.95), ('teker_on_sag', .86, -1.95), ('teker_arka_sol', -.86, 2.0), ('teker_arka_sag', .86, 2.0)): teker(ad, x, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
