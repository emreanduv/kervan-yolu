# Kervan Yolu · arazöz kabini ve şasisi (markasız, kendi tasarımımız: önden motorlu değil, kabini motorun üstünde itfaiye kamyonu). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/arazoz/arazoz.py -- www/model/arazoz.glb
# Arkadaki ekipman gövdesi (kepenkli dolaplar, su tankı, merdiven, su topu) oyundan (js/araclar.js acilArac).   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); dingiller z=±1,95, teker 0,52, yer y=0. Kabin z −3,22..−1,72, tavan 2,92.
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
M_BOYA = mat('boya', '#c8161d', .3, .2)
M_BEYAZ = mat('beyaz', '#f4f4f0', .35, .1)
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



# ---------------- kabin kesitleri ----------------
K = [
 (-3.22, 1.10, .80, 1.62, 1.70, 1.74, 1.02, 'g'),
 (-3.19, 1.16, .78, 1.66, 1.74, 1.80, 1.08, 'g'),   # ön cam altı
 (-3.16, 1.17, .78, 1.70, 2.45, 2.55, 1.09, 'o'),
 (-3.05, 1.17, .78, 1.72, 2.62, 2.80, 1.08, 'o'),
 (-2.85, 1.17, .78, 1.72, 2.64, 2.90, 1.06, 'k'),   # tavan başı
 (-1.95, 1.17, .78, 1.72, 2.64, 2.92, 1.06, 'k'),
 (-1.78, 1.16, .79, 1.70, 2.60, 2.88, 1.04, 'r'),
 (-1.72, 1.12, .82, 1.66, 2.55, 2.82, 1.0, 'r'),
]
def kesit(z, w, yb, ybel, yw, yt, wg, b):
    P = [(0, yb), (w * .96, yb), (w, yb + .1), (w, ybel), (w * .99, ybel + .04), (w * .985, yw), (wg + .05, yt - .07), (wg * .7, yt - .006), (0, yt)]
    sag = P[1:-1]; sol = [(-x, y) for (x, y) in reversed(sag)]
    return [(0, yb)] + sag + [(0, yt)] + sol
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
        elif seg == 4 and bb in 'ok' and ba in 'gok' and zb <= -2.0: mi = 1   # kapı camı (ön kapı)
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
# şasi, ön tampon, çamurluklar, basamaklar
kutu('sasi', .9, .3, 6.6, 0, .72, .1, M_ALT, .02)
kutu('tampon', 2.38, .42, .22, 0, 1.0, -3.3, M_PLAS, .08, 5)
kutu('tamponBeyaz', 2.3, .08, .05, 0, 1.12, -3.42, M_BEYAZ, .02)
kutu('izgara', 1.5, .42, .03, 0, 1.38, -3.235, M_SIYAH, .02)
for k in range(5): kutu('izgaraCubuk', 1.44, .03, .015, 0, 1.22 + k * .08, -3.25, M_KROM, .006, 1)
kutu('beyazSerit', 2.36, .1, .04, 0, 1.78, -3.2, M_BEYAZ, .015)
for s in (-1, 1):
    kutu('farKasa', .42, .24, .05, s * .86, 1.12, -3.4, M_SIYAH, .04)
    kutu('far', .3, .16, .02, s * .86, 1.12, -3.43, M_FAR, .02)
    kutu('sinyal', .12, .16, .03, s * 1.12, 1.12, -3.42, M_SINYAL, .02)
    kutu('yanSinyal', .02, .06, .14, s * 1.172, 1.3, -2.95, M_SINYAL, .006)
    kutu('basamak', .3, .05, .5, s * 1.1, .95, -2.45, M_KROM, .01)
    kutu('basamak', .3, .05, .5, s * 1.1, .55, -2.45, M_KROM, .01)
    kutu('kapiCizgi', .015, 1.6, .02, s * 1.172, 1.75, -1.98, M_SIYAH, .004)
    kutu('kapiKolu', .03, .05, .22, s * 1.175, 1.72, -2.2, M_KROM, .01)
    kutu('aynaKol', .05, .05, .5, s * 1.25, 2.3, -2.95, M_SIYAH, .015)
    kutu('ayna', .1, .5, .24, s * 1.36, 2.1, -3.15, M_SIYAH, .04, 3)
    kutu('aynaCam', .006, .44, .2, s * 1.36, 2.1, -3.02, M_KROM, .004)
    kutu('silecek', .9, .016, .03, s * .45, 1.78, -3.21, M_SIYAH, .004)
    # çamurluklar (ön dingil, kabin altı)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.62, depth=.4, location=T(s * 1.0, .55, -1.95), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    sec(c); bpy.ops.object.mode_set(mode='EDIT'); bm2 = bmesh.from_edit_mesh(c.data)
    bmesh.ops.delete(bm2, geom=[v for v in bm2.verts if v.co.z < .45], context='VERTS'); bmesh.update_edit_mesh(c.data); bpy.ops.object.mode_set(mode='OBJECT'); c.data.materials.append(M_PLAS)
    # arka lambalar (ekipman gövdesinin arkasında)
    kutu('stop', .3, .24, .04, s * .95, 1.15, 3.39, M_STOP, .02)
    kutu('sinyal', .16, .24, .04, s * .7, 1.15, 3.39, M_SINYAL, .02)
    kutu('geri', .12, .24, .04, s * .52, 1.15, 3.39, M_GERI, .02)
kutu('plakaYuva', .54, .13, .01, 0, .78, -3.42, M_SIYAH, .004)

# ---------------- tekerler ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.52, depth=.36, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.06, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.32, depth=.365, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.014, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.14, depth=.06, location=(s * .19, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object; g.data.materials.append(M_GOBEK)
    parca = [l, j, g]
    for k in range(8):
        a = k / 8 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.022, depth=.04, location=(s * .2, math.cos(a) * .2, math.sin(a) * .2), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_KROM); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .52, z); return l
for ad, x, z in (('teker_on_sol', -.96, -1.95), ('teker_on_sag', .96, -1.95), ('teker_arka_sol', -.96, 1.95), ('teker_arka_sag', .96, 1.95)): teker(ad, x, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
