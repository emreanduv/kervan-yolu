# Kervan Yolu · klasik kırmızı köy traktörü (markasız, kendi tasarımımız; marka adı ve logosu yok, HUKUK kural 4). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/traktor/traktor.py -- www/model/traktor.glb   (pip'teki bpy modülü ya da blender -b -P)
# Koordinatlar oyunun çerçevesinde: x sağ, y yukarı, z geri (önü -z). Ölçüler js/araclar.js makeTraktor ile aynı:
# ön dingil z=-1,45 (teker yarıçapı 0,40, iz ±0,72), arka dingil z=0,65 (teker yarıçapı 0,78, iz ±0,95), burun z≈-2,2, yer y=0.
# Far, stop ve sinyal lambalarını oyun kendisi takar (isiklar); modelde yalnız yuvaları var. Sürücü (köylü amca) oyundan.
import bpy, bmesh, math, sys

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/traktor.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
MATS = {}
def mat(ad, renk, purz=.6, metal=0.):
    if ad in MATS: return MATS[ad]
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal
    MATS[ad] = m; return m
M_KIRMIZI = mat('kirmizi', '#b8241a', .32, .15)   # fırın boyası: parlak ama yıllanmış
M_GRI = mat('motorGri', '#7f858a', .55, .35)
M_KOYU = mat('koyu', '#1b1c1e', .6)
M_DEMIR = mat('demir', '#3d4246', .5, .6)
M_KROM = mat('krom', '#d5dadf', .16, 1.)
M_JANT = mat('jant', '#d9d4c6', .4, .2)       # krem jant
M_LASTIK = mat('lastik', '#141414', .9)
M_BEYAZ = mat('beyaz', '#eeede6', .5)
M_KOLTUK = mat('koltuk', '#26282a', .75)
M_IZGARA = mat('izgaraZemin', '#0e0f10', .7)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def uygula(o, tip, **kw):
    sec(o); m = o.modifiers.new('m', tip)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)
def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(location=False, scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=bev, segments=seg, limit_method='NONE')
    o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
def silindir(ad, r, boy, x, y, z, m, eksen='y', v=24, r2=None):
    rot = {'y': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[eksen]
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=boy, location=T(x, y, z), rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=boy, location=T(x, y, z), rotation=rot)
    o = bpy.context.active_object; o.name = ad; o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o

# ---------------- kaput: yuvarlak omuzlu, öne doğru hafif alçalan ----------------
bm = bmesh.new()
KS = [(-2.16, .74, 1.50), (-1.95, .80, 1.56), (-1.2, .80, 1.60), (-.5, .80, 1.62), (-.34, .82, 1.64)]   # z, en, üst y
halkalar = []
for z, w, yt in KS:
    h = []
    ya = .96; r = .14
    pts = [(-w / 2, ya), (-w / 2, yt - r)]
    for k in range(1, 6): a = math.pi - k / 6 * math.pi / 2; pts.append((-w / 2 + r + math.cos(a) * r, yt - r + math.sin(a) * r))
    pts += [(-w / 2 + r, yt), (w / 2 - r, yt)]
    for k in range(1, 6): a = math.pi / 2 - k / 6 * math.pi / 2; pts.append((w / 2 - r + math.cos(a) * r, yt - r + math.sin(a) * r))
    pts += [(w / 2, yt - r), (w / 2, ya)]
    for x, y in pts: h.append(bm.verts.new(T(x, y, z)))
    halkalar.append(h)
for a, b in zip(halkalar, halkalar[1:]):
    for i in range(len(a) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
bm.faces.new(list(reversed(halkalar[0]))); bm.faces.new(halkalar[-1])
me = bpy.data.meshes.new('kaput'); bm.to_mesh(me); bm.free()
KAPUT = bpy.data.objects.new('kaput', me); bpy.context.scene.collection.objects.link(KAPUT); KAPUT.data.materials.append(M_KIRMIZI)
uygula(KAPUT, 'BEVEL', width=.02, segments=2, limit_method='ANGLE')
sec(KAPUT); bpy.ops.object.shade_smooth()
try: bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
except Exception: pass
# kaputun yan panjurları (motor havalandırması) ve üstte beyaz şerit
for s in (-1, 1):
    for k in range(6): kutu('panjur', .012, .035, .3, s * .405, 1.18 + k * .055, -1.55, M_KOYU, .004, 1)
    kutu('serit', .012, .05, 1.7, s * .406, 1.5, -1.25, M_BEYAZ, .004, 1)
kutu('kaputUstSerit', .14, .008, 1.78, 0, 1.625, -1.24, M_BEYAZ, .003, 1)
# ön ızgara: koyu zemin, yatay krom çubuklar, yuvarlak far yuvaları (lambayı oyun takar)
kutu('izgara', .62, .5, .05, 0, 1.2, -2.18, M_IZGARA, .02)
for k in range(6): kutu('izgaraCubuk', .56, .022, .03, 0, 1.0 + k * .08, -2.2, M_KROM, .006, 1)
kutu('izgaraCerceve', .68, .04, .06, 0, 1.47, -2.17, M_KROM, .012)
for s in (-1, 1): silindir('farYuva', .11, .05, s * .26, 1.34, -2.19, M_KROM, 'z', 24)
# ---------------- motor, şanzıman, arka gövde (gri döküm) ----------------
kutu('motor', .62, .42, 1.75, 0, .76, -1.2, M_GRI, .05, 3)
for k in range(7): kutu('motorKaburga', .64, .03, .05, 0, .8, -1.9 + k * .25, M_GRI, .01, 1)
kutu('karter', .5, .16, 1.4, 0, .5, -1.2, M_DEMIR, .04, 2)
kutu('sanziman', .74, .56, 1.0, 0, .8, .15, M_GRI, .08, 3)
kutu('diferansiyel', .7, .34, .5, 0, .86, .82, M_GRI, .06, 3)
silindir('aksKovani', .13, 1.5, 0, .78, .65, M_GRI, 'x', 20)
for s in (-1, 1): silindir('aksBasi', .2, .12, s * .7, .78, .65, M_GRI, 'x', 24, .14)
# ön dingil, mafsal, ağırlık taşıyıcı ve ön ağırlıklar
kutu('onDingil', 1.36, .12, .16, 0, .46, -1.45, M_DEMIR, .03)
for s in (-1, 1): silindir('mafsal', .06, .22, s * .62, .46, -1.45, M_DEMIR, 'y', 12)
kutu('agirlikTasiyici', .32, .28, .34, 0, .66, -2.2, M_GRI, .04)
for k in range(6): kutu('agirlik', .8, .3, .065, 0, .66, -2.33 - k * .072, M_DEMIR if k % 2 else M_GRI, .02)
kutu('cekiKanca', .12, .06, .18, 0, .5, -2.82, M_DEMIR, .02)
# egzoz (dik susturucu + boru + krom yağmur başlığı), hava filtresi kabı, yakıt kapağı
silindir('susturucu', .075, .44, .27, 1.82, -.78, M_KOYU, 'y', 16)
silindir('egzozBoru', .045, .62, .27, 2.34, -.78, M_KOYU, 'y', 12)
o = silindir('egzozBaslik', .062, .1, .27, 2.68, -.8, M_KROM, 'y', 16); o.rotation_euler = (math.radians(-25), 0, 0)
silindir('havaFiltre', .085, .22, -.25, 1.76, -1.05, M_KOYU, 'y', 16, .07)
silindir('havaFiltreKapak', .09, .03, -.25, 1.88, -1.05, M_KROM, 'y', 16)
silindir('depoKapagi', .06, .04, 0, 1.66, -.5, M_KROM, 'y', 16)
# ---------------- sürücü yeri: torpido, direksiyon, yaylı oturak, taban ----------------
kutu('torpido', .52, .34, .14, 0, 1.6, -.28, M_KOYU, .04)
for s in (-1, 0, 1): silindir('gosterge', .045, .02, s * .14, 1.68, -.36, M_BEYAZ, 'z', 16)
o = silindir('direksiyonMil', .028, .55, 0, 1.8, -.14, M_KOYU, 'y', 10); o.rotation_euler = (math.radians(39), 0, 0)
bpy.ops.mesh.primitive_torus_add(major_radius=.19, minor_radius=.022, major_segments=32, minor_segments=8, location=T(0, 2.0, .03), rotation=(math.radians(55), 0, 0))
o = bpy.context.active_object; o.name = 'direksiyon'; o.data.materials.append(M_KOYU)
kutu('taban', .82, .05, .92, 0, 1.1, .3, M_DEMIR, .01)
for k in range(5): kutu('tabanOluk', .8, .012, .03, 0, 1.13, -.05 + k * .18, M_KOYU, .004, 1)
kutu('oturak', .5, .08, .44, 0, 1.36, .62, M_KOLTUK, .04, 3)
kutu('oturakSirt', .48, .34, .08, 0, 1.56, .85, M_KOLTUK, .04, 3)
silindir('oturakYay', .06, .2, 0, 1.22, .62, M_KROM, 'y', 12)
for s in (-1, 1):
    o = kutu('vitesKolu', .025, .42, .025, s * .16, 1.42, .05, M_KOYU, .006); o.rotation_euler = (math.radians(15), 0, 0)
    silindir('kolTopuz', .035, .05, s * .16, 1.64, .0, M_KOYU, 'y', 10)
    kutu('basamak', .22, .04, .34, s * .58, .58, -.1, M_DEMIR, .01)
    kutu('basamakAyak', .04, .3, .04, s * .5, .72, -.1, M_DEMIR, .01)
# ---------------- arka çamurluklar: tekeri saran kavis + düz üst tabla ----------------
for s in (-1, 1):
    bm = bmesh.new(); N = 22; a0, a1 = math.radians(8), math.radians(172)
    ic, dis = [], []
    for k in range(N + 1):
        a = a0 + (a1 - a0) * k / N
        z = .65 - math.cos(a) * .9; y = .78 + math.sin(a) * .9   # a=0: arkada, a=90: üstte
        ic.append(bm.verts.new(T(s * .7, y, z))); dis.append(bm.verts.new(T(s * 1.22, y, z)))
    for k in range(N): bm.faces.new((ic[k], ic[k + 1], dis[k + 1], dis[k]))
    me = bpy.data.meshes.new('camurluk'); bm.to_mesh(me); bm.free()
    c = bpy.data.objects.new('camurluk', me); bpy.context.scene.collection.objects.link(c); c.data.materials.append(M_KIRMIZI)
    uygula(c, 'SOLIDIFY', thickness=.035, offset=0); uygula(c, 'BEVEL', width=.012, segments=2, limit_method='ANGLE')
    sec(c); bpy.ops.object.shade_smooth()
    kutu('camurlukIc', .04, .5, 1.1, s * .7, 1.12, .55, M_KIRMIZI, .01)
    kutu('tutamak', .03, .03, .34, s * .74, 1.78, .45, M_KROM, .01)
    kutu('stopYuva', .2, .18, .05, s * .95, 1.25, 1.43, M_KOYU, .02)   # stop lambası yuvası (lambayı oyun takar)
    kutu('aletKutusu', .28, .22, .4, s * .38, 1.24, 1.05, M_KIRMIZI, .02)
# arka panel, kuyruk mili, üç nokta askı kolları, çeki demiri
kutu('arkaPanel', .8, .3, .08, 0, 1.2, 1.3, M_KIRMIZI, .02)
silindir('kuyrukMili', .04, .16, 0, .82, 1.15, M_KROM, 'z', 12)
for s in (-1, 1):
    o = kutu('askiKolu', .06, .06, .82, s * .36, .58, 1.5, M_DEMIR, .015); o.rotation_euler = (math.radians(-8), 0, 0)
    o = kutu('kaldiriciKol', .05, .5, .05, s * .36, .9, 1.25, M_DEMIR, .012); o.rotation_euler = (math.radians(20), 0, 0)
o = kutu('ustBaglanti', .06, .06, .5, 0, 1.05, 1.5, M_DEMIR, .015); o.rotation_euler = (math.radians(12), 0, 0)
kutu('cekiDemiri', .28, .06, .44, 0, .52, 1.32, M_DEMIR, .015)
# ---------------- güneşlik: dört direk, kırmızı tavan, beyaz saçak ----------------
for x in (-.66, .66):
    for z in (1.08, -.12): kutu('direk', .05, 1.38, .05, x, 1.86, z, M_KOYU, .012)
kutu('tavan', 1.46, .05, 1.5, 0, 2.55, .48, M_KIRMIZI, .02)
for z in (-.27, 1.23): kutu('sacak', 1.5, .07, .1, 0, 2.53, z, M_BEYAZ, .015)
for x in (-.74, .74): kutu('sacakYan', .06, .07, 1.5, x, 2.53, .48, M_BEYAZ, .015)
for x in (-.5, 0, .5): kutu('tavanKaburga', .04, .02, 1.42, x, 2.585, .48, M_KIRMIZI, .006, 1)
# aynalar
for s in (-1, 1):
    kutu('aynaKol', .3, .02, .02, s * .8, 2.1, -.12, M_KOYU, .006)
    kutu('ayna', .03, .16, .12, s * .95, 2.1, -.14, M_KOYU, .02)

# ---------------- tekerler ----------------
def teker(ad, x, z, r, en, arka):
    s = 1 if x > 0 else -1; parca = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * (.92 if arka else .95), depth=en, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    uygula(l, 'BEVEL', width=en * .22, segments=5, limit_method='NONE')
    jr = r * (.55 if arka else .5)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=jr, depth=en * 2, location=(0, 0, 0), rotation=(0, math.pi / 2, 0)); d = bpy.context.active_object
    uygula(l, 'BOOLEAN', object=d, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(d)   # lastik halkası: jant görünür
    l.data.materials.clear(); l.data.materials.append(M_LASTIK)
    for f in l.data.polygons: f.material_index = 0
    sec(l); bpy.ops.object.shade_smooth(); parca.append(l)
    if arka:   # V tırnaklı traktör lastiği
        n = 22
        for k in range(n):
            a = k / n * math.tau
            for h in (1, -1):
                bpy.ops.mesh.primitive_cube_add(size=1, location=(h * en * .24, math.cos(a) * r * .955, math.sin(a) * r * .955)); t = bpy.context.active_object
                t.scale = (en * .5, .07, .09); t.rotation_euler = (a, 0, h * .5); t.data.materials.append(M_LASTIK); parca.append(t)
    else:      # ön: boyuna yivli lastik
        for dx in (-.06, 0, .06):
            bpy.ops.mesh.primitive_torus_add(major_radius=r * .95, minor_radius=.025, major_segments=40, minor_segments=6, location=(dx * en / .2, 0, 0), rotation=(0, math.pi / 2, 0))
            t = bpy.context.active_object; t.data.materials.append(M_LASTIK); parca.append(t)
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=jr * 1.02, depth=en * .7, location=(s * .02, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object
    uygula(j, 'BEVEL', width=.02, segments=2, limit_method='NONE'); j.data.materials.append(M_JANT); parca.append(j)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=jr * .45, depth=en * .9, location=(s * .04, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object; g.data.materials.append(M_KIRMIZI if arka else M_JANT); parca.append(g)
    for k in range(8 if arka else 5):
        a = k / (8 if arka else 5) * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.018, depth=en * .95, location=(s * .04, math.cos(a) * jr * .32, math.sin(a) * jr * .32), rotation=(0, math.pi / 2, 0))
        b = bpy.context.active_object; b.data.materials.append(M_KROM); parca.append(b)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = l; bpy.ops.object.join(); sec(l); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    l.name = ad; l.location = T(x, r, z); return l
for ad, x, z, r, en, arka in (('teker_on_sol', -.72, -1.45, .40, .2, False), ('teker_on_sag', .72, -1.45, .40, .2, False),
                              ('teker_arka_sol', -.95, .65, .78, .46, True), ('teker_arka_sag', .95, .65, .78, .46, True)):
    teker(ad, x, z, r, en, arka)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if not o.name.startswith('teker'): o.select_set(True)
bpy.context.view_layer.objects.active = KAPUT; bpy.ops.object.join(); KAPUT.name = 'govde'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
