/* Kervan Yolu · ACİL GÖREV (Emre, 1 Aralık 2026: "oyunu sadece tırla sınırlı bırakmayalım").
   İlk görev türü: yedek parça servis aracı. Sahada bir türbin arızayla durmuştur; parça depodan hafif ticari servis aracıyla
   (Doblo/Caddy sınıfı) zamana karşı sahaya yetiştirilir, teknisyene teslim edilir, türbin yeniden döner.
   Gerçekçilik: araç 3,5 ton altı (takograf yok, gümrük yok, depo kapısında durur); hız sınırı otomobil sınıfı; türbinin kayıp üretimi
   o anki rüzgârla güç eğrisinden hesaplanır (kesme 3 m/s, anma 12 m/s, 4,5 MW). Sıradaki acil görevler: jandarma, ambulans, itfaiye.
   Tek yer: bu dosya. Ana koddaki kancalar sarmalama ile (resetGame, placeVehicles, startDrone, camTarget, lPerKm, takoLogic, sefer, katiListe). */
(function(){
'use strict';
const VANP={acc:3.0,vmax:31,vrev:5,brake:9,steer:.62,steerFall:.045,slopeK:.75,roll:.35,wb:2.75};
const ANMA_MW=4.5,KES=3,ANMA_V=12;
JT.acil={acc:1,v:19,base:11500};TON.acil=.4;
Object.assign(STR.tr,{j_acil:'Acil servis: türbin durdu, parçayı servis aracıyla yetiştir',ac_parca:['Pitch akü modülü','Yaw fren balatası','Konvertör güç modülü','Pitch motoru enkoderi','Kızaklı bilezik fırçası'],
 ac_o_yol:'Arızalı türbine parçayı yetiştir: {p}',ac_o_dur:'Teknisyenin yanında dur',ac_teslim:'PARÇAYI VER',ac_t_basla:'Saha arandı: {t} numaralı türbin {p} arızasıyla durdu. Rüzgâr {w} m/s, her saat ≈{m} MWh kayıp.',
 ac_t_montaj:'Teknisyen parçayı aldı, kuleye çıkıyor…',ac_t_don:'Türbin yeniden döndü!',ac_r_durus:'Türbinin durduğu süre',ac_r_kayip:'Kayıp üretim',ac_r_parca:'Parça',
 ac_t_hiz:'Servis aracı: otomobil hız sınırları geçerli',ac_saat:'{h} sa {m} dk'});
Object.assign(STR.en,{j_acil:'Emergency service: a turbine is down, rush the part in the service van',ac_parca:['Pitch battery module','Yaw brake pad','Converter power module','Pitch motor encoder','Slip ring brush'],
 ac_o_yol:'Rush the part to the broken turbine: {p}',ac_o_dur:'Stop next to the technician',ac_teslim:'HAND OVER',ac_t_basla:'Call from the wind farm: turbine {t} is down with a {p} fault. Wind {w} m/s, ≈{m} MWh lost every hour.',
 ac_t_montaj:'The technician has the part and is climbing the tower…',ac_t_don:'The turbine is turning again!',ac_r_durus:'Turbine downtime',ac_r_kayip:'Lost generation',ac_r_parca:'Part',
 ac_t_hiz:'Service van: car speed limits apply',ac_saat:'{h} h {m} min'});

const _e=new THREE.Vector3();let VAN=null,GOVDE=null,TEK=null,ARIZA=null,SON=null;
const aktif=()=>!!(typeof G!=='undefined'&&G&&G.job&&G.job.type==='acil'&&mode==='career');
window.ACIL={aktif};
function guc(v){if(v<KES)return 0;if(v>=25)return 0;if(v>=ANMA_V)return ANMA_MW;return ANMA_MW*(v**3-KES**3)/(ANMA_V**3-KES**3)}
function kur(){if(VAN||typeof truck==='undefined'||!truck||!truck.g||typeof makeVeh!=='function')return;
 GOVDE=new THREE.Group();while(truck.g.children.length)GOVDE.add(truck.g.children[0]);truck.g.add(GOVDE);
 VAN=makeVeh('doblo');VAN.g.position.set(0,0,-1.375);VAN.g.visible=false;truck.g.add(VAN.g);
 TEK=teknisyen();TEK.visible=false;scene.add(TEK)}
function teknisyen(){const g=new THREE.Group();const yel=P('#ff7a12',{shininess:20}),is=P('#2b3a55',{shininess:10}),ten=P('#c99a74',{shininess:10});
 for(const x of[-.11,.11])addBox(.13,.86,.15,is,x,.45,0,g);rbox(.46,.64,.28,.08,yel,0,1.18,0,g);addBox(.47,.05,.29,P('#e6f0f0',{emissive:0x334444}),0,1.05,0,g);addBox(.47,.05,.29,P('#e6f0f0',{emissive:0x334444}),0,1.3,0,g);
 const bas=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),ten);bas.position.y=1.63;g.add(bas);const ks=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10,0,Math.PI*2,0,Math.PI*.5),P('#f4f4f0',{shininess:60}));ks.position.y=1.68;g.add(ks);
 for(const s of[-1,1]){const k=addBox(.1,.58,.12,yel,s*.29,1.17,0,g);k.rotation.z=s*.12}
 const ct=rbox(.42,.26,.2,.03,P('#c8202a',{shininess:50}),.42,.5,0,g);g.userData.canta=ct;return g}
/* arızalı türbin: yol kenarında, rotası üstünde, rotanın son yarısında çalışan bir türbin (inşaat sahasındaki kuleler değil); servis aracı yol kenarına,
   teknisyen türbin tarafındaki banketin dışına. Bulunamazsa saha girişi ve ona en yakın türbin. */
function ariza(){const R=world.rotors||[],P2=world.turbines||[];if(!R.length)return null;let en=null;
 for(let k=0;k<P2.length&&k<R.length;k++){const t=P2[k];const i=roadIdx({x:t.x,z:t.z});if(i<NS*.5||i>NS-25)continue;const d=Math.hypot(RS[i].x-t.x,RS[i].z-t.z);if(d<25||d>160)continue;
  const puan=i/NS-d/400;if(!en||puan>en.puan)en={k,i,d,puan}}
 if(en){const i=en.i,t=P2[en.k],a=sideAt(i,1);const sg=((t.x-RS[i].x)*(a.x-RS[i].x)+(t.z-RS[i].z)*(a.z-RS[i].z))>0?1:-1;
  return{r:R[en.k],s0:R[en.k].s,no:'T'+String(en.k+1).padStart(2,'0'),hedef:sideAt(i,sg*(LANE+2.4)),tek:sideAt(i,sg*(LANE+6.5)),i}}
 let bi=0,bd=1e18;for(let i=0;i<P2.length;i++){const d=Math.hypot(P2[i].x-SITE.x,P2[i].z-SITE.z);if(d<bd){bd=d;bi=i}}return{r:R[bi],s0:R[bi].s,no:'T'+String(bi+1).padStart(2,'0')}}
function arizaBitir(){if(ARIZA&&ARIZA.r){ARIZA.r.s=ARIZA.s0}ARIZA=null}
function gorunum(){kur();if(!VAN)return;const a=aktif();if(a===SON)return;SON=a;GOVDE.visible=!a;VAN.g.visible=a;trailer.g.visible=!a;if(typeof katiSifirla2==='function')katiSifirla2()}

/* sefer: 8. seferden sonra seferlerin yaklaşık yedide biri acil servis görevi */
const _sefer=sefer;sefer=function(n){const j=_sefer(n);if(n>=8&&hash2(n,313)<.15){j.type='acil';j.refakat=null;j.night=false;j.windHold=0;j.fee=Math.round(JT.acil.base*(1+Math.min(n,600)*.004)*(j.tod==='gece'?1.15:1)*REGIONS[j.reg].fee/50)*50;j.parca=Math.floor(hash2(n,317)*5)}return j};

const _rg=resetGame;resetGame=function(m,n){arizaBitir();if(TEK)TEK.visible=false;_rg(m,n);SON=null;gorunum();if(!aktif())return;
 truck.v.p=VANP;G.strapped=true;G.t0=G.t;G.gumruk=true;G.docs=true;if(G.costs)G.costs=G.costs.filter(c=>!['k_ordino','k_izin','k_kgm','k_prot','k_antrepo'].includes(c[0]));G.nbad=0;G.acilB=0;
 const pi=G.job.parca||0,pn=T('ac_parca')[pi];G.acilP=pn;ARIZA=ariza();if(ARIZA)ARIZA.r.s=0;
 const w=Math.max(4,Math.round(G.wind||RG().windMean||8));const mwh=guc(w).toFixed(1).replace('.',L==='tr'?',':'.');
 if(ARIZA&&ARIZA.hedef){const h=ARIZA.hedef;G.target={x:h.x,z:h.z};const ty=getH(h.x,h.z);ring.position.set(h.x,ty+.35,h.z);ringBeam.position.set(h.x,ty+13,h.z)}
 if(TEK&&G.target){const t=ARIZA&&ARIZA.tek?ARIZA.tek:{x:G.target.x+4,z:G.target.z};TEK.position.set(t.x,getH(t.x,t.z),t.z);TEK.rotation.y=Math.atan2(G.target.x-t.x,G.target.z-t.z);TEK.visible=true;TEK.userData.canta.visible=false}
 if(typeof fuelInit==='function'){fuelInit();G.fuel=42}
 setObj(T('ac_o_yol').replace('{p}',pn));setTimeout(()=>{if(aktif())toast(T('ac_t_basla').replace('{t}',ARIZA?ARIZA.no:'T01').replace('{p}',pn.toLocaleLowerCase(L)).replace('{w}',w).replace('{m}',mwh),'#ffcf6b',6)},900)};

const _pv=placeVehicles;placeVehicles=function(dt){gorunum();if(truck&&truck.v){const a=aktif();if(a&&truck.v.p!==VANP)truck.v.p=VANP;else if(!a&&truck.v.p===VANP)truck.v.p=TRUCKP}_pv(dt);if(!aktif()||!VAN)return;const v=truck.v;orient(truck.g,v,-2.75,0,.8);
 for(const w of VAN.W)w.g.rotation.x-=v.speed/(w.r||.31)*dt;for(const w of VAN.FW)w.g.rotation.y=v.steer;
 VAN.cur=v.speed;VAN.brake=input.brake&&v.speed>.3;if(window.vehAnim)vehAnim(VAN,Math.max(dt,1e-3),v.h);
 if(VAN.beac){const on=Math.floor(((G&&G.t)||0)*3)%2===0;VAN.beac.forEach((b,i)=>b.visible=(i%2===0)===on)}
 /* servis aracının egzozu: arkada, tampon altında, ince ve kısa ömürlü (tırın kabin arkası bacası yok) */if(phase==='drive'&&input.gas&&Math.random()<.3){truck.g.updateMatrixWorld();_e.set(-.55,.32,1.0).applyMatrix4(truck.g.matrixWorld);emit(_e.x,_e.y,_e.z,(Math.random()-.5)*.3,.35,(Math.random()-.5)*.3,.22,.7,CUR_TOD==='gece'?'#3a3c40':'#9a9894',.16)}
 if(G.acilB>0){G.acilB+=dt;if(ARIZA&&ARIZA.r)ARIZA.r.s=Math.min(ARIZA.s0,ARIZA.s0*Math.max(0,(G.acilB-3)/4))}};

const _ct=camTarget;camTarget=function(){const c=_ct();if(!aktif()||phase==='fork')return c;const v=truck.v,por=innerWidth<innerHeight,dist=por?13:10,hgt=por?5.2:4;
 const h=v.h+camYaw;const p=new THREE.Vector3(v.x+Math.sin(h)*dist,0,v.z+Math.cos(h)*dist);p.y=Math.max(getH(p.x,p.z)+2,truck.g.position.y+hgt);
 for(let k=1;k<=6;k++){const q=k/6;p.y=Math.max(p.y,getH(lerp(v.x,p.x,q),lerp(v.z,p.z,q))+2+q*1.2)}
 const l=new THREE.Vector3(v.x-Math.sin(v.h)*4,truck.g.position.y+1.4,v.z-Math.cos(v.h)*4);return{p,l}};

const _so=setObj;setObj=function(t){if(aktif()){if(t===T('o_drive'))t=T('ac_o_yol').replace('{p}',G.acilP||'');else if(t===T('o_park'))t=T('ac_o_dur')}_so(t)};
const _lpk=lPerKm;lPerKm=function(){return aktif()?.075:_lpk()};
const _tako=takoLogic;takoLogic=function(dt){return aktif()?false:_tako(dt)};
const _ha=hareketliAraclar;hareketliAraclar=function(){const L2=_ha();return trailer&&trailer.g&&!trailer.g.visible?L2.filter(o=>o!==trailer.g):L2};
const _kl=katiListe;katiListe=function(){const L2=_kl();return trailer&&trailer.g&&!trailer.g.visible?L2.filter(o=>o!==trailer.g):L2};

/* teslim: teknisyenin yanında dur, parçayı ver; teknisyen kuleye çıkar, rotor yavaşça döner, rapor */
const _sd=startDrone;startDrone=function(){if(!aktif())return _sd();if(G.acilB>0)return;teslim()};
function teslim(){setAct(null);G.deliverT=G.t-G.t0;truck.v.speed=0;G.acilB=.001;phase='acilT';if(TEK){TEK.userData.canta.visible=true}
 toast(T('ac_t_montaj'),'#bfe4ff',3.2);blip(400,700,.25);setObj(T('ac_t_montaj'));
 setTimeout(()=>{if(!aktif())return;if(TEK)TEK.visible=false;toast(T('ac_t_don'),'#8ff0a4',2.6);blip(523,784,.3)},3200);
 setTimeout(()=>{if(!aktif())return;rapor()},7400)}
function rapor(){const w=Math.max(4,G.wind||8),p=guc(w);const saat=1.5+G.deliverT/3600+.75;const mwh=p*saat;showReport();
 const hh=Math.floor(saat),mm=Math.round((saat-hh)*60);const f=x=>x.toLocaleString(L==='tr'?'tr-TR':'en-US',{maximumFractionDigits:1,minimumFractionDigits:1});
 const ek=[[T('ac_r_parca'),G.acilP,''],[T('ac_r_durus'),T('ac_saat').replace('{h}',hh).replace('{m}',mm),''],[T('ac_r_kayip'),f(mwh)+' MWh',mwh>12?'neg':'']];
 $('rRows').insertAdjacentHTML('afterbegin',ek.map(r=>`<div class="kv"><span>${r[0]}</span><b class="${r[2]}">${r[1]}</b></div>`).join(''));arizaBitir()}

/* hızlı başlatma (önizleme): ?acil */
ACIL.ilk=()=>{let n=8;while(n<4000&&sefer(n).type!=='acil')n++;return n};
if(/[?&]acil\b/.test(location.search)){let k=0;const tik=setInterval(()=>{if(++k>600){clearInterval(tik);return}if(typeof state!=='undefined'&&state==='menu'){clearInterval(tik);startGame('career',ACIL.ilk())}},500)}
})();
