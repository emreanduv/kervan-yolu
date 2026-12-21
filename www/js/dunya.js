/* Harita 2: akan dünya (parça parça yüklenen arazi).
   Gerçek rotalı bölgelerde (REGIONS[r].rota) tek büyük arazi ızgarası yerine 320 m'lik karolar kullanılır:
   - Karo verisi (yükseklik, yola uzaklık) istendiği an hesaplanır ve saklanır; getH/getRD her yerde çalışır.
   - Karo ağı yalnız tırın çevresinde (≈1,5 km, sis sınırı 1,3 km) kurulur; uzaktakiler silinir. Karede en çok 2 karo kurulur.
   - Yükseklik formülü tek ızgaradakiyle aynıdır (önce liman/saha düzlemesi, sonra yol şeridi, sonra tesis zeminleri):
     zemin kuralı (tekerlek getH+0,2) ve sekiz denetim değişmeden geçerli kalır.
   - Normaller komşu karolardan örneklenir: karo sınırında ışık kırığı olmaz.
   - Ağaç ve süsler ≈1,1 km'lik parçalar hâlinde kurulur, tırdan uzak parçalar gizlenir (telefonda kare hızı). */
(function(){
'use strict';
let kaideGeo=null;/* taban: dönük ayak izinin dört köşesi, kenar ortaları ve ortasında en alçak/en yüksek zemin */function taban(b){const c=Math.cos(b[5]),sn=Math.sin(b[5]);let lo=1e9,hi=-1e9;for(const[lx,lz]of[[0,0],[-.5,-.5],[-.5,.5],[.5,-.5],[.5,.5],[0,-.5],[0,.5],[-.5,0],[.5,0]]){const X=lx*b[2],Z=lz*b[3];const h=getH(b[0]+X*c+Z*sn,b[1]-X*sn+Z*c);if(h<lo)lo=h;if(h>hi)hi=h}return[lo,hi]}
const TS=320,SG=10,NQ=TS/SG+1;const DATA=new Map(),MESH=new Map();let grp=null,BK=null;const BKS=50;
const PARCA=[];let sonT=0;
/* Yol üstünde yükseklik yolun kendisidir (Zemin kuralı): 10 m'lik karo ızgarası virajlı rampada, özellikle iç içe kıvrımlarda (öteki kolun yüksekliği
   karışıyordu) tekerleği yol şeridinin 1-2 m altına/üstüne koyuyordu. Şeridin üstünde (yol ekseninden ±6 m, çift yolda ±17,6 m) yükseklik en yakın yol
   parçasının RY'sinden doğrusal, kenarda 2 m'de karo yüksekliğine geçer (cep ve tesis zeminleri karoda kalır). */
const YKS=8;let YK=null;
function ykKur(){YK=new Map();for(let i=0;i<NS;i++){const k=Math.floor(RS[i].x/YKS)*100003+Math.floor(RS[i].z/YKS);let a=YK.get(k);if(!a)YK.set(k,a=[]);a.push(i)}}
function yolY(x,z){if(!YK)return null;const cx=Math.floor(x/YKS),cz=Math.floor(z/YKS);let bd=1e18,bk=-1;
 for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){const l=YK.get(a*100003+b);if(!l)continue;for(const i of l){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bk=i}}}
 /* 3x3 hücre yalnız 8 m'ye kadar kesin en yakını bulur; çift yolun öteki kolu (eksenden 10-18 m) için bir halka daha bakılır. Yoksa öteki kolda yükseklik
    yol ile arazi arasında 0,4 m sıçrıyordu (trafik aracı zıplıyordu; kazanım K11) */
 if(bd>YKS*YKS)for(let a=cx-2;a<=cx+2;a++)for(let b=cz-2;b<=cz+2;b++){if(Math.abs(a-cx)<2&&Math.abs(b-cz)<2)continue;const l=YK.get(a*100003+b);if(!l)continue;for(const i of l){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bk=i}}}
 if(bk<0)return null;let best=null;for(const a of[bk-1,bk]){if(a<0||a+1>=NS)continue;const p=RS[a],q=RS[a+1],ux=q.x-p.x,uz=q.z-p.z,L2=ux*ux+uz*uz;if(!L2)continue;const t=clamp(((x-p.x)*ux+(z-p.z)*uz)/L2,0,1);const dx=x-p.x-ux*t,dz=z-p.z-uz*t,d=Math.hypot(dx,dz);
  /* çift yolda öteki kol yolun soluna (negatif yan) düşer */const yan=(ux*dz-uz*dx)<0?-1:1;if(!best||d<best.d)best={d,y:RY[a]+(RY[a+1]-RY[a])*t,yan}}
 return best}
function bkKur(){ykKur();BK=new Map();for(let i=0;i<NS;i++){const k=Math.floor(RS[i].x/BKS)+','+Math.floor(RS[i].z/BKS);let a=BK.get(k);if(!a)BK.set(k,a=[]);a.push(i)}}
function yakin(x,z){const cx=Math.floor(x/BKS),cz=Math.floor(z/BKS);let bd=1e18,bk=-1;
 for(let r=1;r<=2;r++){for(let a=cx-r;a<=cx+r;a++)for(let b=cz-r;b<=cz+r;b++){const l=BK.get(a+','+b);if(!l)continue;for(const i of l){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bk=i}}}if(bk>=0)break}
 return bk<0?{rd:999,k:0}:{rd:Math.sqrt(bd),k:bk}}
/* gerçek arazi: Copernicus DEM (gerçek), üstüne küçük doğal ayrıntı; deniz DEM'de 0 → oyun suyu; liman çevresinde oyunun liman yerleşimi */
window.gercekH=function(x,z,o){const R=RG();const f=window.ROTA&&ROTA.dem(R.rota);let d=f?f(x,z):NaN;
 const dl=Math.hypot(x,z-20);const w=sstep(380,760,dl);if(d!==d)return o;
 const det=fbm(x*.011+3,z*.011-7,3)*4.5*sstep(4,40,d);let h=d>2.5?d+det:lerp(-16,2.5,sstep(0,2.5,d));
 return lerp(o,h,w)};
function hesapla(x,z){const n=yakin(x,z),rd=n.rd;const CF=RG().cift;let h=natural(x,z);h=lerp(h,YARD_Y,yardMask(x,z));h=lerp(h,SITE_Y,siteMask(x,z));h=lerp(h,RY[n.k],1-(CF?sstep(22,50,rd):sstep(17,44,rd)));
 for(const pd of PADS){const dd=Math.hypot(x-pd.x,z-pd.z);if(dd<pd.r1)h=lerp(h,pd.y,(1-sstep(pd.r0,pd.r1,dd))*sstep(5.5,12,rd))}return[h,rd]}
function veri(ti,tj){const k=ti+','+tj;let t=DATA.get(k);if(t)return t;const H=new Float32Array(NQ*NQ),D=new Float32Array(NQ*NQ);
 for(let j=0;j<NQ;j++)for(let i=0;i<NQ;i++){const r=hesapla(ti*TS+i*SG,tj*TS+j*SG);H[j*NQ+i]=r[0];D[j*NQ+i]=r[1]}t={H,D};DATA.set(k,t);return t}
function ornek(w,x,z){const ti=Math.floor(x/TS),tj=Math.floor(z/TS);const t=veri(ti,tj);const A=t[w];let fx=(x-ti*TS)/SG,fz=(z-tj*TS)/SG;const i=Math.min(NQ-2,fx|0),j=Math.min(NQ-2,fz|0);fx-=i;fz-=j;
 const a=A[j*NQ+i],b=A[j*NQ+i+1],c=A[(j+1)*NQ+i],d=A[(j+1)*NQ+i+1];return lerp(lerp(a,b,fx),lerp(c,d,fx),fz)}
window.tileH=(x,z)=>{const h=ornek('H',x,z),r=yolY(x,z);if(!r)return h;const W=RG().cift&&r.yan<0?17.6:6;if(r.d>=W+2)return h;return lerp(r.y,h,sstep(W,W+2,r.d))};window.tileRD=(x,z)=>ornek('D',x,z);
const cG1=new THREE.Color(),cG2=new THREE.Color(),cDry=new THREE.Color(),cRock=new THREE.Color(),cSand=new THREE.Color('#d6c597'),cDirt=new THREE.Color('#97805c'),cCon=new THREE.Color('#8f8d86'),cGrav=new THREE.Color('#a39883'),cUW=new THREE.Color('#5d6b5a'),cHigh=new THREE.Color('#8a8a6a'),cSnow=new THREE.Color('#dfe6ed'),cSlush=new THREE.Color('#b9bcbf'),tc=new THREE.Color(),hs={};
/* Arazi katmanları (Emre, 14 Aralık 2026: Kervan Yolu'nu "ne kadar gerçekçi, ne kadar kusursuz" yapabilirsek): her köşeye üç ağırlık:
   x = tarla uygunluğu (düz, yoldan uzak, liman/saha dışı, kar çizgisinin altı, bölgenin tarım payı), y = kaya (dik yamaç), z = banket (yol kenarı toprağı/çakılı).
   Gölgelendirici (gorsel.js → ARAZI2) bunlarla tarla parselleri, kaya ve çakıl dokusu çizer. Bölgenin tarım payı gerçeğe göre: Trakya ve Marmara ovası tarla,
   Karadeniz yamacı çay ve orman, Ege'de zeytinlik arası. */
/* Parsel düzeni: gölgelendiricideki (gorsel.js → gP, tarla bloğu) ile aynı hesap; tarla kenarındaki ağaç sıraları (çit) aynı sınırlara oturur.
   Karma işlevi sin kullanmaz (GPU ile JS aynı sonucu versin): küçük tamsayı girdilerde float32'de kesin. */
const fr=v=>v-Math.floor(v),F=Math.fround;
function gP(px,py){let a=fr(F(px*.1031)),b=fr(F(py*.1031)),c=fr(F(px*.1031));const d=F(a*(b+33.33)+b*(c+33.33)+c*(a+33.33));a=fr(F(a+d));b=fr(F(b+d));c=fr(F(c+d));return fr(F((a+b)*c))}
window.gP=gP;
window.parselYon=function(){try{const R=RG();let k='';for(const a in REGIONS)if(REGIONS[a]===R)k=a;let h=7;for(const ch of k)h=(h*31+ch.charCodeAt(0))%1000;return h/1000*3.1416}catch(e){return .4}};
window.parsel=function(x,z,rot){const zx=Math.floor(x/640),zz=Math.floor(z/640);const za=rot+(gP(zx,zz)-.5)*1.1;const cs=Math.cos(za),sn=Math.sin(za);const r0=cs*x+sn*z,ry=-sn*x+cs*z;
 const sy=55+gP(zx+3,zz+3)*45;const row=Math.floor(ry/sy);const sx=80+gP(row,zx+7)*130;const kay=gP(row,zz+1)*sx;const rx=r0+kay;const kol=Math.floor(rx/sx);const ix=kol+zx*31,iz=row+zz*31;
 return{cs,sn,sx,sy,row,kol,kay,ry,rx,fx:rx-kol*sx,fy:ry-row*sy,hh:gP(ix,iz),esik:.3+.35*gP(ix+11,iz+11)}};
const TARLA_PAY={trakya:1,marmara:.9,canakkale:.8,kapadokya:.75,sivas:.6,hatay:.6,ege:.5,bolu:.35,karadeniz:.04};
window.tarlaW=function(x,z){const h=getH(x,z);const sl=Math.hypot(getH(x+10,z)-getH(x-10,z),getH(x,z+10)-getH(x,z-10))/20;const rd=getRD(x,z);const KAR=RG().snow?RG().snowLine:1e9;
 return tarlaPay()*(1-sstep(.09,.2,sl))*sstep(10,19,rd)*(1-sstep(.05,.3,yardMask(x,z)))*(1-sstep(.05,.3,siteMask(x,z)))*sstep(3,7,h)*(1-sstep(KAR-16,KAR-6,h))*sstep(-.12,.18,fbm(x*.0023+5,z*.0023-9,2))};
function tarlaPay(){const R=RG();if(R._tp!=null)return R._tp;let k=null;for(const a in REGIONS)if(REGIONS[a]===R)k=a;return R._tp=(k&&TARLA_PAY[k]!=null)?TARLA_PAY[k]:.5}
function agKur(ti,tj){const t=veri(ti,tj);const RC=RG().cols;cG1.set(RC.g1);cG2.set(RC.g2);cDry.set(RC.dry);cRock.set(RC.rock);
 const pos=new Float32Array(NQ*NQ*3),nor=new Float32Array(NQ*NQ*3),col=new Float32Array(NQ*NQ*3),uv=new Float32Array(NQ*NQ*2),kat=new Float32Array(NQ*NQ*3);
 const TP=tarlaPay(),KAR=RG().snow?RG().snowLine:1e9;
 for(let j=0;j<NQ;j++)for(let i=0;i<NQ;i++){const id=j*NQ+i,x=ti*TS+i*SG,z=tj*TS+j*SG,h=t.H[id],rd=t.D[id];pos[id*3]=x;pos[id*3+1]=h;pos[id*3+2]=z;uv[id*2]=x/7;uv[id*2+1]=z/7;
  const hx=tileH(x+SG,z)-tileH(x-SG,z),hz=tileH(x,z+SG)-tileH(x,z-SG);const nl=Math.hypot(hx,2*SG,hz);nor[id*3]=-hx/nl;nor[id*3+1]=2*SG/nl;nor[id*3+2]=-hz/nl;const sl=Math.hypot(hx,hz)/(2*SG);
  tc.copy(cG1).lerp(cG2,fbm(x*.02,z*.02,3)*.5+.5).lerp(cDry,clamp(fbm(x*.006+40,z*.006,3)*1.2+.15,0,.75));tc.lerp(cHigh,sstep(420,760,h)*.35);tc.lerp(cRock,sstep(.45,.85,sl));
  /* kar örtüsü (eski arazi kurucusundan, 15 Ara 2026: karolara geçişte unutulmuştu; karlı bölgede kar çizgisinin üstü yeşil kalıyordu). fbm −1..1 aralığında: eşik −0,26..−0,14, kar çizgisinin üstünün ≈%70'i karlı, arada toprak lekeleri */
  if(KAR<1e8){const sn=sstep(KAR-10,KAR+6,h)*(1-sstep(.55,1.05,sl)*.75)*(.9+fbm(x*.03,z*.03,2)*.18),pt=sstep(-.26,-.14,fbm(x*.03+11,z*.03-7,3)),ek=(1-pt)*sstep(KAR-14,KAR,h);tc.lerp(cDirt,ek*.85);tc.multiplyScalar(1-ek*.28);tc.lerp(cSnow,clamp(sn*pt,0,1));tc.multiplyScalar(.9+fbm(x*.012+5,z*.012,3)*.16)}
  if(h<2.8)tc.lerp(cSand,sstep(2.8,.6,h));if(h<-1.5)tc.copy(cUW);
  tc.lerp(cDirt,(1-sstep(7,13,rd))*.8);if(KAR<1e8&&h>KAR-4){const pt2=sstep(-.26,-.14,fbm(x*.03+11,z*.03-7,3));tc.lerp(cSnow,sstep(7,12,rd)*(1-sstep(18,30,rd))*sstep(KAR-4,KAR+2,h)*(.3+.6*pt2))/* küreme karı yalnız yol kenarındaki bantta (7–30 m), kar çizgisine yumuşak geçişle; uzakta örtüyü yukarıdaki kar kuralı verir (ChatGPT incelemesi, PR #14) */;tc.lerp(cSlush,(1-sstep(5,9,rd))*.55)}tc.lerp(cCon,sstep(.4,.7,yardMask(x,z)));tc.lerp(cGrav,sstep(.3,.8,siteMask(x,z)));
  tc.getHSL(hs);tc.setHSL(hs.h,Math.min(1,hs.s*1.22),hs.l);const v=.92+hash2(Math.round(x/SG)*7,Math.round(z/SG)*13)*.16;col[id*3]=tc.r*v;col[id*3+1]=tc.g*v;col[id*3+2]=tc.b*v;
  {const ym=yardMask(x,z),sm=siteMask(x,z);const yama=sstep(-.12,.18,fbm(x*.0023+5,z*.0023-9,2));
   kat[id*3]=TP*(1-sstep(.09,.2,sl))*sstep(10,19,rd)*(1-sstep(.05,.3,ym))*(1-sstep(.05,.3,sm))*sstep(3,7,h)*(1-sstep(KAR-16,KAR-6,h))*yama;
   kat[id*3+1]=sstep(.42,.8,sl)*(1-sstep(.2,.5,sm));kat[id*3+2]=(1-sstep(6.5,10.5,rd))*(1-sstep(.3,.7,ym))*(1-sstep(.3,.7,sm))}}
 const idx=[];for(let j=0;j<NQ-1;j++)for(let i=0;i<NQ-1;i++){const a=j*NQ+i,b=a+1,c=a+NQ,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('katman',new THREE.BufferAttribute(kat,3));g.setIndex(idx);g.computeBoundingSphere();
 const m=new THREE.Mesh(g,agKur.mat);m.receiveShadow=true;m.userData.zemin=1;grp.add(m);MESH.set(ti+','+tj,m);
 /* deniz/göl: su yalnız denize değen karoda (karo kadar); tek parça 40 km'lik düzlem yüklü arazinin ötesinde ufukta "duvar" gibi görünüyordu */
 {let lo=1e9;for(const h of t.H)if(h<lo)lo=h;if(lo<.6&&world.water){if(!agKur.suG){agKur.suG=new THREE.PlaneGeometry(TS+SG,TS+SG);agKur.suG.rotateX(-Math.PI/2)}const w=new THREE.Mesh(agKur.suG,world.water.material);w.position.set(ti*TS+TS/2,world.water.position.y,tj*TS+TS/2);w.userData.su=1;w.renderOrder=1;m.add(w)}}}
window.dunyaKur=function(){DATA.clear();MESH.clear();PARCA.length=0;bkKur();grp=new THREE.Group();grp.userData.zemin=1;scene.add(grp);world.terrain=grp;
 agKur.mat=new THREE.MeshLambertMaterial({vertexColors:true,map:TEX.ground});dunyaAdim(RS[0].x,RS[0].z,1e9,1100);try{yapiKur()}catch(e){console.log('yapi',e)}};
/* tırın çevresindeki karoları kur, uzaktakileri sil */
window.dunyaAdim=function(px,pz,butce,R){if(!grp)return;R=R||(MOBILE?1250:1500);butce=butce==null?(MOBILE?1:2):butce;const ci=Math.floor(px/TS),cj=Math.floor(pz/TS),n=Math.ceil(R/TS)+1;const ist=[];
 for(let a=ci-n;a<=ci+n;a++)for(let b=cj-n;b<=cj+n;b++){const k=a+','+b;if(MESH.has(k))continue;const d=Math.hypot((a+.5)*TS-px,(b+.5)*TS-pz);if(d<R)ist.push([d,a,b])}
 ist.sort((p,q)=>p[0]-q[0]);for(let q=0;q<ist.length&&q<butce;q++)agKur(ist[q][1],ist[q][2]);
 for(const [k,m] of MESH){const [a,b]=k.split(',').map(Number);if(Math.hypot((a+.5)*TS-px,(b+.5)*TS-pz)>R+500){grp.remove(m);m.geometry.dispose();MESH.delete(k)}}
 if(DATA.size>2500){for(const k of DATA.keys()){if(DATA.size<=1800)break;if(!MESH.has(k))DATA.delete(k)}}};
window.dunyaKaroSay=()=>({ag:MESH.size,veri:DATA.size});
/* parçalı ağaçlar: ≈500 örnekte (≈1,1 km) bir parça, her parçanın kendi örnekli ağları */
/* gerçek rüzgâr santralleri: OSM'deki türbinler gerçek yerinde (rotadan 2,5 km'ye kadar) */
function resKur(){const GR=ROTA.yol(RG().rota);const PL=GR&&(GR.parca||(GR.res?[{ileri:GR.ileri,res:GR.res}]:[]));if(!PL||!PL.length)return;let n=0;const TS=[];for(const PP of PL)if(PP.res)for(const s of PP.res.split(';')){if(!s)continue;const [e,nn]=s.split(',').map(Number);TS.push(PP.ileri(e,nn))}
 for(const p of TS){const x=p[0],z=p[1];
 const r=yakin(x,z);let d=r.rd;if(d>=999){let bd=1e18;for(let i=0;i<NS;i+=20)bd=Math.min(bd,(RS[i].x-x)**2+(RS[i].z-z)**2);d=Math.sqrt(bd)}if(d>2500||d<35)continue;
 /* saha çevresi (260 m) vinç çalışma alanı: istif, indirme ve montaj hattına, 80 m kanadın inişine gerçek türbin konmaz */
 if(typeof SITE!=='undefined'&&SITE&&(Math.hypot(x-SITE.x,z-SITE.z)<260||siteMask(x,z)>0))continue;if(world.turbines.some(q=>Math.hypot(q.x-x,q.z-z)<90))continue;
 const t=makeTurbine();t.g.position.set(x,getH(x,z)-.5,z);obsC(x,z,3);t.g.rotation.y=Math.PI/2+.25;t.rot.rotation.z=rnd()*6;scene.add(t.g);world.rotors.push({r:t.rot,s:.7+rnd()*.35});world.turbines.push({x,z});n++}console.log('gerçek türbin',n)}
window.agacParca=function(){try{resKur()}catch(e){console.log('res',e)}const N0=MOBILE?320:520,AD=500;const d=new THREE.Object3D(),col=new THREE.Color();const pg=pineGeo(),lg=leafGeo(),tg=new THREE.CylinderGeometry(.22,.32,2.4,5);
 const m1=P('#2f5a2c',{shininess:8}),m2=P('#3f6b30',{shininess:8}),m3=P('#5a4128');
 for(let i0=0;i0<NS;i0+=AD){const i1=Math.min(NS,i0+AD);const N=Math.max(60,Math.round(N0*(i1-i0)/AD));
  const crown=new THREE.InstancedMesh(pg,m1,N),crown2=new THREE.InstancedMesh(lg,m2,N),trunk=new THREE.InstancedMesh(tg,m3,N*2);let c1=0,c2=0,ct=0,tries=0;const KOL=[];
  while(c1+c2<N&&tries<N*10){tries++;const i=i0+Math.floor(rnd()*(i1-i0));const off=(rnd()<.5?-1:1)*(12+Math.pow(rnd(),1.6)*380);const p=sideAt(i,off);const x=p.x+(rnd()-.5)*30,z=p.z+(rnd()-.5)*30;
   const h=getH(x,z);if(h<3.5)continue;const rd=(r0=>r0<40?Math.min(r0,yakin(x,z).rd):r0)(getRD(x,z));if(rd<(RG().cift&&off<0?21:12))continue;if(yardMask(x,z)>0.01||siteMask(x,z)>0.01||onPad(x,z))continue;/* sahanın 150 m çevresi vinç ve kanat alanı: ağaç yok */if(Math.hypot(x-SITE.x,z-SITE.z)<150)continue;if(world.turbines.some(q=>Math.hypot(q.x-x,q.z-z)<12))continue;if(DOLU.has(dk(x,z))||(window.KENT&&KENT[i]&&Math.abs(off)<120&&rnd()<.85))continue;
   if(fbm(x*.01+9,z*.01,3)<-.05&&rnd()<.8)continue;const s=.7+rnd()*.7;/* tepe (çapı ≈5·s m) de yolun 12 m dışında kalır: Hatay'da virajda nasel ağaç tepesine takılıp kalıyordu (rampa-denetimi i=910) */{const rr=rd<40?Math.min(rd,yakin(x,z).rd):rd;if(rr<(RG().cift&&off<0?21:12)+2.6*s)continue}const pine=h>320?rnd()<.8:rnd()<.35;
   let kol;if(pine&&c1<N){d.position.set(x,h+2.4*s+3.2*s,z);d.scale.set(s,s,s);d.rotation.set(0,rnd()*6,0);d.updateMatrix();crown.setMatrixAt(c1,d.matrix);col.setHSL(.27+rnd()*.06,.45,.22+rnd()*.08);crown.setColorAt(c1,col);kol=[0,c1];c1++}
   else if(c2<N){d.position.set(x,h+2.4*s+1.8*s,z);d.scale.set(s*.95,s*.85,s*.95);d.rotation.set(0,rnd()*6,0);d.updateMatrix();crown2.setMatrixAt(c2,d.matrix);col.setHSL(.2+rnd()*.08,.5,.24+rnd()*.1);crown2.setColorAt(c2,col);kol=[1,c2];c2++}else continue;
   d.position.set(x,h+1.2*s,z);d.scale.set(s,s,s);d.rotation.set(0,0,0);d.updateMatrix();KOL.push(kol);trunk.setMatrixAt(ct++,d.matrix)}
  crown.count=c1;crown2.count=c2;trunk.count=ct;trunk.userData.ince=1;/* gövde yeniden oturtulunca tepe de onunla kayar */trunk.userData.kol=KOL.map(k=>[k[0]?crown2:crown,k[1]]);const g=new THREE.Group();for(const m of[crown,crown2,trunk]){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(m.instanceColor)m.instanceColor.needsUpdate=true;g.add(m)}
  /* gerçek ağaç kartı (js/agac.js, G136): yapraklı ağaçlar fotoğraf gerçekliğinde; gövdesi kartın içinde, eski gövde örneği sıfırlanır */
  if(window.AGAC&&AGAC.var('yaprak')&&!RG().snow&&c2){const L2=[],M=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),ss=new THREE.Vector3(),E=new THREE.Euler();
   for(let k=0;k<c2;k++){crown2.getMatrixAt(k,M);M.decompose(pp,qq,ss);const s=ss.x/.95;E.setFromQuaternion(qq);L2.push({x:pp.x,h:pp.y-(2.4+1.8)*s,z:pp.z,s,r:E.y,col:new THREE.Color().setHSL(.27+rnd()*.05,.34,.86+rnd()*.1)})}
   const kY=AGAC.kur('yaprak',L2);if(kY){kY.frustumCulled=false;g.add(kY);crown2.count=0;const Z=new THREE.Matrix4().makeScale(0,0,0);KOL.forEach((kl,t)=>{if(kl[0]===1)trunk.setMatrixAt(t,Z)});trunk.instanceMatrix.needsUpdate=true}}
  if(window.AGAC&&AGAC.var('cam')&&!RG().snow&&c1){const L1=[],M=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),ss=new THREE.Vector3(),E=new THREE.Euler();
   for(let k=0;k<c1;k++){crown.getMatrixAt(k,M);M.decompose(pp,qq,ss);const s=ss.x;E.setFromQuaternion(qq);L1.push({x:pp.x,h:pp.y-(2.4+3.2)*s,z:pp.z,s,r:E.y,col:new THREE.Color().setHSL(.28+rnd()*.04,.3,.84+rnd()*.12)})}
   const kC=AGAC.kur('cam',L1);if(kC){kC.traverse(o=>{o.frustumCulled=false});g.add(kC);crown.count=0;const Z=new THREE.Matrix4().makeScale(0,0,0);KOL.forEach((kl,t)=>{if(kl[0]===0)trunk.setMatrixAt(t,Z)});trunk.instanceMatrix.needsUpdate=true}}
  /* tarla kenarı ağaç sıraları (çit, rüzgâr perdesi): gerçek ovada parsellerin arası ağaç dizisidir; parsel sınırına oturur, arada boşluk kalır */
  if(window.AGAC&&AGAC.var('yaprak')&&!RG().snow&&tarlaPay()>.2){const rot=parselYon(),L3=[],HN=MOBILE?90:160;let deneme=0;
   while(L3.length<HN&&deneme<60){deneme++;const i=i0+Math.floor(rnd()*(i1-i0));const off=(rnd()<.5?-1:1)*(30+rnd()*330);const p0=sideAt(i,off);const P=parsel(p0.x,p0.z,rot);
    const yatay=rnd()<.5;const boy=yatay?P.sx:P.sy;let u=rnd()*boy*.3,adim=6.5+rnd()*2.5;const son=Math.min(boy,u+40+rnd()*130);
    for(;u<son&&L3.length<HN;u+=adim*(.85+rnd()*.3)){if(rnd()<.18)continue;
     let rx0,ry;if(yatay){ry=P.row*P.sy+(rnd()-.5)*.8;rx0=P.kol*P.sx-P.kay+u}else{rx0=P.kol*P.sx-P.kay+(rnd()-.5)*.8;ry=P.row*P.sy+u}
     const x=P.cs*rx0-P.sn*ry,z=P.sn*rx0+P.cs*ry;
     if(tarlaW(x,z)<.4)continue;const h=getH(x,z);if(h<3.5)continue;const rd=(r0=>r0<40?Math.min(r0,yakin(x,z).rd):r0)(getRD(x,z));const sc=.8+rnd()*.45;if(rd<(RG().cift?21:12)+2.6*sc+3)continue;
     if(yardMask(x,z)>0.01||siteMask(x,z)>0.01||onPad(x,z)||Math.hypot(x-SITE.x,z-SITE.z)<150||DOLU.has(dk(x,z))||world.turbines.some(q=>Math.hypot(q.x-x,q.z-z)<14))continue;
     L3.push({x,h,z,s:sc,r:rnd()*6,col:new THREE.Color().setHSL(.25+rnd()*.06,.32,.8+rnd()*.14)})}}
   const kH=AGAC.kur('yaprak',L3);if(kH){kH.frustumCulled=false;kH.userData.cit=1;g.add(kH)}}
  /* orman kümeleri (14 Aralık 2026): tepeler çıplak kalmasın. Tarla olmayan yerde, yoldan 45 m ötede, gürültüyle seçilmiş kümeler; bölgenin orman payına göre
     (Karadeniz, Bolu, Çanakkale çam ormanı; Marmara karışık; Trakya ve İç Anadolu seyrek). Yüksekte çam, aşağıda yapraklı ağırlıklı. */
  {const OP=ormanPay();if(window.AGAC&&OP>0&&!RG().snow){const ON=Math.round((MOBILE?650:1100)*OP*((window.GRAFIK&&GRAFIK.seviye&&GRAFIK.seviye()==='dus')?.45:1)),LY=[],LC=[];let dn=0;
   while(LY.length+LC.length<ON&&dn<ON){dn++;const i=i0+Math.floor(rnd()*(i1-i0));const off=(rnd()<.5?-1:1)*(55+rnd()*360);const c0=sideAt(i,off);
    if(fbm(c0.x*.0042+13,c0.z*.0042-4,3)<-.08)continue;const R=30+rnd()*55,n=45+Math.floor(rnd()*90);const camPay=clamp(OP_CAM()+(getH(c0.x,c0.z)>260?.4:0),0,1);
    for(let k=0;k<n&&LY.length+LC.length<ON;k++){const a=rnd()*6.283,r=R*Math.sqrt(rnd());const x=c0.x+Math.cos(a)*r,z=c0.z+Math.sin(a)*r;const h=getH(x,z);if(h<3.5)continue;
     const rd=(r0=>r0<60?Math.min(r0,yakin(x,z).rd):r0)(getRD(x,z));if(rd<40)continue;if(tarlaW(x,z)>.5)continue;
     if(yardMask(x,z)>0.01||siteMask(x,z)>0.01||onPad(x,z)||Math.hypot(x-SITE.x,z-SITE.z)<160||DOLU.has(dk(x,z))||world.turbines.some(q=>Math.hypot(q.x-x,q.z-z)<16))continue;
     const sc=.75+rnd()*.55;if(rnd()<camPay)LC.push({x,h,z,s:sc*1.05,r:rnd()*6,col:new THREE.Color().setHSL(.28+rnd()*.04,.3,.78+rnd()*.14)});
     else LY.push({x,h,z,s:sc,r:rnd()*6,col:new THREE.Color().setHSL(.24+rnd()*.07,.3,.76+rnd()*.16)})}}
   if(LY.length&&AGAC.var('yaprak')){const k=AGAC.kur('yaprak',LY);if(k){k.frustumCulled=false;k.userData.orman=1;g.add(k)}}
   if(LC.length&&AGAC.var('cam')){const k=AGAC.kur('cam',LC);if(k){k.traverse(o=>{o.frustumCulled=false;o.userData.orman=1});g.add(k)}}}}
  /* parça parça çizim (js/parca.js, 21 Aralık 2026): karlı bölgede tepe ağaç başına 800 üçgen ve görünen dilimlerdeki her ağaç, arkadakiler dahil,
     gölgesiyle çiziliyordu. Konuma göre gruplanır; görüş dışı ve sisin ötesi çizilmez, 180 m'den uzakta az üçgenli tepe. Bölme kuruluştaki bütün
     geçişlerden (zemineOturt, kenarSerbest, katiDunyaKur) sonra yapılır. */
  if(window.PARCACIZ){const LD=agacLod();for(const[m,lg2]of[[crown,LD.p],[crown2,LD.l],[trunk,null]])if(m.count)PARCACIZ.sonra(m,{sirala:true,hucre:220,n:160,gor:'sis',pay:lg2?15:8,lod:lg2?{geo:lg2,m:180}:null})}
  scene.add(g);PARCA.push({i0,i1,g})}};
let _agacLod=null;function agacLod(){if(!_agacLod){const az=f=>{try{const g=f(true);return g&&g.attributes&&g.attributes.position?g:null}catch(e){return null}};_agacLod={p:az(pineGeo),l:az(leafGeo)}}return _agacLod}
const ORMAN_PAY={karadeniz:1,bolu:.9,canakkale:.75,marmara:.6,hatay:.55,ege:.45,trakya:.25,sivas:.2,kapadokya:.12},ORMAN_CAM={karadeniz:.55,bolu:.6,canakkale:.65,marmara:.35,hatay:.5,ege:.55,trakya:.15,sivas:.6,kapadokya:.4};
function bolgeAdi(){const R=RG();for(const a in REGIONS)if(REGIONS[a]===R)return a;return ''}
function ormanPay(){const k=bolgeAdi();return ORMAN_PAY[k]!=null?ORMAN_PAY[k]:.4}
function OP_CAM(){const k=bolgeAdi();return ORMAN_CAM[k]!=null?ORMAN_CAM[k]:.4}

/* ---------- Yerleşim (gerçek veri: OSM bina dokusu) ----------
   80 m'lik hücrelerdeki gerçek bina sayısı, taban alanı ve yönüyle binalar kurulur. Kat sayısı yoğunluktan:
   sık hücre (kent) 4-7 kat apartman, orta 2-4 kat, seyrek 1-2 kat ev; 800 m²'yi aşan taban sanayi/depo (8-10 m).
   Yol zarfına ve kameraya yer (yoldan 12 m + yarım köşegen) ve liman/saha/tesis zeminlerine bina konmaz. Binalar katıdır (js/kati.js kendiliğinden tarar).
   KENT[i]: yolun o noktasında gerçekten kurulan binalara göre (yoldan 90 m, yol boyunca ±150 m'de 8+ bina) varsa hız sınırı 50. */
window.KENT=null;const DOLU=new Set();const dk=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);
let facTex=null,balkonGeo=null;function cephe(){if(facTex)return facTex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,64,64);
 g.fillStyle='#e6e2da';g.fillRect(0,58,64,6);g.fillStyle='#3d4a57';g.fillRect(8,16,18,26);g.fillRect(38,16,18,26);g.fillStyle='#8fa3b4';g.fillRect(9,17,8,12);g.fillRect(39,17,8,12);
 g.fillStyle='#c9c4ba';g.fillRect(4,42,26,4);g.fillRect(34,42,26,4);facTex=new THREE.CanvasTexture(c);facTex.wrapS=facTex.wrapT=THREE.RepeatWrapping;
 /* G136 (12 Ara 2026): sıva fotoğrafı (Poly Haven CC0) üstüne PVC çerçeveli pencere, denizlik, perde; 4 kat çözünürlük */
 if(typeof fotoDoku==='function')fotoDoku('doku/cephe.jpg',facTex,(q,w,h,im)=>{const k=q.canvas;k.width=k.height=256;k.getContext('2d').drawImage(im,0,0,256,256);facTex.anisotropy=4});return facTex}
window.cephe=cephe;/* bina-model.js aynı cephe dokusunu kullanır (gece pencere ışıkları aynen) */
function kutuGeo(kat,yatay){const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);const uv=g.attributes.uv,n=g.attributes.normal;
 for(let k=0;k<uv.count;k++){if(Math.abs(n.getY(k))>.5){uv.setXY(k,.02,.95);continue}uv.setXY(k,uv.getX(k)*yatay,uv.getY(k)*kat)}uv.needsUpdate=true;return g}
const RENK=['#f1e6cf','#efe2c8','#f4efe6','#e9d3b5','#f0d9c4','#e7e0d2','#ddd3c0','#f2e0cf','#e8d9b8'];
window.yapiKur=function(){DOLU.clear();window.KENT=new Uint8Array(NS);const GR=ROTA.yol(RG().rota);
 /* iki ayaklı seferde her ayağın kendi verisi ve dönüşü; bir ayağın binası yalnız o ayağın yol kesimine yakınsa kurulur */
 const PL=GR&&(GR.parca||(GR.bina?[{ileri:GR.ileri,bina:GR.bina}]:[]));if(!PL||!PL.length)return;
 const grup={},ekle=(key,x,z,w,d,h,ang,col)=>{(grup[key]=grup[key]||[]).push([x,z,w,d,h,ang,col])};let sn=0;
 const rh=(a,b)=>hash2(a*13+b*7+(sn++),a-b*3);const CAMI=[];let KIB=null;
 /* kıble: Türkiye'den Kâbe yönü kuzeyden saat yönünde ≈155° (İstanbul 151°, Ankara 158°, Hatay 170°'ye yakın); dünya eksenlerine harita izinden çevrilir */
 const kible=(ILR)=>{const o=ILR(0,0),e=ILR(100,0),n=ILR(0,100);const ex=(e[0]-o[0])/100,ez=(e[1]-o[1])/100,nx=(n[0]-o[0])/100,nz=(n[1]-o[1])/100;const b=155*Math.PI/180;const qx=nx*Math.cos(b)+ex*Math.sin(b),qz=nz*Math.cos(b)+ez*Math.sin(b),l=Math.hypot(qx,qz)||1;KIB=[qx/l,qz/l];return KIB};const dsm=ROADLEN/(NS-1);
 for(const PP of PL){if(!PP.bina)continue;const Bv=PP.bina,ILR=PP.ileri;
 const p0=ILR(0,0),p1=ILR(1,0);const rot=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
 const icinde=(x,z)=>{if(PL.length<2)return true;const sv=yakinIdx(x,z)*dsm;return sv>=PP.s0-60&&sv<=PP.s1+60};
 for(const s of Bv.C.split(';')){if(!s)continue;const [e,nn,A]=s.split(',').map(Number);const p=ILR(e,nn);if(icinde(p[0],p[1]))CAMI.push([p[0],p[1],A,rot,kible(ILR)])}
 for(const s of Bv.H.split(';')){const [i,j,n,a10,ad]=s.split(',').map(Number);const A=a10*10;const kat0=n>=10?4:n>=4?2:1,kat1=n>=10?7:n>=4?4:2;
  for(let q=0;q<n;q++){const e=(i+rh(i,j))*80,nn=(j+rh(j,i))*80;const p=ILR(e,nn);const x=p[0],z=p[1];if(!icinde(x,z))continue;
   const big=A>800;const asp=1+rh(i+q,j)*.8;const w=Math.min(60,Math.sqrt(A*asp)),d=Math.min(60,A/w);
   const rd=(r0=>r0<40?Math.min(r0,yakin(x,z).rd):r0)(getRD(x,z));if(rd<(RG().cift&&yanOf(x,z)<0?20:12)+Math.hypot(w,d)/2)continue;if(yardMask(x,z)>.01||siteMask(x,z)>.01||onPad(x,z))continue;if(getH(x,z)<1)continue;if(DOLU.has(dk(x,z)))continue;
   const ang=-(ad*Math.PI/180+rot)+(rh(q,i)<.5?0:Math.PI/2);const kat=big?0:Math.round(kat0+rh(q,j)*(kat1-kat0));const h=big?8+rh(i,q)*2:kat*3+.6;
   /* uçurum kenarı: ayak izinde zemin farkı 6 m'yi geçiyorsa (DEM çözünürlüğünde yamaç) bina konmaz; yoksa 6 m'lik taş kaide dikilirdi */{const tb=taban([x,z,w,d,h,ang]);if(tb[1]-tb[0]>6)continue}
   DOLU.add(dk(x,z));ekle(big?'s':'k'+kat,x,z,w,d,h,ang,big?'#c9ccc8':RENK[Math.floor(rh(i*3,q)*RENK.length)])}}}
 /* parça: yol örneğine göre 500'lük gruplar */const mat={};const dm=new THREE.Object3D(),col=new THREE.Color();const parc={};
 for(const key in grup)for(const b of grup[key]){const k=Math.floor(yakinIdx(b[0],b[1])/500);((parc[k]=parc[k]||{})[key]=parc[k][key]||[]).push(b)}
 for(const k in parc){const g=new THREE.Group();for(const key in parc[k]){const L=parc[k][key];const kat=key==='s'?3:+key.slice(1);
   /* Blender modeli (js/bina-model.js, 16 Ara 2026): varsa en/boy modelin ölçüsüne çekilir, kaide aynı ölçüyle kurulur, kutu/balkon/çatı yerine model örneklenir */const MD=window.BINA_MODEL&&BINA_MODEL.var(key);if(MD)BINA_MODEL.olcu(MD,L,b=>{const r0=getRD(b[0],b[1]);const rd=r0<40?Math.min(r0,yakin(b[0],b[1]).rd):r0;return rd-(RG().cift&&yanOf(b[0],b[1])<0?20:12)});/* yola kalan pay: yerleşimdeki kuralla aynı (12 m + yarım köşegen; bölünmüş yolda karşı kolda 20 m) */
   const m=mat[key]||(mat[key]=new THREE.MeshLambertMaterial({map:key==='s'?null:cephe()}));const im=new THREE.InstancedMesh(kutuGeo(Math.max(1,kat),key==='s'?1:3),m,L.length);
   /* Kazanımlar korunur: yapı araziye oturur. Duvar en yüksek köşenin zeminine konur (hiçbir köşe toprağa gömülmez); alçak yanda kalan boşluğu
      taş kaide (temel) en alçak köşenin 0,8 m altına kadar kapatır (eğimli arazide gerçek evler gibi bodrum/temel duvarı). */
   const kaideG=kaideGeo||(kaideGeo=new THREE.BoxGeometry(1,1,1).translate(0,.5,0));const kim=new THREE.InstancedMesh(kaideG,mat.kaide||(mat.kaide=P('#8d857a',{shininess:6})),L.length);kim.userData.kaide=1;
   L.forEach((b,ii)=>{const t=taban(b);dm.position.set(b[0],t[1]+.02,b[1]);dm.rotation.set(0,b[5],0);dm.scale.set(b[2],b[4],b[3]);dm.updateMatrix();im.setMatrixAt(ii,dm.matrix);col.set(b[6]);im.setColorAt(ii,col);
    dm.position.y=t[0]-.8;dm.scale.set(b[2]*1.01,t[1]+.14-(t[0]-.8),b[3]*1.01);dm.updateMatrix();kim.setMatrixAt(ii,dm.matrix)});
   kim.castShadow=true;kim.receiveShadow=true;kim.frustumCulled=false;g.add(kim);
   if(MD){BINA_MODEL.tak(g,MD,L,taban);continue}
   im.userData.bina=1;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;if(im.instanceColor)im.instanceColor.needsUpdate=true;g.add(im);
   /* kiremit kırma çatı: 1-2 katlı evlerin hepsine (Hatay köy ve kasaba evleri gibi), apartmanların çoğuna (Türkiye'de apartmanların büyük kısmı kırma çatılıdır);
      apartmanda eğim daha düşük. Depo/sanayi düz damlı. (G137, 12 Aralık 2026) */
   const apt=key!=='s'&&kat>=3;
   if(apt){/* balkonlar: zemin kat dükkân, üst katlarda ön cephede beton balkon döşemesi ve korkuluk (açık renk duvar + koyu demir parmaklık) */
    const BG=balkonGeo||(balkonGeo=new THREE.BoxGeometry(1,1,1));const n=L.length*(kat-1);
    const bd=new THREE.InstancedMesh(BG,mat.balkon||(mat.balkon=P('#d9d6cf',{shininess:8})),n),bk=new THREE.InstancedMesh(BG,mat.korkuluk||(mat.korkuluk=P('#ffffff',{shininess:8})),n),tr=new THREE.InstancedMesh(BG,mat.tirabzan||(mat.tirabzan=P('#4a4f55',{shininess:40})),n);let ii2=0;const ak=new THREE.Color('#ffffff');
    L.forEach((b,ii)=>{const t=taban(b);const genis=Math.min(b[2]*.62,9);for(let f=1;f<kat;f++){const y=t[1]+.02+f*3+.05;
      dm.position.set(b[0],y,b[1]);dm.rotation.set(0,b[5],0);dm.translateZ(b[3]/2+.55);dm.scale.set(genis,.16,1.1);dm.updateMatrix();bd.setMatrixAt(ii2,dm.matrix);
      dm.translateZ(.52);dm.position.y=y+.45;dm.scale.set(genis,.72,.1);dm.updateMatrix();bk.setMatrixAt(ii2,dm.matrix);col.set(b[6]).lerp(ak,.4);bk.setColorAt(ii2,col);dm.position.y=y+.86;dm.scale.set(genis+.06,.06,.14);dm.updateMatrix();tr.setMatrixAt(ii2,dm.matrix);ii2++}});
    if(bk.instanceColor)bk.instanceColor.needsUpdate=true;
    for(const m of[bd,bk,tr]){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.userData.ince=0;g.add(m)}}
   if(key==='k1'||key==='k2'||apt){const rg=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1);rg.rotateY(Math.PI/4);rg.translate(0,.5,0);const rm=mat.cati||(mat.cati=P('#a4492f',{shininess:14}));const ri=new THREE.InstancedMesh(rg,rm,L.length);
    L.forEach((b,ii)=>{const t=taban(b);dm.position.set(b[0],t[1]+.02+b[4],b[1]);dm.rotation.set(0,b[5],0);const ch=apt?(hash2(ii,11)<.25?0:1.2+Math.min(b[2],b[3])*.08):1.6+Math.min(b[2],b[3])*.12;dm.scale.set(b[2]*1.08,ch||.001,b[3]*1.08);dm.updateMatrix();ri.setMatrixAt(ii,dm.matrix);col.setHSL(.03+hash2(ii,7)*.03,.55,.36+hash2(ii,3)*.1);ri.setColorAt(ii,col)});
    ri.castShadow=true;ri.frustumCulled=false;ri.instanceColor.needsUpdate=true;g.add(ri)}}
  scene.add(g);PARCA.push({i0:+k*500,i1:+k*500+500,g})}
 /* camiler: gerçek konum; ışıkla değil yapı olarak (saygı kuralı: yalnız durağan yapı, etkileşim yok) */
 /* Haritada (OSM) kayıtlı olmayan köy camileri: Türkiye'de neredeyse her köyün bir camisi vardır. Gerçek binalardan köy merkezleri bulunur
    (120 m içinde en az 10 ev); 900 m içinde kayıtlı ya da kurulmuş cami yoksa köy meydanına, evlere değmeyen, yola 22 m'den yakın olmayan bir yere köy camisi konur. */
 {const EV=[];for(const key in grup)for(const b of grup[key])EV.push(b);window.EVLER=EV;const kib=KIB||(PL[0]&&PL[0].ileri?kible(PL[0].ileri):[0,1]);
  const kom=EV.map((b,i)=>{let n=0,sx=0,sz=0;for(const c of EV){const d=(c[0]-b[0])**2+(c[1]-b[1])**2;if(d<14400){n++;sx+=c[0];sz+=c[1]}}return{n,x:sx/n,z:sz/n,i}}).filter(k=>k.n>=10).sort((a,b)=>b.n-a.n);
  for(const k of kom){if(CAMI.some(c=>Math.hypot(c[0]-k.x,c[1]-k.z)<900))continue;let yer=null;
   for(let rr=0;rr<=70&&!yer;rr+=7)for(let a=0;a<12&&!yer;a++){const q=a/12*Math.PI*2+hash2(k.i,5)*6,x=k.x+Math.cos(q)*rr,z=k.z+Math.sin(q)*rr;if(getRD(x,z)<30||getH(x,z)<1)continue;
    if(EV.some(c=>Math.hypot(c[0]-x,c[1]-z)<Math.max(c[2],c[3])*.7+10))continue;let hmin=1e9,hmax=-1e9;for(const[u,v]of[[-8,-8],[8,-8],[8,8],[-8,8],[0,0]]){const h=getH(x+u,z+v);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmax-hmin>3.5)continue;yer=[x,z]}
   if(yer)CAMI.push([yer[0],yer[1],120+hash2(k.i,9)*110,0,kib,1])}}
 window.CAMILER=[];
 /* camiler: Osmanlı-Türk cami düzeni (kare harim, sekizgen kasnak, kurşun kubbe, köşe ağırlık kuleleri, üç kubbeli son cemaat yeri, şerefeli kalem minare,
    alem). Mihrap duvarı kıbleye, giriş ve son cemaat yeri karşı yana; minare girişin bir köşesinde. Saygı kuralı: yalnız durağan yapı, hiçbir etkileşim ve hasar yok. */
 const C=window._CAMI_M||(window._CAMI_M=(()=>{const pen=ctex(256,128,(q,w,h)=>{q.fillStyle='#f1ebdf';q.fillRect(0,0,w,h);q.fillStyle='#d9cfbd';q.fillRect(0,h-14,w,14);q.fillRect(0,0,w,6);
   for(let k=0;k<4;k++){const x=20+k*60;q.fillStyle='#cdbfa6';q.fillRect(x-3,58,34,50);q.fillStyle='#2c3a48';q.fillRect(x,62,28,44);q.fillStyle='#cdbfa6';q.fillRect(x+12,62,3,44);
    q.fillStyle='#cdbfa6';q.beginPath();q.arc(x+14,30,17,Math.PI,0);q.lineTo(x+31,46);q.lineTo(x-3,46);q.fill();q.fillStyle='#2c3a48';q.beginPath();q.arc(x+14,30,13,Math.PI,0);q.lineTo(x+27,44);q.lineTo(x+1,44);q.fill()}});
   const sv=new THREE.MeshLambertMaterial({map:pen}),duz=P('#f1ebdf',{shininess:10});return{sv,duz,tas:P('#cfc6b4',{shininess:8}),kur:P('#7f8a91',{shininess:55,specular:0x888888}),alt:P('#d4a82a',{shininess:90,specular:0xffe9a0}),isik:new THREE.MeshBasicMaterial({color:0xfff1c8})}})());
 const alem=(g,x,y,z,s)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.05*s,.05*s,1.2*s,6),C.alt);c.position.set(x,y+.6*s,z);g.add(c);for(const k of[.25,.55]){const b=new THREE.Mesh(new THREE.SphereGeometry(.16*s,10,8),C.alt);b.position.set(x,y+(k+.3)*s,z);g.add(b)}
  const h=new THREE.Mesh(new THREE.TorusGeometry(.32*s,.06*s,6,14,Math.PI*1.35),C.alt);h.position.set(x,y+1.55*s,z);h.rotation.z=-Math.PI*.18-Math.PI/2+Math.PI;g.add(h)};
 for(const [x,z,A,rot,kb,uret] of CAMI){const S=Math.max(10,Math.min(24,Math.sqrt(A)*.9));const r=S*.75;if(getRD(x,z)<12+r*1.5)continue;
  const q=kb||[0,1];const yaw=Math.atan2(q[0],q[1]);const H=S*.5;
  /* araziye oturuş (Kazanımlar K4): kaidenin ve minare kaidesinin ayak izinde en alçak/en yüksek zemin; harim en yüksek noktanın 0,5 m üstünde,
     taş kaide en alçak noktanın 0,8 m altına kadar iner. Ne havada kalır ne toprağa gömülür. */
  const cy=Math.cos(yaw),sy=Math.sin(yaw),zw=(lx,lz)=>getH(x+lx*cy+lz*sy,z-lx*sy+lz*cy);let lo=1e9,hi=-1e9;const W2=(S+1.2)/2,z0=-S*.19,D2=(S*1.38+1.2)/2;
  for(let a=0;a<=4;a++)for(let c=0;c<=4;c++){const h=zw(-W2+a/4*W2*2,z0-D2+c/4*D2*2);lo=Math.min(lo,h);hi=Math.max(hi,h)}
  const mxk=S/2+1.6,mzk=-S/2+1.6;for(const sx of[1,-1])for(const[u,v]of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7],[0,0]]){const h=zw(sx*mxk+u,mzk+v);lo=Math.min(lo,h);hi=Math.max(hi,h)}
  const y=hi-.5,kh=1+(y-lo)+.8;const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;
  const kd=new THREE.Mesh(new THREE.BoxGeometry(S+1.2,kh,S*1.38+1.2),C.tas);kd.position.set(0,1-kh/2,z0);kd.userData.kaide=1;g.add(kd);
  const hr=new THREE.Mesh(new THREE.BoxGeometry(S,H,S),[C.sv,C.sv,C.duz,C.duz,C.sv,C.sv]);hr.position.y=1+H/2;hr.userData.bina=1;g.add(hr);
  const R=S*.36;const ks=new THREE.Mesh(new THREE.CylinderGeometry(R*1.04,R*1.08,S*.13,8),C.duz);ks.position.y=1+H+S*.065;ks.rotation.y=Math.PI/8;g.add(ks);
  const kb2=new THREE.Mesh(new THREE.SphereGeometry(R,22,12,0,Math.PI*2,0,Math.PI/2),C.kur);kb2.position.y=1+H+S*.13;kb2.scale.y=1.06;g.add(kb2);alem(g,0,1+H+S*.13+R*1.06,0,Math.max(1,S*.09));
  for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(S*.05,S*.06,S*.1,8),C.duz);t.position.set(sx*S*.42,1+H+S*.05,sz*S*.42);g.add(t);const tc=new THREE.Mesh(new THREE.ConeGeometry(S*.055,S*.08,8),C.kur);tc.position.set(sx*S*.42,1+H+S*.14,sz*S*.42);g.add(tc)}
  /* son cemaat yeri: girişte, kıblenin karşı yanında; dört sütun, üç küçük kubbe */const pd=S*.36,ph=H*.72;const dz0=-S/2-pd/2;
  const ca=new THREE.Mesh(new THREE.BoxGeometry(S,.5,pd),C.duz);ca.position.set(0,1+ph,dz0);g.add(ca);
  for(let k=0;k<4;k++){const cx=-S/2+.5+k*(S-1)/3;const st=new THREE.Mesh(new THREE.CylinderGeometry(.28,.32,ph,10),C.tas);st.position.set(cx,1+ph/2,-S/2-pd+.45);g.add(st)}
  for(let k=0;k<3;k++){const cx=-S/3+k*S/3;const d=new THREE.Mesh(new THREE.SphereGeometry(pd*.42,14,8,0,Math.PI*2,0,Math.PI/2),C.kur);d.position.set(cx,1+ph+.25,dz0);g.add(d)}
  /* minare: girişin yoldan uzak köşesinde; o köşe bile yoldan 14 m'den yakınsa (dorse süpürmesi) minare konmaz */let mk=null;for(const sx of[1,-1]){const lx=sx*(S/2+1.6),lz=-S/2+1.6;const wx=x+lx*Math.cos(yaw)+lz*Math.sin(yaw),wz=z-lx*Math.sin(yaw)+lz*Math.cos(yaw);const d=getRD(wx,wz);if(!mk||d>mk[2])mk=[lx,lz,d]}
  if(mk[2]>=14){const mh=Math.max(20,Math.min(42,S*1.75)),mx=mk[0],mz=mk[1];const mk2=new THREE.Mesh(new THREE.BoxGeometry(3.4,kh,3.4),C.tas);mk2.position.set(mx,1-kh/2,mz);mk2.userData.kaide=1;g.add(mk2);const ku=new THREE.Mesh(new THREE.BoxGeometry(3,H*.9,3),C.tas);ku.position.set(mx,1+H*.45,mz);g.add(ku);
   const gv=new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.15,mh*.8-H*.9,12),C.duz);gv.position.set(mx,1+H*.9+(mh*.8-H*.9)/2,mz);g.add(gv);
   const sr=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.2,.7,12),C.tas);sr.position.set(mx,1+mh*.8,mz);g.add(sr);const pk=new THREE.Mesh(new THREE.TorusGeometry(1.7,.06,4,16),C.duz);pk.rotation.x=Math.PI/2;pk.position.set(mx,1+mh*.8+.75,mz);g.add(pk);
   const ik=new THREE.Mesh(new THREE.TorusGeometry(1.45,.07,4,16),C.isik);ik.rotation.x=Math.PI/2;ik.position.set(mx,1+mh*.8+.4,mz);g.add(ik);
   const pt=new THREE.Mesh(new THREE.CylinderGeometry(.9,.98,mh*.14,12),C.duz);pt.position.set(mx,1+mh*.8+.35+mh*.07,mz);g.add(pt);
   const kl=new THREE.Mesh(new THREE.ConeGeometry(1.0,mh*.2,12),C.kur);kl.position.set(mx,1+mh*.94+.35+mh*.1,mz);g.add(kl);alem(g,mx,1+mh*1.14+.35,mz,1.1)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});g.userData.cami=1;scene.add(g);DOLU.add(dk(x,z));window.CAMILER.push({x,z,S,yaw,uret:!!uret,y,H,mk:mk&&mk[2]>=14?[mk[0],mk[1]]:null})}
 /* kent kesimi: gerçekten kurulan binalardan; yoldan 90 m içinde, yol boyunca ±150 m'de en az 8 bina varsa hız sınırı 50 */
 const say=new Uint16Array(NS);for(const key in grup)for(const b of grup[key]){const n=yakin(b[0],b[1]);if(n.rd<90)say[n.k]++}
 const W=Math.round(150/2.2);let acc=0;const pre=new Uint32Array(NS+1);for(let i=0;i<NS;i++)pre[i+1]=pre[i]+say[i];
 for(let i=0;i<NS;i++){const a=Math.max(0,i-W),b=Math.min(NS,i+W);if(pre[b]-pre[a]>=8)KENT[i]=1}
 /* 300 m'den kısa açıklıklar kapanır (tabela sık sık değişmesin) */let son=-1;for(let i=0;i<NS;i++)if(KENT[i]){if(son>=0&&i-son>1&&i-son<136)for(let q=son;q<i;q++)KENT[q]=1;son=i}};
function yakinIdx(x,z){return yakin(x,z).rd<999?yakin(x,z).k:(()=>{let bi=0,bd=1e18;for(let i=0;i<NS;i+=8){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bi=i}}return bi})()}
const _bl=baseLimit;baseLimit=function(i){const b=_bl(i);return TILED&&window.KENT&&KENT[i]&&b>50?50:b};
window.yakinIdxG=(x,z)=>yakinIdx(x,z);
/* ---------- Bölünmüş yol (D-817 gibi): sürülen yol gidiş yönü, karşı yön orta refüjün öbür yanında ----------
   Gidiş yolu: yol ekseninden ±4,6 m (iki şerit). Refüj −4,6…−7,6 m, ortasında beton bariyer (−6,1 m). Karşı yol −7,6…−17,2 m.
   Bariyer katıdır (collides → bariyerVar): tır refüje giremez. Karşı yöndeki trafik karşı yolda akar, tırla karşılaşmaz. */
function yanOf(x,z){const n=yakin(x,z);if(n.rd>60)return 99;const i=n.k,a=RS[Math.max(0,i-1)],b=RS[Math.min(NS-1,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;return (x-RS[i].x)*(-tz)+(z-RS[i].z)*tx}
window.yanOf=yanOf;
window.bariyerVar=function(v,nx,nz){if(!RG().cift)return false;const o=yanOf(nx,nz);if(!(o<-4.7&&o>-7.8))return false;return yanOf(v.x,v.z)>-4.7};
function serit(o0,o1,y0,y1,mat,uvL){const p=[],u=[],ix=[];let acc=0;for(let i=0;i<NS;i++){const a=sideAt(i,o0),b=sideAt(i,o1);if(i)acc+=RS[i].distanceTo(RS[i-1]);p.push(a.x,RY[i]+y0,a.z,b.x,RY[i]+y1,b.z);u.push(0,acc/uvL,1,acc/uvL);if(i<NS-1){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.cift=1;m.userData.gecirgen=1;scene.add(m);return m}
window.ciftYolKur=function(roadMat){serit(-7.6,-17.2,.2,.2,roadMat,14);const med=P('#7d8a5a');serit(-4.6,-7.6,.12,.12,med,14);
 const bet=P('#bdb9b0',{shininess:6});serit(-5.8,-6.0,.12,.95,bet,8);serit(-6.2,-6.4,.95,.12,bet,8);serit(-6.0,-6.2,.95,.95,bet,8)};
/* karşı yolun ve refüjün üstüne düşen küçük yapılar (tabela, pano, direk) karşı yolun dışına taşınır */
window.ciftTemizle=function(){const B=new THREE.Box3(),S=new THREE.Vector3(),C=new THREE.Vector3();let n=0;
 for(const o of scene.children){if(o.userData.cift||o.userData.zemin||o.isInstancedMesh||window.yalnizOrnek&&yalnizOrnek(o)||o===world.roadMesh||o.isLight||o===world.sky||o===world.water)continue;B.setFromObject(o);if(B.isEmpty())continue;B.getSize(S);if(Math.max(S.x,S.z)>25)continue;B.getCenter(C);
  if(yardMask(C.x,C.z)>.01||siteMask(C.x,C.z)>.01)continue;const off=yanOf(C.x,C.z);if(!(off<-4.4&&off>-18.5))continue;const k=yakin(C.x,C.z).k;const q=sideAt(k,-21-Math.max(S.x,S.z)/2),c0=sideAt(k,off);
  o.position.x+=q.x-c0.x;o.position.z+=q.z-c0.z;o.position.y+=getH(q.x,q.z)-getH(c0.x,c0.z);n++}console.log('cift temizle',n)};
window.parcaAdim=function(ti){for(const p of PARCA){const v=ti>p.i0-700&&ti<p.i1+700;if(p.g.visible!==v)p.g.visible=v}};
})();
