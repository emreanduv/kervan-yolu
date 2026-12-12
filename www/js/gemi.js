/* Kervan Yolu · LİMANDAKİ GEMİ (Emre, 5 Aralık 2026: "tıpkı deneyimlemiş bir oyuncu yorumundaki gibi daha gerçekçi").
   Kaynak: Emre'nin İstanbul Boğazı'nda çektiği kanat ve kule gemileri (Mac: Belgeler/Sosyal-Tanitim/Gercek-Goruntuler, katalog evren/PAZARLAMA.md).
   Rüzgâr türbini parçaları konteyner gemisiyle değil, güverte vinçli genel yük (çok amaçlı) gemisiyle gelir:
   - gövde mavi, lacivert ya da siyah; su hattının altı kırmızı; kıçta beyaz yaşam mahalli ve köprüüstü, baca; baş yuvarlak.
   - kanatlar güvertede çelik çerçevelerde, üç sıra yan yana, üç kat üst üste; kökler kıç tarafta (köprüye yakın), uçlar başa doğru.
     Kök çerçevesi mavi, uç çerçevesi açık gri; katlar arasında takoz.
   - kule parçaları güvertede yatık, eyerlerin üstünde; nasel, göbek ve kasalar ahşap takozlarla sıralanmış.
   - iki güverte vinci denize bakan bordada, bomları yatırılmış (seyirde böyle durur), ve geminin iki ucunda römorkör.
   Yük gemide gerçekten durur: tahliyede liman vinci en üstteki rıhtım tarafı parçayı (o yükün kendisi) alır, gemide o yer boşalır.
   Gemi adları evrenin ortak karakterlerinden (TULPAR, BOZBÖRÜ, DEDE KORKUT); gerçek gemi ya da şirket adı yazılmaz (HUKUK.md).
   Gemi suyun üstünde, kimse sürmez; güvertedeki yük katı dünya ızgarasına girmez (gecirgen), boşlukları tasarımla ayarlıdır. */
(function(){
const X0=-88,Y0=-1.4,BEAM=21,DECK=7;   // gemi merkezi x (rıhtım kenarı -75), güverte yerel yüksekliği; rıhtım tarafı +x
const LIV=[{ad:'TULPAR',govde:'#1f5fa8'},{ad:'BOZBÖRÜ',govde:'#1b2840'},{ad:'DEDE KORKUT',govde:'#1d1f24'}];
let G0=null,YIG={},SLOT={},AKTIF=null,HAVUZ=null;
const mat=(c,o)=>P(c,Object.assign({shininess:30},o||{}));
function yaz(par,metin,w,h,x,y,z,ry,renk){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const q=c.getContext('2d');
 q.fillStyle=renk||'#f2f4f5';q.font='600 '+Math.round(c.height*.7)+'px "Barlow Condensed",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(metin,c.width/2,c.height*.55);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;m.userData.gecirgen=1;par.add(m);return m}
function govde(g,renk){// üstten bakışta tekne biçimi: kıç düz, baş yuvarlanarak sivrilir; iki parça (kırmızı alt, renkli üst)
 const s=new THREE.Shape(),b=BEAM/2;s.moveTo(-b,60);s.lineTo(b,60);s.lineTo(b,-44);s.bezierCurveTo(b,-58,b*.45,-66,0,-68);s.bezierCurveTo(-b*.45,-66,-b,-58,-b,-44);s.lineTo(-b,60);
 const parca=(y0,y1,m)=>{const geo=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.translate(0,y0,0);const me=new THREE.Mesh(geo,m);me.castShadow=me.receiveShadow=true;g.add(me);return me};
 parca(-4,.8,mat('#8c2a22'));parca(.8,DECK,mat(renk,{shininess:45}));
 addBox(BEAM-1.2,.3,118,mat('#4b5450'),0,DECK+.15,-4,g);// güverte
 for(const sd of[-1,1]){addBox(.25,1.2,108,mat(renk),sd*(b-.15),DECK+.6,-6,g);addBox(.12,.12,108,MAT.white,sd*(b-.15),DECK+1.25,-6,g)}// küpeşte
 addBox(BEAM-2,.1,.4,MAT.white,0,DECK+.01,-62,g)}
let PENC=null;function pencereDoku(){// beyaz çelik cephe: panel çizgileri ve sıra sıra çerçeveli lomboz/pencere
 if(PENC)return PENC;const c=document.createElement('canvas');c.width=256;c.height=128;const q=c.getContext('2d');
 q.fillStyle='#eef0ee';q.fillRect(0,0,256,128);q.fillStyle='rgba(0,0,0,.05)';for(let x=0;x<256;x+=32)q.fillRect(x,0,1,128);q.fillRect(0,0,256,3);q.fillStyle='rgba(0,0,0,.08)';q.fillRect(0,122,256,6);
 for(let x=8;x<256;x+=32){q.fillStyle='#9aa3a8';q.fillRect(x-1,41,19,29);const gr=q.createLinearGradient(0,42,0,69);gr.addColorStop(0,'#3d5e78');gr.addColorStop(.5,'#1b2c3c');gr.addColorStop(1,'#253a4e');q.fillStyle=gr;q.fillRect(x,42,17,27);q.fillStyle='rgba(255,255,255,.18)';q.fillRect(x+2,44,5,23);}
 q.fillStyle='rgba(120,70,30,.08)';for(let x=12;x<256;x+=32)q.fillRect(x,70,4,40);// pas izi, hafif
 PENC=new THREE.CanvasTexture(c);PENC.wrapS=THREE.RepeatWrapping;return PENC}
function cephe(w,h,d,x,y,z,g){// pencereli dört yüz, tavanı düz beyaz
 const t=pencereDoku(),mk=r=>{const tx=t.clone();tx.needsUpdate=true;tx.wrapS=THREE.RepeatWrapping;tx.repeat.set(r,1);return P('#ffffff',{map:tx,shininess:35})};
 const yan=mk(Math.max(1,Math.round(d/2.4))),on=mk(Math.max(1,Math.round(w/2.4))),ust=MAT.white;
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[yan,yan,ust,ust,on,on]);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
function korkuluk(w,d,x,y,z,g,acik){// güverte kenarında üç telli korkuluk (arka yüz açık bırakılabilir)
 const m=MAT.white;for(const k of[.45,.9]){addBox(w,.05,.05,m,x,y+k,z-d/2,g);if(!acik)addBox(w,.05,.05,m,x,y+k,z+d/2,g);for(const sd of[-1,1])addBox(.05,.05,d,m,x+sd*w/2,y+k,z,g)}
 for(let i=0;i<=Math.round(w/1.5);i++)addBox(.05,.9,.05,m,x-w/2+i*w/Math.round(w/1.5),y+.45,z-d/2,g)}
function koprustu(g){const z=-52,w=17;// kıçta yaşam mahalli: kademeli dört güverte, eğik camlı köprüüstü ve kanatları, oval baca, radar direği, kapalı filikalar (G137)
 const gri=mat('#8e9692'),H=2.7;
 for(let k=0;k<4;k++){const ww=w-k*.9,dd=13-k*1.1,zz=z+k*.45,y0=DECK+k*H;
  cephe(ww,H,dd,0,y0+H/2,zz,g);addBox(ww+1.4,.18,dd+1.2,gri,0,y0+H+.09,zz,g);// üst güverte döşemesi taşar (yürüme yolu)
  korkuluk(ww+1.3,dd+1.1,0,y0+H+.18,zz,g,k<3)}
 const yb=DECK+4*H+.18,zb=z+1.6;// köprüüstü
 cephe(w-3.2,2.9,7.4,0,yb+1.45,zb,g);
 const cam=new THREE.Mesh(new THREE.PlaneGeometry(w-3.4,1.6),MAT.glass);cam.position.set(0,yb+1.75,zb+3.75);cam.rotation.x=.16;g.add(cam);// öne (yüke ve başa) bakan, dışa eğik ön camlar
 for(let i=0;i<8;i++)addBox(.08,1.6,.08,MAT.white,-(w-3.4)/2+i*(w-3.4)/7,yb+1.75,zb+3.8,g);
 addBox(BEAM+.6,.2,3.2,gri,0,yb+.1,zb+2.1,g);korkuluk(BEAM+.5,3.1,0,yb+.2,zb+2.1,g,true);// köprü kanatları bordaya kadar
 for(const sd of[-1,1]){addBox(1.6,1.2,1.8,MAT.white,sd*(BEAM/2-.6),yb+.8,zb+2.6,g);addBox(1.62,.5,1.82,MAT.glass,sd*(BEAM/2-.6),yb+1.1,zb+2.6,g)}
 addBox(w-2.4,.3,8.2,mat('#e3e6e4'),0,yb+3.05,zb,g);// köprü tavanı (güneş siperi)
 // radar direği: üç ayaklı direk, kol, iki radar anteni, seyir fenerleri
 const md=new THREE.Group();md.position.set(0,yb+3.2,zb-1.4);g.add(md);
 addCyl(.16,.2,5.5,8,MAT.white,0,2.75,0,md);for(const sd of[-1,1]){const a=addCyl(.08,.1,4.2,6,MAT.white,sd*1.1,1.9,.6,md);a.rotation.z=sd*.28}
 addBox(5.2,.14,.14,MAT.white,0,4.4,0,md);for(const sd of[-1,1]){addBox(3.2,.12,.35,MAT.dark,sd*1.6,4.75,0,md);addBox(.25,.35,.25,MAT.dark,sd*1.6,4.55,0,md)}
 addCyl(.12,.12,.25,8,MAT.white,0,5.6,0,md);
 // baca: oval, kıça doğru hafif yatık, kırmızı gövde, siyah ağız, iki egzoz borusu
 const bc=new THREE.Mesh(new THREE.CylinderGeometry(1.75,2.15,7.5,24),mat('#c7362b',{shininess:50}));bc.scale.set(1,1,1.55);bc.position.set(0,DECK+4*H+3.6,z-2.6);bc.rotation.x=.08;bc.castShadow=true;g.add(bc);
 const ag=new THREE.Mesh(new THREE.CylinderGeometry(1.78,1.78,1.1,24),MAT.dark);ag.scale.set(1,1,1.55);ag.position.set(0,DECK+4*H+7.2,z-2.9);ag.rotation.x=.08;g.add(ag);
 for(const sd of[-.6,.6])addCyl(.28,.28,1.6,10,mat('#3a3c3e'),sd,DECK+4*H+8.1,z-3.0,g);
 
 // kapalı filikalar (turuncu, beyaz kapak) mataforalarında, iki bordada
 for(const sd of[-1,1]){const fl=new THREE.Group();fl.position.set(sd*(w/2+1.3),DECK+2*H+1.3,z-.5);g.add(fl);
  const gv=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),mat('#ff6a13',{shininess:60}));gv.scale.set(1.15,.75,3.6);gv.castShadow=true;fl.add(gv);
  const kp=new THREE.Mesh(new THREE.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI/2),MAT.white);kp.scale.set(1.05,.65,3.2);kp.position.y=.2;fl.add(kp);
  for(const zz of[-2.3,2.3]){addBox(.18,2.6,.18,gri,-sd*.9,.6,zz,fl);addBox(1.4,.16,.16,gri,-sd*.3,1.85,zz,fl)}}}
function guverteVinci(g,z,yon){// denize bakan bordada (-x) güverte vinci; bom seyir hâlinde yatırılmış, desteğine oturur
 const x=-BEAM/2+2.6,m=mat('#cfd2cf'),md=mat('#9ea3a0');addCyl(1.5,1.7,12,16,m,x,DECK+6,z,g);addBox(4.2,3.4,4.6,m,x,DECK+13.5,z,g);addBox(1.8,1.6,1.4,MAT.glass,x+1.2,DECK+13.9,z-2.3,g);
 const bm=new THREE.Group();bm.position.set(x,DECK+14.5,z);bm.rotation.x=yon*.06;g.add(bm);addBox(1.1,1.1,30,md,0,0,yon*15,bm);addBox(.4,.4,30,m,0,.75,yon*15,bm);
 addBox(.7,5,.7,md,x,DECK+2.5+11.8-2.5,z+yon*27,g)}// bom desteği
function romorkor(z,ry){const r=new THREE.Group();r.position.set(X0-BEAM/2-6,Y0+.6,z);r.rotation.y=ry;scene.add(r);
 addBox(8,2.4,23,mat('#c7362b'),0,0,0,r);addBox(8.2,.6,23.2,MAT.dark,0,-1.5,0,r);addBox(8.1,.5,23.1,mat('#2a2c2e'),0,1.35,0,r);
 addBox(5,2.6,7,MAT.white,0,2.9,-2,r);addBox(4.4,2,3.6,MAT.white,0,5.2,-2.6,r);addBox(4.5,.8,3.7,MAT.glass,0,5.6,-2.6,r);addCyl(.12,.12,4,6,MAT.white,0,7.6,-2.6,r);
 for(let k=-3;k<=3;k++)for(const sd of[-1,1])addCyl(.55,.55,.7,10,MAT.dark,sd*4.1,.3,k*3,r);return r}
// --- güverte yükü: oyundaki yükün kendisinin kopyaları (ayrı geometri: bölge silinince dorsedeki asıl yük bozulmasın)
function kopya(t){const o=CARGO[t];if(!o)return null;const c=o.clone(true);c.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();m.castShadow=true;m.receiveShadow=true}m.userData.gecirgen=1});
 c.visible=true;if(o.straps){const i=o.children.indexOf(o.straps);if(i>=0&&c.children[i])c.children[i].visible=false}c.rotation.copy(o.rotation);return c}
function yerelKutu(c){const B=new THREE.Box3(),inv=new THREE.Matrix4();c.updateWorldMatrix(true,true);inv.copy(c.matrixWorld).invert();const m=new THREE.Matrix4();
 c.traverse(o=>{if(!o.isMesh)return;let q=o,ok=true;while(q&&q!==c){if(!q.visible){ok=false;break}q=q.parent}if(!ok)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();B.union(o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld)))});return B}
function koy(par,c,lb,x,y,z){// c'nin yerel kutusunun alt-orta noktası (x,y,z)'ye otursun (gemi yerelinde)
 c.position.set(x-(lb.min.x+lb.max.x)/2,y-lb.min.y,z-lb.min.z);par.add(c);return c}
const KAT=.45;
function cerceve(par,x,w,y0,y1,z,renk,ust){const m=mat(renk,{shininess:40}),k=w/2+.8;for(const sd of[-1,1])addBox(.35,y1-y0,.6,m,x+sd*k,(y0+y1)/2,z,par);
 for(let y=y0;y<y1-.5;y+=(y1-y0)/3)addBox(2*k,.3,.6,m,x,y+.15,z,par);if(ust)addBox(2*k,.3,.6,m,x,y1,z,par)}
function yiginKur(t){const g=new THREE.Group();g.visible=false;G0.add(g);const ornek=kopya(t);if(!ornek)return null;const lb=yerelKutu(ornek);const w=lb.max.x-lb.min.x,h=lb.max.y-lb.min.y,L=lb.max.z-lb.min.z;
 const d=DECK+.3;let cols,kat,boy,z0;
 if(t==='kanat'){cols=[-6.4,0,6.4].filter(x=>Math.abs(x)+w/2<BEAM/2-.8);kat=3;boy=[0];z0=-34}
 else if(t==='kule'){cols=[-6.2,0,6.2].filter(x=>Math.abs(x)+w/2<BEAM/2-.6);kat=1;boy=[];for(let z=-34;z+L<56;z+=L+2.5)boy.push(z-(-34));z0=-34}
 else{cols=[-5,5].filter(x=>Math.abs(x)+w/2<BEAM/2-.6);if(!cols.length)cols=[0];kat=t==='konteyner'?3:1;boy=[];for(let z=-34;z+L<56;z+=L+2)boy.push(z-(-34));z0=-34}
 const xq=Math.max(...cols);let n=0;
 for(const x of cols)for(let k=0;k<kat;k++)for(const dz of boy){const y=d+.25+k*(h+KAT),z=z0+dz;
  if(t==='kanat'||t==='kule'||t==='konteyner'||k===0)addBox(w*.9,.25,.5,mat('#8a6a43'),x,y-.12,z+L*.12,g),addBox(w*.9,.25,.5,mat('#8a6a43'),x,y-.12,z+L*.78,g);// takoz / eyer
  const c=n===0?ornek:kopya(t);n++;koy(g,c,lb,x,y,z);
  if(x===xq&&k===kat-1&&dz===boy[0]){c.userData.slot=1;SLOT[t]={o:c,lb,x,y,z}}}
 if(t==='kanat')for(const x of cols){const y1=d+kat*(h+KAT)-KAT,acik=x===xq;cerceve(g,x,w,d,y1+(acik?0:.3),z0+1,'#2a63b8',!acik);cerceve(g,x,w*.8,d,y1-h*.35,z0+L*.7,'#aab2b8',!acik)}
 YIG[t]=g;return g}
window.GEMI={
 kur(){const reg=typeof REG!=='undefined'?REG:'';let hs=0;for(const ch of String(reg))hs=(hs*31+ch.charCodeAt(0))>>>0;const lv=LIV[hs%LIV.length];
  G0=new THREE.Group();G0.position.set(X0,Y0,0);scene.add(G0);YIG={};SLOT={};AKTIF=null;
  govde(G0,lv.govde);koprustu(G0);guverteVinci(G0,-40,1);guverteVinci(G0,58,-1);
  for(const sd of[-1,1]){yaz(G0,lv.ad,11,2.2,sd*(BEAM/2+.05),DECK-1.6,48,sd*Math.PI/2);yaz(G0,lv.ad,9,1.8,sd*(BEAM/2+.05),DECK-1.3,-55,sd*Math.PI/2)}
  yaz(G0,lv.ad,8,1.6,0,DECK-1.2,60.06,0);yaz(G0,'İSTANBUL',7,1.2,0,DECK-3,60.06,0);
  romorkor(64,-.25);romorkor(-70,.2);GEMI.ad=lv.ad;
  /* liman havuzu: gemi suda yüzer. Kıyı karosu limanın altına su koymadıysa (Karadeniz'de deniz tabanı açıkta kalıyordu) rıhtım önüne yalnız havuz kadar su */
  if(world.water){HAVUZ=new THREE.Mesh(new THREE.PlaneGeometry(86,300),world.water.material);HAVUZ.rotation.x=-Math.PI/2;HAVUZ.position.set(-118,world.water.position.y,0);HAVUZ.userData.su=1;HAVUZ.renderOrder=1;HAVUZ.visible=false;scene.add(HAVUZ)}
  return G0},
 yukle(t){if(!G0||typeof CARGO!=='object')return;if(HAVUZ){let var_=false;const B=new THREE.Box3();scene.traverse(o=>{if(var_||o===HAVUZ||!o.isMesh||!o.userData.su||!o.visible)return;B.setFromObject(o);if(B.min.x<-90&&B.max.x>-90&&B.min.z<0&&B.max.z>0)var_=true});HAVUZ.visible=!var_}if(!CARGO[t])t='kanat';if(!YIG[t])yiginKur(t);for(const k in YIG)YIG[k].visible=k===t;AKTIF=t;const S=SLOT[t];if(S)S.o.visible=true},
 /* tahliye: bu yükün gemideki yeri (dünya kutusu); al() onu gemiden kaldırır */
 slot(t){const S=SLOT[t];if(!S||AKTIF!==t)return null;S.o.updateWorldMatrix(true,true);const B=yerelKutu(S.o).applyMatrix4(S.o.matrixWorld);return B},
 al(t){const S=SLOT[t];if(S)S.o.visible=false},
 grup:()=>G0,yigin:()=>YIG};
})();
