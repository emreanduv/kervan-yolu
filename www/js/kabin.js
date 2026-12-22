/* Kervan Yolu · KABİN İÇİ (Emre, 6 Aralık 2026: "araç içi görünümünü beceremedik"; Zuuks reklamındaki gibi gerçekçi kokpit).
   Kabin artık kutulardan değil, Blender'da modellenmiş bir modelden gelir: araclar/kabin/kabin.py → www/model/kabin.glb.
   Markasız, kendi tasarımımız: sürücüye dönük torpido, gösterge kaputu, ayakta duran orta ekran, üç kollu direksiyon (kolonu, sinyal ve
   silecek kolları), kumaş kaplı A sütunları, güneşlikler (sürücününki yarım inik), tavan rafı, kapı panelleri, koltuklar, yatak perdesi.
   Ortam gölgesi (AO) Blender'da Cycles ile modelin köşe rengine pişirilir; oyunda ek ışık maliyeti yok.
   Model yüklenemezse (file:// denetimleri gibi) eski kutu kabin olduğu gibi kalır. Göstergeler, radyo, takograf, çay bardağı, tespih aynen yaşar. */
(function(){
const URL_='model/kabin.glb?v=2';
function doku(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function gren(a,b,yogun){return doku(128,128,(q,w,h)=>{q.fillStyle=a;q.fillRect(0,0,w,h);for(let i=0;i<yogun;i++){q.fillStyle=Math.random()<.5?b:'rgba(255,255,255,.035)';q.fillRect(Math.random()*w,Math.random()*h,1.4,1.4)}})}
function kumas(){return doku(128,128,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){q.fillStyle=((x+y)/4)%2?'rgba(0,0,0,.07)':'rgba(0,0,0,.02)';q.fillRect(x,y,4,2);q.fillStyle='rgba(0,0,0,.05)';q.fillRect(x+((y/4)%2?2:0),y+2,2,2)}})}
function malzemeler(){
 const plast=gren('#ffffff','rgba(0,0,0,.09)',2600),kum=kumas();
 // torpido üstü: deri dokulu yumuşak kaplama ve dikiş izleri (kalın grenli zemin, aralıklı açık dikiş çizgileri)
 const dikis=doku(256,256,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const r=Math.random()*1.1+.4;q.fillStyle=Math.random()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.04)';q.beginPath();q.arc(Math.random()*w,Math.random()*h,r,0,7);q.fill()}
  for(const y of[60,196]){q.fillStyle='rgba(0,0,0,.18)';q.fillRect(0,y-3,w,6);q.fillStyle='rgba(255,255,255,.35)';for(let x=0;x<w;x+=9)q.fillRect(x,y-1,5,2)}});
 const P=(c,o={})=>{const isik=o.isik!==undefined?o.isik:.16;delete o.isik;const m=new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:12,vertexColors:true},o));m.emissive=new THREE.Color(c).multiplyScalar(isik);return m};
 const set=(t,r)=>{const k=t.clone();k.needsUpdate=true;k.repeat.set(r,r);return k};
 return{
  dash:P('#2e3135',{map:set(plast,3),bumpMap:set(plast,3),bumpScale:.004,shininess:8,isik:.12}),dashTop:P('#1d1f22',{map:set(dikis,2),bumpMap:set(dikis,2),bumpScale:.0025,shininess:6,isik:.1}),
  trim:P('#7c8187',{shininess:70,specular:0x666666}),piano:P('#101114',{shininess:120,specular:0x8899aa}),
  fabric:P('#bdb6a8',{map:set(kum,6),shininess:2,isik:.22,side:THREE.DoubleSide}),door:P('#4b4f55',{map:set(plast,3),bumpMap:set(plast,3),bumpScale:.004,shininess:10}),
  seat:P('#434852',{map:set(kum,5),shininess:3}),seatSide:P('#2a2d31',{shininess:22}),rubber:P('#1e1f20',{shininess:4}),
  wheel:P('#1d1e20',{map:set(plast,6),shininess:28,specular:0x333333}),chrome:P('#d4d9de',{shininess:140,specular:0xffffff,isik:.25}),
  curtain:P('#5a4a3c',{map:set(kum,4),shininess:2,side:THREE.DoubleSide}),screen:P('#07080a',{shininess:150})}
}
function ekranDoku(){return doku(512,320,(q,w,h)=>{
 q.fillStyle='#06090c';q.fillRect(0,0,w,h);const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0e1a22');g.addColorStop(1,'#071015');q.fillStyle=g;q.fillRect(6,6,w-12,h-12);
 // yol haritası (sade): yeşil zeminde gri yol, turuncu rota, ok
 q.fillStyle='#16261d';q.fillRect(14,58,300,248);q.strokeStyle='#3c4a44';q.lineWidth=10;q.beginPath();q.moveTo(40,300);q.bezierCurveTo(120,220,90,140,200,96);q.lineTo(300,70);q.stroke();
 q.strokeStyle='#f2a23a';q.lineWidth=5;q.beginPath();q.moveTo(40,300);q.bezierCurveTo(120,220,90,140,200,96);q.lineTo(300,70);q.stroke();
 q.fillStyle='#ffffff';q.beginPath();q.moveTo(100,214);q.lineTo(88,240);q.lineTo(100,233);q.lineTo(112,240);q.fill();
 q.fillStyle='#0c1410';q.fillRect(324,58,174,248);q.fillStyle='#46e08a';q.font='700 30px "Barlow Condensed", Arial Narrow, sans-serif';q.fillText('Mr. Anduv! FM',334,104);
 q.fillStyle='#9fe8bd';q.font='600 26px "Barlow Condensed", Arial Narrow, sans-serif';q.fillText('19.23 MHz',334,140);
 q.fillStyle='#2b3a33';for(let i=0;i<14;i++){const hh=8+((i*37)%40);q.fillRect(334+i*11,290-hh,7,hh)}
 q.fillStyle='#cfd6da';q.font='600 24px "Barlow Condensed", Arial Narrow, sans-serif';q.fillText('KERVAN YOLU',18,40);q.textAlign='right';q.fillText('1923',w-18,40)})}
/* ön cam: alt kenarda torpidonun silik yansıması, köşelerde ince toz, silecek izinin dışında kalan yay biçimli kir, üstte hafif güneş bandı */
function camDoku(){const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');
 let gr=q.createLinearGradient(0,256,0,150);gr.addColorStop(0,'rgba(40,44,48,.34)');gr.addColorStop(1,'rgba(40,44,48,0)');q.fillStyle=gr;q.fillRect(0,0,512,256);
 gr=q.createLinearGradient(0,0,0,40);gr.addColorStop(0,'rgba(20,40,60,.28)');gr.addColorStop(1,'rgba(20,40,60,0)');q.fillStyle=gr;q.fillRect(0,0,512,40);
 for(let i=0;i<2600;i++){const x=Math.random()*512,y=Math.random()*256;const ky=Math.min(1,Math.max(0,(y-150)/106)),kx=Math.max(0,(Math.abs(x-256)-170)/86);const p=Math.max(ky*.8,kx);if(Math.random()>p)continue;q.fillStyle='rgba(205,195,175,'+(.08+Math.random()*.16)+')';q.fillRect(x,y,1+Math.random()*1.5,1+Math.random()*1.5)}
 // silecek yaylarının dışında kalan kir
 q.globalCompositeOperation='destination-out';for(const cx of[150,360]){q.beginPath();q.arc(cx,262,150,Math.PI,2*Math.PI);q.fillStyle='rgba(0,0,0,.75)';q.fill()}q.globalCompositeOperation='source-over';
 const t=new THREE.CanvasTexture(c);return t}
let durum=0;
function yukle(cab){
 if(durum||!cab||!cab.g||!THREE.GLTFLoader)return;durum=1;
 new THREE.GLTFLoader().load(URL_,gl=>{try{kur(cab,gl.scene);durum=2}catch(e){console.warn('kabin.js',e);durum=3}},undefined,e=>{durum=3})}
function kur(cab,sahne){
 const g=cab.g,M=malzemeler();
 // eski kutu kabin: kutuları gizle (ön camdaki silecekler hariç), düzlemleri yeniden yerleştir
 const sw=cab.spin.parent;let gp=null,rp=null,tp=null;
 for(const o of [...g.children]){
  if(o===sw||o===cab.tb)continue;
  if(o.isMesh&&o.geometry.type==='BoxGeometry'){o.visible=false;continue}// eski kutular ve eski sabit silecekler (silecekler genis.js'te)
  if(o.isMesh&&o.geometry.type==='PlaneGeometry'){const p=o.geometry.parameters;if(o.material.map===cab.gt)gp=o;else if(Math.abs(p.height-.13)<.01)rp=o;else if(Math.abs(p.height-.08)<.01)tp=o}
 }
 for(const o of [...cab.spin.children])cab.spin.remove(o);
 for(const o of [...sw.children])if(o!==cab.spin)o.visible=false;
 const yerlestir=(o,ad)=>{o.traverse(m=>{if(m.isMesh){const n=m.material&&m.material.name;m.material=M[n]||M.dash;m.castShadow=false;m.receiveShadow=false;m.frustumCulled=true}})};
 const ad=n=>sahne.getObjectByName(n);
 const dr=ad('direksiyon'),kl=ad('kolon');
 if(dr){yerlestir(dr);dr.position.set(0,0,0);dr.rotation.set(0,0,0);cab.spin.add(dr)}
 if(kl){yerlestir(kl);kl.position.set(0,0,0);kl.rotation.set(0,0,0);sw.add(kl)}
 const govde=new THREE.Group();govde.name='kabin model';
 for(const o of [...sahne.children])if(o!==dr&&o!==kl){yerlestir(o);govde.add(o)}
 g.add(govde);
 // göstergeler kaputun altına, sürücüye dönük
 if(gp){gp.geometry=new THREE.PlaneGeometry(.6,.2);gp.position.set(-.6,2.955,-4.82);gp.rotation.set(-.5,0,0);gp.material.map.anisotropy=renderer.capabilities.getMaxAnisotropy();gp.material.map.needsUpdate=true}
 // orta ekran: harita + Mr. Anduv! FM
 if(rp){rp.geometry=new THREE.PlaneGeometry(.37,.225);rp.material=new THREE.MeshBasicMaterial({map:ekranDoku()});rp.position.set(.16,2.988,-4.772);rp.rotation.set(-.32,0,0)}
 if(tp){tp.position.set(.18,2.42,-4.388);tp.rotation.set(0,0,0)}
 // çay bardağı torpido üstünde, tespih ön cam başlığından sarkar
 for(const o of g.children)if(o.isMesh&&(o.geometry.type==='LatheGeometry'||o.geometry.type==='CylinderGeometry')&&o.parent===g){o.position.set(.78,o.geometry.type==='CylinderGeometry'?2.885:2.89,-4.9)}
 if(cab.tb)cab.tb.position.set(.2,3.84,-5.08);
 try{const cm=new THREE.MeshBasicMaterial({map:camDoku(),transparent:true,depthWrite:false,opacity:1});const cp=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.25),cm);cp.position.set(0,3.42,-5.34);cp.rotation.x=-.08;cp.renderOrder=5;cp.name='on cam';g.add(cp)}catch(e){}
 cab.model=govde}
/* AYNALAR (gerçek): her iki yanda ana ayna + altında geniş açı aynası. Kabin içindeyken ayna yüzeyi arkayı gerçekten gösterir
   (küçük çözünürlüklü görüntü hedefi, iki karede bir; dışarıdan bakarken gökyüzü yansıması). Eski kutu ayna gizlenir. */
let AYNA=null;
function aynaKur(){const g=truck.g;
 for(const o of [...g.children]){if(!o.isMesh||o.geometry.type!=='BoxGeometry')continue;const p=o.geometry.parameters;
  if((Math.abs(p.width-.09)<.001&&Math.abs(p.height-.6)<.001)||(Math.abs(p.width-.4)<.001&&Math.abs(p.height-.05)<.001&&Math.abs(o.position.y-3.4)<.01))o.visible=false}
 const govM=new THREE.MeshPhongMaterial({color:0x1a1b1d,shininess:60,specular:0x444444}),kolM=new THREE.MeshPhongMaterial({color:0x26282b,shininess:30});
 const gok=doku(64,128,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a9c2d6');gr.addColorStop(.55,'#6f8698');gr.addColorStop(1,'#3a4650');q.fillStyle=gr;q.fillRect(0,0,w,h)});
 const R=[];
 for(const s of[-1,1]){const ust=new THREE.Group();ust.position.set(s*1.56,3.2,-5.02);ust.rotation.y=-s*.22;g.add(ust);
  // kol: kapının üst köşesinden kafaya iki boru
  for(const[y0,y1]of[[.42,.22],[-.5,-.28]]){const a=new THREE.Vector3(-s*.3,y0,.05),b=new THREE.Vector3(-s*.02,y1,0);const L=a.distanceTo(b);const c=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,L,8),kolM);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());ust.add(c)}
  const kafa=(y,w,h,ad)=>{const k=new THREE.Mesh(new THREE.BoxGeometry(w,h,.11),govM);k.position.set(0,y,0);ust.add(k);
   const mat=new THREE.MeshBasicMaterial({map:gok});const cam=new THREE.Mesh(new THREE.PlaneGeometry(w-.03,h-.03),mat);cam.position.set(0,y,.0565);ust.add(cam);return{cam,mat,w,h,y}};
  const ana=kafa(.04,.27,.48),gen=kafa(-.33,.22,.18);
  R.push({s,ust,ana,gen})}
 const rt=new THREE.WebGLRenderTarget(160,288,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});const rt2=new THREE.WebGLRenderTarget(160,288,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 for(const[i,r]of R.entries()){const t=i?rt2:rt;r.rt=t;r.kam=new THREE.PerspectiveCamera(28,.56,.5,700);r.gok=gok;
  // ayna görüntüsü yatay çevrik
  r.tex=t.texture;r.tex.wrapS=THREE.RepeatWrapping;r.tex.repeat.x=-1;r.tex.offset.x=1;
  r.gtex=t.texture.clone();}
 AYNA={R,k:0}}
const _v=new THREE.Vector3(),_q=new THREE.Quaternion();
// dış kabinin üst gövdesi (tavan kutusu, rüzgârlık) kabin içinde tavanın altına sarkıyordu: kabin içindeyken gizlenir
let UST=null;
function ustGovde(){UST=[];truck.g.updateMatrixWorld();const inv=new THREE.Matrix4().copy(truck.g.matrixWorld).invert(),B=new THREE.Box3();
 truck.g.traverse(o=>{if(!o.isMesh||o.userData.birlesik)return;/* birleşik ağ asıl parçaları izler (js/birlestir.js) */let p=o;while(p&&p!==truck.g){if(p===truck.cab.g)return;p=p.parent}B.setFromObject(o).applyMatrix4(inv);if(B.min.y>3.6&&B.max.x<1.45&&B.min.x>-1.45&&B.min.z>-5.6&&B.max.z<-2.4)UST.push(o)})}
function aynaAdim(){if(!AYNA||!truck)return;const ic=truck.cab&&truck.cab.g&&truck.cab.g.visible&&truck.g.visible;
 if(!UST)ustGovde();for(const o of UST){if(ic){if(o.userData.kabinGizli==null){o.userData.kabinGizli=o.visible;o.visible=false}}else if(o.userData.kabinGizli!=null){o.visible=o.userData.kabinGizli;o.userData.kabinGizli=null}}
 for(const r of AYNA.R){const m=ic?r.tex:r.gok;if(r.ana.mat.map!==m){r.ana.mat.map=m;r.gen.mat.map=m;r.ana.mat.needsUpdate=r.gen.mat.needsUpdate=true}}
 if(!ic)return;AYNA.k++;const r=AYNA.R[AYNA.k%2];if(AYNA.k%4>1&&typeof GRAFIK==='object'&&GRAFIK.seviye()==='dus')return;
 truck.g.updateMatrixWorld();r.ana.cam.getWorldPosition(_v);r.kam.position.copy(_v);
 // ayna, sürücünün gözünden gelen ışını yansıtır: arkaya ve biraz dışa bakar
 const yaw=truck.g.rotation.y,pit=truck.g.rotation.x||0;r.kam.rotation.order='YXZ';r.kam.rotation.set(-.04-pit,yaw+Math.PI-r.s*.07,0);
 const cabv=truck.cab.g.visible;truck.cab.g.visible=false;r.ana.cam.visible=false;r.gen.cam.visible=false;
 const eski=renderer.getRenderTarget();renderer.setRenderTarget(r.rt);renderer.render(scene,r.kam);renderer.setRenderTarget(eski);
 truck.cab.g.visible=cabv;r.ana.cam.visible=true;r.gen.cam.visible=true}
window.KABIN={yukle,durum:()=>durum,ayna:()=>AYNA};
const _sv=setupVehicles;setupVehicles=function(){_sv.apply(this,arguments);try{aynaKur()}catch(e){console.warn('kabin.js ayna',e)}try{if(location.protocol!=='file:')yukle(truck.cab)}catch(e){console.warn('kabin.js',e)}};
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{aynaAdim()}catch(e){}return r}});
})();
