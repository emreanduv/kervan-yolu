/* Kervan Yolu · İNCE DİREK (Emre, 26 Aralık 2026: "kalan iki küçük kusuru da düzelt"). Levha direği tırın içinden geçmez.
   Hareket engeli (engel) yalnız YENİ değilen cisme bakar; tır direğe değmişken gaza basılınca direk gövdenin içine giriyordu. Burada direğin gövdeye
   ne kadar girdiği ölçülür: yeni konumda daha derine giriyorsa hareket durur, uzaklaşan ve boyunca kayan hareket serbesttir.
   Geri giderken uzamış dorsenin (kanat 59 m, kule 24 m) gövdesi arkaya kadar sayılır, dorsenin döneceği açıyla.
   TAKILMA YOK: tır 1 m'den az yer değiştirirken iki yönde de duruyorsa dibindeki direkler, 30 m uzaklaşana dek engel olmaktan çıkar. Denetim: araclar/testler/uzun-dorse-denetimi.py (U4, U5) */
(function(){
'use strict';
const INCE=.6;
/* direğin gövde dikdörtgenine girme derinliği; değmiyorsa 0 */
function derin(o,px,pz,h,x0,x1,z0,z1){const s=Math.sin(h),c=Math.cos(h),dx=o.x-px,dz=o.z-pz,lz=dx*s+dz*c,lx=dx*c-dz*s;return Math.max(0,Math.min(lx-x0,x1-lx,lz-z0,z1-lz)+o.r)}
function direkte(v,nx,nz){const dx=nx-v.x,dz=nz-v.z;if(!dx&&!dz)return false;const yol=-(Math.sin(v.h)*dx+Math.cos(v.h)*dz),K=[];
 const t=cevreKutu(truck.g,false);if(!t.isEmpty())K.push([v.h,v.h,t.min.x,t.max.x,t.min.z,t.max.z]);
 const e=trailer.ext||0;if(trailer.g&&trailer.g.visible&&(yol<0||e<=.3)){const b=cevreKutu(trailer.g,false);if(!b.isEmpty())K.push([trailer.th,trailer.th+yol/trailer.L*Math.sin(v.h-trailer.th),b.min.x,b.max.x,b.min.z,b.max.z+e])}
 for(const o of OBS){if(o.serbest||!o.c||!(o.r>0)||o.r>INCE)continue;const ux=o.x-v.x,uz=o.z-v.z;if(ux*ux+uz*uz>4900)continue;
  for(const k of K){const y=derin(o,nx,nz,k[1],k[2],k[3],k[4],k[5]);if(y>0&&y>derin(o,v.x,v.z,k[0],k[2],k[3],k[4],k[5])+1e-5)return true}}
 return false}
/* iki yönde de kapanan yer */let yer=null,birak=[];
/* 30 m uzaklaşınca bırakılan direkler yeniden engel olur; her harekette bakılır */
function geriAl(v){if(birak.length&&Math.hypot(v.x-birak.x,v.z-birak.z)>30){for(const o of birak)o.serbest=false;birak=[]}}
function sikisma(v,yol){
 if(!yer||Math.hypot(v.x-yer.x,v.z-yer.z)>1)yer={x:v.x,z:v.z,on:false,geri:false};if(yol>0)yer.on=true;else yer.geri=true;if(!(yer.on&&yer.geri))return false;
 const t=cevreKutu(truck.g,false),K=[];if(!t.isEmpty())K.push([v.h,t]);if(trailer.g&&trailer.g.visible){const b=cevreKutu(trailer.g,false);if(!b.isEmpty())K.push([trailer.th,b])}let n=0;
 for(const o of OBS){if(o.serbest||!o.c||!(o.r>0)||o.r>INCE)continue;if(K.some(([h,b])=>derin(o,v.x,v.z,h,b.min.x-.5,b.max.x+.5,b.min.z-1.2,b.max.z+(trailer.ext||0)+1.2)>0)){o.serbest=true;birak.push(o);n++}}
 if(n){birak.x=v.x;birak.z=v.z}yer=null;return n>0}
/* hareketi kesen yalnız yakındaki ince direk mi */function direkten(v,nx,nz){const D=OBS.filter(o=>!o.serbest&&o.c&&o.r>0&&o.r<=INCE&&(o.x-v.x)**2+(o.z-v.z)**2<400);if(!D.length)return false;for(const o of D)o.serbest=true;try{return!_en(v,nx,nz)}finally{for(const o of D)o.serbest=false}}
const _en=engel;window.engel=engel=function(v,nx,nz){if(v!==truck.v)return _en(v,nx,nz);geriAl(v);const kapali=()=>_en(v,nx,nz)||direkte(v,nx,nz);if(!kapali())return false;
 const yol=-(Math.sin(v.h)*(nx-v.x)+Math.cos(v.h)*(nz-v.z));if(sikisma(v,yol))return kapali();
 /* geri çıkış da kapalıysa ne yapacağını söyle (ileri çoğunlukla açıktır; o da kapalıysa ikisi denenince direk bırakılır) */if(G&&!(G.warnT>0)&&direkten(v,nx,nz)){toast(yol<0?(L==='tr'?'Direğe değiyorsun. Önce ileri git, olmazsa yine geri bas.':'You are touching a post. Go forward; if you cannot, press reverse again.')
  /* ileride: şerit yardımı aynı direğe yeniden sürüyordu, oyuncu yalnız "Çarpışma" görüyordu (PR #80 denetimi, 27 Aralık 2026) */:(L==='tr'?'Direğe çarptın. Geri git, sonra elle dön.':'You hit a post. Reverse, then steer around it by hand.'),'#ffe08a',2.6);G.warnT=2.6}
 return true};
window.DIREK={direkte};
})();
