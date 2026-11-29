# Kazanım denetimi (Emre'nin "Kazanımlar korunur" kuralı, 29 Kasım 2026): 1.1.7'deki eski haritalarda doğru çalışan her özellik yeni gerçek
# rotalı sekiz bölgede de aynı doğrulukla çalışır. Her bölgede her kazanım için sayısal sonuç yazılır; ayrıca telefon ölçüsünde (390x844) 6 kare
# ekran görüntüsü /tmp/kazanim/<bolge>-*.png'ye kaydedilir (gözle bakmak için).
#  K1 liman çıkış kapısı: bariyer kolu iner­ken yolun iki şeridini de tam kapatır (her şerit noktasına 0,6 m'den yakın), kalkınca diktir (uç ≥ 8 m yukarıda);
#     gümrük kanopisi yolun üstündedir.
#  K2 karşı şerit uyarısı yalnız gerçekten karşı şeritteyken: tır kendi şeridinde dururken (gümrük, kapı, yol boyu) karşıdan gelen araç uyarı vermez;
#     tır karşı şeritteyse verir.
#  K3 trafik: aynı yönde giden iki araç birbirine 7 m'den (merkezden merkeze) yaklaşmaz, iki araç iç içe girmez.
#  K4 binalar ve tesis yapıları araziye oturur: duvar altı hiçbir köşede toprağın 0,15 m'den fazla içinde değildir; altı havada kalan köşe kaide ile
#     kapanır (kaide altı her köşede toprağın altındadır).
#  K5 ağaç, direk, levha gibi ince uzun nesneler zemine oturur (tabanı toprağın 0,4 m içinde ile 0,15 m üstü arasında).
#  K6 deniz/göl: su yüzeyi yalnız kıyı/deniz karolarında; yüklü arazinin ötesine taşan ufuk "duvarı" yok.
#  K7 kamera örtüsü: yarı saydam yapılan hiçbir yüzey ekranın %20'sinden fazlasını kaplamaz (yakın/dev olan gizlenir).
#  K8 tesisler ve düzenler var ve yerinde: akaryakıt + dinlenme, kantar, cepler, tabelalar, etüt engelleri, eskort/polis, hemzemin geçit (varsa).
import os,sys,json
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya').split(',')
FOTO=os.environ.get('KAZANIM_FOTO','/tmp/kazanim');os.makedirs(FOTO,exist_ok=True)
J=r"""(async()=>{const uyu=ms=>new Promise(r=>setTimeout(r,ms));const R={};const ds=ROADLEN/(NS-1);
 /* K1 kapı */
 {const a=PORTOPS.arm,gi=PORTOPS.gi;const o0=a.rotation.z;a.rotation.z=0;a.updateMatrixWorld(true);const P=[];for(let k=0;k<=20;k++)P.push(new THREE.Vector3(-9.9*k/20,0,0).applyMatrix4(a.matrixWorld));
  const ac=[];for(const o of[-LANE-1.2,-LANE,-LANE+1.2,LANE-1.2,LANE,LANE+1.2]){const s=sideAt(gi,o);let bd=1e9;for(const p of P)bd=Math.min(bd,Math.hypot(p.x-s.x,p.z-s.z));ac.push(+bd.toFixed(2))}
  a.rotation.z=-1.45;a.updateMatrixWorld(true);const u0=new THREE.Vector3(0,0,0).applyMatrix4(a.matrixWorld),u1=new THREE.Vector3(-9.9,0,0).applyMatrix4(a.matrixWorld);a.rotation.z=o0;a.updateMatrixWorld(true);
  const cv=PORTOPS.can;const cw=new THREE.Vector3();cv.getWorldPosition(cw);const cs=sideAt(PORTOPS.ci,0);
  R.K1={kapali_en_uzak:Math.max(...ac),acik_yukselik:+(u1.y-u0.y).toFixed(1),kanopi_yoldan:+Math.hypot(cw.x-cs.x,cw.z-cs.z).toFixed(1)};
  R.K1.ok=R.K1.kapali_en_uzak<.6&&R.K1.acik_yukselik>=8&&R.K1.kanopi_yoldan<1.5}
 /* K2 karşı şerit uyarısı */
 {let say=0;const _t=toast;toast=function(m){if(m===T('t_oncoming'))say++;return _t.apply(this,arguments)};const v=truck.v;const sav={x:v.x,z:v.z,h:v.h,s:v.speed};
  const dene=(i,o,yon)=>{const p=sideAt(i,o),q=sideAt(i+yon,o);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;placeVehicles(0);G.ri=i;
   for(const c of TRAF){c.on=false;c.g.visible=false}const c=TRAF.find(c=>c.type==='oto')||TRAF[0];c.on=true;c.g.visible=true;c.i=i+yon*45;c.dir=-yon;c.off=-LANE*yon;c.cur=c.spd=8;c.yield=false;c.vir=undefined;c.brake=false;c.honk=0;c.hit=0;c.crashT=0;c.ayni=0;c.cift=0;c.izle=false;
   G.warnT=0;const s0=say;for(let k=0;k<80;k++){G.trT=1e9;trafficStep(1/20);G.warnT=0}c.on=false;c.g.visible=false;return say-s0};
  const yer=[PORTOPS.ci,PORTOPS.gi,Math.round(NS*.3),Math.round(NS*.55),Math.round(NS*.8)].map(i=>clamp(i,8,NS-60));
  const kendi=yer.map(i=>dene(i,LANE,1)).concat(yer.slice(0,3).map(i=>dene(i,1.1,1)));const karsi=dene(Math.round(NS*.55),-LANE,1);
  v.x=sav.x;v.z=sav.z;v.h=sav.h;v.speed=sav.s;toast=_t;R.K2={kendi_seritte_uyari:kendi,karsi_seritte_uyari:karsi,ok:kendi.every(n=>n===0)&&karsi>0}}
 /* K3 trafik aralığı */
 {const v=truck.v;const i=Math.round(NS*.4);const p=sideAt(i,LANE),q=sideAt(i+1,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=3;G.ri=i;for(const c of TRAF){c.on=false;c.g.visible=false}
  let mn=1e9,ust=0;for(let k=0;k<2400;k++){G.trT=k%15?G.trT:0;trafficStep(1/20);const A=TRAF.filter(c=>c.on&&!c.cift);for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){if(A[a].dir!==A[b].dir)continue;const d=A[a].g.position.distanceTo(A[b].g.position);if(d<mn)mn=d;if(d<(A[a].len+A[b].len)/2)ust++}}
  v.speed=0;for(const c of TRAF){c.on=false;c.g.visible=false}R.K3={en_yakin_ayni_yon:+mn.toFixed(1),ic_ice:ust,ok:mn>=7&&ust===0}}
 /* K4 bina oturuşu, K5 ince nesneler */
 {scene.updateMatrixWorld(true);const M=new THREE.Matrix4(),W=new THREE.Matrix4(),v3=new THREE.Vector3();let gom=0,hav=0,n=0,orn=[];let ig=0,ih=0,inn=0,iorn=[];
  const kose=(geo,mw,cb)=>{if(!geo.boundingBox)geo.computeBoundingBox();const b=geo.boundingBox;for(const[x,z]of[[b.min.x,b.min.z],[b.min.x,b.max.z],[b.max.x,b.min.z],[b.max.x,b.max.z]]){v3.set(x,b.min.y,z).applyMatrix4(mw);cb(v3.x,v3.y,v3.z)}};
  scene.traverse(o=>{if(!o.isMesh||!o.visible)return;const u=o.userData||{};
   if(u.bina||u.kaide){const N=o.isInstancedMesh?o.count:1;for(let k=0;k<N;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld);n++;kose(o.geometry,W,(x,y,z)=>{const g=getH(x,z);if(u.bina&&g>y+.15){gom++;if(orn.length<4)orn.push(['gömülü',Math.round(x),Math.round(z),+(g-y).toFixed(2)])}if(u.kaide&&g<y-.05){hav++;if(orn.length<4)orn.push(['havada',Math.round(x),Math.round(z),+(y-g).toFixed(2)])}})}return}
   if(u.ince){const N=o.isInstancedMesh?Math.min(o.count,4000):1;for(let k=0;k<N;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld);if(Math.abs(W.determinant())<1e-6)continue;/* kaldırılmış (ölçeği sıfır) örnek */if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;v3.set((b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2).applyMatrix4(W);inn++;const g=getH(v3.x,v3.z);if(v3.y>g+.15){ih++;if(iorn.length<4)iorn.push(['havada',Math.round(v3.x),Math.round(v3.z),+(v3.y-g).toFixed(2)])}else if(v3.y<g-.6){ig++;if(iorn.length<4)iorn.push(['gömülü',Math.round(v3.x),Math.round(v3.z),+(g-v3.y).toFixed(2)])}}}});
  R.K4={yapi_kose:n*4,gomulu:gom,havada:hav,ornek:orn,ok:n>0&&gom===0&&hav===0};R.K5={nesne:inn,havada:ih,gomulu:ig,ornek:iorn,ok:inn>0&&ih===0&&ig===0}}
 /* K6 su */
 {const S=[];scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.su)S.push(o)});if(world.water&&!S.includes(world.water))S.push(world.water);let dev=0,kara=0;const B=new THREE.Box3(),Z=new THREE.Vector3();
  for(const s of S){if(!s.visible)continue;B.setFromObject(s);B.getSize(Z);if(TILED&&Math.max(Z.x,Z.z)>400)dev++;if(TILED){let alc=1e9;for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)alc=Math.min(alc,getH(B.min.x+(B.max.x-B.min.x)*a/4,B.min.z+(B.max.z-B.min.z)*b/4));if(alc>1.5)kara++}}
  R.K6={su_yuzeyi:S.filter(s=>s.visible).length,ufuga_tasan:dev,karada_su:kara,ok:dev===0&&kara===0}}
 /* K7 kamera örtüsü */
 {const sav=camera.position.clone();let buyuk=0,olc=[];const v=truck.v;const yer=[PORTOPS.ci,PORTOPS.gi,PLAN.ki,PLAN.ri,Math.round(NS*.5),NS-60].map(i=>clamp(i,4,NS-8));
  const yaw0=typeof camYaw!=='undefined'?camYaw:0;for(const i of yer)for(const back of[-8,-5,-3,-1,0,2,4])for(const yw of[-.9,-.4,0,.4,.9]){if(typeof camYaw!=='undefined')camYaw=yw;const p=sideAt(i+back,LANE),q=sideAt(i+back+1,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;placeVehicles(0);snapCam();for(let k=0;k<3;k++)updCamera(.05);camera.updateMatrixWorld(true);
   if(window.ORTU_TEST)ORTU_TEST(camera.position.clone());scene.traverse(o=>{if(!o.isMesh||!o.visible||!o.material||!o.material.transparent||!(o.material.opacity<.5))return;if(Math.abs(o.material.opacity-.22)>.001&&!(window.ORTU_SOL&&ORTU_SOL().has(o)))return;
    const B=new THREE.Box3().setFromObject(o);const pts=[];for(const x of[B.min.x,B.max.x])for(const y of[B.min.y,B.max.y])for(const z of[B.min.z,B.max.z])pts.push(new THREE.Vector3(x,y,z).project(camera));
    const on=pts.filter(q=>q.z<1);if(!on.length)return;const xs=on.map(q=>clamp(q.x,-1,1)),ys=on.map(q=>clamp(q.y,-1,1));const kap=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys))/4;if(kap>.2){buyuk++;if(olc.length<4)olc.push([i,+kap.toFixed(2),o.geometry.type])}})}
  if(typeof camYaw!=='undefined')camYaw=yaw0;R.K7={dev_yari_saydam:buyuk,ornek:olc,ok:buyuk===0}}
 /* K8 tesisler */
 {const say=(f)=>{let n=0;scene.traverse(o=>{if(f(o))n++});return n};
  R.K8={akaryakit:!!(PORTOPS.mola&&PORTOPS.mola.g),kantar:!!(PORTOPS.kantar&&PORTOPS.kantar.ring),cep:(typeof cepNoktalari==='function'?cepNoktalari().length:0),etut:window.ETUT?ETUT.EN().length:0,eskort:!!(typeof ESC!=='undefined'&&ESC&&typeof POL!=='undefined'&&POL),
   tabela:say(o=>o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.material&&o.material.map),gecit:!!(window.SANTIYE&&SANTIYE.HZ&&SANTIYE.HZ())};
  R.K8.ok=R.K8.akaryakit&&R.K8.kantar&&R.K8.cep>0&&R.K8.etut>0&&R.K8.eskort&&R.K8.tabela>10}
 return R})()"""
FOT=r"""((k)=>{const v=truck.v;const L=[PORTOPS.ci-3,PORTOPS.gi-2,Math.round(NS*.15),PLAN.ri-6,Math.round(NS*.62),NS-70];const i=clamp(L[k],4,NS-8);const p=sideAt(i,LANE),q=sideAt(i+1,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;placeVehicles(0);snapCam();return i})"""
kotu=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in REG:
        n=pg.evaluate(f"(()=>{{for(let n=1;n<900;n++){{const j=sefer(n);if(j.reg==='{r}'&&j.type==='kasa')return n}}for(let n=1;n<900;n++){{const j=sefer(n);if(j.reg==='{r}')return n}}return -1}})()")
        pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(5000)
        pg.evaluate("(()=>{if(phase==='tahliye'&&typeof tahliyeStep==='function'){G.th&&(G.th.t=999)}phase='drive';G.pst='yolda';G.docs=true;G.gumruk=true;G.gateOk=false;document.getElementById('docs')&&document.getElementById('docs').classList.remove('on')})()")
        R=pg.evaluate(J)
        bas=[k for k,v in R.items() if not v.get('ok')]
        print(r,'KAZANIM','geçti' if not bas else 'KALDI '+','.join(bas),flush=True)
        for k,v in R.items():print('  ',k,json.dumps(v,ensure_ascii=False))
        kotu+=len(bas)
        for k in range(6):
            i=pg.evaluate(FOT,k);pg.wait_for_timeout(1400);pg.screenshot(path=f'{FOTO}/{r}-{k+1}.png')
            # K9 kamera hiçbir yüzeyin içinde değil: ekranın üst yarısında 5x4 ışın, görünür ilk yüzey kameraya 1,5 m'den yakın olamaz (gümrük tabelası içi)
            ic=pg.evaluate("""(()=>{const rc=new THREE.Raycaster();let n=0;for(let a=0;a<5;a++)for(let c=0;c<4;c++){rc.setFromCamera(new THREE.Vector2(-.8+a*.4,.1+c*.25),camera);const h=rc.intersectObjects(scene.children,true).find(x=>{for(let q=x.object;q;q=q.parent)if(!q.visible)return false;return !(x.object.isSprite)});if(h&&h.distance<1.5)n++}return n})()""")
            if ic:print('  K9 kamera yüzey içinde',r,k+1,ic,flush=True);kotu+=1
        pg.evaluate("toMenu()");pg.wait_for_timeout(400)
    print('sayfa hatası',errs[:3])
raise SystemExit(1 if kotu or errs else 0)
