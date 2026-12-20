# Parça parça çizim denetimi (20 Aralık 2026, js/parca.js): yol kenarı dikmeleri, sokak lambaları ve Hatay bahçesi parçalara bölünür,
# uzak ya da görüş dışı parça çizilmez. Denetlenen: (1) örnek sayısı bölünmeden önceyle aynı (YOLKENARI.son.dikme = parçaların toplamı),
# (2) tırın önündeki 150 m içindeki her dikme görünür bir parçada, (3) kameradan 2 km uzaktaki parçalar gizli, (4) Trakya'da karede
# çizilen üçgen 450 binin altında (önce ≈707 bin), (5) gece yakın lamba ışık havuzu görünür, gündüz gizli, (6) Hatay'da portakal ve ağaç
# sayısı korunur, (7) çizilmeyen parça çarpışma denetiminde (kdGorunur) görünür sayılır, katılık değişmez (gizleme visible değil katman), (8) sayfa hatası yok.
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
    r=await pg.evaluate("""()=>{const L=PARCA.liste();const dk=L.filter(q=>q.m.userData.yolKenari&&q.m.userData.ince&&q.m.geometry.type==='ExtrudeGeometry');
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
    g=await pg.evaluate("""()=>{const L=PARCA.liste().filter(q=>q.m.material&&q.m.material.blending===THREE.AdditiveBlending&&q.m.userData.yolKenari);if(!L.length)return null;
      const c=camera.position;const q=L.reduce((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)<Math.hypot(b.x-c.x,b.z-c.z)?a:b);
      const yer=new THREE.Vector3(q.x,q.y+40,q.z+60);camera.position.copy(yer);camera.lookAt(q.x,q.y,q.z);camera.updateMatrixWorld();
      setTOD('gece');PARCA.guncelle(camera);const gece=!!q.m.layers.mask;setTOD('ogle');PARCA.guncelle(camera);const gun=!!q.m.layers.mask;return {gece,gun}}""")
    if g is None: print('BİLGİ Trakya rotasında kasaba lambası yok, ışık havuzu denetimi atlandı')
    else: yaz('ışık havuzu gece görünür, gündüz gizli',g['gece'] and not g['gun'],g)
    yaz('Trakya sayfa hatası yok',not errs,errs[:2]);await pg.close()
    pg,errs=await ac(b,'hatay')
    h=await pg.evaluate("""()=>{const L=PARCA.liste();const por=L.filter(q=>q.m.material.color&&q.m.material.color.getHex()===0xf08a1a).reduce((a,q)=>a+q.m.count,0);
      const Y=L.filter(q=>q.m.geometry.parameters&&q.m.geometry.parameters.radius===1.5);const yap=Y.reduce((a,q)=>a+q.m.count,0);
      /* çarpışma: aynı ağaç tepesi çizilirken ve çizilmezken (kamera 5 km ötede) katı mı */const M=new THREE.Matrix4(),v=new THREE.Vector3();let q=null;for(const y of Y){for(let k=0;k<y.m.count&&!q;k++){y.m.getMatrixAt(k,M);if(Math.abs(M.determinant())>1e-6){v.setFromMatrixPosition(M).applyMatrix4(y.m.matrixWorld);q=y}}if(q)break}
      const cam=camera.clone();cam.position.set(v.x,v.y+30,v.z+40);cam.lookAt(v);cam.updateMatrixWorld();PARCA.guncelle(cam);const ciz1=!!q.m.layers.mask,k1=!!katiDunyaVar(v.x,v.y,v.z);
      cam.position.set(v.x+5000,v.y+30,v.z+5000);cam.updateMatrixWorld();PARCA.guncelle(cam);const ciz2=!!q.m.layers.mask,k2=!!katiDunyaVar(v.x,v.y,v.z),kg=kdGorunur(q.m);PARCA.guncelle(camera);
      return {por,yap,ciz1,ciz2,k1,k2,kg}}""")
    yaz('Hatay bahçesi korunur (meyve = 4 × ağaç)',h['yap']>100 and h['por']==4*h['yap'],h)
    yaz('çizilmeyen parça çarpışmada görünür sayılır (kdGorunur), katılık değişmez',h['ciz1'] and not h['ciz2'] and h['kg'] and h['k1']==h['k2'],h)
    yaz('Hatay sayfa hatası yok',not errs,errs[:2]);await pg.close()
    await b.close()
  print('HATA',HATA);sys.exit(1 if HATA else 0)
asyncio.run(main())
