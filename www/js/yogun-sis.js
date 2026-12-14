/* Kervan Yolu · KATMANLI SİS VE YOĞUN SİS (14 Aralık 2026).
   Kaynak: Emre'nin Sapanca'da çektiği fotoğraflar ve otoyol videosu (proje belgesi: gerçek referans fotoğrafları, 4. bölüm):
   sis yamacın orta kotunda yatay bir şerit, ağaç tepeleri içinde kaybolur; otoyolda yoğun sis anında görüş 100–150 m.
   · Sis şeritleri: sisli bölgelerde (Karadeniz, Ankara–İstanbul Otoyolu / Bolu Dağı) yolun üstündeki yamaçlarda, yoldan en az 55 m uzakta,
     yatay ve yumuşak sis bantları. Tırın çevresinde dönen az sayıda parça (uzun rotada da aynı maliyet), sisin içinde rüzgârla yavaşça kayar.
   · Yoğun sis: bu bölgelerde ara sıra (kariyerde sefer numarasına bağlı %50, serbest sürüşte %50) rotanın yüksek kesiminde ≈1 km boyunca görüş
     140 m'ye iner; giriş ve çıkış 160 m'de yumuşak. Gök de griye döner. Hız sınırı değişmez, uyarı görüşe göre yavaşlamayı söyler.
   Tek yer: bu dosya. Kancalar: buildRegion, resetGame, setTOD (taban sis değerlerini kaydeder), EXT.step. Katı değil, kamera örtüsüne girmez. */
(function(){
'use strict';
Object.assign(STR.tr,{sis_gir:'Yoğun sis: görüş 150 m. Yavaşla, önündeki araçla aranı aç.',sis_hiz:'Sisli havada görüşüne göre yavaşla: en çok 50 km/sa.',sis_cik:'Sis açılıyor.',c_sisT:'Yoğun sis',c_sis:'Dağ yolunda bulut yere iner, görüş 150 m\'ye düşer. Görebildiğin mesafede durabileceğin hızla git: en çok 50 km/sa. Karşıdan gelen aracın farını geç fark edersin, sağında kal.'});
Object.assign(STR.en,{sis_gir:'Dense fog: visibility 150 m. Slow down and keep your distance.',sis_hiz:'In fog drive at a speed you can stop within what you see: max 50 km/h.',sis_cik:'The fog is lifting.',c_sisT:'Dense fog',c_sis:'On mountain roads the cloud comes down to the road and visibility drops to 150 m. Drive at a speed you can stop within what you see: max 50 km/h. You will spot oncoming headlights late; keep right.'});
if(typeof COACH!=='undefined')COACH.sis=['c_sisT','c_sis'];
if(typeof HELP!=='undefined'){HELP.tr.splice(12,0,['Yoğun sis','Karadeniz yaylasında ve Bolu Dağı\'nda bulut ara sıra yola iner: görüş 150 m\'ye düşer, gök griye döner. Görebildiğin mesafede durabileceğin hızla git (en çok 50 km/sa), önündeki araçla aranı aç, sağında kal.']);
 HELP.en.splice(12,0,['Dense fog','On the Black Sea plateau and Bolu Mountain the cloud sometimes comes down to the road: visibility drops to 150 m and the sky turns grey. Drive at a speed you can stop within what you see (max 50 km/h), keep your distance and keep right.'])}

const SISLI={karadeniz:1,bolu:1};
let S=null,TAB=null,K=0;window.YOGUN_SIS=()=>({S,K,TAB});
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* yumuşak, yatay uzun sis dokusu: üst üste binen bulanık lekeler */
function sisDoku(){return ctex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let k=0;k<26;k++){const x=w*(.12+Math.random()*.76),y=h*(.35+Math.random()*.3),r=h*(.18+Math.random()*.25);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
 const m=g.createLinearGradient(0,0,w,0);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.18,'rgba(0,0,0,0)');m.addColorStop(.82,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=m;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'})}
/* yoğun sis yeri: rotanın yüksek kesimi (otoyol aktarma gişesinden uzak), ≈1 km */
function yerSec(){if(typeof RY==='undefined')return null;const L=Math.round(1000/(ROADLEN/(NS-1)));let bi=-1,bh=-1e9;for(let i=Math.floor(NS*.3);i<NS-L-200;i+=10){if(typeof otoyolda==='function'&&(otoyolda(i,60)||otoyolda(i+L,60)))continue;const h=RY[i+(L>>1)];if(h>bh){bh=h;bi=i}}return bi<0?null:{i0:bi,i1:bi+L}}
function kur(root){const tex=sisDoku();const N=MOBILE?14:24;const P=[];for(let k=0;k<N;k++){const m=new THREE.SpriteMaterial({map:tex,color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:true});const s=new THREE.Sprite(m);s.renderOrder=2;root.add(s);P.push({s,i:-1,off:0,y:0,a:.3,w:120,dr:0})}
 const kub=new THREE.Mesh(new THREE.SphereGeometry(900,24,12),new THREE.MeshBasicMaterial({color:0xc9ced3,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}));kub.renderOrder=-1;kub.visible=false;root.add(kub);
 return {P,kub,y:yerSec(),on:false,gir:0}}
/* sis parçası: tırın önünde 120–900 m, yolun 55–420 m yanında, yolun üstündeki yamaçta (arazi yoldan yüksekse); yükseklik: zemin + 10..32 m */
function yerlestir(o,tf,sgn){for(let d=0;d<8;d++){const i=Math.round(clamp(tf+sgn*(60+Math.random()*350),2,NS-3));const off=(Math.random()<.5?-1:1)*(55+Math.random()*365);const p=sideAt(i,off);const g=getH(p.x,p.z);if(g<(RY[i]||0)+4&&d<6)continue;
  o.i=i;o.off=off;o.y=g+10+Math.random()*22;o.w=110+Math.random()*120;o.a=.28+Math.random()*.3;o.dr=(Math.random()-.5)*1.2;o.x=p.x;o.z=p.z;o.s.scale.set(o.w,o.w*.22,1);o.s.position.set(o.x,o.y,o.z);o.s.material.rotation=(Math.random()-.5)*.08;o.t=0;return}o.i=-1}
function adim(dt){if(!S||!G)return;const v=truck.v,tf=roadF(v),sgn=G.trSgn||1,ds=ROADLEN/(NS-1);
 for(const o of S.P){const geri=(tf-o.i)*sgn*ds;if(o.i<0||geri>120||geri<-1000){yerlestir(o,tf,sgn);o.s.material.opacity=0}
  if(o.i<0)continue;o.t+=dt;o.x+=o.dr*dt;o.s.position.set(o.x,o.y+Math.sin(o.t*.2)*.8,o.z);const yak=Math.hypot(o.x-camera.position.x,o.z-camera.position.z);o.s.material.opacity=o.a*Math.min(1,o.t/4)*ss(40,140,yak)}
 /* yoğun sis */let hedef=0;if(S.on&&S.y){const a=S.y.i0,b=S.y.i1,f=160/ds;hedef=ss(a-f,a+f*.3,tf)*(1-ss(b-f*.3,b+f,tf))}
 K+=(hedef-K)*Math.min(1,dt*1.4);if(K<.002)K=0;
 if(TAB&&scene.fog&&(K>0||S.uyg)){S.uyg=K>0;scene.fog.near=TAB.n+(6-TAB.n)*K;scene.fog.far=TAB.f+(140-TAB.f)*K;const gc=CUR_TOD==='gece'?0x20252c:CUR_TOD==='aksam'?0x8b8c90:0xc9ced3;scene.fog.color.copy(TAB.c).lerp(_c.setHex(gc),K*.85);
  S.kub.visible=K>0;if(K>0){S.kub.position.copy(camera.position);S.kub.material.color.copy(scene.fog.color);S.kub.material.opacity=Math.min(.97,K*1.05)}}
 if(phase==='drive'&&state==='play'){if(K>.35&&!S.gir){S.gir=1;toast(T('sis_gir'),'#cfe6ff',3);G.warnT=3;if(typeof coach==='function')coach('sis')}
  if(S.gir===1&&K>.5&&Math.abs(v.speed)*3.6>55){S.hizT=(S.hizT||0)+dt;if(S.hizT>3&&G.warnT<=0){toast(T('sis_hiz'),'#ffb36b',2.4);G.warnT=4;S.hizT=-6}}
  if(S.gir===1&&K<.08&&hedef===0){S.gir=2;toast(T('sis_cik'),'#cfe6ff',1.8)}}}
const _c=new THREE.Color();
const _sT=setTOD;window.setTOD=setTOD=function(k){_sT(k);try{if(scene.fog)TAB={n:scene.fog.near,f:scene.fog.far,c:scene.fog.color.clone()}}catch(e){}};
const _br=buildRegion;window.buildRegion=buildRegion=function(r){_br(r);S=null;K=0;try{if(!SISLI[r])return;const root=new THREE.Group();root.name='sis';root.userData.gecirgen=1;root.userData.sis=1;scene.add(root);if(typeof WOBJ!=='undefined')WOBJ.push(root);S=kur(root)}catch(e){console.log('sis',e);S=null}};
const _rg=resetGame;window.resetGame=resetGame=function(m,n){const r=_rg.apply(this,arguments);try{K=0;if(S){S.on=m==='career'?hash2(n||1,9113)<.5:Math.random()<.5;S.gir=0;S.hizT=0;for(const o of S.P){o.i=-1;o.s.material.opacity=0}}if(TAB&&scene.fog){scene.fog.near=TAB.n;scene.fog.far=TAB.f;scene.fog.color.copy(TAB.c)}}catch(e){}return r};
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(run||phase==='drive')adim(dt||1/60)}catch(e){console.log(e)}return r}});
})();
