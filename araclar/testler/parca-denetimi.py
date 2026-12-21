# Parça parça çizim denetimi (20 Aralık 2026, js/parca.js): yol kenarı dikmeleri, sokak lambaları ve Hatay bahçesi parçalara bölünür,
# uzak ya da görüş dışı parça çizilmez. Denetlenen: (1) örnek sayısı bölünmeden önceyle aynı (YOLKENARI.son.dikme = parçaların toplamı),
# (2) tırın önündeki 150 m içindeki her dikme görünür bir parçada, (3) kameradan 2 km uzaktaki parçalar gizli, (4) Trakya'da karede
# çizilen üçgen 450 binin altında (önce ≈707 bin), (5) gece yakın lamba ışık havuzu görünür, gündüz gizli, (6) Hatay'da portakal ve ağaç
# sayısı korunur, (7) Bolu ormanı: ağaç sayısı korunur, uzakta az üçgenli tepe, yakında tam, çizilmeyen gövde katı kalır, karede üçgen < 400 bin, (8) çizilmeyen parça çarpışma denetiminde (kdGorunur) görünür sayılır, katılık değişmez (gizleme visible değil katman), (9) sayfa hatası yok.
import asyncio,sys,os
from playwright.async_api import async_playwright
K='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
HATA=[]
def yaz(ad,ok,ek=''):
  print(('OK  ' if ok else 'HATA')+' '+ad+' '+str(ek))
  if not ok: HATA.append(ad)
async def ac(b,r):
  pg=await b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(K+'?bolge='+r);await pg.wait_for_timeout(800)
  try: await pg.click('#lang .btn[data-lang=tr]',timeout=3000)
  except Exception: pass
  await pg.evaluate("()=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('free')}")
  await pg.wait_for_function("()=>phase==='drive'",timeout=60000);await pg.wait_for_timeout(2500)
  return pg,errs
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg,errs=await ac(b,'trakya')
    r=await pg.evaluate("""()=>{const L=PARCACIZ.liste();const dk=L.filter(q=>q.m.userData.yolKenari&&q.m.userData.ince&&q.m.geometry.type==='ExtrudeGeometry');
      const top=dk.reduce((a,q)=>a+q.m.count,0);renderer.render(scene,camera);
      const M=new THREE.Matrix4(),v=new THREE.Vector3(),c=camera.position;let yakin=0,yakinGizli=0;
      const ileri=new THREE.Vector3();camera.getWorldDirection(ileri);
      for(const q of dk)for(let k=0;k<q.m.count;k++){q.m.getMatrixAt(k,M);v.setFromMatrixPosition(M);const d=v.distanceTo(c);const on=v.clone().sub(c).dot(ileri)>0;if(d<150&&on){yakin++;if(!q.m.layers.mask)yakinGizli++}}
      const uzak=L.filter(q=>Math.hypot(q.x-c.x,q.z-c.z)>2000);const uzakGor=uzak.filter(q=>q.m.layers.mask).length;const uzakVis=uzak.every(q=>q.m.visible);
      let tri=0;renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);tri=renderer.info.render.triangles;renderer.info.autoReset=true;
      return {son:YOLKENARI.son.dikme,top,parca:dk.length,yakin,yakinGizli,uzak:uzak.length,uzakGor,uzakVis,tri}}""")
    yaz('dikme sayısı korunur',r['son']==r['top'] and r['top']>1000,r)
    yaz('önde 150 m içindeki dikmeler görünür',r['yakin']>0 and r['yakinGizli']==0)
    yaz('2 km ötesi parça çizilmez (katman), visible dokunulmaz',r['uzak']>0 and r['uzakGor']==0 and r['uzakVis'])
    yaz('karede üçgen < 450 bin',r['tri']<450000,r['tri'])
    g=await pg.evaluate("""()=>{const L=PARCACIZ.liste().filter(q=>q.m.material&&q.m.material.blending===THREE.AdditiveBlending&&q.m.userData.yolKenari);if(!L.length)return null;
      const c=camera.position;const q=L.reduce((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)<Math.hypot(b.x-c.x,b.z-c.z)?a:b);
      const yer=new THREE.Vector3(q.x,q.y+40,q.z+60);camera.position.copy(yer);camera.lookAt(q.x,q.y,q.z);camera.updateMatrixWorld();
      setTOD('gece');PARCACIZ.guncelle(camera);const gece=!!q.m.layers.mask;setTOD('ogle');PARCACIZ.guncelle(camera);const gun=!!q.m.layers.mask;return {gece,gun}}""")
    if g is None: print('BİLGİ Trakya rotasında kasaba lambası yok, ışık havuzu denetimi atlandı')
    else: yaz('ışık havuzu gece görünür, gündüz gizli',g['gece'] and not g['gun'],g)
    yaz('Trakya sayfa hatası yok',not errs,errs[:2]);await pg.close()
    pg,errs=await ac(b,'hatay')
    h=await pg.evaluate("""()=>{const L=PARCACIZ.liste();const por=L.filter(q=>q.m.material.color&&q.m.material.color.getHex()===0xf08a1a).reduce((a,q)=>a+q.m.count,0);
      const Y=L.filter(q=>q.m.geometry.parameters&&q.m.geometry.parameters.radius===1.5);const yap=Y.reduce((a,q)=>a+q.m.count,0);
      /* çarpışma: aynı ağaç tepesi çizilirken ve çizilmezken (kamera 5 km ötede) katı mı */const M=new THREE.Matrix4(),v=new THREE.Vector3();let q=null;for(const y of Y){for(let k=0;k<y.m.count&&!q;k++){y.m.getMatrixAt(k,M);if(Math.abs(M.determinant())>1e-6){v.setFromMatrixPosition(M).applyMatrix4(y.m.matrixWorld);q=y}}if(q)break}
      const cam=camera.clone();cam.position.set(v.x,v.y+30,v.z+40);cam.lookAt(v);cam.updateMatrixWorld();PARCACIZ.guncelle(cam);const ciz1=!!q.m.layers.mask,k1=!!katiDunyaVar(v.x,v.y,v.z);
      cam.position.set(v.x+5000,v.y+30,v.z+5000);cam.updateMatrixWorld();PARCACIZ.guncelle(cam);const ciz2=!!q.m.layers.mask,k2=!!katiDunyaVar(v.x,v.y,v.z),kg=kdGorunur(q.m);PARCACIZ.guncelle(camera);
      return {por,yap,ciz1,ciz2,k1,k2,kg}}""")
    yaz('Hatay bahçesi korunur (meyve = 4 × ağaç)',h['yap']>100 and h['por']==4*h['yap'],h)
    yaz('çizilmeyen parça çarpışmada görünür sayılır (kdGorunur), katılık değişmez',h['ciz1'] and not h['ciz2'] and h['kg'] and h['k1']==h['k2'],h)
    yaz('Hatay sayfa hatası yok',not errs,errs[:2]);await pg.close()
    pg,errs=await ac(b,'bolu')
    o=await pg.evaluate("""()=>{renderer.render(scene,camera);
      /* asıl ağlar (parcaAsil) hiç çizilmez, örnek sayısı onlardan bölünen parçaların toplamına eşit */let asil=0,asilCiz=0,asilN=0;const MT=new Set();scene.traverse(x=>{if(x.userData&&x.userData.parcaAsil){asil++;asilN+=x.count;MT.add(x.material);if(x.layers.mask)asilCiz++}});
      const L=PARCACIZ.liste().filter(q=>MT.has(q.m.material));
      const top=L.reduce((a,q)=>a+q.m.count,0);const c=camera.position;let uzakLod=0,uzakTam=0,yakinLod=0;
      for(const q of L){if(!q.lod||!q.m.layers.mask)continue;const d=Math.hypot(q.x-c.x,q.z-c.z);if(d-q.r>q.lod.m+5){q.m.geometry===q.lod.geo?uzakLod++:uzakTam++}if(d+q.r<q.lod.m-5&&q.m.geometry===q.lod.geo)yakinLod++}
      /* gövde katılığı: bir gövde parçası çizilirken ve çizilmezken katiDunyaVar aynı */const G=L.filter(q=>q.m.geometry.type==='CylinderGeometry');let gv=null;
      const M=new THREE.Matrix4(),v=new THREE.Vector3();outer:for(const q of G)for(let k=0;k<q.m.count;k++){q.m.getMatrixAt(k,M);if(Math.abs(M.determinant())<1e-6)continue;v.setFromMatrixPosition(M);if(katiDunyaVar(v.x,v.y,v.z)){gv=q;break outer}}
      let k1=null,k2=null,ciz2=null,ciz1=null;if(gv){const cam=camera.clone();cam.position.set(v.x,v.y+30,v.z+40);cam.lookAt(v);cam.updateMatrixWorld();PARCACIZ.guncelle(cam);ciz1=!!gv.m.layers.mask;k1=!!katiDunyaVar(v.x,v.y,v.z);cam.position.set(v.x+6000,v.y+30,v.z+6000);cam.updateMatrixWorld();PARCACIZ.guncelle(cam);ciz2=!!gv.m.layers.mask;k2=!!katiDunyaVar(v.x,v.y,v.z);PARCACIZ.guncelle(camera)}
      let tri=0;renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);tri=renderer.info.render.triangles;renderer.info.autoReset=true;
      return {parca:L.length,top,asil,asilN,asilCiz,uzakLod,uzakTam,yakinLod,k1,k2,ciz1,ciz2,tri}}""")
    yaz('Bolu ormanı parçalandı, ağaç sayısı korunur',o['parca']>20 and o['top']==o['asilN'] and o['asilCiz']==0,o)
    yaz('uzakta az üçgenli tepe, yakında tam',o['uzakLod']>0 and o['uzakTam']==0 and o['yakinLod']==0)
    yaz('çizilmeyen gövde katı kalır (katiDunyaVar)',o['ciz1'] is True and o['k1'] is True and o['ciz2'] is False and o['k2'] is True,{k:o[k] for k in ('ciz1','k1','ciz2','k2')})
    yaz('Bolu karede üçgen < 400 bin',o['tri']<400000,o['tri'])
    d=await pg.evaluate("""()=>{/* merkezi kayık geometri, örnek 90° döndürülmüş: küre gerçek yere oturmalı */
      const g=new THREE.BoxGeometry(2,2,2);g.translate(20,0,0);const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial(),1);
      const M=new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(0,0,0);im.setMatrixAt(0,M);scene.add(im);const[m]=PARCACIZ.bol(im,{gor:500});
      const q=PARCACIZ.liste().find(x=>x.m===m);const ok=Math.hypot(q.x-0,q.z-(-20))<0.01;scene.remove(m);return {ok,x:q.x,z:q.z}}""")
    yaz('döndürülmüş örneğin küresi gerçek yerinde',d['ok'],d)
    s2=await pg.evaluate("""()=>{/* güneş alçak: görüş dışında kalan ama gölgesi görünen yere düşen ağaç parçası çizilir (gölge geçişi) */
      const Lq=PARCACIZ.liste().filter(q=>q.m.castShadow&&q.h>4);if(!Lq.length||!renderer.shadowMap.enabled)return null;const q=Lq[0];
      const sp=sun.position.clone(),tp=sun.target.position.clone();
      sun.target.position.set(q.x,q.y,q.z);sun.position.set(q.x+300,q.y+60,q.z);sun.target.updateMatrixWorld();
      const cam=camera.clone();/* kamera, gölgenin düştüğü yere (güneşin karşısı) bakar; ağaç kadraj dışında */
      const gx=q.x-(q.r+40),gz=q.z;cam.position.set(gx-30,q.y+25,gz);cam.lookAt(gx-60,q.y,gz);cam.updateMatrixWorld();
      PARCACIZ.guncelle(cam);const on=!!q.m.layers.mask;sun.position.copy(sp);sun.target.position.copy(tp);sun.target.updateMatrixWorld();PARCACIZ.guncelle(camera);return {on,h:q.h,r:q.r}}""")
    if s2 is None: print('BİLGİ gölge açık değil, gölge payı denetimi atlandı')
    else: yaz('alçak güneşte gölgesi görünen parça çizilir',s2['on'],s2)
    yaz('Bolu sayfa hatası yok',not errs,errs[:2]);await pg.close()
    await b.close()
  print('HATA',HATA);sys.exit(1 if HATA else 0)
asyncio.run(main())
