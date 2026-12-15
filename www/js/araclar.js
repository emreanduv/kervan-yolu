/* Kervan Yolu trafik araçları: yan profilden çıkarılmış gövdeler (sedan, hatchback, SUV, dolmuş, şehirlerarası otobüs, çift kabin pikap, traktör, tır),
   camlar, çamurluk boşlukları, aynalar, Türk plakaları; fren lambası, gece farı, dörtlü, ön teker dönüşü, frenle öne yatma. makeVeh'in yerine geçer. */
(function(){
'use strict';
let GLS=null;
/* trafik otomobili modeli: bir kez yüklenir, her araç kopyasını kullanır */
try{if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/otomobil.glb?v=2',gl=>{window.TRAFIK_OTO=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/tir.glb?v=1',gl=>{window.TRAFIK_TIR=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/dolmus.glb?v=1',gl=>{window.TRAFIK_DOLMUS=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/otobus.glb?v=1',gl=>{window.TRAFIK_OTOBUS=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/pikap.glb?v=1',gl=>{window.TRAFIK_PIKAP=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/servis.glb?v=1',gl=>{window.TRAFIK_SERVIS=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/ambulans.glb?v=1',gl=>{window.TRAFIK_AMBULANS=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/suv.glb?v=1',gl=>{window.TRAFIK_SUV=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/arazoz.glb?v=1',gl=>{window.TRAFIK_ARAZOZ=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/traktor.glb?v=1',gl=>{window.TRAFIK_TRAKTOR=gl.scene},undefined,()=>{});if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/kasadorse.glb?v=1',gl=>{window.TRAFIK_KASA=gl.scene},undefined,()=>{})}catch(e){}const PALET=['#f3f3f0','#f3f3f0','#f3f3f0','#c7cacd','#9aa0a6','#4b4f54','#1c1d20','#1f3a66','#8e1d1d','#e5dcc4','#2c5a3c'];
const SEHIR=['34','06','35','16','01','07','42','58','10','17','59','22','55','45','31','27'];
const HARF='ABCDEFGHJKLMNPRSTUVYZ';
/* taksi: İstanbul ticari taksi plakası 34 T + harf + rakam */
let TAKSI_P=0;function plaka(){const rnd=n=>Math.floor(Math.random()*n);const s=TAKSI_P?'34 T'+HARF[rnd(21)]+' '+(10+rnd(90)):SEHIR[rnd(SEHIR.length)]+' '+HARF[rnd(21)]+HARF[rnd(21)]+' '+(100+rnd(900));
 return ctex(256,56,(q,w,h)=>{q.fillStyle='#fbfbf7';q.fillRect(0,0,w,h);q.fillStyle='#1d4fa3';q.fillRect(0,0,30,h);q.fillStyle='#fff';q.font='700 18px sans-serif';q.textAlign='center';q.fillText('TR',15,38);q.strokeStyle='#111';q.lineWidth=3;q.strokeRect(1.5,1.5,w-3,h-3);q.fillStyle='#111';q.font='700 36px "DIN Alternate","Barlow Condensed",sans-serif';q.fillText(s,143,41)})}
// yan profil (z ileri negatif, y yukarı) → genişlik boyunca çıkarılmış gövde
function prof(pts,w,mat,par,bev,x0){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(-p[0],p[1]):s.moveTo(-p[0],p[1]));const b=bev==null?.06:bev;
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,w-b*2),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.rotateY(Math.PI/2);g.translate(-(w-b*2)/2+(x0||0),0,0);
 const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;par.add(m);return m}
function arch(par,x,z,r,side){const m=new THREE.Mesh(new THREE.CylinderGeometry(r*1.12,r*1.12,.08,16,1,false,0,Math.PI),MAT.dark);m.rotation.z=Math.PI/2;m.rotation.y=Math.PI/2*0;m.position.set(x+side*.005,r*.98,z);m.rotation.x=0;m.rotation.order='ZXY';par.add(m);return m}
function aynalar(g,x,y,z,pm){for(const s of[1,-1]){const a=addBox(.06,.06,.18,MAT.dark,s*(x+.05),y,z,g);const k=addBox(.08,.16,.22,pm,s*(x+.14),y+.02,z+.02,g);k.userData.paint=true}}
function isiklar(V,g,zf,zr,w,y,yr,big){const H=[],T=[],I=[];for(const s of[1,-1]){const h=addBox(big?.42:.34,big?.2:.15,.06,new THREE.MeshStandardMaterial({color:0xf4f6f2,emissive:0x000000,roughness:.2,metalness:.2}),s*w,y,zf,g);H.push(h);
  const t=addBox(big?.36:.3,big?.22:.14,.06,new THREE.MeshStandardMaterial({color:0x8a1111,emissive:0x220000,roughness:.4}),s*w,yr==null?y:yr,zr,g);T.push(t);
  const i1=addBox(.12,.1,.06,new THREE.MeshBasicMaterial({color:0x5a3a08}),s*(w+(big?.26:.2)),y,zf,g),i2=addBox(.1,.1,.06,new THREE.MeshBasicMaterial({color:0x5a3a08}),s*(w-(big?.26:.22)),yr==null?y:yr,zr+.001,g);I.push([s,i1],[s,i2])}
 V.H=H;V.T=T;V.I=I}
function plakaTak(g,zf,zr,y,yr){const t=plaka();for(const [z,yy,ry] of[[zf,y,Math.PI],[zr,yr==null?y:yr,0]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.52,.115),new THREE.MeshBasicMaterial({map:t}));p.position.set(0,yy,z+(ry?-.01:.01));p.rotation.y=ry;g.add(p)}}


// ön/arka cam: profil kenarına paralel, dışa 2 cm itilmiş düzlem
function camP(g,a,b,w,mat,out){const dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,L),mat);const nz=-dy/L*(out||1),ny=dz/L*(out||1);/* gövde profilinin kenar yuvarlatması (.06) camı örtmesin: cam onun dışına konur */m.position.set(0,(a[1]+b[1])/2+ny*.075,(a[0]+b[0])/2+nz*.075);m.rotation.x=-Math.atan2(dy,dz)+Math.PI/2*(out||1)*0;m.lookAt(m.position.x,m.position.y+ny,m.position.z+nz);g.add(m);m.material.side=THREE.DoubleSide;return m}
/* Blender modelini trafik aracına takar: tekerler oyunun teker listesine, far/stop/sinyal lambaları ışık listelerine; cam koyu füme ve opak (içi boş gövde görünmesin) */
function modelTak(M,g,W,V,r,boya){const m=M.clone(true);const H=[],T=[],I=[];
 m.traverse(o=>{if(/^teker/.test(o.name)){o.rotation.order='YXZ';W.push({g:o,r});if(/_on_/.test(o.name))V.FW.push(W[W.length-1])}
  if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material,ad=mt&&mt.name;
  if(ad==='boya'){if(boya){o.material=mt.clone();o.material.color.set(boya)}o.userData.paint=true}else if(ad==='far'){o.material=mt.clone();H.push(o)}else if(ad==='stop'){o.material=mt.clone();T.push(o)}
  else if(ad==='sinyal'){o.material=mt.clone();const b=new THREE.Box3().setFromObject(o);I.push([(b.min.x+b.max.x)>0?1:-1,o])}
  else if(ad==='cam'){o.castShadow=false;o.material=mt.clone();o.material.transparent=false;o.material.opacity=1;o.material.depthWrite=true;o.material.color.setHex(0x0d1418);o.material.roughness=.06;o.material.metalness=.55}});
 g.add(m);V.H=H;V.T=T;V.I=I;return m}
function makeVeh2(type){const g=new THREE.Group();g.userData.dinamik=1;g.rotation.order='YXZ';const W=[];const col=type==='taksi'?'#f2c200':PALET[Math.floor(Math.random()*PALET.length)];const pm=P(col,{shininess:95,specular:0x777777});
 const V={g,W,type,len:4.4,wid:1.8,spd0:19,spd:19,i:0,dir:1,off:0,on:false,brake:false,honk:0,crashT:0,FW:[],pitch:0};const paint=m=>{m.userData.paint=true;return m};const glass=GLS||(GLS=new THREE.MeshStandardMaterial({color:0x18222a,roughness:.12,metalness:.35,envMapIntensity:.55}));
 TAKSI_P=type==='taksi'?1:0;let sub=type==='taksi'?'sedan':type;if(type==='oto'){const r=Math.random();sub=r<.45?'sedan':r<.8?'hatch':'suv'}
 /* Blender otomobil modeli (Emre, 12 Ara 2026: karşıdan gelen araçlar "kutu gibi" olmasın): sedan, hatchback, SUV ve taksi
    oyuncunun Serbest Sürüş otomobilinin modelinden; her araç kendi boyası, farı, stop ve sinyal lambasıyla. Model yüklenmediyse eski gövde. */
 if(sub==='suv'&&window.TRAFIK_SUV){/* SUV: kendi Blender modeli (araclar/suv/suv.py → www/model/suv.glb) */modelTak(TRAFIK_SUV,g,W,V,.36,col);plakaTak(g,-2.36,2.22,.7,.8);V.len=4.4;V.wid=1.95;V.spd0=V.spd=20+Math.random()*3}
 else if(window.TRAFIK_OTO&&(sub==='sedan'||sub==='hatch'||sub==='suv')){const m=TRAFIK_OTO.clone(true);const H=[],T=[],I=[];
  m.traverse(o=>{if(/^teker/.test(o.name)){o.rotation.order='YXZ';W.push({g:o,r:.29});if(/_on_/.test(o.name))V.FW.push(W[W.length-1])}
   if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material,ad=mt&&mt.name;
   if(ad==='boya'){o.material=mt.clone();o.material.color.set(col);o.material.envMapIntensity=1.1;o.userData.paint=true}
   else if(ad==='far'){o.material=mt.clone();H.push(o)}else if(ad==='stop'){o.material=mt.clone();T.push(o)}
   else if(ad==='sinyal'){o.material=mt.clone();const b=new THREE.Box3().setFromObject(o);I.push([(b.min.x+b.max.x)>0?1:-1,o])}
   else if(ad==='cam'){o.castShadow=false}});
  m.position.z=1.24;/* model 1,1 m arkadan 3,58 m öne uzanır: ortası araç merkezine */
  if(sub==='hatch'){m.scale.set(.98,1,.88);m.position.z=1.24*.88}else if(sub==='suv'){m.scale.set(1.04,1.14,1.02);m.position.z=1.24*1.02}
  g.add(m);V.H=H;V.T=T;V.I=I;V.len=sub==='hatch'?4.15:4.7;V.wid=sub==='suv'?2.05:1.98;V.spd0=V.spd=(sub==='suv'?20:19)+Math.random()*3;if(type==='taksi')taksiSus(g,V)}
 else if(sub==='sedan'){const w=1.78;
  paint(prof([[-2.3,.38],[-2.32,.7],[-2.2,.82],[-1.25,.95],[-.55,1.42],[.65,1.44],[1.4,1.02],[2.25,.96],[2.32,.72],[2.28,.38]],w,pm,g));
  prof([[-1.18,.97],[-.55,1.38],[.62,1.4],[1.32,1.0]],w+.02,glass,g,.02);camP(g,[-1.25,.95],[-.55,1.42],w*.9,glass);camP(g,[.65,1.44],[1.4,1.02],w*.9,glass);addBox(.05,.42,.06,MAT.dark,w/2+.005,1.17,.05,g);addBox(.05,.42,.06,MAT.dark,-w/2-.005,1.17,.05,g);
  addBox(w+.02,.18,.1,MAT.dark2,0,.42,-2.33,g);addBox(w+.02,.18,.1,MAT.dark2,0,.42,2.3,g);addBox(.9,.18,.05,MAT.dark,0,.62,-2.33,g);
  for(const z of[-1.42,1.38])for(const x of[-.8,.8]){const wh=wheel(.33,.22,x,.33,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.33,2.31,.62,.72,.8);plakaTak(g,-2.37,2.36,.42,.44);aynalar(g,.88,1.0,-.62,pm);V.len=4.6;V.wid=1.8;V.spd0=V.spd=19+Math.random()*3;if(type==='taksi')taksiSus(g,V)}
 else if(sub==='hatch'){const w=1.74;
  paint(prof([[-1.95,.38],[-1.98,.72],[-1.8,.84],[-1.0,.97],[-.35,1.45],[1.05,1.47],[1.9,1.2],[1.98,.72],[1.95,.38]],w,pm,g));
  prof([[-.95,.99],[-.35,1.41],[1.02,1.43],[1.82,1.18],[1.86,1.0]],w+.02,glass,g,.02);camP(g,[-1.0,.97],[-.35,1.45],w*.9,glass);camP(g,[1.05,1.47],[1.9,1.2],w*.86,glass);addBox(.05,.4,.06,MAT.dark,w/2+.005,1.18,.3,g);addBox(.05,.4,.06,MAT.dark,-w/2-.005,1.18,.3,g);
  addBox(w+.02,.18,.1,MAT.dark2,0,.42,-1.98,g);addBox(w+.02,.18,.1,MAT.dark2,0,.42,1.96,g);
  for(const z of[-1.25,1.25])for(const x of[-.78,.78]){wheel(.32,.21,x,.32,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-1.99,1.99,.6,.74,.95);plakaTak(g,-2.03,2.02,.42,.5);aynalar(g,.86,1.02,-.4,pm);V.len=4;V.wid=1.76;V.spd0=V.spd=18+Math.random()*3}
 else if(sub==='suv'){const w=1.88;
  paint(prof([[-2.3,.5],[-2.33,.9],[-2.15,1.04],[-1.35,1.15],[-.75,1.68],[1.75,1.7],[2.3,1.55],[2.33,.9],[2.3,.5]],w,pm,g));
  prof([[-1.28,1.17],[-.75,1.64],[1.72,1.66],[2.2,1.5],[2.22,1.2]],w+.02,glass,g,.02);camP(g,[-1.35,1.15],[-.75,1.68],w*.9,glass);for(const z of[.25,1.25])for(const s of[1,-1])addBox(.05,.45,.07,MAT.dark,s*(w/2+.005),1.4,z,g);
  addBox(w+.04,.3,.12,MAT.dark2,0,.55,-2.34,g);addBox(w+.04,.3,.12,MAT.dark2,0,.55,2.33,g);for(const s of[1,-1])addBox(.06,.08,3.2,MAT.dark,s*.7,1.74,.5,g);
  for(const z of[-1.45,1.45])for(const x of[-.85,.85]){wheel(.38,.25,x,.38,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.34,2.34,.66,.92,1.1);plakaTak(g,-2.4,2.4,.55,.6);aynalar(g,.95,1.2,-.85,pm);V.len=4.7;V.wid=1.9;V.spd0=V.spd=19+Math.random()*3}
 else if(type==='dolmus'&&window.TRAFIK_DOLMUS){/* dolmuş: Blender modeli (araclar/dolmus/dolmus.py → www/model/dolmus.glb), tabela ve plakalar oyundan */
  const m=TRAFIK_DOLMUS.clone(true);const H=[],T=[],I=[];
  m.traverse(o=>{if(/^teker/.test(o.name)){o.rotation.order='YXZ';W.push({g:o,r:.37});if(/_on_/.test(o.name))V.FW.push(W[W.length-1])}
   if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material,ad=mt&&mt.name;
   if(ad==='boya'){o.userData.paint=true}else if(ad==='far'){o.material=mt.clone();H.push(o)}else if(ad==='stop'){o.material=mt.clone();T.push(o)}
   else if(ad==='sinyal'){o.material=mt.clone();const b=new THREE.Box3().setFromObject(o);I.push([(b.min.x+b.max.x)>0?1:-1,o])}else if(ad==='cam'){o.castShadow=false;/* koyu füme yolcu camı: içi boş gövde görünmesin */o.material=mt.clone();o.material.transparent=false;o.material.opacity=1;o.material.depthWrite=true;o.material.color.setHex(0x0d1418);o.material.roughness=.06;o.material.metalness=.55}});
  g.add(m);V.H=H;V.T=T;V.I=I;
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:ctex(256,64,(q,ww,h)=>{q.fillStyle='#f2c230';q.fillRect(0,0,ww,h);q.fillStyle='#111';q.font='800 40px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(L==='tr'?'DOLMUŞ':'MINIBUS',ww/2,48)})}));sg.position.set(0,2.84,-1.2);sg.rotation.y=Math.PI;g.add(sg);addBox(1.24,.34,.08,MAT.dark,0,2.84,-1.15,g);addBox(.06,.2,.06,MAT.dark,-.4,2.66,-1.15,g);addBox(.06,.2,.06,MAT.dark,.4,2.66,-1.15,g);
  plakaTak(g,-3.13,3.12,.5,.6);V.len=6.2;V.wid=2.3;V.spd0=V.spd=16+Math.random()*2}
 else if(type==='dolmus'){const w=2.0,cm=P('#f1ead2',{shininess:80});
  paint(prof([[-2.95,.42],[-3.0,1.0],[-2.75,1.25],[-2.2,1.55],[-1.75,2.55],[2.9,2.6],[2.98,2.4],[2.98,.42]],w,cm,g));
  prof([[-2.15,1.58],[-1.75,2.48],[-1.2,2.5],[-1.2,1.6]],w+.02,glass,g,.02);camP(g,[-2.2,1.55],[-1.75,2.55],w*.92,glass);for(let k=0;k<4;k++)addBox(w+.02,.62,.92,glass,0,2.02,-.5+k*.95,g);addBox(w-.3,.7,.05,glass,0,1.95,2.99,g);
  addBox(w+.02,.22,5.9,P('#d9a21b'),0,.95,0,g);addBox(w+.04,.22,.1,MAT.dark2,0,.5,-3.0,g);addBox(w+.04,.22,.1,MAT.dark2,0,.5,2.99,g);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:ctex(256,64,(q,ww,h)=>{q.fillStyle='#f2c230';q.fillRect(0,0,ww,h);q.fillStyle='#111';q.font='800 40px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(L==='tr'?'DOLMUŞ':'MINIBUS',ww/2,48)})}));sg.position.set(0,2.72,-1.6);sg.rotation.y=Math.PI;g.add(sg);addBox(1.24,.34,.08,MAT.dark,0,2.72,-1.55,g);
  for(const z of[-1.95,2.0])for(const x of[-.92,.92]){wheel(.37,.24,x,.37,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-3.01,3.0,.72,.95,1.0);plakaTak(g,-3.05,3.04,.5,.55);aynalar(g,1.02,1.75,-2.1,cm);V.len=6;V.wid=2;V.spd0=V.spd=17}
 else if(type==='doblo'){/* hafif ticari servis aracı: Bursa yapımı yüksek tavanlı kombi sınıfı (4,39 m, en 1,83, boy 1,85, dingil arası 2,75).
   Tanınan çizgiler: kısa ve yüksek motor kaputu, çok yatık uzun ön cam, kutu gibi düz tavan ve dik arka, kapıların altında siyah sürtünme bandı,
   iri siyah tamponlar ve çamurluk dodikleri, ön çamurluğa doğru geriye uzanan büyük farlar, arka köşelerde dikey uzun stop lambaları, arka çift kanat kapı. */
  const w=1.83,bm=P('#f6f7f5',{shininess:90,specular:0x777777}),sy=MAT.dark2;
  const SM=window.TRAFIK_SERVIS,FH=[],FT=[];/* Blender modeli (araclar/servis/servis.py → www/model/servis.glb); yüklenmezse eski gövde */
  if(SM){modelTak(SM,g,W,V,.31)}else{
  paint(prof([[-2.2,.42],[-2.21,.86],[-2.1,.97],[-1.58,1.1],[-.52,1.83],[1.95,1.86],[2.14,1.8],[2.18,1.5],[2.18,.42]],w,bm,g,.09));
  prof([[-1.5,1.14],[-.55,1.79],[1.9,1.8],[1.9,1.2],[-1.0,1.2]],w+.02,glass,g,.02);camP(g,[-1.58,1.1],[-.52,1.83],w*.88,glass);
  /* kapı aralıkları ve sürgülü kapı rayı */for(const s2 of[1,-1]){addBox(.02,.95,.025,MAT.dark,s2*(w/2+.006),1.02,-.42,g);addBox(.02,.95,.025,MAT.dark,s2*(w/2+.006),1.02,.5,g);addBox(.02,.03,1.3,MAT.dark,s2*(w/2+.006),1.62,1.2,g);addBox(.04,.05,.22,sy,s2*(w/2+.02),1.05,-.3,g);addBox(.04,.05,.22,sy,s2*(w/2+.02),1.05,.65,g)
   addBox(.05,.12,3.3,sy,s2*(w/2+.015),.78,.05,g)/* sürtünme bandı */}
  for(const z of[-1.375,1.375])for(const s2 of[1,-1])arch(g,s2*(w/2),z,.36,s2);
  /* ön: siyah tampon, ızgara, büyük farlar (çamurluğa doğru geriye), sis lambaları */addBox(w+.06,.36,.18,sy,0,.6,-2.3,g);addBox(1.0,.16,.05,MAT.dark,0,.9,-2.31,g);addBox(1.05,.03,.05,MAT.chrome,0,.98,-2.31,g);
  for(const s2 of[1,-1]){const fr=addBox(.46,.17,.42,new THREE.MeshStandardMaterial({color:0xdfe6ec,roughness:.15,metalness:.3}),s2*.62,.93,-2.1,g);fr.rotation.x=.24;addBox(.47,.03,.43,MAT.dark,s2*.62,.835,-2.08,g).rotation.x=.24;FH.push(fr);addBox(.12,.08,.05,P('#f4f4ea',{emissive:0x666655}),s2*.62,.56,-2.4,g)}
  /* arka: dikey stop lambaları, çift kanat kapı, arka camlar, üçüncü stop */addBox(w+.06,.3,.16,sy,0,.55,2.3,g);
  for(const s2 of[1,-1]){FT.push(addBox(.16,.62,.05,new THREE.MeshStandardMaterial({color:0x9a1010,emissive:0x330000,roughness:.3}),s2*(w/2-.1),1.18,2.285,g));addBox(.66,.5,.03,glass,s2*.36,1.45,2.285,g)}
  addBox(.03,1.35,.04,MAT.dark,0,1.12,2.29,g);addBox(.3,.06,.04,P('#b01515',{emissive:0x440000}),0,1.83,2.28,g);addBox(.18,.05,.04,MAT.chrome,.16,1.05,2.29,g);
  }
  /* tavan barları, merdiven, iş yazısı */for(const s2 of[1,-1])addBox(.05,.06,2.6,MAT.chrome,s2*.62,1.93,.7,g);for(const z of[-.3,.6,1.5])addBox(1.3,.04,.05,MAT.chrome,0,1.96,z,g);
  for(const s2 of[1,-1])addBox(.06,.05,2.2,P('#c9ccd0'),s2*.22,2.02,.75,g);for(let k=0;k<8;k++)addBox(.46,.04,.04,P('#c9ccd0'),0,2.02,-.25+k*.3,g);
  const st=ctex(512,64,(q,ww,h)=>{q.fillStyle='#f6f7f5';q.fillRect(0,0,ww,h);q.fillStyle='#e8701a';q.fillRect(0,40,ww,16);q.fillStyle='#22313f';q.font='800 34px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(L==='tr'?'RÜZGÂR SAHA SERVİS · 7/24':'WIND FARM FIELD SERVICE · 24/7',ww/2,32)});
  for(const s2 of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.3),new THREE.MeshBasicMaterial({map:st,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s2*(w/2+.012),1.32,1.0);m.rotation.y=s2*Math.PI/2;g.add(m)}
  V.beac=ledBar(g,2.08,-.25,.9,[0xff9a1a,0xff9a1a,0xff9a1a]);
  if(SM){plakaTak(g,-2.37,2.33,.55,.62)}else{
  for(const z of[-1.375,1.375])for(const x of[-.79,.79]){wheel(.31,.21,x,.31,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.33,2.31,.66,.72,.7);for(const h of[...V.H,...V.T])g.remove(h);V.H=FH;V.T=FT;plakaTak(g,-2.4,2.39,.55,.62);aynalar(g,.95,1.25,-1.3,sy);}V.len=4.4;V.wid=1.85;V.spd0=V.spd=20}
 else if(['jandarma','ambulans','arazoz','ekip'].includes(type))acilArac(type,V,g,W,glass,paint);
 else if(type==='otobus'&&window.TRAFIK_OTOBUS){/* şehirlerarası otobüs: Blender modeli (araclar/otobus/otobus.py → www/model/otobus.glb); güzergâh tabelası ve plakalar oyundan */
  modelTak(TRAFIK_OTOBUS,g,W,V,.52);
  const ds=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.3),new THREE.MeshBasicMaterial({map:ctex(512,80,(q,ww,h)=>{q.fillStyle='#0b0d0c';q.fillRect(0,0,ww,h);q.fillStyle='#ffb21a';q.font='700 46px monospace';q.textAlign='center';q.fillText(L==='tr'?'ŞEHİRLERARASI':'INTERCITY',ww/2,58)})}));ds.position.set(0,3.2,-5.9);ds.rotation.y=Math.PI;ds.rotation.x=-.32;g.add(ds);
  plakaTak(g,-6.21,6.19,.75,.95);V.len=12.3;V.wid=2.6;V.spd0=V.spd=21}
 else if(type==='otobus'){const w=2.52,bm=P('#f4f5f3',{shininess:85});
  paint(prof([[-6.0,.55],[-6.05,2.2],[-5.85,3.25],[-5.4,3.55],[5.8,3.55],[6.05,3.3],[6.05,.55]],w,bm,g,.1));
  prof([[-6.02,1.55],[-5.88,3.15],[-5.5,3.4],[-5.3,1.55]],w+.02,glass,g,.03);addBox(w+.03,1.05,10.4,glass,0,2.55,.55,g);for(let k=0;k<7;k++)addBox(w+.04,1.06,.08,MAT.dark,0,2.55,-4.2+k*1.6,g);
  addBox(w+.03,.3,12.1,P('#b3202a'),0,1.55,0,g);addBox(w+.03,.12,12.1,P('#20304a'),0,1.32,0,g);addBox(.04,2.2,1.0,glass,w/2+.01,1.55,-4.9,g);
  addBox(w+.03,.4,.14,MAT.dark2,0,.75,-6.07,g);addBox(w+.03,.4,.14,MAT.dark2,0,.75,6.07,g);addBox(w-.4,.5,.05,MAT.dark,0,3.25,6.07,g);
  const ds=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.3),new THREE.MeshBasicMaterial({map:ctex(512,80,(q,ww,h)=>{q.fillStyle='#0b0d0c';q.fillRect(0,0,ww,h);q.fillStyle='#ffb21a';q.font='700 46px monospace';q.textAlign='center';q.fillText(L==='tr'?'ŞEHİRLERARASI':'INTERCITY',ww/2,58)})}));ds.position.set(0,3.32,-6.07);ds.rotation.y=Math.PI;g.add(ds);
  for(const z of[-4.1,3.1,4.5])for(const x of[-1.1,1.1]){wheel(.52,.3,x,.52,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-6.08,6.08,1.0,1.0,1.2,true);plakaTak(g,-6.12,6.12,.75,.95);aynalar(g,1.32,2.6,-5.75,bm);V.len=12.1;V.wid=2.55;V.spd0=V.spd=21}
 else if(type==='pikap'&&window.TRAFIK_PIKAP){/* çift kabin pikap: Blender modeli (araclar/pikap/pikap.py → www/model/pikap.glb), kendi boyasıyla */
  modelTak(TRAFIK_PIKAP,g,W,V,.4,col);plakaTak(g,-2.88,2.89,.55,.56);V.len=5.6;V.wid=2.1;V.spd0=V.spd=18}
 else if(type==='pikap'){const w=1.86;
  paint(prof([[-2.7,.5],[-2.72,.98],[-2.5,1.12],[-1.75,1.2],[-1.15,1.82],[.55,1.84],[.65,1.18],[2.7,1.18],[2.72,.5]],w,pm,g));
  prof([[-1.7,1.22],[-1.15,1.78],[.52,1.8],[.56,1.25]],w+.02,glass,g,.02);camP(g,[-1.75,1.2],[-1.15,1.82],w*.9,glass);for(const s of[1,-1])addBox(.05,.5,.07,MAT.dark,s*(w/2+.005),1.5,-.35,g);
  addBox(w-.16,.06,1.95,MAT.dark,0,1.12,1.65,g);addBox(w,.4,.06,pm,0,1.0,2.7,g).userData.paint=true;addBox(.05,.36,2.0,MAT.dark2,w/2-.02,1.36,1.65,g);addBox(.05,.36,2.0,MAT.dark2,-w/2+.02,1.36,1.65,g);
  addBox(w+.04,.26,.12,MAT.dark2,0,.55,-2.74,g);addBox(w+.04,.2,.12,MAT.chrome,0,.55,2.74,g);
  for(const z of[-1.7,1.6])for(const x of[-.88,.88]){wheel(.4,.27,x,.4,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.74,2.73,.68,.95,1.0);plakaTak(g,-2.78,2.78,.55,.56);aynalar(g,.96,1.4,-1.5,pm);V.len=5.4;V.wid=1.9;V.spd0=V.spd=18}
 else if(type==='tir'){const cab=P(['#f3f3f0','#2a5ea8','#b51f1f','#e7e7e2'][Math.floor(Math.random()*4)],{shininess:80});const w=2.5;
  /* çekici: oyuncunun tırıyla aynı Blender modeli (www/model/tir.glb), kendi boyasıyla; model yoksa eski profil gövde */
  const TM=window.TRAFIK_TIR;let zon=-8.42;
  if(TM){const m=TM.clone(true);m.position.z=-3.3;/* modelin ön dingili −4,1 → dorsenin önündeki −7,4 */
   m.traverse(o=>{if(/^teker/.test(o.name)){o.rotation.order='YXZ';W.push({g:o,r:.56});if(/_on_/.test(o.name))V.FW.push(W[W.length-1])}
    if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material;if(!mt)return;
    if(mt.name==='boya'){o.material=mt.clone();o.material.color.copy(cab.color);o.userData.paint=true}else if(mt.name==='cam')o.castShadow=false});
   g.add(m);zon=-8.98}
  else{paint(prof([[-8.3,.75],[-8.36,2.4],[-8.2,3.55],[-7.7,3.85],[-6.2,3.85],[-6.1,.75]],w,cab,g,.12));prof([[-8.33,2.55],[-8.2,3.45],[-7.7,3.72],[-7.6,2.55]],w+.02,glass,g,.03);camP(g,[-8.36,2.5],[-8.22,3.5],w*.9,glass);
  addBox(w+.02,.5,.14,MAT.dark2,0,1.0,-8.4,g);addBox(1.5,.6,.06,MAT.chrome,0,1.85,-8.39,g);addBox(.06,.4,1.6,MAT.dark,w/2+.02,1.0,-7.2,g)}
  const tm=P(['#e6e6e2','#d9d9d3','#3a5f8a','#8a8f94'][Math.floor(Math.random()*4)],{shininess:30});const KD=window.TRAFIK_KASA;
  if(TM&&KD){/* kapalı kasa dorse Blender modeli (araclar/kasadorse/kasadorse.py; kalite taraması 15 Ara 2026): dikmeli yan duvar, alüminyum profil, iki kanatlı kapı ve kilit çubukları,
     I kiriş şasi, destek ayakları, yan koruma, takım kutusu, yedek teker, hava tankları, dingil, körük, çamurluk, paspas, alt koruma tamponu. Kasa rengi oyundan. */
   const d=KD.clone(true);d.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;if(o.material&&o.material.name==='kasa'){o.material=o.material.clone();o.material.color.copy(tm.color)}});g.add(d)}
  else{const tr=rbox(2.52,3.0,13.4,.06,tm,0,2.55,1.0,g);tr.userData.paint=false;addBox(2.3,.22,13.2,MAT.dark2,0,.95,1.0,g);
  for(let k=0;k<14;k++)addBox(2.54,2.9,.04,P('#c9cbcd',{shininess:40}),0,2.55,-5.6+k*.98,g)}
  for(const z of(TM?[5.0,6.3,7.6]:[-7.4,-5.2,-4.0,5.0,6.3,7.6]))for(const x of[-1.05,1.05]){wheel(.52,.36,x,.52,z,g,W);if(z<-7)V.FW.push(W[W.length-1])}
  isiklar(V,g,zon,7.72,.95,1.0,1.05,true);plakaTak(g,zon-.04,7.74,.85,.9);if(!TM)aynalar(g,1.32,2.8,-7.9,cab);V.len=16.5;V.wid=2.55;V.spd0=V.spd=17}
 else if(type==='kar'){/* kar küreme ve tuzlama kamyonu (karayolları turuncusu): önde açılı kar bıçağı, arkada tuz serpme kasası, tavanda turuncu tepe lambası */
  const tur=P('#f07a12',{shininess:70}),w=2.45;paint(prof([[-4.2,.75],[-4.25,2.3],[-4.1,3.15],[-3.6,3.3],[-2.4,3.3],[-2.3,.75]],w,tur,g,.1));prof([[-4.22,2.4],[-4.1,3.05],[-3.62,3.18],[-3.55,2.4]],w+.02,glass,g,.03);camP(g,[-4.25,2.35],[-4.12,3.1],w*.9,glass);
  addBox(w+.02,.45,.14,MAT.dark2,0,1.0,-4.3,g);const bc=P('#e8e2d0',{shininess:30});const bk=addBox(3.1,1.0,.12,bc,0,.72,-5.15,g);bk.rotation.y=.42;addBox(3.0,.12,.14,P('#c41818'),0,1.26,-5.12,g).rotation.y=.42;for(const x of[-.7,.7])addBox(.12,.12,.9,MAT.dark,x,.8,-4.7,g);
  addBox(w,.25,5.2,MAT.dark2,0,1.0,.4,g);const ks=addBox(w-.1,1.3,3.8,P('#9aa0a6',{shininess:40}),0,1.95,.7,g);addBox(w-.3,.12,3.6,P('#d9d2c2'),0,2.66,.7,g);addBox(.6,.5,.7,MAT.dark,0,1.05,3.0,g);
  for(const z of[-3.5,1.4,2.7])for(const x of[-1.0,1.0]){wheel(.52,.36,x,.52,z,g,W);if(z<-3)V.FW.push(W[W.length-1])}
  isiklar(V,g,-4.3,3.35,.95,1.25,1.2,true);plakaTak(g,-4.34,3.36,.85,.95);aynalar(g,1.3,2.5,-3.9,tur);V.beac=ledBar(g,3.42,-3.0,1.5,[0xff9a1a,0xff9a1a,0xff9a1a,0xff9a1a]);
  V.len=8.6;V.wid=2.5;V.spd0=V.spd=11;V.kar=1}
 else if(type==='hasat'){/* hasat mevsimi: traktör ve arkasında balya yüklü tek dingilli römork */makeTraktor(g,W,V,glass);
  const rm=new THREE.Group();rm.position.z=1.6;g.add(rm);addBox(.08,.08,1.0,MAT.dark,0,.7,.4,rm);const yes=P('#3d6b3a',{shininess:20});addBox(2.2,.12,4.2,P('#7a5a32',{shininess:8}),0,.95,3.0,rm);
  for(const x of[-1.1,1.1])addBox(.06,.5,4.2,yes,x,1.25,3.0,rm);addBox(2.2,.5,.06,yes,0,1.25,5.1,rm);wheel(.52,.3,1.25,.52,3.0,rm,W);wheel(.52,.3,-1.25,.52,3.0,rm,W);
  const bal=P('#d8b45a',{shininess:6});for(let y=0;y<3;y++)for(let k=0;k<(y===2?3:4);k++)for(const x of[-.52,.52]){const b=addBox(1.0,.48,.95,bal,x,1.26+y*.49,1.35+k*1.0+(y===2?.5:0),rm);b.rotation.y=(hash2(k,y)-.5)*.06}
  isiklar(V,g,-2.15,6.8,.26,1.34,1.0);traktorIsik(V,false);V.len=8.8;V.wid=2.3;V.spd0=V.spd=7}
 else{ // traktör (kırmızı, arkası römorklu değil)
  makeTraktor(g,W,V,glass);isiklar(V,g,-2.15,1.37,.26,1.34,1.2);traktorIsik(V,true);V.len=3.6;V.wid=2.1;V.spd0=V.spd=7.5}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.visible=false;scene.add(g);return V}
/* İstanbul taksisi: sarı sedan, tavanda yeşil yanan TAKSİ lambası; arka camda taksicilerin gerçekte yazdığı vefa yazısı ve küçük ay yıldız */
function taksiSus(g,V){const tr=L==='tr';
 const lmp=ctex(256,72,(q,w,h)=>{q.fillStyle='#101412';q.fillRect(0,0,w,h);q.fillStyle='#2bff6a';q.shadowColor='#2bff6a';q.shadowBlur=14;q.font='800 54px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(tr?'TAKSİ':'TAXI',w/2,56)});
 addBox(.78,.24,.3,P('#f2c200'),0,1.56,.15,g);for(const [z,ry] of[[-.006,Math.PI],[.306,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.74,.2),new THREE.MeshBasicMaterial({map:lmp}));m.position.set(0,1.57,z);m.rotation.y=ry;g.add(m)}
 const yz=ctex(512,220,(q,w,h)=>{q.clearRect(0,0,w,h);
  turkBayragi(q,w/2-33,6,44,false);
  q.fillStyle='#f4f4f0';q.font='800 40px "Barlow Condensed",sans-serif';q.textAlign='center';
  const sat=tr?['ŞEHİT AİLELERİ','VE GAZİLERE','ÜCRETSİZDİR']:["FREE FOR MARTYRS'",'FAMILIES','AND VETERANS'];sat.forEach((t,k)=>q.fillText(t,w/2,94+k*42))});
 const m=camP(g,[.66,1.43],[1.39,1.03],1.5,new THREE.MeshBasicMaterial({map:yz,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.position.multiplyScalar(1);m.renderOrder=2;
 V.taksi=1;V.spd0=V.spd=20+Math.random()*3}
/* Klasik kırmızı Türk traktörü (köylerin 1970'lerden beri bildiği iki çeker biçim; marka adı ve logosu yok, HUKUK kural 4).
   Gerçeğe yakın ölçü: boy ≈3,6 m, dingil arası 2,1 m, arka lastik ≈1,56 m, ön lastik ≈0,8 m. Kırmızı kaput ve çamurluk,
   gri motor ve şanzıman gövdesi, ön ağırlıklar, dik egzoz, hava filtresi kabı, açık oturak ve dört direkli güneşlik. */
/* Blender traktörde far yuvaları z=-2,19'da (ön yüz -2,215), stop yuvaları x=±0,95 y=1,25 z=1,43: oyunun lambaları yuvaların önüne alınır
   (ChatGPT incelemesi, PR #13). Hasat römorkunun arka lambaları römorkta kalır. */
function traktorIsik(V,arka){if(!V.trkModel)return;for(const h of V.H)h.position.z=-2.25;
 for(const [s,o] of V.I)if(o.position.z<0)o.position.z=-2.25;if(!arka)return;
 for(const t of V.T){t.position.x=Math.sign(t.position.x)*.95;t.position.y=1.25;t.position.z=1.47}
 for(const [s,o] of V.I)if(o.position.z>0){o.position.x=s*.72;o.position.y=1.25;o.position.z=1.471}}
function makeTraktor(g,W,V,glass){
  /* Blender modeli (araclar/traktor/traktor.py → www/model/traktor.glb; kalite taraması 15 Ara 2026): kaput, ızgara, döküm motor, kavisli çamurluk,
     V tırnaklı lastik, krem jant, güneşlik, üç nokta askı. Far ve stop lambalarını isiklar() takar. Model yüklenmediyse aşağıdaki eski gövde. */
  if(window.TRAFIK_TRAKTOR){const n=W.length;modelTak(TRAFIK_TRAKTOR,g,W,V,.78);for(let i=n;i<W.length;i++)if(/_on_/.test(W[i].g.name))W[i].r=.40;
   try{if(window.YASAM_KOYLU){const d=YASAM_KOYLU(g,0,.62,0);d.position.y=.9;d.userData.surucu=1}}catch(e){}V.trkModel=1;return}
  const rd=P('#c3261a',{shininess:70,specular:0x553333}),gr=P('#8d9296',{shininess:45}),dk=MAT.dark;
  const kp=prof([[-2.12,.95],[-2.17,1.40],[-2.02,1.53],[-.36,1.60],[-.30,.95]],.80,rd,g,.05);kp.userData.paint=false;
  addBox(.64,.44,1.85,gr,0,.76,-1.17,g);addBox(.74,.58,1.05,gr,0,.80,.18,g);addBox(.70,.32,.5,gr,0,.86,.85,g);
  /* ön ızgara: siyah zemin, krom çubuklar */addBox(.66,.44,.05,dk,0,1.18,-2.19,g);for(let k=0;k<5;k++)addBox(.62,.03,.06,MAT.chrome,0,1.02+k*.08,-2.2,g);
  /* ön dingil ve ağırlıklar */addBox(1.5,.12,.16,dk,0,.48,-1.45,g);addBox(.3,.3,.3,gr,0,.62,-2.2,g);const ag=P('#4b5054',{shininess:25});for(let k=0;k<5;k++)addBox(.78,.26,.065,ag,0,.64,-2.33-k*.075,g);
  /* dik egzoz (susturucu + boru) ve hava filtresi kabı */addCyl(.075,.075,.42,10,dk,.27,1.78,-.78,g);addCyl(.045,.045,.62,8,dk,.27,2.3,-.78,g);addCyl(.06,.045,.06,8,MAT.chrome,.27,2.62,-.78,g);
  addCyl(.09,.07,.2,10,dk,-.25,1.72,-1.05,g);addCyl(.03,.03,.14,6,dk,-.25,1.66,-1.05,g);
  /* torpido, direksiyon, oturak */addBox(.5,.32,.12,dk,0,1.66,-.28,g);const kl=addCyl(.03,.03,.5,6,dk,0,1.78,-.12,g);kl.rotation.x=-.6;
  const dr=new THREE.Mesh(new THREE.TorusGeometry(.19,.022,6,18),dk);dr.position.set(0,1.98,.03);dr.rotation.x=-1.0;g.add(dr);
  addBox(.48,.08,.42,dk,0,1.34,.62,g);addBox(.46,.36,.07,dk,0,1.55,.84,g);addBox(.8,.05,.9,P('#3a3d40'),0,1.1,.3,g);
  /* arka çamurluklar: tekerin üstünü saran yarım silindir + üst tabla */
  const cg=new THREE.CylinderGeometry(.93,.93,.54,20,1,true,.25,Math.PI-.55);cg.rotateZ(Math.PI/2);
  for(const s of[1,-1]){const c=new THREE.Mesh(cg,rd.clone());c.material.side=THREE.DoubleSide;c.position.set(s*.95,.82,.65);c.castShadow=true;g.add(c);addBox(.12,.06,.75,rd,s*.62,1.12,.55,g);addBox(.03,.3,.8,rd,s*.68,.98,.6,g)}
  /* arka panel (stop lambaları), çeki demiri */addBox(.86,.3,.08,rd,0,1.2,1.32,g);addBox(.24,.08,.4,dk,0,.55,1.3,g);
  /* güneşlik: dört direk, kırmızı-beyaz tavan */
  for(const x of[-.66,.66]){addBox(.05,1.36,.05,dk,x,1.82,1.08,g);addBox(.05,1.36,.05,dk,x,1.82,-.12,g)}
  addBox(1.46,.05,1.5,rd,0,2.52,.48,g);addBox(1.48,.06,.12,P('#efefea'),0,2.52,-.29,g);addBox(1.48,.06,.12,P('#efefea'),0,2.52,1.25,g);
  /* tekerler: arka 1,56 m, ön 0,8 m; arka lastikte V tırnaklar */
  const lg=new THREE.BoxGeometry(.24,.06,.1),lm=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.95});
  for(const s of[1,-1]){const w=wheel(.78,.46,s*.95,.78,.65,g,W);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;for(const h of[1,-1]){const t=new THREE.Mesh(lg,lm);t.position.set(h*.11,Math.cos(a)*.775,Math.sin(a)*.775);t.rotation.set(a,h*.45,0,'XYZ');w.add(t)}}}
  wheel(.40,.2,.72,.40,-1.45,g,W);V.FW.push(W[W.length-1]);wheel(.40,.2,-.72,.40,-1.45,g,W);V.FW.push(W[W.length-1]);
  /* sürücü: açık kabinde köylü amca, eller direksiyonda (Emre, 6 Aralık 2026: 'hayalet sürüş') */
  try{if(window.YASAM_KOYLU){const d=YASAM_KOYLU(g,0,.62,0);d.position.y=.9;d.userData.surucu=1}}catch(e){}
  }
makeVeh=makeVeh2;
// tekerlek: yuvarlatılmış lastik (lathe) + jant kapağı dokusu (5 kollu), geometri önbellekli
const WG={};let JT=null,JM=null,TM=null;
function wheel2(r,w,x,y,z,parent,arr){const k=r.toFixed(2)+'_'+w.toFixed(2);if(!WG[k]){const pts=[];const n=8;for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI;pts.push(new THREE.Vector2(r*.62+Math.cos(a)*r*.38*(i===0||i===n?.9:1)+ (Math.abs(Math.sin(a))<.98?r*.0:0),Math.sin(a)*w/2))}
  const tg=new THREE.LatheGeometry(pts,22);tg.rotateZ(Math.PI/2);WG[k]={tg,rg:new THREE.CylinderGeometry(r*.6,r*.6,w*.92,18)};WG[k].rg.rotateZ(Math.PI/2)}
 if(!JT){JT=ctex(128,128,(q,ww,h)=>{q.fillStyle='#b9bec2';q.fillRect(0,0,ww,h);const c=ww/2;q.fillStyle='#2a2d30';for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;q.beginPath();q.ellipse(c+Math.cos(a)*34,c+Math.sin(a)*34,14,20,a,0,7);q.fill()}q.fillStyle='#8e9499';q.beginPath();q.arc(c,c,14,0,7);q.fill();q.strokeStyle='#6f757a';q.lineWidth=6;q.beginPath();q.arc(c,c,60,0,7);q.stroke()});
  JM=[new THREE.MeshStandardMaterial({color:0x9aa0a5,roughness:.35,metalness:.6}),new THREE.MeshStandardMaterial({map:JT,roughness:.35,metalness:.5}),new THREE.MeshStandardMaterial({map:JT,roughness:.35,metalness:.5})];TM=new THREE.MeshStandardMaterial({color:0x1b1c1e,roughness:.9})}
 const g=new THREE.Group();g.rotation.order='YXZ';g.position.set(x,y,z);const ty=new THREE.Mesh(WG[k].tg,TM);ty.castShadow=true;g.add(ty);const rim=new THREE.Mesh(WG[k].rg,JM);g.add(rim);parent.add(g);arr&&arr.push({g,r});return g}
wheel=wheel2;


// davranış: fren lambası, gece farı, sinyal/dörtlü, ön teker dönüşü, frenle yunuslama
window.vehAnim=function(c,dt,h){const night=CUR_TOD==='gece'||CUR_TOD==='aksam';const prev=c._v==null?c.cur:c._v;const dec=(prev-(c.cur||0))/Math.max(dt,1e-3);c._v=c.cur;
 const br=c.brake||dec>1.2;if(c.T)for(const t of c.T){t.material.emissive.setHex(br?0xff1a1a:night?0x661010:0x220000);t.material.emissiveIntensity=br?1.6:1}
 if(c.H)for(const t of c.H){t.material.emissive.setHex(night?0xfff1c8:0x000000);t.material.emissiveIntensity=night?1.3:0}
 const tt=(G&&G.t)||0;const haz=c.yield&&(c.cur||0)<2;const on=Math.floor(tt*2.6)%2===0;if(c.I)for(const[s,m]of c.I)m.material.color.setHex(haz&&on?0xffa31a:0x5a3a08);
 const ph=h-(c._h==null?h:c._h);c._h=h;let st=Math.max(-.45,Math.min(.45,(Math.abs(ph)<1?ph:0)/Math.max(dt,1e-3)*.35));c._st=(c._st||0)+(st-(c._st||0))*.2;for(const w of c.FW||[])w.g.rotation.y=c._st;
 c.pitch+=((br?.03:dec<-0.8?-.012:0)-c.pitch)*Math.min(1,dt*6);c.g.rotation.x=c.pitch};

// eskort ve polis: gerçek LED tepe lambası (gövde + mercekler + gece ışığı), direkli GENİŞ YÜK levhası
function ledBar(g,y,z,w,cols){const h=new THREE.Group();h.position.set(0,y,z);g.add(h);
 const base=new THREE.Mesh(new THREE.BoxGeometry(w,.09,.34),new THREE.MeshStandardMaterial({color:0x1a1c1f,roughness:.5,metalness:.4}));h.add(base);
 for(const s of[1,-1]){const ft=new THREE.Mesh(new THREE.BoxGeometry(.08,.09,.24),base.material);ft.position.set(s*(w/2-.18),-.08,0);h.add(ft)}
 const out=[];const n=cols.length;const lw=(w-.06)/n;
 cols.forEach((c,i)=>{const x=-w/2+.03+lw*(i+.5);const dim=new THREE.Mesh(new THREE.BoxGeometry(lw-.03,.13,.3),new THREE.MeshStandardMaterial({color:c,roughness:.15,metalness:.1,transparent:true,opacity:.55}));dim.position.set(x,.1,0);h.add(dim);
  const lit=new THREE.Mesh(new THREE.BoxGeometry(lw-.02,.135,.305),new THREE.MeshBasicMaterial({color:c}));lit.position.copy(dim.position);h.add(lit);out.push(lit)});
 return out}
mkEsc=function(){const E=makeVeh('pikap');E.g.traverse(o=>{if(o.isMesh&&o.userData.paint){if(o.material&&o.material.name==='boya'){o.material=o.material.clone();o.material.color.set('#f4f4f0')}else o.material=P('#f4f4f0',{shininess:80})}});
 const L1=ledBar(E.g,1.94,-.35,1.5,[0xff9a1a,0xff9a1a,0xff9a1a,0xff9a1a]);E.beac=[{set visible(v){L1[0].visible=L1[2].visible=v}},{set visible(v){L1[1].visible=L1[3].visible=v}}];
 // kasada direkli levha çerçevesi (arkaya ve öne okunur)
 const pm=new THREE.MeshStandardMaterial({color:0x2a2d30,roughness:.6,metalness:.5});for(const x of[-.78,.78])addBox(.06,1.0,.06,pm,x,1.65,2.45,E.g);addBox(1.62,.06,.06,pm,0,2.13,2.45,E.g);
 const tx=ctex(256,88,(q,w,h)=>{q.fillStyle='#f2c230';q.fillRect(0,0,w,h);q.fillStyle='#d0141a';for(let i=-2;i<12;i++){q.beginPath();q.moveTo(i*28,0);q.lineTo(i*28+14,0);q.lineTo(i*28-6,h);q.lineTo(i*28-20,h);q.fill()}q.fillStyle='#f2c230';q.fillRect(10,10,w-20,h-20);q.fillStyle='#111';q.font='800 34px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(L==='tr'?'DİKKAT GENİŞ YÜK':'WIDE LOAD',w/2,58)});
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.55),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));sg.position.set(0,1.8,2.47);E.g.add(sg);
 const sf=sg.clone();sf.position.set(0,2.44,-.35);sf.scale.set(.9,.8,1);sf.rotation.y=Math.PI;E.g.add(sf);signBacks([E.g]);
 E.g.visible=false;return E};
mkPol=function(){const R0=Math.random;Math.random=()=>.1;let P2;try{P2=makeVeh('oto')}finally{Math.random=R0}let MOD=false;P2.g.traverse(o=>{if(o.name==='govde')MOD=true;if(o.isMesh&&o.userData.paint){if(o.material&&o.material.name==='boya'){o.material=o.material.clone();o.material.color.set('#f4f5f6')}else o.material=P('#f4f5f6',{shininess:90})}});
 let top=1.44;if(!MOD)P2.g.traverse(o=>{if(o.isMesh&&o.geometry){o.geometry.computeBoundingBox&&o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b&&o.position.y+b.max.y>top&&o.position.y+b.max.y<2.2)top=o.position.y+b.max.y}});
 if(MOD)top=1.4;P2.band=[];for(const s of[1,-1]){const b=MOD?addBox(.02,.16,3.6,P('#1d4fa3'),s*.865,.55,0,P2.g):addBox(.03,.26,3.9,P('#1d4fa3'),s*.905,.72,0,P2.g);P2.band.push(b)}
 const L2=ledBar(P2.g,top+.06,.1,1.25,[0x1e5bff,0x1e5bff,0xff2a2a,0xff2a2a]);P2.lb=[{set visible(v){L2[0].visible=L2[1].visible=v}},{set visible(v){L2[2].visible=L2[3].visible=v}}];
 const mk=(txt,bg)=>ctex(256,64,(q,w,hh)=>{q.fillStyle=bg;q.fillRect(0,0,w,hh);q.fillStyle='#fff';q.font='800 44px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText(txt,w/2,48)});P2.tx={polis:mk('POLİS','#1d4fa3'),jandarma:mk('JANDARMA','#2f5a37')};P2.sides=[];for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.4),new THREE.MeshBasicMaterial({map:P2.tx.polis,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));if(MOD){m.scale.set(.9,.72,1);m.position.set(s*.872,.74,.05)}else m.position.set(s*.912,.95,.1);m.rotation.y=s*Math.PI/2;P2.g.add(m);P2.sides.push(m)}
 P2.g.visible=false;return P2};
/* ACİL GÖREV ARAÇLARI (Kervan Yolu, Aralık 2026). Gerçek ölçülerle, gerçek marka yok.
   jandarma: çift kabin pikap (5,4 m, dingil arası 3,1 m), jandarma yeşili, mavi-kırmızı tepe lambası.
   ambulans: kutu gövdeli 112 ambulansı (6,0 m, dingil 3,66 m), sarı-kırmızı dama şerit, önde ters yazı.
   arazoz: 4x4 kırsal arazöz (7,2 m, dingil 3,9 m), 4 ton su, kabin üstünde su topu (V.top).
   ekip: kompakt SUV (4,34 m, dingil 2,67 m), saha ekibinin aracı, sarı tepe lambası. Gövde orta noktası iki dingilin ortasında. */
function acilYazi(txt,bg,fg,serit,ters){return ctex(512,96,(q,w,h)=>{q.fillStyle=bg;q.fillRect(0,0,w,h);if(serit){q.fillStyle=serit;q.fillRect(0,h-18,w,18)}q.fillStyle=fg;q.font='800 56px "Barlow Condensed",sans-serif';q.textAlign='center';if(ters){q.translate(w,0);q.scale(-1,1)}q.fillText(txt,w/2,62)})}
function acilYan(g,tex,x,y,z,L,H){for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(L,H),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*(x+.012),y,z);m.rotation.y=s*Math.PI/2;g.add(m)}}
function acilArac(type,V,g,W,glass,paint){const tr=L==='tr';
 if(type==='jandarma'){const w=1.86,pm=P('#2f5a37',{shininess:85,specular:0x555555});
  const JP=window.TRAFIK_PIKAP;/* Blender pikap modeli (araclar/pikap/pikap.py) jandarma yeşilinde + kasa üstü kapalı kabin; yüklenmezse eski gövde */
  if(JP){modelTak(JP,g,W,V,.4,'#2f5a37');paint(rbox(1.8,.54,2.06,.06,pm,0,1.7,1.68,g));addBox(1.5,.32,.03,glass,0,1.72,2.715,g);for(const s2 of[1,-1])addBox(.03,.3,1.5,glass,s2*.905,1.72,1.72,g)}
  else{
  paint(prof([[-2.7,.5],[-2.72,.98],[-2.5,1.12],[-1.75,1.2],[-1.15,1.82],[.95,1.84],[1.05,1.18],[2.7,1.18],[2.72,.5]],w,pm,g));
  prof([[-1.7,1.22],[-1.15,1.78],[.92,1.8],[.98,1.25]],w+.02,glass,g,.02);camP(g,[-1.75,1.2],[-1.15,1.82],w*.9,glass);for(const s of[1,-1]){addBox(.05,.5,.07,MAT.dark,s*(w/2+.005),1.5,-.2,g);addBox(.03,.04,.2,MAT.dark2,s*(w/2+.02),1.05,-.75,g);addBox(.03,.04,.2,MAT.dark2,s*(w/2+.02),1.05,.35,g)}
  /* kasa üstü kapalı kabin (hardtop), gövde renginde */paint(rbox(w-.04,.62,1.6,.06,pm,0,1.5,1.85,g));addBox(w-.3,.4,.03,glass,0,1.52,2.66,g);addBox(.03,.34,1.3,glass,w/2-.01,1.52,1.85,g);addBox(.03,.34,1.3,glass,-w/2+.01,1.52,1.85,g);
  addBox(w+.04,.26,.12,MAT.dark2,0,.55,-2.74,g);addBox(w+.04,.2,.12,MAT.dark2,0,.55,2.74,g);addBox(1.2,.3,.05,MAT.dark,0,.86,-2.73,g);
  }
  acilYan(g,acilYazi('JANDARMA','#2f5a37','#ffffff','#f2f2ee'),w/2,.86,-.35,2.1,.4);
  const k=acilYazi('JANDARMA','#2f5a37','#ffffff');const kp=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.19),new THREE.MeshBasicMaterial({map:k}));kp.position.set(0,JP?1.25:1.0,JP?2.765:2.735);g.add(kp);
  V.beac=ledBar(g,1.9,-.45,1.25,[0x2a5bff,0xff2a2a,0x2a5bff,0xff2a2a]);
  if(JP)plakaTak(g,-2.88,2.89,.55,.56);else{for(const z of[-1.55,1.55])for(const x of[-.88,.88]){wheel(.4,.27,x,.4,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.74,2.73,.68,.95,1.0);plakaTak(g,-2.78,2.78,.55,.56);aynalar(g,.96,1.4,-1.45,pm);}V.len=5.45;V.wid=1.9;V.spd0=V.spd=20}
 else if(type==='ambulans'){const w=2.0,bm=P('#f7f7f4',{shininess:90,specular:0x777777}),sar=P('#f2d21b',{shininess:60});
  const AM=window.TRAFIK_AMBULANS;/* Blender modeli (araclar/ambulans/ambulans.py → www/model/ambulans.glb); yüklenmezse eski gövde */
  if(AM)modelTak(AM,g,W,V,.37);else{
  paint(prof([[-2.9,.42],[-2.95,.85],[-2.8,1.02],[-2.3,1.16],[-1.7,1.98],[-1.55,2.02],[-1.55,2.7],[3.1,2.72],[3.12,.42]],w,bm,g));
  prof([[-2.25,1.19],[-1.72,1.92],[-1.6,1.92],[-1.6,1.22]],w+.02,glass,g,.02);camP(g,[-2.3,1.16],[-1.7,1.98],w*.92,glass);
  for(const s of[1,-1]){addBox(.03,.5,.75,glass,s*(w/2+.002),2.05,.2,g);addBox(.02,1.75,.03,MAT.dark,s*(w/2+.008),1.55,-.45,g);addBox(.02,1.75,.03,MAT.dark,s*(w/2+.008),1.55,.8,g)}
  }
  /* sarı-kırmızı dama (battenburg) şerit ve 112 yazısı */
  const dama=ctex(512,64,(q,ww,h)=>{const n=16;for(let i=0;i<n;i++)for(let j=0;j<2;j++){q.fillStyle=(i+j)%2?'#d4232b':'#f2d21b';q.fillRect(i*ww/n,j*h/2,ww/n,h/2)}});
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.42),new THREE.MeshBasicMaterial({map:dama,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*(w/2+.012),1.12,.75);m.rotation.y=s*Math.PI/2;g.add(m)}
  acilYan(g,acilYazi(tr?'112 ACİL':'112 EMERGENCY','#f7f7f4','#d4232b'),w/2,2.32,1.15,2.4,.42);
  const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.42),new THREE.MeshBasicMaterial({map:dama}));ar.position.set(0,1.12,AM?3.022:3.135);g.add(ar);if(!AM)addBox(.03,2.1,.04,MAT.dark,0,1.5,3.13,g);
  const on=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.2),new THREE.MeshBasicMaterial({map:acilYazi(tr?'AMBULANS':'AMBULANCE','#f7f7f4','#d4232b',null,true)}));on.position.set(0,AM?1.2:1.1,AM?-2.72:-2.83);on.rotation.y=Math.PI;on.rotation.x=AM?-.5:-.35;g.add(on);
  if(!AM){addBox(w+.04,.3,.12,MAT.dark2,0,.5,-2.96,g);addBox(w+.04,.3,.12,MAT.dark2,0,.5,3.14,g);addBox(1.0,.24,.05,MAT.dark,0,.8,-2.95,g)}
  V.beac=AM?ledBar(g,2.66,-1.2,1.3,[0x2a5bff,0xff2a2a,0x2a5bff,0xff2a2a]):ledBar(g,2.08,-1.75,1.3,[0x2a5bff,0xff2a2a,0x2a5bff,0xff2a2a]);const b2=ledBar(g,2.76,3.0,1.2,[0x2a5bff,0xff9a1a,0x2a5bff]);V.beac.push(...b2);
  if(AM)plakaTak(g,-3.13,3.12,.5,.6);else{for(const z of[-1.83,1.83])for(const x of[-.86,.86]){wheel(.36,.24,x,.36,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.96,3.14,.72,.86,1.25);plakaTak(g,-3.0,3.17,.5,.5);aynalar(g,1.02,1.65,-1.65,bm)}V.len=6.05;V.wid=2.02;V.spd0=V.spd=20}
 else if(type==='arazoz'){const w=2.35,rm=P('#c8161d',{shininess:85,specular:0x666666}),gm=P('#c9ccd0',{shininess:70});
  const AZ=window.TRAFIK_ARAZOZ;/* kabin ve şasi Blender modelinden (araclar/arazoz/arazoz.py → www/model/arazoz.glb); ekipman gövdesi aşağıda */
  if(AZ)modelTak(AZ,g,W,V,.52);else{
  paint(prof([[-3.15,.8],[-3.2,1.55],[-3.12,2.5],[-2.95,2.88],[-1.75,2.92],[-1.75,.8]],w,rm,g,.1));
  prof([[-3.17,1.75],[-3.1,2.48],[-2.93,2.8],[-2.6,2.8],[-2.6,1.75]],w+.02,glass,g,.03);camP(g,[-3.2,1.7],[-3.1,2.55],w*.9,glass);
  addBox(w+.02,.42,.14,MAT.dark2,0,1.05,-3.24,g);addBox(1.6,.5,.06,MAT.chrome,0,1.5,-3.22,g);addBox(w+.04,.08,.08,P('#f4f4f0'),0,1.78,-3.21,g);
  for(const s of[1,-1]){addBox(.06,.9,.05,MAT.dark,s*(w/2+.01),1.65,-2.2,g);addBox(.3,.08,.5,MAT.dark2,s*(w/2+.05),.95,-2.5,g)}
  }
  /* arka gövde: ekipman dolapları (kepenk), üstte su tankı ve merdiven */
  const gv=rbox(w,2.05,4.95,.05,rm,0,1.88,.88,g);gv.userData.paint=true;for(let k=0;k<3;k++)for(const s of[1,-1]){const kp=addBox(.02,1.4,1.5,gm,s*(w/2+.005),1.72,-.75+k*1.62,g);kp.userData.paint=false;for(let j=0;j<7;j++)addBox(.025,.02,1.46,P('#a8acb0'),s*(w/2+.012),1.1+j*.2,-.75+k*1.62,g)}
  addBox(w+.04,.22,4.95,P('#f4f4f0',{shininess:40}),0,.98,.88,g);acilYan(g,acilYazi(tr?'İTFAİYE':'FIRE BRIGADE','#c8161d','#ffffff','#f4f4f0'),w/2,2.62,.88,3.1,.46);
  const tk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.6,14),P('#e5e7e9',{shininess:80}));tk.rotation.x=Math.PI/2;tk.position.set(.6,3.04,2.6);g.add(tk);
  for(const s of[1,-1])addBox(.05,.05,3.9,gm,s*.42,3.02,.7,g);for(let k=0;k<12;k++)addBox(.84,.04,.04,gm,0,3.02,-1.1+k*.33,g);
  addBox(w,.5,.06,P('#f4f4f0',{shininess:40}),0,1.1,3.36,g);for(const s of[1,-1])addBox(.5,.12,.06,P('#ffcf33'),s*.7,1.38,3.37,g);
  /* su topu (monitör): kabin üstünde döner, ağızlığı V.top.userData.agiz */const top=new THREE.Group();top.position.set(0,3.0,-2.35);g.add(top);
  const ay=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.3,12),gm);ay.position.y=.15;top.add(ay);const nl=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,.9,10),P('#d8dadc',{shininess:90}));nl.rotation.x=Math.PI/2-.35;nl.position.set(0,.42,-.4);top.add(nl);
  const agiz=new THREE.Object3D();agiz.position.set(0,.58,-.86);top.add(agiz);top.userData.agiz=agiz;V.top=top;
  V.beac=ledBar(g,2.98,-2.85,1.6,[0xff2a2a,0x2a5bff,0xff2a2a,0x2a5bff]);
  if(!AZ)addBox(.4,.65,4.9,MAT.dark2,0,.62,.4,g);
  if(AZ)plakaTak(g,-3.44,3.4,.78,.72);else{for(const z of[-1.95,1.95])for(const x of[-.96,.96]){wheel(.52,.36,x,.52,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-3.25,3.38,.82,1.05,1.0,true);plakaTak(g,-3.33,3.4,.72,.72);aynalar(g,1.2,2.2,-2.9,rm);}V.len=7.2;V.wid=2.4;V.spd0=V.spd=17}
 else if(type==='ekip'){/* saha ekibinin kompakt SUV'u (4,34 m, en 1,80, boy 1,69, dingil arası 2,67, yerden yükseklik 21 cm). Tanınan çizgiler: yüksek ve küt burun,
   farları birleştiren yatay ızgara, alt gövdeyi saran kalın siyah dodik ve iri çamurluk kemerleri, gümüş ön ve arka koruma plakası, yükselen bel çizgisi,
   kalın C direği, dik arka kapak, tavan barları, köşelerde kare stoplar. */
  const w=1.8,bm=P('#eceae4',{shininess:90,specular:0x777777}),sy=MAT.dark2,gm=P('#b9bec3',{shininess:70});
  const SV=window.TRAFIK_SUV,FH=[],FT=[];/* Blender modeli (araclar/suv/suv.py); yüklenmezse eski gövde */
  if(SV)modelTak(SV,g,W,V,.36);else{
  paint(prof([[-2.17,.55],[-2.19,.98],[-2.08,1.05],[-1.25,1.12],[-.45,1.63],[1.5,1.62],[1.98,1.5],[2.15,1.3],[2.17,.95],[2.15,.55]],w,bm,g,.08));
  prof([[-1.18,1.16],[-.47,1.58],[1.35,1.57],[1.65,1.25],[1.3,1.2],[-.6,1.17]],w+.02,glass,g,.02);camP(g,[-1.25,1.12],[-.45,1.63],w*.88,glass);camP(g,[1.5,1.62],[1.98,1.5],w*.8,glass);
  for(const s2 of[1,-1]){addBox(.05,.42,.08,bm,s2*(w/2+.008),1.37,.45,g).userData.paint=true;addBox(.02,.62,.025,MAT.dark,s2*(w/2+.006),.92,-.38,g);addBox(.02,.62,.025,MAT.dark,s2*(w/2+.006),.92,.58,g);addBox(.04,.05,.2,sy,s2*(w/2+.02),1.07,-.2,g);addBox(.04,.05,.2,sy,s2*(w/2+.02),1.07,.75,g)
   /* kalın siyah dodik */addBox(.06,.26,3.0,sy,s2*(w/2+.02),.62,0,g)}
  for(const z of[-1.335,1.335])for(const s2 of[1,-1]){arch(g,s2*(w/2+.03),z,.4,s2);const fl=new THREE.Mesh(new THREE.TorusGeometry(.44,.075,6,18,Math.PI),sy);fl.rotation.y=Math.PI/2;fl.position.set(s2*(w/2+.035),.36,z);g.add(fl)}
  /* ön: küt burun, yatay krom ızgara bandı farları bağlar, siyah tampon, gümüş koruma plakası */addBox(w+.06,.34,.18,sy,0,.66,-2.27,g);addBox(1.1,.2,.06,gm,0,.48,-2.33,g);addBox(1.2,.2,.05,MAT.dark,0,.98,-2.29,g);addBox(1.25,.035,.05,MAT.chrome,0,1.04,-2.295,g);addBox(1.25,.035,.05,MAT.chrome,0,.92,-2.295,g);
  for(const s2 of[1,-1]){FH.push(addBox(.4,.19,.14,new THREE.MeshStandardMaterial({color:0xdfe6ec,roughness:.15,metalness:.3}),s2*.67,1.02,-2.23,g));addBox(.2,.03,.05,P('#f4f4ea',{emissive:0x888877}),s2*.66,.93,-2.295,g)}
  /* arka: kare stoplar (köşeleri sarar), siyah tampon, gümüş plaka */addBox(w+.06,.3,.16,sy,0,.64,2.27,g);addBox(1.0,.16,.05,gm,0,.5,2.32,g);
  for(const s2 of[1,-1]){FT.push(addBox(.34,.24,.05,new THREE.MeshStandardMaterial({color:0x9a1010,emissive:0x330000,roughness:.3}),s2*.68,1.15,2.26,g));addBox(.05,.22,.18,new THREE.MeshStandardMaterial({color:0x9a1010,emissive:0x220000,roughness:.3}),s2*(w/2-.01),1.15,2.12,g)}
  /* tavan barları: ayaklı */for(const s2 of[1,-1]){addBox(.06,.06,2.1,MAT.chrome,s2*.66,1.74,.45,g);for(const z of[-.55,1.45])addBox(.07,.12,.12,sy,s2*.66,1.68,z,g)}
  }
  acilYan(g,acilYazi(L==='tr'?'SAHA EKİBİ':'SITE TEAM','#eceae4','#22313f','#e8701a'),w/2,.92,.1,2.1,.3);
  V.beac=ledBar(g,SV?1.8:1.82,.45,.8,[0xff9a1a,0xff9a1a,0xff9a1a]);
  if(SV)plakaTak(g,-2.36,2.22,.7,.8);else{for(const z of[-1.335,1.335])for(const x of[-.78,.78]){wheel(.36,.24,x,.36,z,g,W);if(z<0)V.FW.push(W[W.length-1])}
  isiklar(V,g,-2.3,2.28,.66,.98,1.15);for(const h of[...V.H,...V.T])g.remove(h);V.H=FH;V.T=FT;plakaTak(g,-2.38,2.37,.7,.8);aynalar(g,.92,1.2,-1.0,sy);}V.len=4.35;V.wid=1.85;V.spd0=V.spd=20}
}
})();

/* Hareketli her araç dinamiktir (Emre, 5 Aralık 2026: bankete çekilen aracın gövdesi kamera örtüsünde gizleniyor, yalnız lastikleri kalıyordu;
   kamera örtüsü ve katı dünya ızgarası araçları kurulduğu yerde duran yapı sanıyordu). Trafik, eskort ve polis kurulunca işaretlenir. */
if(typeof setupTraffic==='function'){const _st2=setupTraffic;setupTraffic=function(){const r=_st2.apply(this,arguments);try{for(const c of TRAF)c.g.userData.dinamik=1;for(const e of[ESC,ESC2,POL])if(e&&e.g)e.g.userData.dinamik=1}catch(e){}return r}}
