/* Kervan Yolu · UZUN DORSE, LEVHALAR VE KORKULUK (26 Aralık 2026). Kanat dorsesi 56 m'ye, kule dorsesi 21 m'ye uzar; dar virajda ortası yol ekseninden 11-13 m
   içeri kayar. Levhayı her sefer için o kadar uzağa dikmek yanlış olur; gerçekte özel yük geçerken levha sökülür, sonra yerine takılır.
   Bu dosya aynısını yapar: uzun yük dorsedeyken gövdenin geçeceği levhalar kaldırılır (görüntü ve çarpma alanı), yük inince geri gelir.
   Levhalar levhaYaz(g) ile, çarpma alanı OBS'ye yazıldıktan hemen sonra bildirilir. Denetim: araclar/testler/uzun-dorse-denetimi.py */
(function(){
'use strict';
let L=[],yolu=null,hal='';
window.levhaYaz=g=>{if(yolu!==RS){yolu=RS;L=[];hal=''}L.push({g,o:OBS[OBS.length-1],r:OBS[OBS.length-1].r,kapali:false})};
/* LB boyunda gövdenin yoldaki duruşları (iki yön): bağlantı çekicinin izinde, arka boji aynı izde geride, gövde aradaki düz çizgi. İki iz: şerit çizgisini
   tam izleyen sürücü ve virajı içten kesen şerit takip (js/supurme.js). Bölge ve boy başına bir kez */
let DUR=null;
function duruslar(LB){if(DUR&&DUR.rs===RS&&DUR.LB===LB)return DUR;const nb=Math.ceil(LB/(ROADLEN/(NS-1))),C=LB/2+4,D={rs:RS,LB,C,M:new Map()}/* gövdenin ortasına göre C metrelik ızgara */,T=supurmeIz();
 for(const y of[1,-1]){const S=[];for(let i=y>0?2:NS-3;i>=2&&i<=NS-3;i+=y){const p=sideAt(i,y*LANE);const o=S[S.length-1];S.push([p.x,p.z,i,o?Math.atan2(o[0]-p.x,o[1]-p.z):0])}
  for(const Z of[S,T[y]]){let th=null;for(let k=1;k<Z.length;k++){const h=Z[k];let g=-1;for(let j=k-1,e=Math.max(0,k-nb*3);j>=e;j--)if(Math.hypot(Z[j][0]-h[0],Z[j][1]-h[1])>=LB){g=j;break}
   if(g<0)continue;const q=Z[g],o=Z[k-1];let t=Math.atan2(q[0]-h[0],q[1]-h[1]);
   /* firkete: açı makas sınırını aşınca dorse izi bırakır, kinematik döner (placeVehicles'taki kuralın aynısı) */if(th!==null&&Math.abs(angDiff(t,h[3]))>1.25){t=th+Math.hypot(h[0]-o[0],h[1]-o[1])/(10.5+(LB-10.5)*.17)*Math.sin(h[3]-th);const f=angDiff(t,h[3]);if(Math.abs(f)>1.25)t=h[3]+Math.sign(f)*1.25}
   th=t;const s=Math.sin(t),c=Math.cos(t),a=Math.floor((h[0]+s*LB/2)/C)*100003+Math.floor((h[1]+c*LB/2)/C);let l=D.M.get(a);if(!l)D.M.set(a,l=[]);l.push(h[0],h[1],s,c)}}}
 return DUR=D}
/* gövde bu noktadan geçer mi (r: nesnenin yarıçapı) */
function gecer(x,z,r,LB){const D=duruslar(LB),P=1.35+r+1.2/* sürücü payı */,cx=Math.floor(x/D.C),cz=Math.floor(z/D.C);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=D.M.get((cx+a)*100003+cz+b);if(l)for(let e=0;e<l.length;e+=4){const dx=x-l[e],dz=z-l[e+1],boy=dx*l[e+2]+dz*l[e+3];if(boy<-1||boy>LB+3)continue;if(Math.abs(dx*l[e+3]-dz*l[e+2])<P)return true}}
 return false}
/* kenar serbestliği (js/kati.js) levhayı yoldan uzağa iter, çarpma alanı eski yerinde kalıyordu: görünmez direk (27 Aralık 2026). Alan levhayla taşınır; kaldırılan levhanın alanı da kalkar */
function esle(){for(const l of L){l.o.x=l.g.position.x;l.o.z=l.g.position.z;if(l.g.userData.kenarGizli||!l.g.visible)l.r=l.o.r=0}}
const deger=(l,LB)=>gecer(l.g.position.x,l.g.position.z,l.r,LB);
/* Çelik korkuluk ve yol kenarı dikmeleri de aynı kuralla: gövdenin geçtiği kesim sökülür, yük inince takılır. Ray üçgenleri çizimden çıkar, dikmeler sıfır ölçeğe iner */
function rayKur(m,LB){const u=m.userData,g=m.geometry,ix=g.index;if(!u.tamIdx)u.tamIdx=ix.array.slice();u.kol=null;if(!(LB>0)){if(u.sokuk){ix.array.set(u.tamIdx);ix.needsUpdate=true;g.setDrawRange(0,Infinity);u.sokuk=0}return}
 const p=g.attributes.position,n=p.count/5,A=[];let s=0;for(let k=0;k<n;k++){A[k]=gecer(p.getX(k*5+4),p.getZ(k*5+4),.1,LB);if(A[k])s++}
 /* iki söküm arasında kalan 12 m'den kısa parça da sökülür */if(s)for(let k=0,b=-1;k<=n;k++){if(k<n&&!A[k]){if(b<0)b=k}else if(b>=0){if(k-b<7)for(let q=b;q<k;q++)A[q]=true;b=-1}}
 if(!s&&!u.sokuk)return;if(s)u.kol=A;let c=0;const T=u.tamIdx;for(let q=0;q<T.length;q+=3){const k=Math.floor(Math.min(T[q],T[q+1],T[q+2])/5);if(A[k]||A[k+1])continue;ix.array[c++]=T[q];ix.array[c++]=T[q+1];ix.array[c++]=T[q+2]}
 ix.needsUpdate=true;g.setDrawRange(0,c);u.sokuk=s}
/* ağaç: gövdenin geçtiği yerdeki ağaç da çekilir (gövdeyle birlikte tepesi, u.kol), katı dünyada da geçilir olur */
function tepeKur(u,q,k){const t=u.kol&&u.kol[q];if(!t)return;const a=t[0].instanceMatrix.array,o=t[1]*16,S=u.tepe||(u.tepe=new Map());if(k){if(!S.has(q))S.set(q,a.slice(o,o+12));for(let e=0;e<12;e++)a[o+e]=0}else if(S.has(q)){a.set(S.get(q),o);S.delete(q)}else return;t[0].instanceMatrix.needsUpdate=true}
function agacKur(LB){const S=new Set();for(const l of KD.h.values())for(const e of l){if(S.has(e)||!e.o||!e.o.isInstancedMesh||!e.o.userData.ince)continue;S.add(e);e.yok=LB>0&&gecer(e.position.x,e.position.z,.4,LB)}}
function dikmeKur(m,LB){const u=m.userData,M=m.instanceMatrix,a=M.array;if(!(LB>0)&&!u.sokuk)return;if(!u.sokuk)u.tamMat=a.slice();const T=u.tamMat;let s=0;
 for(let q=0;q<m.count;q++){const o=q*16,x=T[o+12],z=T[o+14];let k=false;if(LB>0&&(T[o]||T[o+2]))k=gecer(x,z,.1,LB)||!!(u.ray&&u.ray.userData.kol&&u.ray.userData.kol[q+2]);tepeKur(u,q,k);if(k){s++;for(let e=0;e<12;e++)a[o+e]=0}else for(let e=0;e<12;e++)a[o+e]=T[o+e]}
 M.needsUpdate=true;u.sokuk=s}
function kenarKur(LB){const D=[];scene.traverse(o=>{const u=o.userData;if(o.isInstancedMesh?(u.korkuluk||u.dikme||u.ince&&!u.gecirgen):(u.korkuluk&&u.i0!=null))D.push(o)});for(const o of D)(o.isInstancedMesh?dikmeKur:rayKur)(o,LB)}
function kur(LB){for(const l of L){const k=LB>0&&deger(l,LB);if(k===l.kapali)continue;l.kapali=k;if(k){l.v=l.g.visible;l.g.visible=false;l.o.r=0}else{l.g.visible=l.v;l.o.r=l.r}}kenarKur(LB);agacKur(LB)}
function adim(){if(yolu!==RS)return;const t=G&&G.job&&phase==='drive'&&G.job.type,yuk=(t==='kanat'||t==='kule')&&typeof CARGO!=='undefined'&&CARGO[t]&&CARGO[t].visible;
 const LB=!yuk?0:t==='kule'?21.5:10.5+TR_EXT+(G.job.kl80?8:0),y=String(LB);if(y===hal)return;if(hal==='')esle();hal=y;kur(LB)}
const _te=trailerExt;window.trailerExt=trailerExt=function(){const r=_te.apply(this,arguments);try{adim()}catch(e){console.warn('uzun-dorse.js',e)}return r};
window.UZUNDORSE=()=>({L,hal,deger,gecer});
})();
