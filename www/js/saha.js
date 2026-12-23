/* Kervan Yolu · SAHADA MONTAJ GERÇEĞE UYGUN (Emre, 5 Aralık 2026, oyuncu yorumu "biraz daha gerçekçi").
   Gerçek bir rüzgâr türbini montaj sahasında ana paletli vincin yanında şunlar olur:
   - yardımcı (kuyruk) vinç: kule parçasını yatıkken alttan tutup dikleştiren tekerlekli mobil vinç. Sahada park hâlinde, bom kısaltılmış ve
     kabinin üstüne yatırılmış; destek ayakları açık, altlarında ahşap altlık.
   - montaj ekibi: baretli ve yelekli işçiler kule tabanında, vinç önünde telsizli işaretçi (sinyalci); kılavuz halat makaraları.
   - ekipman: jeneratör, alet konteyneri, sapan ve kiriş istifi.
   Ana vinç (index.html → vincYap) gerçek yapısıyla çizilir: palet pabuçları, karşı ağırlık plakaları, kafes bom, direk ve halatlar, kanca bloğu.
   Hepsi saha düzlüğünün içinde (merkezden ≤ 46 m), dönüş alanının (34 m) dışında; katı dünyaya kendiliğinden girer, vinç yükü üstünden geçer. */
(function(){
function isci(par,x,z,ry,o){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);const yel=P(o.yelek||'#ff7a12',{shininess:20}),pa=P('#2b3a55',{shininess:10}),ten=P('#c99a74',{shininess:10});
 for(const lx of[-.11,.11])addBox(.13,.86,.15,pa,lx,.45,0,g);rbox(.46,.64,.28,.08,yel,0,1.18,0,g);const sm=P('#e6f0f0',{emissive:0x334444});addBox(.47,.05,.29,sm,0,1.05,0,g);addBox(.47,.05,.29,sm,0,1.3,0,g);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),ten);b.position.y=1.63;g.add(b);const k=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10,0,Math.PI*2,0,Math.PI*.5),P(o.kask||'#f4f4f0',{shininess:60}));k.position.y=1.68;g.add(k);addBox(.3,.02,.1,P(o.kask||'#f4f4f0'),0,1.69,-.16,g);
 const sl=addBox(.1,.58,.12,yel,-.29,1.17,0,g);sl.rotation.z=-.12;const sg=addBox(.1,.58,.12,yel,.29,1.17,0,g);sg.rotation.z=.12;
 if(o.telsiz){sg.rotation.x=-2.3;sg.position.set(.29,1.42,-.18);addBox(.07,.2,.05,MAT.dark,.3,1.62,-.38,g)}
 if(o.isaret){sl.rotation.z=-2.6;sl.position.set(-.38,1.55,0)}
 return g}
window.SAHA_ISCI=isci;
function mobilVinc(par){// 5 akslı tekerlekli mobil vinç, park hâlinde (bom yatık, ayaklar açık)
 const g=new THREE.Group();par.add(g);const sar=P('#e8b21a',{shininess:60}),sarD=P('#b98a12',{shininess:40}),koy=MAT.dark;
 addBox(2.7,1.1,14,sarD,0,1.35,0,g);for(const z of[-5.4,-3.8,-1.2,.4,2.0])for(const s of[-1,1]){const w=wheel(.62,.55,s*1.12,.62,z,g);w.rotation.y=0}
 rbox(2.7,2.0,2.4,.2,sar,0,2.6,-6.0,g);addBox(2.6,1.0,.06,MAT.glass,0,2.95,-7.21,g);addBox(.06,.8,1.6,MAT.glass,1.36,2.9,-6,g);addBox(.06,.8,1.6,MAT.glass,-1.36,2.9,-6,g);
 addBox(2.6,.9,4,sar,0,2.35,4.6,g);addBox(2.5,1.4,2.2,P('#4a4d50'),0,2.6,6.0,g);// karşı ağırlık
 addCyl(1.2,1.2,.4,20,koy,0,2.1,2.6,g);rbox(1.6,1.3,2.2,.15,sar,-.9,2.8,1.4,g);addBox(1.5,.8,.06,MAT.glass,-.9,3.0,.29,g);// üst kabin
 // teleskopik bom: dört kademe, kabinin üstüne yatık, bom dayanağına oturur
 const bom=new THREE.Group();bom.position.set(.5,3.4,3.4);bom.rotation.x=-.035;g.add(bom);for(let k=0;k<4;k++){const w=1.05-k*.14;addBox(w,w*1.1,13.6-k*.2,k%2?sar:sarD,0,0,-6.8-k*.15,bom)}addBox(.8,.8,.8,koy,0,0,-13.9,bom);
 addBox(.3,2.4,.3,koy,.5,2.3,-7.6,g);// bom dayanağı
 // destek ayakları açık + ahşap altlık
 for(const z of[-4.6,3.8])for(const s of[-1,1]){addBox(3.0,.4,.5,sarD,s*2.6,1.15,z,g);addBox(.35,1.0,.35,koy,s*3.9,.6,z,g);addBox(1.2,.2,1.2,MAT.wood,s*3.9,.1,z,g)}
 const lv=new THREE.Mesh(new THREE.PlaneGeometry(4,.5),new THREE.MeshBasicMaterial({map:ctex(512,64,(q,w,h)=>{q.fillStyle='#e8b21a';q.fillRect(0,0,w,h);q.fillStyle='#1b1b1b';q.font='800 40px "Barlow Condensed",sans-serif';q.textAlign='center';q.fillText('MR. ANDUV! VİNÇ · 1923',w/2,46)})}));
 for(const s of[1,-1]){const m=lv.clone();m.position.set(s*1.36,1.5,0);m.rotation.y=s*Math.PI/2;g.add(m)}
 return g}
function ekipman(par){const g=new THREE.Group();par.add(g);// jeneratör, alet konteyneri, sapan/kiriş istifi, kılavuz halat makarası
 addBox(1.6,1.5,3,P('#2f6a3c',{shininess:30}),0,.75,0,g);addBox(1.62,.3,3.02,MAT.dark,0,1.55,0,g);addCyl(.08,.08,.6,6,MAT.dark,.4,1.9,-1,g);
 const k=new THREE.Group();k.position.set(4.2,0,0);g.add(k);addBox(2.44,2.59,6.06,new THREE.MeshPhongMaterial({map:contTex('#d1781d')}),0,1.3,0,k);
 const s=new THREE.Group();s.position.set(-3.6,0,0);g.add(s);addBox(1.2,.25,1.2,MAT.wood,0,.12,-1,s);addBox(1.2,.25,1.2,MAT.wood,0,.12,1,s);addBox(.6,.6,5.6,P('#e0b21c',{shininess:30}),0,.55,0,s);
 const ip=P('#2b2b2b');for(let k2=0;k2<3;k2++){const t=new THREE.Mesh(new THREE.TorusGeometry(.42,.09,6,16),ip);t.rotation.x=Math.PI/2;t.position.set(-1.1,.12+k2*.2,-1.8+k2*.2);s.add(t)}
 for(const z of[1.2,2.0]){const r=addCyl(.4,.4,.35,14,P('#d34a1c'),-1.1,.4,z,s);r.rotation.z=Math.PI/2}
 return g}
const _bs=buildSite;buildSite=function(){_bs.apply(this,arguments);try{const s=world.site;if(!s)return;const SX=SITE.x,SZ=SITE.z;
 const ap=RS[NS-40];let ax=ap.x-SX,az=ap.z-SZ;const al=Math.hypot(ax,az);ax/=al;az/=al;const px=-az,pz=ax;const L=(u,w)=>[u*ax+w*px,u*az+w*pz];const RY=Math.atan2(ax,az);
 const put=(o,u,w,ry)=>{const[x,z]=L(u,w);o.position.set(x,o.position.y,z);o.rotation.y=RY+(ry||0);return o};
 // yardımcı vinç: saha düzlüğünün sol arka köşesinde, dönüş alanının dışında, teğet doğrultuda
 {const v=mobilVinc(s);put(v,-25,-33,Math.PI/2+.62)}
 // ekipman: ana vincin arkasında
 {const e=ekipman(s);put(e,-30,30,-.6)}
 // montaj ekibi: kule tabanında üç işçi, vinç önünde işaretçi (telsiz)
 const kt=[-46,-10];for(const[du,dw,ry,o]of[[6,-2,1.2,{}],[4,5,2.4,{kask:'#ffd21f'}],[-5,4,-2.2,{kask:'#3b6fd1',yelek:'#ffd21f'}]]){put(isci(s,0,0,0,o),kt[0]+du,kt[1]+dw,ry)}
 put(isci(s,0,0,0,{kask:'#d3261d',telsiz:1}),-39,5,-1.3);put(isci(s,0,0,0,{isaret:1}),-39,-3,-1.9);
 }catch(e){console.warn('saha.js',e)}};
})();
