# Kervan Yolu uygulama simgesi (gerçek görsel kuralı G153): oyunun kendi tır ve dorse modelleri (www/model/*.glb), kanat yükü, gün batımı, arkada rüzgâr türbinleri.
# Çalıştırma: SR=20 python3 araclar/ikon/sahne.py -- cikti.png 1600 64   (pip bpy; glb dosyaları /tmp/ikon altına kopyalanır), sonra 1600 px görüntüden (422,225) köşeli 1031 px kare kırpılır ve 1024 px yapılır.
import bpy, bmesh, math, sys, mathutils
from math import radians as R
OUT=sys.argv[sys.argv.index('--')+1]; RES=int(sys.argv[sys.argv.index('--')+2]); SMP=int(sys.argv[sys.argv.index('--')+3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def imp(f):
    bpy.ops.import_scene.gltf(filepath=f'/tmp/ikon/{f}.glb'); return {o.name:o for o in bpy.context.selected_objects}
t=imp('tir'); d=imp('dorse')
# dorse arka boji ve tekerler
d['dorse_arka'].location.y-=10.6
tek=d['dorse_teker']
for i,yy in enumerate((-11.9,-10.6,-9.3)):
    for s in (-1,1):
        o=tek if (i==0 and s==1) else tek.copy(); 
        if o is not tek: o.data=tek.data; sc.collection.objects.link(o)
        o.location=(s*1.02,yy,0.51); o.rotation_euler=(0,0,0 if s>0 else math.pi)
def M(ad,renk,purz=.5,metal=0.,emis=None,es=0):
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*renk,1); b.inputs['Roughness'].default_value=purz; b.inputs['Metallic'].default_value=metal
    if emis: b.inputs['Emission Color'].default_value=(*emis,1); b.inputs['Emission Strength'].default_value=es
    return m
# kanat: kök silindir → kanat profili → ince uç
bm=bmesh.new(); N=28; kes=[]
L=58.; y0=0.6
for k in range(41):
    u=k/40; y=y0-u*L
    if u<.06: c,th=1.45,1.45
    elif u<.22: a=(u-.06)/.16; c=1.45+a*(2.1-1.45); th=1.45-a*(1.45-.75)
    else: a=(u-.22)/.78; c=2.1*(1-a)+.35*a; th=.75*(1-a)+.08*a
    ring=[]
    for j in range(N):
        f=2*math.pi*j/N; x=c*math.cos(f); z=th*math.sin(f)*(1.0 if math.sin(f)>0 else .7)
        ring.append(bm.verts.new((x,y,3.15+z+u*0.6)))
    kes.append(ring)
for a,b in zip(kes,kes[1:]):
    for j in range(N): bm.faces.new((a[j],a[(j+1)%N],b[(j+1)%N],b[j]))
bm.faces.new(kes[0][::-1]); bm.faces.new(kes[-1])
me=bpy.data.meshes.new('kanat'); bm.to_mesh(me); kn=bpy.data.objects.new('kanat',me); sc.collection.objects.link(kn)
for p in me.polygons: p.use_smooth=True
kn.data.materials.append(M('kanat',(0.86,0.87,0.86),.38))
# kırmızı-beyaz uç levhası
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,y0-L+.2,3.8)); lv=bpy.context.object; lv.scale=(1.2,1,.6); lv.rotation_euler=(R(90),0,0)
lv.data.materials.append(M('levha',(0.7,0.02,0.02),.5))
# yol ve arazi
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-20,0)); y=bpy.context.object; y.scale=(9,400,1)
ya=M('asfalt',(0.035,0.035,0.037),.85); y.data.materials.append(ya)
bpy.ops.mesh.primitive_plane_add(size=1,location=(-2.2,-20,0.005)); c=bpy.context.object; c.scale=(.14,400,1); c.data.materials.append(M('cizgi',(0.8,0.78,0.7),.6))
bpy.ops.mesh.primitive_plane_add(size=2000,location=(0,0,-0.02)); g=bpy.context.object
gm=M('cayir',(0.20,0.15,0.06),.95); g.data.materials.append(gm)
nt=gm.node_tree; nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=0.05
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.13,0.12,0.05,1); cr.color_ramp.elements[1].color=(0.30,0.20,0.07,1)
nt.links.new(nz.outputs['Fac'],cr.inputs['Fac']); nt.links.new(cr.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color'])
# uzak tepeler
for i,(x,yy,r,h) in enumerate([(-260,-700,420,90),(180,-820,520,130),(520,-600,300,70),(-600,-500,380,110)]):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(x,yy,-h*0.35)); o=bpy.context.object; o.scale=(r,r*.6,h); o.data.materials.append(gm)
    bpy.ops.object.shade_smooth()
# uzak rüzgâr türbinleri (sırtta)
tm=M('turbin',(0.85,0.85,0.86),.4)
def turbin(x,yy,zb,s,a):
    bpy.ops.mesh.primitive_cylinder_add(radius=1.6*s,depth=80*s,location=(x,yy,zb+40*s)); o=bpy.context.object; o.data.materials.append(tm)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,yy+3*s,zb+81*s)); n=bpy.context.object; n.scale=(3*s,9*s,3*s); n.data.materials.append(tm)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=2.4*s,location=(x,yy+8*s,zb+81*s)); bpy.context.object.data.materials.append(tm)
    for k in range(3):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
        for v in bm.verts:
            v.co.x*=1.6*s*(0.35 if v.co.z>0 else 1); v.co.y*=.4*s; v.co.z=(v.co.z+.5)*52*s
        me=bpy.data.meshes.new('kb'); bm.to_mesh(me); bo=bpy.data.objects.new('kb',me); sc.collection.objects.link(bo)
        bo.location=(x,yy+8*s,zb+81*s); bo.rotation_euler=(0,R(a+120*k),0); me.materials.append(tm)
for i,(x,yy,zb,a) in enumerate([(-150,-330,18,20),(-40,-380,30,75),(75,-360,22,40),(190,-420,40,95),(320,-340,12,10)]):
    turbin(x,yy,zb,1.25,a)
# ışık: alçak gün batımı
sc.world=bpy.data.worlds.new('gok'); sc.world.use_nodes=True; wn=sc.world.node_tree
sky=wn.nodes.new('ShaderNodeTexSky'); sky.sky_type=[i.identifier for i in sky.bl_rna.properties['sky_type'].enum_items][0] if False else sky.sky_type
try: sky.sky_type='NISHITA'
except Exception: pass
try:
    sky.sun_elevation=R(2.6); sky.sun_rotation=R(float(__import__('os').environ.get('SR','200'))); sky.air_density=1.6
    try: sky.aerosol_density=3.5
    except Exception: pass
except Exception as e: print('sky',e)
bg=wn.nodes['Background']; bg.inputs['Strength'].default_value=0.75; wn.links.new(sky.outputs['Color'],bg.inputs['Color'])
bpy.ops.object.light_add(type='SUN',location=(0,0,50)); sun=bpy.context.object
sun.data.energy=5.5; sun.data.color=(1.0,0.66,0.38); sun.data.angle=R(1.2)
sun.rotation_euler=mathutils.Euler((R(86),0,R(float(__import__('os').environ.get('SR','200'))+180)),'XYZ')
bpy.ops.object.light_add(type='AREA',location=(9,12,6)); f=bpy.context.object; f.data.energy=900; f.data.size=8; f.data.color=(0.75,0.82,1.0)
f.rotation_euler=(mathutils.Vector((0,2,2))-f.location).to_track_quat('-Z','Y').to_euler()
# kamera
bpy.ops.object.camera_add(location=(5.6,11.8,0.85)); cam=bpy.context.object; sc.camera=cam
cam.data.lens=27; cam.data.sensor_width=36
hedef=mathutils.Vector((-0.9,-6.0,3.3)); cam.rotation_euler=(hedef-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=(hedef-cam.location).length*0.75; cam.data.dof.aperture_fstop=4.0
sc.render.engine='CYCLES'; sc.cycles.samples=SMP; sc.cycles.use_denoising=True
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except Exception: pass
sc.render.resolution_x=sc.render.resolution_y=RES; sc.render.film_transparent=False
sc.view_settings.view_transform='AgX'; 
try: sc.view_settings.look='AgX - Punchy'
except Exception: pass
sc.render.image_settings.file_format='PNG'; sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
