/* Kervan Yolu · YOL KENARI İŞLETMELERİ (Emre, 5 Aralık 2026: "yol kenarlarına depolar, antrepolar, fabrikalar, sanayi yerleri, deri fabrikaları,
   üniversiteler, çay bahçeleri, kafeler, manavlar, sokak satıcıları, lastik tamircisi, akücü…").
   1) Gerçek veri: her rotanın kenarındaki işletme ve tesislerin yeri OpenStreetMap'ten (veri/poi-*.js). Haritada yolun hangi yanında,
      hangi kesiminde duruyorsa oyunda da orada kurulur. Ad ve marka alınmaz: tabelada yalnız türü yazar (LASTİKÇİ, AKÜCÜ, ÇAY BAHÇESİ…).
   2) Haritada işaretlenmemiş kasabalar için Türkiye'deki olağan düzen: kasaba girişinde sanayi sitesi ya da lastikçi, içinde çay bahçesi,
      manav, seyyar simitçi ve mısırcı. Yalnız binası olan (gerçek yerleşim) kesimlere kurulur, uydurma yerleşim yok.
   Hepsi katı cisimdir (kati.js kendiliğinden tarar); tabela ve şemsiye gibi ince parçalar geçirgendir. Görünürlük yolun parçasına bağlı. */
(function(){
let KUR=[];const DK={};const T=(a,b)=>L==='tr'?a:b;
const ekle=(o,i)=>{o.userData.parca=Math.floor(i/500)*500;scene.add(o);KUR.push(o);return o};
const KAT=['LASTIK','AKU','TAMIR','YIKAMA','SANAYI','DEPO','ANTREPO','FABRIKA','DERI','UNI','CAYB','KAFE','MANAV','FIRIN','LOKANTA','PAZAR','NAKLIYAT'];
const AD={LASTIK:['LASTİKÇİ','TYRES'],AKU:['AKÜCÜ','BATTERIES'],TAMIR:['OTO TAMİR','CAR REPAIR'],YIKAMA:['OTO YIKAMA','CAR WASH'],SANAYI:['SANAYİ SİTESİ','INDUSTRIAL ESTATE'],
 DEPO:['DEPO','WAREHOUSE'],ANTREPO:['ANTREPO','BONDED WAREHOUSE'],FABRIKA:['FABRİKA','FACTORY'],DERI:['DERİ FABRİKASI','TANNERY'],UNI:['ÜNİVERSİTE KAMPÜSÜ','UNIVERSITY CAMPUS'],
 CAYB:['ÇAY BAHÇESİ','TEA GARDEN'],KAFE:['KAFE','CAFÉ'],MANAV:['MANAV','GREENGROCER'],FIRIN:['FIRIN','BAKERY'],LOKANTA:['LOKANTA','RESTAURANT'],PAZAR:['PAZAR YERİ','MARKET PLACE'],
 NAKLIYAT:['NAKLİYAT','HAULAGE'],KAPORTA:['KAPORTA BOYA','BODY SHOP'],SIMIT:['SİMİT','SIMIT'],MISIR:['MISIR','CORN']};
const RENK={LASTIK:['#1b1d21','#f5c518'],AKU:['#c4202a','#fff'],TAMIR:['#1d5aa6','#fff'],YIKAMA:['#1aa3d6','#fff'],SANAYI:['#20406a','#fff'],DEPO:['#3d4a55','#fff'],ANTREPO:['#3d4a55','#ffd36b'],
 FABRIKA:['#5a5f66','#fff'],DERI:['#6b3e1f','#f3e2c4'],UNI:['#0f3a6b','#fff'],CAYB:['#2f5d3a','#f3d35a'],KAFE:['#3b2a20','#f3e2c4'],MANAV:['#3f7d2a','#fff'],FIRIN:['#b86a1c','#fff'],
 LOKANTA:['#8e1d1d','#fff'],PAZAR:['#c4202a','#fff'],NAKLIYAT:['#e0a10f','#1b1d21'],KAPORTA:['#4a2a6b','#fff'],SIMIT:['#c4202a','#fff'],MISIR:['#e0a10f','#3a2a10']};
/* istinat duvarı: kesme taş sıraları, harç derzi; kaya fotoğrafı (Poly Haven CC0) üstüne. Boyuta göre tekrar (1 doku = 4 m × 2 m) */
let ISTT=null,AVT=null;const KOPYA=[];/* fotoğraf geç gelince kopyalar da yenilensin (klonlar aynı tuvali paylaşır ama ayrı yüklenir) */const kopyala=t=>{const c=t.clone();c.needsUpdate=true;KOPYA.push(c);return c};const yenile=()=>{for(const c of KOPYA)c.needsUpdate=true};function istinatTex(){if(ISTT)return ISTT;ISTT=ctex(256,128,(q,w,h)=>{q.fillStyle='#a39a8a';q.fillRect(0,0,w,h);const sira=6,sh=h/sira;
 for(let r=0;r<sira;r++){let x=-(r%2)*22;while(x<w){const bw=34+hash2(x,r)*30;const l=52+hash2(x+3,r*7)*14;q.fillStyle=`hsl(${32+hash2(x,r+9)*10},${10+hash2(r,x)*8}%,${l}%)`;q.fillRect(x+1.5,r*sh+1.5,bw-3,sh-3);
  q.fillStyle='rgba(255,255,255,.10)';q.fillRect(x+2,r*sh+2,bw-4,3);q.fillStyle='rgba(0,0,0,.16)';q.fillRect(x+2,r*sh+sh-4,bw-4,2.5);x+=bw}}
 q.fillStyle='rgba(60,50,40,.10)';for(let i=0;i<300;i++)q.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)});ISTT.wrapS=ISTT.wrapT=THREE.RepeatWrapping;
 if(typeof fotoDoku==='function')fotoDoku('doku/kaya.jpg',ISTT,(q,w,h,im)=>{q.globalAlpha=.28;q.globalCompositeOperation='multiply';q.drawImage(im,0,0,w,h*2);q.globalAlpha=1;q.globalCompositeOperation='source-over';setTimeout(yenile,0)});return ISTT}
function istinat(en,boy){const t=kopyala(istinatTex());t.repeat.set(Math.max(1,en/4),Math.max(.5,boy/2));return new THREE.MeshLambertMaterial({map:t})}
function avlu(en,boy){if(!AVT){AVT=ctex(128,128,(q,w,h)=>{q.fillStyle='#9d9a93';q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.18)';q.fillRect(0,0,w,1.5);q.fillRect(0,0,1.5,h)});AVT.wrapS=AVT.wrapT=THREE.RepeatWrapping;
 if(typeof fotoDoku==='function')fotoDoku('doku/beton.jpg',AVT,(q,w,h,im)=>{q.drawImage(im,0,0,w,h);q.fillStyle='rgba(0,0,0,.18)';q.fillRect(0,0,w,1.5);q.fillRect(0,0,1.5,h);setTimeout(yenile,0)})}
 const t=kopyala(AVT);t.repeat.set(en/6,boy/6);return new THREE.MeshLambertMaterial({map:t})}
function levhaDoku(k){const key=k+L;if(DK[key])return DK[key];const c=RENK[k];return DK[key]=ctex(512,128,(q,w,h)=>{q.fillStyle=c[0];q.fillRect(0,0,w,h);q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=6;q.strokeRect(8,8,w-16,h-16);
 q.fillStyle=c[1];q.textAlign='center';const t=T(AD[k][0],AD[k][1]);let fs=84;const fn=s=>`800 ${s}px "Barlow Condensed",sans-serif`;q.font=fn(fs);while(q.measureText(t).width>w-50&&fs>30){fs-=4;q.font=fn(fs)}q.fillText(t,w/2,h/2+fs*.36)})}
function levha(g,k,w,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshLambertMaterial({map:levhaDoku(k),polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.gecirgen=1;g.add(m);
 const b=addBox(w+.12,w/4+.12,.08,MAT.dark,x,y,z-.06*Math.cos(ry||0),g);b.rotation.y=ry||0;b.userData.gecirgen=1;return m}
function direkliLevha(g,k,w,x,z,h){for(const s of[-1,1])addBox(.16,h,.16,P('#555b61',{shininess:60}),x+s*(w/2-.3),h/2,z,g);levha(g,k,w,x,h+w/8-.2,z+.1)}
/* dokular: oluklu sac, pencereli cephe */
function sacDoku(renk){const key='sac'+renk;if(DK[key])return DK[key];const t=ctex(256,256,(q,w,h)=>{q.fillStyle=renk;q.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){q.fillStyle='rgba(0,0,0,.18)';q.fillRect(x,0,5,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(x+7,0,3,h)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return DK[key]=t}
function cepheDoku(renk,kat){const key='cep'+renk+kat;if(DK[key])return DK[key];return DK[key]=ctex(256,256,(q,w,h)=>{q.fillStyle=renk;q.fillRect(0,0,w,h);const ky=h/kat;for(let j=0;j<kat;j++)for(let i=0;i<6;i++){q.fillStyle=hash2(i,j)>.75?'#f3e7b8':'#5f7a90';q.fillRect(8+i*41,j*ky+ky*.28,26,ky*.48);q.fillStyle='rgba(255,255,255,.25)';q.fillRect(8+i*41,j*ky+ky*.28,26,3)}})}
function sacKutu(g,w,h,d,renk,x,y,z){const tx=sacDoku(renk).clone();tx.needsUpdate=true;tx.repeat.set(Math.max(1,w/6),1);const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({map:tx}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function binaKutu(g,w,h,d,renk,kat,x,z){const tx=cepheDoku(renk,kat);const mt=new THREE.MeshLambertMaterial({map:tx});const top=P('#8c8580');const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[mt,mt,top,top,mt,mt]);m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const kepenk=(g,w,h,x,z)=>{const tx=sacDoku('#8d9399').clone();tx.needsUpdate=true;tx.rotation=Math.PI/2;tx.repeat.set(1,Math.max(1,w/3));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tx}));m.position.set(x,h/2,z);m.userData.gecirgen=1;g.add(m);return m};
function lastikYigin(g,x,z,n){const geo=new THREE.TorusGeometry(.32,.13,8,16);geo.rotateX(Math.PI/2);const mt=new THREE.MeshLambertMaterial({color:0x1a1b1e});for(let k=0;k<n;k++){const t=new THREE.Mesh(geo,mt);t.position.set(x+(hash2(k,3)-.5)*.06,.13+k*.26,z);t.castShadow=true;g.add(t)}}
function araba(g,x,z,ry,renk){const a=new THREE.Group();a.position.set(x,0,z);a.rotation.y=ry;g.add(a);rbox(1.75,.7,4.2,.25,P(renk,{shininess:90}),0,.6,0,a);rbox(1.55,.55,2.2,.25,P('#26303a',{shininess:120}),0,1.18,-.2,a);
 for(const s of[-1,1])for(const t of[-1.3,1.3]){const w=addCyl(.32,.32,.24,12,P('#151618'),s*.82,.32,t,a);w.rotation.z=Math.PI/2}return a}
function agac(g,x,z,s){addCyl(.15*s,.2*s,1.6*s,6,P('#6b4a2a'),x,.8*s,z,g);const c=new THREE.Mesh(new THREE.SphereGeometry(1.4*s,8,6),P('#3f6b2e'));c.position.set(x,2.4*s,z);c.castShadow=true;g.add(c)}
function semsiye(g,x,z,renk){addCyl(.03,.03,2.3,6,P('#ddd'),x,1.15,z,g);const s=new THREE.Mesh(new THREE.ConeGeometry(1.25,.5,8,1,true),new THREE.MeshLambertMaterial({color:renk,side:THREE.DoubleSide}));s.position.set(x,2.35,z);s.userData.gecirgen=1;g.add(s)}
function masaTak(g,x,z){addBox(.7,.04,.7,P('#9a7a52'),x,.7,z,g);addCyl(.04,.05,.68,6,MAT.dark,x,.34,z,g);for(const[a,b]of[[.55,0],[-.55,0],[0,.55]])addCyl(.17,.19,.44,8,P('#8a5a32'),x+a,.22,z+b,g)}
/* ---------- yapılar (yerel çerçeve: +z yola bakar, yapının önü z=+D/2) ---------- */
const SIVA=['#e8dcc6','#efe6d6','#d9cdb6','#e5d3bd','#f0ebe2'];
function atolye(g,k,x0,genis){const W=genis||10,D=9,H=4.4;const sv=P(SIVA[Math.floor(hash2(x0,7)*SIVA.length)]);addBox(W,H,D,sv,x0,H/2,0,g).castShadow=true;addBox(W+.6,.25,D+.8,P('#7a6f66'),x0,H+.1,.2,g);
 kepenk(g,W*.62,3.1,x0-W*.12,D/2+.02);addBox(W*.2,2.2,.05,P('#5f7a90'),x0+W*.36,1.6,D/2+.02,g).userData.gecirgen=1;levha(g,k,Math.min(W-.6,6),x0,H-.55,D/2+.08);
 if(k==='LASTIK'){lastikYigin(g,x0-W*.35,D/2+1.4,6);lastikYigin(g,x0-W*.35+.75,D/2+1.4,4);lastikYigin(g,x0+W*.32,D/2+1.3,5)}
 else if(k==='AKU'){for(let i=0;i<6;i++)addBox(.35,.24,.2,P(i%2?'#1b1d21':'#2a5d9a'),x0+W*.3+(i%3)*.4,.12+Math.floor(i/3)*.25,D/2+1.0,g)}
 else if(k==='TAMIR'||k==='KAPORTA'){araba(g,x0-W*.1,D/2+3.4,0.15,['#b8bcc0','#7a2a2a','#2a4a7a'][Math.floor(hash2(x0,3)*3)]);addCyl(.3,.3,.9,10,P('#2a6a3a'),x0+W*.4,.45,D/2+.8,g)}
 else if(k==='YIKAMA'){for(const s of[-1,1])addBox(.2,4,.2,P('#c9ccd0'),x0+s*W*.42,2,D/2+4.5,g);addBox(W,.25,5,P('#1aa3d6'),x0,4.1,D/2+2.4,g);araba(g,x0,D/2+2.6,0,'#d8d8d8')}}
function sanayi(g,x0){const S=['LASTIK','AKU','TAMIR','KAPORTA'];for(let i=0;i<4;i++)atolye(g,S[i],x0-15+i*10,9.6);direkliLevha(g,'SANAYI',7,x0+24,9,4.2)}
/* Sanayi yapıları Blender modeli (araclar/sanayi/sanayi.py → model/sanayi.glb; 16 Ara 2026 vitrin turu): depo/antrepo (sandviç panel, beşik çatı ve
   ışıklıklar, yükleme rampası, kapı saçağı) ve fabrika (testere dişli çatı, ofis bloğu). Ölçüler eski kutularla birebir; kepenk, tabela, baca kalır.
   Model yüklenmediyse (file:// denetimleri) eski kutular kurulur. */
let SANAYI=null;try{if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/sanayi.glb?v=1',gl=>{SANAYI={};gl.scene.children.forEach(n=>{SANAYI[n.name]=n})},undefined,()=>{})}catch(e){}
const SMAT={};function sanayiTak(g,ad,renk){if(!SANAYI||!SANAYI[ad])return false;const m=SANAYI[ad].clone(true);
 m.traverse(o=>{if(!o.isMesh)return;const k=(o.name.split('_')[1]||'');const key=k+(k==='sac'?renk:'');
  o.material=SMAT[key]||(SMAT[key]=(()=>{const c=o.material.color;
   if(k==='sac'){const t=sacDoku(renk).clone();t.needsUpdate=true;t.repeat.set(1,1);return new THREE.MeshLambertMaterial({map:t})}
   if(k==='cati'){const t=sacDoku('#aeb4b8').clone();t.needsUpdate=true;return new THREE.MeshLambertMaterial({map:t})}
   if(k==='isik')return new THREE.MeshLambertMaterial({color:0xdfe8ea,transparent:true,opacity:.75,emissive:0x2a3236,side:THREE.DoubleSide});
   if(k==='cam')return new THREE.MeshPhongMaterial({color:0x34495a,shininess:90,specular:0x667788});
   return new THREE.MeshLambertMaterial({color:c})})());
  o.castShadow=k!=='isik';o.receiveShadow=true;if(k==='isik')o.userData.gecirgen=1});
 g.add(m);return true}
function depo(g,k){if(!sanayiTak(g,'depo',k==='ANTREPO'?'#6f8396':'#9aa1a6')){sacKutu(g,32,9,20,k==='ANTREPO'?'#6f8396':'#9aa1a6',0,4.5,-2);addBox(33,.4,21,P('#5a6066'),0,9.1,-2,g)}for(const x of[-9,0,9])kepenk(g,6,5.4,x,8.02);
 levha(g,k,8,0,7.3,8.1);if(k==='ANTREPO'){for(let i=0;i<3;i++)sacKutu(g,6.1,2.6,2.44,['#b3402a','#2a5d9a','#3f7d2a'][i],-12+i*7.2,1.3+(i===1?0:0),12.5);for(let i=0;i<6;i++)addBox(.08,2.2,.08,P('#888'),-16+i*6.4,1.1,15.5,g)}}
function fabrika(g,k){if(!sanayiTak(g,'fabrika',k==='DERI'?'#a28a6e':'#a7adb2')){sacKutu(g,30,8,18,k==='DERI'?'#a28a6e':'#a7adb2',-4,4,-4);addBox(31,.4,19,P('#5a6066'),-4,8.1,-4,g);binaKutu(g,10,7.5,8,'#e8e2d6',2,14,0)}levha(g,k,8,14,6.3,4.08);
 addCyl(.9,1.2,24,14,P('#9a5a48'),-14,12,-10,g);addCyl(1.0,1.0,.8,14,P('#4a4f55'),-14,24,-10,g);kepenk(g,7,5,-8,5.02);for(let i=0;i<8;i++)addBox(.08,2.2,.08,P('#888'),-20+i*6,1.1,9,g)}
function nakliyat(g){binaKutu(g,8,3.4,6,'#efe6d6',1,6,0);levha(g,'NAKLIYAT',6,6,2.75,3.08);for(let i=0;i<2;i++){const d=sacKutu(g,2.5,2.9,12,['#c9ccd0','#2a5d9a'][i],-6+i*4,2.4,-3);addBox(2.4,.5,12,P('#2a2a2a'),-6+i*4,.7,-3,g)}}
function uni(g){for(const s of[-1,1])addBox(1.2,6,1.2,P('#d8cfc0'),s*6,3,8,g);levha(g,'UNI',11,0,6.4,8.65);addBox(13,.6,1.3,P('#d8cfc0'),0,7.6,8,g);
 binaKutu(g,26,15,14,'#e3d9c8',4,-14,-18);binaKutu(g,18,12,12,'#d9cdb6',3,16,-14);binaKutu(g,20,18,12,'#ece4d4',5,2,-36);for(let i=0;i<6;i++)agac(g,-18+i*7,1,1)}
function cayb(g){for(let i=0;i<4;i++){masaTak(g,-6+i*4,1.5);semsiye(g,-6+i*4,1.5,['#c4202a','#f3d35a','#2f5d3a','#1d5aa6'][i])}for(let i=0;i<3;i++){masaTak(g,-4+i*4,-3)}
 agac(g,-9,-2,1.3);agac(g,9,-1,1.2);agac(g,0,-7,1.4);for(let i=0;i<10;i++)addBox(2.1,.6,.35,P('#4f7a3a'),-10+i*2.2,.3,5.5,g);binaKutu(g,4,3,3.4,'#efe6d6',1,8,-6);direkliLevha(g,'CAYB',5,0,6.2,2.6)}
function kafe(g){const cam=new THREE.MeshLambertMaterial({color:0x9fc3d6,transparent:true,opacity:.6});const k=new THREE.Mesh(new THREE.BoxGeometry(8,3.2,6),cam);k.position.set(0,1.6,-1);g.add(k);addBox(8.6,.3,6.6,P('#3b2a20'),0,3.35,-1,g);
 for(const s of[-1,1])addBox(.2,3.2,.2,P('#3b2a20'),s*4,1.6,2,g);levha(g,'KAFE',5,0,3.9,2.1);addBox(8.6,.08,2.4,P('#b3402a'),0,2.9,3.3,g).userData.gecirgen=1;masaTak(g,-2.5,4);masaTak(g,2.5,4)}
function manav(g){for(const s of[-1,1])for(const t of[-1,1])addBox(.1,2.6,.1,P('#6b4a2a'),s*2.8,1.3,t*1.4,g);const tn=new THREE.Mesh(new THREE.BoxGeometry(6,.06,3.4),new THREE.MeshLambertMaterial({color:0x3f7d2a}));tn.position.set(0,2.62,0);tn.userData.gecirgen=1;g.add(tn);
 levha(g,'MANAV',3.6,0,3.15,1.5);const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,6,4),new THREE.MeshLambertMaterial(),150);const dm=new THREE.Object3D(),col=new THREE.Color();let n=0;
 const R=['#d8342a','#f39c1a','#f3d35a','#6aa33a','#7a2a6b'];for(let c=0;c<5;c++){addBox(1,.32,.6,P('#b88a52'),-2.2+c*1.1,.75,.8,g);addBox(.9,.6,.5,P('#6b4a2a'),-2.2+c*1.1,.3,.8,g);col.set(R[c]);for(let k=0;k<30;k++){dm.position.set(-2.2+c*1.1+(hash2(k,c)-.5)*.8,.98+hash2(c,k)*.08,.8+(hash2(k*3,c)-.5)*.45);dm.updateMatrix();im.setMatrixAt(n,dm.matrix);im.setColorAt(n,col);n++}}
 im.count=n;im.instanceColor.needsUpdate=true;g.add(im)}
function dukkan(g,k){binaKutu(g,9,6.4,8,SIVA[Math.floor(hash2(k.length,5)*SIVA.length)],2,0,-1);levha(g,k,6,0,3.5,3.08);addBox(4,2.4,.05,P('#5f7a90'),0,1.25,3.04,g).userData.gecirgen=1;if(k==='LOKANTA'){masaTak(g,-2.5,5);masaTak(g,2.5,5)}}
function pazar(g){for(let i=0;i<5;i++)for(const t of[-5,5])addBox(.25,4.2,.25,P('#9aa1a6'),-14+i*7,2.1,t,g);addBox(30,.3,11,P('#c4202a'),0,4.35,0,g).userData.gecirgen=1;for(let i=0;i<6;i++)addBox(3,.9,1.4,P('#b88a52'),-12+i*4.8,.45,1.5,g);direkliLevha(g,'PAZAR',6,0,7.5,3.8)}
function seyyar(g,k){const a=new THREE.Group();g.add(a);addBox(1.6,.9,.9,P(k==='SIMIT'?'#c4202a':'#e0a10f'),0,.95,0,a);for(const s of[-1,1]){const w=addCyl(.32,.32,.08,12,P('#222'),s*.5,.32,.5,a);w.rotation.x=Math.PI/2;const w2=addCyl(.32,.32,.08,12,P('#222'),s*.5,.32,-.5,a);w2.rotation.x=Math.PI/2}
 const cm=new THREE.Mesh(new THREE.BoxGeometry(1.5,.75,.85),new THREE.MeshLambertMaterial({color:0xcfe3ee,transparent:true,opacity:.45}));cm.position.set(0,1.78,0);a.add(cm);
 if(k==='SIMIT'){const tg=new THREE.TorusGeometry(.13,.05,6,12);for(let i=0;i<8;i++){const s=new THREE.Mesh(tg,P('#b5651d'));s.position.set(-.55+(i%4)*.37,1.55+Math.floor(i/4)*.25,0);s.rotation.x=Math.PI/2;a.add(s)}}
 else{for(let i=0;i<6;i++){const s=addCyl(.06,.06,.35,6,P('#f3d35a'),-.5+i*.2,1.6,0,a);s.rotation.z=Math.PI/2}addBox(.6,.12,.6,P('#2a2a2a'),.4,1.48,0,a)}
 levha(a,k,1.4,0,2.45,.45);for(const s of[-1,1])addBox(.04,.5,.04,P('#aaa'),s*.6,2.25,.43,a);try{if(window.YASAM_KOYLU)YASAM_KOYLU(a,1.2,.6,Math.PI*.8)}catch(e){}}
/* ---------- yer seçimi ---------- */
const AYAK={LASTIK:[13,10,10],AKU:[13,10,10],TAMIR:[13,10,10],YIKAMA:[13,10,14],SANAYI:[16,48,10],DEPO:[24,34,22],ANTREPO:[24,34,30],FABRIKA:[24,40,26],DERI:[24,40,26],UNI:[24,40,46],
 CAYB:[16,22,14],KAFE:[13,9,12],MANAV:[11,7,5],FIRIN:[12,10,9],LOKANTA:[12,10,12],PAZAR:[15,31,12],NAKLIYAT:[16,20,18],SIMIT:[9,2.5,2],MISIR:[9,2.5,2]};
let DOLU=[];
function bosMu(x,z,r){if(getH(x,z)<1)return false;if(typeof siteMask==='function'&&siteMask(x,z)>.02)return false;if(typeof yardMask==='function'&&yardMask(x,z)>.02)return false;
 for(const t of(world.turbines||[]))if(Math.hypot(t.x-x,t.z-z)<r+40)return false;for(const c of(window.CAMILER||[]))if(Math.hypot(c.x-x,c.z-z)<(c.S||10)+r)return false;
 for(const e of(window.EVLER||[]))if(Math.hypot(e[0]-x,e[1]-z)<Math.max(e[2],e[3])*.6+r*.8)return false;for(const d of DOLU)if(Math.hypot(d[0]-x,d[1]-z)<d[2]+r)return false;
 for(const o of(window.YASAM&&YASAM.liste()||[]))if(Math.hypot(o.position.x-x,o.position.z-z)<r+6)return false;return true}
function tesisYakin(i){if(typeof PLAN==='undefined'||!PLAN)return false;const ds=ROADLEN/(NS-1);for(const k of[PLAN.ri,PLAN.ki,PLAN.zi,PLAN.mi])if(k!=null&&Math.abs(k-i)*ds<300)return true;
 if(typeof otoyolda==='function'&&otoyolda(i,40))return true;if(typeof CZ!=='undefined'&&CZ&&Math.abs(CZ.ci-i)*ds<250)return true;return i<80||i>NS-160}
function kur1(k,i,yan){const A=AYAK[k];const W=A[1],D=A[2];const r=Math.hypot(W,D)/2;const ds=ROADLEN/(NS-1);
 for(const ek of[0,4,8,14]){const off=yan*(A[0]+D/2+ek);for(const di of[0,12,-12,24,-24]){const j=Math.round(i+di/ds);if(j<2||j>NS-3||tesisYakin(j))continue;const p=sideAt(j,off);
  if(!bosMu(p.x,p.z,r))continue;const a=RS[Math.max(0,j-2)],b=RS[Math.min(NS-1,j+2)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  /* köşeler: yoldan en az 9 m, eğim az */let lo=1e9,hi=-1e9,ok=true;const nx=-yan*tz,nz=yan*tx;/* yoldan dışa */
  for(const[u,v]of[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2],[0,0]]){const x=p.x+tx*u-nx*v,z=p.z+tz*u-nz*v;if(getRD(x,z)<9){ok=false;break}const h=getH(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h)}
  if(!ok||hi-lo>(W>25?3.2:1.8))continue;
  const g=new THREE.Group();g.position.set(p.x,lo-.05,p.z);g.rotation.y=Math.atan2(-nx,-nz);g.userData.tur=k;ekle(g,j);
  if(hi-lo>.3){/* tesviye platformu: eğimli arazide işletme düz tabana oturur. Yanları kesme taş istinat duvarı, üstü beton avlu
     (16 Ara 2026 vitrin turu: tek renk gri kutu yandan dev bir beton blok gibi görünüyordu) */
   const yh=hi-lo+.4,t=new THREE.Mesh(new THREE.BoxGeometry(W+1,yh,D+1),[istinat(D+1,yh),istinat(D+1,yh),avlu(W+1,D+1),avlu(W+1,D+1),istinat(W+1,yh),istinat(W+1,yh)]);
   t.position.y=(hi-lo)/2-.15;t.receiveShadow=true;t.castShadow=true;g.add(t);
   const bas=new THREE.Mesh(new THREE.BoxGeometry(W+1.3,.22,D+1.3),P('#b9b3a6',{shininess:6}));bas.position.y=hi-lo+.16;bas.receiveShadow=true;g.add(bas);/* duvar başlığı (beton harpuşta) */
   g.userData.kot=hi-lo}
  const icg=new THREE.Group();icg.position.y=hi-lo>.3?hi-lo:0;g.add(icg);
  ({LASTIK:()=>atolye(icg,'LASTIK',0),AKU:()=>atolye(icg,'AKU',0),TAMIR:()=>atolye(icg,'TAMIR',0),YIKAMA:()=>atolye(icg,'YIKAMA',0),SANAYI:()=>sanayi(icg,0),DEPO:()=>depo(icg,'DEPO'),ANTREPO:()=>depo(icg,'ANTREPO'),
   FABRIKA:()=>fabrika(icg,'FABRIKA'),DERI:()=>fabrika(icg,'DERI'),UNI:()=>uni(icg),CAYB:()=>cayb(icg),KAFE:()=>kafe(icg),MANAV:()=>manav(icg),FIRIN:()=>dukkan(icg,'FIRIN'),LOKANTA:()=>dukkan(icg,'LOKANTA'),
   PAZAR:()=>pazar(icg),NAKLIYAT:()=>nakliyat(icg),SIMIT:()=>seyyar(icg,'SIMIT'),MISIR:()=>seyyar(icg,'MISIR')})[k]();
  g.traverse(o=>{if(o.isMesh&&!o.userData.gecirgen)o.castShadow=true});DOLU.push([p.x,p.z,r]);return true}}return false}
function kur(){for(const o of KUR)scene.remove(o);KUR=[];DOLU=[];if(typeof RS==='undefined'||!RS||!NS)return;const ds=ROADLEN/(NS-1);
 const GR=ROTA.yol(RG().rota);const PL=GR&&(GR.parca||(GR.poi!=null?[{ileri:GR.ileri,poi:GR.poi}]:[]));const gercek=[];
 /* 1) gerçek yerler */
 for(const PP of PL||[]){if(!PP.poi)continue;for(const s of PP.poi.split(';')){if(!s)continue;const[e,n,c]=s.split(',').map(Number);const p=PP.ileri(e,n);const i=yakinIdxG(p[0],p[1]);
  if(PL.length>1&&(i*ds<PP.s0-60||i*ds>PP.s1+60))continue;const a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];const cr=(b.x-a.x)*(p[1]-a.z)-(b.z-a.z)*(p[0]-a.x);
  /* sideAt'te +off sürüş yönünün sağı; işaretini sideAt'ten ölç */const sp=sideAt(i,10);const crs=(b.x-a.x)*(sp.z-a.z)-(b.z-a.z)*(sp.x-a.x);const yan=Math.sign(cr)===Math.sign(crs)?1:-1;
  gercek.push({k:KAT[c],i,yan})}}
 gercek.sort((a,b)=>a.i-b.i);let n=0;const son={};for(const q of gercek){if(n>=40)break;if(son[q.k]!=null&&Math.abs(son[q.k]-q.i)*ds<350)continue;if(kur1(q.k,q.i,q.yan)){son[q.k]=q.i;n++}}
 /* 2) haritada işaretlenmemiş kasabalar: KENT kesimlerinin girişi ve içi */
 const K=window.KENT;if(!K)return;const kes=[];let a0=-1;for(let i=0;i<NS;i++){if(K[i]&&a0<0)a0=i;if((!K[i]||i===NS-1)&&a0>=0){if(i-a0>90)kes.push([a0,i]);a0=-1}}
 let ek=0;const var_=(k,i)=>gercek.some(q=>q.k===k&&Math.abs(q.i-i)*ds<1500)||KUR.some(o=>Math.abs(yakinIdxG(o.position.x,o.position.z)-i)*ds<120);
 for(const[s,e]of kes){if(ek>=10)break;const uz=(e-s)*ds;const h=hash2(s,e);
  const gir=Math.max(2,s-Math.round(60/ds)),cik=Math.min(NS-3,e+Math.round(60/ds));
  if(!var_('SANAYI',gir)&&!var_('LASTIK',gir)){if(kur1(uz>900?'SANAYI':'LASTIK',gir,h>.5?1:-1))ek++}
  if(uz>500&&!var_('CAYB',s)){if(kur1('CAYB',Math.round((s+e)/2),h>.5?-1:1))ek++}
  if(!var_('MANAV',s)&&kur1(h>.4?'MANAV':'AKU',Math.round(s+(e-s)*.3),h>.5?1:-1))ek++;
  if(kur1(h>.5?'SIMIT':'MISIR',Math.round(s+(e-s)*.7),h>.5?-1:1))ek++;
  if(uz>700&&!var_('TAMIR',cik)&&kur1('TAMIR',cik,h>.5?-1:1))ek++}}
if(typeof window.parcaAdim==='function'){const _pa=window.parcaAdim;window.parcaAdim=function(ti){_pa(ti);for(const m of KUR){const i0=m.userData.parca;if(i0==null)continue;const v=ti>i0-700&&ti<i0+1200;if(m.visible!==v)m.visible=v}}}
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('kenar',e)}};
window.KENAR={kur,liste:()=>KUR};
})();
