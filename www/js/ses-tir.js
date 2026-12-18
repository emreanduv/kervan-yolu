/* Kervan Yolu · SES KATMANI 2 (14 Aralık 2026; G127 "ses ve his", Hard Truck 2 / ETS2 kuzey yıldızı).
   Sentez yalnız yedek: her eylemin gerçek kaydı var (ses/LISANSLAR-SES.md).
   1) Şanzıman: 12 ileri vitesli ağır nakliye çekicisi. Devir hızdan ve vitesten gelir (yokuş aşağı gaz bırakınca da devir yolla bağlı kalır).
      Gazla ≈1500 dev/dk'da vites büyür, ≈950'de küçülür (frende birkaç vites birden iner); vites değişirken gaz bir an kesilir,
      kabinde vites kolu sesi, büyütmede kısa bir hava "tsk"ı. Gösterge panelindeki VİTES ve devir aynı şanzımandan okunur.
   2) Hava freni: durunca kısa "pşşt" (iki gerçek kayıt, sırayla), durup bekleyince park freni boşalması, kalkışta park freni bırakma.
   3) Yol ve rüzgâr uğultusu: hızla artan lastik/yol sesi ve hızın karesiyle rüzgâr; kabinde daha boğuk. Otomobilde de çalar.
   4) Sinyal rölesi: gerçek röle tık-tak; dışarıda kısık.
   Dosyalar yüklenmezse (file:// denetimleri) eski sentez sesler çalar. */
(function(){
const DOSYA=['fren1','fren2','park','vites1','vites2','vites3','vites4','sinyal1','sinyal2','yol','carpma1','carpma2','carpma3','para1','para2','kasa1'];
const B={},son={};let yukBasladi=false,yol=null;
const ac=()=>typeof AC!=='undefined'&&AC;
const ici=()=>typeof camMode!=='undefined'&&camMode===1;
const sessiz=()=>typeof SAVE==='undefined'||SAVE.muted;
function yukle(){if(yukBasladi||!ac())return;yukBasladi=true;
 for(const k of DOSYA)fetch('ses/'+k+'.m4a').then(r=>{if(!r.ok&&r.status!==0)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{const p=AC.decodeAudioData(b,ok,no);if(p&&p.then)p.then(ok,no)})).then(buf=>{B[k]=buf;if(k==='yol')yolKur()}).catch(()=>{})}
/* aynı ses art arda çalmaz; perde ±%6 */
function sec(l){let c=l.filter(x=>B[x]&&x!==son[l[0]]);if(!c.length)c=l.filter(x=>B[x]);if(!c.length)return null;const x=c[Math.floor(Math.random()*c.length)];son[l[0]]=x;return x}
function cal(adlar,ses,oran,gec,boguk){if(!ac()||sessiz())return false;const ad=Array.isArray(adlar)?sec(adlar):(B[adlar]?adlar:null);if(!ad)return false;
 try{const t=AC.currentTime+(gec||0),s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[ad];s.playbackRate.value=(oran||1)*(1+(Math.random()*2-1)*.06);g.gain.value=ses;
  let son_=g;if(boguk){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=boguk;g.connect(f);son_=f}
  s.connect(g);son_.connect(AC.destination);s.onended=()=>{try{s.disconnect();g.disconnect();if(son_!==g)son_.disconnect()}catch(e){}};s.start(t);return true}catch(e){return false}}

/* ---------- Şanzıman ---------- */
const VMAX=[6,9,13,18,24,31,39,48,58,68,78,90];/* her vitesin 1800 dev/dk'daki hızı (km/sa) */
const S={g:1,rpm:650,hedef:650,vt:0,geri:false};
const tirMi=()=>typeof truck!=='undefined'&&truck&&typeof phase!=='undefined'&&phase==='drive'&&!(window.OTO&&OTO.aktif&&OTO.aktif())&&!(window.ACIL&&ACIL.aktif&&ACIL.aktif());
const devir=(g,kmh)=>kmh/VMAX[g-1]*1800;
function vit(ng){const yukari=ng>S.g;S.g=ng;S.vt=.55;const ic=ici();
 cal(['vites1','vites2','vites3','vites4'],ic?.3:.05,1,0,ic?3500:1200);
 if(yukari)cal(['fren1','fren2'],ic?.035:.025,1.7,.14,ic?2600:null)}
function sanz(dt){if(!tirMi())return;const v=truck.v.speed,kmh=Math.abs(v)*3.6,gas=!!input.gas;if(S.vt>0)S.vt-=dt;
 S.geri=v<-.2;
 if(S.geri){S.g=1;S.hedef=750+kmh*45}
 else if(kmh<2.5){/* durunca sessizce birinci vitese (gerçek şoför de atlayarak iner) */S.g=1;S.hedef=650+(gas?380:0)}
 else{if(S.vt<=0){const r=devir(S.g,kmh);
   if(S.g<12&&r>(gas?1500:1720))vit(S.g+1);
   else if(S.g>1&&r<(S.g<=3?860:960)){let ng=S.g-1;while(ng>1&&devir(ng,kmh)<1050)ng--;vit(ng)}}
  S.hedef=Math.max(620,Math.min(1950,devir(S.g,kmh)))}
 S.rpm+=(S.hedef-S.rpm)*Math.min(1,dt*(S.vt>0?5:9))}
function gosterge(){if(!tirMi())return null;const kmh=Math.abs(truck.v.speed)*3.6;return{vites:S.geri?'R':kmh<.9&&!input.gas?'N':String(S.g),rpm:S.rpm}}

/* ---------- Yol ve rüzgâr uğultusu ---------- */
function yolKur(){if(yol||!B.yol||!ac())return;try{const s=AC.createBufferSource();s.buffer=B.yol;s.loop=true;
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;const g=AC.createGain();g.gain.value=0;s.connect(lp);lp.connect(g);g.connect(AC.destination);
 const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=1700;const wg=AC.createGain();wg.gain.value=0;s.connect(hp);hp.connect(wg);wg.connect(AC.destination);
 s.start();yol={s,lp,g,hp,wg}}catch(e){}}
function yolGuncelle(){if(yol&&yol.s.context!==AC){yol=null;yolKur()}if(!yol)return;try{const t=AC.currentTime;const surus=typeof truck!=='undefined'&&truck&&phase==='drive'&&state==='play'&&!sessiz();
 const kmh=surus?Math.abs(truck.v.speed)*3.6:0,n=Math.min(1.15,kmh/85),ic=ici();
 yol.s.playbackRate.setTargetAtTime(.72+Math.min(1,n)*.5,t,.3);
 yol.g.gain.setTargetAtTime(surus?Math.pow(n,1.25)*(ic?.2:.15):0,t,.25);
 yol.lp.frequency.setTargetAtTime(ic?650+n*450:1300+n*1700,t,.3);
 yol.wg.gain.setTargetAtTime(surus?n*n*(ic?.035:.08):0,t,.3)}catch(e){}}

/* ---------- Hava freni ---------- */
let durT=0,parkli=true,hizEski=0;
function pss(sure){const ic=ici();if(sure>1)return cal('park',ic?.3:.5,1,0,ic?2200:null);return cal(['fren1','fren2'],ic?.35:.6,1,0,ic?2400:null)}
function frenAdim(dt){if(!tirMi()||state!=='play')return;const sp=Math.abs(truck.v.speed);
 if(sp<.15){durT+=dt;if(!parkli&&durT>2.6){parkli=true;pss(2)}}
 else{if(parkli&&sp>.4&&hizEski<=.4&&durT>0){/* park freni bırakılır: hava dolar, kısa ve kısık */cal(['fren2','fren1'],ici()?.08:.12,.85)}if(sp>.4){parkli=false;durT=0}}
 hizEski=sp}

/* ---------- Sinyal rölesi ---------- */
function tik(on){return cal(on?'sinyal1':'sinyal2',ici()?.5:.12,1)}

/* G127 (16 Ara 2026): çarpma (üç kayıt, ±%6 perde, art arda aynısı çalmaz) ve teslim ödülü (para; kusursuz teslimde yazar kasa) */
function carp(k){const ic=ici();return cal(['carpma1','carpma2','carpma3'],(ic?.55:.75)*(.45+.55*k),1,0,ic?1800:null)}
function odul(kusursuz){return cal(kusursuz?'kasa1':['para1','para2'],.7,1,.15)}
/* Ses motoru yeniden kurulunca (ses-kurtarici v5) yol uğultusu yeni motorda yeniden bağlanır; kayıtlar (B) motordan bağımsız, yeniden yüklenmez */
function sifirla(){yol=null;yolKur()}
window.SESTIR={pss,tik,carp,odul,gosterge,sifirla,hazir:k=>!!B[k],durum:()=>({vites:S.g,rpm:Math.round(S.rpm),geri:S.geri,yuklu:Object.keys(B)})};
addEventListener('load',()=>{
 if(typeof initAudio==='function'){const _i=initAudio;window.initAudio=initAudio=function(){const r=_i.apply(this,arguments);try{yukle()}catch(e){}return r}}
 if(typeof updAudio==='function'){const _u=updAudio;window.updAudio=updAudio=function(){_u();try{yolGuncelle();if(!eng||!tirMi())return;const t=AC.currentTime,calsin=state==='play'&&!sessiz();
  const kes=S.vt>.28;/* vites değişirken gaz kesilir */const th=input.gas&&!kes?1:0,hz=26+S.rpm/1800*46,kis=kes?.55:1;
  eng.o1.frequency.setTargetAtTime(hz,t,.06);eng.o2.frequency.setTargetAtTime(hz*.5,t,.06);
  eng.g.gain.setTargetAtTime(calsin?(.035+th*.03)*(eng.s?.4:1)*kis:0,t,.07);
  if(eng.s){eng.s.src.playbackRate.setTargetAtTime(Math.max(.26,Math.min(.9,.3+(S.rpm-600)/1300*.5)),t,.07);eng.s.g.gain.setTargetAtTime(calsin?(.3+th*.3)*kis:0,t,.07)}}catch(e){}}}
 if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(ac()&&!yukBasladi)yukle();const d=dt||1/60;if(state==='play'){sanz(d);frenAdim(d)}}catch(e){}return r}}
});
})();
