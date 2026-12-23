/* Tır ve dorse parça birleştirme (22 Aralık 2026, PERFORMANS-RAPORU.md "Draw call"). Tır + dorse karede ≈400 çizim çağrısıydı (gölge dahil):
   aynı gruptaki, aynı malzemeli sabit parçalar (dorsenin yansıtıcı şerit kutuları, lamba gövdeleri, levhalar) tek ağda çizilir.
   Kural: asıl parçalar yerinde kalır, visible'a dokunulmaz (çarpışma, kamera, tır modeli, kabin, acil.js hepsi asıl parçaya bakar); yalnız çizimden
   katmanla çekilir (layers.mask=0), birleşik ağ aynı gruba eklenir. Her karede asıl parçaların görünürlüğü, malzemesi, yeri ve gölgesi denetlenir:
   biri değişirse o grubun birleşik ağı yeniden kurulur; 5 sn içinde üç kez değişen parça (yanıp sönen, dönen, kayan) birleştirmeden kalıcı çıkar.
   Dönen tekerler kendi gruplarında kaldığı için birleşmez. Denetim: araclar/testler/birlestir-denetimi.py */
(function(){
'use strict';
const SINIR=6000;            /* üye başına en çok köşe: büyük model parçası zaten tek çağrıdır */
const OYNAK=3;               /* 5 sn içinde bu kadar değişen parça birleştirmeden çıkar */
const PAR=new Map();         /* parent -> {uyeler:Set, kumeler:[{L,mesh,imza}]} */
let sonTara=0,sonBak=0;
const _nm=new THREE.Matrix3(),_v=new THREE.Vector3();
const bosOBR=THREE.Object3D.prototype.onBeforeRender;
function aday(o){
 if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.parent)return false;
 const u=o.userData;if(u.birlesik||u.birOynak||u.parcaAsil||u.parca)return false;
 if(Array.isArray(o.material)||!o.material)return false;
 if(o.material.transparent)return false;   /* saydam parça (tepe lambası kubbesi) kendi derinlik sıralamasını korur */
 if(o.onBeforeRender!==bosOBR||o.customDepthMaterial||o.customDistanceMaterial)return false;
 if(!u.birUye&&o.layers.mask!==1)return false;
 const g=o.geometry;if(!g||!g.isBufferGeometry||!g.attributes.position)return false;   /* tek malzemede geometri grupları (BoxGeometry'nin 6 yüzü) önemsiz */
 if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return false;
 if(g.attributes.position.count>SINIR)return false;
 for(const a in g.attributes){const at=g.attributes[a];if(at.isInterleavedBufferAttribute||!(at.array instanceof Float32Array))return false}
 if(g.index&&!(g.index.array instanceof Uint16Array||g.index.array instanceof Uint32Array))return false;
 return true}
function anahtar(o){return [o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,o.renderOrder,o.frustumCulled?1:0,Object.keys(o.geometry.attributes).sort().join(',')].join('|')}
function imza(o){const p=o.position,q=o.quaternion,s=o.scale;return [o.visible?1:0,o.material&&o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,o.parent,o.geometry,p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z]}
/* her karede: bellek ayırmadan alan alan karşılaştırma */
function degisti(o,a){const p=o.position,q=o.quaternion,s=o.scale;return a[0]!==(o.visible?1:0)||a[1]!==(o.material&&o.material.uuid)||a[2]!==(o.castShadow?1:0)||a[3]!==(o.receiveShadow?1:0)||a[4]!==o.parent||a[5]!==o.geometry||
 a[6]!==p.x||a[7]!==p.y||a[8]!==p.z||a[9]!==q.x||a[10]!==q.y||a[11]!==q.z||a[12]!==q.w||a[13]!==s.x||a[14]!==s.y||a[15]!==s.z}
function geoKur(L){
 const g0=L[0].geometry,ad=Object.keys(g0.attributes);let n=0;
 for(const o of L){const g=o.geometry;n+=g.index?g.index.count:g.attributes.position.count}
 const A={};for(const a of ad)A[a]={s:g0.attributes[a].itemSize,d:new Float32Array(n*g0.attributes[a].itemSize)};
 let k=0;
 for(const o of L){o.updateMatrix();const M=o.matrix;_nm.getNormalMatrix(M);const ters=M.determinant()<0;
  const g=o.geometry,ix=g.index?g.index.array:null,c=ix?ix.length:g.attributes.position.count;
  for(const a of ad){const at=g.attributes[a].array,s=A[a].s,d=A[a].d;
   for(let i=0;i<c;i++){
    /* aynalı (eksi ölçekli) parçada üçgenin yönü çevrilir, yoksa arka yüz elenir */
    const ii=ters?(i%3===1?i+1:i%3===2?i-1:i):i;const j=ix?ix[ii]:ii,o2=(k+i)*s,b=j*s;
    if(a==='position'){_v.set(at[b],at[b+1],at[b+2]).applyMatrix4(M);d[o2]=_v.x;d[o2+1]=_v.y;d[o2+2]=_v.z}
    else if(a==='normal'){_v.set(at[b],at[b+1],at[b+2]).applyMatrix3(_nm).normalize();d[o2]=_v.x;d[o2+1]=_v.y;d[o2+2]=_v.z}
    else for(let q=0;q<s;q++)d[o2+q]=at[b+q]}}
  k+=c}
 const out=new THREE.BufferGeometry();for(const a of ad)out.setAttribute(a,new THREE.BufferAttribute(A[a].d,A[a].s));
 out.computeBoundingSphere();out.computeBoundingBox();return out}
function kumeKur(par,L){
 const gor=L.filter(o=>o.visible);let mesh=null;
 if(gor.length){const o0=L[0];mesh=new THREE.Mesh(geoKur(gor),o0.material);
  mesh.castShadow=o0.castShadow;mesh.receiveShadow=o0.receiveShadow;mesh.renderOrder=o0.renderOrder;mesh.frustumCulled=o0.frustumCulled;
  /* birleşik ağ çarpışmaya, kamera örtüsüne, kenar kurallarına girmez: asıl parçalar orada durur */
  mesh.userData={birlesik:1,gecirgen:true,uye:L.length};mesh.name='birlesik';par.add(mesh);
  /* renderer sahnenin dünya matrislerini onBeforeRender'dan önce günceller: yeni ağ bu karede kimlik matrisiyle (başlangıç noktasında) çizilmesin */
  mesh.updateWorldMatrix(true,false)}
 for(const o of L){if(!o.userData.birUye){o.userData.birUye=1;o.userData.birMask=o.layers.mask}o.layers.mask=0}
 return {L,mesh,imza:L.map(imza)}}
function coz(par){const P=PAR.get(par);if(!P)return;
 for(const k of P.kumeler){if(k.mesh){par.remove(k.mesh);k.mesh.geometry.dispose()}
  for(const o of k.L){if(o.userData.birUye){o.layers.mask=o.userData.birMask||1;delete o.userData.birUye;delete o.userData.birMask}}}
 PAR.delete(par)}
function kur(par,adaylar){
 coz(par);const kume=new Map();
 for(const o of adaylar){const a=anahtar(o);if(!kume.has(a))kume.set(a,[]);kume.get(a).push(o)}
 const P={uyeler:new Set(adaylar),kumeler:[]};
 for(const L of kume.values())if(L.length>1)P.kumeler.push(kumeKur(par,L));
 PAR.set(par,P)}
/* kökler: tır ve dorse (yeniden kurulsa da her taramada güncel olanı) */
function kokler(){const R=[];try{if(typeof truck!=='undefined'&&truck&&truck.g)R.push(truck.g)}catch(e){}try{if(typeof trailer!=='undefined'&&trailer&&trailer.g)R.push(trailer.g)}catch(e){}return R}
function tara(){
 const by=new Map();
 for(const r of kokler())r.traverse(o=>{if(aday(o)){const p=o.parent;if(!by.has(p))by.set(p,[]);by.get(p).push(o)}});
 for(const [p,P] of PAR){if(!by.has(p))coz(p)}
 for(const [p,L] of by){const P=PAR.get(p);
  if(!P||L.length!==P.uyeler.size||L.some(o=>!P.uyeler.has(o)))kur(p,L)}}
const _yeni=[];
function bak(){
 _yeni.length=0;
 PAR.forEach((P,p)=>{let bozuk=false;
  for(const k of P.kumeler)for(let i=0;i<k.L.length;i++){const o=k.L[i];
   if(degisti(o,k.imza[i])){bozuk=true;const u=o.userData,t=performance.now();
    /* seyrek değişim (kabine girip çıkmak, yük değişimi) sayılmaz: 5 sn içinde üç değişim oynaktır */
    const z=u.birDegisZ||(u.birDegisZ=[]);z.push(t);if(z.length>OYNAK)z.shift();if(z.length>=OYNAK&&t-z[0]<5000)u.birOynak=1}}
  if(bozuk)_yeni.push(p)});
 for(const p of _yeni){const P=PAR.get(p);const L=[...P.uyeler].filter(o=>o.parent===p&&aday(o));kur(p,L)}}
function guncelle(){
 const t=performance.now();if(t-sonBak<6)return;sonBak=t;   /* ayna kameraları aynı karede yeniden çizer: bir kez bak */
 if(t-sonTara>400){sonTara=t;tara()}
 bak()}
window.BIRLESTIR={guncelle,tara,liste:()=>PAR,
 /* denetim için: beklemeden tara ve bak */
 zorla(){tara();bak()},
 /* denetim için: birleştirmeyi kapat/aç */
 kapat(){for(const p of [...PAR.keys()])coz(p);BIRLESTIR.kapali=true},ac(){BIRLESTIR.kapali=false;sonTara=0}};
{const _ob=scene.onBeforeRender;scene.onBeforeRender=function(){try{_ob.apply(this,arguments)}catch(e){}if(!BIRLESTIR.kapali){try{guncelle()}catch(e){console.log('birlestir',e)}}}}
})();
