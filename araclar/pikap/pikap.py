# Kervan Yolu · çift kabin pikap (markasız, kendi tasarımımız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/pikap/pikap.py -- www/model/pikap.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); aracın ortası z=0, ön dingil z=-1,7, arka dingil z=1,6, teker 0,4, yer y=0.
# Ölçüler js/araclar.js'teki eski pikap gövdesiyle aynı (boy 5,4 m, en 1,86 m, tavan 1,84 m); plakalar oyundan.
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
M_BOYA = mat('boya', '#8a8f94', .3, .3)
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



# ---------------- kabin ve kaput kesitleri ----------------
K = [
 (-2.74, .84, .48, .92, .96, .98, .74, 'g'),
 (-2.70, .91, .44, .98, 1.03, 1.06, .82, 'g'),
 (-2.58, .93, .43, 1.04, 1.09, 1.13, .84, 'g'),
 (-2.10, .93, .43, 1.10, 1.15, 1.20, .85, 'g'),
 (-1.78, .93, .43, 1.12, 1.18, 1.24, .85, 'g'),   # ön cam altı
 (-1.50, .93, .43, 1.14, 1.48, 1.54, .82, 'o'),
 (-1.22, .93, .43, 1.15, 1.74, 1.80, .78, 'o'),
 (-1.05, .93, .43, 1.15, 1.76, 1.84, .77, 'k'),   # tavan başı
 ( 0.40, .93, .43, 1.15, 1.76, 1.84, .77, 'k'),
 ( 0.52, .925, .44, 1.15, 1.74, 1.81, .76, 'r'),
 ( 0.60, .91, .46, 1.12, 1.70, 1.76, .74, 'r'),
]
def kesit(z, w, yb, ybel, yw, yt, wg, b):
    P = [(0, yb), (w * .92, yb), (w, yb + .1), (w, ybel), (w * .975, ybel + .04), (w * .93, yw), (wg + .03, yt - .05), (wg * .7, yt - .004), (0, yt)]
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
        elif seg == 4 and bb in 'ok' and ba in 'gok': mi = 1
        elif seg == 4 and ba == 'k' and bb == 'r': mi = 1
        elif seg >= 5 and (ba == 'g' and bb == 'o' or ba == 'o'): mi = 1
        elif seg >= 5 and ba == 'k' and bb == 'r' and seg == 5: mi = 1   # arka cam
        f.material_index = mi
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
# yük kasası: alt gövde (çamurluklu), yan duvarlar, taban, kapak
KA = kutu('kasaAlt', 1.86, .58, 2.16, 0, .74, 1.66, M_BOYA, .06, 4)
for z, govde in ((-1.7, G), (1.6, KA)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.47, depth=2.4, location=T(0, .4, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(govde, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.465, depth=1.5, location=T(0, .4, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .42], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
    # çamurluk dudağı (siyah plastik kaplama)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.49, minor_radius=.03, major_segments=40, minor_segments=6, location=T(s * .925, .4, z), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object; t.data.materials.append(M_PLAS); sec(t); bpy.ops.object.mode_set(mode='EDIT'); bm2 = bmesh.from_edit_mesh(t.data)
        bmesh.ops.delete(bm2, geom=[v for v in bm2.verts if (t.matrix_world @ v.co).z < .44], context='VERTS'); bmesh.update_edit_mesh(t.data); bpy.ops.object.mode_set(mode='OBJECT')
for o in (G, KA):
    sec(o); bpy.ops.object.shade_smooth()
    try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    except Exception: pass
for s in (-1, 1):
    kutu('kasaYan', .06, .42, 2.12, s * .9, 1.22, 1.66, M_BOYA, .02)
    kutu('kasaUst', .09, .03, 2.12, s * .9, 1.44, 1.66, M_PLAS, .01)
kutu('kasaTaban', 1.74, .03, 2.06, 0, 1.03, 1.66, M_SIYAH, .005)
for k in range(5): kutu('tabanOluk', .05, .02, 2.04, -.6 + k * .3, 1.055, 1.66, M_PLAS, .004, 1)
kutu('kasaOn', 1.86, .42, .06, 0, 1.22, .62, M_BOYA, .02)
kutu('kapak', 1.86, .44, .07, 0, 1.2, 2.72, M_BOYA, .02)
kutu('kapakKol', .26, .05, .03, 0, 1.3, 2.765, M_SIYAH, .01)
kutu('kasaCubuk', 1.7, .05, .05, 0, 1.92, .7, M_SIYAH, .015)   # kabin arkası koruma çıtası
for s in (-1, 1): kutu('cubukAyak', .05, .46, .05, s * .82, 1.68, .7, M_SIYAH, .015)
# tamponlar, ızgara, farlar
kutu('tampon', 1.9, .24, .16, 0, .52, -2.78, M_PLAS, .06, 4)
kutu('tampon', 1.9, .2, .14, 0, .52, 2.8, M_KROM, .05, 4)
kutu('basamak', 1.5, .05, .22, 0, .4, 2.86, M_SIYAH, .01)
kutu('izgara', .95, .3, .03, 0, .82, -2.735, M_SIYAH, .02)
for k in range(3): kutu('izgaraCubuk', .9, .04, .014, 0, .73 + k * .09, -2.752, M_KROM, .006, 1)
for s in (-1, 1):
    kutu('farKasa', .34, .2, .04, s * .67, .88, -2.715, M_SIYAH, .03)
    kutu('far', .26, .14, .02, s * .67, .885, -2.735, M_FAR, .02)
    kutu('sinyal', .08, .1, .03, s * .85, .86, -2.69, M_SINYAL, .015)
    kutu('sis', .12, .06, .02, s * .62, .47, -2.865, M_FAR, .01)
    kutu('stop', .1, .32, .03, s * .89, 1.18, 2.75, M_STOP, .015)
    kutu('sinyal', .1, .1, .03, s * .89, .97, 2.75, M_SINYAL, .012)
    kutu('geri', .1, .08, .03, s * .89, 1.39, 2.75, M_GERI, .012)
    kutu('sutunB', .02, .55, .09, s * .91, 1.46, -.32, M_SIYAH, .006)
    for z in (-.95, .1): kutu('kapiKolu', .025, .03, .14, s * .93, 1.06, z, M_KROM, .008)
    kutu('kapiCizgi', .015, .7, .015, s * .931, .8, -.32, M_SIYAH, .004)
    kutu('basamakYan', .16, .04, 1.9, s * .98, .42, -.4, M_SIYAH, .01)   # yan basamak
    kutu('aynaAyak', .1, .05, .12, s * .95, 1.22, -1.32, M_SIYAH, .015)
    kutu('ayna', .12, .17, .22, s * 1.04, 1.3, -1.3, M_SIYAH, .035, 3)
    kutu('aynaCam', .006, .14, .17, s * 1.04, 1.3, -1.185, M_KROM, .004)
    kutu('silecek', .55, .012, .02, s * .22 - .08, 1.27, -1.74, M_SIYAH, .004)
    kutu('camuk', .035, .2, .02, s * .78, .22, 2.12, M_ALT, .006)
kutu('plakaYuva', .54, .13, .01, 0, .55, -2.865, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .56, 2.875, M_SIYAH, .004)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.004, depth=.7, location=T(-.7, 1.55, -1.6)); bpy.context.active_object.data.materials.append(M_SIYAH)

# ---------------- tekerler (arazi lastiği, altı bijon) ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.4, depth=.27, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.06, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.24, depth=.275, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.012, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.08, depth=.04, location=(s * .14, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object; g.data.materials.append(M_GOBEK)
    parca = [l, j, g]
    for k in range(6):
        a = k / 6 * math.tau
        bpy.ops.mesh.primitive_cube_add(size=1, location=(s * .14, math.cos(a) * .15, math.sin(a) * .15)); h = bpy.context.active_object
        h.scale = (.02, .05, .16); h.rotation_euler = (a, 0, 0); h.data.materials.append(M_JANT); parca.append(h)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .4, z); return l
for ad, x, z in (('teker_on_sol', -.86, -1.7), ('teker_on_sag', .86, -1.7), ('teker_arka_sol', -.86, 1.6), ('teker_arka_sag', .86, 1.6)): teker(ad, x, z)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
