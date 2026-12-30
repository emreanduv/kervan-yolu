/* Kervan Yolu · GRAFİK YÜKSEK EFEKTLERİ (Emre, 27 Aralık 2026: "ikisini de deneriz"; Instagram'daki "kutu araçtan spor arabaya 12 adım"
   ve "küp kovboydan açık dünyaya 12 terim" videoları üzerine). Dört katman, her biri ayrı açılıp kapanır:
   1) PARLAMA (bloom): stop lambaları, farlar, sokak lambaları ve güneşin parlak yerleri çevresine taşar. Yalnız Grafik Yüksek.
      three.js r128 UnrealBloomPass (lib/parlama-r128.js, MIT). r128 ton eşlemeyi ara dokuya da uyguladığı için zincir LDR'de çalışır,
      eşik yüksek tutulur (yalnız gerçekten parlak yerler taşar); ekrana son kopyada ton eşleme ikinci kez uygulanmaz.
   2) ISLAK YOL YANSIMASI (düzlemsel yansıma): yağmurda asfalt tırı, trafiği, gökyüzünü, ağaçları ve tepeleri yansıtır. Yalnız Grafik Yüksek.
      Yansıma düzlemi tırın altındaki yol yüksekliğinde yatay; yokuşta uzaklaştıkça sapmasın diye 70 m'de söner. Sahne ayrı bir kamerayla
      ekranın üçte biri çözünürlükte, iki karede bir, yalnız yansıyan şeyler (katman 5: gök, arazi, ağaç, araçlar) ve gölge haritası
      yeniden çizilmeden çizilir. Yansıma su birikintilerinde güçlü, kuru kalan yerde zayıf (gürültü maskesi), kenarları dalgalı.
   3) KUŞ SÜRÜSÜ (boids): gündüz, yağmursuz havada gökte sığırcık sürüsü; ayrılma, hizalanma, toplanma kuralları. Orta ve Yüksek (ucuz).
   4) IŞIK HUZMESİ (god rays): sabah ve akşam, sisli ya da puslu havada güneşin ağaçlar ve sis arasından süzülen huzmeleri. Yalnız Yüksek.
   Ölçüm: Ayarlar başlığına art arda 5 dokunuş sol üstte kare/sn göstergesini açar; göstergeye dokunmak efektleri kapatıp açar (tek değişkenli deneme).
   Kural (G155): iPhone'da en ağır sahnede ≥50 kare/sn ve önceki sürümden düşük değilse yayına çıkar; değilse bu dosya kapalı gelir. */
(function(){
'use strict';
const LY=5;                                   // yansıma katmanı
const ACIK={parlama:true,yansima:true,kus:true,huzme:true};
let KAPALI_ELLE=false;                        // ölçüm göstergesinden hepsi kapatıldı
const sev=()=>window.GRAFIK&&GRAFIK.seviye?GRAFIK.seviye():'orta';
const yuk=()=>sev()==='yuk'&&!KAPALI_ELLE;
const sahnede=()=>typeof G!=='undefined'&&G&&typeof phase!=='undefined'&&phase!=='menu';

/* ---------------- 1) PARLAMA ---------------- */
let C=null,BP=null,RP=null;
function composerKur(){if(C||!THREE.EffectComposer||!THREE.UnrealBloomPass)return;
 const ms=renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget;
 const s=renderer.getDrawingBufferSize(new THREE.Vector2());
 const rt=ms?new THREE.WebGLMultisampleRenderTarget(s.x,s.y,{format:THREE.RGBAFormat}):undefined;if(rt)rt.samples=4;
 C=new THREE.EffectComposer(renderer,rt);RP=new THREE.RenderPass(scene,camera);C.addPass(RP);
 BP=new THREE.UnrealBloomPass(new THREE.Vector2(s.x/2,s.y/2),.32,.38,.9);BP.basic.toneMapped=false;C.addPass(BP);boyut()}
let _bw=0,_bh=0;function boyut(){if(!C)return;const s=renderer.getDrawingBufferSize(new THREE.Vector2());if(s.x===_bw&&s.y===_bh)return;_bw=s.x;_bh=s.y;
 C.setPixelRatio(1);C.setSize(s.x,s.y);BP.setSize(Math.round(s.x/2),Math.round(s.y/2))}
function parlamaAyar(){if(!BP)return;const t=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle';
 /* gece ışıklar asıl parlayan; öğlen gökyüzü taşmasın diye eşik daha yüksek */
 BP.strength=t==='gece'?.55:t==='aksam'?.4:.26;BP.threshold=t==='gece'?.72:t==='aksam'?.86:.92;BP.radius=.38}

/* ---------------- 2) ISLAK YOL YANSIMASI ---------------- */
let RT=null,VC=null,yansiK=0,kareSay=0,MAT=null;
const TM=new THREE.Matrix4(),UK={tRef:{value:null},tMat:{value:TM},refK:{value:0},refO:{value:new THREE.Vector3()}};
const _n=new THREE.Vector3(0,1,0),_rp=new THREE.Vector3(),_cp=new THREE.Vector3(),_v=new THREE.Vector3(),_la=new THREE.Vector3(),_rm=new THREE.Matrix4(),_t=new THREE.Vector3(),_pl=new THREE.Plane(),_cl=new THREE.Vector4(),_q=new THREE.Vector4();
function rtKur(){const s=renderer.getDrawingBufferSize(new THREE.Vector2());const w=Math.max(256,Math.round(s.x/3)),h=Math.max(128,Math.round(s.y/3));
 if(RT&&RT.width===w&&RT.height===h)return;if(RT)RT.dispose();RT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});UK.tRef.value=RT.texture;
 if(!VC){VC=new THREE.PerspectiveCamera();VC.layers.set(LY)}}
function yolYama(m){if(!m||m.userData.yuksekRef)return;m.userData.yuksekRef=1;const eski=m._sisOBC||null;
 m.onBeforeCompile=function(s,r){if(eski)eski.call(this,s,r);for(const k in UK)s.uniforms[k]=UK[k];
  s.vertexShader='varying vec3 vRW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vRW;uniform sampler2D tRef;uniform mat4 tMat;uniform float refK;uniform vec3 refO;\n'+
   'float yH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float yN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(yH(i),yH(i+vec2(1,0)),f.x),mix(yH(i+vec2(0,1)),yH(i+vec2(1,1)),f.x),f.y);}\n'+
   s.fragmentShader.replace('#include <tonemapping_fragment>',`#include <tonemapping_fragment>
 if(refK>.003){float d=distance(vRW.xz,refO.xz);float sn=1.-smoothstep(25.,70.,d);
  if(sn>0.){float bir=yN(vRW.xz*.11)*.65+yN(vRW.xz*.43)*.35;float su=smoothstep(.42,.62,bir);/* su birikintisi maskesi */
   vec2 dal=vec2(yN(vRW.xz*1.7+refO.y),yN(vRW.zx*1.9))-.5;/* birikinti kenarında yansıma dağılır */
   vec4 tp=tMat*vec4(vRW,1.);tp.xy+=dal*(.012+.03*(1.-su))*tp.w;vec3 rc=texture2DProj(tRef,tp).rgb;
   vec3 V=normalize(cameraPosition-vRW);float fr=.2+.8*pow(1.-clamp(V.y,0.,1.),4.);
   float k=refK*sn*fr*(.3+.7*su);gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,clamp(k,0.,.85));}}`)};
 const ck=m.customProgramCacheKey;m.customProgramCacheKey=function(){return (ck?ck.call(this):'')+'yuksekRef'};m.needsUpdate=true;MAT=m}
let _isaretT=0;
function isaretle(now){if(now-_isaretT<2000)return;_isaretT=now;const ek=o=>o.layers.enable(LY);
 if(world.sky)ek(world.sky);if(world.terrain)world.terrain.traverse(ek);if(world.water)ek(world.water);
 scene.traverse(o=>{if(o.isInstancedMesh&&!(window.ISLAK&&ISLAK.im&&o===ISLAK.im()))ek(o)});/* ağaç, ot, kaya */
 const ar=[];if(typeof truck!=='undefined'&&truck)ar.push(truck.g);if(typeof trailer!=='undefined'&&trailer)ar.push(trailer.g);
 if(typeof TRAF!=='undefined')for(const c of TRAF)if(c&&c.g)ar.push(c.g);for(const n of['ESC','ESC2','POL'])try{const c=eval(n);if(c&&c.g)ar.push(c.g)}catch(e){}
 for(const g of ar)g.traverse(ek)}
function yansimaCiz(){if(!world||!world.roadMesh||typeof truck==='undefined'||!truck)return;
 const m=world.roadMesh.material;if(m!==MAT){yolYama(m)}
 rtKur();camera.updateMatrixWorld();_cp.setFromMatrixPosition(camera.matrixWorld);
 const tx=truck.g.position.x,tz=truck.g.position.z;_rp.set(tx,getH(tx,tz)+.2,tz);UK.refO.value.copy(_rp);
 _v.subVectors(_rp,_cp);if(_v.dot(_n)>0)return false;_v.reflect(_n).negate().add(_rp);
 _rm.extractRotation(camera.matrixWorld);_la.set(0,0,-1).applyMatrix4(_rm).add(_cp);_t.subVectors(_rp,_la).reflect(_n).negate().add(_rp);
 VC.position.copy(_v);VC.up.set(0,1,0).applyMatrix4(_rm).reflect(_n);VC.lookAt(_t);
 VC.fov=camera.fov;VC.aspect=camera.aspect;VC.near=camera.near;VC.far=camera.far;VC.updateProjectionMatrix();VC.updateMatrixWorld();
 TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(VC.projectionMatrix).multiply(VC.matrixWorldInverse);
 /* eğik yakın düzlem: yol yüzeyinin altı çizilmez */
 _pl.setFromNormalAndCoplanarPoint(_n,_rp).applyMatrix4(VC.matrixWorldInverse);_cl.set(_pl.normal.x,_pl.normal.y,_pl.normal.z,_pl.constant);
 const e=VC.projectionMatrix.elements;_q.x=(Math.sign(_cl.x)+e[8])/e[0];_q.y=(Math.sign(_cl.y)+e[9])/e[5];_q.z=-1;_q.w=(1+e[10])/e[14];
 _cl.multiplyScalar(2/_cl.dot(_q));e[2]=_cl.x;e[6]=_cl.y;e[10]=_cl.z+1-.003;e[14]=_cl.w;
 kareSay++;if(kareSay%2)return true;                           // iki karede bir çiz
 const au=renderer.shadowMap.autoUpdate,rv=world.roadMesh.visible,fog=scene.fog;
 renderer.shadowMap.autoUpdate=false;world.roadMesh.visible=false;
 const eskiRT=renderer.getRenderTarget();renderer.setRenderTarget(RT);renderer.clear();
 world.sky.position.copy(VC.position);_ham(scene,VC);world.sky.position.copy(camera.position);
 renderer.setRenderTarget(eskiRT);renderer.shadowMap.autoUpdate=au;world.roadMesh.visible=rv;return true}

/* ---------------- 3) KUŞ SÜRÜSÜ ---------------- */
const NK=34;let KUS=null,KV=null,kusMerkez=new THREE.Vector3(),kusHedef=new THREE.Vector3(),kusT=0,kusGor=0;
function kusKur(){if(KUS)return;
 /* sığırcık siluet: gövde + iki kanat (kanat uçları y ekseninde çırpar); 'kn' kanat payı (0 gövde, 1 uç) */
 const p=[0,0,.32, .05,0,-.05, -.05,0,-.05,  0,0,-.05, 0,0,-.28, .07,0,-.12,  0,0,-.28, -.07,0,-.12, 0,0,-.05,
  .04,0,.08, .5,0,-.1, .04,0,-.12,  -.04,0,.08, -.04,0,-.12, -.5,0,-.1];
 const kn=[0,.1,.1, 0,0,.05, 0,.05,0, .1,1,.1, .1,.1,1],sd=[0,1,-1, 0,0,1, 0,-1,0, 1,1,1, -1,-1,-1];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('kn',new THREE.Float32BufferAttribute(kn,1));g.setAttribute('sd',new THREE.Float32BufferAttribute(sd,1));
 const faz=new Float32Array(NK);for(let i=0;i<NK;i++)faz[i]=Math.random()*6.28;g.setAttribute('faz',new THREE.InstancedBufferAttribute(faz,1));
 const U={zm:{value:0}};const m=new THREE.MeshBasicMaterial({color:0x22262b,side:THREE.DoubleSide,fog:true});
 m.onBeforeCompile=s=>{s.uniforms.zm=U.zm;s.vertexShader='attribute float kn;attribute float sd;attribute float faz;uniform float zm;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n{float a=sin(zm*13.+faz)*.85;transformed.y+=kn*abs(transformed.x)*a*1.6;transformed.x*=1.-kn*.18*abs(a);}')};
 m.customProgramCacheKey=()=>'kus1';m.userData.U=U;
 KUS=new THREE.InstancedMesh(g,m,NK);KUS.frustumCulled=false;KUS.userData.gecirgen=1;KUS.userData.dinamik=1;KUS.castShadow=KUS.receiveShadow=false;KUS.visible=false;scene.add(KUS);
 KV=[];for(let i=0;i<NK;i++)KV.push({p:new THREE.Vector3(),v:new THREE.Vector3()})}
const _o=new THREE.Object3D(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_s=new THREE.Vector3();
function kusYer(){/* kameranın önünde, 140–260 m ileride, 45–80 m yukarıda */const yon=_a.set(0,0,-1).applyQuaternion(camera.quaternion);yon.y=0;yon.normalize();
 const r=140+Math.random()*120,aci=(Math.random()-.5)*1.2;const c=Math.cos(aci),s=Math.sin(aci);
 return new THREE.Vector3(camera.position.x+(yon.x*c-yon.z*s)*r,0,camera.position.z+(yon.x*s+yon.z*c)*r)}
function kusBaslat(){kusMerkez.copy(kusYer());kusMerkez.y=getH(kusMerkez.x,kusMerkez.z)+55+Math.random()*25;kusHedef.copy(kusYer());kusHedef.y=kusMerkez.y;
 for(const k of KV){k.p.set(kusMerkez.x+(Math.random()-.5)*18,kusMerkez.y+(Math.random()-.5)*6,kusMerkez.z+(Math.random()-.5)*18);k.v.set(Math.random()-.5,0,Math.random()-.5).normalize().multiplyScalar(9)}}
function kusAdim(dt,uygun,izin){kusT-=dt;if(!izin){kusGor=0;if(KUS)KUS.visible=false;return}kusGor+=((uygun?1:0)-kusGor)*Math.min(1,dt*.6);
 if(!uygun&&kusGor<.02){if(KUS)KUS.visible=false;return}kusKur();
 if(!KUS.visible||kusT<=0||KV[0].p.distanceTo(camera.position)>520){kusBaslat();kusT=25+Math.random()*25;KUS.visible=true}
 if(KV[0].p.distanceTo(kusHedef)<40){kusHedef.copy(kusYer());kusHedef.y=getH(kusHedef.x,kusHedef.z)+55+Math.random()*25}
 KUS.material.userData.U.zm.value+=dt;
 for(let i=0;i<NK;i++){const k=KV[i];_a.set(0,0,0);_b.set(0,0,0);_c.set(0,0,0);let n=0;
  for(let j=0;j<NK;j++){if(i===j)continue;const o=KV[j];const d=k.p.distanceTo(o.p);if(d<14){n++;_b.add(o.v);_c.add(o.p);if(d<3.2)_a.add(_s.subVectors(k.p,o.p).divideScalar(d*d+.01))}}
  if(n){_b.divideScalar(n).sub(k.v).multiplyScalar(.9);_c.divideScalar(n).sub(k.p).multiplyScalar(.35)}
  _s.subVectors(kusHedef,k.p).setLength(2.2);
  k.v.addScaledVector(_a,9*dt).addScaledVector(_b,dt).addScaledVector(_c,dt).addScaledVector(_s,dt);
  const yer=getH(k.p.x,k.p.z)+30;if(k.p.y<yer)k.v.y+=(yer-k.p.y)*dt*.8;
  const sp=k.v.length();if(sp>13)k.v.multiplyScalar(13/sp);else if(sp<7)k.v.multiplyScalar(7/Math.max(sp,.01));
  k.p.addScaledVector(k.v,dt);
  _o.position.copy(k.p);_o.lookAt(_s.copy(k.p).sub(k.v));_o.scale.setScalar(kusGor*1.15);_o.updateMatrix();KUS.setMatrixAt(i,_o.matrix)}
 KUS.instanceMatrix.needsUpdate=true}

/* ---------------- 4) IŞIK HUZMESİ ---------------- */
const NH=7;let HZ=null,hzGuc=0;
function huzmeDoku(){const W=64,H=256,d=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++){const t=y/(H-1);const boy=Math.pow(Math.sin(Math.PI*Math.min(1,t*1.15)),1.4)*(1-t*.45);
  for(let x=0;x<W;x++){const u=Math.abs(x-(W-1)/2)/((W-1)/2);const a=Math.exp(-u*u*5)*boy*(.75+.25*Math.sin(x*.9+y*.05));const i=(y*W+x)*4;d[i]=255;d[i+1]=244;d[i+2]=214;d[i+3]=Math.round(255*Math.max(0,a))}}
 const T=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;return T}
function huzmeKur(){if(HZ)return;const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);
 const m=new THREE.MeshBasicMaterial({map:huzmeDoku(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,side:THREE.DoubleSide});
 HZ=[];for(let i=0;i<NH;i++){const q=new THREE.Mesh(g,m.clone());q.userData.gecirgen=1;q.userData.dinamik=1;q.frustumCulled=false;q.renderOrder=4;q.visible=false;q.userData.ofs=Math.random();scene.add(q);HZ.push(q)}}
function huzmeAdim(dt,now){if(!(yuk()&&ACIK.huzme)){hzGuc=0;if(HZ)for(const q of HZ)q.visible=false;return}const t=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle';const sis=window.SIS&&SIS.U?SIS.U.sisGuc.value:0;
 const hedef=yuk()&&ACIK.huzme&&(t==='sabah'||t==='aksam')&&sis>.25&&!(G&&G.rain)&&SUN.y>.05&&SUN.y<.6?Math.min(1,(sis-.2)*1.6):0;
 hzGuc+=(hedef-hzGuc)*Math.min(1,dt*.4);if(hzGuc<.01){if(HZ)for(const q of HZ)q.visible=false;return}huzmeKur();
 const fw=_a.set(0,0,-1).applyQuaternion(camera.quaternion);fw.y=0;fw.normalize();const sg=_b.set(SUN.x,0,SUN.z).normalize();
 /* huzme güneşe bakarken görünür: kamera güneşe ne kadar dönükse o kadar güçlü */
 const bak=Math.max(0,fw.dot(sg));const guc=hzGuc*(.25+.75*bak);
 for(let i=0;i<NH;i++){const q=HZ[i];const ilerle=30+((i*37+q.userData.ofs*50)%90);const yan=(i-(NH-1)/2)*16+Math.sin(now*.00007+i)*6;
  const x=camera.position.x+fw.x*ilerle-fw.z*yan,z=camera.position.z+fw.z*ilerle+fw.x*yan;const y=getH(x,z)-2;
  const boy=48+((i*13)%5)*7;q.position.set(x,y,z);q.scale.set(5+((i*7)%4)*2.2,boy,1);
  /* uzun ekseni güneşe doğru eğik, yüzü kameraya dönük */
  q.up.set(SUN.x,SUN.y,SUN.z);q.lookAt(camera.position.x,y+boy*.4,camera.position.z);q.rotateX(-(Math.PI/2-Math.asin(Math.min(.95,SUN.y)))*.55);
  q.material.opacity=guc*(.12+.08*Math.sin(now*.0004+i*1.7));q.visible=true}}

/* ---------------- çizim kancası ---------------- */
const _ham=renderer.render.bind(renderer);let ic=false;
renderer.render=function(s,c){
 if(ic||s!==scene||c!==camera||this.getRenderTarget()!==null||!sahnede())return _ham(s,c);
 ic=true;try{
  /* yansıma: yağmur ıslaklığı + Yüksek */
  const isl=window.ISLAK?ISLAK.islak():0;const yh=yuk()&&ACIK.yansima&&isl>.05;
  yansiK+=((yh?Math.min(1,isl*1.2):0)-yansiK)*.05;UK.refK.value=yansiK*.62;
  if(yansiK>.01){isaretle(performance.now());if(yansimaCiz()===false)UK.refK.value=0}
  if(yuk()&&ACIK.parlama){composerKur();if(C){boyut();parlamaAyar();C.render();return}}
  return _ham(s,c)}finally{ic=false}};
if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{
  const t=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle';const orta=sev()!=='dus'&&!KAPALI_ELLE;
  kusAdim(dt,orta&&ACIK.kus&&sahnede()&&t!=='gece'&&!(G&&G.rain)&&!(window.world&&world.snow),orta&&ACIK.kus);
  huzmeAdim(dt,performance.now())}catch(e){}return r}}
else addEventListener('load',()=>{});

/* ---------------- ölçüm göstergesi (Ayarlar başlığına 5 dokunuş) ---------------- */
let FPS=null,fk=0,ft=performance.now(),son=[];
function gosterge(){if(FPS){FPS.remove();FPS=null;return}FPS=document.createElement('div');
 FPS.style.cssText='position:fixed;left:calc(env(safe-area-inset-left) + 8px);top:calc(env(safe-area-inset-top) + 6px);z-index:9999;background:rgba(0,0,0,.72);color:#e8efe6;font:600 13px/1.35 system-ui;padding:6px 9px;border-radius:8px;pointer-events:auto';
 FPS.onclick=()=>{KAPALI_ELLE=!KAPALI_ELLE};document.body.appendChild(FPS);
 (function d(now){if(!FPS)return;fk++;if(now-ft>=1000){const f=fk*1000/(now-ft);fk=0;ft=now;son.push(f);if(son.length>10)son.shift();
  const ort=son.reduce((a,b)=>a+b,0)/son.length;FPS.textContent=Math.round(f)+' kare/sn · 10 sn ort. '+Math.round(ort)+' · '+({dus:'Düşük',orta:'Orta',yuk:'Yüksek'}[sev()]||sev())+(sev()==='yuk'?(KAPALI_ELLE?' · efektler KAPALI':' · efektler AÇIK'):'')}
  requestAnimationFrame(d)})(performance.now())}
let dok=[];addEventListener('click',e=>{const h=e.target&&e.target.closest&&e.target.closest('#setp h2, #setp .phead, #setp .ptitle');if(!h)return;const n=performance.now();dok=dok.filter(x=>n-x<2500);dok.push(n);if(dok.length>=5){dok=[];gosterge()}},true);

window.YUKSEK={ACIK,gosterge,kapat:v=>{KAPALI_ELLE=!!v},durum:()=>({sev:sev(),parlama:!!C&&yuk()&&ACIK.parlama,yansima:UK.refK.value,kus:KUS?KUS.visible:false,huzme:HZ?HZ.some(q=>q.visible):false})};
})();
