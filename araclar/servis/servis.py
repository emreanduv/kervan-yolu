# Kervan Yolu · saha servis aracı (markasız, kendi tasarımımız: yüksek tavanlı hafif ticari kombi). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/servis/servis.py -- www/model/servis.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); aracın ortası z=0, dingiller z=±1,375, teker 0,31, yer y=0.
# Ölçüler js/araclar.js'teki eski servis aracıyla aynı (boy 4,4 m, en 1,83 m, tavan 1,86 m); yan yazı, tavan barı, merdiven, tepe lambası ve plakalar oyundan.
# Ambulans aynı gövdeyi kullanır (oyun boyası ve şeritleri kendisi çizer).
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
M_BOYA = mat('boya', '#f6f7f5', .3, .15)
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
 (-2.22, .80, .42, .80, .86, .88, .70, 'g'),
 (-2.19, .88, .38, .86, .92, .95, .78, 'g'),
 (-2.08, .915, .36, .92, .97, 1.01, .82, 'g'),
 (-1.80, .915, .36, .98, 1.03, 1.07, .83, 'g'),
 (-1.56, .915, .36, 1.02, 1.07, 1.11, .83, 'g'),   # ön cam altı
 (-1.20, .915, .36, 1.05, 1.28, 1.36, .81, 'o'),
 (-0.80, .915, .36, 1.06, 1.56, 1.65, .80, 'o'),
 (-0.50, .915, .36, 1.06, 1.72, 1.83, .80, 'k'),   # ön cam üstü
 (-0.30, .915, .36, 1.06, 1.74, 1.86, .80, 'k'),
 ( 1.95, .915, .36, 1.06, 1.74, 1.86, .80, 'k'),
 ( 2.12, .91, .37, 1.06, 1.72, 1.83, .78, 'k'),
 ( 2.17, .89, .39, 1.04, 1.70, 1.78, .75, 'r'),
 ( 2.19, .86, .42, 1.02, 1.66, 1.72, .72, 'r'),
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
            if bb in 'ok' and ba in 'gok' and za >= -1.6 and zb <= 1.0: mi = 1
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1   # ön cam sarar
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
for z in (-1.375, 1.375):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.37, depth=2.2, location=T(0, .31, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(G, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.365, depth=1.4, location=T(0, .31, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .36], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
    for s in (-1, 1):   # siyah çamurluk dodiği
        bpy.ops.mesh.primitive_torus_add(major_radius=.39, minor_radius=.028, major_segments=40, minor_segments=6, location=T(s * .91, .31, z), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object; t.data.materials.append(M_PLAS); sec(t); bpy.ops.object.mode_set(mode='EDIT'); bm2 = bmesh.from_edit_mesh(t.data)
        bmesh.ops.delete(bm2, geom=[v for v in bm2.verts if (t.matrix_world @ v.co).z < .36], context='VERTS'); bmesh.update_edit_mesh(t.data); bpy.ops.object.mode_set(mode='OBJECT')
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
kutu('tampon', 1.9, .34, .2, 0, .58, -2.26, M_PLAS, .07, 5)
kutu('tampon', 1.9, .3, .16, 0, .55, 2.24, M_PLAS, .06, 5)
kutu('izgara', .9, .16, .03, 0, .86, -2.205, M_SIYAH, .02)
kutu('izgaraCita', .95, .025, .02, 0, .955, -2.215, M_KROM, .006)
for s in (-1, 1):
    # büyük, çamurluğa doğru uzanan far
    f = kutu('far', .34, .13, .2, s * .58, .9, -2.12, M_FAR, .03, 3)
    kutu('farIc', .1, .08, .02, s * .52, .9, -2.215, M_FARIC, .01)
    kutu('sinyal', .08, .07, .14, s * .82, .9, -2.07, M_SINYAL, .02)
    kutu('sis', .12, .07, .02, s * .62, .5, -2.37, M_FAR, .012)
    kutu('stop', .14, .6, .04, s * .815, 1.2, 2.18, M_STOP, .02)
    kutu('sinyal', .14, .12, .04, s * .815, .85, 2.18, M_SINYAL, .015)
    kutu('bant', .03, .12, 3.3, s * .925, .76, .05, M_PLAS, .015)   # sürtünme bandı
    for z in (-.42, .5): kutu('kapiCizgi', .015, .95, .02, s * .919, 1.05, z, M_SIYAH, .004)
    kutu('ray', .02, .03, 1.3, s * .919, 1.66, 1.2, M_SIYAH, .004)
    for z in (-.3, .65): kutu('kapiKolu', .03, .05, .2, s * .93, 1.05, z, M_PLAS, .01)
    kutu('aynaAyak', .1, .05, .12, s * .92, 1.15, -1.28, M_SIYAH, .015)
    kutu('ayna', .12, .2, .2, s * 1.02, 1.22, -1.26, M_SIYAH, .035, 3)
    kutu('aynaCam', .006, .17, .16, s * 1.02, 1.22, -1.155, M_KROM, .004)
    kutu('arkaCam', .66, .45, .02, s * .36, 1.47, 2.18, M_CAM, .02)
    kutu('silecek', .55, .012, .02, s * .2 - .08, 1.12, -1.5, M_SIYAH, .004)
kutu('arkaCizgi', .02, 1.3, .015, 0, 1.12, 2.195, M_SIYAH, .004)
kutu('ucuncuStop', .3, .05, .03, 0, 1.79, 2.15, M_STOP, .01)
kutu('arkaKol', .18, .04, .03, .16, 1.05, 2.2, M_KROM, .008)
kutu('plakaYuva', .54, .13, .01, 0, .55, -2.365, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .62, 2.325, M_SIYAH, .004)

# ---------------- tekerler ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.31, depth=.2, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.05, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.19, depth=.205, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.012, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.14, depth=.03, location=(s * .103, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object
    uygula(g, 'BEVEL', width=.012, segments=3, limit_method='NONE'); g.data.materials.append(M_GOBEK); sec(g); bpy.ops.object.shade_smooth()
    parca = [l, j, g]
    for k in range(6):
        a = k / 6 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.024, depth=.02, location=(s * .118, math.cos(a) * .1, math.sin(a) * .1), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_ALT); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .31, z); return l
for ad, x, z in (('teker_on_sol', -.79, -1.375), ('teker_on_sag', .79, -1.375), ('teker_arka_sol', -.79, 1.375), ('teker_arka_sag', .79, 1.375)): teker(ad, x, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
