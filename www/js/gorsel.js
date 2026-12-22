/* Kervan Yolu · GÖRSEL GERÇEKÇİLİK 2 (Emre, 6 Aralık 2026: "çok daha gerçekçisi, çok daha kalitelisi olabilir").
   Telefonda ek çizim geçişi yok; hepsi var olan malzemelerin gölgelendiricisine eklenir (dünya koordinatında gürültü, tekrar etmez):
   - ARAZİ: büyük ölçekte kuru/gür çim lekeleri, orta ölçekte ton farkı, ince ölçekte doku; dik yamaçta toprak-taş rengi.
   - ASFALT: yer yer yama (daha koyu, keskin kenarlı onarım), ince çatlaklar, geniş ölçekte aşınma tonu; çizgiler (açık renk) korunur.
   - AĞAÇLAR: daha çok yapraklı, düzensiz tepe; çam katları dişli; tepenin altı ve içi gölgeli (köşe rengi), gövde hafif eğri.
   - IŞIK: güneş/gök dengesi biraz daha kontrastlı (gölgeli yüz daha derin), ufukta hafif renk tonlama ve kenar kararması (CSS, maliyetsiz).
   Düşük grafik ayarında arazi ve asfalt ayrıntısı kapanır. */
(function(){
const GURULTU=`
float gH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gP(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1,0)),f.x),mix(gH(i+vec2(0,1)),gH(i+vec2(1,1)),f.x),f.y);}
`;
const U={det:{value:1},k:{value:0},rot:{value:.4},tTop:{value:null},tCay:{value:null},tKaya:{value:null},tCak:{value:null}};
/* ARAZİ KATMANLARI (Emre, 14 Aralık 2026: "ne kadar kaliteli, ne kadar gerçekçi, ne kadar kusursuz"): tek çim dokusunun yerine gerçek fotoğraf
   dokuları (Poly Haven CC0: çayır, tarla toprağı, kaya, çakıl) ve ovada tarla parselleri: sürülmüş toprak (iz sıraları), kışlık ekin (toprakta yeşil sıralar),
   anız, nadas; parsellerin arası çim sınır. Parseller dünya koordinatında, 640 m'lik bölgelerde kendi yönünde; köşe ağırlığı (dunya.js → katman:
   tarla, kaya, banket) nerede tarla olacağını söyler. Doku yüklenmeden (file:// denetimleri) eski görünüm kalır. Düşük grafikte kapalı. */
const DOKU2={tTop:'doku/tarla-toprak.jpg',tCay:'doku/cayir.jpg',tKaya:'doku/kaya.jpg',tCak:'doku/cakil.jpg'};
function doku2Yukle(){if(location.protocol==='file:'||U.k.value||doku2Yukle.b)return;doku2Yukle.b=1;const L=new THREE.TextureLoader();let n=0;const hepsi=Object.keys(DOKU2).length;
 for(const k in DOKU2){const t=L.load(DOKU2[k],()=>{if(++n===hepsi)U.k.value=1});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():4);U[k].value=t}}
function bolgeYonu(){if(window.parselYon)U.rot.value=parselYon()}
function dusuk(){try{return GRAFIK.seviye()==='dus'}catch(e){return false}}
function yamaVertex(s){
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gWp;varying vec3 gWn;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 gw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ngw=instanceMatrix*gw;\n#endif\ngWp=(modelMatrix*gw).xyz;gWn=normalize(mat3(modelMatrix)*objectNormal);\n#ifdef USE_INSTANCING\ngWn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);\n#endif\n}');
}
// arazi: çim lekeleri, ton, yamaçta toprak
function araziYama(m){if(!m||m.userData.gorsel)return;m.userData.gorsel=1;m.onBeforeCompile=s=>{s.uniforms.gDet=U.det;yamaVertex(s);
 for(const k of['k','rot','tTop','tCay','tKaya','tCak'])s.uniforms['u'+k]=U[k];
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 katman;varying vec3 vKat;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKat=katman;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gWp;varying vec3 gWn;uniform float gDet;varying vec3 vKat;uniform float uk,urot;uniform sampler2D utTop,utCay,utKaya,utCak;'+GURULTU)
  .replace('#include <color_fragment>',`#include <color_fragment>
  if(gDet>.5){vec2 q=gWp.xz;float n1=gN(q/170.),n2=gN(q/43.+7.3),n3=gN(q/9.+3.1),n4=gN(q*.55+11.);
   float m=(n1-.5)*.95+(n2-.5)*.55+(n3-.5)*.3;vec3 c=diffuseColor.rgb;
   float cim=smoothstep(.0,.06,c.g-max(c.r,c.b)*.9);
   vec3 kuru=c*vec3(1.3,1.12,.66),gur=c*vec3(.74,.98,.84);
   c=mix(c,m>0.?mix(c,kuru,min(1.,m*1.7)):mix(c,gur,min(1.,-m*1.7)),cim);
   float n5=gN(q/2.3+17.);c*=1.+m*.26+(n4-.5)*.12+(n5-.5)*.1*cim;float ince=gN(q*3.5+29.);c*=1.+(ince-.5)*.09;
   float yam=1.-clamp(gWn.y,0.,1.);float lum=dot(c,vec3(.3,.59,.11));
   c=mix(c,vec3(lum)*vec3(1.08,.96,.8),smoothstep(.28,.55,yam)*.6);
   if(uk>.5){float uz=distance(cameraPosition,gWp);float yak=1.-smoothstep(30.,110.,uz);
    /* çayır: bölgenin rengi kalır, fotoğraf dokusunun yapısı (iki ölçek, biri dönük: tekrar görünmez) */
    vec3 cy=texture2D(utCay,q/8.5).rgb,cy2=texture2D(utCay,vec2(q.y,-q.x)/31.+.37).rgb;vec3 cyO=mix(cy,cy2,.5)/vec3(.431,.377,.244);
    c*=mix(vec3(1.),cyO,.85*cim);{float l2=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l2)*vec3(1.04,1.02,.9),.16*cim);}
    /* tarla parselleri */
    float tw=vKat.x;
    if(tw>.2){vec2 z0=floor(q/640.);float za=urot+(gP(z0)-.5)*1.1;float cs=cos(za),sn=sin(za);vec2 r=vec2(cs*q.x+sn*q.y,-sn*q.x+cs*q.y);
     float sy=55.+gP(z0+3.)*45.;float row=floor(r.y/sy);float sx=80.+gP(vec2(row,z0.x+7.))*130.;float rx=r.x+gP(vec2(row,z0.y+1.))*sx;float kol=floor(rx/sx);
     vec2 id=vec2(kol,row)+z0*31.;float hh=gP(id);float esik=.3+.35*gP(id+11.);tw=smoothstep(esik-.05,esik+.05,tw);vec2 f=vec2(fract(rx/sx)*sx,fract(r.y/sy)*sy);float kenar=min(min(f.x,sx-f.x),min(f.y,sy-f.y));float ic=smoothstep(1.3,2.8,kenar);
     float sat=sx>sy?r.y:rx;float iz=sin(sat*6.2832/.9)*.5+.5;
     vec3 top=texture2D(utTop,q/6.5).rgb*mix(.92,1.08,gP(id+2.));vec3 cy3=texture2D(utCay,q/7.).rgb;vec3 ek;
     if(hh<.36){ek=top*(1.-.3*yak*iz)*(1.-.08*(1.-yak));}
     else if(hh<.64){vec3 yes=vec3(.27,.40,.14)*(.8+.45*cy3.g/.377);float yk=mix(.62,smoothstep(.25,.75,iz),yak)*(.5+.4*gP(id+5.));ek=mix(top,yes,yk);}
     else if(hh<.84){ek=cy3*vec3(1.24,1.12,.8)*(1.-.14*yak*iz);}
     else{ek=cy3*vec3(1.02,1.06,.9);}
     ek*=.9+.2*gP(id+9.);c=mix(c,ek,tw*ic);c*=mix(1.,.84,tw*(1.-ic));}
    /* dik yamaç: kaya; yol kenarı: çakıllı banket */
    vec3 ky=texture2D(utKaya,q/12.).rgb*vec3(.95,.97,1.05);c=mix(c,ky,vKat.y*.78);
    vec3 ck=texture2D(utCak,q/4.5).rgb*.78;c=mix(c,ck,vKat.z*.72);}
   diffuseColor.rgb=c;}`)};
 m.customProgramCacheKey=()=>'gArazi2';m.needsUpdate=true}
// asfalt: yama, çatlak, aşınma
function asfaltYama(m){if(!m||m.userData.gorsel)return;m.userData.gorsel=1;m.onBeforeCompile=s=>{s.uniforms.gDet=U.det;yamaVertex(s);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gWp;varying vec3 gWn;uniform float gDet;'+GURULTU)
  .replace('#include <map_fragment>',`#include <map_fragment>
  if(gDet>.5){vec3 c=diffuseColor.rgb;float lum=dot(c,vec3(.3,.59,.11));
   if(lum<.42){vec2 q=gWp.xz;float a=gN(q/55.),yb=gN(q/7.5+5.),yk=gN(q/2.2+9.);
    c*=.93+a*.14;
    float yama=smoothstep(.735,.745,yb);c=mix(c,c*.72+vec3(.012),yama);
    float cat=1.-smoothstep(.0,.012,abs(gN(q/3.1+2.)-.5));cat*=smoothstep(.55,.75,gN(q/14.+1.));c*=1.-cat*.45;
    float ince=gN(q*18.);float orta=gN(q*3.7+13.);c*=.97+yk*.06+(ince-.5)*.075+(orta-.5)*.045;}
   diffuseColor.rgb=c;}`)};
 m.customProgramCacheKey=()=>'gAsfalt1';m.needsUpdate=true}

// yaprak: dünya koordinatında yaprak kümeleri (çay sırası, ağaç tepesi); ölçeklenmiş örnekte de tekrar etmez
function yaprakYama(m){if(!m||m.userData.gorselY)return;m.userData.gorselY=1;m.onBeforeCompile=s=>{s.uniforms.gDet=U.det;yamaVertex(s);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gWp;varying vec3 gWn;uniform float gDet;'+GURULTU)
  .replace('#include <color_fragment>',`#include <color_fragment>
  if(gDet>.5){vec3 q=gWp;float a=gN(q.xz*2.7+q.y*1.9),b=gN(q.zy*3.3+q.x*1.3+4.),c2=gN(q.xz*.35+9.);
   float k=(a-.5)*.42+(b-.5)*.3;diffuseColor.rgb*=1.+k;diffuseColor.rgb*=mix(vec3(.92,1.04,.86),vec3(1.08,1.,.9),c2);
   diffuseColor.rgb*=.82+.18*smoothstep(.3,.7,a*b*2.);}`)};
 m.customProgramCacheKey=()=>'gYaprak1';m.needsUpdate=true}
// ---------- ağaçlar: daha doğal tepe, köşe renginde gölge ----------
function golgele(g,y0,y1,merkez,R){const p=g.attributes.position,n=p.count,col=new Float32Array(n*3);
 for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=Math.min(1,Math.max(0,(y-y0)/(y1-y0)));const dis=Math.min(1,Math.hypot(x-merkez.x,y-merkez.y,z-merkez.z)/R);
  const v=.42+.38*h+.28*dis+(Math.sin(x*7.1+z*5.3)*.5+.5)*.08;col[i*3]=col[i*3+1]=col[i*3+2]=Math.min(1.12,v)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));return g}
function bozuk(g,k,f){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=1+(Math.sin(x*f+y*2.3)+Math.cos(z*f*1.3+x*.7)+Math.sin(y*f*1.7))*k;p.setXYZ(i,x*d,y*d,z*d)}g.computeVertexNormals();return g}
/* az: uzak görünüm (js/parca.js LOD) için aynı biçim, aynı gölge rengi, ≈4 kat az üçgen */window.leafGeo=function(az){const parca=[];const R=[[0,0,0,1.9],[1.35,-.35,.45,1.35],[-1.2,-.25,-.55,1.4],[.25,1.15,-.25,1.3],[-.45,-.55,1.2,1.3],[.9,.55,-1.0,1.15],[-1.0,.75,.6,1.1],[.5,-.9,-1.1,1.0],[1.2,.9,.8,.95],[-.2,1.75,.4,.85]];
 for(const[x,y,z,r]of R){const g=bozuk(new THREE.IcosahedronGeometry(r,az?0:1),.07,3.1);g.translate(x,y,z);parca.push(g)}
 return golgele(mergeGeos(parca),-1.9,2.6,{x:0,y:.4,z:0},2.6)};
window.pineGeo=function(az){const parca=[];const kat=[[2.4,2.2,-2.0],[2.05,2.0,-.7],[1.7,1.9,.5],[1.3,1.8,1.6],[.85,1.7,2.6]];
 for(const[r,h,y]of kat){const g=new THREE.ConeGeometry(r,h,az?7:14,az?1:2,true);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i),z=p.getZ(i);if(yy<-h/2+.01){const a=Math.atan2(z,x);const dis=1+.18*Math.sin(a*7+r*3)+.08*Math.sin(a*13);p.setXYZ(i,x*dis,yy-.12*Math.abs(Math.sin(a*7)),z*dis)}}
  g.computeVertexNormals();g.translate(0,y,0);parca.push(g)}
 return golgele(mergeGeos(parca),-3.1,3.5,{x:0,y:-.2,z:0},3.2)};
function agacMalzeme(){/* ağaç tepelerinde köşe rengi (gölge) açık olsun: dunya.js'in kurduğu örnekli ağları sonradan düzelt */
 scene.traverse(o=>{if(!o.isInstancedMesh||!o.geometry.attributes.color||o.userData.gAgac)return;o.userData.gAgac=1;const m=o.material;if(m&&!m.vertexColors){m.vertexColors=true;m.needsUpdate=true}if(m&&(m.userData.yaprak||m.color.g>m.color.r*1.15))yaprakYama(m)})}

// ---------- ışık ve renk ----------
let vin=null;
function vinyet(){if(vin)return;vin=document.createElement('div');vin.id='gVinyet';
 vin.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(10,8,6,.22) 100%)';
 const c=document.getElementById('c');if(c&&c.parentNode)c.parentNode.insertBefore(vin,c.nextSibling)}
const TON={sabah:'saturate(1.06) contrast(1.04)',ogle:'saturate(1.08) contrast(1.05)',aksam:'saturate(1.1) contrast(1.05) sepia(.04)',gece:'saturate(1.02) contrast(1.06)'};
function renk(k){const c=document.getElementById('c');if(!c)return;c.style.filter=dusuk()?'':(TON[k]||'')}
if(typeof setTOD==='function'){const _st=setTOD;setTOD=function(k){_st(k);/* gölgeli yüz biraz daha derin: güneş +%8, gök ışığı −%8 */sun.intensity*=1.08;hemi.intensity*=.92;renk(k)}}

// ---------- kare döngüsü: yeni kurulan arazi/yol/ağaç malzemelerini yakala ----------
let sayac=0;
function tara(){U.det.value=dusuk()?0:1;doku2Yukle();bolgeYonu();
 const t=world&&world.terrain;if(t){if(t.isMesh)araziYama(t.material);else t.traverse(o=>{if(o.isMesh&&o.userData.zemin&&o.material&&o.material.vertexColors)araziYama(o.material)})}
 if(world&&world.roadMesh)asfaltYama(world.roadMesh.material);
 scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.map===TEX.road)asfaltYama(o.material)});
 agacMalzeme()}
addEventListener('load',()=>{vinyet();renk(typeof CUR_TOD!=='undefined'?CUR_TOD:'aksam');if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if((sayac++%45)===0)tara()}catch(e){}return r}});
window.GORSEL={tara,U};
})();
