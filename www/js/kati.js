// Katı dünya: bölge (ve bütün modüllerin eklediği nesneler) kurulduktan sonra sahne taranır; her fiziksel nesne katı olur.
// Bu dosya en son yüklenir ki bütün buildRegion sarmalayıcılarının nesneleri ızgaraya girsin.
(function(){'use strict';
/* Kazanımlar korunur: ince uzun nesneler (ağaç gövdesi, yol direği, levha direği) zemine oturur. Bölge kurulurken araziyi sonradan değiştiren her şeyden
   (tesis pedleri, cep düzlükleri, demiryolu seti) sonra hepsinin tabanı o noktanın zeminine yeniden oturtulur; geç kurulan parçalar zaten son zemini okur. */
const OTURT_DAG={},OTURT_EN={};window.OTURT=()=>[OTURT_DAG,OTURT_EN];function zemineOturt(){const M=new THREE.Matrix4(),v=new THREE.Vector3();let n=0;scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh||!o.userData||!o.userData.ince)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
  if(o.isInstancedMesh){let deg=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,M);if(Math.abs(M.determinant())<1e-6)continue;v.set((b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2).applyMatrix4(M).applyMatrix4(o.matrixWorld);const d=getH(v.x,v.z)-v.y;if(Math.abs(d)>.03){M.elements[13]+=d;o.setMatrixAt(k,M);deg=true;n++;const kl=o.userData.kol&&o.userData.kol[k];if(kl){const N2=new THREE.Matrix4();kl[0].getMatrixAt(kl[1],N2);N2.elements[13]+=d;kl[0].setMatrixAt(kl[1],N2);kl[0].instanceMatrix.needsUpdate=true}const t=o.geometry.type;OTURT_DAG[t]=(OTURT_DAG[t]||0)+1;if(Math.abs(d)>(OTURT_EN[t]||0))OTURT_EN[t]=+Math.abs(d).toFixed(2)}}if(deg)o.instanceMatrix.needsUpdate=true}
  else{v.set((b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2).applyMatrix4(o.matrixWorld);const d=getH(v.x,v.z)-v.y;if(Math.abs(d)>.03){o.position.y+=d;o.updateMatrixWorld(true);n++}}});return n}
window.zemineOturt=zemineOturt;
/* ---- KENAR SERBESTLİĞİ (Emre, 7 Aralık 2026: "yol kenarındakiler yol kenarında olsun, yoldakiler yolda olsun"). Kökten kural:
   asfaltın üstüne (tek yolda eksenden ±4,6 m; bölünmüş yolda karşı kol da (−17,2..−7,6 m), refüj hariç) hiçbir sabit nesne taşmaz: dükkân, bina, depo,
   tezgâh, park etmiş araç, ağaç, levha. Bölge kurulunca sahne taranır; asfalta değen birim, yakın olduğu kenara doğru asfalttan çıkana dek itilir
   (zemine yeniden oturur); çıkarılamazsa gizlenir. Örnekli (instanced) nesnede o örnek ve aynı yerdeki eş örnekleri (bina + kaide + çatı, ağaç + meyve) kaldırılır.
   Bilerek yola kurulanlar dokunulmaz: yolYapisi (gişe, gümrük kapısı), hat (hemzemin geçit), etutKotu (etüt engeli), gecirgen, dinamik (hareketli araç).
   Yeni bir nesne eklemek için bir şey yapmak gerekmez. Denetim: araclar/testler/kenar-denetimi.py */
const KB={};const KC=25;
function kbKur(){KB.m=new Map();for(let i=1;i<NS-1;i++){const k=Math.floor(RS[i].x/KC)*100003+Math.floor(RS[i].z/KC);let a=KB.m.get(k);if(!a)KB.m.set(k,a=[]);a.push(i)}
 KB.lo=(RG().cift&&TILED)?-17.2:-4.6;KB.hi=4.6;KB.ns=NS}
function kbYan(x,z){const cx=Math.floor(x/KC),cz=Math.floor(z/KC);let bi=-1,bd=1e18;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const l=KB.m.get((cx+a)*100003+cz+b);if(!l)continue;for(const i of l){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bi=i}}}
 if(bi<0)return null;const a=RS[Math.max(0,bi-1)],b=RS[Math.min(NS-1,bi+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
 /* sideAt ile aynı işaret: +off = (−tz, tx) */return{i:bi,off:(x-RS[bi].x)*(-tz)+(z-RS[bi].z)*tx,nx:-tz,nz:tx}}
/* x,z asfaltın içinde mi (pay: kenardan güvenlik payı, m); liman ve saha düzlükleri sayılmaz */
function asfaltIci(x,z,pay){if(!KB.m||KB.ns!==NS)kbKur();const r=kbYan(x,z);if(!r)return null;try{if(yardMask(x,z)>.05||siteMask(x,z)>.05)return null}catch(e){}
 const p=pay||0;/* bölünmüş yolda refüj (−4,6..−7,6 m) asfalt sayılmaz: refüj levhası, çalısı kalabilir */if(KB.lo<-10)return((r.off>-4.6-0&&r.off<Math.max(KB.hi,window.supurme?supurme(r.i,1):0)+p)||(r.off>KB.lo-p&&r.off<-7.6))?r:null;/* dorsenin virajda süpürdüğü yer de yol sayılır (js/supurme.js) */const sg=window.supurme?supurme(r.i,1):0,sl=window.supurme?supurme(r.i,-1):0;return(r.off>Math.min(KB.lo,-sl)-p&&r.off<Math.max(KB.hi,sg)+p)?r:null}
window.asfaltIci=asfaltIci;
const _KM=new THREE.Matrix4(),_KW=new THREE.Matrix4(),_KV=new THREE.Vector3();
function kbMuaf(o){for(let q=o;q&&q!==scene;q=q.parent){const u=q.userData||{};if(u.dinamik||u.gecirgen||u.etutKotu||u.etutOk||u.yolYapisi||u.kenarSabit||u.hat||u.cift||u.zemin)return true;
  if(q===world.terrain||q===world.roadMesh||q===world.water||q===world.sky)return true;if(typeof truck!=='undefined'&&truck&&q===truck.g)return true;if(typeof trailer!=='undefined'&&trailer&&q===trailer.g)return true;if(typeof fork!=='undefined'&&fork&&q===fork.g)return true}
 return typeof crates!=='undefined'&&crates.includes(o)}
/* bir ağın (ya da örneğin) taban noktaları asfalta değiyor mu: yükseklikte yolun 0,25..7,8 m'si içinde kalan parça sayılır */
function kbDeger(bb,W,pay){let y0=1e9,y1=-1e9;const P=[];for(const fx of[0,.5,1])for(const fz of[0,.5,1])for(const fy of[0,1]){_KV.set(bb.min.x+(bb.max.x-bb.min.x)*fx,bb.min.y+(bb.max.y-bb.min.y)*fy,bb.min.z+(bb.max.z-bb.min.z)*fz).applyMatrix4(W);if(_KV.y<y0)y0=_KV.y;if(_KV.y>y1)y1=_KV.y;if(fy===0)P.push(_KV.x,_KV.z)}
 for(let k=0;k<P.length;k+=2){const r=asfaltIci(P[k],P[k+1],pay);if(!r)continue;if(y1-y0<.1)return null;/* yere serili ince şey (hedef halkası, işaret) */const ry=RY[r.i];/* yerden yükselen parça (alt ucu yoldan 3 m'den alçak); havadaki tel, kol ve saçak yol zarfının işi */if(y1>ry+.25&&y0<ry+3)return r}return null}
function kbGrupDeger(g,pay){let hit=null;g.updateMatrixWorld(true);g.traverse(o=>{if(hit||!o.isMesh||o.isInstancedMesh||!o.geometry)return;if(kbMuaf(o))return;const m=o.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.5)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox.isEmpty())return;hit=kbDeger(o.geometry.boundingBox,o.matrixWorld,pay)});return hit}
function kenarSerbest(){kbKur();const PAY=.6,B=new THREE.Box3(),S=new THREE.Vector3(),C=new THREE.Vector3();const birim=[],ins=[];window._kenarGiz=[];window._kenarTas=[];
 const bak=(o,d)=>{for(const c of o.children){if(!c.isGroup&&!c.isMesh)continue;if(kbMuaf(c))continue;if(c.isInstancedMesh||window.yalnizOrnek&&yalnizOrnek(c))continue;
   B.setFromObject(c);if(B.isEmpty())continue;B.getSize(S);if(Math.max(S.x,S.z)<=60){birim.push(c);continue}if(d<4)bak(c,d+1)}};
 scene.updateMatrixWorld(true);bak(scene,0);/* örnekliler her derinlikte (Box3.setFromObject örnekleri görmez) */scene.traverse(o=>{if(o.isInstancedMesh&&!kbMuaf(o))ins.push(o)});let tasindi=0,gizli=0,ornek=0;
 for(const g of birim){if(!g.parent)continue;const r0=kbGrupDeger(g,PAY);if(!r0)continue;B.setFromObject(g).getCenter(C);const rc=kbYan(C.x,C.z)||r0;
  /* yakın kenara: bölünmüş yolda refüjün ortası (−6,3 m) ayırır */const sg=rc.off>(KB.lo+KB.hi)/2?1:-1;const w=new THREE.Vector3();let ok=false;
  for(let n=0;n<90;n++){g.getWorldPosition(w);const h0=getH(w.x,w.z);const r=kbYan(w.x,w.z)||rc;w.x+=r.nx*sg*.5;w.z+=r.nz*sg*.5;w.y+=getH(w.x,w.z)-h0;if(g.parent!==scene){g.parent.updateMatrixWorld(true);g.parent.worldToLocal(w)}g.position.copy(w);g.updateMatrixWorld(true);if(!kbGrupDeger(g,PAY)){ok=true;break}}
  if(ok){tasindi++;window._kenarTas.push([g,+rc.off.toFixed(1),rc.i])}else{g.visible=false;g.userData.kenarGizli=1;gizli++;(window._kenarGiz=window._kenarGiz||[]).push(g)}}
 /* örnekli nesneler: asfalta değen örnek ve aynı yerdeki eş örnekler (bina gövdesi, kaide, çatı; ağaç gövdesi, tacı, meyvesi) kaldırılır */
 const dus=(im,k)=>{im.getMatrixAt(k,_KM);_KM.elements[13]-=500;_KM.scale(_KV.set(.001,.001,.001));im.setMatrixAt(k,_KM);im.instanceMatrix.needsUpdate=true};
 for(const im of ins){if(!im.geometry)continue;const m=im.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.5)continue;if(!im.geometry.boundingBox)im.geometry.computeBoundingBox();const bb=im.geometry.boundingBox;if(bb.isEmpty())continue;im.updateMatrixWorld(true);
  const kes=[];for(let k=0;k<im.count;k++){im.getMatrixAt(k,_KM);if(Math.abs(_KM.determinant())<1e-9)continue;_KW.multiplyMatrices(im.matrixWorld,_KM);
   const boy=Math.hypot(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*Math.cbrt(Math.abs(_KM.determinant()));if(boy>60)continue;
   if(kbDeger(bb,_KW,PAY)){_KV.set((bb.min.x+bb.max.x)/2,0,(bb.min.z+bb.max.z)/2).applyMatrix4(_KW);kes.push([_KV.x,_KV.z,boy/2]);dus(im,k);ornek++}}
  if(!kes.length||!im.parent)continue;for(const es of im.parent.children){if(es===im||!es.isInstancedMesh||kbMuaf(es))continue;es.updateMatrixWorld(true);
   for(let k=0;k<es.count;k++){es.getMatrixAt(k,_KM);if(Math.abs(_KM.determinant())<1e-9)continue;_KV.setFromMatrixPosition(_KW.multiplyMatrices(es.matrixWorld,_KM));for(const c of kes)if(Math.hypot(_KV.x-c[0],_KV.z-c[1])<Math.max(.8,c[2])){dus(es,k);ornek++;break}}}}
 window._kenarN={tasindi,gizli,ornek};return tasindi+gizli+ornek}
window.kenarSerbest=kenarSerbest;
const _br=buildRegion;buildRegion=function(r){_br(r);try{window._oturtN=zemineOturt()}catch(e){console.log('oturt',e)}try{kenarSerbest()}catch(e){console.log('kenar serbest',e)}try{window._zarfN=yolZarfiTemizle()}catch(e){console.log('zarf',e)}try{const n=katiDunyaKur();window._katiN=n}catch(e){console.log('kati kur',e)}};
// Kamera örtüsü: kamerayla tır arasına giren yapı (kanopi, çatı, tabela, ağaç) yarı saydam olur, tır hiç kaybolmaz.
// Her bölgede sahneden aday ağlar toplanır (arazi/yol/gök gibi dev ağlar ve araçlar hariç); saniyede ~10 kez ışın atılır.
const ORTU=[];const _rc=new THREE.Raycaster();const _sol=new Map();let _oT=0;
function ortuKur(){try{for(const c of TRAF)c.g.userData.dinamik=1;for(const e of[ESC,ESC2,POL])if(e&&e.g)e.g.userData.dinamik=1}catch(e){}ORTU.length=0;ORTU_B.length=0;_sol.forEach((m,o)=>{o.material=m});_sol.clear();const B=new THREE.Box3(),S=new THREE.Vector3();
 scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry)return;for(let q=o;q;q=q.parent){const u=q.userData||{};if(u.dinamik||(typeof truck!=='undefined'&&truck&&q===truck.g)||(typeof trailer!=='undefined'&&trailer&&q===trailer.g))return}
  if(o.material&&(Array.isArray(o.material)||o.material.transparent&&o.material.opacity<.99))return;/* yalnız gerçekten saydam olan dışarıda; 'transparent' işaretli ama tam opak tabela (gümrük) içeride */if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();B.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);B.getSize(S);if(Math.max(S.x,S.z)>70||S.y<.8&&Math.max(S.x,S.z)>30)return;ORTU.push(o);ORTU_B.push(B.clone())})}
const ORTU_B=[];
function ortuGuncelle(dt){_oT-=dt;if(_oT>0)return;_oT=.1;if(typeof truck==='undefined'||!truck||!truck.g||phase==='montaj'||(typeof FOTO!=='undefined'&&FOTO.on))return;
 const hedefler=[truck.g.position.clone().add(new THREE.Vector3(0,3,0))];if(trailer&&trailer.g)hedefler.push(trailer.g.position.clone().add(new THREE.Vector3(0,3,0)));
 const vur=new Set();for(const h of hedefler){const d=h.clone().sub(camera.position);const L=d.length();if(L<4)continue;_rc.set(camera.position,d.normalize());_rc.far=L-2;for(const x of _rc.intersectObjects(ORTU,false))vur.add(x.object)}
 /* kamera bir yüzeyin içine ya da 2,5 m yakınına girerse (gümrük tabelasının içinden geçerken) ışın içeriden çarpmaz; kutuyla yakalanır */
 for(let k=0;k<ORTU.length;k++)if(ORTU_B[k].distanceToPoint(camera.position)<2.5)vur.add(ORTU[k]);
 /* Kazanımlar korunur: kameraya çok yakın (8 m) ya da ekranın %20'sinden fazlasını kaplayacak yüzey yarı saydam bırakılmaz, o an gizlenir
    (gümrük kanopisi/tabelası yarı saydam olunca ekranı dev bir mavi şerit kaplıyordu) */
 vur.forEach(o=>{if(_sol.has(o)||_giz.has(o))return;/* başka bir kuralın kalıcı gizlediği (kenarGizli) ya da zaten görünmeyen yapıya dokunulmaz: kamera yalnız kendi gizlediğini geri açar (ChatGPT incelemesi, PR #20) */if(!o.visible||o.userData.kenarGizli)return;_B.setFromObject(o);const yakin=_B.distanceToPoint(camera.position)<8||kaplama(_B)>.2;if(yakin){_giz.add(o);o.visible=false;return}_sol.set(o,o.material);const m=o.material.clone();m.transparent=true;m.opacity=.22;m.depthWrite=false;o.material=m});
 _sol.forEach((m,o)=>{if(!vur.has(o)){o.material.dispose&&o.material.dispose();o.material=m;_sol.delete(o)}});
 _giz.forEach(o=>{if(!vur.has(o)){if(!o.userData.kenarGizli)o.visible=true;_giz.delete(o)}})}
const _giz=new Set(),_B=new THREE.Box3(),_pv=new THREE.Vector3();
function kaplama(B){let x0=1,x1=-1,y0=1,y1=-1,n=0;for(const x of[B.min.x,B.max.x])for(const y of[B.min.y,B.max.y])for(const z of[B.min.z,B.max.z]){_pv.set(x,y,z).project(camera);if(_pv.z>=1)continue;n++;x0=Math.min(x0,Math.max(-1,_pv.x));x1=Math.max(x1,Math.min(1,_pv.x));y0=Math.min(y0,Math.max(-1,_pv.y));y1=Math.max(y1,Math.min(1,_pv.y))}return n?(x1-x0)*(y1-y0)/4:1}
// Hedef ışık sütunları (teslim, yükleme, zincir) uzaktan yer göstermek içindir; tır 70 m'ye yaklaşınca sütun söner, yerdeki halka kalır.
// Yoksa yakında 26 m'lik saydam sütun kulenin, kanopinin önüne biniyor ve bir hata gibi görünüyor. 'visible'a dokunmaz, yalnız kamera katmanını değiştirir.
function sutunSondur(){if(typeof truck==='undefined'||!truck||!truck.g)return;const t=truck.g.position;for(const b of[typeof ringBeam!=='undefined'&&ringBeam,typeof pickBeam!=='undefined'&&pickBeam,typeof CZ!=='undefined'&&CZ&&CZ.beam]){if(!b)continue;const d=Math.hypot(b.position.x-t.x,b.position.z-t.z);b.layers.set(d<70?31:0);/* uzaklıkla söner: 120 m'ye kadar tam, 420 m'de tabanın %30'u */if(b.userData.isik)b.material.opacity=b.userData.isik*(b.userData.nab||1)*Math.max(.3,Math.min(1,1-(d-120)/430))}}
const _uc=updCamera;updCamera=function(dt){_uc(dt);try{ortuGuncelle(dt||.016)}catch(e){}try{sutunSondur()}catch(e){}};
const _br2=buildRegion;buildRegion=function(r){_br2(r);try{ortuKur()}catch(e){console.log('ortu',e)}};
window.ORTU_KUR=ortuKur;window.ORTU_SAY=()=>ORTU.length;window.ORTU_SOL=()=>_sol;window.ORTU_GIZ=()=>_giz;window.ORTU_TEST=(c)=>{camera.position.copy(c);_oT=0;ortuGuncelle(.1);return _sol.size};
})();
