# Kervan Yolu · şehirlerarası otobüs (markasız, kendi tasarımımız: 12 m, tek katlı, üç dingilli yolcu otobüsü). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/otobus/otobus.py -- www/model/otobus.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); aracın ortası z=0, dingiller z=-4,1 / 3,1 / 4,5, teker yarıçapı 0,52, yer y=0.
# Ölçüler js/araclar.js'teki eski otobüs gövdesiyle aynı (boy 12,1 m, en 2,52 m, tavan 3,55 m); güzergâh tabelası ve plakalar oyundan.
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
M_BOYA = mat('boya', '#f4f5f3', .28, .2)
M_SERIT = mat('serit', '#b3202a', .35, .15)
M_SERIT2 = mat('serit2', '#20304a', .35, .15)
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
# (z, w yarı en, yb alt, ybel cam altı, yw cam üstü, yt tavan, wg tavan yarı en, bölge) g: ön alt, o: ön cam, k: yolcu bölümü, r: arka
K = [
 (-6.05, 1.18, .50, 1.40, 1.45, 1.50, 1.10, 'g'),
 (-6.03, 1.24, .46, 1.42, 1.50, 1.58, 1.16, 'g'),
 (-5.98, 1.26, .45, 1.45, 1.55, 1.66, 1.18, 'g'),   # ön cam altı
 (-5.94, 1.26, .45, 1.48, 2.60, 2.75, 1.18, 'o'),
 (-5.82, 1.26, .45, 1.50, 3.08, 3.28, 1.17, 'o'),
 (-5.55, 1.26, .45, 1.52, 3.12, 3.50, 1.15, 'k'),   # ön cam üstü
 (-5.20, 1.26, .45, 1.52, 3.12, 3.55, 1.15, 'k'),
 ( 0.00, 1.26, .45, 1.52, 3.12, 3.55, 1.15, 'k'),
 ( 5.70, 1.26, .45, 1.52, 3.12, 3.55, 1.15, 'k'),
 ( 5.95, 1.255, .46, 1.52, 3.10, 3.48, 1.13, 'k'),
 ( 6.04, 1.23, .50, 1.50, 3.05, 3.36, 1.08, 'r'),
 ( 6.07, 1.18, .55, 1.45, 3.00, 3.25, 1.02, 'r'),
]
def kesit(z, w, yb, ybel, yw, yt, wg, b):
    P = [(0, yb), (w * .94, yb), (w, yb + .12), (w, ybel), (w * .99, ybel + .04), (w * .985, yw), (wg + .05, yt - .1), (wg * .7, yt - .006), (0, yt)]
    sag = P[1:-1]; sol = [(-x, y) for (x, y) in reversed(sag)]
    return [(0, yb)] + sag + [(0, yt)] + sol
bm = bmesh.new(); L = []
for k in K:
    L.append([bm.verts.new(T(x, y, k[0])) for (x, y) in kesit(*k)])
bm.verts.ensure_lookup_table()
mlist = [M_BOYA, M_CAM, M_SIYAH, M_ALT]
N = len(L[0])
for i in range(len(L) - 1):
    a, b = L[i], L[i + 1]; ba, bb = K[i][7], K[i + 1][7]
    for j in range(N):
        j2 = (j + 1) % N; f = bm.faces.new((a[j], a[j2], b[j2], b[j]))
        seg = j if j <= 7 else 15 - j
        mi = 0
        if seg == 0: mi = 3
        elif seg == 4:
            if bb in 'ok' and ba in 'gok': mi = 1
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
for z in (-4.1, 3.1, 4.5):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.6, depth=3.0, location=T(0, .52, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(G, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.595, depth=2.0, location=T(0, .52, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .45], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
# tamponlar ve ön yüz
kutu('tampon', 2.5, .42, .18, 0, .72, -6.08, M_PLAS, .08, 5)
kutu('tampon', 2.5, .42, .16, 0, .72, 6.07, M_PLAS, .08, 5)
kutu('izgara', 1.3, .22, .03, 0, 1.12, -6.06, M_SIYAH, .03)
for k in range(3): kutu('izgaraCubuk', 1.26, .016, .012, 0, 1.05 + k * .07, -6.075, M_KROM, .004, 1)
for s in (-1, 1):
    kutu('farKasa', .58, .24, .05, s * .88, 1.08, -6.04, M_SIYAH, .04)
    kutu('far', .22, .16, .02, s * .76, 1.09, -6.065, M_FAR, .02); kutu('far', .22, .16, .02, s * 1.0, 1.09, -6.065, M_FAR, .02)
    kutu('sinyal', .1, .16, .03, s * 1.19, 1.08, -6.03, M_SINYAL, .02)
    kutu('sis', .2, .07, .02, s * .85, .62, -6.17, M_FAR, .012)
    # arka: dikey lamba grubu
    kutu('stop', .16, .5, .03, s * 1.12, 1.35, 6.07, M_STOP, .02)
    kutu('sinyal', .16, .18, .03, s * 1.12, 1.72, 6.07, M_SINYAL, .02)
    kutu('geri', .16, .16, .03, s * 1.12, 1.02, 6.07, M_GERI, .02)
    # yan şeritler (kırmızı + lacivert)
    kutu('serit', .02, .3, 11.4, s * 1.262, 1.25, 0, M_SERIT, .008)
    kutu('serit2', .02, .1, 11.4, s * 1.262, 1.03, 0, M_SERIT2, .008)
    # bagaj kapakları (dingiller arası), cam sütunları
    for z in (-2.6, -1.1, .4, 1.8): kutu('bagajCizgi', .015, .9, .015, s * 1.262, .78, z - .72, M_SIYAH, .004); kutu('bagajKol', .02, .03, .16, s * 1.265, .62, z, M_KROM, .006)
    for z in (-4.0, -2.3, -.6, 1.1, 2.8, 4.5): kutu('sutun', .02, 1.5, .1, s * 1.248, 2.33, z, M_SIYAH, .006)
    # aynalar: otobüs tipi kollu, öne sarkan
    kutu('aynaKol', .03, .03, .55, s * 1.3, 2.75, -6.15, M_SIYAH, .01)
    kutu('ayna', .1, .45, .22, s * 1.38, 2.5, -6.42, M_SIYAH, .04, 3)
    kutu('aynaCam', .006, .4, .18, s * 1.38, 2.5, -6.31, M_KROM, .004)
    kutu('yanSinyal', .02, .05, .14, s * 1.263, 1.25, -5.2, M_SINYAL, .006)
    kutu('silecek', .9, .016, .03, s * .4, 1.62, -6.0, M_SIYAH, .004)
# yolcu kapısı (sağ önde, ön dingilin önü): cam kanatlar
kutu('kapi', .02, 2.5, .95, 1.264, 1.62, -5.05, M_CAM, .01)
kutu('kapiCizgi', .02, 2.5, .02, 1.268, 1.62, -5.05, M_SIYAH, .004)
kutu('basamak', .02, .3, .95, 1.264, .55, -5.05, M_SIYAH, .01)
# arka: motor kapağı ızgarası, küçük arka cam, logo yerine boş
kutu('motorIzgara', 2.0, .55, .02, 0, 2.0, 6.07, M_SIYAH, .03)
for k in range(6): kutu('motorCubuk', 1.96, .025, .012, 0, 1.78 + k * .09, 6.085, M_PLAS, .004, 1)
kutu('arkaCam', 1.9, .45, .02, 0, 2.85, 6.03, M_CAM, .03)
# tavan: klima kutusu, kaçış kapakları
kutu('klima', 1.6, .2, 2.4, 0, 3.62, -1.5, M_BOYA, .08, 4)
kutu('klimaIzgara', 1.4, .02, 2.2, 0, 3.725, -1.5, M_PLAS, .01)
for z in (1.5, 3.6): kutu('tavanKapak', .7, .05, .7, 0, 3.57, z, M_PLAS, .03)
# güzergâh tabelası yuvası (yazıyı oyun çizer), plaka yuvaları
kutu('tabelaYuva', 2.0, .36, .02, 0, 3.32, -5.6, M_SIYAH, .01)
kutu('plakaYuva', .54, .13, .01, 0, .75, -6.18, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .95, 6.16, M_SIYAH, .004)

# ---------------- tekerler (kamyon tipi, sekiz bijonlu) ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.52, depth=.3, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.06, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.32, depth=.305, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.014, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.14, depth=.06, location=(s * .16, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object
    uygula(g, 'BEVEL', width=.015, segments=3, limit_method='NONE'); g.data.materials.append(M_GOBEK); sec(g); bpy.ops.object.shade_smooth()
    parca = [l, j, g]
    for k in range(8):
        a = k / 8 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.022, depth=.04, location=(s * .17, math.cos(a) * .2, math.sin(a) * .2), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_KROM); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .52, z); return l
for z, ad in ((-4.1, 'on'), (3.1, 'arka'), (4.5, 'arka2')):
    teker('teker_%s_sol' % ad, -1.08, z); teker('teker_%s_sag' % ad, 1.08, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
