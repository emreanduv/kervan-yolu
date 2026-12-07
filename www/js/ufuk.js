/* Kervan Yolu · UFUK DAĞLARI (Emre, 7 Aralık 2026: "gerçekçiliğin zirvesi").
   Eskiden yerel arazi 1,5 km'de sise gömülüyor, ufuk boş kalıyordu. Artık her bölgenin gerçek çevresi (rota çevresinde 30 km,
   AWS Terrain Tiles / SRTM, 600 m ızgara: veri/ufuk-<parça>.js, üretim araclar/ufuk/ufuk_uret.py) ufukta dağ silsilesi olarak görünür:
   Kapadokya'da Erciyes, Karadeniz'de Doğu Karadeniz sıradağları, Hatay'da Nur Dağları, Marmara ve Trakya'da kıyı ve deniz.
   - Koordinat dönüşümü rota parçasının kendi ileri() fonksiyonuyla; iki ayaklı seferde ayak 2 aynı kot kaydırmasıyla (ara.off).
   - Kameranın 1,35 km'sinden yakın kısım çizilmez (orada gerçek karo arazisi var). Uzak kısım açısal boyu korunarak 1,5–3 km'lik bir
     kabuğa sıkıştırılır (gök küresi 3,2 km, kamera uzak düzlemi 4 km): sıradağlar birbirini doğru örter, derinlik hassasiyeti bozulmaz.
   - Hava perspektifi: uzaklaştıkça sis rengine karışır (soluk mavi-gri silüet); yüksek doruklar biraz daha belirgin; karlı doruk beyaz.
   - Deniz (0 m altı) su rengiyle düz. Gece silüetler koyu. Tek çizim çağrısı. */
(function(){
'use strict';
const D0=1350,R0=1500,R1=3000,DM=100000;
let kur=null,MESH=[],AD=null;
const vs=`attribute vec3 color;attribute float hReal;attribute float ic;varying float vIc;varying vec3 vC;varying vec3 vN;varying float vD;varying float vY;varying float vSea;
uniform float d0,r0,r1,dm;
void main(){vC=color;vN=normal;vec3 p=position;vec3 v=p-cameraPosition;float d=length(v.xz);vD=d;vY=p.y;vSea=step(hReal,0.5);vIc=ic;
 float k=1.;if(d>d0){float nd=r0+(r1-r0)*log(d/d0)/log(dm/d0);k=nd/d;}
 vec3 q=cameraPosition+v*k;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const fs=`varying float vIc;varying vec3 vC;varying vec3 vN;varying float vD;varying float vY;varying float vSea;
uniform vec3 haze,sunDir,sunCol,amb,sea;uniform float d0,camY,night,fn,ff;
void main(){if(vD<d0||vIc>.5)discard;vec3 n=normalize(vN);float l=max(dot(n,normalize(sunDir)),0.);
 vec3 c=mix(vC,sea,vSea)*(amb+sunCol*l)*(1.-.82*night);
 // hava perspektifi: yakında yerel sisle aynı (karo arazisiyle dikiş yok), uzakta tavanlı (sıradağlar soluk silüet); uzaklıkla hep artar
 float lin=clamp((vD-fn)/(ff-fn),0.,1.);float cap=.56+.36*(1.-exp(-(vD-d0)/15000.));cap*=1.-.2*smoothstep(150.,1800.,vY-camY)*(1.-vSea);
 float hz=min(lin,cap);hz=mix(hz,max(hz,.55),night);
 gl_FragColor=vec4(mix(c,haze,clamp(hz,0.,.97)),1.);}`;
function veri(ad){return window['UFUK_'+String(ad).toUpperCase()]}
function coz(D){const b=atob(D.v);if(D.b===1){const h=new Float32Array(b.length);for(let i=0;i<b.length;i++)h[i]=b.charCodeAt(i)*18-200;return h}const n=b.length>>1,h=new Float32Array(n);for(let i=0;i<n;i++)h[i]=(b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8))*2-200;return h}
function renk(R,hg,hr,sl,kar){const c=R.cols||{g1:'#6f8f3e',g2:'#47692c',dry:'#a59b5c',rock:'#857a6c'};const C=new THREE.Color(c.g1),G2=new THREE.Color(c.g2),Dr=new THREE.Color(c.dry),Rk=new THREE.Color(c.rock);
 // eğim ve yükseklikle: vadi yeşil, yamaç orman/koyu, dik kaya, yüksek kuru otlak; karlı doruk
 let o=C.clone().lerp(G2,Math.min(1,sl*2.2));o.lerp(Dr,Math.min(1,Math.max(0,(hr-900)/1400))*.55);o.lerp(Rk,Math.min(1,Math.max(0,sl-.35)*2.2));
 if(kar)o.lerp(new THREE.Color('#eef2f6'),kar);return o}
function parcaKur(D,ileri,off,ic){if(!D||!ileri)return null;const R=RG();const h=coz(D),nx=D.nx,nz=D.nz,N=nx*nz;
 const pos=new Float32Array(N*3),col=new Float32Array(N*3),hr=new Float32Array(N),icA=new Float32Array(N);const sl=R.snow&&R.snowLine!=null?R.snowLine:null;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;let y=h[k];const kenar=ic?Math.min(i,j,nx-1-i,nz-1-j):9;hr[k]=y;const e0=D.x0+i*D.C,n0=D.z0+j*D.C;if(ic&&e0>ic.x0+ic.C&&e0<ic.x1-ic.C&&n0>ic.z0+ic.C&&n0<ic.z1-ic.C)icA[k]=1;
  const g=ileri(D.x0+i*D.C,D.z0+j*D.C);let gy=y<=0?0:y+off;if(kenar<2)gy=Math.min(gy,(y<=0?0:off)+(kenar?y*.4:0));pos[3*k]=g[0];pos[3*k+1]=gy;pos[3*k+2]=g[1]}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;const a=h[j*nx+Math.max(0,i-1)],b=h[j*nx+Math.min(nx-1,i+1)],c=h[Math.max(0,j-1)*nx+i],d=h[Math.min(nz-1,j+1)*nx+i];
  const s=Math.hypot(b-a,d-c)/(2*D.C);const gy=pos[3*k+1];let kar=0;if(hr[k]>2500)kar=Math.min(1,(hr[k]-2500)/500);if(sl!=null&&gy>sl+60)kar=Math.max(kar,Math.min(1,(gy-sl-60)/160));
  const o=renk(R,gy,hr[k],s,kar*(1-Math.min(1,s*.8)));col[3*k]=o.r;col[3*k+1]=o.g;col[3*k+2]=o.b}
 const idx=new Uint32Array((nx-1)*(nz-1)*6);let q=0;for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx[q++]=a;idx[q++]=c;idx[q++]=b;idx[q++]=b;idx[q++]=c;idx[q++]=d}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('hReal',new THREE.BufferAttribute(hr,1));g.setAttribute('ic',new THREE.BufferAttribute(icA,1));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();
 // ileri() aynalamaz ama üçgen yönü döndürmeye göre ters olabilir: normal aşağı bakıyorsa çevir
 const nr=g.attributes.normal;let up=0;for(let i=0;i<nr.count;i+=97)up+=nr.getY(i);if(up<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.index.needsUpdate=true;g.computeVertexNormals()}
 const m=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,fog:false,uniforms:{d0:{value:D0},r0:{value:R0},r1:{value:R1},dm:{value:DM},haze:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color()},amb:{value:new THREE.Color()},sea:{value:new THREE.Color(R.sea||0x1f5f7a)},camY:{value:0},night:{value:0},fn:{value:200},ff:{value:1500}}});
 const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=-5;me.userData.gecirgen=1;me.userData.ufuk=1;me.matrixAutoUpdate=false;return me}
function temizle(){for(const p of MESH)for(const m of p.g){scene.remove(m);m.geometry.dispose();m.material.dispose()}MESH=[]}
function kurUfuk(){temizle();AD=null;const R=RG();if(!R||!R.rota||!window.ROTA)return;const r=ROTA.yol(R.rota);if(!r)return;AD=R.rota+'|'+(world&&world.terrain?world.terrain.uuid:'');
 const ekle=(ad,ileri,off,ornek)=>{const V=veri(ad);if(!V)return;const L=Array.isArray(V)?V:[V];const grp=[];L.forEach((D,q)=>{const I=q?L[0]:null;const m=parcaKur(D,ileri,off,I&&{x0:I.x0,z0:I.z0,x1:I.x0+(I.nx-1)*I.C,z1:I.z0+(I.nz-1)*I.C,C:I.C});if(m){if(q)m.renderOrder=-6;scene.add(m);grp.push(m)}});if(grp.length)MESH.push({m:grp[0],g:grp,ornek})};
 if(r.parca){const P=r.parca;const o1=[],o2=[];for(let i=0;i<r.x.length;i+=20){(r.s[i]<P[0].s1?o1:o2).push([r.x[i],r.z[i]])}
  ekle(R.rota+'1',P[0].ileri,0,o1);ekle(R.rota+'2',P[1].ileri,r.ara?r.ara.off:0,o2)}
 else{const o=[];for(let i=0;i<r.x.length;i+=20)o.push([r.x[i],r.z[i]]);ekle(R.rota,r.ileri,0,o)}
 if(MESH.length&&typeof setTOD==='function'&&typeof CUR_TOD!=='undefined')try{setTOD(CUR_TOD)}catch(e){}}
const _h=new THREE.Color();
function adim(){if(typeof RG!=='function'||typeof scene==='undefined')return;const R=RG();const key=R&&R.rota?R.rota+'|'+(world&&world.terrain?world.terrain.uuid:''):null;
 if(key!==AD){if(key)kurUfuk();else{temizle();AD=null}}if(!MESH.length)return;
 const cp=camera.position;let en=null,eb=1e18;for(const p of MESH){let b=1e18;for(const o of p.ornek){const d=(o[0]-cp.x)**2+(o[1]-cp.z)**2;if(d<b)b=d}if(b<eb){eb=b;en=p}}
 const night=world&&world.sky?world.sky.material.uniforms.night.value:0;
 for(const p of MESH)for(const mm of p.g){mm.visible=p===en;if(!mm.visible)continue;const u=mm.material.uniforms;u.haze.value.copy(scene.fog.color);u.sunDir.value.copy(SUN);u.sunCol.value.copy(sun.color).multiplyScalar(sun.intensity*.62);
  _h.copy(hemi.color).multiplyScalar(hemi.intensity*.9);u.amb.value.copy(_h);u.camY.value=cp.y;u.fn.value=scene.fog.near;u.ff.value=scene.fog.far;u.night.value=night;if(world.water)u.sea.value.copy(world.water.material.color)}}
addEventListener('load',()=>{
 if(typeof setTOD==='function'){const _s=setTOD;window.setTOD=setTOD=function(k){_s(k);try{if(MESH.length&&scene.fog){scene.fog.near*=1.6;scene.fog.far*=1.9}}catch(e){}}}
 if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim()}catch(e){console.log('ufuk',e)}return r}}});
window.UFUK={adim,kur:kurUfuk,mesh:()=>MESH};
})();
