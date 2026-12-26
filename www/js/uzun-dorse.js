/* Kervan Yolu · UZUN DORSE VE LEVHALAR (26 Aralık 2026). Kanat dorsesi 56 m'ye, kule dorsesi 21 m'ye uzar; dar virajda ortası yol ekseninden 11-13 m
   içeri kayar. Levhayı her sefer için o kadar uzağa dikmek yanlış olur; gerçekte özel yük geçerken levha sökülür, sonra yerine takılır.
   Bu dosya aynısını yapar: uzun yük dorsedeyken gövdenin geçeceği levhalar kaldırılır (görüntü ve çarpma alanı), yük inince geri gelir.
   Levhalar levhaYaz(g) ile, çarpma alanı OBS'ye yazıldıktan hemen sonra bildirilir. Denetim: araclar/testler/uzun-dorse-denetimi.py */
(function(){
'use strict';
let L=[],yolu=null,hal='';
window.levhaYaz=g=>{if(yolu!==RS){yolu=RS;L=[];hal=''}L.push({g,o:OBS[OBS.length-1],r:OBS[OBS.length-1].r,kapali:false})};
/* dorse boyu LB iken iki yönden de geçerken levhaya değer mi: çekici şeritte, arka boji şerit izinde, gövde aradaki düz çizgi */
function deger(l,LB){const x=l.g.position.x,z=l.g.position.z,ds=ROADLEN/(NS-1),nb=Math.ceil(LB/ds),i0=roadIdx({x,z}),P=1.35+l.r+1.2/* sürücü payı */;
 for(const y of[1,-1])for(let k=-2;k<=nb+2;k++){const i=i0+y*k;if(i<2||i>NS-3)continue;const h=sideAt(i,y*LANE);let b=null;
  for(let j=i-y;j>1&&j<NS-2&&Math.abs(j-i)<nb*2+4;j-=y){const q=sideAt(j,y*LANE);if(Math.hypot(q.x-h.x,q.z-h.z)>=LB){b=q;break}}
  if(!b)continue;const ux=(b.x-h.x)/LB,uz=(b.z-h.z)/LB,dx=x-h.x,dz=z-h.z,boy=dx*ux+dz*uz;if(boy<-1||boy>LB+3)continue;if(Math.abs(dx*uz-dz*ux)<P)return true}
 return false}
function kur(LB){for(const l of L){const k=LB>0&&deger(l,LB);if(k===l.kapali)continue;l.kapali=k;if(k){l.v=l.g.visible;l.g.visible=false;l.o.r=0}else{l.g.visible=l.v;l.o.r=l.r}}}
function adim(){if(yolu!==RS)return;const t=G&&G.job&&phase==='drive'&&G.job.type,yuk=(t==='kanat'||t==='kule')&&typeof CARGO!=='undefined'&&CARGO[t]&&CARGO[t].visible;
 const LB=!yuk?0:t==='kule'?21.5:10.5+TR_EXT+(G.job.kl80?8:0),y=String(LB);if(y===hal)return;hal=y;kur(LB)}
const _te=trailerExt;window.trailerExt=trailerExt=function(){const r=_te.apply(this,arguments);try{adim()}catch(e){console.warn('uzun-dorse.js',e)}return r};
window.UZUNDORSE=()=>({L,hal,deger});
})();
