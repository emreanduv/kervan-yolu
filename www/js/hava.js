/* Kervan Yolu · IŞIK VE HAVA GERÇEĞE UYGUN (Emre, 5 Aralık 2026, oyuncu yorumu "biraz daha gerçekçi").
   - Gece: köy ve kasaba evlerinin pencerelerinin bir kısmında sarı ışık yanar (her pencere kendi kararını verir, gece ~%40, akşamüstü ~%15);
     karşıdan gelen araçların farları parlar ve önlerindeki asfaltı aydınlatır; manzara ay ışığında daha karanlık, farlar daha güçlü (index.html → TODCFG.gece).
   - Yağmur: asfalt ıslanır, gökyüzünü ve farları yansıtır (parlak, koyu yüzey); hızlanınca tırın ve dorsenin tekerleklerinden su sisi kalkar.
   Tek yer burası; hiçbir katı cisim eklenmez (ışık ve yüzey). */
(function(){
const PENC={gece:.42,aksam:.16},U={gece:{value:0}};const YAMALI=new Set();
const UVN=parseInt(THREE.REVISION)>=151?'vMapUv':'vUv';// r151 sonrası doku koordinatı adı
function pencereYama(m){if(YAMALI.has(m)||!m.map)return;YAMALI.add(m);m.onBeforeCompile=s=>{s.uniforms.uGece=U.gece;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vSeed;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvSeed=instanceMatrix[3].xz;\n#else\nvSeed=vec2(0.);\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uGece;varying vec2 vSeed;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(uGece>0.){vec2 f=fract(${UVN}),c=floor(${UVN});float sag=step(.5,f.x);float wx=sag>.5?step(.594,f.x)*step(f.x,.875):step(.125,f.x)*step(f.x,.406);float wy=step(.344,f.y)*step(f.y,.75);
    vec2 sd=mod(floor(vSeed*.5+.25),127.);float r=hs(sd*.731+c*vec2(3.1,7.7)+sag*11.3);float yan=step(r,uGece);float ton=hs(sd+c+sag);totalEmissiveRadiance+=wx*wy*yan*mix(vec3(1.,.6,.24),vec3(1.,.78,.45),ton)*.95;}`)};
 m.customProgramCacheKey=()=>'pencere1';m.needsUpdate=true}
function pencereler(){scene.traverse(o=>{if(o.isInstancedMesh&&o.userData&&o.userData.bina&&o.material&&o.material.map)pencereYama(o.material)})}
// karşı trafik farları: parıltı + asfaltta ışık havuzu
let HAVUZ_T=null;/* far huzmesi (Emre, 6 Ara 2026: "genişleyen üçgen şeklinde olsun"): farın önünden ileri doğru açılan, uzadıkça sönen ışık üçgeni */
function havuzTex(){if(HAVUZ_T)return HAVUZ_T;HAVUZ_T=ctex(256,256,(q,w,h)=>{const img=q.createImageData(w,h),d=img.data;
 for(let y=0;y<h;y++){const t=1-y/(h-1);for(let x=0;x<w;x++){const u=(x-(w-1)/2)/((w-1)/2),gen=Math.max(.05,t*.96),k=Math.abs(u)/gen;
  const kenar=Math.max(0,1-Math.pow(Math.min(1,k),2.6)),boy=Math.pow(1-t,.9)*(.35+.65*Math.min(1,t*6)),a=Math.min(1,kenar*boy*1.7),i=(y*w+x)*4;d[i]=255;d[i+1]=238;d[i+2]=200;d[i+3]=Math.round(255*a)}}
 q.putImageData(img,0,0)});return HAVUZ_T}
function farlar(c){if(c._far||!c.H||!c.H.length)return;const g=c.g;const F={sp:[],h:null};for(const h of c.H){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:0xfff0cc,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.6,1.6,1);sp.position.copy(h.position);sp.position.z-=.12;g.add(sp);F.sp.push(sp)}
 const z0=c.H[0].position.z;const pl=new THREE.Mesh(new THREE.PlaneGeometry(26,30),new THREE.MeshBasicMaterial({map:havuzTex(),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-8}));
 pl.rotation.x=-Math.PI/2;pl.position.set(0,.1,z0-14.6);pl.userData.gecirgen=1;pl.renderOrder=2;g.add(pl);F.h=pl;c._far=F}
let ESKI=null;function yolMat(){const r=world&&world.roadMesh;if(!r||r.material.userData.kyWetRoad)return;const o=r.material;
 const n=new THREE.MeshStandardMaterial({map:o.map,color:o.color.clone(),roughness:.92,metalness:0,bumpMap:o.map,bumpScale:.018,polygonOffset:true,polygonOffsetFactor:o.polygonOffsetFactor,polygonOffsetUnits:o.polygonOffsetUnits});n.userData.kyWetRoad=true;n.userData.dryColor=o.color.clone();
 scene.traverse(m=>{if(m.isMesh&&m.material===o)m.material=n});ESKI=o}
const _br=buildRegion;buildRegion=function(r){_br(r);try{pencereler()}catch(e){console.warn('hava.js pencere',e)}try{yolMat()}catch(e){console.warn('hava.js yol',e)}};
const _st=setTOD;setTOD=function(k){_st(k);U.gece.value=PENC[k]||0;try{if(truck&&truck.spot){truck.spot.intensity=k==='gece'?7.5:4.5;truck.spot.distance=k==='gece'?190:140;truck.spot.angle=k==='gece'?.52:.45}}catch(e){}};
let sisT=0;
addEventListener('load',()=>{if(!window.EXT)return;const _s=EXT.step;EXT.step=function(dt,run){const r=_s?_s(dt,run):undefined;try{
  const gece=CUR_TOD==='gece',ak=CUR_TOD==='aksam';const fo=gece?1:ak?.35:0;
  for(const c of TRAF){if(!c.on||!c.g.visible)continue;farlar(c);const F=c._far;if(!F)continue;for(const s of F.sp)s.material.opacity=.85*fo;F.h.material.opacity=fo;F.h.visible=fo>0}
  for(const c of[typeof ESC!=='undefined'?ESC:null,typeof ESC2!=='undefined'?ESC2:null,typeof POL!=='undefined'?POL:null]){if(!c||!c.g||!c.g.visible)continue;farlar(c);const F=c._far;if(F){for(const s of F.sp)s.material.opacity=.85*fo;F.h.material.opacity=fo;F.h.visible=fo>0}}
  // ıslak asfalt: yağmurda parlak ve koyu, yansıma
  const rm=world&&world.roadMesh&&world.roadMesh.material;if(rm&&rm.userData.kyWetRoad){const w=G&&G.rain,k=Math.min(1,dt*.6);rm.roughness+=((w?.28:.92)-rm.roughness)*k;const dry=rm.userData.dryColor,shade=w?.72:1;rm.color.r+=(dry.r*shade-rm.color.r)*k;rm.color.g+=(dry.g*shade-rm.color.g)*k;rm.color.b+=(dry.b*shade-rm.color.b)*k}
  // su sisi: yağmurda tekerleklerden
  if(run&&G&&G.rain&&phase==='drive'&&truck&&Math.abs(truck.v.speed)>7){sisT-=dt;if(sisT<=0){sisT=.03;const k=Math.min(1,(Math.abs(truck.v.speed)-7)/12);truck.g.updateMatrixWorld();
    for(const s of[1,-1]){_hv.set(s*1.05,.35,1.6).applyMatrix4(truck.g.matrixWorld);emit(_hv.x,_hv.y,_hv.z,(Math.random()-.5)*.8+s*.4,.8+Math.random()*.6,(Math.random()-.5)*.8,1.1+k*1.2,.9,gece?'#5a6068':'#c9d0d6',.18+k*.16);
     if(trailer&&trailer.g.visible){trailer.bog.updateMatrixWorld();_hv.set(s*1.05,.35,2.1).applyMatrix4(trailer.bog.matrixWorld);emit(_hv.x,_hv.y,_hv.z,(Math.random()-.5)*.8+s*.4,.9+Math.random()*.6,(Math.random()-.5)*.8,1.3+k*1.4,1.1,gece?'#5a6068':'#c9d0d6',.2+k*.18)}}}}
 }catch(e){}return r}});
const _hv=new THREE.Vector3();
window.HAVA={pencere:()=>U.gece.value,yamali:()=>YAMALI.size};
})();
