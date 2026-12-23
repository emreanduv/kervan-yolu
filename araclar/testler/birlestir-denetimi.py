#!/usr/bin/env python3
"""Tır ve dorse parça birleştirme denetimi (22 Aralık 2026, js/birlestir.js). Aynı gruptaki aynı malzemeli sabit parçalar tek ağda çizilir;
asıl parçalar yerinde kalır, yalnız çizimden katmanla çekilir.
B1 görüntü aynı: birleştirme açık ve kapalı aynı karede çizilir, farklı piksel ≤ %0,3 (yük türleri, kabin içi, gece).
B2 üçgen sayısı aynı (bir şey düşmedi; birleşik ağın tek sınır küresi ekran dışındaki küçük parçayı elemeyebilir: fark ≤ %1; kabin içinde kamera tırın içindeyken en çok ≈%0,8 görüldü), çizim çağrısı azalır.
B3 asıl parçanın visible'ı değişince birleşik ağ yeniden kurulur, görüntü birleştirme kapalıyla aynı.
B4 yanıp sönen / kayan parça (5 sn'de üç değişim) birleştirmeden çıkar, katmanı geri gelir ve kendi yerinde çizilir.
B5 asıl parçalar visible kalır (çarpışma, kabin, model yükleyicileri ona bakar); birleşik ağ geçirgen.
B6 sayfa hatası yok.
Kullanım: python3 araclar/testler/birlestir-denetimi.py [bölge]   (DENETIM_URL=http://…/index.html: Blender modelleri yüklenmiş hâliyle)"""
import sys,os
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
BOLGE=sys.argv[1] if len(sys.argv)>1 else 'marmara'
HATA=[]
def yaz(ad,ok,ek=''):
  print(('OK  ' if ok else 'HATA')+' '+ad+' '+str(ek))
  if not ok: HATA.append(ad)
# aynı durumda birleştirme açık ve kapalı çizilir; piksel farkı, çağrı ve üçgen sayısı
KARSI="""()=>{const gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
 function ciz(){renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
  const r={px,calls:renderer.info.render.calls,tri:renderer.info.render.triangles};renderer.info.autoReset=true;return r}
 BIRLESTIR.ac();BIRLESTIR.zorla();const a=ciz();BIRLESTIR.kapat();const b=ciz();BIRLESTIR.ac();BIRLESTIR.zorla();
 let fark=0;for(let i=0;i<a.px.length;i+=4){if(Math.abs(a.px[i]-b.px[i])+Math.abs(a.px[i+1]-b.px[i+1])+Math.abs(a.px[i+2]-b.px[i+2])>24)fark++}
 let uye=0,ag=0;BIRLESTIR.liste().forEach(P=>{for(const k of P.kumeler)if(k.mesh){ag++;uye+=k.L.length}});
 return {fark:+(100*fark/(W*H)).toFixed(3),acik:a.calls,kapali:b.calls,triA:a.tri,triK:b.tri,ag,uye}}"""
def karsilastir(pg,ad,azalma=True):
  r=pg.evaluate(KARSI)
  yaz(ad+': görüntü aynı (fark ≤ %0,3)',r['fark']<=0.3,r)
  yaz(ad+': üçgen aynı (≤ %1)'+(', çağrı azalır' if azalma else ''),abs(r['triA']-r['triK'])<=r['triK']*0.01 and r['triA']>=r['triK'] and (not azalma or r['acik']<r['kapali']),'')
  return r
def kur(pg,n):
  pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(6000)
  pg.wait_for_function("()=>phase==='drive'",timeout=60000);pg.wait_for_timeout(1500)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
  pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(KOK+'?bolge='+BOLGE);pg.wait_for_timeout(1000)
  try: pg.click('#lang .btn[data-lang=tr]',timeout=3000)
  except Exception: pass
  pg.evaluate("()=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('free')}")
  pg.wait_for_function("()=>phase==='drive'",timeout=60000);pg.wait_for_timeout(4000)
  karsilastir(pg,'serbest sürüş')
  # her yük türü bir kez (bölgedeki ilk kariyer seferi)
  turler={}
  for n in range(1,400):
    j=pg.evaluate(f"(()=>{{const j=sefer({n});return [j.reg,j.type]}})()")
    if j[0]==BOLGE and j[1] not in turler: turler[j[1]]=n
    if len(turler)>=6: break
  for t,n in turler.items():
    kur(pg,n);karsilastir(pg,'yük '+t)
  # kabin içi ve gece (son seferde)
  pg.evaluate("()=>{camMode=1;updCamera&&updCamera(0.016)}");pg.wait_for_timeout(1500);karsilastir(pg,'kabin içi',azalma=False)
  pg.evaluate("()=>{camMode=0}");pg.evaluate("setTOD('gece')");pg.wait_for_timeout(1500);karsilastir(pg,'gece')
  pg.evaluate("setTOD('ogle')")
  # B3: bir üyenin görünürlüğü değişir
  r=pg.evaluate("""()=>{let k=null;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(!k&&q.mesh&&q.L.length>2)k=q});if(!k)return null;
    const o=k.L[1];o.visible=false;BIRLESTIR.zorla();const yeni=[];BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(q.L.includes(o))yeni.push(q)});
    const kumede=yeni.length===1,mask=o.layers.mask;return {o:o.uuid,kumede,mask,uye:k.L.length}}""")
  yaz('B3 visible değişince yeniden kurulur, asıl parça kümede kalır',r and r['kumede'] and r['mask']==0,r)
  karsilastir(pg,'B3 gizli parçayla',azalma=False)
  pg.evaluate("""(u)=>{scene.traverse(o=>{if(o.uuid===u)o.visible=true});BIRLESTIR.zorla()}""",r['o'] if r else '')
  # B4: yanıp sönen parça (aynı karede üç değişim)
  r=pg.evaluate("""()=>{let k=null;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(!k&&q.mesh&&q.L.length>2)k=q});if(!k)return null;const o=k.L[0];
    for(let i=0;i<3;i++){o.position.y+=(i%2?-0.3:0.3);BIRLESTIR.zorla()}let kumede=false;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(q.L.includes(o))kumede=true});
    return {oynak:!!o.userData.birOynak,kumede,mask:o.layers.mask,y:o.position.y}}""")
  yaz('B4 oynak parça birleştirmeden çıkar, katmanı geri gelir',r and r['oynak'] and not r['kumede'] and r['mask']==1,r)
  karsilastir(pg,'B4 oynak parçayla')
  # B5: asıl parçaların visible'ı birleştirmeyle değişmez (kapalıyken alınan görüntüyle karşılaştırılır), birleşik ağ geçirgen
  r=pg.evaluate("""()=>{BIRLESTIR.kapat();const once=new Map();for(const g of [truck.g,trailer.g])g.traverse(o=>{if(o.isMesh)once.set(o,o.visible)});BIRLESTIR.ac();BIRLESTIR.zorla();
    let degisen=0,uye=0,gec=0,ag=0;once.forEach((v,o)=>{if(o.visible!==v)degisen++});BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler){if(q.mesh){ag++;if(q.mesh.userData.gecirgen)gec++}uye+=q.L.length}});return {uye,degisen,ag,gec}}""")
  yaz('B5 asıl parçaların visible\'ı değişmez, birleşik ağ geçirgen',r['uye']>0 and r['degisen']==0 and r['gec']==r['ag'],r)
  # B7: yeniden kurulan ağ aynı karede doğru dünya matrisiyle çizilir (renderer dünya matrislerini onBeforeRender'dan önce günceller)
  r=pg.evaluate("""()=>{let k=null;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(!k&&q.mesh&&q.L.length>2)k=q});if(!k)return null;const o=k.L[k.L.length-1];delete o.userData.birDegisZ;
    let kok=o;while(kok.parent&&kok.parent!==scene)kok=kok.parent;kok.position.x+=50;scene.updateMatrixWorld();o.visible=false;BIRLESTIR.zorla();let m=null;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(q.L.includes(o))m=q.mesh});
    const par=m.parent;let f=0;for(let i=0;i<16;i++)f=Math.max(f,Math.abs(m.matrixWorld.elements[i]-par.matrixWorld.elements[i]));o.visible=true;kok.position.x-=50;scene.updateMatrixWorld();BIRLESTIR.zorla();
    return {fark:f,x:+par.matrixWorld.elements[12].toFixed(1)}}""")
  yaz('B7 yeni birleşik ağın dünya matrisi ilk karede doğru',r and r['fark']<1e-6,r)
  # B8: seyrek değişim (5 sn'den aralıklı üç değişim) parçayı oynak yapmaz
  r=pg.evaluate("""()=>{const _n=performance.now;let t=_n.call(performance);performance.now=()=>t;let k=null;BIRLESTIR.liste().forEach(P=>{for(const q of P.kumeler)if(!k&&q.mesh&&q.L.length>2)k=q});
    if(!k){performance.now=_n;return null}const o=k.L[k.L.length-2];delete o.userData.birDegisZ;for(let i=0;i<3;i++){t+=4000;o.position.y+=(i%2?-0.01:0.01);BIRLESTIR.zorla()}const sonuc=!o.userData.birOynak;performance.now=_n;return {seyrekKalir:sonuc}}""")
  yaz('B8 1., 5., 9. sn değişen parça oynak sayılmaz',r and r['seyrekKalir'],r)
  yaz('B6 sayfa hatası yok',not errs,errs[:3])
  b.close()
print('HATA' if HATA else 'TAMAM',HATA)
sys.exit(1 if HATA else 0)
