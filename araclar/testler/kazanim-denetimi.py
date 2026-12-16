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
#  K10 forklift (Emre, 1.1.8 Karadeniz: yükleme bitince forklift tırın yanında kaldı, tır limandan çıkamadı): yükleme biter, sürücü tıra biner;
#     forklift altı ayrı yerde bırakılmış olsa da (tırın sol arkası, yük yeri, kabin önü, yolda, kapıda…) kendi park cebine çekilir, tıra değmez,
#     tır hareket ederken tırın önündeki sürüş zarfında hiçbir an bulunmaz; tır limandan çarpmadan, hasarsız ve takılmadan (≤1,5 s) çıkar.
#     Forklift gizliyse (12 Aralık 2026'dan beri kariyer kasa seferi forkliftsiz) yalnız tırın kesintisiz, hasarsız çıkışı sınanır.
#  K11 akıcı hareket (Emre, 1.1.8: trafik "kare kare donarak" gidiyordu): trafik, eskort, polis ve tren 60 kare/sn'de kare kare ölçülür:
#     kare başına yol / (hız × dt) 0,85–1,15 (eskort/polis/tren yalnız üst sınır: sıçrama yok), hareket yönünün kare başına değişimindeki sıçrama
#     ≤ 0,03 rad, gövde yönündeki sıçrama ≤ 0,02 rad, düşey sıçrama ≤ 1 cm.
import os,sys,json
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))   # DENETIM_URL=http://…/index.html: Blender modelleri (bina, tır, dorse) yüklenmiş hâliyle sınar
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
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
   if(u.bina||u.kaide){const N=o.isInstancedMesh?o.count:1;for(let k=0;k<N;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld);{const e=W.elements;if(Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]))<.05)continue}/* kenarSerbest'in kaldırdığı örnek (500 m aşağı, ölçek 0,001) */n++;kose(o.geometry,W,(x,y,z)=>{const g=getH(x,z);if(u.bina&&g>y+.15){gom++;if(orn.length<4)orn.push(['gömülü',Math.round(x),Math.round(z),+(g-y).toFixed(2)])}if(u.kaide&&g<y-.05){hav++;if(orn.length<4)orn.push(['havada',Math.round(x),Math.round(z),+(y-g).toFixed(2)])}})}return}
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
  R.K8.aktarmaVinciYoldan=PORTOPS.ak?PORTOPS.akYol:null;R.K8.ok=R.K8.akaryakit&&R.K8.kantar&&R.K8.cep>0&&R.K8.etut>0&&R.K8.eskort&&R.K8.tabela>10&&(PORTOPS.ak?PORTOPS.akYol>=6.5:true)}
 return R})()"""
K10=r"""(async()=>{const uyu=ms=>new Promise(r=>setTimeout(r,ms));const n=G.job.n;const ds=ROADLEN/(NS-1);const sonuc=[];
 const durumlar=[['emre_sol_arka',-3,12,0],['sag_yuk_yeri',3.4,6,Math.PI/2],['sag_paralel',3.2,9,0],['on_sag_yolda',5.5,-12,0],['kabin_onu',-.5,-9.5,0],['sol_on',-3.2,-4,Math.PI],['dorse_arkasi',0,21.5,Math.PI],['kapida',6,-55,0]];
 for(const [ad,fx,fz,fh] of durumlar){resetGame('career',n);for(const c of TRAF){c.on=false;c.g.visible=false}
  /* yükleme bitmiş: üç kasa dorsede, spanzet bağlı */crates.forEach((c,i)=>{trailer.g.add(c);c.position.copy(trailer.slots[i]);c.rotation.set(0,0,0)});G.loaded=3;G.carry=-1;G.strapped=true;world.straps.forEach(s=>s.visible=true);G.docs=true;
  const f=fork.v;f.x=fx;f.z=fz;f.h=fh;f.speed=0;placeVehicles(0);phase='fork';forkLogic();if(typeof actFn==='function')actFn();if(phase!=='drive'){sonuc.push([ad,'binilemedi']);continue}
  const v=truck.v;const i0=roadIdx(v),o0=laneOf(i0,v.x,v.z);const P=[];for(let i=i0;i<=PORTOPS.gi+14;i++){const k=Math.min(1,Math.max(0,(i-i0)/14)),s=k*k*(3-2*k);P.push(sideAt(i,o0+(LANE-o0)*s))}
  const dt=1/30;let t=0,pi=0,yakin=1e9,zarf=0,takil=0,dur=0,durEn=0,cik=false,sek=0,onceH=0,parkT=-1;const inp={gas:0,brake:0,left:0,right:0};
  while(t<120||(G.fpark&&t<150)){t+=dt;G.t+=dt;G.trT=1e9;
   let bd=1e18;for(let q=Math.max(0,pi-5);q<Math.min(P.length,pi+20);q++){const d=(P[q].x-v.x)**2+(P[q].z-v.z)**2;if(d<bd){bd=d;pi=q}}
   const tp=P[Math.min(P.length-1,pi+Math.max(3,Math.round((6+v.speed*1.1)/2.2)))];if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-(tp.x-v.x),-(tp.z-v.z)),v.h),-dt*.9,dt*.9);
   const ri=roadIdx(v);const kapi=!G.gateOk&&ri>=PORTOPS.gi-9;const hedef=kapi?0:(!G.gateOk&&ri>=PORTOPS.gi-16?2:6);inp.gas=v.speed<hedef?1:0;inp.brake=v.speed>hedef+1?1:0;Object.assign(input,inp);
   vehStep(v,dt,inp,JT[G.job.type].acc);driveLogic(dt);placeVehicles(dt);
   if(v.speed<-.05&&onceH-v.speed>.5)sek++;onceH=v.speed;
   if(!(G.fpark&&G.fpark.tut)){const fy=forkTiraYakin(f.x,f.z)+.7;yakin=Math.min(yakin,fy)}
   /* sürüş zarfı: tırın önündeki yol (yol ekseninden ±5 m, tırın 40 m önüne kadar) ve tırın gideceği geçiş yolu */if(Math.abs(v.speed)>.2&&forkZarfta(f.x,f.z))zarf++;
   if(Math.abs(v.speed)>.2)for(let q=pi;q<Math.min(P.length,pi+18);q++){if(Math.hypot(P[q].x-f.x,P[q].z-f.z)<1.3+1.6){zarf++;break}}
   if(inp.gas&&!kapi&&v.speed<.3&&t>3){dur+=dt;durEn=Math.max(durEn,dur)}else dur=0;if(G.stuckT>1.5)takil++;
   if(parkT<0&&!G.fpark&&FORK_PARK().park)parkT=t;
   if(ri>PORTOPS.gi+6)cik=true;if(cik&&!G.fpark)break;if((t*30|0)%300===0)await uyu(0)}
  const r={durum:ad,park_sn:+parkT.toFixed(1),tira_en_yakin:+yakin.toFixed(2),zarfta_kare:zarf,carpma:sek,en_uzun_takilma:+durEn.toFixed(1),cikti:cik,sure:+t.toFixed(1)};r.hasar=+G.dmg.toFixed(1);r.forkGizli=!fork.g.visible;/* 12 Ara 2026: kariyer forkliftle başlamaz, forklift gizli; o zaman yalnız tırın limandan kesintisiz ve hasarsız çıkışı sınanır */r.ok=r.forkGizli?(cik&&sek===0&&durEn<1.5&&G.dmg===0):(cik&&parkT>=0&&yakin>.3&&zarf===0&&sek===0&&durEn<1.5&&G.dmg===0);sonuc.push(r)}
 return {durumlar:sonuc,ok:sonuc.every(r=>r.ok)}})()"""
K11=r"""(async()=>{const uyu=ms=>new Promise(r=>setTimeout(r,ms));const ds=ROADLEN/(NS-1);phase='drive';G.pst='yolda';G.strapped=true;G.docs=true;G.gumruk=true;G.gateOk=true;
 const v=truck.v;const sonuc={};const dt=1/60;const tip0=G.job.type,ref0=G.job.refakat;
 /* her araç için kare kare: konum (x,y,z) ve yön */
 const olc=(ad,al,N,adim,bas)=>{const iz=new Map();for(let k=0;k<N;k++){adim(k);for(const [key,o,hz] of al()){if(!o.visible){iz.delete(key);continue}let a=iz.get(key);if(a&&a.length&&Math.hypot(o.position.x-a[a.length-1][0],o.position.z-a[a.length-1][2])>5){iz.set(key+'_'+k,a);a=null}if(!a){a=[];iz.set(key,a)}a.push([o.position.x,o.position.y,o.position.z,o.rotation.y,hz])}}
  let n=0,orMax=0,orMin=9,hMax=0,yMax=0,dMax=0,orn=[];
  for(const [key,a] of iz){for(let k=Math.max(2,bas||0);k<a.length;k++){const p=a[k],q=a[k-1],r=a[k-2];const hz=p[4];if(!(hz>1))continue;n++;
    const dx=p[0]-q[0],dz=p[2]-q[2],ex=q[0]-r[0],ez=q[2]-r[2];const d=Math.hypot(dx,dz),e=Math.hypot(ex,ez);const oran=d/(hz*dt);orMax=Math.max(orMax,oran);orMin=Math.min(orMin,oran);
    const yonD=e>1e-4&&d>1e-4?Math.abs(Math.atan2(dx*ez-dz*ex,dx*ex+dz*ez)):0;dMax=Math.max(dMax,yonD);
    const h2=Math.abs(angDiff(angDiff(p[3],q[3]),angDiff(q[3],r[3])));hMax=Math.max(hMax,h2);const y2=Math.abs((p[1]-q[1])-(q[1]-r[1]));yMax=Math.max(yMax,y2);
    if(h2>.01&&orn.length<3)orn.push([key,k,+h2.toFixed(3)])}}
  sonuc[ad]={ornek_kare:n,hiz_orani:[+orMin.toFixed(3),+orMax.toFixed(3)],yon_sicrama_rad:+dMax.toFixed(4),govde_donus_sicrama_rad:+hMax.toFixed(4),dusey_sicrama_m:+yMax.toFixed(4),orn}};
 /* trafik: tır yavaşça yolda, araçlar doğar */
 {const i=Math.round(NS*.35);const p=sideAt(i,LANE),q=sideAt(i+1,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=3;G.ri=i;for(const c of TRAF){c.on=false;c.g.visible=false}
  olc('trafik',()=>TRAF.filter(c=>c.on).map(c=>[TRAF.indexOf(c),c.g,(c.cur||0)]),2400,(k)=>{if(k%20===0)G.trT=0;v.speed=3;trafficStep(dt)});v.speed=0}
 /* eskort ve polis: tır sürerken (yalnız ağır yükte görünür) */
 {G.job.type='kule';G.job.refakat='polis';const i=Math.round(NS*.3);const P=[];for(let j=i;j<i+400;j++)P.push(sideAt(j,LANE));let pi=0;v.x=P[0].x;v.z=P[0].z;v.h=Math.atan2(-(P[1].x-P[0].x),-(P[1].z-P[0].z));v.speed=8;trailer.th=v.h;
  olc('eskort_polis',()=>[[ 'esc',ESC.g,Math.abs(v.speed)],['esc2',ESC2.g,Math.abs(v.speed)],['pol',POL.g,Math.abs(v.speed)]].filter(x=>x[1]&&x[1].visible),1500,(k)=>{let bd=1e18;for(let q=Math.max(0,pi-3);q<Math.min(P.length,pi+10);q++){const d=(P[q].x-v.x)**2+(P[q].z-v.z)**2;if(d<bd){bd=d;pi=q}}const tp=P[Math.min(P.length-1,pi+5)];v.h+=clamp(angDiff(Math.atan2(-(tp.x-v.x),-(tp.z-v.z)),v.h),-dt*.9,dt*.9);v.x+=-Math.sin(v.h)*v.speed*dt;v.z+=-Math.cos(v.h)*v.speed*dt;G.ri=roadIdx(v);for(const c of TRAF){c.on=false;c.g.visible=false}G.trT=1e9;trafficStep(dt)},90)}
 /* tren: geçitten geçerken (tır uzakta bekler) */
 {const H=window.SANTIYE&&SANTIYE.HZ&&SANTIYE.HZ();if(H){const i=H.ri-70;const p=sideAt(i,LANE);v.x=p.x;v.z=p.z;v.speed=0;G.ri=i;G.job.type='kasa';H.tetik=true;H.st='kapali';H.s=-300;H.t=4;let s0=H.s;
  olc('tren',()=>{const hz=Math.abs(H.s-s0)/dt;s0=H.s;return H.cars.filter(w=>w.visible).map((w,k)=>['v'+k,w,hz])},1500,()=>{SANTIYE.hzAdim(dt,true)},2)}else sonuc.tren={yok:1}}
 G.job.type=tip0;G.job.refakat=ref0;for(const c of TRAF){c.on=false;c.g.visible=false}
 const ok=(r,tr)=>!r||r.yok||(r.ornek_kare>0&&r.hiz_orani[1]<=1.15&&(!tr||r.hiz_orani[0]>=.85)&&r.yon_sicrama_rad<=.03&&r.govde_donus_sicrama_rad<=.02&&r.dusey_sicrama_m<=.01);
 sonuc.ok=ok(sonuc.trafik,1)&&ok(sonuc.eskort_polis)&&ok(sonuc.tren);return sonuc})()"""
FOT=r"""((k)=>{const v=truck.v;const L=[PORTOPS.ci-3,PORTOPS.gi-2,Math.round(NS*.15),PLAN.ri-6,Math.round(NS*.62),NS-70];const i=clamp(L[k],4,NS-8);const p=sideAt(i,LANE),q=sideAt(i+1,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;placeVehicles(0);snapCam();return i})"""
kotu=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in REG:
        n=pg.evaluate(f"(()=>{{for(let n=1;n<900;n++){{const j=sefer(n);if(j.reg==='{r}'&&j.type==='kasa')return n}}for(let n=1;n<900;n++){{const j=sefer(n);if(j.reg==='{r}')return n}}return -1}})()")
        pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(5000)
        R10=pg.evaluate(K10) if pg.evaluate("G.job.type")=='kasa' else {'ok':True,'yok':'kasa seferi yok'}
        pg.evaluate(f"(()=>{{resetGame('career',{n});for(const c of TRAF){{c.on=false;c.g.visible=false}}}})()");pg.wait_for_timeout(600)
        pg.evaluate("(()=>{if(phase==='tahliye'&&typeof tahliyeStep==='function'){G.th&&(G.th.t=999)}phase='drive';G.pst='yolda';G.docs=true;G.gumruk=true;G.gateOk=false;document.getElementById('docs')&&document.getElementById('docs').classList.remove('on')})()")
        R=pg.evaluate(J);R['K10']=R10;R['K11']=pg.evaluate(K11)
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
