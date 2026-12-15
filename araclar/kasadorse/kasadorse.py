# Kervan Yolu · trafikteki tırların kapalı kasa dorsesi (13,6 m, markasız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/kasadorse/kasadorse.py -- www/model/kasadorse.glb
# Çerçeve trafik tırının grubuyla aynı (js/araclar.js type 'tir'): x sağ, y yukarı, z geri; kasa z −5,7..7,7, taban y 1,05, tavan y 4,05, en 2,52.
# Tekerlekleri oyun takar (z 5,0 / 6,3 / 7,6, yarıçap 0,52); modelde dingil, körük, çamurluk, paspas var. Kasa yüzü 'kasa' malzemesi: oyun rengini verir.
import bpy, math, sys

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/kasadorse.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
def mat(ad, renk, purz=.6, metal=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal; return m
M_KASA = mat('kasa', '#e6e6e2', .45, .15)
M_ALU = mat('alu', '#b9bec3', .3, .8)
M_SASI = mat('sasi', '#26292c', .55, .4)
M_KOYU = mat('koyu', '#141516', .8)
M_SARI = mat('reflektorSari', '#e8b10f', .3)
M_KIRMIZI = mat('reflektorKirmizi', '#b3121a', .3)
M_BEYAZ = mat('reflektorBeyaz', '#f0f0ea', .3)
M_GALV = mat('galvaniz', '#8d9398', .4, .8)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def kutu(sx, sy, sz, x, y, z, m, bev=.01, seg=1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(location=False, scale=True)
    if bev > 0:
        mo = o.modifiers.new('b', 'BEVEL'); mo.width = bev; mo.segments = seg; mo.limit_method = 'NONE'; sec(o); bpy.ops.object.modifier_apply(modifier=mo.name)
    o.data.materials.append(m); return o
def silindir(r, boy, x, y, z, m, eksen='x', v=16):
    rot = {'y': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[eksen]
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=boy, location=T(x, y, z), rotation=rot)
    o = bpy.context.active_object; o.data.materials.append(m); return o

Z0, Z1, Y0, Y1, W = -5.7, 7.7, 1.05, 4.05, 2.52
L, H, ZC, YC = Z1 - Z0, Y1 - Y0, (Z0 + Z1) / 2, (Y0 + Y1) / 2
GOVDE = kutu(W - .06, H - .08, L - .06, 0, YC, ZC, M_KASA, .03)
# yan duvarlarda dikmeler (dış kaburga) ve alüminyum alt/üst profil, köşe dikmeleri
n = 22
for s in (-1, 1):
    for k in range(1, n):
        z = Z0 + k * L / n
        kutu(.035, H - .22, .07, s * (W / 2 - .005), YC, z, M_KASA, .01)
    kutu(.06, .14, L, s * (W / 2 - .01), Y0 + .07, ZC, M_ALU, .015)
    kutu(.06, .1, L, s * (W / 2 - .01), Y1 - .05, ZC, M_ALU, .015)
    for z in (Z0 + .04, Z1 - .04): kutu(.08, H, .08, s * (W / 2 - .02), YC, z, M_ALU, .015)
    # kontur şeridi: yanda sarı (ECE 104), kesik kesik
    for k in range(13): kutu(.012, .05, .7, s * (W / 2 + .03), Y0 + .2, Z0 + .6 + k * 1.0, M_SARI, 0)
kutu(W - .1, .03, L - .1, 0, Y1 + .005, ZC, M_KASA, .01)   # tavan
for k in range(1, 12): kutu(W - .12, .025, .05, 0, Y1 + .02, Z0 + k * L / 12, M_KASA, .005)
kutu(W, .1, .1, 0, Y1 - .05, Z0 + .03, M_ALU, .015)
# arka: iki kanatlı kapı, dört kilit çubuğu, menteşeler, kontur ve lambalar oyunun
for s in (-1, 1):
    kutu(W / 2 - .06, H - .2, .03, s * (W / 4 - .005), YC, Z1 + .01, M_KASA, .008)
    for x in (s * .25, s * .95):
        silindir(.022, H - .25, x, YC, Z1 + .05, M_GALV, 'y', 10)
        kutu(.08, .05, .06, x, Y0 + .35, Z1 + .06, M_GALV, .01); kutu(.08, .05, .06, x, Y1 - .35, Z1 + .06, M_GALV, .01)
        kutu(.12, .03, .05, x + s * .07, YC - .2, Z1 + .08, M_GALV, .008)   # kilit kolu
    for y in (Y0 + .45, YC, Y1 - .45): kutu(.14, .06, .05, s * (W / 2 - .05), y, Z1 + .04, M_GALV, .01)
kutu(W - .1, .045, .025, 0, Y1 - .2, Z1 + .035, M_KIRMIZI, 0)
for s in (-1, 1): kutu(.05, H - .5, .025, s * (W / 2 - .05), YC, Z1 + .04, M_KIRMIZI, 0)
# şasi: iki I kiriş, travers, king-pin plakası, destek ayakları, takım kutusu, yedek teker, yan koruma, hava tankları
for s in (-1, 1):
    kutu(.12, .35, L - .4, s * .55, Y0 - .2, ZC + .1, M_SASI, .01)
    kutu(.025, .5, 7.6, s * (W / 2 - .07), Y0 - .32, -.1, M_GALV, .005)   # yan koruma (iki boru gibi)
    kutu(.06, .08, 7.6, s * (W / 2 - .07), Y0 - .18, -.1, M_GALV, .01); kutu(.06, .08, 7.6, s * (W / 2 - .07), Y0 - .48, -.1, M_GALV, .01)
    kutu(.1, .85, .1, s * .62, Y0 - .55, -2.6, M_SASI, .01)               # destek ayağı
    kutu(.28, .06, .28, s * .62, .08, -2.6, M_SASI, .01)
    kutu(.08, .5, .08, s * .55, Y0 - .25, -2.6, M_SASI, .01)
for k in range(12): kutu(1.2, .1, .08, 0, Y0 - .1, Z0 + .4 + k * 1.1, M_SASI, .01)
silindir(.04, 1.4, 0, Y0 - .6, -2.6, M_SASI, 'x', 8)
kutu(1.4, .08, 1.2, 0, Y0 - .08, Z0 + .9, M_SASI, .01)   # king-pin plakası
silindir(.045, .2, 0, Y0 - .22, Z0 + 1.0, M_GALV, 'y', 12)
kutu(.5, .45, .9, .78, Y0 - .45, 2.2, M_SASI, .02); kutu(.48, .04, .88, .78, Y0 - .22, 2.2, M_GALV, .01)   # takım kutusu
silindir(.5, .3, -.75, Y0 - .55, 2.4, M_KOYU, 'x', 24); silindir(.3, .32, -.75, Y0 - .55, 2.4, M_GALV, 'x', 16)   # yedek teker
for s in (-1, 1): silindir(.17, .9, s * .3, Y0 - .45, 3.6, M_GALV, 'z', 16)   # hava tankları
# dingiller, körükler, çamurluk, paspaslar, alt koruma tamponu
for z in (5.0, 6.3, 7.6):
    silindir(.07, 2.0, 0, .52, z, M_SASI, 'x', 12)
    for s in (-1, 1): silindir(.12, .22, s * .55, .82, z, M_KOYU, 'y', 14)
for s in (-1, 1):
    kutu(.62, .05, 3.9, s * 1.05, 1.12, 6.3, M_KOYU, .02)
    kutu(.6, .5, .015, s * 1.05, .62, 8.14, M_KOYU, 0)
kutu(2.3, .14, .14, 0, .55, 8.28, M_GALV, .02)
for s in (-1, 1): kutu(.1, .5, .5, s * .9, .8, 8.0, M_GALV, .01)
kutu(1.9, .04, .015, 0, .62, 8.36, M_KIRMIZI, 0)

for o in bpy.context.scene.objects: o.select_set(True)
bpy.context.view_layer.objects.active = GOVDE; bpy.ops.object.join(); GOVDE.name = 'kasadorse'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
