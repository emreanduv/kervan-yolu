/* Kervan Yolu · YAKIN DOĞA (Emre, 7 Aralık 2026: "gerçekçiliğin zirvesi"; Gemini önerisi: çalı, kaya, ot kümeleri + rüzgâr sallantısı).
   Tırın çevresinde (≈190 m) ot tutamları, çalılar ve kayalar. 40 m'lik hücrelerde konumla tohumlanır: aynı yerden her geçişte aynı manzara.
   Yolun ve banketin (eksenden 7,5 m; bölünmüş yolda 20 m), liman ve saha düzlüklerinin, suyun ve yapıların üstüne konmaz.
   Renkler bölgenin arazi renklerinden (RG().cols); karlı kesimde ot yok. Ot ve çalı rüzgârda hafifçe sallanır (rüzgâr hızına göre).
   Katı değildir (userData.gecirgen): tır çalıya takılmaz. Gölge düşürmez (telefonda kare hızı). Grafik ayarına göre sayı: Düşük %50, Yüksek %150.
   Tek çizim çağrısı her tür için (InstancedMesh). */
(function(){
'use strict';
const HC=40,YAR=190;let GR=null,BU=null,RO=null,sonX=1e9,sonZ=1e9,sonR=null,zaman={value:0},ruz={value:.3};
function h2(a,b,c){let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function sallanir(m,kat){m.onBeforeCompile=s=>{s.uniforms.uZ=zaman;s.uniforms.uR=ruz;s.vertexShader='uniform float uZ;uniform float uR;\n'+s.vertexShader.replace('#include <begin_vertex>',
 `#include <begin_vertex>
 #ifdef USE_INSTANCING
 float ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.27;
 #else
 float ph=0.;
 #endif
 float sw=(sin(uZ*1.9+ph)*.6+sin(uZ*3.7+ph*1.7)*.4)*uR*${kat.toFixed(2)}*max(position.y,0.);transformed.x+=sw;transformed.z+=sw*.5;`)};m.customProgramCacheKey=()=>'yesil'+kat}
function otGeo(){const P=[],C=[];for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.random()*.4,r=.06+Math.random()*.08,hh=.5+Math.random()*.45,lx=Math.cos(a),lz=Math.sin(a);
  const bx=lx*r,bz=lz*r,w=.035;P.push(bx-lz*w,0,bz+lx*w, bx+lz*w,0,bz-lx*w, bx*3.2+lx*.12,hh,bz*3.2+lz*.12);C.push(.55,.6,.45, .55,.6,.45, 1.1,1.1,1.05)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g}
function cGeo(det,yass,puru){const g=new THREE.IcosahedronGeometry(1,det);const p=g.attributes.position;const C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=1+(Math.sin(x*7.1+z*3.3)*.5+Math.sin(y*9.7+x*2.1)*.5)*puru;
  p.setXYZ(i,x*n,(y*yass+yass*.55)*n,z*n);const v=.72+.38*(y*.5+.5);C.push(v,v,v)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g}
function kur(){const say=(typeof GRAFIK!=='undefined'&&GRAFIK.seviye)?({dus:.5,orta:1,yuk:1.5}[GRAFIK.seviye()]||1):1;
 const mk=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.count=0;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.userData.gecirgen=1;m.userData.yesil=1;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m};
 const mo=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});sallanir(mo,.22);
 const mb=new THREE.MeshLambertMaterial({vertexColors:true});sallanir(mb,.05);
 const mr=new THREE.MeshLambertMaterial({vertexColors:true});
 GR=mk(otGeo(),mo,Math.round(3600*say));BU=mk(cGeo(1,.7,.18),mb,Math.round(260*say));RO=mk(cGeo(0,.55,.28),mr,Math.round(140*say))}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3(),_c=new THREE.Color();
function uygun(x,z,cf){let rd=99;try{rd=getRD(x,z)}catch(e){}if(rd<(cf?20:7.5))return null;try{if(window.asfaltIci&&asfaltIci(x,z,1.5))return null}catch(e){}
 try{if(yardMask(x,z)>.05||siteMask(x,z)>.05)return null}catch(e){}const h=getH(x,z);if(!(h>1.2))return null;
 try{if(typeof katiDunyaVar==='function'&&katiDunyaVar(x,h+.6,z))return null}catch(e){}return h}
function dagit(cx,cz){const R=RG();const c=R.cols||{g1:'#6f8f3e',g2:'#47692c',dry:'#a59b5c',rock:'#857a6c'};const G1=new THREE.Color(c.g1),G2=new THREE.Color(c.g2),DR=new THREE.Color(c.dry),RK=new THREE.Color(c.rock);
 const cf=!!R.cift,kar=R.snow&&R.snowLine!=null?R.snowLine:null;let ng=0,nb=0,nr=0;const hx=Math.floor(cx/HC),hz=Math.floor(cz/HC),rr=Math.ceil(YAR/HC);
 const tohum=(R.rota||REG||'x').length*131;
 for(let a=hx-rr;a<=hx+rr;a++)for(let b=hz-rr;b<=hz+rr;b++){const mx=(a+.5)*HC-cx,mz=(b+.5)*HC-cz;if(mx*mx+mz*mz>YAR*YAR)continue;
  const zeng=h2(a,b,tohum);const nOt=Math.floor(12+zeng*26),nCa=h2(a,b,tohum+7)<.55?1+Math.floor(h2(a,b,tohum+8)*3):0,nKa=h2(a,b,tohum+9)<.35?1+Math.floor(h2(a,b,tohum+10)*2):0;
  // kümelenme: hücrenin bir odağı var, otlar onun çevresinde
  const fx=(a+h2(a,b,tohum+1))*HC,fz=(b+h2(a,b,tohum+2))*HC;
  for(let k=0;k<nOt&&ng<GR.instanceMatrix.count;k++){const r1=h2(a*7+k,b,tohum+3),r2=h2(a,b*7+k,tohum+4);const x=fx+(r1-.5)*HC*.9,z=fz+(r2-.5)*HC*.9;const h=uygun(x,z,cf);if(h==null)continue;if(kar!=null&&h>kar)continue;
   const s=1+h2(a+k,b-k,5)*.9;_e.set((r1-.5)*.25,r1*6.28,(r2-.5)*.25);_q.setFromEuler(_e);_s.set(s,s*(.8+r2*.5),s);_p.set(x,h-.05,z);_m.compose(_p,_q,_s);GR.setMatrixAt(ng,_m);
   _c.copy(G1).lerp(DR,h2(k,a,b)*.75).lerp(G2,h2(b,k,a)*.4);GR.setColorAt(ng,_c);ng++}
  for(let k=0;k<nCa&&nb<BU.instanceMatrix.count;k++){const x=fx+(h2(a,b+k,11)-.5)*HC*.7,z=fz+(h2(a+k,b,12)-.5)*HC*.7;const h=uygun(x,z,cf);if(h==null)continue;
   const s=.45+h2(a,b,k+13)*.9;_e.set(0,h2(k,b,a)*6.28,0);_q.setFromEuler(_e);_s.set(s*(1+h2(a,k,1)*.4),s*(.8+h2(b,k,2)*.5),s);_p.set(x,h-.12*s,z);_m.compose(_p,_q,_s);BU.setMatrixAt(nb,_m);
   _c.copy(G2).lerp(G1,h2(a,b,k+14)*.45).multiplyScalar(.8+h2(k,a,3)*.25);if(kar!=null&&h>kar)_c.lerp(new THREE.Color('#e6ecf2'),.55);BU.setColorAt(nb,_c);nb++}
  for(let k=0;k<nKa&&nr<RO.instanceMatrix.count;k++){const x=fx+(h2(a,b+k,21)-.5)*HC,z=fz+(h2(a+k,b,22)-.5)*HC;const h=uygun(x,z,cf);if(h==null)continue;
   const s=.25+Math.pow(h2(a,b,k+23),2)*1.1;_e.set(h2(a,k,4)*.6,h2(k,b,a)*6.28,h2(b,a,k)*.6);_q.setFromEuler(_e);_s.set(s*1.3,s*.8,s);_p.set(x,h-.25*s,z);_m.compose(_p,_q,_s);RO.setMatrixAt(nr,_m);
   _c.copy(RK).multiplyScalar(.75+h2(a,b,k+24)*.4);RO.setColorAt(nr,_c);nr++}}
 GR.count=ng;BU.count=nb;RO.count=nr;for(const m of[GR,BU,RO]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
function adim(dt){if(typeof scene==='undefined'||typeof truck==='undefined'||!truck||!RS||!RS.length)return;if(!GR)kur();
 zaman.value+=dt||.016;try{ruz.value=.25+Math.min(1.2,(G&&G.wind||4)/12)}catch(e){}
 const x=truck.v.x,z=truck.v.z,anah=REG+'|'+(world&&world.terrain?world.terrain.uuid:'');
 if(anah!==sonR||Math.hypot(x-sonX,z-sonZ)>HC){sonR=anah;sonX=x;sonZ=z;try{dagit(x,z)}catch(e){console.log('yesil',e)}}}
addEventListener('load',()=>{if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim(dt)}catch(e){}return r}}});
window.YESIL={adim,say:()=>GR?[GR.count,BU.count,RO.count]:null,yenile:()=>{sonR=null}};
})();
