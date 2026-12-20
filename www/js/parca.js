/* Kervan Yolu · PARÇA PARÇA ÇİZİM (20 Aralık 2026). Ölçüm (390×844, serbest sürüş): Trakya'da karede 707 bin üçgenin 414 binini yolun
   bütün dikmeleri (6905 örnek) veriyordu; Hatay'da portakal bahçesi ve sokak lambaları da aynı durumdaydı. Sebep: InstancedMesh'in
   kendi kutusu tek örneğe göre olduğundan frustumCulled=false, yani yolun her yerindeki örnek her karede ve gölge haritasında çiziliyordu.
   PARCA.bol(im): dolu bir InstancedMesh'i örnek sırasıyla (yol sırasıyla kurulmuş olmalı) küçük parçalara böler, her parçanın dünya küresini
   tutar; her çizimden hemen önce (gölge ve dikiz aynası dahil, sahnenin onBeforeRender'ı) kameraya `gor` metreden uzak ya da görüş dışında
   kalan parça çizilmez. Gizleme visible ile değil katmanla (layers) yapılır: çarpışma (katiDunyaVar, kdGorunur) ve kamera örtüsü gibi kurallar
   visible'a baktığı için uzaktaki ya da görüş dışındaki katı nesne katı kalır, başka kuralın gizlediği nesneye dokunulmaz.
   Konum, sayı, gölge ve userData aynı kalır; zemineOturt ve kenarSerbest parçaları ayrı ağ olarak görür.
   Yeni bölge kurulurken liste boşalır. Denetim: araclar/testler/parca-denetimi.py */
(function(){
'use strict';
let L=[];
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_ks=new THREE.Sphere(),_M=new THREE.Matrix4();
function guncelle(cam){if(!L.length||!cam)return;cam.updateMatrixWorld();_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);
 const cx=cam.position.x,cz=cam.position.z;
 for(const q of L){const dx=q.x-cx,dz=q.z-cz,g=q.gor+q.r;let on=dx*dx+dz*dz<g*g;if(on){_ks.center.set(q.x,q.y,q.z);_ks.radius=q.r+q.pay;on=_fr.intersectsSphere(_ks)}
  /* visible değil katman: çarpışma (katiDunyaVar → kdGorunur) ve başka kuralların gizlemesi visible'a bakar, çizim ve gölge katmana */
  q.m.layers.mask=on&&(!q.kosul||q.kosul())?q.mask:0}}
/* im: dolu InstancedMesh (parent'a eklenmiş). opt.n: parça başına örnek, opt.gor: görüş mesafesi (m), opt.pay: gölge payı (m), opt.kosul: ek görünürlük */
function bol(im,opt){opt=opt||{};const par=im.parent;if(!par||!im.count)return[im];const n=opt.n||96,c=im.count;
 im.updateMatrixWorld(true);if(!im.geometry.boundingSphere)im.geometry.computeBoundingSphere();const gs=im.geometry.boundingSphere,gr=gs.radius;
 const src=im.instanceMatrix.array,col=im.instanceColor;const out=[];
 for(let a=0;a<c;a+=n){const k=Math.min(n,c-a);const m=new THREE.InstancedMesh(im.geometry,im.material,k);
  m.instanceMatrix.array.set(src.subarray(a*16,(a+k)*16));m.instanceMatrix.needsUpdate=true;
  if(col){m.instanceColor=new THREE.InstancedBufferAttribute(col.array.slice(a*3,(a+k)*3),3);}
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,sc=0;
  for(let j=0;j<k;j++){_M.fromArray(src,(a+j)*16);if(Math.abs(_M.determinant())<1e-9)continue;_M.premultiply(im.matrixWorld);const e=_M.elements;const s=_M.getMaxScaleOnAxis();if(s>sc)sc=s;
   const x=e[12]+gs.center.x*s,y=e[13]+gs.center.y*s,z=e[14]+gs.center.z*s;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  m.castShadow=im.castShadow;m.receiveShadow=im.receiveShadow;m.renderOrder=im.renderOrder;m.frustumCulled=false;m.userData=Object.assign({},im.userData,{parca:1});
  m.position.copy(im.position);m.quaternion.copy(im.quaternion);m.scale.copy(im.scale);par.add(m);out.push(m);
  if(x0>x1){x0=x1=y0=y1=z0=z1=0}/* bütün örnekler gizli: küre boş yerde, zararsız */
  L.push({m,mask:m.layers.mask||1,x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2+gr*Math.max(1,sc),gor:opt.gor||500,pay:opt.pay==null?6:opt.pay,kosul:opt.kosul||null})}
 par.remove(im);return out}
window.PARCA={bol,liste:()=>L,guncelle};
{const _br=buildRegion;buildRegion=function(r){L=[];return _br(r)}}
{const _ob=scene.onBeforeRender;scene.onBeforeRender=function(){try{_ob.apply(this,arguments)}catch(e){}try{guncelle(arguments[2])}catch(e){}}}
})();
