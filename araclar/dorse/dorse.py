# Kervan Yolu · dorse (markasız, kendi tasarımımız: alçak platformlu ağır yük dorsesi, teleskopik; 3 dingilli arka boji).
# Çalıştırma: python3 araclar/dorse/dorse.py -- www/model/dorse.glb   (pip'teki bpy yeter).
# Ölçüler oyundaki dorseyle birebir (index.html buildTrailer; x sağ, y yukarı, z geri):
#   ön kısım (dorse grubu): güverte üstü y=1,632, z −0,9..12,3, en 2,55; ön alın duvarı z=−0,85; destek ayakları z=2,2, x ±0,9
#   arka boji (bog grubu, kendi kökeninde): güverte z −2,3..2,3; dingiller z −1,3 / 0 / 1,3; teker yarıçapı 0,5, x ±1,0; arka tampon z≈1,86
# Üç düğüm: 'dorse_on', 'dorse_arka', 'dorse_teker' (tek teker; oyun her teker grubuna bir kopyasını takar).
# Güverte tahtası, sarı ve kırmızı-beyaz yansıtıcı şeritler, lambalar ve plaka oyunda kalır (js/tir.js); model onların altındaki çeliği verir.
import bpy, bmesh, math, sys
CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/dorse.glb'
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
    m.use_backface_culling = True; MATS[ad] = m; return m
M_BOYA = mat('dorseBoya', '#2b3d52', .38, .35)      # şasi boyası (oyundaki dorse rengi)
M_SASI = mat('dorseSasi', '#1b1d1f', .6, .3)        # alt takım
M_GALV = mat('dorseGalv', '#a9afb4', .4, .85)       # galvaniz (yan koruma, ayak içi)
M_KAUC = mat('dorseKauc', '#121212', .9)            # körük, çamurluk lastiği
M_CAMUR = mat('dorseCamur', '#232527', .55, .1)     # çamurluk
M_LASTIK = mat('dorseLastik', '#141414', .88)
M_JANT = mat('dorseJant', '#c4c9cd', .26, .9)
M_GOBEK = mat('dorseGobek', '#4f5459', .4, .7)
M_TANK = mat('dorseTank', '#3a3e42', .35, .6)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def uygula(o, tip, **kw):
    sec(o); m = o.modifiers.new('m', tip)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)
def kutu(sx, sy, sz, x, y, z, m, bev=.008, rx=0., ry=0., ad='p'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev > 0: uygula(o, 'BEVEL', width=min(bev, min(sx, sy, sz) * .45), segments=1, limit_method='NONE')
    o.rotation_euler = (rx, ry, 0); bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    o.data.materials.append(m); return o
def sil(r, d, x, y, z, m, eksen='x', seg=16, ad='s'):
    rot = {'x': (0, math.pi / 2, 0), 'y': (0, 0, 0), 'z': (math.pi / 2, 0, 0)}[eksen]
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d, location=T(x, y, z), rotation=rot); o = bpy.context.active_object; o.name = ad
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False); o.data.materials.append(m); sec(o); bpy.ops.object.shade_smooth(); return o
def ikiris(x, z0, z1, ust, m, h=.42, ad='kiris'):
    """I profil ana kiriş: üst ve alt başlık + gövde"""
    L = z1 - z0; zc = (z0 + z1) / 2
    kutu(.2, .022, L, x, ust - .011, zc, m, ad=ad); kutu(.2, .022, L, x, ust - h + .011, zc, m, ad=ad); kutu(.014, h - .04, L, x, ust - h / 2, zc, m, ad=ad)
def birlestir(ad, onek):
    ob = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.startswith(onek)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active = ob[0]; bpy.ops.object.join(); ob[0].name = ad; return ob[0]

UST = 1.62   # şasi üstü (güverte tahtası 1,632'de oyundan)
# ================= ÖN KISIM =================
Z0, Z1 = -.9, 12.3
for s in (1, -1):
    ikiris(s * .5, Z0 + .3, Z1, UST - .02, M_BOYA, h=.46, ad='on_kiris')
    # dış kenar profili (C), ön uçta yuvarlatılmış köşe
    kutu(.1, .26, Z1 - Z0, s * 1.225, UST - .13, (Z0 + Z1) / 2, M_BOYA, ad='on_kenar')
    kutu(.025, .2, Z1 - Z0 - .2, s * 1.27, UST - .13, (Z0 + Z1) / 2, M_BOYA, ad='on_kenar')
    # kazık cepleri ve bağlama halkaları
    z = Z0 + .5
    while z < Z1 - .2:
        kutu(.07, .16, .1, s * 1.29, UST - .12, z, M_SASI, ad='on_cep'); z += 1.1
    # yan çapraz kollar (kirişten kenara): alttan görünen kafes
    z = Z0 + .4
    while z < Z1:
        kutu(.7, .1, .07, s * .87, UST - .2, z, M_BOYA, ad='on_capraz'); z += .55
    # yan koruma (galvaniz iki boru) ve tutucuları
    for y in (.62, .9): kutu(.05, .07, 5.6, s * 1.2, y, 6.1, M_GALV, bev=.012, ad='on_yanKoruma')
    for z in (3.4, 6.1, 8.8): kutu(.05, .8, .06, s * 1.17, .98, z, M_SASI, ad='on_yanKoruma')
# kirişler arası çaprazlar
z = Z0 + .4
while z < Z1:
    kutu(.86, .12, .06, 0, UST - .16, z, M_BOYA, ad='on_capraz'); z += .55
# ön alın: kirişleri kapatan kalın plaka ve köşe kirişleri
kutu(2.5, .3, .08, 0, UST - .15, Z0 + .04, M_BOYA, ad='on_alin')
# ön duvar (alın kafesi): çerçeve + yatay lameller + dikmeler, yük güvenliği
AZ = -.85
for s in (1, -1): kutu(.12, 1.45, .12, s * 1.19, UST + .72, AZ, M_BOYA, ad='on_duvar')
kutu(2.5, .12, .12, 0, UST + 1.42, AZ, M_BOYA, ad='on_duvar')
for k in range(5): kutu(2.3, .07, .05, 0, UST + .22 + k * .27, AZ, M_BOYA, ad='on_duvar')
for x in (-.8, 0, .8): kutu(.08, 1.38, .09, x, UST + .7, AZ - .01, M_BOYA, ad='on_duvar')
for s in (1, -1): kutu(.08, .9, .08, s * 1.0, UST + .4, AZ + .45, M_BOYA, rx=-.55, ad='on_duvar')   # destek payandası
# king-pin plakası (önde, çekiciye oturan alt plaka)
kutu(1.4, .05, 1.6, 0, UST - .47, Z0 + .95, M_SASI, ad='on_kp'); sil(.045, .12, 0, UST - .52, Z0 + .95, M_GALV, eksen='y', ad='on_kp')
# destek ayakları: dış kutu, iç galvaniz boru, ayak tabanı, çapraz bağ, krank kolu ve şanzıman kutusu
AYZ = 2.2
for s in (1, -1):
    kutu(.17, .78, .17, s * .9, 1.02, AYZ, M_SASI, ad='on_ayak'); kutu(.12, .5, .12, s * .9, .5, AYZ, M_GALV, ad='on_ayak')
    kutu(.3, .05, .34, s * .9, .24, AYZ, M_SASI, ad='on_ayak'); kutu(.2, .14, .2, s * .9, 1.35, AYZ, M_SASI, ad='on_ayak')
kutu(1.6, .06, .06, 0, .86, AYZ, M_SASI, ad='on_ayak')
for s in (1, -1): kutu(.05, .05, 1.0, s * .9, 1.0, AYZ - .45, M_SASI, rx=.65, ad='on_ayak')
kutu(.08, .08, .3, 1.07, 1.1, AYZ, M_SASI, ad='on_ayak'); kutu(.035, .35, .035, 1.2, .95, AYZ + .12, M_GALV, ad='on_ayak')
# hava tankları ve takım kutusu
for x in (-.18, .18): sil(.14, 1.4, x, UST - .62, 5.6, M_TANK, eksen='z', ad='on_tank')
kutu(.48, .44, 1.1, -1.0, 1.05, 4.4, M_SASI, bev=.02, ad='on_kutu'); kutu(.5, .03, 1.12, -1.0, 1.28, 4.4, M_GALV, ad='on_kutu')
for z in (4.0, 4.8): kutu(.03, .06, .14, -1.255, 1.18, z, M_GALV, ad='on_kutu')
# yedek teker sepeti (kirişlerin arasında)
sil(.5, .3, 0, 1.0, 7.6, M_LASTIK, eksen='y', seg=24, ad='on_yedek'); sil(.3, .32, 0, 1.0, 7.6, M_JANT, eksen='y', seg=20, ad='on_yedek')
for s in (1, -1): kutu(.05, .05, 1.2, s * .35, .83, 7.6, M_SASI, ad='on_yedek')
# ================= ARKA BOJİ (bog kökeni) =================
B0, B1 = -2.3, 2.3
for s in (1, -1):
    ikiris(s * .5, B0, B1, UST - .02, M_BOYA, h=.4, ad='ar_kiris')
    kutu(.1, .26, B1 - B0, s * 1.225, UST - .13, 0, M_BOYA, ad='ar_kenar'); kutu(.025, .2, B1 - B0 - .1, s * 1.27, UST - .13, 0, M_BOYA, ad='ar_kenar')
    z = B0 + .5
    while z < B1 - .1: kutu(.07, .16, .1, s * 1.29, UST - .12, z, M_SASI, ad='ar_cep'); z += 1.1
z = B0 + .3
while z < B1: kutu(.86, .12, .06, 0, UST - .16, z, M_BOYA, ad='ar_capraz'); z += .55
# dingiller, askı kolları ve hava körükleri
for az in (-1.3, 0., 1.3):
    sil(.07, 2.0, 0, .5, az, M_SASI, eksen='x', ad='ar_dingil')
    for s in (1, -1):
        kutu(.12, .42, .16, s * .55, 1.0, az - .55, M_SASI, ad='ar_aski')            # askı braketi
        kutu(.1, .1, .75, s * .55, .62, az - .25, M_SASI, rx=-.25, ad='ar_aski')     # salıncak kol
        sil(.15, .26, s * .55, .92, az + .28, M_KAUC, eksen='y', seg=18, ad='ar_korukk')   # körük
        sil(.11, .04, s * .55, 1.06, az + .28, M_SASI, eksen='y', seg=14, ad='ar_korukk')
        sil(.04, .3, s * .3, .62, az + .1, M_GALV, eksen='y', ad='ar_amor')           # amortisör
        sil(.17, .1, s * .78, .5, az, M_SASI, eksen='x', seg=18, ad='ar_kampana')     # fren kampanası
# çamurluk: her yanda üç tekeri örten tek parça, iki uçta kıvrık, aralarda yükselti
for s in (1, -1):
    kutu(.62, .03, 3.9, s * 1.0, 1.1, 0, M_CAMUR, ad='ar_camur')
    for zz in (-1.95, 1.95): kutu(.62, .3, .03, s * 1.0, .97, zz, M_CAMUR, rx=(.5 if zz > 0 else -.5), ad='ar_camur')
    for az in (-.65, .65): kutu(.62, .05, .04, s * 1.0, 1.08, az, M_CAMUR, ad='ar_camur')
    kutu(.05, .1, 3.9, s * 1.31, 1.08, 0, M_CAMUR, ad='ar_camur')
    kutu(.58, .55, .02, s * 1.0, .62, 2.06, M_KAUC, ad='ar_paspas')   # çamur paspası (arka)
# arka tampon (alt koruma) ve lamba gövdesi; lambalar oyunda (z 1,95)
kutu(2.36, .14, .12, 0, .5, 1.98, M_GALV, bev=.01, ad='ar_tampon')
for s in (1, -1): kutu(.08, .42, .08, s * .8, .78, 1.96, M_SASI, ad='ar_tampon')
kutu(2.5, .28, .1, 0, .95, 1.82, M_SASI, ad='ar_lambaGovde')
kutu(2.5, .1, .08, 0, UST - .2, B1 - .04, M_BOYA, ad='ar_arkaAlin')
# ================= TEKER (tek; jant dışa bakar = +x) =================
def teker():
    parca = []
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.5, depth=.42, rotation=(0, math.pi / 2, 0)); l = bpy.context.active_object
    bpy.ops.object.transform_apply(rotation=True); uygula(l, 'BEVEL', width=.06, segments=4, limit_method='NONE'); l.data.materials.append(M_LASTIK); sec(l); bpy.ops.object.shade_smooth(); parca.append(l)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.3, depth=.04, location=(.2, 0, 0), rotation=(0, math.pi / 2, 0)); j = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True)
    j.data.materials.append(M_JANT); parca.append(j)
    for i in range(10):
        a = i / 10 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.028, depth=.03, location=(.22, math.cos(a) * .19, math.sin(a) * .19), rotation=(0, math.pi / 2, 0)); h = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True); h.data.materials.append(M_SASI); parca.append(h)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.1, depth=.08, location=(.23, 0, 0), rotation=(0, math.pi / 2, 0)); g = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True); g.data.materials.append(M_GOBEK); parca.append(g)
    # lastik yan yüzü yazısız; diş sırtı için ince halkalar
    for dx in (-.12, 0, .12):
        bpy.ops.mesh.primitive_torus_add(major_radius=.5, minor_radius=.012, location=(dx, 0, 0), rotation=(0, math.pi / 2, 0)); t = bpy.context.active_object; bpy.ops.object.transform_apply(rotation=True); t.data.materials.append(M_KAUC); parca.append(t)
    bpy.ops.object.select_all(action='DESELECT')
    for p in parca: p.select_set(True)
    bpy.context.view_layer.objects.active = parca[0]; bpy.ops.object.join(); o = parca[0]; o.name = 'dorse_teker'; o.location = (0, 0, 0); return o
birlestir('dorse_on', 'on_'); birlestir('dorse_arka', 'ar_'); teker()
for o in bpy.context.scene.objects:
    if o.type == 'MESH': sec(o); bpy.ops.object.shade_auto_smooth(angle=0.6) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
