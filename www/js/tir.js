/* Kervan Yolu · TIR VE DORSE AYRINTISI (Emre, 5 Aralık 2026: oyuncu yorumu "biraz daha gerçekçi").
   Türkiye'de özel yük (gabari dışı, ağır) taşıyan çekici ve dorsede yolda gerçekten görülenler:
   - çekicinin tavanında iki turuncu tepe lambası; özel yüklü seferde döner (Karayolları Trafik Yönetmeliği, özel yük izni şartı).
   - koyu, gökyüzünü yansıtan camlar (eskiden yarı saydamdı, kabinin kırmızı içi görünüyordu); tavanda iki hava kornası.
   - arka çamurluk lastikleri (çekici ve dorse), ön ve arka plaka (TR bandı, kurgu plaka "34 MA 1923").
   - dorse güvertesi ahşap kaplama (ağır yük dorselerinde yük kaymasın diye çelik çerçevede ahşap döşeme),
     arka uçta kırmızı-beyaz yansıtıcı kontur şeridi, yanlarda sarı yansıtıcı şerit.
   - kanadın ucunda çıkıntı işareti: kırmızı-beyaz çizgili levha ve kırmızı lamba (yükün dorseden taşan ucu işaretlenir; gece yanıp söner).
   - kule örtüsündeki "DİKKAT · KIRILIR" yazısı ön uçta ayna gibi ters görünüyordu: düzeltildi.
   Hepsi tırın ve yükün kendi grubunda; tır dinamik katı cisim, yeni parçalar gövde kutusunun içinde kalır. */
(function(){
let TEPE=[],CAMLAR=[],UCL=null;
const ozelYuk=()=>G&&G.job&&['kule','kanat','nasel','hub','aktarma','ankraj'].includes(G.job.type);
function plakaTex(yazi){return ctex(512,112,(q,w,h)=>{q.fillStyle='#f7f7f2';q.fillRect(0,0,w,h);q.fillStyle='#1d4fa8';q.fillRect(0,0,64,h);q.fillStyle='#fff';q.font='700 30px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText('TR',32,h-18);
 q.strokeStyle='#111';q.lineWidth=6;q.strokeRect(3,3,w-6,h-6);q.fillStyle='#111';q.font='700 86px "Barlow Condensed",sans-serif';q.fillText(yazi,(w+64)/2,h-20)})}
function plaka(par,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.114),new THREE.MeshStandardMaterial({map:plakaTex('34 MA 1923'),roughness:.4}));m.position.set(x,y,z);m.rotation.y=ry;par.add(m);return m}
function camMat(){// gökyüzünü yansıtan koyu cam: üstte açık mavi parıltı, altta koyu
 const t=ctex(64,256,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fb8cc');g.addColorStop(.35,'#4e6577');g.addColorStop(.6,'#1b2630');g.addColorStop(1,'#0d1318');q.fillStyle=g;q.fillRect(0,0,w,h)});
 return new THREE.MeshPhongMaterial({map:t,shininess:160,specular:0xbfd0dd,transparent:true,opacity:.92})}
function cizgili(w,h,n,a,b){return ctex(256,Math.max(16,Math.round(256*h/w)),(q,W,H)=>{q.fillStyle=a;q.fillRect(0,0,W,H);q.fillStyle=b;const s=W/n;for(let x=-H;x<W+H;x+=s*2){q.beginPath();q.moveTo(x,H);q.lineTo(x+s,H);q.lineTo(x+s+H,0);q.lineTo(x+H,0);q.fill()}})}
function cekici(t){const g=t.g;
 // camlar
 const cm=camMat();g.children.forEach(o=>{if(o.isMesh&&o.material===MAT.glass){o.material=cm;CAMLAR.push(o)}});
 // tepe lambaları: tavanın ön köşelerinde turuncu kubbe + yanıp sönen ışık
 const kub=new THREE.MeshPhongMaterial({color:0xff9a1a,emissive:0x552200,shininess:120,transparent:true,opacity:.9});
 for(const s of[1,-1]){const b=addBox(.34,.08,.34,MAT.dark,s*1.02,4.6,-4.62,g);const d=addCyl(.13,.15,.22,14,kub,s*1.02,4.75,-4.62,g);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xffa020,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.4,1.4,1);sp.position.set(s*1.02,4.78,-4.7);g.add(sp);TEPE.push({d,sp,s,kub})}
 // hava kornaları
 for(const s of[1,-1]){const k=addCyl(.05,.11,.7,10,MAT.chrome,s*.42,4.66,-4.2,g);k.rotation.x=Math.PI/2}
 // arka çamurluk lastikleri ve çamurluk
 for(const s of[1,-1]){addBox(.62,.62,.04,MAT.dark,s*1.0,.48,1.38,g);addBox(.62,.05,1.9,MAT.dark2,s*1.0,1.2,.08,g);addBox(.5,.05,.05,MAT.white,s*1.0,.3,1.4,g)}
 // basamaklar ve tutamak
 for(const s of[1,-1]){addBox(.08,.9,.06,MAT.chrome,s*1.3,2.5,-3.15,g)}
 plaka(g,0,1.06,-5.56,Math.PI)}
function dorse(tr){const g=tr.g,bog=tr.bog;
 // ahşap güverte (çelik çerçeve kenarda kalır)
 const ah=ctex(256,512,(q,w,h)=>{for(let x=0;x<w;x+=32){const c=['#8a6136','#7c5530','#93693c','#83592f'][(x/32)%4];q.fillStyle=c;q.fillRect(x,0,32,h);q.fillStyle='rgba(0,0,0,.35)';q.fillRect(x,0,2,h);for(let y=Math.random()*90;y<h;y+=60+Math.random()*80){q.fillRect(x,y,32,2)}}},true);ah.repeat.set(1,4);
 const am=new THREE.MeshPhongMaterial({map:ah,shininess:8});const dz=new THREE.Mesh(new THREE.PlaneGeometry(2.3,13.0),am);dz.rotation.x=-Math.PI/2;dz.position.set(0,1.632,5.7);dz.receiveShadow=true;g.add(dz);
 const ah2=ah.clone();ah2.needsUpdate=true;ah2.repeat.set(1,1.4);const dz2=new THREE.Mesh(new THREE.PlaneGeometry(2.3,4.4),new THREE.MeshPhongMaterial({map:ah2,shininess:8}));dz2.rotation.x=-Math.PI/2;dz2.position.set(0,1.632,0);dz2.receiveShadow=true;bog.add(dz2);
 // yanlarda sarı yansıtıcı kontur şeridi (kesik kesik)
 const sari=new THREE.MeshBasicMaterial({color:0xf2c21b});for(const s of[1,-1]){for(let z=-.4;z<12.6;z+=1.1)addBox(.02,.06,.5,sari,s*1.285,1.56,z,g);for(let z=-2;z<2.2;z+=1.1)addBox(.02,.06,.5,sari,s*1.285,1.56,z,bog)}
 // arka uç: kırmızı-beyaz yansıtıcı şerit, çamurluk lastikleri, plaka
 const kb=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.26),new THREE.MeshBasicMaterial({map:cizgili(2.5,.26,10,'#f4f4f2','#d0231c')}));kb.position.set(0,1.48,2.305);bog.add(kb);
 const kb2=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.2),new THREE.MeshBasicMaterial({map:cizgili(2.4,.2,10,'#f4f4f2','#d0231c')}));kb2.position.set(0,.95,1.945);bog.add(kb2);kb2.visible=false;
 for(const s of[1,-1]){addBox(.6,.62,.04,MAT.dark,s*1.0,.5,1.84,bog);addBox(.5,.05,.05,MAT.white,s*1.0,.3,1.865,bog)}
 plaka(bog,0,.66,1.87,0)}
function kanatUcu(){const k=CARGO&&CARGO.kanat;if(!k)return;const bl=[];k.traverse(o=>{if(o.isMesh&&o.material===MAT.blade)bl.push(o)});if(!bl.length)return;
 k.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(k.matrixWorld).invert(),B=new THREE.Box3();for(const m of bl){const b=new THREE.Box3().setFromObject(m);b.applyMatrix4(inv);B.union(b)}
 // ucun en geri noktası: uç profili ince; işaret ucun 1,2 m gerisinde, kanadın üstüne oturur
 const z=B.max.z-1.2;let y=-1e9,x=0;const ray=new THREE.Raycaster(),o=new THREE.Vector3();for(let xx=B.min.x;xx<=B.max.x;xx+=.05){o.set(xx,B.max.y+2,z).applyMatrix4(k.matrixWorld);ray.set(o,new THREE.Vector3(0,-1,0));const h=ray.intersectObjects(bl,false)[0];if(h){const lp=h.point.clone().applyMatrix4(inv);if(lp.y>y){y=lp.y;x=lp.x}}}
 if(y<-1e8){y=(B.min.y+B.max.y)/2;x=(B.min.x+B.max.x)/2}
 const ug=new THREE.Group();ug.position.set(x,y,z);k.add(ug);
 addBox(.04,.62,.04,MAT.dark,0,.31,0,ug);// sap
 const lv=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:cizgili(.5,.5,4,'#f4f4f2','#d0231c'),side:THREE.DoubleSide}));lv.position.set(0,.5,0);ug.add(lv);
 const lam=addCyl(.06,.06,.1,10,new THREE.MeshBasicMaterial({color:0xff2a1a}),0,.82,0,ug);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xff2a1a,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.2,1.2,1);sp.position.set(0,.82,0);ug.add(sp);
 ug.traverse(o=>{o.userData.gecirgen=1});UCL={ug,sp}}
function kuleOrtu(){const k=CARGO&&CARGO.kule;if(!k)return;// ön (dorse başı, -z) örtü arkadan görülüyordu: yazı tersti
 k.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'&&o.position.z<0)o.rotation.y=Math.PI})}
const _sv=setupVehicles;setupVehicles=function(){_sv.apply(this,arguments);try{cekici(truck);dorse(trailer);kanatUcu();kuleOrtu()}catch(e){console.warn('tir.js',e)}};
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(!truck)return r;
  const ic=truck.cab&&truck.cab.g&&truck.cab.g.visible;for(const m of CAMLAR)m.visible=!ic;
  const now=performance.now()/1000,yan=ozelYuk()&&(phase==='drive'||phase==='tahliye'||phase==='drone')&&truck.g.visible;
  for(const l of TEPE){const a=yan?Math.max(0,Math.sin(now*7.5+(l.s>0?0:Math.PI))):0;l.sp.material.opacity=a*(CUR_TOD==='gece'?1:.75);l.kub.emissive.setRGB(.33+a*.6,.13+a*.25,0)}
  if(UCL){const gece=CUR_TOD==='gece'||CUR_TOD==='aksam';UCL.sp.material.opacity=(Math.sin(now*6)>0?1:.15)*(gece?1:.45)}
 }catch(e){}return r}});
})();
