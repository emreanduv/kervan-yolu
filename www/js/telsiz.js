/* Kervan Yolu · TELSİZ (Emre, 7 Aralık 2026). Refakat şefinin kısa telsiz anonsları, Emre'nin kendi sesiyle (ElevenLabs, "Emre Anduv" profesyonel ses klonu, Eleven v4).
   Ses dosyaları: ses/telsiz/<dil>_<ad>.mp3 (telsiz süzgeci ve cızırtı ffmpeg ile; kaynak: araclar/telsiz/README.md).
   Yalnız eskortlu (ağır/özel) yükte konuşur; eskortsuz seferde telsiz susar. Anons yolun gerçek durumuna bağlıdır: önde viraj, dar viraj (ağır yük), hemzemin geçit, yokuş, iniş, karşı araç, yağmur, hız aşımı, şantiye yolu, teslim noktası, gümrük çıkışı, konvoy başlangıcı.
   Aynı anda tek anons; her anonsun kendi bekleme süresi var, iki anons arası en az 20 sn. Ayarlar › Telsiz (varsayılan açık); ses kapalıysa susar. Altyazı üstteki uyarı kartında. */
(function(){
const MET={
 tr:{"konvoy": "Konvoy hazır. Ben öndeyim, elliyle gel, beni takip et.", "viraj": "Üç yüz metre sonra viraj. Yavaşla, karşı şerit bende.", "darviraj": "Dar viraj geliyor. Kanat bankete yaklaşacak, ağır gel.", "gecit": "Hemzemin geçit geliyor. Rayların üstünde kesinlikle durma.", "acik": "Önümüz temiz, aynen devam.", "yokus": "Yokuş başlıyor. Vites küçült, arayı koru.", "inis": "İniş başlıyor. Motor frenini kullan, freni sürekli tutma.", "karsi": "Karşıdan araç geliyor. Biraz daha sağ, kontrollü gel.", "yagmur": "Yağmur başladı, zemin kaygan. Mesafeyi aç.", "hiz": "Hızını düşür, limitin üstündesin.", "santiye": "Şantiye yoluna giriyoruz. Zemin gevşek, ağır gel.", "teslim": "Teslim noktası önünde. Halkanın içinde dur, vinç ekibi hazır.", "gumruk": "Gümrük işlemleri tamam. Kapı açılıyor, hayırlı yolculuklar."},
 en:{"konvoy": "Convoy ready. I'm in front, bring it at fifty, follow me.", "viraj": "Bend in three hundred metres. Slow down, I've got the oncoming lane.", "darviraj": "Tight bend coming. The blade will come close to the verge, take it slow.", "gecit": "Level crossing ahead. Never stop on the tracks.", "acik": "Road's clear ahead, carry on.", "yokus": "Climb starting. Gear down, keep your distance.", "inis": "Downhill starting. Use the engine brake, don't hold the brakes on.", "karsi": "Oncoming vehicle. A bit more to the right, nice and steady.", "yagmur": "Rain's started, the road is slippery. Open the gap.", "hiz": "Ease off, you're over the limit.", "santiye": "Turning onto the site road. Loose ground, take it slow.", "teslim": "Delivery point ahead. Stop inside the ring, the crane crew is ready.", "gumruk": "Customs cleared. Gate's opening, safe travels."}};
const BEK={konvoy:1e9,viraj:75,darviraj:60,gecit:120,acik:60,yokus:120,inis:120,karsi:160,yagmur:600,hiz:80,santiye:1e9,teslim:1e9,gumruk:1e9};
const BUF={};let calan=false,sonT=-99,son={},G0=null,durum={},hizSn=0,sayac=0;
const dil=()=>(typeof L!=='undefined'&&L==='en')?'en':'tr';
const acik=()=>{try{return SAVE.telsiz!==false&&(!SAVE.muted||!!window.__telsizTest)}catch(e){return false}};
function yukle(ad){const k=dil()+'_'+ad;if(BUF[k])return BUF[k];BUF[k]=fetch('ses/telsiz/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).catch(()=>null);return BUF[k]}
function zaman(){return window.__telsizSaat!=null?window.__telsizSaat:performance.now()/1000}
function cal(ad,zorla){if(!acik()||(!window.__telsizTest&&(typeof AC==='undefined'||!AC)))return false;const t=zaman();if(calan)return false;if(!zorla&&t-sonT<20)return false;if(!zorla&&G&&G.tlzT>0)return false;// eski yazılı telsiz (index.html telsizLogic) az önce konuştuysa üst üste binmez
if(t-(son[ad]||-1e9)<BEK[ad])return false;
 son[ad]=t;sonT=t;
 if(window.__telsizTest){(window.__telsizKayit=window.__telsizKayit||[]).push([ad,G&&G.ri]);sonT=t+3;return true}
 calan=true;
 try{toast('📻︎ '+MET[dil()][ad],'#9fe3ff',3.2)}catch(e){}
 try{if(window.MrAnduvFM)MrAnduvFM.kis(true)}catch(e){}
 yukle(ad).then(buf=>{if(!buf||!acik()){calan=false;return}try{const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=.95;s.buffer=buf;s.connect(g);g.connect(AC.destination);s.onended=()=>{calan=false;sonT=zaman();try{if(window.MrAnduvFM)MrAnduvFM.kis(false)}catch(e){}};s.start()}catch(e){calan=false}});
 return true}
// yolun yönü: tır yol boyunca artan mı azalan mı gidiyor
function yon(i){const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const h=truck.v.h;return((b.x-a.x)*-Math.sin(h)+(b.z-a.z)*-Math.cos(h))>=0?1:-1}
function aci(i,s){const a=RS[clamp(i,0,NS-1)],b=RS[clamp(i+s*3,0,NS-1)];return Math.atan2(b.x-a.x,b.z-a.z)}
function dA(x,y){let d=x-y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d}
function adim(){if(++sayac%15)return;
 if(typeof state==='undefined'||state!=='play'||typeof phase==='undefined'||phase!=='drive'||!G||!G.job||!RS||!RS.length)return;
 if(G!==G0){G0=G;son={};sonT=-99;durum={pst:G.pst,yagmur:!!G.rain,san:false,tes:false,gec:null,vir:-1e9};hizSn=0}
 // Telsizi refakat şefi kullanır: eskort yoksa (konteyner, yedek parça gibi normal yük) kimse konuşmaz (Emre, 7 Aralık 2026)
 let esk=false;try{esk=typeof ESC!=='undefined'&&ESC&&ESC.g&&ESC.g.visible}catch(e){}
 if(!esk){durum.pst=G.pst;durum.yagmur=!!G.rain;durum.konvoyT=0;return}
 const sp=Math.abs(truck.v.speed),kmh=sp*3.6,i=G.ri||0,ds=ROADLEN/(NS-1),s=yon(i),agir=HEAVY.includes(G.job.type);
 // gümrük çıkışı ve konvoy
 if(durum.pst!=='yolda'&&G.pst==='yolda'){cal('gumruk',true);durum.konvoyT=zaman()+9}
 durum.pst=G.pst;
 if(durum.konvoyT&&zaman()>durum.konvoyT){durum.konvoyT=0;try{if(agir&&typeof ESC!=='undefined'&&ESC&&ESC.g&&ESC.g.visible)cal('konvoy')}catch(e){}}
 if(G.pst!=='yolda'&&G.pst!=='serbest')return;
 // yağmur
 if(G.rain&&!durum.yagmur)cal('yagmur');durum.yagmur=!!G.rain;
 // hız aşımı
 let lim=80;try{lim=curLimit()}catch(e){}if(kmh>lim+6)hizSn+=.25;else hizSn=0;if(hizSn>=4&&cal('hiz'))hizSn=0;
 if(sp<2)return;
 // hemzemin geçit: önde 200–420 m
 let gr=null;try{gr=window.GECIT_RI?GECIT_RI():null}catch(e){}
 if(gr!=null){const d=(gr-i)*s*ds;if(d>200&&d<420&&durum.gec!==gr){if(cal('gecit'))durum.gec=gr}if(durum.gec===gr&&d<-35&&!durum.gecGecti){durum.gecGecti=1;cal('acik')}}
 // şantiye yolu ve teslim (yalnız gidiş yönünde)
 if(s>0){const sy=NS-1-64;if(!durum.san&&i>=sy-6&&i<sy+10){durum.san=true;cal('santiye',true)}if(!durum.tes&&(NS-1-i)*ds<95){durum.tes=true;cal('teslim',true)}}
 // viraj: 150–330 m önde, 60 m'de yön değişimi
 const n60=Math.max(2,Math.round(60/ds));let en=0,enI=-1;for(let m=150;m<=330;m+=15){const k=i+s*Math.round(m/ds);if(k<2||k>NS-3-n60)break;const d=Math.abs(dA(aci(k+s*n60,s),aci(k,s)));if(d>en){en=d;enI=k}}
 if(en>.7&&Math.abs(enI-durum.vir)*ds>200){const dar=agir&&en>1.25;if(cal(dar?'darviraj':'viraj'))durum.vir=enI}
 // yokuş / iniş: önümüzdeki 150 m'nin eğimi
 const k2=i+s*Math.round(150/ds);if(k2>0&&k2<NS-1&&typeof RY!=='undefined'&&RY.length){const e=(RY[k2]-RY[i])/150;if(e>.055)cal('yokus');else if(e<-.055)cal('inis')}
 // karşı araç (ağır yükte, refakat anonsu)
 if(agir&&typeof TRAF!=='undefined'){for(const c of TRAF){if(!c.on||!c.g||!c.g.visible)continue;const d=(c.i-i)*s*ds;if(d>60&&d<200&&c.dir===-s){cal('karsi');break}}}
}
// Ayarlar satırı
function ayar(){const r=document.getElementById('rowTelsiz');if(!r)return;const b=document.getElementById('sTelsiz'),l=document.getElementById('sTelsizL');l.textContent=dil()==='en'?'Radio calls (escort)':'Telsiz anonsları (refakat)';b.textContent=SAVE.telsiz===false?(dil()==='en'?'OFF':'KAPALI'):(dil()==='en'?'ON':'AÇIK')}
addEventListener('load',()=>{
 if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim()}catch(e){}return r}}
 if(typeof fillSettings==='function'){const _f=fillSettings;window.fillSettings=fillSettings=function(){_f.apply(this,arguments);try{ayar()}catch(e){}}}
 const b=document.getElementById('sTelsiz');if(b)b.onclick=()=>{SAVE.telsiz=SAVE.telsiz===false;try{save()}catch(e){}ayar();if(SAVE.telsiz!==false){son={};calan=false;cal('acik',true)}};
});
window.TELSIZ={cal,adim:()=>{sayac=14;adim()},metin:MET,durum:()=>({calan,son,durum})};
})();
