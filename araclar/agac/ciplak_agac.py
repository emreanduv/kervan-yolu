"""Kervan Yolu · kışın yapraksız ağaç kartı (Emre'nin saha fotoğrafları, 23 Aralık 2026: yapraksız kayın/meşe ormanı).
Kendi çizimimiz: ağaç Blender'da yordamsal dallanmayla kurulur (gövde, ana dallar, ince sürgünler, üstte birkaç kuru kahve yaprak),
yandan dik izdüşümle, saydam zeminle çizilir. Kullanım:
  python3 araclar/agac/ciplak_agac.py -- www/doku/agac-ciplak.webp [tohum]
"""
import sys, math, random, os
import bpy, bmesh
from mathutils import Vector, Matrix

arg = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT = os.path.abspath(arg[0] if arg else 'agac-ciplak.webp')
SEED = int(arg[1]) if len(arg) > 1 else 7
R = random.Random(SEED)
W, H = 324, 512

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

bm = bmesh.new()
def dal(p0, yon, uz, r0, r1, n=6):
    """p0'dan yon doğrultusunda uz boyunda, r0'dan r1'e incelen kesik koni (n kenar)."""
    yon = yon.normalized(); q = yon.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    alt = []; ust = []
    for k in range(n):
        a = k/n*math.tau; c = Vector((math.cos(a), math.sin(a), 0))
        alt.append(bm.verts.new(p0 + (q @ (c*r0))))
        ust.append(bm.verts.new(p0 + yon*uz + (q @ (c*r1))))
    for k in range(n):
        bm.faces.new((alt[k], alt[(k+1) % n], ust[(k+1) % n], ust[k]))
    return p0 + yon*uz

yapraklar = []
def buyu(p, yon, uz, r, d):
    # dal birkaç parçada, hafif kıvrılarak ve uca doğru yukarı/dışa eğilerek uzar
    par = 3 if d < 3 else 2
    for i in range(par):
        r1 = r*(0.80 if i < par-1 else 0.72)
        p = dal(p, yon, uz/par, r, max(r1, 0.0045), 6 if r > 0.05 else 4)
        r = r1
        yon = (yon + Vector((R.uniform(-.25, .25), R.uniform(-.25, .25), R.uniform(-.05, .18)))).normalized()
    if d >= 7 or r < 0.005:
        return
    nc = R.choice([3, 3, 4]) if d < 3 else R.choice([2, 3, 3]) if d < 5 else R.choice([2, 2, 3])
    for j in range(nc):
        aci = R.uniform(.35, .85) if d > 0 else R.uniform(.25, .55)
        dz = R.uniform(0, math.tau)
        ek = yon.orthogonal().normalized()
        y = (Matrix.Rotation(dz, 3, yon) @ (Matrix.Rotation(aci, 3, ek) @ yon)).normalized()
        y.z = max(y.z, -0.15) if d < 4 else y.z - 0.08
        buyu(p, y, uz*R.uniform(.6, .76), r*R.uniform(.55, .7), d+1)

# gövde: 2,3 m düz, sonra taç
tepe = dal(Vector((0, 0, 0)), Vector((0.03, 0, 1)), 2.3, 0.21, 0.17, 10)
for j in range(3):
    a = j/3*math.tau + R.uniform(-.3, .3)
    y = Vector((math.cos(a)*.45, math.sin(a)*.45, 1)).normalized()
    buyu(tepe, y, 2.4, 0.13, 1)
buyu(tepe, Vector((0, 0, 1)), 2.2, 0.12, 1)
me = bpy.data.meshes.new('agac'); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new('agac', me); sc.collection.objects.link(ob)
for p in me.polygons: p.use_smooth = True

kab = bpy.data.materials.new('kabuk'); kab.use_nodes = True
nt = kab.node_tree; bs = nt.nodes['Principled BSDF']
noi = nt.nodes.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value = 40
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (.045, .038, .032, 1); ramp.color_ramp.elements[1].color = (.17, .15, .13, 1)
nt.links.new(noi.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value = .9
me.materials.append(kab)

# kuru kahve yapraklar (meşede kışın dalda kalanlar)
yp = bpy.data.materials.new('kuru'); yp.use_nodes = True
b2 = yp.node_tree.nodes['Principled BSDF']; b2.inputs['Base Color'].default_value = (.34, .17, .07, 1); b2.inputs['Roughness'].default_value = .8
for p in yapraklar:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=R.uniform(.05, .09), location=p)
    o = bpy.context.active_object; o.scale = (1, .5, .8); o.data.materials.append(yp)

# ışık ve kamera: yandan dik izdüşüm
sun = bpy.data.objects.new('gunes', bpy.data.lights.new('gunes', 'SUN')); sun.data.energy = 3.2
sun.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(sun)
w = bpy.data.worlds.new('dunya'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.62, .64, .67, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = .9; sc.world = w
bpy.context.view_layer.update()
xs = [ (ob.matrix_world @ v.co) for v in me.vertices ]
zmax = max(v.z for v in xs); xmin = min(v.x for v in xs); xmax = max(v.x for v in xs)
cam = bpy.data.objects.new('kam', bpy.data.cameras.new('kam')); cam.data.type = 'ORTHO'
SC = max(zmax*1.02, (xmax-xmin)*1.05/(W/H)); cam.data.ortho_scale = SC; sc.collection.objects.link(cam); sc.camera = cam
cam.location = ((xmin+xmax)/2, -30, SC/2); cam.rotation_euler = (math.radians(90), 0, 0)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
sc.render.film_transparent = True; sc.render.resolution_x = W; sc.render.resolution_y = H
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
png = OUT.rsplit('.', 1)[0] + '.png'; sc.render.filepath = png
bpy.ops.render.render(write_still=True)
print('oran', W/H, 'kart_boyu', SC, 'yukseklik', zmax, 'genislik', xmax-xmin, 'yaprak', len(yapraklar))
