# Kervan Yolu · otomobil (markasız, kendi tasarımımız: 90'ların üç kutulu yerli sedan çizgisi). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/otomobil/otomobil.py -- www/model/otomobil.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z); arka dingil z=0, ön dingil z=-2,55, yer y=0. Blender'a T() ile çevrilir.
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
M_BOYA = mat('boya', '#a3141c', .32, .25)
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
# (z, w yarı en, ybot alt, ybel bel, ytop üst, wg üst yarı en, bölge)
K = [
 ( 1.000, .74, .34, .78, .83, .64, 'g'),
 ( 0.975, .83, .29, .83, .89, .72, 'g'),
 ( 0.900, .85, .27, .855, .905, .745, 'g'),
 ( 0.560, .855, .265, .865, .915, .75, 'g'),
 ( 0.300, .855, .265, .868, .925, .75, 'g'),
 ( 0.200, .855, .265, .87, .945, .735, 'a'),   # arka cam başı
 (-0.050, .855, .265, .872, 1.18, .69, 'a'),
 (-0.290, .855, .265, .873, 1.355, .655, 'k'),  # tavan başı
 (-0.420, .855, .265, .874, 1.385, .65, 'k'),
 (-0.740, .855, .265, .875, 1.395, .65, 'k'),
 (-0.860, .855, .265, .875, 1.395, .65, 'k'),   # B sütunu
 (-1.300, .855, .265, .875, 1.39, .65, 'k'),
 (-1.430, .855, .265, .874, 1.36, .655, 'o'),   # ön cam üstü
 (-1.720, .855, .265, .872, 1.17, .70, 'o'),
 (-2.010, .855, .265, .868, .965, .765, 'g'),   # ön cam altı (davlumbaz)
 (-2.150, .855, .265, .865, .95, .775, 'g'),
 (-2.700, .853, .27, .855, .905, .775, 'g'),
 (-3.200, .84, .28, .835, .865, .76, 'g'),
 (-3.400, .80, .30, .80, .825, .72, 'g'),
 (-3.470, .72, .34, .755, .785, .64, 'g'),
]
def kesit(z, w, yb, ybel, yt, wg, b):
    ys = yb + .09
    P = [(0, yb), (w * .9, yb), (w, ys), (w, ybel), (w * .955, ybel + .035)]
    if b in 'ako': P += [(wg + .02, yt - .06), (wg * .72, yt - .005), (0, yt)]
    else: P += [(wg + .03, yt - .028), (wg * .7, yt - .004), (0, yt)]
    sag = P[1:-1]; sol = [(-x, y) for (x, y) in reversed(sag)]
    return [(0, yb)] + sag + [(0, yt)] + sol  # 1 + 6 + 1 + 6 = 14 nokta
bm = bmesh.new(); L = []
for k in K:
    pts = kesit(*k); L.append([bm.verts.new(T(x, y, k[0])) for (x, y) in pts])
bm.verts.ensure_lookup_table()
mlist = [M_BOYA, M_CAM, M_SIYAH, M_ALT]
N = len(L[0])
for i in range(len(L) - 1):
    a, b = L[i], L[i + 1]; ba, bb = K[i][6], K[i + 1][6]; za, zb = K[i][0], K[i + 1][0]
    for j in range(N):
        j2 = (j + 1) % N; f = bm.faces.new((a[j], a[j2], b[j2], b[j]))
        # j: 0 alt orta,1 alt sağ,2 etek,3 bel,4 omuz,5 cam üst,6 tavan kenarı,7 üst orta, 8.. sol aynası
        seg = j if j <= 7 else 14 - j - 1  # sol yarıda karşılığı (13->0,12->1 ...)
        mi = 0
        if seg == 0: mi = 3
        elif seg == 4:  # yan cam bandı
            if ba in 'ko' and bb in 'ko': mi = 2 if (za <= -.74 and zb >= -.86 and za >= -.87 and zb <= -.73) else 1
            elif ba == 'k' and bb == 'a' or ba == 'a' and bb == 'k': mi = 1
        elif seg == 5:
            pass  # A ve C sütunu gövde renginde
        elif seg == 6:
            if (ba == 'g' and bb == 'a') or (ba == 'a' and bb in 'ak') or (ba in 'ko' and bb == 'o') or (ba == 'o' and bb == 'g' and zb > -2.05): mi = 1  # arka ve ön cam
        f.material_index = mi
# uç kapakları
bm.faces.new(list(reversed(L[0]))).material_index = 0; bm.faces.new(L[-1]).material_index = 0
bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
G = nesne('govde', me)
for m in mlist: G.data.materials.append(m)
uygula(G, 'SUBSURF', levels=2)
# çamurluk boşlukları
for z in (0.0, -2.55):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.355, depth=2.2, location=T(0, .30, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
    uygula(G, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
    # davlumbaz içi (siyah, tekerin iç yanında kapalı)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.35, depth=1.24, location=T(0, .30, z), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object; d.name = 'davlumbaz'; d.data.materials.append(M_ALT)
    sec(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bm3 = bmesh.from_edit_mesh(d.data)
    bmesh.ops.delete(bm3, geom=[v for v in bm3.verts if v.co.z < .27], context='VERTS'); bmesh.update_edit_mesh(d.data); bpy.ops.object.mode_set(mode='OBJECT')
    # çamurluk kenar şeridi (kauçuk dudak)
    bpy.ops.mesh.primitive_torus_add(major_radius=.36, minor_radius=.012, major_segments=48, minor_segments=6, location=T(0, .30, z), rotation=(0, math.pi / 2, 0))
    t = bpy.context.active_object; t.data.materials.append(M_SIYAH); t.scale = (1, 1, 1)
    # yalnız üst yarı, iki yanda
    for s in (-1, 1):
        u = t.copy(); u.data = t.data.copy(); bpy.context.scene.collection.objects.link(u); u.location = T(s * .862, .30, z); u.scale = (.02 / .024, 1, 1)
        sec(u); bpy.ops.object.mode_set(mode='EDIT'); bm2 = bmesh.from_edit_mesh(u.data)
        bmesh.ops.delete(bm2, geom=[v for v in bm2.verts if (u.matrix_world @ v.co).z < .30 + .02], context='VERTS'); bmesh.update_edit_mesh(u.data); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.data.objects.remove(t)
sec(G); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
except Exception: pass

def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
# tamponlar: kauçuk kaplı, köşeleri gövdeye sarılır
for z, d in ((-3.50, -1), (1.02, 1)):
    kutu('tampon', 1.74, .19, .14, 0, .44, z, M_PLAS, .06, 5)
    kutu('tamponSerit', 1.72, .025, .02, 0, .47, z + d * .066, M_KROM, .006, 2)
# ızgara ve farlar
kutu('izgara', .62, .13, .03, 0, .65, -3.478, M_SIYAH, .012)
for k in range(5): kutu('izgaraCubuk', .6, .012, .012, 0, .6 + k * .025, -3.496, M_KROM, .004, 1)
for s in (-1, 1):
    kutu('farKasa', .38, .17, .04, s * .53, .655, -3.47, M_SIYAH, .015)
    kutu('far', .17, .13, .02, s * .45, .655, -3.492, M_FAR, .01); kutu('far', .14, .13, .02, s * .615, .655, -3.492, M_FAR, .01)
    kutu('farIc', .03, .13, .022, s * .53, .655, -3.49, M_FARIC, .004)
    kutu('sinyal', .1, .13, .03, s * .785, .65, -3.455, M_SINYAL, .012)
    kutu('sinyal', .03, .1, .12, s * .848, .65, -3.35, M_SINYAL, .01)
    # stop lambası: geniş yatay bant, iç yanında geri vites, dış ucunda sinyal
    kutu('stop', .4, .16, .03, s * .5, .72, 1.0, M_STOP, .012); kutu('geri', .1, .16, .03, s * .24, .72, 1.002, M_GERI, .012); kutu('sinyal', .12, .16, .03, s * .74, .72, .99, M_SINYAL, .012)
    kutu('stopCerceve', .64, .19, .02, s * .5, .72, .985, M_SIYAH, .01)
    # yan sürtünme bandı, kapı kolları, ayna
    kutu('banda', .03, .055, 1.66, s * .866, .58, -1.27, M_PLAS, .012)
    for z in (-1.62, -.54): kutu('kapiKolu', .025, .03, .15, s * .862, .855, z, M_KROM, .008)
    kutu('aynaAyak', .09, .05, .14, s * .86, .93, -1.95, M_SIYAH, .015)
    a = kutu('ayna', .11, .12, .19, s * .95, .99, -1.92, M_BOYA, .035, 3)
    kutu('aynaCam', .006, .095, .15, s * .95, .99, -1.818, M_KROM, .004)
    kutu('camCita', .012, .016, 1.75, s * .835, .885, -.85, M_KROM, .004)   # bel krom çıtası
    kutu('camuk', .035, .2, .02, s * .73, .2, .33, M_ALT, .006)     # çamur lastiği
    kutu('camuk', .035, .2, .02, s * .73, .2, -2.2, M_ALT, .006)
    kutu('silecek', .5, .012, .02, s * .2 - .1, .985, -1.99, M_SIYAH, .004)
# plaka yuvaları (plakayı oyun çizer), egzoz, anten
kutu('plakaYuva', .54, .13, .01, 0, .42, -3.565, M_SIYAH, .004); kutu('plakaYuva', .54, .13, .01, 0, .66, 1.012, M_SIYAH, .004)
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.032, depth=.18, location=T(-.5, .26, 1.0), rotation=(math.pi / 2, 0, 0)); bpy.context.active_object.data.materials.append(M_KROM)
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.004, depth=.6, location=T(.62, 1.2, .62)); bpy.context.active_object.data.materials.append(M_SIYAH)

# ---------------- tekerler (göbek merkezinde, ayrı nesne) ----------------
def teker(ad, x, z):
    s = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.29, depth=.185, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=.045, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.185, depth=.19, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.01, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.15, depth=.03, location=(s * .095, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object
    uygula(g, 'BEVEL', width=.012, segments=3, limit_method='NONE'); g.data.materials.append(M_GOBEK); sec(g); bpy.ops.object.shade_smooth()
    parca = [l, j, g]
    for k in range(6):
        a = k / 6 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.022, depth=.02, location=(s * .112, math.cos(a) * .105, math.sin(a) * .105), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; h.data.materials.append(M_ALT); parca.append(h)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.035, depth=.02, location=(s * .113, 0, 0), rotation=(0, math.pi / 2, 0)); m = bpy.context.active_object; m.data.materials.append(M_SIYAH); parca.append(m)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); l.name = ad; l.location = T(x, .29, z); return l
for ad, x, z in (('teker_on_sol', -.765, -2.55), ('teker_on_sag', .765, -2.55), ('teker_arka_sol', -.765, 0.), ('teker_arka_sag', .765, 0.)): teker(ad, x, z)

# gövde parçalarını tek nesnede topla (tekerler ayrı kalır)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
