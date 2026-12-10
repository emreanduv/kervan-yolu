/* Kervan Yolu · VİTRİN MODU (Emre, 2 Aralık 2026: "Kervan Yolu kendi kendine oynasa insanlar izlese").
   Yalnız adreste ?vitrin varsa çalışır; mağaza derlemelerinde hiçbir şeyi değiştirmez.
   Canlı yayının orta alanı (Mr. Anduv! Mağaza Vitrini) için: oyun kendi kendine sürer.
   · Dil sorusu yayında atlanır (?dil=en ile İngilizce), oyuncunun kaydına dokunulmaz (kayıt yazılmaz).
   · Serbest Sürüş: limanda yükü alır, gümrük ve kapıdan geçer, şerit takip + hız sabitleyici + hız limitleyiciyle sahaya gider, teslim eder.
     Oyunun kendi sürüş destek sistemleri (js/surucu.js) kullanılır; manevra alanlarında aynı mantıkla direksiyon bu dosyadadır.
   · Çıkan her iş düğmesine (muayene, kantar, yakıt, dozer, zincir, aracı yola çıkar…) izleyici görsün diye bir an bekleyip basar.
   · Teslimden sonra sıradaki bölgeye ve günün başka saatine geçer; kamera ≈30 sn'de bir değişir (takip / kabin / yavaş dönen takip).
   · Takılırsa: 25 sn ilerleme yoksa "aracı yola çıkar", 3 kez olursa sıradaki bölge. */
(function(){
'use strict';
const Q=new URLSearchParams(location.search);if(!Q.has('vitrin'))return;
window.VITRIN=true;
const css=document.createElement('style');css.textContent=`body.vitrin #cl,body.vitrin #cr,body.vitrin #adas,body.vitrin #hPause,body.vitrin #bcam,body.vitrin #bHorn,body.vitrin #bHaz,body.vitrin #hFM,body.vitrin #hSnd,body.vitrin #act,body.vitrin #coach,body.vitrin #rateBox,body.vitrin .pedal,body.vitrin [data-vgizle]{display:none!important}body.vitrin{cursor:none}`;document.head.appendChild(css);
const REGS=()=>{const k=(typeof REG_KEYS!=='undefined'?REG_KEYS:['marmara']).slice();const g=Math.floor(Date.now()/864e5);for(let i=k.length-1;i>0;i--){const j=(g*7+i*13)%(i+1);[k[i],k[j]]=[k[j],k[i]]}return k};
let sira=0,bitT=-1,durT=0,sonI=-1,kurtar=0,kamT=0,kamS=-1,yeni=0,btT=-1,araT=-1;
const $=id=>document.getElementById(id);
function gizle(){/* dokunmatik pedallar ve oklar: kimlikleri sürüme göre değişebilir, metinden bulunur */for(const id of['gasT','brkT']){const e=$(id);if(e){let p=e;for(let k=0;k<3&&p&&p.parentElement&&p.parentElement!==document.body;k++)p=p.parentElement;(p||e).setAttribute('data-vgizle','1')}}}
function basla(){if(typeof pickLang!=='function'||typeof startGame!=='function'||typeof SAVE==='undefined')return setTimeout(basla,200);
 document.body.classList.add('vitrin');
 /* oyuncunun kaydı korunur: vitrin hiçbir şey yazmaz */try{save=function(){}}catch(e){}
 SAVE.tips=new Proxy({},{get:()=>1,set:()=>true});SAVE.rateAsks=99;SAVE.rated=1;SAVE.adas={serit:true,limit:true};
 try{if(typeof SAVE.kisa!=='undefined')SAVE.kisa='tam'}catch(e){}
 pickLang(Q.get('dil')==='en'?'en':'tr');try{$('lang')&&$('lang').classList.remove('on')}catch(e){}
 /* limandaki yük halkası vitrinde liman yolunun üstünde: tır manevrasız girer */
 try{const _fj=freeJob;freeJob=function(){_fj();try{if(G.fr&&G.fr.from==='port'&&!G.fr.loaded){const k=Math.min(PORTOPS.ci-6,24),s=sideAt(k,LANE);FPTS.port={x:s.x,z:s.z};placeRing(pickRing,pickBeam,FPTS.port);ring.visible=ringBeam.visible=false;G.target=FPTS.port}}catch(e){}}}catch(e){}
 gizle();
 /* her karede bir kez (sürüş destek sistemleri gibi placeVehicles'a bağlı); ara ekranlar için ayrıca 4 Hz */
 const _pv=placeVehicles;placeVehicles=function(dt){_pv(dt);try{adim()}catch(e){}};setInterval(()=>{try{araEkran()}catch(e){}},250);
 sonraki()}
function sonraki(){const R=REGS();const r=Q.get('bolge')||R[sira%R.length];sira++;SAVE.reg=r;SAVE.tod=TODS[(sira+Math.floor(Date.now()/36e5))%TODS.length];
 bitT=-1;durT=0;sonI=-1;kurtar=0;btT=-1;yeni=1;startGame('free')}
const yon=()=>{const f=G&&G.fr;return f&&f.loaded&&f.to==='port'?-1:1};
/* manevra alanında (şerit takip beklerken) direksiyon: yolun ilerisindeki şerit noktasına burun */
function dumen(v,ds){const y=yon(),i=roadIdx(v);const Ld=Math.max(10,Math.abs(v.speed)*1.2);const k=Math.min(NS-2,Math.max(1,i+y*Math.round(Ld/ds)));const hd=sideAt(k,y*LANE);
 const dx=hd.x-v.x,dz=hd.z-v.z;const L2=Math.hypot(dx,dz)||1;const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const sn=(fx*dz-fz*dx)/L2;const p=v.p;
 const ms=p.steer/(1+Math.abs(v.speed)*p.steerFall);let ist=Math.atan(2*p.wb*(-sn)/L2);ist=Math.max(-ms,Math.min(ms,ist));
 /* vehStep direksiyon yokken açıyı sıfıra çeker; istenen açı sönümden sonra kalsın diye önceden büyütülür (js/surucu.js ile aynı) */
 const kk=Math.min(.9,(1/60)*4.5);v.steer=(v.steer+(ist-v.steer)*.2)/(1-kk);input.left=input.right=0}
/* ara ekranlar (4 Hz; oyun döngüsü dururken de çalışır): evrak penceresi kapanır; sürüş dışında takılırsa (rapor, final, oyun sonu 12 sn; canlı işler ve aktarma 90 sn)
 sıradaki bölgeye geçilir. 10 Aralık 2026: bu işlev çağrılıyordu ama hiç yazılmamıştı (tanımsız isim denetimi). */
function araEkran(){if(typeof state==='undefined')return;const now=performance.now();
 if($('docs')&&$('docs').classList.contains('on')){const o=$('docsOk');if(o)o.click()}
 const surus=state==='play'&&typeof phase!=='undefined'&&phase==='drive';
 if(surus){araT=-1;return}if(araT<0){araT=now;return}
 /* canlı işler (forklift, tahliye, montaj, drone, boğaz, acil) ve yol aktarması kendi süresince sürsün; yalnız gerçekten takılırsa geçilir */
 const uzun=(state==='play'&&['fork','tahliye','montaj','drone','bogaz','acilT'].includes(phase))||state==='kisa'||state==='otoyol';
 if(now-araT>(uzun?90000:12000)){araT=-1;sonraki()}}
function adim(){if(typeof G==='undefined'||!G||state!=='play'||phase!=='drive'||!truck||!truck.v)return;
 const v=truck.v,A=window.ADAS,ds=ROADLEN/(NS-1),i=roadIdx(v),y=yon();const now=G.t*1000;
 if(G.fuel!=null)G.fuel=Math.max(G.fuel,250);
 if($('docs')&&$('docs').classList.contains('on')){const o=$('docsOk');if(o)o.click()}
 if(A){A.serit=true;A.limit=true}
 /* nerede durulacak: halka, gümrük, kapı */
 let dur=1e9;const f=G.fr;
 if(f&&G.target){const d=Math.hypot(v.x-G.target.x,v.z-G.target.z);if(d<220)dur=Math.min(dur,d-6)}
 if(typeof PORTOPS!=='undefined'&&y>0&&!G.gateOk){if(G.pst==='gumruk')dur=Math.min(dur,(PORTOPS.ci-1-i)*ds);else if(G.pst==='kapi'||G.pst==='kapiBekle'||G.pst==='evrak')dur=Math.min(dur,(PORTOPS.gi-8-i)*ds)}
 const lim=(typeof curLimit==='function'?curLimit():50)/3.6;let hedef=lim*.95;if(dur<1e8)hedef=Math.min(hedef,Math.sqrt(2*.9*Math.max(0,dur)));
 /* iş düğmesi: izleyici görsün diye bir an bekle, sonra bas */
 const bitti=G.fj>=1;
 if(actFn&&!bitti){if(btT<0)btT=now;if(now-btT>1400){const fn=actFn;btT=-1;try{fn()}catch(e){}}}else btT=-1;
 if(dur<2.5||hedef<.4||actFn||bitti){input.gas=0;input.brake=v.speed>.25?1:0;if(A)A.sabit=0}
 else{input.brake=0;if(A){if(Math.abs(A.sabit-hedef)>.3)A.sabit=hedef;input.gas=0}else input.gas=v.speed<hedef?1:0}
 /* şerit takip bekliyorsa (manevra alanı, halka yakını) direksiyon burada */
 const bek=$('adS')&&$('adS').classList.contains('bk');if(bek||!A)dumen(v,ds);else{input.left=input.right=0}
 /* teslim edildi mi: yük bırakıldı, sıradaki iş verildi → başka bölge */
 if(G.fj>=1&&bitT<0)bitT=now;if(bitT>=0&&now-bitT>4500){sonraki();return}
 /* takılma */
 const bekler=actFn||['muayene','evrak'].includes(G.pst)||(G.job&&G.job.windHold&&!G.windOk);
 if(Math.abs(i-sonI)>2||dur<3||bekler){sonI=i;durT=now}else if(now-durT>25000){durT=now;kurtar++;if(kurtar>=3){sonraki();return}try{rescue()}catch(e){}}
 /* kamera: ≈30 sn'de bir */
 if(now-kamT>30000||yeni){kamT=now;yeni=0;kamS=(kamS+1)%3;camMode=kamS===1?1:0;if(camMode===0&&typeof snapCam==='function')snapCam()}
 if(kamS===2&&typeof dragging!=='undefined'&&!dragging)camYaw=Math.sin((now-kamT)/30000*Math.PI*2)*1.1}
if(document.readyState==='complete')setTimeout(basla,300);else addEventListener('load',()=>setTimeout(basla,300));
})();
