/* Kervan Yolu · YOL ÜSTÜ TESİSLER (Emre, 2 Aralık 2026: "köfteci, menemenci tarzı mola yerleri, çeşitli benzin istasyonları, araç muayene istasyonları").
   Adlar gerçek zincirlerden ve yerlerden isim bozma yöntemiyle (heceler yer değiştirir, bir harf değişir); renk düzenleri gerçeğinin aynısı değil:
     akaryakıt: PETU, LESKO, FİSOPET, TEMİZAT, KOYLU, PELTA · lokanta: KÖFTECİ SUFYA, AKÇALLI MENEMEN · muayene: TÜRKTEV.
   Her bölgenin ana dinlenme tesisi (buildMola) bir akaryakıt markası ve bölgenin yemeğiyle bir lokanta taşır (Tekirdağ köftesi, Sivas köftesi,
   testi kebabı, kuymak, künefe…). Ayrıca yol boyunca 2 yol üstü lokanta ve 1 araç muayene istasyonu: düz yol kesiminde (virajda kanat dorsesi
   süpürür), düz arazide, yoldan 12 m'den içeride; diğer tesislere, evlere, camilere, türbinlere değmez. Binalar araziye kaideyle oturur (K4).
   Tek yer: bu dosya; bölge kurulunca (buildRegion sarmalayıcısı, kati.js'den önce yüklenir: katı dünya taraması bunları da görür). */
(function(){
'use strict';
const tr=()=>L==='tr';
const YAKIT={PETU:{c1:'#0f6e74',c2:'#ffffff',c3:'#f2b134'},LESKO:{c1:'#2f8a3e',c2:'#ffffff',c3:'#f5d000'},'FİSOPET':{c1:'#1b2f66',c2:'#ffffff',c3:'#ff7a12'},
 'TEMİZAT':{c1:'#6a2c8c',c2:'#ffffff',c3:'#e9c84a'},KOYLU:{c1:'#8c1d2a',c2:'#ffffff',c3:'#d9d9d9'},PELTA:{c1:'#1f6fb8',c2:'#ffffff',c3:'#ffd23a'}};
/* bölgenin akaryakıt markası, lokantası ve yemeği (gerçek yöresel yemekler) */
const BOLGE={trakya:['PELTA','KÖFTECİ SUFYA',['Tekirdağ Köftesi','Tekirdag Meatballs']],marmara:['LESKO','AKÇALLI MENEMEN',['Menemen · Kahvaltı','Menemen · Breakfast']],
 ege:['TEMİZAT','KÖFTECİ SUFYA',['İzmir Köfte · Söğüş','Izmir Kofte']],canakkale:['PETU','AKÇALLI MENEMEN',['Peynir Helvası · Kahvaltı','Cheese Halva · Breakfast']],
 karadeniz:['FİSOPET','YAYLA SOFRASI',['Kuymak · Pide','Kuymak · Pide']],sivas:['KOYLU','KÖFTECİ SUFYA',['Sivas Köftesi','Sivas Kofte']],
 kapadokya:['PELTA','KAYA SOFRASI',['Testi Kebabı','Pottery Kebab']],hatay:['LESKO','ANTAKYA SOFRASI',['Künefe · Tepsi Kebabı','Kunefe · Tray Kebab']],
 bolu:['PETU','YAYLA SOFRASI',['Mengen Pilavı · Kuzu','Mengen Pilaf · Lamb']]};
const LOKC={'KÖFTECİ SUFYA':'#b8322a','AKÇALLI MENEMEN':'#d9681c','YAYLA SOFRASI':'#2f6b3a','KAYA SOFRASI':'#8a5a2b','ANTAKYA SOFRASI':'#7a2d52'};
const bol=()=>BOLGE[REG]||BOLGE.sivas;
function marka(){const b=bol(),y=YAKIT[b[0]];return Object.assign({ad:b[0]},y,{lok:b[1]+' · '+b[2][tr()?0:1],lokC:LOKC[b[1]]||'#1d5aa6'})}

let KUR=[];const yazi=(t,bg,fg,w,h,boy,alt)=>ctex(w||1024,h||128,(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);if(alt){q.fillStyle=alt;q.fillRect(0,H-12,W,12)}q.fillStyle=fg;q.font='800 '+(boy||76)+'px "Barlow Condensed",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,W/2,H/2)});
const pano=(g,tex,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m};
/* araziye oturuş: ayak izinde en alçak/yüksek zemin; bina en yüksek noktanın 0,3 m üstünde, taş kaide en alçağın 0,8 m altına iner */
function otur(x,z,ang,W,D){const c=Math.cos(ang),s=Math.sin(ang);let lo=1e9,hi=-1e9;for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){const u=-W/2+a/4*W,v=-D/2+b/4*D;const h=getH(x+u*c+v*s,z-u*s+v*c);lo=Math.min(lo,h);hi=Math.max(hi,h)}return{lo,hi}}
function kaide(g,W,D,lo,hi,x0,z0){const kh=(hi+.3)-(lo-.8);const k=new THREE.Mesh(new THREE.BoxGeometry(W+.6,kh,D+.6),P('#bdb6a8',{shininess:8}));k.position.set(x0||0,.3-kh/2+.0,z0||0);k.userData.kaide=1;g.add(k)}
function asfalt(g,w,d,x,z){const a=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:0x505255,roughness:.93}));a.rotation.x=-Math.PI/2;a.position.set(x,.05,z);g.add(a);a.updateWorldMatrix(true,false);zemineSer(a,.18);a.userData.gecirgen=1;return a}

/* yol üstü lokanta: tek katlı, büyük çatı panosu, önünde çardaklı oturma, bacada tandır dumanı, 2 otomobil */
function lokanta(p,ad,yemek,renk,dede){const W=16,D=11,ang=p.ang;const g=new THREE.Group();const o=otur(p.x,p.z,ang,W,D);g.position.set(p.x,o.hi+.3,p.z);g.rotation.y=ang;scene.add(g);KUR.push(g);
 kaide(g,W,D,o.lo,o.hi);const dv=P('#f1e9d8',{shininess:15});const bn=rbox(W,3.6,D,.2,dv,0,1.8+.3,0,g);bn.userData.bina=1;
 addBox(W+1.4,.35,D+1.4,P('#7a3b26',{shininess:20}),0,4.25,0,g);/* kiremit çatı (alçak kırma) */const ct=new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(W,D)*.56,2.2,4),P('#a9472f',{shininess:15}));ct.rotation.y=Math.PI/4;ct.scale.set(W/Math.hypot(W,D)*1.45,1,D/Math.hypot(W,D)*1.45);ct.position.y=5.5;g.add(ct);
 /* yola bakan cephe -x yönü değil: sideAt açısında yerel -z yol tarafı */const on=-D/2-.02;addBox(W*.8,2.2,.06,MAT.glass,0,1.9,on,g);addBox(1.6,2.5,.08,MAT.dark,W*.3,1.55,on-.01,g);
 const tex=yazi(ad,renk,'#ffffff',1024,128,ad.length>14?64:76,'#f2d21b');pano(g,tex,W*.9,1.6,0,5.4,on-1.12,Math.PI);addBox(W*.9,1.7,.2,P(renk),0,5.4,on-1.0,g);
 const t2=yazi(yemek,'#fffaf0','#3a2a1a',1024,96,58);pano(g,t2,W*.7,.75,0,3.55,on-.05,Math.PI);
 /* çardak ve masalar */for(const x of[-5,0,5]){addCyl(.55,.55,.07,12,P('#7a5a3a'),x,.85,on-4,g);addCyl(.05,.05,.85,6,MAT.dark,x,.42,on-4,g)}addBox(W,.12,5,P(renk),0,3.05,on-3.4,g);for(const x of[-W/2+.3,W/2-.3])addCyl(.06,.06,3,6,MAT.steel,x,1.5,on-5.6,g);
 /* tandır bacası */addBox(.6,2.6,.6,P('#8d8478'),W/2-1.5,5.7,D/2-2,g);
 asfalt(g,W+14,14,0,on-8.5);
 for(const[x,c]of[[-4,'#c9cdd2'],[3.5,'#7a1f24']]){const V=makeVeh('oto');V.g.position.set(x,0,on-11);V.g.rotation.y=Math.PI/2;g.add(V.g);V.g.traverse(m=>{if(m.material&&m.material.color&&m.userData.paint)m.material.color.set(c)})}
 worker(g,2,on-3.6,Math.PI);if(dede){esnafDede(g,-W*.3,on-1.3,0);vefaTabela(g,-W*.3-2.2,on-1.6)}return g}

/* ESNAF DEDE (evren ortak karakteri, Emre onayı 5 Ara 2026; evren/EVREN.md 3. bölüm): mahallenin hafızası, asırlık esnafın ustası.
   Beyaz gömlek, koyu yelek, beyaz önlük, ak saç ve ak bıyık, elinde çay tepsisi. Hükmetmez, ikram eder. Her oyunda aynı görünüş. */
function esnafDede(par,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;par.add(g);
 const pn=P('#3b3f46'),gom=P('#f4f1ea',{shininess:10}),yel=P('#4a3426',{shininess:12}),onl=P('#fbfbf8',{shininess:6}),ten=P('#c99a74'),ak=P('#eeeeea',{shininess:4});
 addBox(.2,.84,.2,pn,-.12,.42,0,g);addBox(.2,.84,.2,pn,.12,.42,0,g);addBox(.22,.08,.3,P('#2a2420'),-.12,.04,-.04,g);addBox(.22,.08,.3,P('#2a2420'),.12,.04,-.04,g);
 addBox(.54,.68,.3,gom,0,1.18,0,g);addBox(.56,.5,.32,yel,0,1.26,0,g);/* önlük: bel altından dize */addBox(.5,.62,.03,onl,0,.88,-.17,g);addBox(.56,.05,.33,onl,0,1.06,0,g);
 /* sol kol aşağıda, sağ kol öne uzanır: tepsi */addBox(.15,.6,.15,gom,-.36,1.16,0,g);const kol=addBox(.15,.55,.15,gom,.36,1.2,-.16,g);kol.rotation.x=1.2;
 const tp=addCyl(.2,.2,.02,16,P('#c9c2b0',{shininess:80}),.36,1.08,-.42,g);
 for(const[dx,dz]of[[-.07,-.05],[.07,-.03],[0,.08]]){addCyl(.025,.02,.08,8,new THREE.MeshPhongMaterial({color:0x8a2a10,transparent:true,opacity:.88,shininess:90}),.36+dx,1.13,-.42+dz,g)}
 /* baş: ak saç kenarlarda, ak bıyık, gözlük yok; tepede seyrek */addCyl(.14,.15,.26,12,ten,0,1.68,0,g);addCyl(.15,.155,.1,12,ak,0,1.78,.02,g);addCyl(.12,.13,.03,12,ten,0,1.83,0,g);
 addBox(.18,.035,.04,ak,0,1.63,-.145,g);addBox(.04,.05,.04,ak,-.08,1.61,-.145,g);addBox(.04,.05,.04,ak,.08,1.61,-.145,g);
 g.userData.esnafDede=1;return g}
/* "Şehit aileleri ve gazilere çay bizden" (evren Fikir defteri, Vefa; Emre 3 Ara 2026): kapı önünde ayaklı kara tahta, abartısız */
function vefaTabela(par,x,z){const t=ctex(512,384,(q,w,h)=>{q.fillStyle='#22302a';q.fillRect(0,0,w,h);q.strokeStyle='#8a6a42';q.lineWidth=18;q.strokeRect(9,9,w-18,h-18);
  q.fillStyle='#f4f1e6';q.textAlign='center';q.textBaseline='middle';const s=tr()?['ŞEHİT AİLELERİ','VE GAZİLERE','ÇAY BİZDEN']:['TEA IS ON US','FOR MARTYRS\' FAMILIES','AND VETERANS'];
  q.font='700 56px "Barlow Condensed",sans-serif';s.forEach((l,k)=>q.fillText(l,w/2,105+k*90))});
 const m=pano(par,t,1.1,.82,x,1.15,z-.02,Math.PI);const ah=P('#8a6a42');addBox(1.2,.92,.05,ah,x,1.15,z+.02,par);for(const dx of[-.5,.5])addBox(.06,1.6,.06,ah,x+dx,.8,z+.08,par);return m}

/* yol boyunca Esnaf Dede'nin önünden geçerken bir kez sözü (TDK atasözleri; uydurma söz yok) */
const SOZ=[['Bir fincan kahvenin kırk yıl hatırı vardır.','A single cup of coffee is remembered for forty years.'],['Kervan yolda düzülür.','The caravan sorts itself out on the road.'],
 ['Damlaya damlaya göl olur.','Drop by drop, a lake is formed.'],['Bin bilsen de bir bilene danış.','Know a thousand things, still ask one who knows.'],
 ['Emek olmadan yemek olmaz.','No bread without labour.'],['Sabrın sonu selamettir.','Patience ends in safety.'],['Komşu komşunun külüne muhtaçtır.','Neighbours need even each other\'s ashes.']];
let DEDE=null;
function dedeAdim(ti){if(!DEDE||DEDE.oldu)return;const ds=ROADLEN/(NS-1);if(Math.abs(ti-DEDE.i)*ds>70)return;const e=document.getElementById('toast');if(e&&+e.style.opacity>0)return;
 DEDE.oldu=1;const z=SOZ[DEDE.k%SOZ.length];if(typeof toast==='function')toast((tr()?'Esnaf Dede: «':'Esnaf Dede: «')+z[tr()?0:1]+'»','#f2d21b',3.4)}
if(typeof window.parcaAdim==='function'){const _pa=window.parcaAdim;window.parcaAdim=function(ti){_pa(ti);dedeAdim(ti)}}

/* araç muayene istasyonu: uzun hol, üç şerit (kepenkli kapılar), kanopi, bekleme yeri */
function muayene(p){const W=34,D=16,ang=p.ang;const g=new THREE.Group();const o=otur(p.x,p.z,ang,W,D);g.position.set(p.x,o.hi+.3,p.z);g.rotation.y=ang;scene.add(g);KUR.push(g);
 kaide(g,W,D,o.lo,o.hi);const hol=rbox(W,6.5,D,.2,P('#eef0f1',{shininess:30}),0,3.25+.3,0,g);hol.userData.bina=1;addBox(W+.4,.9,D+.4,P('#2b7a5a',{shininess:40}),0,6.8,0,g);
 const on=-D/2-.02;for(let k=0;k<3;k++){const x=-10+k*10;addBox(4.6,4.4,.08,P('#b9bec3',{shininess:50}),x,2.5,on,g);for(let j=0;j<10;j++)addBox(4.6,.04,.1,P('#8e9398'),x,.5+j*.44,on-.02,g);addBox(4.8,.25,.2,P('#f2d21b'),x,4.8,on,g)}
 const tex=yazi(tr()?'TÜRKTEV ARAÇ MUAYENE İSTASYONU':'TÜRKTEV VEHICLE INSPECTION',
  '#2b7a5a','#ffffff',1024,128,64,'#ffffff');pano(g,tex,W*.8,1.3,0,7.9,on-.25,Math.PI);
 asfalt(g,W+6,20,0,on-10);const cz=P('#ffffff');for(let k=0;k<3;k++){const l=new THREE.Mesh(new THREE.PlaneGeometry(.2,16),new THREE.MeshBasicMaterial({color:0xf2d21b}));l.rotation.x=-Math.PI/2;l.position.set(-5+k*10,.3,on-9);g.add(l)}
 for(const x of[-14,-6,6,14]){const V=makeVeh(x>0?'oto':'pikap');V.g.position.set(x,0,on-14);V.g.rotation.y=0;g.add(V.g)}
 worker(g,-10,on-2.5,Math.PI);worker(g,10,on-2.5,Math.PI);return g}

/* yer seçimi: düz yol (±60 m'de yön değişimi < 5°), düz arazi, diğer tesislerden uzak; yoldan 'uzak' m içeride, tesis yolu kendi tarafında */
function yerBul(bas,son,uzak,W,D,dolu){const ds=ROADLEN/(NS-1),adim=Math.max(2,Math.round(25/ds)),w=Math.max(2,Math.round(60/ds));
 const yasak=[];if(typeof PLAN!=='undefined'&&PLAN){if(PLAN.ri)yasak.push(PLAN.ri);if(PLAN.ki)yasak.push(PLAN.ki)}if(typeof CZ!=='undefined'&&CZ&&CZ.ci)yasak.push(CZ.ci);
 const H=(i)=>{const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];return Math.atan2(b.x-a.x,b.z-a.z)};
 for(let i=Math.round(NS*bas);i<NS*son;i+=adim){if(i<w||i>NS-w-1)continue;if(yasak.some(r=>Math.abs(r-i)*ds<350))continue;if(dolu.some(r=>Math.abs(r-i)*ds<700))continue;
  let dd=Math.abs(H(i-w)-H(i+w));if(dd>Math.PI)dd=Math.PI*2-dd;if(dd>.09)continue;
  for(const sg of[1,-1]){const p=sideAt(i,sg*uzak);if(getH(p.x,p.z)<1)continue;if(typeof siteMask==='function'&&siteMask(p.x,p.z)>.05)continue;if(typeof yardMask==='function'&&yardMask(p.x,p.z)>.05)continue;
   const o=otur(p.x,p.z,p.ang,W+16,D+24);if(o.hi-o.lo>3.2)continue;if(Math.abs(o.hi-(RY?RY[i]:o.hi))>4)continue;
   if((world.turbines||[]).some(t=>Math.hypot(t.x-p.x,t.z-p.z)<70))continue;if((window.CAMILER||[]).some(c=>Math.hypot(c.x-p.x,c.z-p.z)<c.S+W))continue;
   if((window.EVLER||[]).some(e=>Math.hypot(e[0]-p.x,e[1]-p.z)<Math.max(W,D)*.75+6))continue;
   /* bina yola bakar: sideAt açısında yerel -z yol tarafı olsun diye yön */const q=sideAt(i,sg*(uzak+1));const a=Math.atan2(q.x-p.x,q.z-p.z);dolu.push(i);return{x:p.x,z:p.z,ang:a,i,sg}}}return null}
function kur(){for(const g of KUR)scene.remove(g);KUR=[];DEDE=null;if(typeof RS==='undefined'||!RS||!NS)return;const b=bol(),dolu=[];
 const yemek=b[2][tr()?0:1];
 const p1=yerBul(.12,.45,26,16,11,dolu);const p2=yerBul(.55,.88,26,16,11,dolu);/* Esnaf Dede bölgenin kendi lokantasında; o yer yoksa ilk lokantada */
 if(p1)lokanta(p1,b[1]==='AKÇALLI MENEMEN'?'KÖFTECİ SUFYA':'AKÇALLI MENEMEN',b[1]==='AKÇALLI MENEMEN'?(tr()?'Köfte · Piyaz · Ayran':'Kofte · Bean Salad · Ayran'):(tr()?'Menemen · Kahvaltı · Çay':'Menemen · Breakfast · Tea'),b[1]==='AKÇALLI MENEMEN'?LOKC['KÖFTECİ SUFYA']:LOKC['AKÇALLI MENEMEN'],!p2);
 if(p2)lokanta(p2,b[1],yemek,LOKC[b[1]]||'#1d5aa6',true);
 const pd=p2||p1;DEDE=pd?{i:pd.i,k:Object.keys(BOLGE).indexOf(REG)+1,oldu:0}:null;
 const p3=yerBul(.08,.9,32,34,16,dolu);if(p3)muayene(p3);
 window.TESIS.son={lokanta:[p1,p2].filter(Boolean).length,muayene:p3?1:0,esnafDede:(p2||p1)?1:0}}
window.TESIS={marka,kur,liste:()=>KUR,dede:()=>DEDE};
const _br=buildRegion;buildRegion=function(r){window.EVLER=[];_br(r);try{kur()}catch(e){console.log('tesis',e)}};
})();
