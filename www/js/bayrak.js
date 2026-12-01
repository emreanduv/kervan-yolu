/* Kervan Yolu · TÜRK BAYRAĞI (Emre, 2 Aralık 2026: "yol boyunca ara sıra cami ve Türk bayrağı").
   Ölçüler Türk Bayrağı Kanunu'ndaki gibi (G = en): boy 1,5 G; hilalin dış dairesinin merkezi gönderden ½ G, çapı ½ G; iç dairenin merkezi
   dış dairenin merkezinden 1/16 G ileride, çapı 0,4 G; iç daireyle yıldızın çevrel dairesi arası ⅓ G; yıldızın çevrel dairesi ¼ G, bir ucu
   gönder yanına (hilale) bakar. Renk al (#E30A17) ve beyaz. Bayrak hep gönderde, rüzgârda dalgalanır; yere, yola, araca değmez.
   Yerleri, Türkiye'de gerçekte olduğu gibi: köy meydanında (okul/muhtarlık önü), dinlenme tesisi ve akaryakıt girişinde, kantar girişinde,
   rüzgâr sahasının girişinde ve her bölgede yoldan görünen bir tepede büyük bayrak. Gönderler yoldan en az 22 m uzakta (kanat dorsesinin süpürmesi 17 m).
   Tek yer: bu dosya; bölge kurulunca (buildRegion sarmalayıcısı, kati.js'den önce yüklenir). */
(function(){
'use strict';
let DOKU=null;
function doku(){if(DOKU)return DOKU;const G=512,Lb=G*1.5;DOKU=ctex(Lb,G,(q,w,h)=>{q.fillStyle='#E30A17';q.fillRect(0,0,w,h);const cy=h/2;
 q.fillStyle='#fff';q.beginPath();q.arc(G*.5,cy,G*.25,0,Math.PI*2);q.fill();q.fillStyle='#E30A17';q.beginPath();q.arc(G*(.5+1/16),cy,G*.2,0,Math.PI*2);q.fill();
 const ic=G*(.5+1/16)+G*.2,R=G*.125,sx=ic+G/3+R;q.fillStyle='#fff';q.beginPath();for(let k=0;k<10;k++){const a=Math.PI+k*Math.PI/5,rr=k%2?R*.382:R;q.lineTo(sx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}q.closePath();q.fill()});
 DOKU.anisotropy=4;return DOKU}
const LISTE=[];let KUR=[];
/* gönder + dalgalanan bayrak; G: bayrağın eni (m), H: gönder boyu (m) */
function bayrak(x,z,G,H){const g=new THREE.Group();const rr=.75+G*.05;let lo=1e9,hi=-1e9;for(let a=0;a<8;a++){const h=getH(x+Math.cos(a*.785)*rr,z+Math.sin(a*.785)*rr);lo=Math.min(lo,h);hi=Math.max(hi,h)}const h0=getH(x,z);lo=Math.min(lo,h0);hi=Math.max(hi,h0);
 /* kaide: en yüksek zeminin 0,2 m üstünden en alçağın 0,5 m altına (havada kalmaz, gömülmez); gönder kaidenin üstünden çıkar */const y=hi+.2;g.position.set(x,y,z);const kh=.2+(hi-lo)+.5+.2;
 const kg=new THREE.Mesh(new THREE.CylinderGeometry(.6+G*.04,rr,kh,10),P('#cfc6b4',{shininess:8}));kg.position.y=-kh/2+.2;kg.userData.kaide=1;g.add(kg);
 const gn=new THREE.Mesh(new THREE.CylinderGeometry(.05+H*.0025,.09+H*.005,H,8),P('#e9ecee',{shininess:80,specular:0x999999}));gn.position.y=.2+H/2;g.add(gn);
 const tp=new THREE.Mesh(new THREE.SphereGeometry(.1+H*.004,10,8),P('#d4a82a',{shininess:90}));tp.position.y=H+.25;g.add(tp);
 const L=G*1.5,nx=18,ny=8;const geo=new THREE.PlaneGeometry(L,G,nx,ny);geo.translate(L/2,0,0);const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:doku(),side:THREE.DoubleSide}));
 m.position.set(0,H+.05-G/2,0);m.userData.gecirgen=1;g.add(m);const p0=Float32Array.from(geo.attributes.position.array);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.bayrak=1;scene.add(g);const B={g,m,geo,p0,L,G,ph:Math.random()*6.28,t:0};LISTE.push(B);KUR.push(g);return B}

/* yer seçimi: yoldan uzak, suda değil, eğim makul, katı bir şeye değmiyor */
const uygun=(x,z,en)=>{if(getH(x,z)<1)return false;if(getRD(x,z)<(en||22))return false;if(typeof siteMask==='function'&&siteMask(x,z)>.1)return false;if(typeof yardMask==='function'&&yardMask(x,z)>.1)return false;
 for(const t of(world.turbines||[]))if(Math.hypot(t.x-x,t.z-z)<45)return false;return true};
function yanYer(i,off){for(const o of[off,off+6,off+12,off+20]){const p=sideAt(Math.max(1,Math.min(NS-2,i)),o);if(uygun(p.x,p.z))return p}return null}
function kur(){for(const g of KUR){scene.remove(g)}KUR=[];LISTE.length=0;if(typeof RS==='undefined'||!RS||!NS)return;const ds=ROADLEN/(NS-1);
 /* 1) köy meydanı: her caminin yanında (camiye değil, köy okulu/muhtarlık önüne) */
 for(const c of(window.CAMILER||[])){let ok=null;for(let k=0;k<10&&!ok;k++){const a=k/10*Math.PI*2,r=c.S*.9+14;const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(uygun(x,z)&&!(window.CAMILER||[]).some(o=>Math.hypot(o.x-x,o.z-z)<o.S*.8+6))ok=[x,z]}if(ok)bayrak(ok[0],ok[1],1.8,10)}
 /* 2) dinlenme tesisi / akaryakıt ve kantar girişi: cebe girmeden önce, yolun tesis yanında büyük gönder */
 if(typeof PLAN!=='undefined'&&PLAN){const ri=PLAN.ri||Math.round(NS*.5),ki=PLAN.ki||Math.round(NS*.22);
  const p1=yanYer(Math.round(ri-60/ds),22);if(p1)bayrak(p1.x,p1.z,3,16);const p2=yanYer(Math.round(ri-66/ds),22);if(p2&&p1)bayrak(p2.x,p2.z,3,16);
  const p3=yanYer(Math.round(ki-60/ds),22);if(p3)bayrak(p3.x,p3.z,2.4,13)}
 /* 3) rüzgâr sahasının girişi: eski küçük gönderin yerine */
 if(world.flag&&world.flag.parent){const fg=world.flag.parent;fg.visible=false;fg.updateMatrixWorld(true);const v=new THREE.Vector3();fg.getWorldPosition(v);bayrak(v.x,v.z,1.6,9)}
 /* 4) tepe bayrağı: rotanın ortasında, yoldan görünen en yüksek sırt (yoldan 150–600 m, yoldan en az 25 m yüksek) */
 let en=null;for(let i=Math.round(NS*.2);i<NS*.85;i+=Math.max(4,Math.round(30/ds)))for(const s of[1,-1])for(const d of[150,220,300,400,500,600]){const p=sideAt(i,s*d);if(!uygun(p.x,p.z,120))continue;const dh=getH(p.x,p.z)-(RY?RY[i]:getH(RS[i].x,RS[i].z));if(dh<25)continue;const puan=dh-d*.04;if(!en||puan>en.puan)en={p,puan}}
 if(en)bayrak(en.p.x,en.p.z,6,30)}

/* dalgalanma: rüzgâr yönüne döner, rüzgâr hızıyla genlik ve sıklık; yalnız yakındakiler her karede (uzaktakiler seyrek) */
let son=0;function adim(now){requestAnimationFrame(adim);if(!LISTE.length||typeof camera==='undefined')return;const dt=Math.min(.1,(now-son)/1000);son=now;
 const w=(typeof G!=='undefined'&&G&&G.wind)||((typeof RG==='function'&&RG()&&RG().windMean)||6),wd=(typeof G!=='undefined'&&G&&G.windDir!=null)?G.windDir:.7;
 for(const B of LISTE){if(!B.g.parent)continue;const d=camera.position.distanceTo(B.g.position);if(d>900)continue;if(d>250&&Math.random()>.2)continue;
  B.t+=dt;B.g.children[3].rotation.y=lerp(B.g.children[3].rotation.y,wd,dt*.5);const a=B.geo.attributes.position,p0=B.p0,amp=Math.min(.16,.05+w*.009)*B.G,fr=1.4+w*.12;
  for(let k=0;k<a.count;k++){const x=p0[k*3],y=p0[k*3+1],u=x/B.L;const dz=Math.sin(u*6.0-B.t*fr*2+B.ph)*amp*u+Math.sin(u*11+y*.8-B.t*fr*3.1)*amp*.25*u;const sark=(1-Math.min(1,w/9))*u*u*B.G*.35;
   a.array[k*3+2]=dz;a.array[k*3+1]=y-sark;a.array[k*3]=x*(1-.04*Math.abs(Math.sin(u*6-B.t*fr*2)))}
  a.needsUpdate=true;if(d<300)B.geo.computeVertexNormals()}}
requestAnimationFrame(adim);
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('bayrak',e)}};
window.BAYRAK={liste:()=>LISTE,kur};
})();
