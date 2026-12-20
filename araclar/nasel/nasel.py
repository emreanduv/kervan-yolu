# Kervan Yolu · rüzgâr türbini naseli ve göbek burnu (markasız, kendi tasarımımız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/nasel/nasel.py -- www/model/nasel.glb   (pip'teki bpy yeter).
# Oyun çerçevesi: x sağ, y yukarı, z geri; rotor (göbek) tarafı -z.
# 'nasel': ölçüsü eski kutuyla birebir (3,9 × 3,9 × 10,4 m; taban y=0,2, ortası x=0, z=0): dorsedeki taşıma kızağı, bağlama bantları,
#   korkuluk, logo ve katı cisim kutusu değişmez. Gövde kesitlerden örülür: önde ana yatak tarafına hafif daralma, arkada konik daralma,
#   üst kenarlar geniş yuvarlatılmış (cam elyaf kabuk), panel derzleri, yanlarda havalandırma panjurları, tavanda pasif soğutucu ve servis kapağı,
#   önde ana yatak flanşı ve taşıma kapağı (mavi, cıvatalı), arkada servis kapısı.
# 'burun': kulenin tepesindeki göbeğin kabuğu (spinner): uç -z, arka yüz z=+1,7; üç kanat kökü yuvası z=-1'de, +y'den 120° arayla.
import bpy, bmesh, math, sys
CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/nasel.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
def mat(ad, renk, purz=.6, metal=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal; return m
M_KABUK = mat('kabuk', '#eef1f2', .38, 0)     # cam elyaf kabuk (oyunda MAT.turb rengine yakın)
M_DERZ = mat('derz', '#b7bdc1', .55, 0)
M_METAL = mat('metal', '#8d969c', .35, .7)
M_KOYU = mat('koyu', '#2d3236', .6, .2)
M_KAPAK = mat('kapak', '#3c6b96', .5, .1)     # taşıma kapağı
M_SARI = mat('sari', '#e2b21a', .5, 0)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def yeni(ad, bm, m):
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2, ry=0.):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); o.rotation_euler = (0, 0, ry); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bev > 0:
        mo = o.modifiers.new('b', 'BEVEL'); mo.width = bev; mo.segments = seg; mo.limit_method = 'NONE'; sec(o); bpy.ops.object.modifier_apply(modifier=mo.name)
    o.data.materials.append(m); return o
def silindir(ad, r, uz, x, y, z, m, n=32, eksen='z', r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=uz, location=T(x, y, z))
    o = bpy.context.active_object; o.name = ad
    if eksen == 'z': o.rotation_euler = (0, 0, 0)            # blender z = oyun y; eksen 'z' oyun z'si (blender -y) için:
    if eksen == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    elif eksen == 'x': o.rotation_euler = (0, math.pi / 2, 0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def halka(ad, R, r, x, y, z, m, eksen='z'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=10, location=T(x, y, z))
    o = bpy.context.active_object; o.name = ad
    if eksen == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---- gövde: yuvarlatılmış dikdörtgen kesitler (üst köşe geniş, alt köşe dar) z boyunca örülür
def kesit(w, h, y0, rt, rb, n=7):
    """saat yönünde (önden bakış) kesit noktaları: (x, y)"""
    P = []
    x1, x0 = w / 2, -w / 2; y1 = y0 + h
    for cx, cy, r, a0 in ((x1 - rt, y1 - rt, rt, 0), (x0 + rt, y1 - rt, rt, 90), (x0 + rb, y0 + rb, rb, 180), (x1 - rb, y0 + rb, rb, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n); P.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return P
KESIT = [  # z, en, boy, taban, üst köşe, alt köşe
    (-5.20, 3.30, 3.40, .55, .70, .20),
    (-5.05, 3.72, 3.78, .28, .62, .14),
    (-4.70, 3.90, 3.90, .20, .60, .12),
    (2.60, 3.90, 3.90, .20, .60, .12),
    (4.60, 3.62, 3.70, .30, .66, .14),
    (5.20, 3.30, 3.45, .42, .70, .16),
]
bm = bmesh.new(); halkalar = []
for z, w, h, y0, rt, rb in KESIT:
    halkalar.append([bm.verts.new(T(x, y, z)) for x, y in kesit(w, h, y0, rt, rb)])
N = len(halkalar[0])
for a, b in zip(halkalar, halkalar[1:]):
    for i in range(N):
        bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
bm.faces.new(list(reversed(halkalar[0]))); bm.faces.new(halkalar[-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
govde = yeni('nasel', bm, M_KABUK)
for p in govde.data.polygons: p.use_smooth = len(p.vertices) == 4   # kapaklar düz kalsın

# panel derzleri: gövdeyi saran ince koyu bantlar
for z in (-2.3, .2, 2.6):
    bm = bmesh.new(); P = kesit(3.93, 3.93, .185, .61, .13)
    A = [bm.verts.new(T(x, y, z - .025)) for x, y in P]; B = [bm.verts.new(T(x, y, z + .025)) for x, y in P]
    for i in range(len(P)): bm.faces.new((A[i], A[(i + 1) % len(P)], B[(i + 1) % len(P)], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); yeni('derz', bm, M_DERZ)
# yanlarda havalandırma panjurları (arka bölüm), her yanda iki ızgara
for s in (-1, 1):
    for z0 in (.8, 3.2):
        kutu('izgaraCer', .05, 1.05, 1.5, s * 1.965, 1.6, z0, M_DERZ, .015)
        for k in range(7): kutu('panjur', .05, .07, 1.36, s * 1.985, 1.18 + k * .13, z0, M_KOYU, .01)
    kutu('yanKapak', .03, 1.4, .9, s * 1.958, 1.05, -3.6, M_DERZ, .01)   # alt servis kapağı
# tavan: servis kapağı (önde), pasif soğutucu (arkada)
kutu('tavanKapak', 1.3, .08, 1.6, 0, 4.12, -2.2, M_DERZ, .02)
kutu('tavanKapakKol', .5, .05, .06, 0, 4.18, -1.5, M_METAL, .01)
for s in (-1, 1):
    kutu('sogDirek', .14, 1.5, .14, s * 1.15, 4.8, 2.6, M_METAL, .02)
    kutu('sogDirek', .14, 1.5, .14, s * 1.15, 4.8, 4.6, M_METAL, .02)
    kutu('sogYan', .1, .25, 2.1, s * 1.2, 4.3, 3.6, M_METAL, .015)
for k in range(15): kutu('sogKanat', 2.3, 1.15, .035, 0, 4.85, 2.75 + k * .123, M_DERZ, 0)
kutu('sogUst', 2.5, .1, 2.3, 0, 5.52, 3.6, M_METAL, .02)
kutu('sogAlt', 2.5, .08, 2.3, 0, 4.16, 3.6, M_METAL, .01)
# ön: ana yatak yuvası, flanş ve mavi taşıma kapağı (cıvatalı)
silindir('yatak', 1.5, .4, 0, 2.15, -5.32, M_KABUK, 48)
halka('flans', 1.36, .13, 0, 2.15, -5.52, M_METAL)
silindir('kapak', 1.28, .1, 0, 2.15, -5.55, M_KAPAK, 48)
for k in range(16):
    a = k / 16 * math.pi * 2
    silindir('civata', .05, .14, math.cos(a) * 1.36, 2.15 + math.sin(a) * 1.36, -5.6, M_METAL, 8)
kutu('kapakKulp', .9, .14, .12, 0, 2.15, -5.64, M_SARI, .02)
# arka: servis kapısı, uyarı ışığı tabanı, yaw bölgesi alt kapağı
kutu('arkaKapi', 1.0, 1.9, .04, .7, 1.5, 5.19, M_DERZ, .015)
kutu('arkaKapiKol', .06, .25, .05, .3, 1.5, 5.23, M_METAL, .01)
kutu('altKapak', 2.2, .03, 2.4, 0, .19, -.4, M_DERZ, .01)

nasel_parcalari = [o for o in bpy.context.scene.objects if o.type == 'MESH']

# ---- burun (spinner): kanat kökü yuvaları, ön koni, arka kenar
def burun():
    bm = bmesh.new(); n = 48; halkalar = []
    prof = [(1.70, 2.02), (1.35, 2.18), (.60, 2.17), (-.40, 2.02), (-1.30, 1.74), (-2.10, 1.32), (-2.80, .82), (-3.25, .38), (-3.45, .0)]
    for z, r in prof:
        if r <= .001: halkalar.append([bm.verts.new(T(0, 0, z))]); continue
        halkalar.append([bm.verts.new(T(math.cos(2 * math.pi * k / n) * r, math.sin(2 * math.pi * k / n) * r, z)) for k in range(n)])
    for a, b in zip(halkalar, halkalar[1:]):
        if len(b) == 1:
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[0]))
        else:
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(halkalar[0])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = yeni('burun', bm, M_KABUK)
    parca = [o]
    for k in range(3):
        a = k * 2 * math.pi / 3; dx, dy = -math.sin(a), math.cos(a)
        # kök yuvası: kabuktan hafif çıkan yassı flanş (kanat kökü buraya oturur)
        bm = bmesh.new(); n2 = 32; C = (dx * 2.06, dy * 2.06, -.45); U = (0, 0, 1); V = (dy, -dx, 0); Nn = (dx, dy, 0)
        ring = []
        for h in (-.22, .05):
            ring.append([bm.verts.new(T(*[C[j] + h * Nn[j] + .74 * (math.cos(2 * math.pi * i / n2) * U[j] + math.sin(2 * math.pi * i / n2) * V[j]) for j in range(3)])) for i in range(n2)])
        for i in range(n2): bm.faces.new((ring[0][i], ring[0][(i + 1) % n2], ring[1][(i + 1) % n2], ring[1][i]))
        bm.faces.new(ring[1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); t = yeni('yuva', bm, M_DERZ)
        parca.append(t)
    halka('burunKenar', 2.06, .05, 0, 0, 1.7, M_DERZ); parca.append(bpy.context.active_object)
    return parca
yeni_burun = burun()

def birlestir(liste, ad):
    bpy.ops.object.select_all(action='DESELECT')
    for o in liste: o.select_set(True)
    bpy.context.view_layer.objects.active = liste[0]; bpy.ops.object.join(); liste[0].name = ad; return liste[0]
birlestir(nasel_parcalari, 'nasel')
birlestir(yeni_burun, 'burun')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
