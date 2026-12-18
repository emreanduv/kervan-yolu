/* Kervan Yolu · ACİL GÖREV (Emre, 1–2 Aralık 2026: "oyunu sadece tırla sınırlı bırakmayalım").
   Rüzgâr sahasına zamana karşı yetişilen görevler; her türün kendi aracı, fiziği, sireni, hedefi ve bitişi var:
   · servis   : arızalı türbine yedek parça (hafif ticari servis aracı, 3,5 t altı).
   · jandarma : kırsal alanda kablo hırsızlığı ihbarı (jandarma pikabı). Erken varılırsa şüpheliler yakalanır.
   · ambulans : türbinde iş kazası, 112 (kutu ambulans). Kırsal alan hedefi 30 dakika.
   · itfaiye  : türbin dibinde çalı/anız yangını (4x4 kırsal arazöz, su topu). Türbin uzaktan durdurulur; nasel yangınına yerden
                müdahale edilmez, bu yüzden görev yerdeki yangındır. Yangın, varana kadar rüzgârla büyür.
   · ekip     : saha ekibi SUV'u (saha müdürü, devreye alma mühendisi, İSG uzmanı, teknisyen). Acil değil: sarsmadan götür, yolcu konforu ölçülür.
   Gerçekçilik: geçiş üstünlüğü olan araçlar (jandarma, ambulans, itfaiye) siren açıkken hız sınırına bağlı değildir (KTK 61) ve karşıdan gelen
   araçlar sağa çekilir; siren kapalıyken kurallar herkes gibi. Türbin kayıp üretimi güç eğrisinden (kesme 3 m/s, anma 12 m/s, 4,5 MW).
   Tek yer: bu dosya. Ana koddaki kancalar sarmalama ile (resetGame, placeVehicles, startDrone, setAct, camTarget, lPerKm, takoLogic, sefer,
   katiListe, hareketliAraclar, trafficStep, trafficRules). Araç gövdeleri: js/araclar.js → doblo, acilArac(). */
(function(){
'use strict';
const ANMA_MW=4.5,KES=3,ANMA_V=12;
const F=(acc,vmax,brake,steer,roll,wb)=>({acc,vmax,vrev:5,brake,steer,steerFall:.045,slopeK:.75,roll,wb});
/* her türün aracı (makeVeh tipi), fiziği (m/s, m), yanal ivme sınırı (m/s²), sireni, yakıtı (l/km), depo, egzoz yeri (araç çerçevesinde), ücret çarpanı */
const TIP={
 servis:{arac:'doblo',fiz:F(3.0,31,9,.62,.35,2.75),lat:6.0,siren:0,lpk:.075,depo:42,egz:[-.55,.32,1.0],ucret:1},
 jandarma:{arac:'jandarma',fiz:F(3.2,37,9,.6,.4,3.1),lat:5.5,siren:'yelp',lpk:.1,depo:60,egz:[-.6,.38,1.25],ucret:1.05},
 ambulans:{arac:'ambulans',fiz:F(2.5,36,8.5,.58,.5,3.66),lat:4.2,siren:'wail',lpk:.13,depo:70,egz:[-.6,.34,1.35],ucret:1.15},
 itfaiye:{arac:'arazoz',fiz:Object.assign(F(1.6,27,7,.52,.6,3.9),{steerFall:.055}),lat:3.2,siren:'wail',lpk:.32,depo:150,egz:[-1.05,.55,-.2],ucret:1.3},
 ekip:{arac:'ekip',fiz:F(3.0,36,9,.62,.4,2.67),lat:6.0,siren:0,lpk:.07,depo:45,egz:[-.5,.34,.95],ucret:.9}};
const SIRA=['servis','jandarma','ambulans','itfaiye','ekip'],AGIR=[.3,.2,.2,.15,.15];
JT.acil={acc:1,v:19,base:11500};TON.acil=.4;
Object.assign(STR.tr,{ac_parca:['Pitch akü modülü','Yaw fren balatası','Konvertör güç modülü','Pitch motoru enkoderi','Kızaklı bilezik fırçası'],
 ac_saat:'{h} sa {m} dk',ac_dk:'{m} dk',ac_siren:'SİREN',ac_sirenOn:'Siren ve tepe lambası açık: karşıdan gelenler sağa çekilir',ac_sirenOff:'Siren kapalı: hız sınırları geçerli',
 ac_j:{servis:'Acil servis: türbin durdu, parçayı servis aracıyla yetiştir',jandarma:'Jandarma: sahada kablo hırsızlığı ihbarı',ambulans:'112 ambulans: türbinde iş kazası',itfaiye:'İtfaiye: türbin dibinde çalı yangını',ekip:'Saha ekibi: denetim ekibini türbine götür'},
 ac_jS:{servis:'Servis aracı, otomobil hız sınırları.',jandarma:'Jandarma pikabı; siren açıkken hız sınırına bağlı değilsin. Erken varırsan şüpheliler kaçamaz.',ambulans:'Kutu ambulans; kırsal alanda hedef 30 dakika. Yanal ivmeye dikkat: arkada sağlık ekibi var.',itfaiye:'4x4 arazöz, 4 ton su. Ağır ve yüksek: virajlara yavaş gir. Yangın rüzgârla büyüyor.',ekip:'Saha müdürü, devreye alma mühendisi, İSG uzmanı ve teknisyen. Acil değil: sarsmadan götür.'},
 ac_o:{servis:'Arızalı türbine parçayı yetiştir: {p}',jandarma:'Olay yerine ulaş: {t} türbini',ambulans:'Yaralıya ulaş: {t} türbini',itfaiye:'Yangına ulaş: {t} türbini',ekip:'Ekibi {t} türbinine götür'},
 ac_od:{servis:'Teknisyenin yanında dur',jandarma:'Bekçinin yanında dur',ambulans:'Yaralının yanında dur',itfaiye:'Yangının yanında dur',ekip:'Türbinin yanında dur'},
 ac_btn:{servis:'PARÇAYI VER',jandarma:'OLAY YERİNİ KORUMAYA AL',ambulans:'HASTAYI AL',itfaiye:'SU SIK',ekip:'EKİBİ İNDİR'},
 ac_b:{servis:'Saha arandı: {t} numaralı türbin {p} arızasıyla durdu. Rüzgâr {w} m/s, her saat ≈{m} MWh kayıp.',
  jandarma:'İhbar: {t} türbininin dibinde bakır kablo kesiliyor; saha bekçisi bir kamyonet görmüş. Siren açık, yola çık.',
  ambulans:'112 çağrısı: {t} türbininde iş kazası. Teknisyen iniş sırasında düşmüş, bilinci açık. Kırsal alanda hedef 30 dakika.',
  itfaiye:'İhbar: {t} türbininin yanında çalı yangını. Rüzgâr {w} m/s, yangın büyüyor; türbin uzaktan durduruldu.',
  ekip:'Saha ekibi bindi: saha müdürü, devreye alma mühendisi, İSG uzmanı ve teknisyen. {t} türbininde denetim var; sarsmadan götür.'},
 ac_t:{servis:'Teknisyen parçayı aldı, kuleye çıkıyor…',jandarma:'Olay yeri şeritle çevrildi, tutanak tutuluyor…',ambulans:'Sağlık ekibi yaralıyı sedyeyle ambulansa alıyor…',itfaiye:'Su topu çalışıyor…',ekip:'Ekip iniyor, türbine yürüyor…'},
 ac_son:{servis:'Türbin yeniden döndü!',jandarmaY:'Şüpheliler kaçamadan yakalandı!',jandarmaK:'Şüpheliler kaçmış; kamyonetin plakası tutanağa geçti.',ambulans:'Hasta stabil, hastaneye sevk ediliyor.',itfaiye:'Yangın söndü, türbin yeniden çalışıyor.',ekip:'Ekip sahada, denetim başladı.'},
 ac_r:{parca:'Parça',durus:'Türbinin durduğu süre',kayip:'Kayıp üretim',varis:'Olay yerine varış',kablo:'Çalınmak istenen kablo',supheli:'Şüpheliler',yakalandi:'Yakalandı',kacti:'Kaçtı',hedef:'Kırsal hedef (30 dk)',tuttu:'Tuttu',tutmadi:'Tutmadı',alan:'Yanan alan',su:'Kullanılan su',ekipR:'Taşınan ekip',kisi:'{n} kişi',konfor:'Yolcu konforu'}});
Object.assign(STR.en,{ac_parca:['Pitch battery module','Yaw brake pad','Converter power module','Pitch motor encoder','Slip ring brush'],
 ac_saat:'{h} h {m} min',ac_dk:'{m} min',ac_siren:'SIREN',ac_sirenOn:'Siren and lights on: oncoming traffic pulls over',ac_sirenOff:'Siren off: speed limits apply',
 ac_j:{servis:'Emergency service: a turbine is down, rush the part in the service van',jandarma:'Gendarmerie: cable theft reported at the wind farm',ambulans:'112 ambulance: work accident at a turbine',itfaiye:'Fire brigade: scrub fire at a turbine',ekip:'Site team: drive the inspection team to a turbine'},
 ac_jS:{servis:'Service van, car speed limits.',jandarma:'Gendarmerie pickup; with the siren on you are not bound by the limit. Arrive early and the suspects cannot get away.',ambulans:'Box ambulance; rural response target is 30 minutes. Mind the lateral g: the medics are in the back.',itfaiye:'4x4 fire truck, 4 tonnes of water. Heavy and tall: take bends slowly. The fire grows with the wind.',ekip:'Site manager, commissioning engineer, HSE specialist and technician. Not urgent: give them a smooth ride.'},
 ac_o:{servis:'Rush the part to the broken turbine: {p}',jandarma:'Reach the scene: turbine {t}',ambulans:'Reach the casualty: turbine {t}',itfaiye:'Reach the fire: turbine {t}',ekip:'Drive the team to turbine {t}'},
 ac_od:{servis:'Stop next to the technician',jandarma:'Stop next to the guard',ambulans:'Stop next to the casualty',itfaiye:'Stop next to the fire',ekip:'Stop next to the turbine'},
 ac_btn:{servis:'HAND OVER',jandarma:'SECURE THE SCENE',ambulans:'TAKE THE PATIENT',itfaiye:'SPRAY WATER',ekip:'DROP THE TEAM'},
 ac_b:{servis:'Call from the wind farm: turbine {t} is down with a {p} fault. Wind {w} m/s, ≈{m} MWh lost every hour.',
  jandarma:'Report: copper cable is being cut at the foot of turbine {t}; the site guard saw a van. Siren on, get going.',
  ambulans:'112 call: work accident at turbine {t}. A technician fell while climbing down and is conscious. Rural target: 30 minutes.',
  itfaiye:'Report: scrub fire next to turbine {t}. Wind {w} m/s and the fire is growing; the turbine has been stopped remotely.',
  ekip:'The site team is on board: site manager, commissioning engineer, HSE specialist and technician. Inspection at turbine {t}; keep it smooth.'},
 ac_t:{servis:'The technician has the part and is climbing the tower…',jandarma:'The scene is taped off and the report is being written…',ambulans:'The medics are carrying the casualty to the ambulance…',itfaiye:'Water cannon running…',ekip:'The team is getting out and walking to the turbine…'},
 ac_son:{servis:'The turbine is turning again!',jandarmaY:'The suspects were caught before they got away!',jandarmaK:'The suspects got away; the van’s plate is in the report.',ambulans:'The patient is stable and on the way to hospital.',itfaiye:'Fire out, the turbine is running again.',ekip:'The team is on site, the inspection has begun.'},
 ac_r:{parca:'Part',durus:'Turbine downtime',kayip:'Lost generation',varis:'Arrival at the scene',kablo:'Cable they tried to steal',supheli:'Suspects',yakalandi:'Caught',kacti:'Got away',hedef:'Rural target (30 min)',tuttu:'Met',tutmadi:'Missed',alan:'Burnt area',su:'Water used',ekipR:'Team carried',kisi:'{n} people',konfor:'Passenger comfort'}});
const S=k=>T('ac_'+k);
/* görev kartı ve rapor başlığı: 'j_acil' anahtarı o anki (ya da son kurulan) acil görevin türüne göre */
let SON_J=null;const jt=()=>(aktif()?G.job.acil:SON_J&&SON_J.acil)||'servis';
for(const l of['tr','en']){Object.defineProperty(STR[l],'j_acil',{get(){return STR[l].ac_j[jt()]},set(){},configurable:true,enumerable:true});Object.defineProperty(STR[l],'j_acilS',{get(){return STR[l].ac_jS[jt()]},set(){},configurable:true,enumerable:true})}

/* virajda yanal ivme uyarısı: tırda "yük kayıyor", acil araçta aracın kendisi savrulur */
const ACV={tr:{t_hard:'Viraj çok hızlı, araç savruluyor! {v} altına yavaşla',c_hard:'Araç virajda dışa doğru yatar; ambulans ve arazöz gibi yüksek gövdeliler daha çabuk. Viraja girmeden yavaşla, direksiyona kısa kısa dokun. Hız yazısı turuncuya dönerse hızını düşür.'},
 en:{t_hard:'Too fast for this bend, the vehicle is sliding! Slow below {v}',c_hard:'The vehicle leans outward in a bend; tall ones like the ambulance and the fire truck sooner. Slow down before the bend and steer in short touches. If the speed turns orange, ease off.'}};
for(const l of['tr','en'])for(const k of['t_hard','c_hard']){let asil=STR[l][k];Object.defineProperty(STR[l],k,{get(){return aktif()?ACV[l][k]:asil},set(v){asil=v},configurable:true,enumerable:true})}
const _e=new THREE.Vector3(),_f=new THREE.Vector3();let SAHNE=null,GOVDE=null,ARIZA=null,SON=null,KUR=false;const ARAC={},KISI=[];
const aktif=()=>!!(typeof G!=='undefined'&&G&&G.job&&G.job.type==='acil'&&mode==='career');
const tip=()=>aktif()?(G.job.acil||'servis'):null,TT=()=>TIP[tip()]||TIP.servis;
const VEH=()=>aktif()?ARAC[tip()]:null;
const sirenli=()=>aktif()&&!!TT().siren&&G.siren&&phase==='drive';
window.ACIL={sesSifirla:()=>{SA=null},aktif,tip,kisiler:()=>kisiler(),lat:()=>TT().lat,siren:()=>sirenli(),govde:()=>{kur();return GOVDE}};
function guc(v){if(v<KES)return 0;if(v>=25)return 0;if(v>=ANMA_V)return ANMA_MW;return ANMA_MW*(v**3-KES**3)/(ANMA_V**3-KES**3)}
function kur(){if(KUR||typeof truck==='undefined'||!truck||!truck.g||typeof makeVeh!=='function')return;KUR=true;
 GOVDE=new THREE.Group();while(truck.g.children.length)GOVDE.add(truck.g.children[0]);truck.g.add(GOVDE)}
function arac(t){kur();if(!ARAC[t]){const V=makeVeh(TIP[t].arac);V.g.position.set(0,0,-TIP[t].fiz.wb/2);V.g.visible=false;truck.g.add(V.g);ARAC[t]=V}return ARAC[t]}
/* insanlar: iş elbisesi, yelek, baret ya da kep; gerçek ölçüler (1,75 m) */
function kisi(o){const g=new THREE.Group();const yel=P(o.yelek||'#ff7a12',{shininess:20}),is=P(o.pant||'#2b3a55',{shininess:10}),ten=P(o.ten||'#c99a74',{shininess:10});
 for(const x of[-.11,.11])addBox(.13,.86,.15,is,x,.45,0,g);rbox(.46,.64,.28,.08,yel,0,1.18,0,g);if(o.serit!==false){addBox(.47,.05,.29,P('#e6f0f0',{emissive:0x334444}),0,1.05,0,g);addBox(.47,.05,.29,P('#e6f0f0',{emissive:0x334444}),0,1.3,0,g)}
 const bas=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),ten);bas.position.y=1.63;g.add(bas);
 if(o.kep){const k=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.08,14),P(o.kep,{shininess:20}));k.position.y=1.74;g.add(k);addBox(.2,.02,.12,P(o.kep),0,1.71,-.14,g)}
 else{const ks=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10,0,Math.PI*2,0,Math.PI*.5),P(o.kask||'#f4f4f0',{shininess:60}));ks.position.y=1.68;g.add(ks)}
 for(const s of[-1,1]){const k=addBox(.1,.58,.12,yel,s*.29,1.17,0,g);k.rotation.z=s*.12}
 if(o.canta){const ct=rbox(.42,.26,.2,.03,P(o.canta,{shininess:50}),.42,.5,0,g);g.userData.canta=ct}
 g.visible=false;scene.add(g);KISI.push(g);return g}
let K=null;function kisiler(){if(K)return K;K={
 tek:kisi({yelek:'#ff7a12',kask:'#f4f4f0',canta:'#c8202a'}),
 bekci:kisi({yelek:'#20262e',pant:'#20262e',kep:'#20262e',serit:false}),
 jan:[kisi({yelek:'#2f5a37',pant:'#2f5a37',kep:'#2f5a37',serit:false}),kisi({yelek:'#2f5a37',pant:'#2f5a37',kep:'#2f5a37',serit:false})],
 yarali:kisi({yelek:'#ff7a12',kask:'#f4d21b'}),arkadas:kisi({yelek:'#ff7a12',kask:'#2a5bd0'}),
 saglik:[kisi({yelek:'#1d2f5c',pant:'#1d2f5c',kep:'#d4232b'}),kisi({yelek:'#1d2f5c',pant:'#1d2f5c',kep:'#d4232b'})],
 /* baret renkleri sahadaki alışkanlıkla: beyaz yönetici, mavi devreye alma, yeşil İSG, sarı teknisyen */
 ekip:[kisi({yelek:'#ff9a1a',kask:'#f4f4f0',pant:'#3a3f46'}),kisi({yelek:'#ff9a1a',kask:'#2a5bd0'}),kisi({yelek:'#c8e632',kask:'#2fa84f'}),kisi({yelek:'#ff7a12',kask:'#f4d21b'})]};
 const sd=new THREE.Group();addBox(.6,.12,1.95,P('#e8eaec',{shininess:50}),0,.42,0,sd);for(const s of[-1,1])for(const z of[-.8,.8])addBox(.05,.36,.05,MAT.chrome,s*.25,.2,z,sd);addBox(.56,.1,.3,P('#d4232b'),0,.52,-.75,sd);sd.visible=false;scene.add(sd);K.sedye=sd;KISI.push(sd);
 const ys=new THREE.Group();for(let a=0;a<10;a++){const q=a/10*Math.PI*2;const p=addBox(.05,1.0,.05,P('#f4f4f0'),Math.cos(q)*5,.5,Math.sin(q)*5,ys);p.userData.k=1}
 const tx=ctex(256,32,(q,w,h)=>{for(let i=0;i<16;i++){q.fillStyle=i%2?'#1a1a1a':'#f2d21b';q.fillRect(i*w/16,0,w/16,h)}});for(let a=0;a<10;a++){const q1=a/10*Math.PI*2,q2=(a+1)/10*Math.PI*2;const x1=Math.cos(q1)*5,z1=Math.sin(q1)*5,x2=Math.cos(q2)*5,z2=Math.sin(q2)*5;const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(x2-x1,z2-z1),.08),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));m.position.set((x1+x2)/2,.9,(z1+z2)/2);m.rotation.y=-Math.atan2(z2-z1,x2-x1);ys.add(m)}
 ys.visible=false;scene.add(ys);K.serit=ys;KISI.push(ys);return K}
function gizle(){for(const k of KISI)k.visible=false}
function koy(o,x,z,bak){o.position.set(x,getH(x,z),z);if(bak)o.rotation.y=Math.atan2(bak.x-x,bak.z-z);o.visible=true}

/* olay yeri: rotanın son yarısında, yoldan 25–160 m içeride çalışan bir türbin (inşaat sahasındaki kuleler değil).
   Araç yol kenarına (banket), insanlar türbin tarafına. Bulunamazsa saha girişine en yakın türbin. */
function ariza(tohum){const R=world.rotors||[],P2=world.turbines||[];if(!R.length)return null;
 /* üç aşama: (1) rotanın son yarısında yoldan 25–160 m içeride, (2) rotanın herhangi bir yerinde 15–400 m, (3) yola en yakın türbin.
    Her durumda araç yol kenarında bir hedef halkasına, insanlar türbin tarafına; halka ve ışık sütunu hep görünür (Emre: "teslim yeri neresi?") */
 const ara=(i0,i1,d0,d1)=>{const aday=[];for(let k=0;k<P2.length&&k<R.length;k++){const t=P2[k];const i=roadIdx({x:t.x,z:t.z});if(i<i0||i>i1)continue;const d=Math.hypot(RS[i].x-t.x,RS[i].z-t.z);if(d<d0||d>d1)continue;
  aday.push({k,i,d})}
  /* Emre: "bütün olaylar T03'te oluyor": en iyi puanlı tek türbin değil, uygun adaylardan sefere göre biri (aynı sefer hep aynı türbin) */
  if(!aday.length)return null;return aday[Math.floor(hash2((tohum|0)+7,331+aday.length)*aday.length)%aday.length]};
 const en=ara(NS*.5,NS-25,25,160)||ara(20,NS-20,15,400)||ara(0,NS,0,1e9);if(!en)return null;
 const i=Math.max(2,Math.min(NS-3,en.i)),t=P2[en.k],a=sideAt(i,1);const sg=((t.x-RS[i].x)*(a.x-RS[i].x)+(t.z-RS[i].z)*(a.z-RS[i].z))>0?1:-1;
 return{r:R[en.k],s0:R[en.k].s,no:'T'+String(en.k+1).padStart(2,'0'),hedef:sideAt(i,sg*(LANE+2.4)),tek:sideAt(i,sg*(LANE+6.5)),yangin:sideAt(i,sg*(LANE+11)),t:{x:t.x,z:t.z},i,sg}}
function arizaBitir(){if(ARIZA&&ARIZA.r){ARIZA.r.s=ARIZA.s0}ARIZA=null}
function gorunum(){kur();const a=aktif(),t=a?tip():null;document.body.classList.toggle('acilMod',a);if(GOVDE&&a===!!SON&&SON===t)return;SON=t;if(!GOVDE)return;GOVDE.visible=!a;for(const k in ARAC)ARAC[k].g.visible=false;if(a)arac(t).g.visible=true;trailer.g.visible=!a;sirenHap();if(typeof katiSifirla2==='function')katiSifirla2()}

/* sefer: 8. seferden sonra seferlerin yaklaşık yedide biri acil görev; türü sefer numarasından (aynı sefer hep aynı görev) */
const _sefer=sefer;sefer=function(n){const j=_sefer(n);if(n>=8&&hash2(n,313)<.15){j.type='acil';j.refakat=null;j.night=false;j.windHold=0;
 let r=hash2(n,319),t=SIRA[0];for(let k=0;k<SIRA.length;k++){if(r<AGIR[k]){t=SIRA[k];break}r-=AGIR[k]}j.acil=t;
 j.fee=Math.round(JT.acil.base*TIP[t].ucret*(1+Math.min(n,600)*.004)*(j.tod==='gece'?1.15:1)*REGIONS[j.reg].fee/50)*50;j.parca=Math.floor(hash2(n,317)*5);SON_J=j}return j};

const _rg=resetGame;resetGame=function(m,n){arizaBitir();SAHNE=null;gizle();yanginSil();sirenSes(false);_rg(m,n);SON=null;gorunum();if(!aktif())return;const t=tip(),C=TIP[t];
 truck.v.p=C.fiz;G.strapped=true;G.t0=G.t;G.gumruk=true;G.docs=true;if(G.costs)G.costs=G.costs.filter(c=>!['k_ordino','k_izin','k_kgm','k_prot','k_antrepo'].includes(c[0]));G.nbad=0;G.acilB=0;G.siren=!!C.siren;G.konf=0;G.konfV=0;
 const pi=G.job.parca||0,pn=S('parca')[pi];G.acilP=pn;ARIZA=ariza((G.job&&G.job.n)||n||0);const no=ARIZA?ARIZA.no:'T01';G.acilNo=no;
 if(ARIZA&&(t==='servis'||t==='itfaiye'))ARIZA.r.s=0;
 const w=Math.max(4,Math.round(G.wind||RG().windMean||8));G.acilW=w;const mwh=guc(w).toFixed(1).replace('.',L==='tr'?',':'.');
 if(ARIZA&&ARIZA.hedef){const h=ARIZA.hedef;G.target={x:h.x,z:h.z};const ty=getH(h.x,h.z);ring.position.set(h.x,ty+.35,h.z);ringBeam.position.set(h.x,ty+13,h.z)}
 sirenHap();sahne(t);if(typeof fuelInit==='function'){fuelInit();G.fuel=C.depo}
 setObj(hedefYazi());setTimeout(()=>{if(aktif())toast(S('b')[t].replace('{t}',no).replace('{p}',pn.toLocaleLowerCase(L)).replace('{w}',w).replace('{m}',mwh),'#ffcf6b',6)},900)};
const hedefYazi=()=>S('o')[tip()].replace('{p}',G.acilP||'').replace('{t}',G.acilNo||'');
/* olay yerinin insanları ve yangını */
function sahne(t){const k=kisiler();if(!G.target)return;const tk=ARIZA&&ARIZA.tek?ARIZA.tek:{x:G.target.x+4,z:G.target.z},hd=G.target,tb=ARIZA&&ARIZA.t?ARIZA.t:tk;
 SAHNE=t==='itfaiye'&&ARIZA&&ARIZA.yangin?ARIZA.yangin:tk;
 const yan=(p,d)=>{const dx=hd.x-tk.x,dz=hd.z-tk.z,l=Math.hypot(dx,dz)||1;return{x:p.x-dz/l*d,z:p.z+dx/l*d}};
 if(t==='servis'){koy(k.tek,tk.x,tk.z,hd);k.tek.userData.canta.visible=false}
 else if(t==='jandarma'){koy(k.bekci,tk.x,tk.z,hd)}
 else if(t==='ambulans'){const a=yan(tk,1.2);koy(k.sedye,a.x,a.z,hd);k.sedye.rotation.y+=Math.PI/2;k.yarali.position.set(a.x,getH(a.x,a.z)+.15,a.z);k.yarali.rotation.set(-Math.PI/2,k.sedye.rotation.y-Math.PI/2,0,'YXZ');k.yarali.visible=true;k.sedye.visible=false;
  k.yarali.position.y=getH(a.x,a.z)+.12;const b=yan(tk,-.6);koy(k.arkadas,b.x,b.z,a)}
 else if(t==='itfaiye'){yanginKur(ARIZA&&ARIZA.yangin?ARIZA.yangin:yan(tk,6))}
 else if(t==='ekip'){}}

/* ---------- siren: geçiş üstünlüğü (sesli ve ışıklı) ---------- */
let SA=null;function sirenSes(on){const tur=aktif()?TT().siren:0;if(typeof AC==='undefined'||!AC)return;if(SA&&SA.g.context!==AC)SA=null;const ac=on&&tur&&!SAVE.muted&&state==='play';
 if(ac&&(!SA||SA.tur!==tur)){if(SA)durdur();try{const o=AC.createOscillator(),o2=AC.createOscillator(),lfo=AC.createOscillator(),lg=AC.createGain(),lg2=AC.createGain(),g=AC.createGain(),f=AC.createBiquadFilter();
  o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=2400;const yelp=tur==='yelp';const f0=yelp?1050:980;o.frequency.value=f0;o2.frequency.value=f0*1.004;
  lfo.type=yelp?'triangle':'sine';lfo.frequency.value=yelp?3.1:.24;lg.gain.value=yelp?320:380;lg2.gain.value=lg.gain.value*1.004;lfo.connect(lg);lfo.connect(lg2);lg.connect(o.frequency);lg2.connect(o2.frequency);
  o.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);g.gain.value=0;o.start();o2.start();lfo.start();SA={o,o2,lfo,g,tur}}catch(e){SA=null}}
 if(SA){const t=AC.currentTime;SA.g.gain.setTargetAtTime(ac?.026:0,t,.12);if(!ac){clearTimeout(SA.k);SA.k=setTimeout(()=>{if(SA&&SA.g.gain.value<.002)durdur()},900)}else clearTimeout(SA.k)}}
function durdur(){if(!SA)return;try{SA.o.stop();SA.o2.stop();SA.lfo.stop();SA.g.disconnect()}catch(e){}SA=null}
function sirenHap(){const kutu=document.getElementById('adas');if(!kutu)return;let h=document.getElementById('adG');if(!h){h=document.createElement('div');h.className='ad';h.id='adG';h.innerHTML='<i></i><span></span>';kutu.insertBefore(h,kutu.firstChild);
  h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sirenDegis()})}
 const var_=aktif()&&!!TT().siren;h.style.display=var_?'':'none';h.querySelector('span').textContent=S('siren');h.classList.toggle('ac',var_&&!!G.siren)}
function sirenDegis(){if(!aktif()||!TT().siren)return;G.siren=!G.siren;toast(S(G.siren?'sirenOn':'sirenOff'),G.siren?'#8fc8ff':'#cfe3d6',1.8);sirenHap()}
addEventListener('keydown',e=>{if(e.code==='KeyG'&&aktif()&&state==='play'){e.preventDefault();sirenDegis()}});
KEYS.tr.splice(7,0,["G","Siren (acil araçlar)"]);KEYS.en.splice(7,0,["G","Siren (emergency vehicles)"]);
/* siren açıkken: karşıdan gelenler ağır yüke yol verir gibi sağa çeker; hız uyarısı ve EDS cezası yok (KTK 61) */
const _ts=trafficStep;trafficStep=function(dt){const s=sirenli();if(s)HEAVY.push('acil');try{return _ts(dt)}finally{if(s){const i=HEAVY.lastIndexOf('acil');if(i>=0)HEAVY.splice(i,1)}}};
const _tr=trafficRules;trafficRules=function(dt){if(!sirenli())return _tr(dt);if(!G)return;const lim=curLimit();$('limB').textContent=lim;$('limB').hidden=false;G.overT=0;const i=roadIdx(truck.v);for(const c of CAMS)if(Math.abs(i-c)<=2)G.camDone[c]=1};

/* ---------- yangın: kendi parçacık havuzu (sahnedeki toz/egzoz havuzunu tüketmez); duman sütunu uzaktan görünür ---------- */
let Y=null;function yanginKur(p){yanginSil();const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);scene.add(g);
 const kara=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshLambertMaterial({color:0x1d1a17,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));kara.rotation.x=-Math.PI/2;kara.position.y=.12;g.add(kara);
 const alev=[],duman=[],su=[];const sp=(c,add)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:c,transparent:true,depthWrite:false,opacity:0,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.visible=false;return s};
 for(let i=0;i<34;i++){const s=sp([0xff6a00,0xffa31a,0xe8380e,0xffd04a][i%4],i%4===3);g.add(s);alev.push({s,a:Math.random()*6.28,r:Math.random(),f:Math.random()*6})}
 for(let i=0;i<46;i++){const s=sp(0x55524e,false);scene.add(s);duman.push({s,life:0,max:1,v:new THREE.Vector3()})}
 for(let i=0;i<90;i++){const s=sp(0x9fd2ff,false);scene.add(s);su.push({s,life:0,max:1,p0:new THREE.Vector3(),p1:new THREE.Vector3()})}
 const isik=new THREE.PointLight(0xff7a1a,2.2,40,1.6);isik.position.y=2.5;g.add(isik);
 Y={g,kara,alev,duman,su,isik,r:3,on:true,t0:G.t,sondur:0,dT:0}}
function yanginSil(){if(!Y)return;scene.remove(Y.g);for(const d of Y.duman)scene.remove(d.s);for(const d of Y.su)scene.remove(d.s);Y=null}
function yanginAdim(dt){if(!Y)return;const tt=(G&&G.t)||0;
 if(Y.on&&!Y.sondur){Y.r=Math.min(18,3+(tt-Y.t0)*.02*(G.acilW||8)/8)}
 const r=Y.r,yog=Y.sondur?Math.max(0,1-Y.sondur):1;Y.kara.scale.setScalar(Math.max(1,(Y.rMax=Math.max(Y.rMax||0,r))));
 for(const a of Y.alev){a.f+=dt*(4+a.r*3);const rr=r*(.25+.75*a.r),x=Math.cos(a.a)*rr,z=Math.sin(a.a)*rr;const h=(1.1+Math.abs(Math.sin(a.f))*1.9)*(1+r*.05);a.s.position.set(x,h*.5,z);a.s.scale.set((1.4+a.r*1.2)*(1+r*.04),h*1.6,1);a.s.material.opacity=yog*(.7+.25*Math.sin(a.f*1.7));a.s.visible=yog>.02}
 Y.isik.intensity=yog*(1.8+Math.sin(tt*13)*.5);
 /* duman: rüzgârla yatan sütun */Y.dT-=dt;const wx=Math.sin(G.windDir||0.7),wz=Math.cos(G.windDir||0.7);
 if(Y.dT<=0&&(yog>.02||Y.sondur&&Y.sondur<1.6)){Y.dT=.07;const d=Y.duman.find(o=>o.life<=0);if(d){const q=Math.random()*6.28,rr=Math.random()*r*.8;d.s.position.set(Y.g.position.x+Math.cos(q)*rr,Y.g.position.y+1.5,Y.g.position.z+Math.sin(q)*rr);d.v.set(wx*1.6,3+Math.random()*1.5,wz*1.6);d.life=d.max=9+Math.random()*4;d.s.material.color.set(Y.sondur?0xd9dcdf:0x4f4b47);d.s.visible=true}}
 for(const d of Y.duman){if(d.life<=0)continue;d.life-=dt;if(d.life<=0){d.s.visible=false;continue}const k=1-d.life/d.max;d.s.position.addScaledVector(d.v,dt);d.v.x+=wx*dt*.4;d.v.z+=wz*dt*.4;const sc=3.5+k*18;d.s.scale.set(sc,sc,1);d.s.material.opacity=(Y.sondur?.4:.72)*(1-k)*Math.min(1,k*8)}
 /* su: topun ağzından yangına kavisli huzme */
 for(const s of Y.su){if(s.life<=0)continue;s.life-=dt;if(s.life<=0){s.s.visible=false;continue}const k=1-s.life/s.max;s.s.position.lerpVectors(s.p0,s.p1,k);s.s.position.y+=Math.sin(k*Math.PI)*4;const sc=.7+k*2.2;s.s.scale.set(sc,sc,1);s.s.material.opacity=.85*(1-k*.5)}}
function suSik(dt){if(!Y)return;const V=VEH();if(!V||!V.top)return;truck.g.updateMatrixWorld();const ag=V.top.userData.agiz;
 const hd=Y.g.position;V.top.updateMatrixWorld();V.top.getWorldPosition(_f);const yaw=Math.atan2(hd.x-_f.x,hd.z-_f.z);/* topu yangına çevir: dünya açısından aracın açısını çıkar */
 V.top.rotation.y=yaw-truck.v.h+Math.PI;ag.getWorldPosition(_e);for(let n=0;n<4;n++){const s=Y.su.find(o=>o.life<=0);if(!s)break;const q=Math.random()*6.28,rr=Math.random()*Y.r*.7;s.p0.copy(_e);s.p1.set(hd.x+Math.cos(q)*rr,hd.y+.4,hd.z+Math.sin(q)*rr);s.life=s.max=.9+Math.random()*.25;s.s.visible=true}}

const _pv=placeVehicles;placeVehicles=function(dt){gorunum();const a=aktif();if(truck&&truck.v){const fz=a?TT().fiz:null;if(a&&truck.v.p!==fz)truck.v.p=fz;else if(!a&&Object.values(TIP).some(c=>c.fiz===truck.v.p))truck.v.p=TRUCKP}
 _pv(dt);sirenSes(sirenli());if(!a){return}const V=VEH();if(!V)return;const v=truck.v,C=TT();orient(truck.g,v,-C.fiz.wb,0,V.wid*.45);
 for(const w of V.W)w.g.rotation.x-=v.speed/(w.r||.36)*dt;for(const w of V.FW)w.g.rotation.y=v.steer;
 V.cur=v.speed;V.brake=input.brake&&v.speed>.3;if(window.vehAnim)vehAnim(V,Math.max(dt,1e-3),v.h);
 /* tepe lambası: acil araçlarda siren açıkken çift çakar; servis ve ekip araçlarında sarı lamba sahada sürekli */
 if(V.beac){const tt=(G&&G.t)||0;const yak=C.siren?(G.siren&&phase!=='over'):true;if(!yak)V.beac.forEach(b=>b.visible=false);else if(C.siren){const ph=Math.floor(tt*6)%4;V.beac.forEach((b,i)=>b.visible=(ph<2)===(i%2===0)&&ph%2===0||(ph>=2&&(i%2===1)&&ph%2===0))}else{const on=Math.floor(tt*3)%2===0;V.beac.forEach((b,i)=>b.visible=(i%2===0)===on)}}
 if(phase==='drive'&&input.gas&&Math.random()<.3){truck.g.updateMatrixWorld();_e.set(...C.egz).applyMatrix4(truck.g.matrixWorld);emit(_e.x,_e.y,_e.z,(Math.random()-.5)*.3,.35,(Math.random()-.5)*.3,.22,.7,CUR_TOD==='gece'?'#3a3c40':'#9a9894',.16)}
 /* ekip: yolcu konforu (sert fren, sert kalkış, virajda yanal ivme) */
 if(tip()==='ekip'&&phase==='drive'&&dt>0){const ac=(v.speed-(G.konfV||0))/dt;G.konfV=v.speed;const lat=G.latS||0;G.konf+=(Math.max(0,Math.abs(ac)-2.6)*.6+Math.max(0,lat-2.4)*.8)*dt}
 yanginAdim(dt);if(G.acilB>0){G.acilB+=dt;bitisAdim(dt)}};

/* gösterge: acil araçta "Yük" değil "Araç" durumu; takograf satırı yok (acil hizmet araçları ve 3,5 t altı servis/ekip aracı takograf kuralına bağlı değil) */
{const st=document.createElement('style');st.textContent='body.acilMod #rTk{display:none!important}';document.head.appendChild(st)}
const _hl=hudLabels;hudLabels=function(){_hl();if(aktif())$('r1a').textContent=L==='tr'?'Araç':'Vehicle'};
const _ct=camTarget;camTarget=function(){const c=_ct();if(!aktif()||phase==='fork')return c;const v=truck.v,V=VEH(),ln=V?V.len:4.5,por=innerWidth<innerHeight,is_=phase==='acilT'&&!!SAHNE,su=is_&&tip()==='itfaiye',dist=(por?10.5:7.8)+ln*.55+(su?9:is_?5:0),hgt=(por?4.2:3.2)+ln*.22+(su?4:is_?2.5:0);
 const h=v.h+camYaw;const p=new THREE.Vector3(v.x+Math.sin(h)*dist,0,v.z+Math.cos(h)*dist);p.y=Math.max(getH(p.x,p.z)+2,truck.g.position.y+hgt);
 for(let k=1;k<=6;k++){const q=k/6;p.y=Math.max(p.y,getH(lerp(v.x,p.x,q),lerp(v.z,p.z,q))+2+q*1.2)}
 /* itfaiye sulama sırasında kamera yangını da görsün */let lx=v.x-Math.sin(v.h)*ln*.9,lz=v.z-Math.cos(v.h)*ln*.9;if(is_){const q=su?.55:.45;lx=lerp(lx,SAHNE.x,q);lz=lerp(lz,SAHNE.z,q)}
 const l=new THREE.Vector3(lx,truck.g.position.y+1.4,lz);return{p,l}};

const _so=setObj;setObj=function(t){if(aktif()){if(t===T('o_drive'))t=hedefYazi();else if(t===T('o_park'))t=S('od')[tip()]}_so(t)};
const _sa=setAct;setAct=function(l,fn){if(aktif()&&l===T('deliver'))l=S('btn')[tip()];_sa(l,fn)};
const _lpk=lPerKm;lPerKm=function(){return aktif()?TT().lpk:_lpk()};
/* dorse gizli: kanat yükünün yol kenarı süpürmesi acil araçta yok (gövde çarpışması engel() ile) */const _bo=bladeOn;bladeOn=function(){return aktif()?false:_bo()};
/* güzergâh etüdünün işaretlediği engeller (kanat ucunun tarayacağı şev, kaya kümesi) ağır yük içindir; binek sınıfı acil aracın gövdesi
   şeritte onlara uzanmaz. Gövde çarpışması diğer her şeyle aynen sürer. */
const etutMu=k=>{let o=k&&k.o;while(o){if(o.userData&&o.userData.etutKotu)return true;o=o.parent}return false};
const _en=engel;engel=function(v,nx,nz){if(!aktif())return _en(v,nx,nz);const N=collides(v,nx,nz,true);if(!N.size)return false;const O=collides(v,v.x,v.z,true);for(const k of N)if(!O.has(k)&&!etutMu(k))return true;return false};
/* yokuşta kalkış desteği: acil araçlar (bugünün binek ve hafif ticari araçları gibi) pedala dokunulmadan durunca geri kaymaz */
const _vs=vehStep;vehStep=function(v,dt,inp,load){const r=_vs(v,dt,inp,load);if(aktif()&&v===truck.v&&inp&&!inp.gas&&!inp.brake&&Math.abs(v.speed)<.7)v.speed=0;return r};
/* trafikteki servis aracı ve SUV'un tepe lambası sönük (yalnız görevdeyken yanar) */const _stp=setupTraffic;setupTraffic=function(){const r=_stp();TRAF.forEach(c=>c.beac&&c.beac.forEach(b=>b.visible=false));return r};
const _tako=takoLogic;takoLogic=function(dt){return aktif()?false:_tako(dt)};
const _ha=hareketliAraclar;hareketliAraclar=function(){const L2=_ha();return trailer&&trailer.g&&!trailer.g.visible?L2.filter(o=>o!==trailer.g):L2};
const _kl=katiListe;katiListe=function(){const L2=_kl();return trailer&&trailer.g&&!trailer.g.visible?L2.filter(o=>o!==trailer.g):L2};

/* ---------- varış: türün işi, sonra rapor ---------- */
const _sd=startDrone;startDrone=function(){if(!aktif())return _sd();if(G.acilB>0)return;teslim()};
function teslim(){setAct(null);G.deliverT=G.t-G.t0;truck.v.speed=0;G.acilB=.001;phase='acilT';const t=tip();G.acilSure=G.deliverT;
 const k=kisiler(),hd=G.target,tk=ARIZA&&ARIZA.tek?ARIZA.tek:{x:hd.x+4,z:hd.z},tb=ARIZA&&ARIZA.t?ARIZA.t:tk;
 if(t==='servis'){k.tek.userData.canta.visible=true}
 else if(t==='jandarma'){/* hızlı varış: şüpheliler kaçamaz. Ölçü: o yolun hız sınırlarıyla gidişin süresine göre */G.yakala=G.deliverT<(G.acilIdeal||ideal())*1.05;
  const yon=Math.atan2(hd.x-tk.x,hd.z-tk.z);k.jan.forEach((j,n)=>{const q=yon+(n?.9:-.9);koy(j,hd.x+Math.sin(q)*2.2,hd.z+Math.cos(q)*2.2,tk)});k.serit.position.set(tb.x,getH(tb.x,tb.z)+.02,tb.z);k.serit.visible=true}
 else if(t==='ambulans'){const arka=ileriNokta(2.9);k.saglik.forEach((s,n)=>koy(s,arka.x+(n?1:-1)*.7,arka.z,k.yarali.position));G.ambA=arka;G.ambW=null;G.ambY0=null}
 else if(t==='ekip'){const yon=Math.atan2(hd.x-tk.x,hd.z-tk.z);k.ekip.forEach((p,n)=>{const q=yon+Math.PI/2+(n-1.5)*.5;koy(p,hd.x+Math.sin(q)*1.6,hd.z+Math.cos(q)*1.6,tb);p.userData.yol=0})}
 toast(S('t')[t],'#bfe4ff',3.2);blip(400,700,.25);setObj(S('t')[t]);
 const sure={servis:3.2,jandarma:3.2,ambulans:6,itfaiye:8.5,ekip:4}[t];setTimeout(()=>{if(!aktif())return;const son=t==='jandarma'?S('son')[G.yakala?'jandarmaY':'jandarmaK']:S('son')[t];toast(son,'#8ff0a4',2.6);blip(523,784,.3)},sure*1000);
 setTimeout(()=>{if(!aktif())return;rapor()},(sure+4.2)*1000)}
/* aracın arkasına göre bir nokta (ambulansın arka kapısı) */
function ileriNokta(d){const v=truck.v;return{x:v.x+Math.sin(v.h)*d,z:v.z+Math.cos(v.h)*d}}
/* hız sınırlarıyla gidiş süresi: yol boyunca her parçanın sınırı (siren yokken beklenen) */
function ideal(){let s=0;const ds=ROADLEN/(NS-1);for(let i=0;i<NS-1;i+=4){const lim=Math.max(30,(typeof baseLimit==='function'?baseLimit(i):80));s+=ds*4/(lim/3.6)}G.acilIdeal=s*.92;return G.acilIdeal}
function bitisAdim(dt){const t=tip(),b=G.acilB,k=kisiler();
 if(t==='servis'){if(b>3.2&&k.tek.visible)k.tek.visible=false;if(ARIZA&&ARIZA.r)ARIZA.r.s=Math.min(ARIZA.s0,ARIZA.s0*Math.max(0,(b-3)/4))}
 else if(t==='ambulans'&&G.ambA){/* sağlık ekibi yaralıya gider, sedyeyle getirir, ambulansa alır */const y=k.yarali.position,a=G.ambA;const q=Math.min(1,Math.max(0,(b-1.8)/3.2));
  /* Emre: "sedyeyle aracın içinden geçtiler": yol aracın arka köşesinden dolaşır (W: arka kapının biraz gerisi, yaralının tarafına açık) */
  if(!G.ambW){const c0=ileriNokta(0);let ox=a.x-c0.x,oz=a.z-c0.z;const ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;const px=-oz,pz=ox,yan=((y.x-a.x)*px+(y.z-a.z)*pz)>=0?1:-1;G.ambW={x:a.x+ox*1.6+px*yan*2.1,z:a.z+oz*1.6+pz*yan*2.1}}
  const W=G.ambW;
  if(b<1.8){const h=b<.9?W:y;k.saglik.forEach((s,n)=>{s.position.x=lerp(s.position.x,h.x+(n?1:-1)*.5,dt*3);s.position.z=lerp(s.position.z,h.z,dt*3);s.position.y=getH(s.position.x,s.position.z)})}
  else if(q<1){if(!G.ambY0)G.ambY0={x:y.x,z:y.z};const P0=q<.7?G.ambY0:W,P1=q<.7?W:a,qq=q<.7?q/.7:(q-.7)/.3;const x=lerp(P0.x,P1.x,qq),z=lerp(P0.z,P1.z,qq);y.x=x;y.z=z;y.y=getH(x,z)+.55;k.sedye.position.set(x,getH(x,z),z);k.sedye.rotation.y=Math.atan2(P1.x-P0.x,P1.z-P0.z);k.sedye.visible=true;k.saglik.forEach((s,n)=>{s.position.set(x+(n?1:-1)*.45,getH(x,z),z+(n?.9:-.9)*0)})}
  else if(b>5.4){k.yarali.visible=false;k.sedye.visible=false;k.saglik.forEach(s=>s.visible=false)}}
 else if(t==='itfaiye'&&Y){if(b<8){suSik(dt);Y.sondur=Math.min(1,b/7);Y.r=Math.max(.2,Y.r*(1-dt*.25))}else{Y.sondur=Math.min(2,Y.sondur+dt*.3);Y.on=false;const V=VEH();if(V&&V.top)V.top.rotation.y=lerp(V.top.rotation.y,0,dt*2)}
  if(ARIZA&&ARIZA.r&&b>9)ARIZA.r.s=Math.min(ARIZA.s0,ARIZA.s0*Math.max(0,(b-9)/4))}
 else if(t==='ekip'&&ARIZA&&ARIZA.t){const tb=ARIZA.t;k.ekip.forEach((p,n)=>{if(b<.4+n*.35)return;const dx=tb.x-p.position.x,dz=tb.z-p.position.z,d=Math.hypot(dx,dz);if(d>6){const s=Math.min(d,1.3*dt);p.position.x+=dx/d*s;p.position.z+=dz/d*s;p.position.y=getH(p.position.x,p.position.z);p.rotation.y=Math.atan2(dx,dz)}})}}
function rapor(){const t=tip(),f1=x=>x.toLocaleString(L==='tr'?'tr-TR':'en-US',{maximumFractionDigits:1,minimumFractionDigits:1}),R=S('r');
 const dk=s=>{const m=Math.max(1,Math.round(s/60));return m>=60?S('saat').replace('{h}',Math.floor(m/60)).replace('{m}',m%60):S('dk').replace('{m}',m)};
 showReport();let ek=[];
 if(t==='servis'){const w=Math.max(4,G.wind||8),p=guc(w);const saat=1.5+G.deliverT/3600+.75;const mwh=p*saat;const hh=Math.floor(saat),mm=Math.round((saat-hh)*60);
  ek=[[R.parca,G.acilP,''],[R.durus,S('saat').replace('{h}',hh).replace('{m}',mm),''],[R.kayip,f1(mwh)+' MWh',mwh>12?'neg':'']]}
 else if(t==='jandarma'){ek=[[R.varis,dk(G.acilSure),''],[R.kablo,(60+Math.round(hash2(G.job.parca||1,331)*12)*10)+' m',''],[R.supheli,G.yakala?R.yakalandi:R.kacti,G.yakala?'pos':'neg']]}
 else if(t==='ambulans'){const ok=G.acilSure<=1800;ek=[[R.varis,dk(G.acilSure),''],[R.hedef,ok?R.tuttu:R.tutmadi,ok?'pos':'neg']]}
 else if(t==='itfaiye'){const r=(Y&&Y.rMax)||3,m2=Math.PI*r*r;ek=[[R.varis,dk(G.acilSure),''],[R.alan,Math.round(m2).toLocaleString(L==='tr'?'tr-TR':'en-US')+' m² ('+f1(m2/1000)+(L==='tr'?' dönüm':' decares')+')',m2>500?'neg':''],[R.su,Math.round(Math.min(4000,600+m2*2.2)/50)*50+' L','']]}
 else if(t==='ekip'){const p=Math.max(0,Math.round(100-G.konf*6));ek=[[R.ekipR,R.kisi.replace('{n}',4),''],[R.konfor,'%'+p,p>=85?'pos':p<60?'neg':'']]}
 $('rRows').insertAdjacentHTML('afterbegin',ek.map(r=>`<div class="kv"><span>${r[0]}</span><b class="${r[2]}">${r[1]}</b></div>`).join(''));arizaBitir();sirenSes(false)}

/* hızlı başlatma (önizleme): ?acil ya da ?acil=jandarma|ambulans|itfaiye|ekip|servis */
ACIL.ilk=(t)=>{let n=8;while(n<6000){const j=sefer(n);if(j.type==='acil'&&(!t||j.acil===t))break;n++}return n};
const _q=location.search.match(/[?&]acil(?:=([a-z]+))?/);if(_q){let k=0;const tik=setInterval(()=>{if(++k>600){clearInterval(tik);return}if(typeof state!=='undefined'&&state==='menu'){clearInterval(tik);startGame('career',ACIL.ilk(_q[1]&&TIP[_q[1]]?_q[1]:null))}},500)}
})();
