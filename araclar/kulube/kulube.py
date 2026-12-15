# Kervan Yolu · liman kulübesi (gümrük ve liman çıkış kapısı; markasız, kendi tasarımımız). bpy ile modeller, GLB verir.
# Çalıştırma: python3 araclar/kulube/kulube.py -- www/model/kulube.glb
# Oyun çerçevesi: x sağ, y yukarı, z geri. Ölçü 2,6 × 2,8 × 2,6 m (taban y=0, ortası x=z=0); oyun gümrükte 3 × 3 × 3,4'e ölçekler.
# Yola bakan yüz -x: kapı ve geniş cam orada. Saçak bandının malzemesi 'boya': oyun rengini verir (gümrük mavi, liman çıkışı kırmızı).
import bpy, bmesh, math, sys

CIKTI = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/kulube.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
def T(x, y, z): return (x, -z, y)
def hx(s):
    s = s.lstrip('#'); c = [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)
def mat(ad, renk, purz=.6, metal=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hx(renk), 1); b.inputs['Roughness'].default_value = purz; b.inputs['Metallic'].default_value = metal; return m
M_PANEL = mat('panel', '#e4e7e9', .45, .1)     # sandviç panel
M_DERZ = mat('derz', '#b8bdc1', .5, .2)
M_BOYA = mat('boya', '#1f5aa6', .35, .2)
M_KASA = mat('kasa', '#5d6368', .35, .7)       # alüminyum doğrama
M_CAM = mat('cam', '#4a5d6b', .08, .25)
M_BETON = mat('beton', '#9a9894', .9)
M_KOYU = mat('koyu', '#26292c', .6)
M_SARI = mat('sari', '#e2b21a', .5)
M_LAMBA = mat('lamba', '#f4f1e6', .2)

def sec(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def kutu(ad, sx, sy, sz, x, y, z, m, bev=.01, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(x, y, z)); o = bpy.context.active_object; o.name = ad
    o.scale = (sx, sz, sy); bpy.ops.object.transform_apply(location=False, scale=True)
    if bev > 0:
        mo = o.modifiers.new('b', 'BEVEL'); mo.width = bev; mo.segments = seg; mo.limit_method = 'NONE'; sec(o); bpy.ops.object.modifier_apply(modifier=mo.name)
    o.data.materials.append(m); return o

W, H, D = 2.6, 2.8, 2.6
kutu('kaide', W + .3, .22, D + .3, 0, .11, 0, M_BETON, .03)
kutu('govde', W, H - .5, D, 0, .22 + (H - .5) / 2, 0, M_PANEL, .02)
# yatay panel derzleri (sandviç panel)
for k in range(1, 4):
    y = .22 + k * .55
    for sx, sz, x, z in ((W + .01, .01, 0, -D / 2), (W + .01, .01, 0, D / 2), (.01, D + .01, -W / 2, 0), (.01, D + .01, W / 2, 0)):
        kutu('derz', sx, .018, sz, x, y, z, M_DERZ, 0)
# çatı: taşan döşeme, renkli saçak bandı, üstte bitüm
kutu('cati', W + .5, .14, D + .5, 0, H - .21, 0, M_PANEL, .02)
kutu('sacak', W + .54, .26, D + .54, 0, H - .03, 0, M_BOYA, .015)
kutu('membran', W + .4, .03, D + .4, 0, H + .11, 0, M_KOYU, 0)
# yola bakan yüz (-x): geniş bant pencere + kapı
def pencere(ad, gen, yuk, x, y, z, eksen):
    k = .05
    if eksen == 'x':   # -x/+x yüzünde
        kutu(ad + 'Kasa', .07, yuk + 2 * k, gen + 2 * k, x, y, z, M_KASA, .01)
        kutu(ad, .08, yuk, gen, x, y, z, M_CAM, 0)
        kutu(ad + 'Esik', .18, .04, gen + .12, x - math.copysign(.06, -x), y - yuk / 2 - .05, z, M_KASA, .01)
    else:
        kutu(ad + 'Kasa', gen + 2 * k, yuk + 2 * k, .07, x, y, z, M_KASA, .01)
        kutu(ad, gen, yuk, .08, x, y, z, M_CAM, 0)
        kutu(ad + 'Esik', gen + .12, .04, .18, x, y - yuk / 2 - .05, z - math.copysign(.06, -z), M_KASA, .01)
pencere('onCam', 1.2, 1.0, -W / 2, 1.7, .5, 'x')
kutu('kapiKasa', .07, 2.06, .94, -W / 2, 1.25, -.72, M_KASA, .01)
kutu('kapi', .08, 1.98, .86, -W / 2 - .005, 1.23, -.72, M_PANEL, .01)
kutu('kapiCam', .085, .7, .5, -W / 2 - .01, 1.7, -.72, M_CAM, 0)
kutu('kapiKol', .06, .03, .16, -W / 2 - .06, 1.18, -.4, M_KASA, .008)
for z in (-D / 2, D / 2): pencere('yanCam', 1.5, .9, 0, 1.72, z, 'z')
pencere('arkaCam', .9, .7, W / 2, 1.82, 0, 'x')
# basamak, klima, lamba, kamera, sarı-siyah çarpma direkleri
kutu('basamak', .5, .12, 1.0, -W / 2 - .35, .28, -.72, M_BETON, .02)
kutu('klima', .3, .55, .75, W / 2 + .2, .62, .55, M_PANEL, .03)   # klima dış ünitesi arka yüzde, pencerenin altında
for k in range(7): kutu('klimaPanjur', .02, .015, .55, W / 2 + .36, .43 + k * .06, .55, M_DERZ, 0)
for z in (.3, .8): kutu('klimaAyak', .3, .2, .06, W / 2 + .2, .25, z, M_KASA, .01)
kutu('lambaKol', .3, .04, .04, -W / 2 - .15, 2.36, .5, M_KASA, .01)
kutu('lamba', .22, .08, .3, -W / 2 - .3, 2.32, .5, M_LAMBA, .02)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.08, location=T(-W / 2 - .1, 2.4, -1.15)); o = bpy.context.active_object; o.data.materials.append(M_KOYU)
for z in (-1.6, 1.6):
    for k in range(5):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.11, depth=.2, location=T(-W / 2 - .55, .1 + k * .2, z))
        bpy.context.active_object.data.materials.append(M_SARI if k % 2 == 0 else M_KOYU)
for o in bpy.context.scene.objects: o.select_set(True)
G = bpy.data.objects['govde']; bpy.context.view_layer.objects.active = G; bpy.ops.object.join(); G.name = 'kulube'
bpy.ops.export_scene.gltf(filepath=CIKTI, export_format='GLB', use_selection=False, export_apply=True, export_yup=True)
print('yazıldı', CIKTI)
