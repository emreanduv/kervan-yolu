/* Kervan Yolu · SÜRÜŞ DESTEK SİSTEMLERİ (Emre, 2 Aralık 2026: "biz tembeller için şerit takip, hız sabitleyici, hız limitleyici").
   Bugünün tırlarında ve hafif ticarilerde olan üç sistem, bütün araçlarda (tır, servis aracı, ileride acil araçlar):
   · ŞERİT TAKİP (L): direksiyona dokunulmadıkça araç kendi şeridinin ortasında kalır (bakış noktası hıza göre ileride; tırda daha uzun).
     Direksiyona dokunmak her zaman sürücüye geçer; yol dışında, cep/teslim halkası yakınında ve buzda çekilir.
   · HIZ SABİTLEYİCİ (K): basıldığı andaki hızı tutar (en az 20 km/sa). Öngörülü: virajdan önce yükün yanal sınırına göre, öndeki araca
     göre (aynı şeritte 60 m'den yakınsa onun hızına), inen hemzemin geçit bariyerine ve teslim halkasına göre yavaşlar. Frene basınca kapanır,
     gaza basınca o an hızlanır, bırakınca ayarlı hıza döner.
   · HIZ LİMİTLEYİCİ (J): o yolun hız sınırının üstüne çıkılmaz (gaz kesilir, yokuş aşağıda motor freni).
   Varsayılan: kapalı (sürüş sürücünün); ilk sürüşte bir kez tanıtılır. Ayarlar kalıcı (SAVE.adas). Tek yer: bu dosya. */
(function(){
'use strict';
Object.assign(STR.tr,{ad_serit:'ŞERİT',ad_sabit:'SABİT',ad_limit:'LİMİT',ad_ipucu:'Yeni: şerit takip, hız sabitleyici ve hız limitleyici. Sol alttaki düğmeler (klavye L, K, J)',
 ad_seritOn:'Şerit takip açık: direksiyona dokunmazsan şeridinde kalır',ad_seritOff:'Şerit takip kapalı',ad_sabitOn:'Hız sabitleyici: {v} km/sa',ad_sabitOff:'Hız sabitleyici kapalı',
 ad_sabitAz:'Hız sabitleyici için en az 20 km/sa ile git',ad_limitOn:'Hız limitleyici açık: hız sınırı aşılmaz',ad_limitOff:'Hız limitleyici kapalı',ad_seritYok:'Şerit takip bekliyor: yol dışı ya da manevra alanı'});
Object.assign(STR.en,{ad_serit:'LANE',ad_sabit:'CRUISE',ad_limit:'LIMIT',ad_ipucu:'New: lane keeping, cruise control and speed limiter. Buttons at the bottom left (keyboard L, K, J)',
 ad_seritOn:'Lane keeping on: hands off and you stay in your lane',ad_seritOff:'Lane keeping off',ad_sabitOn:'Cruise control: {v} km/h',ad_sabitOff:'Cruise control off',
 ad_sabitAz:'Drive at least 20 km/h to set cruise control',ad_limitOn:'Speed limiter on: you will not exceed the limit',ad_limitOff:'Speed limiter off',ad_seritYok:'Lane keeping standing by: off road or in a manoeuvring area'});
KEYS.tr.splice(6,0,["L / K / J","Şerit takip / Hız sabitleyici / Hız limitleyici"]);KEYS.en.splice(6,0,["L / K / J","Lane keeping / Cruise control / Speed limiter"]);

const A={serit:false,sabit:0,limit:false};const kayit=()=>{try{SAVE.adas={serit:A.serit,limit:A.limit};save()}catch(e){}};
function yukle(){if(typeof SAVE!=='undefined'&&SAVE&&SAVE.adas){A.serit=!!SAVE.adas.serit;A.limit=!!SAVE.adas.limit}}
const LAT={kule:3.0,kanat:3.2,nasel:2.8,aktarma:3.0,hub:3.2,acil:6.0};
const surusMu=()=>typeof G!=='undefined'&&G&&state==='play'&&phase==='drive'&&truck&&truck.v;
const ds1=()=>ROADLEN/(NS-1);

// ---------- arayüz: sol altta, yön oklarının üstünde üç hap ----------
const css=document.createElement('style');css.textContent=`#adas{position:fixed;z-index:12;left:calc(env(safe-area-inset-left) + 12px);bottom:calc(env(safe-area-inset-bottom) + 118px);display:none;gap:6px;flex-direction:column;align-items:flex-start}
#adas.on{display:flex}#adas .ad{font:800 13px 'Barlow Condensed',sans-serif;letter-spacing:.06em;color:#cfe3d6;background:rgba(20,34,25,.72);border:2px solid rgba(160,200,170,.45);border-radius:14px;padding:5px 11px 4px;min-width:62px;text-align:left;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;gap:6px}
#adas .ad i{width:8px;height:8px;border-radius:50%;background:#4a5a50;flex:none}#adas .ad.ac{color:#fff;border-color:#8ff0a4}#adas .ad.ac i{background:#8ff0a4;box-shadow:0 0 6px #8ff0a4}#adas .ad.bk i{background:#ffcf6b;box-shadow:0 0 6px #ffcf6b}
#adas .ad b{font-weight:800;color:#8ff0a4;margin-left:2px}`;document.head.appendChild(css);
const kutu=document.createElement('div');kutu.id='adas';kutu.innerHTML='<div class="ad" id="adS"><i></i><span></span></div><div class="ad" id="adK"><i></i><span></span><b></b></div><div class="ad" id="adJ"><i></i><span></span></div>';document.body.appendChild(kutu);
const bas=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()})};
bas(kutu.querySelector('#adS'),()=>serit());bas(kutu.querySelector('#adK'),()=>sabit());bas(kutu.querySelector('#adJ'),()=>limit());
addEventListener('keydown',e=>{if(!surusMu())return;if(e.code==='KeyL'){e.preventDefault();serit()}else if(e.code==='KeyK'){e.preventDefault();sabit()}else if(e.code==='KeyJ'){e.preventDefault();limit()}});
function serit(){A.serit=!A.serit;kayit();toast(T(A.serit?'ad_seritOn':'ad_seritOff'),A.serit?'#8ff0a4':'#cfe3d6',1.8);blip(A.serit?600:400,A.serit?800:300,.12);ciz()}
function sabit(){const v=truck.v;if(A.sabit){A.sabit=0;toast(T('ad_sabitOff'),'#cfe3d6',1.6);blip(400,300,.12)}else{const kmh=v.speed*3.6;if(kmh<20){toast(T('ad_sabitAz'),'#ffe08a',2);return}A.sabit=Math.round(kmh/5)*5/3.6;toast(T('ad_sabitOn').replace('{v}',Math.round(A.sabit*3.6)),'#8ff0a4',1.8);blip(600,800,.12)}ciz()}
function limit(){A.limit=!A.limit;kayit();toast(T(A.limit?'ad_limitOn':'ad_limitOff'),A.limit?'#8ff0a4':'#cfe3d6',1.8);blip(A.limit?600:400,A.limit?800:300,.12);ciz()}
let bekle=false;
function ciz(){const s=kutu.querySelector('#adS'),k=kutu.querySelector('#adK'),j=kutu.querySelector('#adJ');s.querySelector('span').textContent=T('ad_serit');k.querySelector('span').textContent=T('ad_sabit');j.querySelector('span').textContent=T('ad_limit');
 s.classList.toggle('ac',A.serit&&!bekle);s.classList.toggle('bk',A.serit&&bekle);k.classList.toggle('ac',!!A.sabit);let kb='';if(A.sabit){const ay=Math.round(A.sabit*3.6),li=typeof curLimit==='function'?Math.round(curLimit()):ay;kb=li<ay?li+'/'+ay:String(ay)}k.querySelector('b').textContent=kb;j.classList.toggle('ac',A.limit)}

// ---------- denetim: vehStep'e giden girdiyi ve direksiyonu ayarlar (yalnız sürülen araç) ----------
function yolYonu(v,i){const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const tx=b.x-a.x,tz=b.z-a.z;return(-Math.sin(v.h))*tx+(-Math.cos(v.h))*tz>=0?1:-1}
function kivrim(i,yon,m){/* önümüzdeki m metrede en büyük eğrilik (1/yarıçap) */const n=Math.max(3,Math.round(m/ds1()));let en=0;const adim=Math.max(2,Math.round(8/ds1()));
 for(let k=0;k<n;k+=adim){const a=i+yon*k,b=a+yon*adim,c=b+yon*adim;if(c<1||c>NS-2||a<1||a>NS-2)break;/* tırın kendi şeridi: iç şeridin yarıçapı yol ortasından dardır; orta çizgiyle hesaplanınca sabitleyici viraja hızlı giriyor, yük kayıyordu (Emre, 26 Aralık 2026) */const p=sideAt(a,yon*LANE),q=sideAt(b,yon*LANE),r=sideAt(c,yon*LANE);
  const h1=Math.atan2(q.x-p.x,q.z-p.z),h2=Math.atan2(r.x-q.x,r.z-q.z);let d=h2-h1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const L=Math.hypot(r.x-p.x,r.z-p.z)/2;if(L>0)en=Math.max(en,Math.abs(d)/L)}return en}
const _ps=new WeakMap();
function oncu(v,dt){/* aynı şeritte öndeki araç (trafik, eskort, polis): uzaklık ve hızı; hız konum farkından */const fx=-Math.sin(v.h),fz=-Math.cos(v.h);let en=null;/* yol çerçevesinde yan konum: virajda bankete çekilip duran karşı araç önümüzde sanılıyor, ikimiz de birbirimizi bekliyorduk (Emre, Trakya nasel, 5 Ara 2026) */
 const ri=roadIdx(v),yon=yolYonu(v,ri),ra=RS[Math.max(0,ri-1)],rb=RS[Math.min(NS-1,ri+1)];let rtx=rb.x-ra.x,rtz=rb.z-ra.z;const rl=Math.hypot(rtx,rtz)||1;rtx/=rl;rtz/=rl;const tOff=(v.x-RS[ri].x)*(-rtz)+(v.z-RS[ri].z)*rtx;
 const L=[];if(typeof TRAF!=='undefined')for(const c of TRAF)if(c.on&&c.g&&c.g.visible)L.push(c);for(const e of[typeof ESC!=='undefined'&&ESC,typeof ESC2!=='undefined'&&ESC2,typeof POL!=='undefined'&&POL])if(e&&e.g&&e.g.visible&&e.g.parent)L.push(e);
 for(const c of L){const gp=c.g.position;if(c.off!=null&&c.dir!=null&&TRAF.includes(c)){if(c.dir!==yon&&!c.ayni)continue;if(Math.abs(c.off-tOff)>2.6)continue}const o=_ps.get(c);let hz=c.cur!=null?c.cur:c.spd;if(o&&dt>0){const h=Math.hypot(gp.x-o.x,gp.z-o.z)/dt;if(hz==null||!(hz>=0))hz=h;else hz=Math.min(hz,h+.5)}_ps.set(c,{x:gp.x,z:gp.z});
  const dx=gp.x-v.x,dz=gp.z-v.z;const al=dx*fx+dz*fz,yan=Math.abs(dx*fz-dz*fx);if(al>3&&al<80&&yan<2.2){const ln=c.len||5;const d=al-ln/2-(window.ACIL&&ACIL.aktif()?2.3:4.5);if(!en||d<en.d)en={d,v:Math.max(0,hz||0)}}}return en}
function hedefHiz(v,i,yon){let t=A.sabit;const lim=(G.job&&G.job.type==='acil'&&window.ACIL&&ACIL.lat)?ACIL.lat():LAT[G.job&&G.job.type]||3.6;
 const bak=Math.max(60,v.speed*v.speed/2.4+40);const kap=kivrim(i,yon,bak);/* yan rüzgâr yükü aynı sınırdan yer (driveLogic: latS = viraj + rüzgâr) */const ry=typeof windLat==='function'?windLat(Math.abs(v.speed)):0;if(kap>1e-4)t=Math.min(t,Math.sqrt(Math.max(lim*.3,lim*.82-ry)/kap));
 const o=oncu(v,1/30);if(o){const ara=o.d-(6+v.speed*1.4);t=Math.min(t,Math.max(0,o.v+ara*.3))}
 const gr=window.GECIT?GECIT():null;if(gr!==null){const kalan=(gr-i)*yon*ds1()-14;if(kalan>-3&&kalan<260)t=Math.min(t,Math.sqrt(2*1.3*Math.max(0,kalan-6)))}
 /* varış halkasında durur (Emre, 6 Ara 2026: şerit takip + hız sabitleyiciyle sefer kendiliğinden tamamlansın): hedefe yaklaşırken yumuşak yavaşlar, halkanın ortasında durur; teslim düğmesi çıkar */
 if(G.target&&(mode==='career'||mode==='free')){const d=Math.hypot(v.x-G.target.x,v.z-G.target.z);if(d<160)t=Math.min(t,d>14?Math.max(1.5,Math.sqrt(2*1.0*Math.max(0,d-9))):Math.max(0,Math.min(1.5,(d-2.5)*.45)))}
 /* liman durakları: gümrük muayenesi, belge ve çıkış kapısı. Hız sabitleyici durakta yumuşakça durur; düğme/evrak çıkar, iş bitince yola devam eder */
 if(G.pst&&G.pst!=='yolda'&&G.pst!=='serbest'&&typeof PORTOPS!=='undefined'&&PORTOPS.gi!=null){let dur=null;
  if(G.pst==='gumruk'&&!G.gumruk&&PORTOPS.ci!=null)dur=PORTOPS.ci-1;else if((G.pst==='evrak'||G.pst==='kapiBekle')&&!G.docs)dur=PORTOPS.gi-12;else if(!G.gateOk)dur=PORTOPS.gi-8;
  if(dur!==null){const kalan=(dur-i)*yon*ds1();t=Math.min(t,kalan>3?Math.max(1.2,Math.sqrt(2*1.0*Math.max(0,kalan-2))):0)}
  t=Math.min(t,curLimit()/3.6)}
 /* akıllı hız sabitleyici (Emre, 6 Ara 2026): tabeladaki sınırı kendiliğinden aşmaz; sınır kalkınca ayarlanan hıza döner */
 t=Math.min(t,curLimit()/3.6);return t}
const _vs=vehStep;vehStep=function(v,dt,inp,load){if(!(surusMu()&&v===truck.v))return _vs(v,dt,inp,load);const p=v.p;const i=roadIdx(v),yon=yolYonu(v,i);let girdi=inp;
 /* hız sabitleyici */if(A.sabit){if(inp.brake){A.sabit=0;toast(T('ad_sabitOff'),'#cfe3d6',1.4);ciz()}else if(!inp.gas){const t=hedefHiz(v,i,yon);girdi=Object.assign({},inp,{gas:v.speed<t-.25?1:0,brake:v.speed>t+1.6?1:0})}}
 /* hız limitleyici */if(A.limit){const lim=curLimit()/3.6;if(girdi.gas&&v.speed>lim+.15)girdi=Object.assign({},girdi,{gas:0})}
 /* şerit takip */let sur=false;bekle=false;if(A.serit&&!inp.left&&!inp.right&&!(Math.abs(inp.dir||0)>.04)){const rd=getRD(v.x,v.z);const ring=G.target?Math.hypot(v.x-G.target.x,v.z-G.target.z):1e9;
  /* limanda da çalışır (Emre, 6 Ara 2026: Trakya'da şerit takip açıkken liman çıkışında kulübeye çarptı; limanda bekliyordu): tır avludan şeride kendisi girer,
     tahliye ve muayene sırasında bekler; kapı ve gümrük durakları hız sabitleyicide (hedefHiz) */
  const liman=G.pst&&G.pst!=='yolda'&&G.pst!=='serbest';
  /* buzda da çalışır (Emre, 15 Ara 2026: Sivas'ta karda sirenli araçta şerit takip hep bekliyordu); kayma fiziğe kalır */
  if(rd>LANE+((liman||(window.OTO&&OTO.aktif()))?9:3.2)||ring<6||G.pst==='tahliye'||G.pst==='muayene'||/* ağır yük yokuşta 5 km/sa altına iner: orada da şeritte kalır (26 Aralık 2026: Karadeniz kule seferinde yoldan çıkıyordu) */v.speed<.4)bekle=true;else sur=true}
 if(sur){const isTir=!(window.ACIL&&ACIL.aktif());const Ld=Math.max(isTir?11:7,Math.abs(v.speed)*(isTir?1.1:.8));const k=Math.min(NS-2,Math.max(1,i+yon*Math.round(Ld/ds1())));
  const lim2=G.pst&&G.pst!=='yolda'&&G.pst!=='serbest';/* limanda kapıdan geçiş çizgisi (gateBlock ile aynı: şeridin yarısı) */const hd=(G.target&&Math.hypot(v.x-G.target.x,v.z-G.target.z)<30)?G.target:sideAt(k,yon*LANE*(lim2?.5:1)*(window.seritCarpan?seritCarpan(k):1));const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const dx=hd.x-v.x,dz=hd.z-v.z;const L2=Math.hypot(dx,dz)||1;const sn=(fx*dz-fz*dx)/L2;/* hedef soldaysa + */
  const ms=p.steer/(1+Math.abs(v.speed)*p.steerFall);let ist=Math.atan(2*p.wb*(-sn)/L2);ist=Math.max(-ms,Math.min(ms,ist));
  /* vehStep direksiyon yokken açıyı k oranında sıfıra çeker; istenen açı o sönümden sonra kalsın diye önceden büyütülür */const hed=v.steer+(ist-v.steer)*Math.min(1,dt*3);const kk=Math.min(.9,dt*4.5);v.steer=hed/(1-kk);
  const r=_vs(v,dt,Object.assign({},girdi,{left:0,right:0}),load);return r}
 return _vs(v,dt,girdi,load)};

// ---------- görünürlük, ilk tanıtım ----------
let tanitildi=false;const _pv=placeVehicles;placeVehicles=function(dt){_pv(dt);const on=surusMu()&&!(window.FOTO&&FOTO.on);if(on!==kutu.classList.contains('on')){kutu.classList.toggle('on',on);if(on){yukle();ciz()}}
 if(on){ciz();if(!tanitildi&&SAVE&&SAVE.tips&&!SAVE.tips.adas&&G.t>6){tanitildi=true;SAVE.tips.adas=1;save();toast(T('ad_ipucu'),'#bfe4ff',6)}}};
const _rg=resetGame;resetGame=function(m,n){A.sabit=0;_rg(m,n);yukle();ciz()};
window.ADAS=A;
window.ADAS_ONCU=oncu;window.ADAS_HEDEF=hedefHiz;
})();
