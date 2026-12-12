# Kervan Yolu · kompakt SUV (markasız, kendi tasarımımız). bpy ile modeller, GLB verir. Trafikte SUV ve saha ekibi aracı bunu kullanır.
# Çalıştırma: python3 araclar/suv/suv.py -- www/model/suv.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); aracın ortası z=0, dingiller z=±1,335, teker 0,36, yer y=0.
# Ölçüler js/araclar.js'teki eski saha ekibi SUV'uyla aynı (boy 4,34 m, en 1,80 m, boy 1,69 m); ekip yazısı, tepe lambası ve plakalar oyundan.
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
M_BOYA = mat('boya', '#eceae4', .28, .25)
M_GUMUS = mat('gumus', '#b9bec3', .3, .8)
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
 (-2.19, .80, .55, .90, .95, .98, .70, 'g'),
 (-2.16, .87, .50, .96, 1.01, 1.04, .78, 'g'),
 (-2.04, .90, .48, 1.00, 1.05, 1.09, .80, 'g'),
 (-1.60, .90, .47, 1.05, 1.09, 1.12, .80, 'g'),
 (-1.25, .90, .47, 1.07, 1.11, 1.14, .79, 'g'),   # ön cam altı
 (-0.85, .90, .47, 1.09, 1.36, 1.42, .75, 'o'),
 (-0.50, .90, .47, 1.10, 1.56, 1.62, .72, 'k'),   # ön cam üstü
 (-0.30, .90, .47, 1.10, 1.58, 1.68, .72, 'k'),
 ( 1.45, .90, .47, 1.13, 1.57, 1.66, .72, 'k'),
 ( 1.85, .90, .47, 1.14, 1.50, 1.58, .70, 'a'),
 ( 2.05, .89, .48, 1.13, 1.40, 1.45, .68, 'r'),
 ( 2.15, .86, .52, 1.10, 1.30, 1.33, .64, 'r'),
 ( 2.18, .82, .56, 1.05, 1.20, 1.22, .60, 'r'),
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
            if bb in 'oka' and ba in 'gok' and za >= -1.3 and zb <= 1.9: mi = 1
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1   # ön cam sarar
        elif seg >= 5 and (ba == 'a' and bb == 'r' or ba == 'k' and bb == 'a'): mi = 1   # arka cam
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
for z in (-1.335, 1.335):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.43, depth=2.2, location=T(0, .36, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(G, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.425, depth=1.4, location=T(0, .36, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .44], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
    for s in (-1, 1):   # siyah çamurluk dodiği
        bpy.ops.mesh.primitive_torus_add(major_radius=.46, minor_radius=.06, major_segments=40, minor_segments=6, location=T(s * .9, .36, z), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object; t.data.materials.append(M_PLAS); sec(t); bpy.ops.object.mode_set(mode='EDIT'); bm2 = bmesh.from_edit_mesh(t.data)
        bmesh.ops.delete(bm2, geom=[v for v in bm2.verts if (t.matrix_world @ v.co).z < .44], context='VERTS'); bmesh.update_edit_mesh(t.data); bpy.ops.object.mode_set(mode='OBJECT')
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
kutu('tampon', 1.86, .34, .2, 0, .66, -2.24, M_PLAS, .07, 5)
kutu('koruma', 1.1, .2, .06, 0, .48, -2.32, M_GUMUS, .03)
kutu('tampon', 1.86, .3, .16, 0, .64, 2.22, M_PLAS, .06, 5)
kutu('koruma', 1.0, .16, .05, 0, .5, 2.29, M_GUMUS, .02)
kutu('izgara', 1.2, .2, .03, 0, .98, -2.185, M_SIYAH, .02)
for y in (.92, 1.04): kutu('izgaraCita', 1.25, .03, .02, 0, y, -2.2, M_KROM, .006)
for s in (-1, 1):
    kutu('far', .36, .15, .08, s * .66, 1.0, -2.15, M_FAR, .03, 3)
    kutu('farIc', .1, .09, .02, s * .6, 1.0, -2.195, M_FARIC, .01)
    kutu('sinyal', .08, .06, .06, s * .82, .99, -2.12, M_SINYAL, .015)
    kutu('sis', .18, .04, .02, s * .66, .9, -2.205, M_FAR, .01)
    kutu('stop', .3, .22, .04, s * .64, 1.15, 2.165, M_STOP, .02)
    kutu('stopYan', .04, .2, .16, s * .865, 1.15, 2.06, M_STOP, .015)
    kutu('sinyal', .12, .07, .04, s * .7, 1.0, 2.17, M_SINYAL, .012)
    kutu('dodik', .05, .24, 2.9, s * .915, .62, 0, M_PLAS, .02)   # kalın siyah alt dodik
    for z in (-.38, .58): kutu('kapiCizgi', .015, .62, .02, s * .905, .92, z, M_SIYAH, .004)
    for z in (-.2, .75): kutu('kapiKolu', .03, .04, .18, s * .91, 1.07, z, M_KROM, .008)
    kutu('sutunC', .02, .4, .14, s * .895, 1.36, 1.55, M_BOYA, .01)
    kutu('aynaAyak', .1, .05, .12, s * .9, 1.16, -1.0, M_SIYAH, .015)
    kutu('ayna', .12, .16, .2, s * 1.0, 1.22, -.98, M_SIYAH, .035, 3)
    kutu('aynaCam', .006, .13, .16, s * 1.0, 1.22, -.875, M_KROM, .004)
    kutu('tavanBar', .05, .05, 2.0, s * .64, 1.73, .5, M_KROM, .015)
    for z in (-.45, 1.45): kutu('barAyak', .07, .1, .1, s * .64, 1.69, z, M_SIYAH, .015)
    kutu('silecek', .5, .012, .02, s * .2 - .08, 1.16, -1.18, M_SIYAH, .004)
kutu('arkaKol', .2, .04, .03, 0, 1.06, 2.19, M_KROM, .008)
kutu('plakaYuva', .54, .13, .01, 0, .7, -2.345, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .8, 2.205, M_SIYAH, .004)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.004, depth=.4, location=T(0, 1.85, 1.3)); bpy.context.active_object.data.materials.append(M_SIYAH)

# ---------------- tekerler ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.36, depth=.24, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.05, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.23, depth=.245, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.012, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.17, depth=.03, location=(s * .123, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object
    uygula(g, 'BEVEL', width=.012, segments=3, limit_method='NONE'); g.data.materials.append(M_GOBEK); sec(g); bpy.ops.object.shade_smooth()
    parca = [l, j, g]
    for k in range(6):
        a = k / 6 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.024, depth=.02, location=(s * .138, math.cos(a) * .12, math.sin(a) * .12), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_ALT); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .36, z); return l
for ad, x, z in (('teker_on_sol', -.78, -1.335), ('teker_on_sag', .78, -1.335), ('teker_arka_sol', -.78, 1.335), ('teker_arka_sag', .78, 1.335)): teker(ad, x, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
