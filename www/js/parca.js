/* Kervan Yolu · PARÇA PARÇA ÇİZİM (20–21 Aralık 2026). Ölçüm (390×844, serbest sürüş): Trakya'da karede 707 bin üçgenin 414 binini yolun
   bütün dikmeleri (6905 örnek) veriyordu; Hatay'da portakal bahçesi ve sokak lambaları, Bolu ve Karadeniz'de ağaç başına 800 üçgenlik orman
   da aynı durumdaydı. Sebep: InstancedMesh'in kendi kutusu tek örneğe göre olduğundan frustumCulled=false, yani her örnek her karede ve gölge
   haritasında çiziliyordu.
   PARCACIZ.bol(im, opt): dolu bir InstancedMesh'i parçalara böler (opt.sirala: önce konuma göre hücrelere; yoksa örnek sırasıyla, yol sırasıyla
   kurulmuş olmalı), her parçanın dünya küresini tutar; her çizimden hemen önce (gölge ve dikiz aynası dahil, sahnenin onBeforeRender'ı) kameraya
   `gor` metreden (gor:'sis' ise sisin bittiği yerden) uzak ya da görüş dışında kalan parça çizilmez. opt.lod {geo,m}: m metreden uzakta aynı
   biçimde kurulmuş az üçgenli geometri.
   Gizleme visible ile değil katmanla (layers) yapılır: çarpışma (katiDunyaVar, kdGorunur) ve kamera örtüsü gibi kurallar visible'a baktığı
   için uzaktaki ya da görüş dışındaki katı nesne katı kalır, başka kuralın gizlediği nesneye (dunya.js parcaAdim dahil) dokunulmaz.
   PARCACIZ.sonra(im, opt): bölge kuruluşundaki bütün geçişlerden (zemineOturt, kenarSerbest, katiDunyaKur) sonra, ilk çizimden hemen önce böler;
   asıl ağ yerinde ve hiç çizilmeden kalır, böylece çarpışma kaydındaki görünürlük zinciri değişmez.
   Konum, sayı, renk, gölge ve userData aynı kalır. Yeni bölge kurulurken liste boşalır. Denetim: araclar/testler/parca-denetimi.py */
(function(){
'use strict';
let L=[],BEKLE=[],YENILE=false;
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_ks=new THREE.Sphere(),_M=new THREE.Matrix4(),_v=new THREE.Vector3(),_g=new THREE.Vector3();
function guncelle(cam){if(BEKLE.length){const b=BEKLE;BEKLE=[];for(const[im,opt]of b){try{if(im.parent)bol(im,Object.assign({},opt,{asilKalsin:true}))}catch(e){console.log('parca',e)}}}
 if(!L.length||!cam)return;
 /* bölge kuruluşundaki geçişler (zemineOturt, kenarSerbest, yolZarfiTemizle) örnekleri bölmeden sonra oynatabilir: ilk çizimde küreler yeniden ölçülür */
 if(YENILE){YENILE=false;for(const q of L)kure(q)}
 cam.updateMatrixWorld();_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);
 const cx=cam.position.x,cz=cam.position.z,sis=scene.fog&&scene.fog.far?scene.fog.far*1.05:1300;
 /* Grafik ayarı (G152): görüş ve LOD uzaklıkları profilin uzaklık katsayısıyla (Düşük 0,7, Orta 1, Yüksek 1,35); 'sis' zaten sise bağlı */
 let uk=1;try{const GA=window.GrafikAyar;if(GA&&GA.profil)uk=GA.profil().uzaklik||1}catch(e){}
 /* gölge: güneş alçakken görüş dışındaki ağacın gölgesi görünen yere düşer; katman gölge geçişini de kapattığından küre gölge yönünde uzatılır */
 let gx=0,gz=0,gk=0;if(typeof sun!=='undefined'&&sun&&sun.castShadow&&renderer.shadowMap.enabled){_g.copy(sun.position);if(sun.target)_g.sub(sun.target.position);_g.normalize();if(_g.y>0.05){gk=Math.min(Math.hypot(_g.x,_g.z)/_g.y,6);const hl=Math.hypot(_g.x,_g.z)||1;gx=-_g.x/hl;gz=-_g.z/hl}}
 for(const q of L){const dx=q.x-cx,dz=q.z-cz,d2=dx*dx+dz*dz,g=(q.gor==='sis'?sis:q.gor*uk)+q.r;let on=d2<g*g;
  if(on){_ks.center.set(q.x,q.y,q.z);_ks.radius=q.r+q.pay;on=_fr.intersectsSphere(_ks);
   if(!on&&gk&&q.m.castShadow){const ug=Math.min(q.h*gk,120)/2;_ks.center.set(q.x+gx*ug,q.y,q.z+gz*ug);_ks.radius=q.r+q.pay+ug;on=_fr.intersectsSphere(_ks)}}
  /* visible değil katman: çarpışma (katiDunyaVar → kdGorunur) ve başka kuralların gizlemesi visible'a bakar, çizim ve gölge katmana */
  q.m.layers.mask=on&&(!q.kosul||q.kosul())?q.mask:0;
  if(on&&q.lod){const lm=q.lod.m*uk+q.r,uz=d2>lm*lm;const gg=uz?q.lod.geo:q.geo;if(q.m.geometry!==gg)q.m.geometry=gg}}}
/* parçanın dünya küresi: her örneğin geometri küresi merkezi örnek matrisiyle (dönüş dahil) dünyaya taşınır */
function kure(q){const m=q.m,gs=q.gs,gr=gs.radius;m.updateMatrixWorld(true);const src=m.instanceMatrix.array;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,sc=0;
 for(let j=0;j<m.count;j++){_M.fromArray(src,j*16);if(Math.abs(_M.determinant())<1e-9)continue;_M.premultiply(m.matrixWorld);const s=_M.getMaxScaleOnAxis();if(s>sc)sc=s;
  _v.copy(gs.center).applyMatrix4(_M);if(_v.x<x0)x0=_v.x;if(_v.x>x1)x1=_v.x;if(_v.y<y0)y0=_v.y;if(_v.y>y1)y1=_v.y;if(_v.z<z0)z0=_v.z;if(_v.z>z1)z1=_v.z}
 if(x0>x1){x0=x1=y0=y1=z0=z1=0}/* bütün örnekler gizli: küre boş yerde, zararsız */
 const rr=gr*Math.max(1,sc);q.x=(x0+x1)/2;q.y=(y0+y1)/2;q.z=(z0+z1)/2;q.r=Math.hypot(x1-x0,y1-y0,z1-z0)/2+rr;q.h=2*rr}
/* sıra: örneklerin yeni sırası (opt.sirala ise konum hücresine göre), parçalar: [başlangıç, adet] */
function sirasi(im,opt,c){const ix=[...Array(c).keys()];const kes=[];
 if(!opt.sirala){for(let a=0;a<c;a+=opt.n)kes.push([a,Math.min(opt.n,c-a)]);return{ix,kes}}
 const H=opt.hucre||150,e=im.instanceMatrix.array,anah=new Array(c);for(let k=0;k<c;k++)anah[k]=Math.floor(e[k*16+12]/H)*100003+Math.floor(e[k*16+14]/H);
 ix.sort((a,b)=>anah[a]-anah[b]||a-b);let a=0;while(a<c){let b=a;while(b<c&&anah[ix[b]]===anah[ix[a]])b++;for(let s=a;s<b;s+=opt.n)kes.push([s,Math.min(opt.n,b-s)]);a=b}return{ix,kes}}
/* im: dolu InstancedMesh (parent'a eklenmiş). opt.n: parça başına örnek, opt.gor: görüş (m ya da 'sis'), opt.pay: gölge payı (m), opt.kosul: ek görünürlük,
   opt.sirala/hucre: konuma göre gruplama, opt.lod: {geo,m} */
function bol(im,opt){opt=Object.assign({n:96},opt||{});const par=im.parent;if(!par||!im.count)return[im];const c=im.count;
 im.updateMatrixWorld(true);if(!im.geometry.boundingSphere)im.geometry.computeBoundingSphere();const gs=im.geometry.boundingSphere;
 const src=im.instanceMatrix.array,col=im.instanceColor;const{ix,kes}=sirasi(im,opt,c);const out=[];
 for(const[a,k]of kes){const m=new THREE.InstancedMesh(im.geometry,im.material,k);const ma=m.instanceMatrix.array;const ca=col?new Float32Array(k*3):null;
  for(let j=0;j<k;j++){const s0=ix[a+j];ma.set(src.subarray(s0*16,s0*16+16),j*16);if(ca)ca.set(col.array.subarray(s0*3,s0*3+3),j*3)}
  m.instanceMatrix.needsUpdate=true;if(ca)m.instanceColor=new THREE.InstancedBufferAttribute(ca,3);
  m.castShadow=im.castShadow;m.receiveShadow=im.receiveShadow;m.renderOrder=im.renderOrder;m.frustumCulled=false;m.customDepthMaterial=im.customDepthMaterial;m.customDistanceMaterial=im.customDistanceMaterial;
  m.userData=Object.assign({},im.userData,{parca:1});/* sıra değişince gövde→tepe eşlemesi (kol) geçersiz; yalnız kuruluşta kullanılır */if(opt.sirala||opt.asilKalsin)delete m.userData.kol;if(opt.asilKalsin){delete m.userData.ince;m.userData.dikme=1/* geniş yük: çizilen kopya da çekilir (uzun-dorse.js) */}
  m.position.copy(im.position);m.quaternion.copy(im.quaternion);m.scale.copy(im.scale);par.add(m);out.push(m);
  const q={m,mask:m.layers.mask||1,geo:im.geometry,gs,lod:opt.lod||null,x:0,y:0,z:0,r:0,h:0,gor:opt.gor||500,pay:opt.pay==null?6:opt.pay,kosul:opt.kosul||null};kure(q);L.push(q)}
 if(opt.asilKalsin){im.layers.mask=0;im.userData.parcaAsil=1}else par.remove(im);return out}
function sonra(im,opt){if(im&&im.isInstancedMesh)BEKLE.push([im,opt||{}])}
window.PARCACIZ={bol,sonra,liste:()=>L,guncelle,kure};
{const _br=buildRegion;buildRegion=function(r){L=[];BEKLE=[];YENILE=true;return _br(r)}}
{const _ob=scene.onBeforeRender;scene.onBeforeRender=function(){try{_ob.apply(this,arguments)}catch(e){}try{guncelle(arguments[2])}catch(e){}}}
})();
