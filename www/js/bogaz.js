/* Kervan Yolu · BOĞAZ GEÇİŞİ (1.3.1; Emre'nin İstanbul Boğazı'nda çektiği kanat gemisi fotoğrafı, 5 Aralık 2026).
   Avrupa'dan gelen rüzgâr türbini parçaları Karadeniz ve Marmara limanlarına boğazlardan geçerek gelir:
   - Trabzon ve Samsun (karadeniz, sivas): Çanakkale Boğazı, Marmara, İstanbul Boğazı. Sahnede İstanbul Boğazı:
     Kız Kulesi, Galata Kulesi, tepelerde camiler, iki yakada evler, asma köprü; gemi köprünün altından Karadeniz'e çıkar.
   - Bandırma, Derince, Tekirdağ, Karabiga (marmara, bolu, trakya, canakkale): Çanakkale Boğazı. Sahnede Kilitbahir Kalesi,
     Çimenlik Kalesi, Gelibolu yamaçlarında çam ormanı, Şehitler Abidesi, kırmızı kuleli asma köprü (1915); gemi Marmara'ya girer.
   - Ege, Hatay, Kapadokya limanlarına gemi açık denizden gelir; sahne yok.
   Gemi limandaki gemidir (js/gemi.js, o seferin yükü güvertede). Sefer başına bir kez, ithal yükün tahliyesinden önce, ≈13 sn; dokununca geçilir.
   Yapılar yer ve biçimce gerçeğe uygun, ölçek sinema için sıkıştırılmış; ad, marka, yazı yok (HUKUK.md). Denetimlerde (navigator.webdriver) çıkmaz. */
(function(){
const ISTANBUL=['karadeniz','sivas'],CANAKKALE=['marmara','bolu','trakya','canakkale'];
const M=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:12},o||{}));
const ML=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
let S=null; // {sc,cam,t,tur,gemi,...}
function gurultu(x,z){return Math.sin(x*.0031+z*.0017)*.5+Math.sin(x*.0093-z*.0061)*.28+Math.sin(x*.021+z*.017)*.14+Math.sin(z*.043-x*.031)*.08}
/* kıyı çizgisi ve arazi: boğaz z ekseni boyunca; yan=-1 Avrupa (batı), +1 Asya (doğu) */
function kiyi(yan,z,A){return yan*(A.W/2+A.kv*Math.sin(z/A.kl+yan*1.3)+A.kv*.45*Math.sin(z/(A.kl*.37)+yan))}
function yukseklik(yan,x,z,A){const d=(x-kiyi(yan,z,A))*yan;if(d<0)return -6;const h=A.H*(1-Math.exp(-d/A.dik))*(.75+.35*gurultu(x,z));return Math.min(h,A.H*1.2)+Math.min(d,6)*.4}
function arazi(sc,yan,A,renk){const L=A.L,U=1800,nx=60,nz=140;const g=new THREE.PlaneGeometry(U,L,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3);const c=new THREE.Color();
 for(let i=0;i<p.count;i++){const u=(p.getX(i)+U/2)/U,z=p.getZ(i);const x=kiyi(yan,z,A)+yan*(u*U-12);const y=yukseklik(yan,x,z,A);p.setXYZ(i,x,y,z);
  const d=(x-kiyi(yan,z,A))*yan;if(d<14)c.set('#b9ad94');else c.set(renk[0]).lerp(c.clone().set(renk[1]),Math.min(1,Math.max(0,(y/A.H)*.8+gurultu(z,x)*.25)));col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,ML('#ffffff',{vertexColors:true}));m.receiveShadow=true;sc.add(m);return m}
/* evler: apartman kutuları + kiremit çatılar; gece pencere ışıkları */
function evler(sc,yan,A,n,gece,opt){const kut=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M('#ffffff'),n),cat=new THREE.InstancedMesh(new THREE.ConeGeometry(.74,1,4,1),M('#a5482f'),n);
 const pen=gece?new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffd58a,side:THREE.DoubleSide}),n*2):null;
 const o=new THREE.Object3D(),c=new THREE.Color(),RE=opt.renk||['#efe7d6','#e8dcc3','#f4efe6','#d9c3a5','#e9d6cf','#cfd6d9','#f1e2b8'];let k=0,kp=0,dene=0;
 while(k<n&&dene<n*12){dene++;const z=(Math.random()-.5)*A.L*.92+(opt.z0||0),d=opt.dmin+Math.random()*(opt.dmax-opt.dmin);const x=kiyi(yan,z,A)+yan*d;const y=yukseklik(yan,x,z,A);if(y<2||y>A.H*opt.hmax)continue;
  if(opt.bos&&opt.bos(x,z))continue;const w=opt.w[0]+Math.random()*(opt.w[1]-opt.w[0]),h=opt.h[0]+Math.random()*(opt.h[1]-opt.h[0]),dd=w*(.7+Math.random()*.6),ry=Math.random()*.5-.25+(yan<0?0:Math.PI);
  o.position.set(x,y+h/2-1.5,z);o.rotation.set(0,ry,0);o.scale.set(w,h,dd);o.updateMatrix();kut.setMatrixAt(k,o.matrix);c.set(RE[(Math.random()*RE.length)|0]);kut.setColorAt(k,c);
  o.position.y=y+h-1.5+1.6;o.rotation.y=ry+Math.PI/4;o.scale.set(w*1.02,3.2,dd*1.02);o.updateMatrix();cat.setMatrixAt(k,o.matrix);c.set(Math.random()<.85?'#a5482f':'#7d756c');cat.setColorAt(k,c);
  if(pen&&Math.random()<.8){let nx=Math.cos(ry),nz=-Math.sin(ry);if(nx*-yan<0){nx=-nx;nz=-nz}for(let j=0;j<2&&kp<n*2;j++){o.position.set(x+nx*(w/2+.08),y-1.5+h*(.25+j*.35+Math.random()*.15),z+nz*(w/2+.08));o.rotation.set(0,ry+Math.PI/2,0);o.scale.set(dd*.7,h*.1,1);o.updateMatrix();pen.setMatrixAt(kp++,o.matrix)}}
  k++}
 kut.count=k;cat.count=k;kut.instanceColor.needsUpdate=true;cat.instanceColor.needsUpdate=true;kut.castShadow=true;kut.receiveShadow=true;sc.add(kut,cat);if(pen){pen.count=kp;sc.add(pen)}}
function agaclar(sc,yan,A,n,opt){const g=opt.cam?new THREE.ConeGeometry(1,2.6,7):new THREE.IcosahedronGeometry(1,0);const im=new THREE.InstancedMesh(g,ML('#ffffff'),n);const o=new THREE.Object3D(),c=new THREE.Color();let k=0,d0=0;
 while(k<n&&d0<n*8){d0++;const z=(Math.random()-.5)*A.L*.95,d=opt.dmin+Math.random()*(opt.dmax-opt.dmin),x=kiyi(yan,z,A)+yan*d,y=yukseklik(yan,x,z,A);if(y<3)continue;if(opt.bos&&opt.bos(x,z))continue;
  const s=opt.s*(.7+Math.random()*.6);o.position.set(x,y+s*(opt.cam?1.1:.8),z);o.scale.set(s,s*(opt.cam?1.2:.9),s);o.rotation.y=Math.random()*6;o.updateMatrix();im.setMatrixAt(k,o.matrix);c.set(opt.renk[(Math.random()*opt.renk.length)|0]);im.setColorAt(k,c);k++}
 im.count=k;im.instanceColor.needsUpdate=true;im.castShadow=true;sc.add(im)}
/* su: dalga dokusu kayar, güneşte parıldar */
function su(sc,gece,renk){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),id=q.createImageData(256,256);
 const h=(x,y)=>Math.sin((x+y*.3)/256*Math.PI*2*6)*.5+Math.sin((x*.7-y)/256*Math.PI*2*9)*.35+Math.sin((x*1.3+y*1.7)/256*Math.PI*2*15)*.15;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1);const i=(y*256+x)*4;id.data[i]=128+dx*90;id.data[i+1]=128+dy*90;id.data[i+2]=255;id.data[i+3]=255}
 q.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(70,140);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,18000),M(renk,{normalMap:t,normalScale:new THREE.Vector2(.32,.32),emissive:new THREE.Color(renk).multiplyScalar(.35),shininess:gece?60:110,specular:gece?0x223344:0xfff2d8}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;sc.add(m);return t}
/* gök: dikey renk geçişi */
function gok(sc,ust,ufuk,gunes){const c=document.createElement('canvas');c.width=4;c.height=256;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,256);gr.addColorStop(0,ust);gr.addColorStop(.62,ufuk);gr.addColorStop(1,ufuk);q.fillStyle=gr;q.fillRect(0,0,4,256);
 const m=new THREE.Mesh(new THREE.SphereGeometry(11000,24,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false}));sc.add(m);
 if(gunes){const g=new THREE.Mesh(new THREE.SphereGeometry(260,16,12),new THREE.MeshBasicMaterial({color:gunes,fog:false}));g.position.set(-5200,1300,5400);sc.add(g)}return m}
/* asma köprü: iki kule, tabliye, ana kablolar, askılar */
function kopru(sc,X,Zk,tab,kh,renkKule,renkTab,gece,kuleSuda){const g=new THREE.Group();g.position.z=Zk;sc.add(g);const mk=M(renkKule,{shininess:40}),mt=M(renkTab,{shininess:30});
 const kuleTepe=[];for(const s of[-1,1]){const x=s*X,taban=kuleSuda?-2:0;for(const b of[-1,1]){const ay=new THREE.Mesh(new THREE.BoxGeometry(kh*.045,kh,kh*.06),mk);ay.position.set(x,taban+kh/2,b*20);ay.castShadow=true;g.add(ay)}
  for(const f of[.32,.62,.97]){const k=new THREE.Mesh(new THREE.BoxGeometry(kh*.05,kh*.035,44),mk);k.position.set(x,taban+kh*f,0);g.add(k)}
  if(kuleSuda){const ks=new THREE.Mesh(new THREE.CylinderGeometry(34,38,14,20),M('#8d8a84'));ks.position.set(x,-4,0);g.add(ks)}kuleTepe.push(new THREE.Vector3(x,taban+kh,0))}
 const T=new THREE.Mesh(new THREE.BoxGeometry(X*2+900,4.5,34),mt);T.position.y=tab;T.castShadow=true;g.add(T);const alt=new THREE.Mesh(new THREE.BoxGeometry(X*2+900,1.2,30),M('#3a3f44'));alt.position.y=tab-2.8;g.add(alt);
 const km=M(gece?'#f3f6ff':'#d8dde2',{shininess:60,emissive:gece?0x223a66:0});const as=[];
 for(const b of[-1,1]){const pts=[];for(let i=0;i<=60;i++){const u=i/60,x=-X+u*2*X;const y=tab+3+(kh-tab-3)*Math.pow(2*u-1,2);pts.push(new THREE.Vector3(x,y,b*20))}
  const yan=s=>{const a=kuleTepe[s<0?0:1];return[new THREE.Vector3(a.x+s*450,tab+2,b*20),new THREE.Vector3(a.x+s*220,tab+(kh-tab)*.35,b*20),new THREE.Vector3(a.x,a.y,b*20)]};
  const tum=[...yan(-1),...pts.slice(1,-1),...yan(1).reverse()];const kb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tum),160,kh*.006+.6,6),km);g.add(kb);
  for(let i=1;i<60;i+=1){const p=pts[i];as.push(p.x,p.y,p.z,p.x,tab+2,p.z)}}
 const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute(as,3));g.add(new THREE.LineSegments(ag,new THREE.LineBasicMaterial({color:gece?0x9fb8ff:0xc4cad0,transparent:true,opacity:.8})));
 if(gece){const isk=new THREE.Mesh(new THREE.BoxGeometry(X*2+900,.6,35),new THREE.MeshBasicMaterial({color:0x6fa0ff}));isk.position.y=tab-3.6;g.add(isk)}return g}
function kule(sc,x,y,z,r,h,renk,kap){const g=new THREE.Group();g.position.set(x,y,z);sc.add(g);const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.12,h,18),M(renk));t.position.y=h/2;t.castShadow=true;g.add(t);
 const k=new THREE.Mesh(new THREE.CylinderGeometry(r*1.08,r*1.08,h*.12,18),M('#cbbd9f'));k.position.y=h*.86;g.add(k);for(let i=0;i<12;i++){const a=i/12*Math.PI*2,p=new THREE.Mesh(new THREE.BoxGeometry(r*.28,h*.08,.4),M('#3b3f46'));p.position.set(Math.cos(a)*r*1.09,h*.86,Math.sin(a)*r*1.09);p.rotation.y=-a+Math.PI/2;g.add(p)}
 const c=new THREE.Mesh(new THREE.ConeGeometry(r*1.15,kap,18),M('#5d6b73',{shininess:50}));c.position.y=h+kap/2;g.add(c);return g}
function cami(sc,x,y,z,s,minare){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);sc.add(g);const ta=M('#cfc8bb'),ku=M('#6f7a80',{shininess:45});
 const b=new THREE.Mesh(new THREE.BoxGeometry(34,16,34),ta);b.position.y=8;g.add(b);const kas=new THREE.Mesh(new THREE.CylinderGeometry(14,14,6,16),ta);kas.position.y=19;g.add(kas);
 const k=new THREE.Mesh(new THREE.SphereGeometry(14,20,10,0,Math.PI*2,0,Math.PI/2),ku);k.position.y=22;g.add(k);const al=new THREE.Mesh(new THREE.CylinderGeometry(.4,1.2,4,8),ku);al.position.y=37;g.add(al);
 for(const [dx,dz]of[[17,0],[-17,0],[0,17],[0,-17]]){const y2=new THREE.Mesh(new THREE.SphereGeometry(8,14,8,0,Math.PI*2,0,Math.PI/2),ku);y2.position.set(dx*.9,16,dz*.9);g.add(y2)}
 const ms=minare===4?[[22,22],[-22,22],[22,-22],[-22,-22]]:[[22,22],[-22,-22]];for(const[mx,mz]of ms){const m=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.9,58,10),ta);m.position.set(mx,29,mz);g.add(m);
  for(const f of[.62,.82]){const s2=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,1,10),ta);s2.position.set(mx,58*f,mz);g.add(s2)}const kk=new THREE.Mesh(new THREE.ConeGeometry(1.8,9,10),ku);kk.position.set(mx,62.5,mz);g.add(kk)}return g}
function kizKulesi(sc,x,z){const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);const ad=new THREE.Mesh(new THREE.CylinderGeometry(24,28,5,14),M('#8f8a80'));ad.position.y=1;g.add(ad);
 const bin=new THREE.Mesh(new THREE.BoxGeometry(26,9,16),M('#f1ece2'));bin.position.y=8;g.add(bin);const ca=new THREE.Mesh(new THREE.BoxGeometry(27,1.5,17),M('#6b7479'));ca.position.y=13;g.add(ca);
 kule(sc,x+6,3,z,4.2,24,'#f1ece2',9);return g}
function kale(sc,x,y,z,s,uclu){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);sc.add(g);const ta=M('#c9b99a');
 if(uclu){for(let i=0;i<3;i++){const a=i/3*Math.PI*2,c=new THREE.Mesh(new THREE.CylinderGeometry(16,16,14,18,1,true),ta);c.material.side=THREE.DoubleSide;c.position.set(Math.cos(a)*12,7,Math.sin(a)*12);g.add(c)}
  const ic=new THREE.Mesh(new THREE.BoxGeometry(14,30,14),ta);ic.position.y=15;g.add(ic);const k=new THREE.Mesh(new THREE.BoxGeometry(16,2,16),M('#a8987a'));k.position.y=30;g.add(k)}
 else{const d=new THREE.Mesh(new THREE.BoxGeometry(44,12,44),ta);d.position.y=6;g.add(d);for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(5,5,16,12),ta);t.position.set(a*22,8,b*22);g.add(t)}
  const ic=new THREE.Mesh(new THREE.BoxGeometry(16,20,16),ta);ic.position.y=10;g.add(ic)}return g}
function abide(sc,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);sc.add(g);const ta=M('#d6d2ca');for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const s=new THREE.Mesh(new THREE.BoxGeometry(6,41,6),ta);s.position.set(a*9.5,20.5,b*9.5);g.add(s)}
 const ust=new THREE.Mesh(new THREE.BoxGeometry(25,4,25),ta);ust.position.y=43;g.add(ust);const tb=new THREE.Mesh(new THREE.BoxGeometry(40,3,40),M('#b9b4aa'));tb.position.y=1.5;g.add(tb);return g}
function vapur(sc,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);const gv=new THREE.Mesh(new THREE.BoxGeometry(11,4,44),M('#f4f4f2'));gv.position.y=1.6;g.add(gv);
 const al=new THREE.Mesh(new THREE.BoxGeometry(11.2,1.2,44.2),M('#2b2f36'));al.position.y=-.1;g.add(al);const ust=new THREE.Mesh(new THREE.BoxGeometry(9,3,30),M('#f4f4f2'));ust.position.y=5;g.add(ust);
 const bc=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.6,5,10),M('#e9b62a'));bc.position.y=8.5;g.add(bc);const pc=new THREE.Mesh(new THREE.BoxGeometry(9.2,1,30.2),M('#2b3a4a'));pc.position.y=5;g.add(pc);return g}
function marti(sc){const g=new THREE.Group();const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-1.6,.4,-.3,-.2,0,.4, 0,0,0,1.6,.4,-.3,.2,0,.4],3));geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xf4f4f4,side:THREE.DoubleSide}));g.add(m);sc.add(g);return g}
/* ---------- sahne ---------- */
const GUN={sabah:{ust:'#6fa8dc',ufuk:'#f3d9b8',su:'#3a7088',sc:0xfff0d6,si:1.25,hm:0x9fc2e0,hg:0x5a6a50,hi:.75,gun:'#fff3d0',sun:[-.5,.42,.6],sis:0xe8dcc8},
 ogle:{ust:'#3d82c9',ufuk:'#cfe2ef',su:'#2f6f8e',sc:0xffffff,si:1.35,hm:0xbcd6ee,hg:0x5d6e52,hi:.8,gun:null,sun:[-.3,.9,.3],sis:0xc9dbe6},
 aksam:{ust:'#3b5f95',ufuk:'#f2a564',su:'#3d6680',sc:0xffc58a,si:1.2,hm:0xd9a37a,hg:0x4a4a44,hi:.65,gun:'#ffb36a',sun:[-.6,.22,.75],sis:0xe6b08a},
 gece:{ust:'#060b18',ufuk:'#1b2740',su:'#0b1824',sc:0x8ea6d6,si:.35,hm:0x30406a,hg:0x101318,hi:.45,gun:null,sun:[.4,.6,-.3],sis:0x121a2c}};
function kur(tur,reg){const tod=(G&&G.job&&G.job.tod)||(typeof CUR_TOD!=='undefined'?CUR_TOD:'aksam');const C=GUN[tod]||GUN.aksam,gece=tod==='gece';
 const sc=new THREE.Scene();sc.fog=new THREE.Fog(C.sis,900,gece?5200:7200);
 const gs=new THREE.DirectionalLight(C.sc,C.si);gs.position.set(...C.sun).multiplyScalar(2000);gs.castShadow=true;gs.shadow.mapSize.set(1024,1024);Object.assign(gs.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:100,far:5000});
 sc.add(gs,gs.target,new THREE.HemisphereLight(C.hm,C.hg,C.hi));if(gece)sc.add(new THREE.AmbientLight(0x3a4a70,.35));
 gok(sc,C.ust,C.ufuk,C.gun);const dalga=su(sc,gece,C.su);
 const A=tur==='ist'?{W:760,L:7000,kv:110,kl:900,H:150,dik:260}:{W:2100,L:9000,kv:180,kl:1400,H:230,dik:420};
 const Zk=-30;const kopruBos=(x,z)=>Math.abs(z-Zk)<60;
 if(tur==='ist'){
  arazi(sc,-1,A,['#6f8a4e','#8a8a62']);arazi(sc,1,A,['#6b8650','#86885e']);
  const galata=(x,z)=>Math.hypot(x-kiyi(-1,-1300,A)+160,z+1300)<130;
  evler(sc,-1,A,2600,gece,{dmin:30,dmax:900,hmax:1.1,w:[10,22],h:[10,28],bos:(x,z)=>kopruBos(x,z)||galata(x,z)});
  evler(sc,1,A,2200,gece,{dmin:30,dmax:900,hmax:1.1,w:[9,20],h:[8,24],bos:kopruBos});
  agaclar(sc,-1,A,900,{dmin:40,dmax:1200,s:5,renk:['#3e5f2f','#4b6b35','#36532a']});agaclar(sc,1,A,1100,{dmin:40,dmax:1200,s:5,renk:['#3e5f2f','#4b6b35','#557a3c']});
  const xg=kiyi(-1,-1300,A)-160;kule(sc,xg,yukseklik(-1,xg,-1300,A)-1,-1300,12,62,'#d7c7a6',24);
  for(const[x,z,s,m]of[[-1,-2300,1.5,4],[-1,-800,1.2,2],[1,-1700,1.4,2],[1,600,1.1,2]]){const xx=kiyi(x,z,A)+x*230;cami(sc,xx,yukseklik(x,xx,z,A)-2,z,s,m)}
  kizKulesi(sc,kiyi(1,-1100,A)-130,-1100);
  kopru(sc,540,Zk,64,165,'#e9ecef','#d4d9de',gece,false);
  S.ekstra=[vapur(sc,-120,-900,Math.PI/2.3),vapur(sc,200,1500,-Math.PI/2.1)];
 }else{
  arazi(sc,-1,A,['#5b7a3e','#7b7a52']);arazi(sc,1,A,['#7a8a52','#9a8f62']);
  agaclar(sc,-1,A,2600,{dmin:40,dmax:1500,s:6,cam:1,renk:['#2f4a26','#3a5a2c','#2a4222']});agaclar(sc,1,A,900,{dmin:40,dmax:1400,s:6,renk:['#5d7a3e','#6b8448','#7a8a50']});
  evler(sc,1,A,900,gece,{dmin:20,dmax:700,hmax:.6,z0:-2200,w:[9,18],h:[7,18],bos:kopruBos});evler(sc,-1,A,160,gece,{dmin:20,dmax:250,hmax:.4,z0:-2400,w:[8,13],h:[6,9],bos:kopruBos});
  const xk=kiyi(-1,-2600,A)-60;kale(sc,xk,yukseklik(-1,xk,-2600,A),-2600,1.2,true);const xc=kiyi(1,-2900,A)+70;kale(sc,xc,yukseklik(1,xc,-2900,A),-2900,1,false);
  const xa=kiyi(-1,-3600,A)-420;abide(sc,xa,yukseklik(-1,xa,-3600,A)-1,-3600);
  kopru(sc,1011,Zk,70,318,'#c8262a','#d4d9de',gece,true);
  S.ekstra=[vapur(sc,700,-1600,Math.PI/2.4)];
 }
 /* gemi: limandaki gemi (o seferin yükü güvertede) */
 let gemi=null;try{if(window.GEMI&&GEMI.grup()){gemi=GEMI.grup().clone(true);gemi.position.set(-80,-1.4,-380);gemi.rotation.set(0,0,0);gemi.visible=true;gemi.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(gemi)}}catch(e){}
 if(!gemi){gemi=new THREE.Group();const gv=new THREE.Mesh(new THREE.BoxGeometry(21,10,120),M('#1f5fa8'));gv.position.y=3;gemi.add(gv);gemi.position.set(-80,-1.4,-380);sc.add(gemi)}
 /* iz: kıç dalgası */
 const iz=new THREE.Mesh(new THREE.PlaneGeometry(30,260),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.22,depthWrite:false}));iz.rotation.x=-Math.PI/2;iz.position.set(0,.25,-190);gemi.add(iz);
 const martilar=[];for(let i=0;i<7;i++)martilar.push(marti(sc));
 const cam=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,1,16000);
 Object.assign(S,{sc,cam,gemi,dalga,gs,martilar,Zk,tur,gece});}
function yazi(tur,reg){const tr=L==='tr';const ad=window.GEMI&&GEMI.ad||'TULPAR';const lim=REGIONS[reg]&&REGIONS[reg].from?REGIONS[reg].from[tr?'tr':'en']:'';
 const bas=tur==='ist'?(tr?'İSTANBUL BOĞAZI':'THE BOSPHORUS'):(tr?'ÇANAKKALE BOĞAZI':'THE DARDANELLES');
 const alt=tur==='ist'?(tr?ad+' Karadeniz\'e çıkıyor · '+lim:ad+' heads into the Black Sea · '+lim):(tr?ad+' Marmara\'ya giriyor · '+lim:ad+' enters the Sea of Marmara · '+lim);
 const d=document.createElement('div');d.id='bogazKatman';d.innerHTML='<div class="bgz-bas">'+bas+'</div><div class="bgz-alt">'+alt+'</div><button class="bgz-gec">'+(tr?'Geç ›':'Skip ›')+'</button>';document.body.appendChild(d);
 d.querySelector('.bgz-gec').addEventListener('click',e=>{e.stopPropagation();bitir()});return d}
const css=document.createElement('style');css.textContent=`#bogazKatman{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:"Barlow Condensed",sans-serif;color:#fff;
 background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 18%,transparent 78%,rgba(0,0,0,.6));opacity:0;transition:opacity .8s}
#bogazKatman.on{opacity:1}#bogazKatman .bgz-bas{position:absolute;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));text-align:center;font-size:30px;font-weight:300;letter-spacing:.32em;text-shadow:0 2px 10px rgba(0,0,0,.6)}
#bogazKatman .bgz-alt{position:absolute;left:0;right:0;bottom:calc(36px + env(safe-area-inset-bottom));text-align:center;font-size:15px;letter-spacing:.08em;opacity:.9;padding:0 16px}
#bogazKatman .bgz-gec{pointer-events:auto;position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;background:rgba(0,0,0,.45);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:18px;padding:6px 16px;font:600 15px "Barlow Condensed",sans-serif}
body.bogazda *{visibility:hidden!important}body.bogazda canvas.bogazTuval,body.bogazda #bogazKatman,body.bogazda #bogazKatman *{visibility:visible!important}`;document.head.appendChild(css);
/* kamera yolu (gemi yerel çerçevesine göre), 13 sn */
const SURE=13;
function kameraAdim(t){const g=S.gemi.position,cam=S.cam;const e=x=>x<0?0:x>1?1:x*x*(3-2*x);
 if(t<4.6){const k=e(t/4.6);cam.position.set(g.x+70-20*k,14+8*k,g.z+150-40*k);cam.lookAt(g.x-20,10+12*k,g.z-500+200*k)}
 else if(t<9){const k=e((t-4.6)/4.4);cam.position.set(g.x+42-6*k,26-4*k,g.z-70+120*k);cam.lookAt(g.x-30+30*k,9,g.z+40+110*k)}
 else{const k=e((t-9)/4);cam.position.set(g.x+70+20*k,14+6*k,S.Zk+(S.tur==='ist'?430:760)-60*k);cam.lookAt(g.x,(S.tur==='ist'?45:70)+10*k,g.z+30)}}
let _render=null,bitis=null,_t0=0;
function adim(now){if(!S)return;const dt=Math.min(.1,(now-(S.son||now))/1000);S.son=now;S.t+=dt;S.gemi.position.z+=dt*26;S.dalga.offset.x+=dt*.012;S.dalga.offset.y+=dt*.02;
 for(const v of S.ekstra||[])v.translateZ(dt*5);
 S.martilar.forEach((m,i)=>{const a=S.t*.7+i*.9,r=26+i*5;m.position.set(S.gemi.position.x+Math.cos(a)*r,40+i*3+Math.sin(S.t*2+i)*2,S.gemi.position.z+60+Math.sin(a)*r);m.rotation.set(0,-a,Math.sin(S.t*6+i)*.35)});
 kameraAdim(S.t);S.gs.target.position.copy(S.gemi.position);S.gs.position.copy(S.gemi.position).add(new THREE.Vector3(...(GUN[(G&&G.job&&G.job.tod)||'aksam']||GUN.aksam).sun).multiplyScalar(2000));
 if(S.t>=SURE)bitir()}
function basla(tur,reg,sonra){S={t:0,son:0};bitis=sonra;try{kur(tur,reg)}catch(e){console.log('bogaz',e);S=null;sonra();return}
 S.cam.aspect=innerWidth/innerHeight;S.cam.updateProjectionMatrix();S.katman=yazi(tur,reg);requestAnimationFrame(()=>S&&S.katman.classList.add('on'));document.body.classList.add('bogazda');renderer.domElement.classList.add('bogazTuval');
 _render=renderer.render.bind(renderer);renderer.render=function(sc,cam){if(S){adim(performance.now());S.cam.aspect=innerWidth/innerHeight;S.cam.updateProjectionMatrix();return _render(S.sc,S.cam)}return _render(sc,cam)};
 try{if(window.sesKurtar)sesKurtar()}catch(e){}}
function bitir(){if(!S)return;const k=S.katman,sc=S.sc,S_gemi=S.gemi;S=null;if(_render){renderer.render=_render;_render=null}document.body.classList.remove('bogazda');if(k){k.classList.remove('on');setTimeout(()=>k.remove(),800)}
 const pay=new Set();if(S_gemi)S_gemi.traverse(o=>pay.add(o));sc.traverse(o=>{if(o.geometry&&!pay.has(o))o.geometry.dispose()});const f=bitis;bitis=null;if(f)f()}
/* tahliyeden önce, sefer başına bir kez */
const _ts=tahliyeStart;let gosterilen=null;
tahliyeStart=function(){const reg=typeof REG!=='undefined'?REG:'';const tur=ISTANBUL.includes(reg)?'ist':CANAKKALE.includes(reg)?'can':null;
 const anah=G&&G.job?(G.job.n||'')+'|'+reg+'|'+G.job.type:'';
 if(!tur||navigator.webdriver||gosterilen===anah||(typeof SAVE!=='undefined'&&SAVE.bogazKapali)){return _ts.apply(this,arguments)}
 gosterilen=anah;const self=this,args=arguments;phase='bogaz';basla(tur,reg,()=>{_ts.apply(self,args)})};
window.BOGAZ={basla,bitir,aktif:()=>!!S};
})();
