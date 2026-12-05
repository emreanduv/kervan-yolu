/* Kervan Yolu · YOL KENARI HAYATI (Emre, 3 Aralık 2026: "bayramlarda iyi bayramlar, ramazanda ramazanınız mübarek olsun… dükkanlar, tabelalar,
   bakkallar, marketler, patates soğan satanlar… gerçek dünyadan, insanların hoşuna gidecek gerçeklik").
   1) Köy girişinde iki direkli bez pankart. Yazısı oyunun açıldığı GÜNE göre değişir, gerçek takvimle:
      Hicrî takvim (Ümmü'l-Kurâ, tarayıcının Intl takvimi): Ramazan ayı, Ramazan Bayramı (Şevval 1–3), Kurban Bayramı (Zilhicce 9–13);
      millî günler: 18 Mart, 23 Nisan, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim, 10 Kasım, yılbaşı. Diğer günlerde kamu yararı sözleri.
   2) Köy evlerinin zemin katında dükkân tabelaları: bakkal, market, fırın, kasap, manav, berber, kahvehane, eczane (marka yok, gerçekteki gibi cins adı).
   3) Yol kenarında çiftçi tezgâhı: masa, branda, kasalarda ürün, elle yazılmış karton "SATILIK PATATES SOĞAN"; ürünler bölgenin gerçek ürünleri.
   Reklam panoları ayrı kuraldır (yalnız Mr. Anduv! seti, index.html PANOLAR); burada marka, kurum logosu, uydurma marka yok.
   Yerleşim: hepsi yoldan en az 9 m içeride (yol zarfı ±5 m, kanat süpürmesi), düz zeminde; pankart ve tezgâh katı cisimdir (kati.js kendiliğinden görür).
   Tek yer: bu dosya; bölge kurulunca (buildRegion sarmalayıcısı, kati.js'den önce). */
(function(){
'use strict';
const tr=()=>L==='tr';
/* ---------- takvim ---------- */
function hicri(d){try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric'}).formatToParts(d);return{ay:+p.find(x=>x.type==='month').value,gun:+p.find(x=>x.type==='day').value}}catch(e){return null}}
function gununSozu(d){d=d||new Date();const h=hicri(d),m=d.getMonth()+1,g=d.getDate();
 if(h){if(h.ay===9)return[['HOŞ GELDİN YA ŞEHR-İ RAMAZAN','RAMAZANINIZ MÜBAREK OLSUN'],['WELCOME, MONTH OF RAMADAN','BLESSED RAMADAN']];
  if(h.ay===10&&h.gun<=3)return[['RAMAZAN BAYRAMINIZ MÜBAREK OLSUN'],['HAPPY EID AL-FITR']];
  if(h.ay===12&&h.gun>=9&&h.gun<=13)return[['KURBAN BAYRAMINIZ MÜBAREK OLSUN'],['HAPPY EID AL-ADHA']]}
 const t=m*100+g;
 if(t===1231||t===101)return[['YENİ YILINIZ KUTLU OLSUN'],['HAPPY NEW YEAR']];
 if(t===318)return[['18 MART ÇANAKKALE ZAFERİ VE ŞEHİTLERİ ANMA GÜNÜ'],['18 MARCH ÇANAKKALE VICTORY AND MARTYRS\' DAY']];
 if(t===423)return[['23 NİSAN ULUSAL EGEMENLİK VE ÇOCUK BAYRAMI KUTLU OLSUN'],['HAPPY 23 APRIL NATIONAL SOVEREIGNTY AND CHILDREN\'S DAY']];
 if(t===519)return[['19 MAYIS ATATÜRK\'Ü ANMA, GENÇLİK VE SPOR BAYRAMI KUTLU OLSUN'],['HAPPY 19 MAY YOUTH AND SPORTS DAY']];
 if(t===715)return[['15 TEMMUZ DEMOKRASİ VE MİLLÎ BİRLİK GÜNÜ'],['15 JULY DEMOCRACY AND NATIONAL UNITY DAY']];
 if(t===830)return[['30 AĞUSTOS ZAFER BAYRAMI KUTLU OLSUN'],['HAPPY 30 AUGUST VICTORY DAY']];
 if(t>=1028&&t<=1029)return[['CUMHURİYET BAYRAMIMIZ KUTLU OLSUN'],['HAPPY REPUBLIC DAY']];
 if(t===1110)return[['ATAMIZI SAYGI VE ÖZLEMLE ANIYORUZ'],['WE REMEMBER ATATÜRK WITH RESPECT AND LONGING']];
 return null}
const GENEL=[[['VATANINI SEVEN VERGİSİNİ ÖDER'],['LOVE YOUR COUNTRY, PAY YOUR TAXES']],[['EMNİYET KEMERİ HAYAT KURTARIR'],['SEAT BELTS SAVE LIVES']],[['TRAFİKTE ACELE ETME, SEVDİKLERİN SENİ BEKLİYOR'],['DON\'T RUSH, YOUR LOVED ONES ARE WAITING']]];
/* ---------- yardımcılar ---------- */
let KUR=[];const DK={};
const yIdx=(x,z)=>{let bi=0,bd=1e18;for(let i=0;i<NS;i+=4){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bi=i}}return bi};
const ekle=(o,parca)=>{if(parca!=null)o.userData.parca=parca;scene.add(o);KUR.push(o);return o};
const sigdir=(q,t,w,fs,f)=>{q.font=f(fs);while(q.measureText(t).width>w&&fs>20){fs-=2;q.font=f(fs)}return fs};
function bezDoku(sat,kirmizi){const key='b'+sat.join('|')+kirmizi;if(DK[key])return DK[key];return DK[key]=ctex(1024,200,(q,w,h)=>{q.fillStyle=kirmizi?'#d0101c':'#fbfaf5';q.fillRect(0,0,w,h);
 q.fillStyle=kirmizi?'#ffffff':'#c4141c';q.textAlign='center';const f=s=>`800 ${s}px "Barlow Condensed",sans-serif`;const lh=sat.length>1?h*.42:h*.6;
 sat.forEach((t,i)=>{const fs=sigdir(q,t,w-50,Math.round(lh),f);q.fillText(t,w/2,(sat.length>1?h*.4+i*h*.42:h/2+fs*.36))});q.fillStyle=kirmizi?'#ffffff':'#c4141c';for(const x of[10,w-22])for(const y of[10,h-22])q.fillRect(x,y,12,12)})}
const DUKKAN=[['BAKKAL','GROCERY','#1d5aa6','#fff'],['MARKET','MARKET','#c4202a','#fff'],['FIRIN','BAKERY','#b86a1c','#fff'],['KASAP','BUTCHER','#8e1d1d','#fff'],
 ['MANAV','GREENGROCER','#3f7d2a','#fff'],['BERBER','BARBER','#23262b','#fff'],['KAHVEHANE','TEA HOUSE','#2f5d3a','#f3d35a'],['ECZANE','PHARMACY','#ffffff','#d0101c']];
function tabelaDoku(k){const key='t'+k+L;if(DK[key])return DK[key];const d=DUKKAN[k];return DK[key]=ctex(512,128,(q,w,h)=>{q.fillStyle=d[2];q.fillRect(0,0,w,h);q.strokeStyle='rgba(0,0,0,.25)';q.lineWidth=8;q.strokeRect(4,4,w-8,h-8);
 let x0=w/2;if(d[0]==='ECZANE'){q.fillStyle='#d0101c';q.fillRect(14,14,100,100);q.fillStyle='#fff';q.font='900 92px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText('E',64,104);x0=w/2+56}
 if(d[0]==='BERBER'){for(let i=0;i<6;i++){q.fillStyle=i%2?'#c4202a':'#1d5aa6';q.fillRect(14,14+i*17,26,17)}x0=w/2+20}
 q.fillStyle=d[3];q.textAlign='center';const t=tr()?d[0]:d[1];const fs=sigdir(q,t,w-(x0-w/2)*2-40,84,s=>`800 ${s}px "Barlow Condensed",sans-serif`);q.fillText(t,x0,h/2+fs*.36)})}
/* bölgenin gerçek ürünleri: [tabela TR, tabela EN, ürün renkleri] */
const URUN={trakya:[['SATILIK PATATES SOĞAN','POTATOES & ONIONS',['#b08a52','#c99a5a']],['KÖY PEYNİRİ','VILLAGE CHEESE',['#f3eedc']]],
 marmara:[['TAZE ŞEFTALİ','FRESH PEACHES',['#f2a35a','#e0703a']],['KESTANE','CHESTNUTS',['#6a3b1f']]],
 ege:[['TAZE İNCİR','FRESH FIGS',['#5b2a4a','#7a3d5e']],['KÖY ZEYTİNYAĞI','OLIVE OIL',['#c9a227']]],
 canakkale:[['EZİNE PEYNİRİ','EZINE CHEESE',['#f3eedc']],['TAZE DOMATES','FRESH TOMATOES',['#d23a2a']]],
 karadeniz:[['TAZE FINDIK','FRESH HAZELNUTS',['#8a5a2b','#a8743a']],['KÖY TEREYAĞI','VILLAGE BUTTER',['#f2dc8a']]],
 sivas:[['SATILIK PATATES SOĞAN','POTATOES & ONIONS',['#b08a52','#8b3a62']],['KÖY YUMURTASI','FARM EGGS',['#f1e6cf','#d9b88a']]],
 kapadokya:[['SATILIK PATATES SOĞAN','POTATOES & ONIONS',['#b08a52','#c99a5a']],['ÜZÜM PEKMEZİ','GRAPE MOLASSES',['#4a1f14']]],
 bolu:[['KÖY TEREYAĞI','VILLAGE BUTTER',['#f2dc8a']],['KÖY YUMURTASI','FARM EGGS',['#f1e6cf','#d9b88a']]],
 hatay:[['TAZE NAR','FRESH POMEGRANATES',['#a3172b','#c0283a']],['DEFNE SABUNU','LAUREL SOAP',['#7d8a3a']]]};
function kartonDoku(t1,t2){const key='k'+t1+t2;if(DK[key])return DK[key];return DK[key]=ctex(512,256,(q,w,h)=>{q.fillStyle='#c8a26a';q.fillRect(0,0,w,h);q.fillStyle='rgba(120,80,40,.25)';for(let i=0;i<14;i++)q.fillRect(0,i*19,w,2);
 q.fillStyle='#1a1a1a';q.textAlign='center';q.save();q.translate(w/2,h/2);q.rotate(-.04);const f=s=>`italic 800 ${s}px "Barlow Condensed",sans-serif`;
 const a=sigdir(q,t1,w-40,92,f);q.fillText(t1,0,-10);if(t2){q.fillStyle='#b3121b';sigdir(q,t2,w-60,64,f);q.fillText(t2,0,70)}q.restore()})}
/* ---------- 1) köy girişi pankartı ---------- */
function pankart(i,off,sat,kirmizi){const p=sideAt(i,off);const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz);tx/=l;tz/=l;
 const s=Math.sign(off),nx=-tz*s,nz=tx*s;/* yüz gelen trafiğe ve hafifçe yola döner */const fx=-tx*.87-nx*.5,fz=-tz*.87-nz*.5;const ry=Math.atan2(fx,fz);
 const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);g.rotation.y=ry;const W=6.4,H=1.25;
 for(const x of[-W/2-.05,W/2+.05])addCyl(.05,.06,3.9,8,P('#9aa0a6',{shininess:60}),x,1.95,0,g);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:bezDoku(sat,kirmizi),side:THREE.DoubleSide}));m.position.set(0,3.1,0);m.userData.gecirgen=1;g.add(m);
 for(const y of[3.1+H/2,3.1-H/2]){const ip=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,W+.1,4),MAT.dark);ip.rotation.z=Math.PI/2;ip.position.y=y;ip.userData.gecirgen=1;g.add(ip)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return ekle(g)}
/* ---------- 3) çiftçi tezgâhı ---------- */
function tezgah(i,off,u){const p=sideAt(i,off);const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const s=Math.sign(off);
 const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+(s>0?Math.PI/2:-Math.PI/2);/* +z yola bakar */
 const tah=P('#8a6a42',{shininess:10});addBox(2.4,.06,.9,tah,0,.82,0,g);for(const x of[-1.1,1.1])for(const z of[-.38,.38])addBox(.06,.8,.06,tah,x,.4,z,g);
 for(const x of[-1.3,1.3])for(const z of[-.6,.7])addCyl(.03,.03,2.3,6,MAT.dark,x,1.15,z,g);const br=addBox(2.8,.05,1.5,P(['#2a5ea8','#2f7a3a','#b5302a'][Math.floor(hash2(i,9)*3)],{shininess:20}),0,2.32,.05,g);br.rotation.x=.12;
 /* kasalar ve ürün */const col=new THREE.Color(),dm=new THREE.Object3D();const n=6*20;const sg=new THREE.SphereGeometry(.07,7,5);const im=new THREE.InstancedMesh(sg,new THREE.MeshLambertMaterial(),n);let k=0;
 for(let c=0;c<6;c++){const cx=-1.0+(c%3)*1.0,cz=c<3?-.15:.0,cy=c<3?.85:.25;const kx=c<3?cx:cx-.1,kz=c<3?cz:.75;addBox(.62,.26,.42,P('#c69a5a',{shininess:5}),kx,cy+.13,kz,g);
  const rk=u[2][c%u[2].length];for(let j=0;j<20;j++){dm.position.set(kx+(hash2(c,j)-.5)*.5,cy+.27+hash2(j,c)*.06,kz+(hash2(j+3,c)-.5)*.3);const sc=.8+hash2(c*7,j)*.5;dm.scale.set(sc,sc*.9,sc);dm.updateMatrix();im.setMatrixAt(k,dm.matrix);col.set(rk).offsetHSL(0,0,(hash2(j,c*3)-.5)*.08);im.setColorAt(k,col);k++}}
 im.instanceColor.needsUpdate=true;g.add(im);
 /* karton tabela: çubukta, gelen trafiğe dönük, yola yakın kenarda */const t=new THREE.Group();t.position.set(1.9,0,.9);t.rotation.y=s>0?.9:-.9;g.add(t);addBox(.05,1.3,.05,tah,0,.65,0,t);
 const kp=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.65),new THREE.MeshLambertMaterial({map:kartonDoku(tr()?u[0]:u[1],tr()?'':''),side:THREE.DoubleSide}));kp.position.set(0,1.45,.03);kp.userData.gecirgen=1;t.add(kp);
 /* plastik tabure */addCyl(.18,.2,.42,10,P('#d9d6cc'),-.6,.21,-1.0,g);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return ekle(g)}

/* ---------- köylüler (oturan): kasketli, yelekli; durağan ---------- */
const GOMLEK=['#5a6b7d','#7a5a3a','#3e4a3a','#8a8f94','#2f3d55','#6b3a32'];
function koylu(par,x,z,ry,k){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);const pn=P('#3a3d42'),gm=P(GOMLEK[k%GOMLEK.length]),ten=P('#c99a74'),ks=P(['#2b2b2b','#4a3a2a','#3b4652'][k%3]);
 addBox(.2,.12,.5,pn,-.12,.48,-.18,g);addBox(.2,.12,.5,pn,.12,.48,-.18,g);addBox(.17,.45,.17,pn,-.12,.23,-.42,g);addBox(.17,.45,.17,pn,.12,.23,-.42,g);
 addBox(.48,.62,.28,gm,0,.86,.02,g);addBox(.5,.5,.3,P('#4b3a2c'),0,.92,.02,g).scale.set(1,.92,1);addBox(.14,.5,.14,gm,-.3,.86,-.1,g).rotation.x=.7;addBox(.14,.5,.14,gm,.3,.86,-.1,g).rotation.x=.7;
 addCyl(.13,.14,.22,10,ten,0,1.32,0,g);addCyl(.17,.17,.06,12,ks,0,1.46,0,g);addBox(.2,.03,.12,ks,0,1.45,-.14,g);addBox(.12,.03,.03,P('#3a2a20'),0,1.27,-.13,g);return g}
window.YASAM_KOYLU=(par,x,z,ry,k)=>koylu(par,x,z,ry||0,k==null?Math.floor(Math.random()*6):k);
function tabure(par,x,z){addCyl(.17,.19,.42,8,P('#8a5a32',{shininess:8}),x,.21,z,par)}
function masa(par,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;par.add(g);addBox(.7,.04,.7,P('#9a7a52',{shininess:12}),0,.66,0,g);addCyl(.04,.05,.64,6,MAT.dark,0,.32,0,g);addBox(.4,.03,.4,MAT.dark,0,.02,0,g);return g}
function bardak(par,x,y,z){addCyl(.025,.02,.08,8,new THREE.MeshPhongMaterial({color:0x8a2a10,transparent:true,opacity:.85,shininess:90}),x,y+.04,z,par);addCyl(.035,.035,.006,10,MAT.white,x,y+.003,z,par)}
function tavla(par,y){const g=new THREE.Group();g.position.y=y;par.add(g);const ah=P('#6b3a1f',{shininess:30});addBox(.5,.04,.34,ah,0,.02,0,g);addBox(.46,.01,.3,P('#e8d8b0'),0,.045,0,g);addBox(.02,.05,.32,ah,0,.03,0,g);
 for(let i=0;i<10;i++){addCyl(.018,.018,.012,10,i%2?MAT.white:P('#2b2b2b'),-.18+i*.04,.06,(i%3-1)*.08,g)}return g}
/* kahvehane önü: kahvehane tabelalı evin önünde iki masa; birinde tavla oynayan iki köylü, ötekinde çay içen biri */
function kahveOnu(m,n){const nx=Math.sin(m.rotation.y),nz=Math.cos(m.rotation.y);const tx=nz,tz=-nx;const bx=m.position.x+nx*2.6,bz=m.position.z+nz*2.6;if(getRD(bx,bz)<9)return;
 const g=new THREE.Group();g.position.set(bx,getH(bx,bz),bz);g.rotation.y=Math.atan2(tx,tz);ekle(g,m.userData.parca);
 masa(g,0,0);tavla(g,.68);bardak(g,.28,.68,.25);bardak(g,-.28,.68,-.25);tabure(g,.62,0);tabure(g,-.62,0);koylu(g,.62,0,-Math.PI/2,n);koylu(g,-.62,0,Math.PI/2,n+1);
 masa(g,1.9,.2);bardak(g,1.9,.68,.0);tabure(g,1.9,.75);koylu(g,1.9,.75,Math.PI,n+2);tabure(g,2.5,.1);}
/* çay ocağı: küçük kulübe, semaver, tabela, iki masa */
function cayOcagi(i,off){const p=sideAt(i,off);const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const s=Math.sign(off);
 const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+(s>0?Math.PI/2:-Math.PI/2);ekle(g);
 const tah=P('#a8865a',{shininess:8});addBox(2.4,2.3,2.0,tah,0,1.15,-1.2,g);addBox(2.8,.12,2.5,P('#7a3b26'),0,2.4,-1.0,g);addBox(1.4,.9,.05,P('#2c3a48'),0,1.45,-.18,g);addBox(2.0,.06,.5,tah,0,1.0,-.0,g);
 const sm=P('#c9ccd0',{shininess:120,specular:0xffffff});addCyl(.14,.17,.45,12,sm,-.5,1.26,0,g);addCyl(.08,.14,.12,12,sm,-.5,1.54,0,g);addCyl(.09,.09,.12,10,P('#8a3a1a'),-.5,1.66,0,g);
 const lv=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.5),new THREE.MeshLambertMaterial({map:ctex(512,116,(q,w,h)=>{q.fillStyle='#7a1a14';q.fillRect(0,0,w,h);q.fillStyle='#ffe9b0';q.textAlign='center';q.font='800 74px "Barlow Condensed",sans-serif';q.fillText(tr()?'ÇAY OCAĞI':'TEA STALL',w/2,84)})}));lv.position.set(0,2.75,-.2);lv.userData.gecirgen=1;g.add(lv);addBox(2.3,.6,.06,MAT.dark,0,2.75,-.25,g);
 masa(g,-1.2,1.4);masa(g,1.1,1.5);tabure(g,-1.2,2.0);tabure(g,-1.75,1.4);tabure(g,1.1,2.1);koylu(g,-1.2,2.0,Math.PI,i);bardak(g,-1.2,.68,1.4);bardak(g,1.1,.68,1.5);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
/* satılık odun: istif ve karton */
function odun(i,off){const p=sideAt(i,off);const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const s=Math.sign(off);
 const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+(s>0?Math.PI/2:-Math.PI/2);ekle(g);
 const geo=new THREE.CylinderGeometry(.11,.11,1.0,7);geo.rotateZ(Math.PI/2);const im=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:0xa8784a}),120);const dm=new THREE.Object3D(),col=new THREE.Color();let k=0;
 for(let r=0;r<6;r++)for(let c=0;c<20-r;c++){if(k>=120)break;dm.position.set(-2.0+c*.21+r*.1,.11+r*.19,0);dm.rotation.set(0,(hash2(r,c)-.5)*.15,0);dm.scale.set(1,.9+hash2(c,r)*.25,.9+hash2(c,r)*.25);dm.updateMatrix();im.setMatrixAt(k,dm.matrix);col.setHSL(.08,.45,.42+hash2(r*5,c)*.15);im.setColorAt(k,col);k++}
 im.count=k;im.instanceColor.needsUpdate=true;im.castShadow=true;g.add(im);for(const x of[-2.2,2.4])addBox(.1,1.3,.1,P('#6b4a2a'),x,.65,0,g);
 const t=new THREE.Group();t.position.set(2.9,0,.7);t.rotation.y=s>0?.9:-.9;g.add(t);addBox(.05,1.3,.05,P('#8a6a42'),0,.65,0,t);const kp=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.65),new THREE.MeshLambertMaterial({map:kartonDoku(tr()?'SATILIK ODUN':'FIREWOOD FOR SALE',''),side:THREE.DoubleSide}));kp.position.set(0,1.45,.03);kp.userData.gecirgen=1;t.add(kp)}
/* ---------- trafik: kar küreme aracı yalnız karlı havada, hasat traktörü karsız havada; kar aracının tepe lambası döner ---------- */
if(typeof trafficStep==='function'){const _ts=trafficStep;trafficStep=function(dt){_ts(dt);if(typeof TRAF==='undefined')return;const kar=!!(RG()&&RG().snow);const tt=(G&&G.t)||0;
 for(const c of TRAF){if(!c.on)continue;if((c.type==='kar'&&!kar)||(c.type==='hasat'&&kar)){c.on=false;c.g.visible=false;continue}
  if(c.type==='kar'&&c.beac){const ph=Math.floor(tt*4)%2;c.beac.forEach((b,i)=>b.visible=(i%2)===ph)}}}}
/* ---------- yer ---------- */
const uygun=(x,z,en)=>{if(getH(x,z)<1)return false;if(getRD(x,z)<(en||9))return false;if(typeof siteMask==='function'&&siteMask(x,z)>.05)return false;if(typeof yardMask==='function'&&yardMask(x,z)>.05)return false;
 for(const t of(world.turbines||[]))if(Math.hypot(t.x-x,t.z-z)<45)return false;for(const c of(window.CAMILER||[]))if(Math.hypot(c.x-x,c.z-z)<c.S+8)return false;
 for(const e of(window.EVLER||[]))if(Math.hypot(e[0]-x,e[1]-z)<Math.max(e[2],e[3])*.75+4)return false;let lo=1e9,hi=-1e9;for(const[u,v]of[[-3,-3],[3,-3],[3,3],[-3,3],[0,0]]){const h=getH(x+u,z+v);lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<1.2};
function tesisYakin(i){if(typeof PLAN==='undefined'||!PLAN)return false;const ds=ROADLEN/(NS-1);for(const k of[PLAN.ri,PLAN.ki,PLAN.zi,PLAN.mi])if(k!=null&&Math.abs(k-i)*ds<260)return true;return false}
function duzMu(i){const a=RS[Math.max(0,i-10)],b=RS[i],c=RS[Math.min(NS-1,i+10)];const a1=Math.atan2(b.x-a.x,b.z-a.z),a2=Math.atan2(c.x-b.x,c.z-b.z);let d=Math.abs(a1-a2);if(d>Math.PI)d=2*Math.PI-d;return d<.12}
function kur(){for(const o of KUR)scene.remove(o);KUR=[];if(typeof RS==='undefined'||!RS||!NS)return;const ds=ROADLEN/(NS-1);const sabit=REG?REG.length:0;
 /* 1) pankart: her köyün (cami) yoldaki hizasından 120 m önce, köye gelen trafiğin yanında; bugünün sözü ya da kamu yararı sözü */
 const gun=gununSozu();let kac=0;(window.CAMILER||[]).forEach((cm,ci)=>{if(kac>=4)return;const ci0=yIdx(cm.x,cm.z);if(Math.hypot(RS[ci0].x-cm.x,RS[ci0].z-cm.z)>450)return;
  for(const geri of[120,150,90,180]){const i=Math.round(ci0-geri/ds);if(i<20||i>NS-20||tesisYakin(i))continue;let yer=null;for(const off of[10,12,-10,-12]){const p=sideAt(i,off);if(uygun(p.x,p.z,9)){yer=off;break}}
   if(yer==null)continue;const soz=gun||GENEL[(ci+sabit)%GENEL.length];pankart(i,yer,tr()?soz[0]:soz[1],!!gun&&!/RAMAZAN|KURBAN|RAMADAN|EID/.test(soz[0].join(' ')));kac++;break}});
 /* 2) dükkân tabelaları: köy evlerinin yola bakan yüzünde, zemin katın üstünde; aynı köyde aynı dükkân iki kez olmaz */
 const DV=(window.DUVAR&&DUVAR.liste())||[];const kul=[];let n2=0;
 for(const b of(window.EVLER||[])){if(n2>=12)break;const [x,z,w,d,h,a]=b;if(h<3)continue;const rd=getRD(x,z);if(rd<14||rd>45)continue;
  const c=Math.cos(a),s=Math.sin(a);let en=null;for(const[nx,nz,yar,uz]of[[c,-s,w/2,d],[-c,s,w/2,d],[s,c,d/2,w],[-s,-c,d/2,w]]){if(uz<5)continue;const fx=x+nx*yar,fz=z+nz*yar;const r2=getRD(fx,fz);if(r2<rd-1&&(!en||r2<en.r))en={nx,nz,uz,r:r2,fx,fz}}
  if(!en||DV.some(m=>Math.hypot(m.position.x-en.fx,m.position.z-en.fz)<6))continue;const yi=yIdx(x,z);const yakin=kul.filter(o=>Math.abs(o.yi-yi)*ds<400);if(yakin.length>=3||kul.some(o=>Math.abs(o.yi-yi)*ds<60))continue;
  let tip=Math.floor(hash2(yi,13)*DUKKAN.length);for(let t=0;t<DUKKAN.length&&yakin.some(o=>o.tip===tip);t++)tip=(tip+1)%DUKKAN.length;kul.push({yi,tip});n2++;
  const tb=typeof taban==='function'?taban(b):[getH(x,z),getH(x,z)];const W=Math.min(4.2,en.uz*.6),Hh=W*.25;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),new THREE.MeshLambertMaterial({map:tabelaDoku(tip),polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(en.fx+en.nx*.1,tb[1]+.02+2.85,en.fz+en.nz*.1);m.rotation.y=Math.atan2(en.nx,en.nz);m.userData.gecirgen=1;
  ekle(m,Math.floor(yi/500)*500);if(DUKKAN[tip][0]==='KAHVEHANE')try{kahveOnu(m,n2)}catch(e){}const kut=new THREE.Mesh(new THREE.BoxGeometry(W+.12,Hh+.12,.08),MAT.dark);kut.position.copy(m.position).addScaledVector(new THREE.Vector3(en.nx,0,en.nz),-.05);kut.rotation.y=m.rotation.y;kut.userData.gecirgen=1;ekle(kut,Math.floor(yi/500)*500)}
 /* 3) çiftçi tezgâhları: bölgede 3 tane, düz yol kesiminde, tesislerden uzak, aralarında en az 2 km */
 const U=URUN[REG]||URUN.sivas;const tz=[];for(let f=.18;f<.9&&tz.length<3;f+=.035){const i=Math.round(NS*f);if(tesisYakin(i)||!duzMu(i)||tz.some(j=>Math.abs(j-i)*ds<2000))continue;
  for(const off of[11,-11,13,-13]){const p=sideAt(i,off);if(!uygun(p.x,p.z,10))continue;tezgah(i,off,U[tz.length%U.length]);tz.push(i);break}}
 /* çay ocağı (1) ve satılık odun (karlı/dağlık bölgede 2, ötekilerde 1): tezgâhlardan da uzak */
 const odunN=(RG()&&RG().snow)||['karadeniz','sivas','kapadokya','bolu'].includes(REG)?2:1;const ek=[];let cay=0,od=0;
 for(let f=.12;f<.92&&(cay<1||od<odunN);f+=.027){const i=Math.round(NS*f);if(tesisYakin(i)||!duzMu(i)||tz.concat(ek).some(j=>Math.abs(j-i)*ds<900))continue;
  for(const off of[12,-12,14,-14]){const p=sideAt(i,off);if(!uygun(p.x,p.z,10))continue;if(cay<1){cayOcagi(i,off);cay++}else{odun(i,off);od++}ek.push(i);break}}}
if(typeof window.parcaAdim==='function'){const _pa=window.parcaAdim;window.parcaAdim=function(ti){_pa(ti);for(const m of KUR){const i0=m.userData.parca;if(i0==null)continue;const v=ti>i0-700&&ti<i0+1200;if(m.visible!==v)m.visible=v}}}
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('yasam',e)}};
window.YASAM={kur,liste:()=>KUR,gununSozu};
})();
