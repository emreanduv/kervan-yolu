# Kervan Yolu · çekici (markasız, kendi tasarımımız: Avrupa tipi kabin önde, yüksek tavanlı yataklı kabin, 6x4 ağır nakliye çekicisi).
# Çalıştırma: python3 araclar/tir/tir.py -- www/model/tir.glb   (pip'teki bpy yeter). Ölçüler oyundaki tırla aynı (index.html buildTruck):
# x sağ, y yukarı, z geri (önü -z); ön dingil z=-4,1, arka tandem z=-0,6 ve 0,75, teker yarıçapı 0,56; kabin z −5,36..−2,95, en 2,5 m.
import bpy, bmesh, math, sys
CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/tir.glb'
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
    m.use_backface_culling = True
    if alfa < 1:
        b.inputs['Alpha'].default_value = alfa
        try: m.surface_render_method = 'BLENDED'
        except Exception: m.blend_method = 'BLEND'
    if isik: b.inputs['Emission Color'].default_value = (*hx(isik), 1); b.inputs['Emission Strength'].default_value = 0.
    MATS[ad] = m; return m
M_BOYA = mat('boya', '#b8131f', .3, .3)
M_CAM = mat('cam', '#0b1116', .04, .5, .72)
M_SIYAH = mat('siyah', '#151617', .55)
M_PLAS = mat('plastik', '#26282a', .72)
M_ALT = mat('alt', '#0b0b0c', .9)
M_SASI = mat('sasi', '#1b1c1e', .6, .3)
M_KROM = mat('krom', '#d9dee2', .16, 1.)
M_ALU = mat('alu', '#b9bec3', .32, .9)
M_FAR = mat('far', '#eef2f4', .06, .3, 1., '#fff1c8')
M_FARIC = mat('farIc', '#8d969d', .22, .9)
M_STOP = mat('stop', '#8a0f12', .3, 0., 1., '#ff2020')
M_SINYAL = mat('sinyal', '#c97812', .3, 0., 1., '#ffa31a')
M_LASTIK = mat('lastik', '#141414', .88)
M_JANT = mat('jant', '#c8ccd0', .28, .85)
M_GOBEK = mat('gobek', '#5a5f64', .4, .7)
M_GUNES = mat('gunesligi', '#1a1d20', .3, .2)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def uygula(o, tip, **kw):
    sec(o); m = o.modifiers.new('m', tip)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)
def kutu(sx, sy, sz, x, y, z, m, bev=.01, seg=2, rx=0., ry=0., ad='parca'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=min(bev, min(sx, sy, sz) * .49), segments=seg, limit_method='NONE')
    o.rotation_euler = (rx, ry, 0); bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
def silindir(r, d, x, y, z, m, eksen='x', seg=32, bev=0., ad='sil'):
    rot = {'x': (0, math.pi / 2, 0), 'y': (0, 0, 0), 'z': (math.pi / 2, 0, 0)}[eksen]
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d, location=T(x, y, z), rotation=rot); o = bpy.context.active_object; o.name = ad
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=3, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o

def kemer(x, y, z, ri, ro, gen, m, a0=-0.35, a1=math.pi + 0.35, n=28, ad='kemer'):
    """Teker kemeri: x ekseni boyunca 'gen' kalınlığında yarım halka (z-y düzleminde), a0..a1 açı aralığı (0 = ön)."""
    me = bpy.data.meshes.new(ad); o = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); hal = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; c, sn = math.cos(a), math.sin(a)
        hal.append([bm.verts.new(T(x + dx, y + r * sn, z - r * c)) for dx in (-gen / 2, gen / 2) for r in (ri, ro)])
    for i in range(n):
        p, q = hal[i], hal[i + 1]
        bm.faces.new((p[1], q[1], q[3], p[3]))   # dış yüz
        bm.faces.new((p[0], p[2], q[2], q[0]))   # iç yüz
        bm.faces.new((p[0], q[0], q[1], p[1]))   # iç yan
        bm.faces.new((p[2], p[3], q[3], q[2]))   # dış yan
    for h in (hal[0], hal[-1]): bm.faces.new((h[0], h[1], h[3], h[2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); uygula(o, 'BEVEL', width=.015, segments=2, limit_method='NONE'); return o

# ---------------- kabin ----------------
ZF, ZB = -5.36, -2.95  # kabin önü / arkası
kab = kutu(2.48, 2.5, ZB - ZF, 0, 2.62, (ZF + ZB) / 2, M_BOYA, .2, 6, ad='kabin')
tav = kutu(2.44, .72, 2.18, 0, 4.2, -4.0, M_BOYA, .22, 6, ad='tavan')            # yüksek tavan (yataklı kabin)
# ön teker kemeri: kabin alt köşesinden kesilir
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.68, depth=3.2, location=T(0, .56, -4.1), rotation=(0, math.pi / 2, 0)); c = bpy.context.active_object
uygula(kab, 'BOOLEAN', object=c, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(c)
# ön cam: hafif geriye yatık, kenarında kauçuk çerçeve; üstünde güneşlik; alt ve yan dikmeler
kutu(2.32, 1.1, .05, 0, 3.27, ZF - .012, M_SIYAH, .04, 3, rx=-.06, ad='camCerceve')
kutu(2.22, 1.0, .03, 0, 3.27, ZF - .03, M_CAM, .03, 3, rx=-.06, ad='onCam')
kutu(2.36, .16, .36, 0, 3.93, ZF - .1, M_GUNES, .05, 3, rx=.35, ad='gunes')
kutu(.12, .14, .28, 0, 2.66, ZF - .03, M_SIYAH, .02, 2, ad='silecekYuva')
for s in (-1, 1):
    kutu(.9, .025, .02, s * .5, 2.74, ZF - .07, M_SIYAH, .005, 1, ad='silecek')
# ızgara: koyu panel, krom yatay çıtalar, alt hava girişi (amblem yok)
kutu(1.86, 1.0, .06, 0, 2.08, ZF - .02, M_SIYAH, .04, 3, ad='izgara')
for k in range(6): kutu(1.78, .045, .05, 0, 1.68 + k * .16, ZF - .055, M_KROM, .015, 2, ad='izgaraCita')
kutu(2.0, .08, .05, 0, 2.62, ZF - .05, M_KROM, .02, 2, ad='izgaraUst')
# tampon: üç parça, farlar içinde
kutu(2.56, .46, .4, 0, 1.12, ZF - .06, M_PLAS, .08, 4, ad='tampon')
kutu(1.3, .14, .06, 0, .98, ZF - .27, M_ALT, .03, 2, ad='tamponHava')
for s in (-1, 1):
    kutu(.62, .26, .06, s * .9, 1.48, ZF - .03, M_SIYAH, .05, 3, ad='farYuva')
    kutu(.27, .19, .04, s * .76, 1.48, ZF - .065, M_FAR, .03, 3, ad='far'); kutu(.2, .19, .04, s * 1.03, 1.48, ZF - .065, M_FAR, .03, 3, ad='far')
    kutu(.025, .19, .045, s * .9, 1.48, ZF - .06, M_FARIC, .005, 1, ad='farIc')
    kutu(.14, .12, .05, s * 1.18, 1.48, ZF - .045, M_SINYAL, .02, 2, ad='sinyal')
    kutu(.2, .1, .05, s * .95, 1.05, ZF - .28, M_FAR, .02, 2, ad='sis')
    kutu(.05, .1, .26, s * 1.255, 2.25, -4.85, M_SINYAL, .02, 2, ad='sinyal')
    # kapı: ince aralıklar, cam, kol, basamaklar
    x = s * 1.243
    for z in (-4.95, -3.35): kutu(.012, 2.1, .012, x, 2.55, z, M_SIYAH, 0, ad='kapiAra')
    kutu(.012, .012, 1.6, x, 1.52, -4.15, M_SIYAH, 0, ad='kapiAra')
    kutu(.02, .84, 1.25, s * 1.248, 3.25, -4.2, M_CAM, .03, 3, ad='yanCam')
    kutu(.02, .9, .04, s * 1.25, 3.25, -4.84, M_SIYAH, .01, 1, ad='camDikme')
    kutu(.04, .06, .24, s * 1.26, 2.35, -3.6, M_KROM, .015, 2, ad='kapiKolu')
    kutu(.02, 1.1, .05, s * 1.26, 2.9, -3.12, M_KROM, .01, 1, ad='tutamak')
    for k, y in enumerate((.62, 1.02)): kutu(.42, .06, .3, s * 1.1, y, -3.13, M_ALU, .02, 2, ad='basamak')
    kutu(.08, .7, .34, s * 1.29, .85, -3.13, M_PLAS, .03, 2, ad='basamakYan')
    # aynalar: kol, ana ayna ve geniş açı ayna
    kutu(.5, .05, .05, s * 1.5, 3.55, -5.0, M_SIYAH, .015, 2, ad='aynaKol'); kutu(.5, .05, .05, s * 1.5, 2.95, -5.0, M_SIYAH, .015, 2, ad='aynaKol')
    kutu(.1, .7, .3, s * 1.76, 3.2, -5.02, M_PLAS, .05, 3, ad='ayna'); kutu(.012, .62, .24, s * 1.71, 3.2, -4.86, M_KROM, .01, 1, ad='aynaCam')
    kutu(.1, .3, .26, s * 1.74, 2.68, -5.02, M_PLAS, .05, 3, ad='aynaGenis')
    # ön çamurluk uzantısı: kemeri çevreleyen yarım halka (yanda kalın, öne ve arkaya iner)
    kemer(s * 1.13, .56, -4.1, .69, .80, .2, M_PLAS, ad='camurlukOn')
# kabin arkası yan uzatmaları (yüksek tavan rüzgârlık işini görür)
for s in (-1, 1): kutu(.06, 2.0, .5, s * 1.23, 3.4, -2.82, M_BOYA, .03, 3, ad='yanSpoyler')
kutu(1.5, .1, .1, 0, 4.58, -5.12, M_SIYAH, .03, 2, ad='tavanLambaYuva')
for k in range(5): kutu(.16, .07, .06, -.6 + k * .3, 4.58, -5.18, M_SINYAL if k in (0, 4) else M_FAR, .02, 2, ad='sinyal' if k in (0, 4) else 'far')
# ---------------- şasi ----------------
for s in (-1, 1):
    kutu(.18, .32, 7.9, s * .44, 1.02, -1.45, M_SASI, .02, 2, ad='sasiKiris')
    silindir(.33, 1.25, s * 1.05, 1.02, -2.35, M_ALU, 'z', 40, .02, ad='depo')        # yakıt deposu
    for z in (-2.95, -1.75): kutu(.12, .72, .1, s * 1.05, 1.02, z, M_SIYAH, .02, 2, ad='depoKelepce')
    silindir(.15, .9, s * .8, .75, -1.45, M_SASI, 'z', 20, .02, ad='havaTanki')
    kutu(.08, .7, 1.1, s * 1.22, .95, -1.35, M_PLAS, .03, 2, ad='yanEtek')
    # arka çamurluklar (tandem üstü) ve çamurluk lastikleri
    kutu(.78, .06, 2.0, s * 1.0, 1.3, .08, M_PLAS, .03, 3, ad='camurluk')
    for z, r in ((-1.08, -.6), (1.24, .6)): kutu(.78, .06, .55, s * 1.0, 1.18, z, M_PLAS, .03, 3, rx=r, ad='camurluk')
    for z in (-1.32, 1.48): kutu(.7, .5, .02, s * 1.0, .62, z, M_ALT, .01, 1, ad='camurLastik')
    # egzoz: kabin arkasında dikey krom baca
    silindir(.09, 2.3, s * 1.1, 3.45, -2.85, M_KROM, 'y', 20, .01, ad='egzoz')
    kutu(.06, 1.0, .22, s * 1.1, 3.1, -2.78, M_ALU, .02, 2, ad='egzozKalkan')
    # arka lambalar
    kutu(.5, .16, .06, s * .85, 1.08, 2.32, M_STOP, .02, 2, ad='stop'); kutu(.14, .16, .06, s * 1.12, 1.08, 2.32, M_SINYAL, .02, 2, ad='sinyal')
kutu(1.5, .14, .7, 0, 1.36, .05, M_SASI, .04, 3, ad='besinciTeker')
kutu(.9, .05, .55, 0, 1.44, .05, M_ALU, .03, 3, ad='besinciTekerUst')
kutu(2.3, .12, .1, 0, 1.0, 2.33, M_SASI, .02, 2, ad='arkaKiris')
kutu(1.9, .5, .9, 0, 1.15, -3.0, M_SASI, .04, 3, ad='motorAlti')

# ---------------- tekerler (göbek merkezinde, ayrı nesne) ----------------
def teker(ad, x, z, cift):
    s = 1 if x > 0 else -1; parca = []
    for k in ([0, 1] if cift else [0]):
        dx = s * (k * .3 - (.15 if cift else 0))
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.56, depth=.29, location=(dx, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
        bpy.ops.object.transform_apply(rotation=True); uygula(l, 'BEVEL', width=.06, segments=5, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth(); parca.append(l)
    dis = s * (.15 + .145 if cift else .145)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.34, depth=.04, location=(dis, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True)
    uygula(j, 'BEVEL', width=.012, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT); parca.append(j)
    for i in range(10):
        a = i / 10 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.035, depth=.03, location=(dis + s * .02, math.cos(a) * .22, math.sin(a) * .22), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True); h.data.materials.append(M_ALT); parca.append(h)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.12, depth=.1, location=(dis + s * .04, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True); g.data.materials.append(M_GOBEK); parca.append(g)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = parca[0]; bpy.ops.object.join(); o = parca[0]; o.name = ad; o.location = T(x, .56, z); return o
teker('teker_on_sol', -1.04, -4.1, False); teker('teker_on_sag', 1.04, -4.1, False)
for z, n in ((-.6, 'orta'), (.75, 'arka')):
    teker('teker_' + n + '_sol', -1.0, z, True); teker('teker_' + n + '_sag', 1.0, z, True)

# üç gövde parçası: oyunda kabin içi kamerada camlar gizlenir, oyunun kendi (gerçek yansıyan) aynaları varsa model aynaları gizlenir
def birlestir(ad, secici):
    ob = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('teker') and secici(o)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active = ob[0]; bpy.ops.object.join(); ob[0].name = ad; return ob[0]
birlestir('camlar', lambda o: o.name.startswith(('onCam', 'yanCam', 'camCerceve')))
birlestir('aynalar', lambda o: o.name.startswith('ayna'))
birlestir('govde', lambda o: not o.name.startswith(('camlar', 'aynalar')))
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
