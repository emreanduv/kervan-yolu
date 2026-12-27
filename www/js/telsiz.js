/* Kervan Yolu · TELSİZ (Emre, 7 Aralık 2026). Refakat şefinin kısa telsiz anonsları, Emre'nin kendi sesiyle (ElevenLabs, "Emre Anduv" profesyonel ses klonu, Eleven v4).
   Ses dosyaları: ses/telsiz/<dil>_<ad>.mp3 (telsiz süzgeci ve cızırtı ffmpeg ile; kaynak: araclar/telsiz/README.md).
   Yalnız eskortlu (ağır/özel) yükte konuşur; eskortsuz seferde telsiz susar. Anons yolun gerçek durumuna bağlıdır: önde viraj, dar viraj (ağır yük), hemzemin geçit, yokuş, iniş, karşı araç, yağmur, hız aşımı, şantiye yolu, teslim noktası, gümrük çıkışı, konvoy başlangıcı.
   Aynı anda tek anons; her anonsun kendi bekleme süresi var, iki anons arası en az 20 sn (viraj uyarısı bu ikisini beklemez). Ayarlar › Telsiz (varsayılan açık); ses kapalıysa susar. Altyazı üstteki uyarı kartında. */
(function(){
const MET={
 tr:{"m_cikis": "Merkezden bilgi. Liman çıkışın sisteme düştü, rotan açık. İyi yolculuklar.", "m_acil": "Merkezden bilgi. Bu sefer acil, sahada türbin duruyor. Kurallara uyarak gel.", "m_yakit": "Merkez. Yakıt seviyen düşük görünüyor. İlk tesiste depoyu doldur.", "m_tako": "Merkez. Takografında yarım saat kaldı. İlk uygun tesiste molanı ver.", "m_yagmur": "Merkez. Güzergâhında yağış bildirildi. Takip mesafeni aç, hızını düşür.", "m_hiz": "Merkez. Araç takipte hızın sınırın üstünde görünüyor. Lütfen yavaşla.", "m_buz": "Merkez. Yüksek kesimde buzlanma uyarısı var. Zincir cebini atlama.", "m_ruzgar": "Merkez. Bölgede kuvvetli yan rüzgâr var. Açık alanlarda direksiyonu sıkı tut.", "m_gecikme": "Merkez. Varışın planın biraz gerisinde. Sahaya haber verdim, acele etme.", "m_santiye": "Merkez. Saha yoluna girişin kaydedildi, saha ekibine haber verdim.", "m_teslim": "Merkez. Teslim noktasına yaklaştın. Ekip hazır, varınca haber ver.", "konvoy": "Konvoy hazır. Ben öndeyim, elliyle gel, beni takip et.", "viraj": "Üç yüz metre sonra viraj. Yavaşla, karşı şerit bende.", "darviraj": "Dar viraj geliyor. Kanat bankete yaklaşacak, ağır gel.", "gecit": "Hemzemin geçit geliyor. Rayların üstünde kesinlikle durma.", "acik": "Önümüz temiz, aynen devam.", "yokus": "Yokuş başlıyor. Vites küçült, arayı koru.", "inis": "İniş başlıyor. Motor frenini kullan, freni sürekli tutma.", "karsi": "Karşıdan araç geliyor. Biraz daha sağ, kontrollü gel.", "yagmur": "Yağmur başladı, zemin kaygan. Mesafeyi aç.", "hiz": "Hızını düşür, limitin üstündesin.", "santiye": "Şantiye yoluna giriyoruz. Zemin gevşek, ağır gel.", "teslim": "Teslim noktası önünde. Halkanın içinde dur, vinç ekibi hazır.", "gumruk": "Gümrük işlemleri tamam. Kapı açılıyor, hayırlı yolculuklar."},
 en:{"m_cikis": "Dispatch here. Your port exit is logged, route is open. Safe travels.", "m_acil": "Dispatch here. This run is urgent, a turbine is down on site. Stay within the rules.", "m_yakit": "Dispatch. Your fuel is looking low. Fill up at the first rest stop.", "m_tako": "Dispatch. Thirty minutes left on your tacho. Take your break at the first stop.", "m_yagmur": "Dispatch. Rain reported on your route. Widen the gap and ease off.", "m_hiz": "Dispatch. Tracking shows you over the limit. Please slow down.", "m_buz": "Dispatch. Ice warning on the high ground. Don't skip the chain bay.", "m_ruzgar": "Dispatch. Strong crosswinds in the area. Keep a firm grip in open stretches.", "m_gecikme": "Dispatch. You're running a bit behind. I've told the site, no need to rush.", "m_santiye": "Dispatch. Site road entry logged, I've let the site team know.", "m_teslim": "Dispatch. You're nearing the delivery point. Crew is ready, call in on arrival.", "konvoy": "Convoy ready. I'm in front, bring it at fifty, follow me.", "viraj": "Bend in three hundred metres. Slow down, I've got the oncoming lane.", "darviraj": "Tight bend coming. The blade will come close to the verge, take it slow.", "gecit": "Level crossing ahead. Never stop on the tracks.", "acik": "Road's clear ahead, carry on.", "yokus": "Climb starting. Gear down, keep your distance.", "inis": "Downhill starting. Use the engine brake, don't hold the brakes on.", "karsi": "Oncoming vehicle. A bit more to the right, nice and steady.", "yagmur": "Rain's started, the road is slippery. Open the gap.", "hiz": "Ease off, you're over the limit.", "santiye": "Turning onto the site road. Loose ground, take it slow.", "teslim": "Delivery point ahead. Stop inside the ring, the crane crew is ready.", "gumruk": "Customs cleared. Gate's opening, safe travels."}};
const BEK={m_cikis:1e9,m_acil:1e9,m_yakit:1e9,m_tako:1e9,m_yagmur:1e9,m_hiz:240,m_buz:1e9,m_ruzgar:1e9,m_gecikme:1e9,m_santiye:1e9,m_teslim:1e9,konvoy:1e9,viraj:75,darviraj:60,gecit:120,acik:60,yokus:120,inis:120,karsi:160,yagmur:600,hiz:80,santiye:1e9,teslim:1e9,gumruk:1e9};
const BUF={};let calan=false,sonT=-99,son={},G0=null,durum={},hizSn=0,sayac=0;
const dil=()=>(typeof L!=='undefined'&&L==='en')?'en':'tr';
const acik=()=>{try{return SAVE.telsiz!==false&&(!SAVE.muted||!!window.__telsizTest)}catch(e){return false}};
function yukle(ad){const k=dil()+'_'+ad;if(BUF[k])return BUF[k];BUF[k]=fetch('ses/telsiz/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).catch(()=>null);return BUF[k]}
function zaman(){return window.__telsizSaat!=null?window.__telsizSaat:performance.now()/1000}
let yaziT=-1e9;/* index.html telsiz(): yazılı telsiz ne zaman çıktı */if(typeof telsiz==='function'){const _tz=telsiz;window.telsiz=telsiz=function(){yaziT=zaman();return _tz.apply(this,arguments)}}
function cal(ad,zorla,vir){if(!acik()||(!window.__telsizTest&&(typeof AC==='undefined'||!AC)))return false;const t=zaman();if(calan)return false;
if(vir){if(t<sonT||t>=yaziT&&t-yaziT<3)return false}else{ // viraj uyarısı telsiz arasını ve kendi bekleme süresini beklemez; yalnız süren anonsun bitmesini ve yazılı telsizin 3 sn okunmasını bekler (sonra yeniden denenir)
if(!zorla&&t-sonT<20)return false;if(!zorla&&G&&G.tlzT>0)return false;// eski yazılı telsiz (index.html telsizLogic) az önce konuştuysa üst üste binmez
if(t-(son[ad]||-1e9)<BEK[ad])return false}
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
// Önümüzde 330 m'ye kadar başlayan ilk viraj (60 m'de .7 radyandan çok dönüş). Başı görününce sonuna kadar ölçülür: en keskin yeri anonsu belirler.
// Başından sonraki 200 m içinde başlayan virajlar aynı anonsa girer; bit: anonsa giren son yer, ilk: yalnız ilk virajın sonu.
function virajBak(i,s,ds,once){
 const n60=Math.max(2,Math.round(60/ds)),don=k=>Math.abs(dA(aci(k+s*n60,s),aci(k,s))),var_=k=>s>0?k>=2&&k<=NS-3-n60:k>=3+n60&&k<=NS-3;
 let k=i;if(once!=null&&(k-once)*s<=0)k=once+s;
 for(;(k-i)*s*ds<=330&&var_(k);k+=s){
  if(don(k)<=.7)continue;
  let en=0,yer=k,bit=k,ilk=k,tek=true;const bas=k;
  for(;var_(k);k+=s){const d=don(k);if(d>.7){bit=k;if(tek)ilk=k}else{tek=false;if((k-bas)*s*ds>200)break}if(d>en){en=d;yer=k}}
  return{en,yer,bas,bit,ilk}}
 return null}
// Dar viraj her zaman söylenir (telsiz doluysa susunca); öteki viraj en az 150 m önceden yetişmiyorsa hiç söylenmez, geç anons yok.
function virajSoyle(i,s,ds,agir){
 for(let n=0;n<8;n++){const v=virajBak(i,s,ds,durum.vir);if(!v)return;const dar=agir&&v.en>1.25;
  if(!dar&&(v.bas-i)*s*ds<150){durum.vir=v.ilk;continue}
  if(cal(dar?'darviraj':'viraj',false,true))durum.vir=v.bit;return}}
// SEVKİYAT MERKEZİ (eskortsuz sefer). Merkez yolu görmez: viraj, karşı araç, yokuş söylemez.
// Yalnız araç takipten, takograftan, hava bülteninden ve sahadan bildiklerini, seyrek söyler (iki anons arası ≥45 sn).
// Fikirler ChatGPT ve Gemini'den derlendi (araclar/telsiz/README.md).
let mSon=-1e9,mHiz=0,mRuz=0;
function mcal(ad,zorla){if(!zorla&&zaman()-mSon<45)return false;if(cal(ad,zorla)){mSon=zaman();return true}return false}
function merkez(){
 if(G.job.type==='acil'){durum.pst=G.pst;return} // acil görevde ekip aracı kullanılır, tır sevkiyatı değil
 const sp=Math.abs(truck.v.speed),kmh=sp*3.6,i=G.ri||0,ds=ROADLEN/(NS-1),s=yon(i);
 if(durum.pst!=='yolda'&&G.pst==='yolda'){mcal(G.job.type==='yedek'?'m_acil':'m_cikis',true);durum.myag=!!G.rain}
 durum.pst=G.pst;
 if(G.pst!=='yolda'&&G.pst!=='serbest')return;
 if(G.rain&&!durum.myag)mcal('m_yagmur');durum.myag=!!G.rain;
 if(G.fuelW&&!durum.myak){if(mcal('m_yakit'))durum.myak=1}
 if(G.takoW&&!durum.mtak){if(mcal('m_tako'))durum.mtak=1}
 let lim=80;try{lim=curLimit()}catch(e){}if(kmh>lim+8)mHiz+=.25;else mHiz=0;if(mHiz>=6&&mcal('m_hiz'))mHiz=0;
 if((G.wind||0)>=12)mRuz+=.25;else mRuz=0;if(mRuz>=3&&!durum.mruz){if(mcal('m_ruzgar'))durum.mruz=1}
 if(sp<2)return;
 if(s>0&&typeof CZ!=='undefined'&&CZ&&!G.chain&&!durum.mbuz){const d=(CZ.ci-i)*ds;if(d>250&&d<650&&mcal('m_buz'))durum.mbuz=1}
 if(s>0&&!durum.mgec&&typeof mode!=='undefined'&&mode==='career'&&G.t0!=null&&G.deadline){const rem=G.deadline-(G.t-G.t0),kal=(NS-1-i)*ds;if(rem>0&&kal>600&&rem<kal/12&&mcal('m_gecikme'))durum.mgec=1}
 if(s>0){const sy=NS-1-64;if(!durum.san&&i>=sy-6&&i<sy+10){durum.san=true;mcal('m_santiye',true)}if(!durum.tes&&(NS-1-i)*ds<140){durum.tes=true;mcal('m_teslim',true)}}
}
function adim(){if(++sayac%15)return;
 if(typeof state==='undefined'||state!=='play'||typeof phase==='undefined'||phase!=='drive'||!G||!G.job||!RS||!RS.length)return;
 if(G!==G0){G0=G;son={};sonT=-99;mSon=-1e9;mHiz=0;mRuz=0;durum={pst:G.pst,yagmur:!!G.rain,san:false,tes:false,gec:null,vir:-1e9};hizSn=0}
 // Telsizi refakat şefi kullanır; eskort yoksa (konteyner, yedek parça gibi normal yük) yalnız sevkiyat merkezi konuşur (Emre, 7 Aralık 2026)
 let esk=false;try{esk=typeof ESC!=='undefined'&&ESC&&ESC.g&&ESC.g.visible}catch(e){}
 if(!esk){merkez();return}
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
 // viraj
 if(durum.virY!==s){durum.vir=null;durum.virY=s}
 virajSoyle(i,s,ds,agir);
 // yokuş / iniş: önümüzdeki 150 m'nin eğimi
 const k2=i+s*Math.round(150/ds);if(k2>0&&k2<NS-1&&typeof RY!=='undefined'&&RY.length){const e=(RY[k2]-RY[i])/150;if(e>.055)cal('yokus');else if(e<-.055)cal('inis')}
 // karşı araç (ağır yükte, refakat anonsu)
 if(agir&&typeof TRAF!=='undefined'){for(const c of TRAF){if(!c.on||!c.g||!c.g.visible)continue;const d=(c.i-i)*s*ds;if(d>60&&d<200&&c.dir===-s){cal('karsi');break}}}
}
// Ayarlar satırı
function ayar(){const r=document.getElementById('rowTelsiz');if(!r)return;const b=document.getElementById('sTelsiz'),l=document.getElementById('sTelsizL');l.textContent=dil()==='en'?'Radio calls (escort, dispatch)':'Telsiz anonsları (refakat, merkez)';b.textContent=SAVE.telsiz===false?(dil()==='en'?'OFF':'KAPALI'):(dil()==='en'?'ON':'AÇIK')}
addEventListener('load',()=>{
 if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim()}catch(e){}return r}}
 if(typeof fillSettings==='function'){const _f=fillSettings;window.fillSettings=fillSettings=function(){_f.apply(this,arguments);try{ayar()}catch(e){}}}
 const b=document.getElementById('sTelsiz');if(b)b.onclick=()=>{SAVE.telsiz=SAVE.telsiz===false;try{save()}catch(e){}ayar();if(SAVE.telsiz!==false){son={};calan=false;cal('acik',true)}};
});
window.TELSIZ={cal,adim:()=>{sayac=14;adim()},metin:MET,viraj:virajBak,durum:()=>({calan,son,durum})};
})();
