/* Kervan Yolu · OTOMOBİL (Emre, 8 Aralık 2026: "kervan yoluna ekleyelim ya ne gerek var ayrı oyuna").
   Serbest Sürüş'te araç seçimi: Tır ya da Otomobil. Otomobil, 90'ların yerli üç kutulu sedanlarını andıran, markasız kendi tasarımımız
   (amblem yok, gerçek model adı yok; plaka 34 KY 1923). Aynı gerçek yollar, aynı trafik ve kurallar; tır yerine hafif ve çevik bir araç:
   · fizik: 0-100 ≈ 11 sn, en çok ≈165 km/sa; virajda tutunma sınırı ≈0,85 g, sınırda araç savrulur ve lastik dumanı çıkar.
   · hız sınırı: otomobil için gerçek Türkiye sınırları (KTK 52): şehirlerarası iki yönlü yolda 90, bölünmüş yolda 110, yerleşimde 50.
   · kamera: arkadan takip ya da içeriden (gösterge paneli, direksiyon, dikiz aynası, A sütunları).
   · amaç: limandan sahaya, sahadan limana sür (her varış +100); yavaş aracı güvenle sollamak +15; EDS'de ceza yok, Serbest Sürüş.
   Tek yer: bu dosya. Ana koddaki kancalar sarmalama ile (renderMenu, resetGame, freeJob, freeLogic, driveLogic, placeVehicles, camTarget,
   updCamera, curLimit, yakitLogic, trafficStep, updAudio, hudLabels). Tırın gövdesi acil.js'teki GOVDE kabının içinde gizlenir. */
(function(){
'use strict';
const WB=2.55,GEN=1.7,TEKER=.29,ZEMIN=0;/* tırın kökü gibi yol yüzeyinde (getH+0,2); eskiden -0,2'ydi, araba yola gömülüyordu (Emre, 1.3.5) */
const CARP={acc:3.4,vmax:46,vrev:6,brake:10.5,steer:.6,steerFall:.12,slopeK:.8,roll:.35,wb:WB};
const TUTUNMA=8.4;/* m/s² ≈ 0,85 g: kuru asfaltta sıradan bir binek araç */
const RENK={kirmizi:'#a3141c',beyaz:'#eef0ec',lacivert:'#1d2f57',yesil:'#2f5a3a'};
Object.assign(STR.tr,{ot_arac:'Araç',ot_tir:'Tır',ot_oto:'Otomobil',ot_renk:'Renk',ot_kirmizi:'Kiraz',ot_beyaz:'Beyaz',ot_lacivert:'Lacivert',ot_yesil:'Nefti',
 ot_desc:'Aynı gerçek yollarda hafif bir otomobil: sahaya kadar sür, yavaş araçları güvenle solla, puan topla.',
 ot_objS:'Rüzgâr sahasına sür',ot_objL:'Limana dön',ot_varS:'Sahaya vardın! +100 puan. Şimdi limana dön',ot_varL:'Limana döndün! +100 puan. Yeniden sahaya',
 ot_sollama:'Sollama +15',ot_viraj:'Keskin viraj! {v} km/sa altına yavaşla',ot_etap:'Etap {n}: kapıdan geç',ot_etapOk:'Etap kapısı +25',ot_etapH:'Etap kapısı +25, hızlı geçiş +15',ot_kaza:'Kaza! −30 puan',ot_savrul:'Lastikler bağırıyor, yavaşla!',c_otoT:'Otomobil',
 c_oto:'Otomobil tırdan hafif ve çeviktir: açık yolda sınır 90, bölünmüş yolda 110 km/sa. Yavaş aracı ancak karşı şerit boşken solla; virajda fazla hız lastikleri kaydırır.',
 ot_yardimT:'Otomobil',ot_yardim:'Serbest Sürüş'+"'"+'te ARAÇ satırından Otomobil'+"'"+'i seç. Aynı gerçek yollarda trafiğe karış: liman ile rüzgâr sahası arasında git gel (her varış +100 puan), yavaş traktör, tır ve otobüsü güvenle solla (+15). Sınırlar otomobil için: açık yolda 90, bölünmüş yolda 110, yerleşimde 50 km/sa. Kamera düğmesi içeriden görünüme geçer: gösterge paneli, direksiyon ve dikiz aynası.'});
Object.assign(STR.en,{ot_arac:'Vehicle',ot_tir:'Truck',ot_oto:'Car',ot_renk:'Colour',ot_kirmizi:'Cherry',ot_beyaz:'White',ot_lacivert:'Navy',ot_yesil:'Forest',
 ot_desc:'A light car on the same real roads: drive to the wind farm, overtake slow traffic safely, collect points.',
 ot_objS:'Drive to the wind farm',ot_objL:'Head back to the port',ot_varS:'You reached the wind farm! +100 points. Now back to the port',ot_varL:'Back at the port! +100 points. Off to the wind farm again',
 ot_sollama:'Overtake +15',ot_viraj:'Sharp bend! Slow below {v} km/h',ot_etap:'Stage {n}: drive through the gate',ot_etapOk:'Stage gate +25',ot_etapH:'Stage gate +25, quick run +15',ot_kaza:'Crash! −30 points',ot_savrul:'The tyres are screaming, slow down!',c_otoT:'Car',
 c_oto:'The car is lighter and nimbler than the truck: 90 km/h on open roads, 110 on dual carriageways. Overtake only when the oncoming lane is clear; too much speed in a bend makes the tyres slide.',
 ot_yardimT:'Car',ot_yardim:'In Free Drive pick Car on the VEHICLE row. Join the traffic on the same real roads: shuttle between the port and the wind farm (+100 points per arrival) and overtake slow tractors, trucks and buses safely (+15). Car limits: 90 on open roads, 110 on dual carriageways, 50 km/h in villages. The camera button switches to the in-car view: dashboard, steering wheel and rear-view mirror.'});
if(typeof COACH!=='undefined')COACH.oto=['c_otoT','c_oto'];
/* Yardım satırı (ot_yardim) mağazaya çıkınca eklenecek; denemedeyken yardım ekranında yok */

/* mağaza sürümünde gizli (Emre, 8 Aralık 2026: "mağaza sürümünden çıkarıp TestFlight'ta olgunlaştıralım"): ana menüdeki 1923 armasına
   7 kez dokununca "deneme" açılır/kapanır, cihazda saklanır. Kapalıyken araç satırı görünmez ve oyun her zaman tırla açılır. */
const deneme=()=>!!SAVE.otoDeneme;
const aktif=()=>!!(typeof G!=='undefined'&&G&&mode==='free'&&SAVE.arac==='oto'&&deneme());
{let n=0,t0=0;window.addEventListener('pointerup',e=>{if(!e.target||!e.target.closest||!e.target.closest('#menu .crest'))return;const t=Date.now();n=t-t0<1500?n+1:1;t0=t;if(n>=7){n=0;SAVE.otoDeneme=!SAVE.otoDeneme;save();toast(SAVE.otoDeneme?'Deneme: otomobil açık':'Deneme: otomobil kapalı','#bfe4ff',2);try{renderMenu()}catch(e){}}},true)}
window.OTO={aktif};

/* ---------- gövde ---------- */
function prof(pts,w,mat,par,bev){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(-p[0],p[1]):s.moveTo(-p[0],p[1]));const b=bev==null?.05:bev;
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,w-b*2),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.rotateY(Math.PI/2);g.translate(-(w-b*2)/2,0,0);
 const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;par.add(m);return m}
function camP(g,a,b,w,mat){const dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,L),mat);const nz=-dy/L,ny=dz/L;m.position.set(0,(a[1]+b[1])/2+ny*.06,(a[0]+b[0])/2+nz*.06);m.lookAt(m.position.x,m.position.y+ny,m.position.z+nz);m.material.side=THREE.DoubleSide;g.add(m);return m}
function plaka(){return ctex(256,56,(q,w,h)=>{q.fillStyle='#fbfbf7';q.fillRect(0,0,w,h);q.fillStyle='#1d4fa3';q.fillRect(0,0,30,h);q.fillStyle='#fff';q.font='700 18px sans-serif';q.textAlign='center';q.fillText('TR',15,38);q.strokeStyle='#111';q.lineWidth=3;q.strokeRect(1.5,1.5,w-3,h-3);q.fillStyle='#111';q.font='700 36px "DIN Alternate","Barlow Condensed",sans-serif';q.fillText('34 KY 1923',143,41)})}
let ARABA=null;
function yap(){if(ARABA)return ARABA;const root=new THREE.Group();root.position.y=ZEMIN;const W=[],FW=[];
 const pm=P(RENK[SAVE.otoRenk]||RENK.kirmizi,{shininess:105,specular:0x8a8a8a});const glass=new THREE.MeshStandardMaterial({color:0x1a242c,roughness:.08,metalness:.4,envMapIntensity:.6});
 const siyah=MAT.dark2,mat=P('#141516',{shininess:20});const DIS=new THREE.Group(),IC=new THREE.Group(),KAB=new THREE.Group();root.add(DIS,IC,KAB);const GL=[];
 /* yan profil: arka tampon → bagaj → C sütunu → tavan → ön cam → kaput → burun (z ileri negatif, arka dingil z=0, ön dingil z=−2,55) */
 const govde=prof([[.96,.3],[.98,.56],[.95,.86],[.42,.9],[.2,.93],[-.3,1.37],[-1.42,1.39],[-2.02,.97],[-2.14,.95],[-3.26,.84],[-3.42,.79],[-3.45,.6],[-3.44,.33],[-3.3,.28],[.84,.28]],GEN,pm,DIS);govde.userData.boya=1;
 GL.push(prof([[.16,.96],[-.29,1.33],[-1.4,1.35],[-1.96,.99]],GEN+.02,glass,DIS,.015));GL.push(camP(DIS,[-2.02,.97],[-1.42,1.39],GEN*.9,glass));GL.push(camP(DIS,[-.3,1.37],[.2,.93],GEN*.88,glass));
 for(const s of[1,-1]){const x=s*(GEN/2+.012);
  addBox(.04,.4,.07,mat,x,1.16,-.8,DIS);/* B sütunu */addBox(.02,.6,.012,mat,x,.66,-.79,DIS);addBox(.02,.6,.012,mat,x,.66,-1.98,DIS);addBox(.02,.62,.012,mat,x,.64,.16,DIS);/* kapı aralıkları */
  addBox(.03,.07,3.9,siyah,x,.56,-1.25,DIS);/* yan sürtünme bandı */for(const z of[-1.62,-.52]){const k=addBox(.03,.035,.16,MAT.chrome,x+s*.01,.86,z,DIS)}/* kapı kolları */
  for(const z of[0,-WB]){const a=new THREE.Mesh(new THREE.CircleGeometry(TEKER*1.24,18,0,Math.PI),MAT.dark);a.position.set(x+s*.003,TEKER,z);a.rotation.y=s*Math.PI/2;a.material.side=THREE.DoubleSide;DIS.add(a)}
  addBox(.06,.12,.2,mat,s*(GEN/2+.06),1.0,-1.95,DIS);const ay=addBox(.07,.13,.18,pm,s*(GEN/2+.13),1.02,-1.93,DIS);/* aynalar */
  addBox(.04,.22,.02,mat,s*.62,.24,.36,DIS)}/* çamurluk lastiği */
 addBox(GEN+.05,.2,.12,siyah,0,.42,-3.49,DIS);addBox(GEN+.05,.2,.12,siyah,0,.42,1.0,DIS);/* tamponlar */
 addBox(.66,.15,.04,mat,0,.66,-3.5,DIS);for(let k=0;k<4;k++)addBox(.64,.014,.02,MAT.chrome,0,.6+k*.035,-3.525,DIS);/* ızgara */
 const H=[],T=[],I=[];for(const s of[1,-1]){const h=addBox(.34,.16,.05,new THREE.MeshStandardMaterial({color:0xf2f4ef,emissive:0,roughness:.15,metalness:.3}),s*.56,.66,-3.5,DIS);H.push(h);
  const i1=addBox(.1,.16,.05,new THREE.MeshBasicMaterial({color:0x5a3a08}),s*.78,.66,-3.49,DIS);I.push([s,i1]);
  const t=addBox(.44,.17,.04,new THREE.MeshStandardMaterial({color:0x8a1111,emissive:0x220000,roughness:.35}),s*.5,.72,1.035,DIS);T.push(t);
  const i2=addBox(.13,.17,.04,new THREE.MeshBasicMaterial({color:0x5a3a08}),s*.77,.72,1.03,DIS);I.push([s,i2]);addBox(.08,.17,.04,P('#e9e9e4',{shininess:90}),s*.24,.72,1.036,DIS)}
 const pt=plaka(),PL=new THREE.Group();root.add(PL);for(const[z,y,ry]of[[-3.574,.42,Math.PI],[1.02,.66,0]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.5,.11),new THREE.MeshBasicMaterial({map:pt}));p.position.set(0,y,z);p.rotation.y=ry;PL.add(p)}
 const an=new THREE.Mesh(new THREE.CylinderGeometry(.005,.008,.62,4),mat);an.position.set(.62,1.22,.58);DIS.add(an);
 const egz=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.22,8),MAT.chrome);egz.rotation.x=Math.PI/2;egz.position.set(-.5,.25,.98);DIS.add(egz);
 for(const z of[0,-WB])for(const x of[-.765,.765]){wheel(TEKER,.19,x,TEKER,z,DIS,W);if(z<0)FW.push(W[W.length-1])}
 /* iç: koltuklar, torpido, direksiyon (dışarıdan camdan da görünür) */
 const kum=P('#3a3530',{shininess:8}),tav=P('#cfc6b4',{shininess:6});
 for(const x of[-.36,.36]){addBox(.5,.14,.5,kum,x,.5,-.72,IC);const sb=addBox(.5,.62,.12,kum,x,.86,-.4,IC);sb.rotation.x=-.18;addBox(.28,.16,.1,kum,x,1.24,-.32,IC)}
 addBox(1.36,.16,.5,kum,0,.5,.25,IC);const ak=addBox(1.36,.5,.12,kum,0,.78,.5,IC);ak.rotation.x=-.2;
 const tor=addBox(1.58,.2,.46,P('#2a2723',{shininess:14}),0,.84,-1.86,IC);addBox(1.58,.02,.46,P('#1a1917',{shininess:6}),0,.95,-1.86,IC);addBox(.5,.025,.14,P('#1b1a18',{shininess:10}),-.36,1.075,-1.72,IC);addBox(.5,.12,.03,P('#1b1a18',{shininess:10}),-.36,1.01,-1.79,IC);/* gösterge siperi */
 const gc=document.createElement('canvas');gc.width=512;gc.height=170;const gt=new THREE.CanvasTexture(gc);const gp=new THREE.Mesh(new THREE.PlaneGeometry(.44,.146),new THREE.MeshBasicMaterial({map:gt}));gp.position.set(-.36,1.0,-1.67);gp.rotation.x=-.3;IC.add(gp);
 const dir=new THREE.Group();dir.position.set(-.36,.76,-1.42);dir.rotation.x=-.42;IC.add(dir);const spin=new THREE.Group();dir.add(spin);
 spin.add(new THREE.Mesh(new THREE.TorusGeometry(.19,.022,8,28),P('#191919',{shininess:30})));for(const a of[Math.PI/2,Math.PI*7/6,-Math.PI/6]){const k=addBox(.17,.03,.016,P('#202020',{shininess:20}),Math.cos(a)*.09,Math.sin(a)*.09,0,spin);k.rotation.z=a}
 const gb=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,.05,16),P('#1d1d1d',{shininess:25}));gb.rotation.x=Math.PI/2;spin.add(gb);
 addBox(.1,.06,.3,P('#1d1d1d'),-.36,.76,-1.58,IC);/* direksiyon mili */addBox(.06,.2,.26,P('#24221f'),0,.66,-1.2,IC);/* vites konsolu */const vk=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),P('#111'));vk.position.set(0,.82,-1.16);IC.add(vk);
 /* yalnız içeriden: A sütunları, tavan döşemesi, kapı üstleri, dikiz aynası */
 for(const s of[1,-1]){const L=Math.hypot(.6,.42);const a=addBox(.07,L,.08,mat,s*.8,1.18,-1.72,KAB);a.rotation.x=Math.atan2(.6,.42);
  addBox(.06,.08,1.9,P('#2b2925',{shininess:8}),s*.82,.96,-1.05,KAB);addBox(.04,.42,1.9,P('#33302b',{shininess:8}),s*.84,.74,-1.05,KAB)}
 addBox(1.62,.03,1.2,tav,0,1.37,-.82,KAB);addBox(1.62,.07,.08,tav,0,1.35,-1.42,KAB);
 const dk=addBox(.22,.06,.02,P('#111'),0,1.31,-1.5,KAB);const dkc=new THREE.Mesh(new THREE.PlaneGeometry(.2,.05),new THREE.MeshBasicMaterial({color:0x9fb3c4}));dkc.position.set(0,1.31,-1.488);dkc.rotation.y=Math.PI;KAB.add(dkc);
 KAB.visible=false;
 /* far ışıkları */const glows=[];for(const s of[1,-1]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xfff0c8,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.1,1.1,1);sp.position.set(s*.56,.66,-3.58);DIS.add(sp);sp.visible=false;glows.push(sp)}
 root.traverse(o=>{if(o.isMesh&&!GL.includes(o))o.castShadow=true});root.userData.dinamik=1;root.visible=false;
 ARABA={g:root,W,FW,H,T,I,DIS,IC,KAB,GL,pm,glows,gc,gt,spin,len:4.45,wid:GEN,cur:0,brake:false,pitch:0,gT:0};modelYukle(ARABA);return ARABA}
/* Blender modeli (araclar/otomobil/otomobil.py → www/model/otomobil.glb): yüklenirse kutu gövdenin yerine geçer; yüklenemezse (file://) kutu gövde kalır */
function modelYukle(A){if(!THREE.GLTFLoader)return;new THREE.GLTFLoader().load('model/otomobil.glb?v=2',gl=>{try{const m=gl.scene;const W=[],FW=[],H=[],Tl=[],I=[],GL=[];let boya=null;
  m.traverse(o=>{if(/^teker/.test(o.name)){W.push({g:o,r:TEKER});if(/_on_/.test(o.name))FW.push({g:o,r:TEKER});o.rotation.order='YXZ'}
   if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material,ad=mt&&mt.name;if(mt)mt.side=THREE.FrontSide;/* içeriden gövde görünmesin */
   if(ad==='boya'){boya=mt;mt.color.set(RENK[SAVE.otoRenk]||RENK.kirmizi);mt.envMapIntensity=1.1}
   else if(ad==='far'){o.material=mt.clone();H.push(o)}else if(ad==='stop'){o.material=mt.clone();Tl.push(o)}
   else if(ad==='sinyal'){o.material=mt.clone();o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);I.push([(b.min.x+b.max.x)>0?1:-1,o])}
   else if(ad==='cam'){mt.transparent=true;mt.opacity=.62;mt.depthWrite=false;o.castShadow=false;GL.push(o)}});
  A.DIS.visible=false;A.g.add(m);A.MODEL=m;A.W=W;A.FW=FW;A.H=H;A.T=Tl;A.I=I;A.GL=GL;A.boya=boya;if(typeof katiSifirla2==='function')katiSifirla2()}catch(e){console.warn('otomobil.js',e)}},undefined,()=>{})}
function boya(){if(!ARABA)return;const c=RENK[SAVE.otoRenk]||RENK.kirmizi;ARABA.pm.color.set(c);if(ARABA.boya)ARABA.boya.color.set(c)}
/* gösterge paneli: hız (0-200), ortada su sıcaklığı ve yakıt, sağda devir (×1000) */
const VIT=[0,7.5,13.5,20,27.5,35.5,47];
function vites(s){for(let k=1;k<VIT.length;k++)if(s<VIT[k])return k;return VIT.length-1}
function devir(s){const k=vites(s),a=VIT[k-1],b=VIT[k];return 900+clamp((s-a)/(b-a),0,1)*(k===1?5200:3300)+(k>1?1900:0)}
function gosterge(A,v){const c=A.gc,x=c.getContext('2d'),W=c.width,H=c.height;x.fillStyle='#0b0c0d';x.fillRect(0,0,W,H);
 const kadran=(cx,r,deg,max,adim,etiket,kirmizi)=>{x.save();x.translate(cx,H*.56);x.strokeStyle='#e8e8e2';x.fillStyle='#e8e8e2';x.lineWidth=2;const a0=Math.PI*.8,a1=Math.PI*2.2;
  for(let k=0;k<=max;k+=adim){const t=a0+(a1-a0)*k/max;x.beginPath();x.moveTo(Math.cos(t)*r,Math.sin(t)*r);x.lineTo(Math.cos(t)*(r-10),Math.sin(t)*(r-10));x.stroke();x.font='600 13px sans-serif';x.textAlign='center';x.fillText(String(k/(etiket||1)),Math.cos(t)*(r-22),Math.sin(t)*(r-22)+4)}
  if(kirmizi){x.strokeStyle='#d33';x.lineWidth=5;x.beginPath();x.arc(0,0,r-3,a0+(a1-a0)*kirmizi,a1);x.stroke()}
  const t=a0+(a1-a0)*clamp(deg/max,0,1);x.strokeStyle='#ff5a2a';x.lineWidth=4;x.beginPath();x.moveTo(-Math.cos(t)*10,-Math.sin(t)*10);x.lineTo(Math.cos(t)*(r-8),Math.sin(t)*(r-8));x.stroke();x.fillStyle='#222';x.beginPath();x.arc(0,0,7,0,7);x.fill();x.restore()};
 const s=Math.abs(v.speed);kadran(95,72,s*3.6,200,20,1);kadran(W-95,72,devir(s)/1000,7,1,1,6/7);
 x.fillStyle='#e8e8e2';x.font='700 15px sans-serif';x.textAlign='center';x.fillText('km/h',95,H-12);x.fillText('×1000',W-95,H-12);
 const yak=.62,sic=clamp(.35+s/120,.35,.52);x.strokeStyle='#444';x.lineWidth=8;for(const[y,f,c]of[[58,sic,'#7fd3ff'],[112,yak,'#ffd25a']]){x.strokeStyle='#333';x.beginPath();x.moveTo(206,y);x.lineTo(306,y);x.stroke();x.strokeStyle=c;x.beginPath();x.moveTo(206,y);x.lineTo(206+100*f,y);x.stroke()}
 x.font='600 12px sans-serif';x.fillStyle='#bbb';x.fillText('°C',256,44);x.fillText(L==='tr'?'YAKIT':'FUEL',256,98);
 x.font='800 22px "Barlow Condensed",sans-serif';x.fillStyle='#9ff59a';x.fillText(v.speed<-.2?'R':String(vites(s)),256,152);A.gt.needsUpdate=true}

/* ---------- tırın gövdesini gizle / araba ---------- */
let GOV=null,SON=null;
function govde(){if(GOV)return GOV;if(window.ACIL&&ACIL.govde)GOV=ACIL.govde();if(!GOV){GOV=new THREE.Group();while(truck.g.children.length)GOV.add(truck.g.children[0]);truck.g.add(GOV)}return GOV}
function gorunum(){const a=aktif();if(a===SON||!truck)return;const onceki=SON;SON=a;const gv=govde(),A=yap();if(A.g.parent!==truck.g)truck.g.add(A.g);
 if(a){gv.visible=false;A.g.visible=true;trailer.g.visible=false;truck.v.p=CARP;if(truck.spot){truck.g.add(truck.spot);truck.g.add(truck.spot.target);truck.spot.position.set(0,.75,-3.4);truck.spot.target.position.set(0,-.6,-30)}}
 else{A.g.visible=false;if(onceki!==true){document.body.classList.remove('otoMod');return}gv.visible=true;trailer.g.visible=true;if(truck.v&&truck.v.p===CARP)truck.v.p=TRUCKP;if(truck.spot&&truck.spot.parent===truck.g){truck.spot.position.set(0,1.6,-5.4);truck.spot.target.position.set(0,-1,-32)}}
 document.body.classList.toggle('otoMod',a);if(typeof katiSifirla2==='function')katiSifirla2()}
{const st=document.createElement('style');st.textContent='body.otoMod #rTk,body.otoMod #rFu{display:none!important}';document.head.appendChild(st)}

/* ---------- menü: araç ve renk seçimi ---------- */
const _rm=renderMenu;renderMenu=function(){_rm.apply(this,arguments);try{if(SAVE.tab!=='free'||!deneme())return;const b=$('mBody');if(!b||b.querySelector('[data-arac]'))return;const d=b.querySelector('.desc');
 const bas=t=>`<div style="margin-top:12px;font-family:'Barlow Condensed';letter-spacing:.1em;color:var(--mut);font-size:13px">${t.toUpperCase()}</div>`;const o=SAVE.arac==='oto';
 let h=bas(T('ot_arac'))+`<div class="chips">${['tir','oto'].map(k=>`<div class="chip ${(SAVE.arac||'tir')===k?'on':''}" data-arac="${k}">${T('ot_'+k)}</div>`).join('')}</div>`;
 if(o)h+=`<div class="small" style="text-align:left;margin-top:6px">${T('ot_desc')}</div>`+bas(T('ot_renk'))+`<div class="chips">${Object.keys(RENK).map(k=>`<div class="chip ${(SAVE.otoRenk||'kirmizi')===k?'on':''}" data-renk="${k}"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px;background:${RENK[k]};border:1px solid rgba(255,255,255,.5)"></span>${T('ot_'+k)}</div>`).join('')}</div>`;
 const w=document.createElement('div');w.innerHTML=h;if(d)d.after(w);else b.prepend(w);
 w.querySelectorAll('[data-arac]').forEach(c=>c.onclick=()=>{SAVE.arac=c.dataset.arac;save();const y=b.scrollTop;renderMenu();$('mBody').scrollTop=y});
 w.querySelectorAll('[data-renk]').forEach(c=>c.onclick=()=>{SAVE.otoRenk=c.dataset.renk;save();boya();const y=b.scrollTop;renderMenu();$('mBody').scrollTop=y})}catch(e){}};

/* ---------- oyun başı: araba yolda, limanın çıkışında ---------- */
/* etaplar (Emre, 1.3.5: "yol bitmek bilmedi"): yol ≈2 km'lik etaplara bölünür; her etap kapısı +25, hedef süreden hızlıysa +15 daha. Yolun ucu (saha ya da liman) +100 ve yön döner */
const ETAP_M=2000;function ucI(){return G.otoH==='liman'?Math.min(NS-60,(PORTOPS.gi||40)+6):NS-16}
function hedefKur(){const ileri=G.otoH!=='liman',ti=roadIdx(truck.v),ds=ROADLEN/(NS-1),adim=Math.round(ETAP_M/ds),uc=ucI();let i=ileri?Math.min(uc,ti+adim):Math.max(uc,ti-adim);if(Math.abs(uc-i)<adim*.4)i=uc;
 G.otoEI=i;G.otoUc=i===uc;const p=sideAt(i,ileri?LANE:-LANE);G.target={x:p.x,z:p.z};G.otoT0=G.t;G.otoPar=Math.abs(i-ti)*ds/(80/3.6);if(window.pickRing&&window.placeRing)placeRing(pickRing,pickBeam,G.target);
 const km=(Math.abs(uc-ti)*ds/1000).toFixed(1);setObj(G.otoUc?T(ileri?'ot_objS':'ot_objL'):T('ot_etap').replace('{n}',(G.otoEN||0)+1).replace('{k}',km))}
const _rg=resetGame;resetGame=function(m,n){_rg(m,n);gorunum();if(!aktif())return;boya();
 const i=Math.min(NS-80,(PORTOPS.gi||40)+10),a=RS[i],b=RS[i+3];const p=sideAt(i,LANE);truck.v=newVeh(p.x,p.z,Math.atan2(-(b.x-a.x),-(b.z-a.z)),CARP);
 trailer.th=truck.v.h;G.pst='yolda';G.gateOk=true;G.fr=null;G.otoH='saha';G.bonus=0;G.otoN=0;G.otoSol={};hedefKur();setAct(null);if(window.pickRing)pickRing.visible=pickBeam.visible=false;
 placeVehicles(0);snapCam();setTimeout(()=>{try{if(aktif())coach('oto')}catch(e){}},2600)};
const _fj=freeJob;freeJob=function(){if(aktif()){G.fr=null;G.job={type:'free',tod:G.job&&G.job.tod};return}return _fj.apply(this,arguments)};
const _fl=freeLogic;freeLogic=function(){if(aktif())return;return _fl.apply(this,arguments)};
const _yl=yakitLogic;yakitLogic=function(dt){if(aktif())return false;return _yl(dt)};
/* otomobil hız sınırları (KTK 52): şehirlerarası 90, bölünmüş yol 110, yerleşim 50; liman ve şantiye içi 30 */
const _cl=curLimit;curLimit=function(){const l=_cl();if(!aktif())return l;let b=baseLimit(G.ri||0);if(b===80)b=RG().cift?110:90;if(G.chain)b=Math.min(b,50);return b};
const _hl=hudLabels;hudLabels=function(){_hl();if(aktif())$('r2a').textContent='km'};

/* ---------- sürüş: varış, sollama, tutunma ---------- */
const _dl=driveLogic;driveLogic=function(dt){const r=_dl(dt);try{if(!aktif()||phase!=='drive'||state!=='play')return r;const v=truck.v,sp=Math.abs(v.speed);
 const d=Math.hypot(v.x-G.target.x,v.z-G.target.z);if(d<22){if(G.otoUc){G.bonus=(G.bonus||0)+100;G.otoN++;toast(T(G.otoH==='saha'?'ot_varS':'ot_varL'),'#8ff0a4',3);blip(523,784,.3);G.otoH=G.otoH==='saha'?'liman':'saha';G.otoEN=0;if(window.BildirimOrtak&&G.otoN===2)try{BildirimOrtak.basari()}catch(e){}}
  else{const hz=(G.t-G.otoT0)<G.otoPar;G.bonus=(G.bonus||0)+25+(hz?15:0);G.otoEN=(G.otoEN||0)+1;toast(T(hz?'ot_etapH':'ot_etapOk'),'#8ff0a4',1.8);blip(660,990,.18)}hedefKur()}
 /* sollama: aynı yöndeki yavaş aracı önden arkaya geçirmek; karşı şeritte araçla burun buruna gelinmediyse puan */
 const ti=roadIdx(v),sgn=G.trSgn||1,ds=ROADLEN/(NS-1);for(const c of TRAF){if(!c.on||!c.ayni){continue}const ah=(c.i-ti)*sgn*ds,k=c.g.uuid,on=G.otoSol[k];if(on===undefined){G.otoSol[k]=ah>0?1:0;continue}
  if(on===1&&ah<-6&&v.speed>c.spd){G.otoSol[k]=0;if(!(G.laneV>(G.otoLv||0))){G.bonus=(G.bonus||0)+15;toast(T('ot_sollama'),'#8ff0a4',1.3);blip(660,880,.12)}G.otoLv=G.laneV||0}else if(ah>4)G.otoSol[k]=1}
 if(G.otoKz>0)G.otoKz-=dt;if(G.otoSar>0)G.otoSar=Math.max(0,G.otoSar-dt*1.6); if(G.otoSav>0)G.otoSav-=dt;if(G.otoKay&&sp>12&&(!G.otoSav||G.otoSav<=0)&&G.warnT<=0){toast(T('ot_savrul'),'#ffb36b',1.6);G.otoSav=4}}catch(e){}return r};
/* tutunma: direksiyon açısı hızla birlikte, yanal ivme ≈0,85 g'yi aşmayacak kadar sınırlanır; zorlanınca araç dışa kayar (understeer) */
/* viraj hızı (Emre, 1.3.5: şerit takip açıkken gaza basılı tutunca araba virajda yoldan çıkıp yamaca tırmandı): şerit takip açıksa önündeki
   viraja göre hızı kendisi düşürür (tutunma sınırının %80'i, 6 m/s² frenle); kapalıysa yalnız uyarır */
function virajHiz(v){const ds=ROADLEN/(NS-1),i=roadIdx(v),yon=(G.trSgn||1);let en=99;for(let m=0;m<=110;m+=5){const j=i+yon*Math.round(m/ds),a=RS[clamp(j-Math.round(6/ds),0,NS-1)],b=RS[clamp(j,0,NS-1)],c=RS[clamp(j+Math.round(6/ds),0,NS-1)];
 const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ac=Math.hypot(c.x-a.x,c.z-a.z),cr=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x));const R=cr>1e-6?ab*bc*ac/(2*cr):1e4;const vc=Math.sqrt(.8*TUTUNMA*R);en=Math.min(en,Math.sqrt(vc*vc+2*6*Math.max(0,m-4)))}return en}
const _vs=vehStep;vehStep=function(v,dt,inp,load){if(!(v===truck.v&&aktif()))return _vs(v,dt,inp,load);const s=Math.abs(v.speed);
 let vfren=0;if(v.speed>3&&phase==='drive'){const vh=virajHiz(v);if(window.ADAS&&ADAS.serit&&!inp.left&&!inp.right&&!(Math.abs(inp.dir||0)>.04)){if(v.speed>vh){inp=Object.assign({},inp,{gas:0});vfren=vh}}else if(v.speed>vh+2&&(G.warnT||0)<=0){toast(T('ot_viraj').replace('{v}',Math.round(vh*3.6/5)*5),'#ffb36b',1.6);G.warnT=2.2}}const rg=RG(),kar=rg.snow;rg.snow=false;v.ice=false;const tg=G.target;if(!G.otoUc)G.target=null;/* sürüş destekleri etap kapısında durmasın, yalnız yolun ucunda dursun *//* otomobil kış lastikli: buzda zincir istemez (Emre, 1.3.5: zincir cebinde düğme çıkmıyordu) */try{
 const sinir=Math.atan(TUTUNMA*WB/Math.max(1,s*s)),ist=CARP.steer/(1+s*CARP.steerFall);v.p=Object.assign({},CARP,{steer:Math.min(CARP.steer,sinir*(1+s*CARP.steerFall)*1.08)});
 const r=_vs(v,dt,inp,load);if(vfren&&v.speed>vfren)v.speed=Math.max(vfren,v.speed-6*dt);rg.snow=kar;G.otoKay=ist>sinir*1.15&&(inp.left||inp.right||Math.abs(inp.dir||0)>.3)&&s>9;v.p=CARP;if(Math.abs(v.steer)>sinir*1.08)v.steer=Math.sign(v.steer)*sinir*1.08;return r}finally{rg.snow=kar;G.target=tg}};
const _cz=chainLogic;chainLogic=function(dt){if(aktif()){if(typeof CZ!=='undefined'&&CZ&&CZ.ring)CZ.ring.visible=false;return}return _cz(dt)};
/* bölünmüş yolda orta refüj bariyeri: aracın sol kenarı da sınanır */
const _en=engel;engel=function(v,nx,nz){if(v===truck.v&&aktif()&&window.bariyerVar){const rx=Math.cos(v.h),rz=-Math.sin(v.h);if(bariyerVar(v,nx-rx*.82,nz-rz*.82)){const imp=Math.abs(v.speed);if(imp>4)kaza(imp,null);return true}}return _en(v,nx,nz)};

/* ---------- kaza (Emre, 1.3.5: "dınk diye bir ses ve ünlem işareti"): metal sesi, sarsıntı, savrulma, duman ve kıvılcım, puan cezası ---------- */
let _kzB=null;function kazaSes(g){if(!window.AC||SAVE.muted)return;try{if(!_kzB){const n=AC.sampleRate*.7;_kzB=AC.createBuffer(1,n,AC.sampleRate);const d=_kzB.getChannelData(0);for(let i=0;i<n;i++){const t=i/AC.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-t*7)*(t<.02?t/.02:1)+Math.sin(t*2*Math.PI*(180-t*120))*Math.exp(-t*9)*.5+(Math.random()<.002?Math.random()-.5:0)*Math.exp(-t*3)}}
 const k=AC.createBufferSource();k.buffer=_kzB;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1800+g*900;const v=AC.createGain();v.gain.value=Math.min(.9,.25+g*.25);k.connect(f);f.connect(v);v.connect(AC.destination);k.start()}catch(e){}}
function kaza(imp,c){if(G.otoKz>0)return;G.otoKz=1.4;const g=Math.min(2.5,imp/8);G.bonus=Math.max(0,(G.bonus||0)-30);kazaSes(g);if(typeof titre==='function')titre(2);G.otoSar=Math.min(.7,.2+g*.2);
 const v=truck.v;v.h+=(Math.random()<.5?-1:1)*(.08+.12*g);truck.g.updateMatrixWorld();_e.set(0,.7,-3.2).applyMatrix4(truck.g.matrixWorld);for(let k=0;k<14;k++)emit(_e.x,_e.y,_e.z,(Math.random()-.5)*4,1+Math.random()*2.5,(Math.random()-.5)*4,.25+Math.random()*.5,.5+Math.random()*.6,k<4?'#ffd27a':'#8d8d8a',.5);
 if(c){c.g.rotation.y+=(Math.random()<.5?-1:1)*(.25+.2*g)}if(!c)toast(T('ot_kaza'),'#ff8a7f',1.8)}
/* ---------- trafik: iki yönlü yolda da önde yavaş giden araç olsun (traktör, tır, otobüs, hasat makinesi) ---------- */
const YAVAS={traktor:7.5,hasat:6.5,tir:15,kar:11,otobus:17,dolmus:16,pikap:16};
const _ts=trafficStep;trafficStep=function(dt){const once=aktif()?new Set(TRAF.filter(c=>c.on)):null,kt=once?TRAF.map(c=>c.crashT||0):null,sp0=once?Math.abs(truck.v.speed):0;_ts(dt);if(!once||!G)return;
 TRAF.forEach((c,k)=>{if((c.crashT||0)>kt[k]+1){kaza(sp0+(c.spd||0)*.5,c);if(typeof HMK!=='undefined'&&HMK)HMK.visible=false}});const sgn=G.trSgn||1,ti=roadIdx(truck.v);
 for(const c of TRAF){if(!c.on||once.has(c)||c.cift||c.ayni)continue;if(!(c.type in YAVAS)||Math.random()>.6)continue;const i0=ti+sgn*(110+Math.floor(Math.random()*70));if(i0<50||i0>NS-50||TRAF.some(o=>o!==c&&o.on&&Math.abs(o.i-i0)<40))continue;
  c.i=i0;c.dir=sgn;c.ayni=1;c.off=LANE*sgn;c.offV=0;c.spd=YAVAS[c.type]*(RG().snow?.8:1);c.yield=false}};

/* ---------- yerleştirme, ışıklar, duman ---------- */
const _e=new THREE.Vector3();
const _pv=placeVehicles;placeVehicles=function(dt){gorunum();_pv(dt);if(!aktif())return;const A=ARABA,v=truck.v;if(!A)return;
 orient(truck.g,v,-WB,0,.75);trailer.g.position.y-=1000;/* gizli dorse çarpışmaya girmesin */
 for(const w of A.W)w.g.rotation.x-=v.speed/TEKER*dt;for(const w of A.FW)w.g.rotation.y=v.steer;
 A.cur=v.speed;A.brake=input.brake&&v.speed>.3;if(window.vehAnim)vehAnim(A,Math.max(dt,1e-3),v.h);const gece=CUR_TOD==='gece'||CUR_TOD==='aksam';A.glows.forEach(g=>g.visible=gece);
 if(phase==='drive'&&dt>0){if(input.gas&&Math.random()<.25){truck.g.updateMatrixWorld();_e.set(-.5,.25+ZEMIN,1.1).applyMatrix4(truck.g.matrixWorld);emit(_e.x,_e.y,_e.z,(Math.random()-.5)*.3,.3,(Math.random()-.5)*.3,.18,.6,CUR_TOD==='gece'?'#3a3c40':'#a6a49f',.12)}
  if(G.otoKay&&Math.random()<.7){truck.g.updateMatrixWorld();for(const x of[-.7,.7]){_e.set(x,.1+ZEMIN,.1).applyMatrix4(truck.g.matrixWorld);emit(_e.x,_e.y,_e.z,(Math.random()-.5)*.8,.6,(Math.random()-.5)*.8,.9,1.1,'#d9d9d6',.32)}}
  A.gT+=dt;if(A.gT>.08&&A.KAB.visible){A.gT=0;gosterge(A,v)}}};

/* ---------- kamera ---------- */
const _ct=camTarget;camTarget=function(){const c=_ct();if(!aktif()||phase!=='drive')return c;const v=truck.v,por=innerWidth<innerHeight,dist=por?7.6:5.9,hgt=por?2.9:2.2;
 const h=v.h+camYaw;const p=new THREE.Vector3(v.x+Math.sin(h)*dist,0,v.z+Math.cos(h)*dist);p.y=Math.max(getH(p.x,p.z)+1.6,truck.g.position.y+hgt);
 for(let k=1;k<=6;k++){const q=k/6;p.y=Math.max(p.y,getH(lerp(v.x,p.x,q),lerp(v.z,p.z,q))+1.6+q*1.0)}
 const l=new THREE.Vector3(v.x-Math.sin(v.h)*6,truck.g.position.y+1.1,v.z-Math.cos(v.h)*6);return{p,l}};
const _uc=updCamera;updCamera=function(dt){_uc(dt);const A=ARABA;if(!A)return;const ic=aktif()&&camMode===1&&phase==='drive'&&!(typeof FOTO!=='undefined'&&FOTO.on);
 A.KAB.visible=ic;for(const g of A.GL)g.visible=!ic;if(!aktif()||phase!=='drive'||(typeof FOTO!=='undefined'&&FOTO.on))return;
 const sar=G.otoSar||0,sp=Math.abs(truck.v.speed);if(!ic){/* hızlı araç: kamera geride kalmasın; hızla görüş açısı genişler (hız hissi) */const c=camTarget();const k=1-Math.exp(-dt*6);camPos.lerp(c.p,k);camLook.lerp(c.l,k);const gm=getH(camPos.x,camPos.z)+1.5;if(camPos.y<gm)camPos.y=gm;camera.position.copy(camPos);if(sar&&(typeof SAVE==='undefined'||SAVE.his!==false)&&(typeof state==='undefined'||state==='play'))camera.position.add(new THREE.Vector3((Math.random()-.5)*sar,(Math.random()-.5)*sar,(Math.random()-.5)*sar));camera.lookAt(camLook);setFov((camera.userData.baseFov||60)+clamp((sp-14)*.45,0,11));return}
 const v=truck.v,hz=Math.min(1,sp/12);A._hx=(A._hx||0)+(clamp((v.lat||0)*.006,-.05,.05)-(A._hx||0))*Math.min(1,dt*4);
 const yb=Math.sin((G.t||0)*31)*.0015*hz+Math.sin((G.t||0)*7.3)*.003*hz;truck.g.updateMatrixWorld();
 const p=new THREE.Vector3(-.36+A._hx,1.2+ZEMIN+yb,-.92).applyMatrix4(truck.g.matrixWorld);const l=new THREE.Vector3(-.36-Math.sin(camYaw)*12+A._hx*3,.92+ZEMIN,-.98-Math.cos(camYaw)*12).applyMatrix4(truck.g.matrixWorld);
 camera.position.copy(p);if(sar&&(typeof SAVE==='undefined'||SAVE.his!==false)&&(typeof state==='undefined'||state==='play'))camera.position.add(new THREE.Vector3((Math.random()-.5)*sar*.3,(Math.random()-.5)*sar*.3,0));camera.lookAt(l);camera.rotateZ(-A._hx*.5);setFov(Math.max(camera.userData.baseFov||60,innerWidth<innerHeight?72:62));A.spin.rotation.z=v.steer*7;if(!dragging)camYaw*=Math.exp(-dt*1.5)};

/* ---------- motor sesi: benzinli, vitesli ---------- */
if(typeof updAudio==='function'){const _ua=updAudio;updAudio=function(){_ua();try{if(!aktif()||!eng)return;const s=Math.abs(truck.v.speed),th=input.gas?1:0,rpm=devir(s);const f=28+rpm/60*1.15;
 eng.o1.frequency.setTargetAtTime(f,AC.currentTime,.06);eng.o2.frequency.setTargetAtTime(f*2,AC.currentTime,.06);eng.f.frequency.setTargetAtTime(700+th*900+rpm*.12,AC.currentTime,.08);
 const playing=state==='play'&&phase==='drive'&&!SAVE.muted;eng.g.gain.setTargetAtTime(playing?(.028+th*.026)*(eng.s?.35:1):0,AC.currentTime,.12);if(eng.s){eng.s.src.playbackRate.setTargetAtTime(clamp(f/105,.45,1.6),AC.currentTime,.06);eng.s.lp.frequency.setTargetAtTime(2200+th*1800,AC.currentTime,.08);eng.s.g.gain.setTargetAtTime(playing?(.24+th*.22):0,AC.currentTime,.12)}}catch(e){}}}
})();
