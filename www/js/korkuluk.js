/* Kervan Yolu · ÇELİK OTOKORKULUK (Emre, 14 Aralık 2026: "ne kadar gerçekçi, ne kadar profesyonel"; kaynak: Emre'nin Sapanca dağ yolu videoları).
   Gerçek yolda korkuluk her yerde değil, gerektiği yerde olur: virajın dış yanında (yarıçap küçükse) ve yol kenarının hızla düştüğü yerde
   (yüksek dolgu, uçurum yanı). Bu modül bölge kurulunca rotayı tarar, uygun kesimlere galvaniz W profil korkuluk koyar:
   - Konum: asfalt kenarının 0,8 m dışı (eksenden 5,4 m); dorsenin süpürdüğü virajda onun dışı (js/supurme.js). Bölünmüş yolda yalnız sağ yanda (solda refüj bariyeri zaten var).
   - Boşluk bırakılır: liman ve saha, kasaba içi (yol kenarı işletmeleri), cep ve tesis girişleri, hemzemin geçit, etüt engelleri.
   - Uçlar yere gömülü kıvrık başlıkla biter; dikmeler 2 m arayla, zemine oturur.
   Kural uyumu: ray serbest biçimli şerit (>10 m), dikmeler ince (<0,22 m): katı ızgaraya girmez (kenar/zarf kuralları bozulmaz, tır takılmaz).
   Görünürlük diğer yol kenarı nesneleri gibi parça parça (parcaAdim). */
(function(){
'use strict';
let KUR=[];
const RAY_Y0=.52,RAY_Y1=.82,KENAR=5.4;
let MAT=null,DMAT=null;
function malz(){if(!MAT){MAT=new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.75,roughness:.42,side:THREE.DoubleSide});DMAT=new THREE.MeshStandardMaterial({color:0x8d9296,metalness:.6,roughness:.55})}}
function temizle(){for(const o of KUR){if(o.parent)o.parent.remove(o);if(o.geometry)o.geometry.dispose()}KUR=[]}
/* yol yönü değişimi (rad/m): + sola dönüş (y yukarı, atan2(x,z) artar) */
function kivrim(i,ds){const a=Math.max(1,i-Math.round(18/ds)),b=Math.min(NS-2,i+Math.round(18/ds));
 const h1=Math.atan2(RS[a+1].x-RS[a].x,RS[a+1].z-RS[a].z),h2=Math.atan2(RS[b+1].x-RS[b].x,RS[b+1].z-RS[b].z);let d=h2-h1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d/Math.max(1,(b-a)*ds)}
function gerekli(i,s,ds){/* dış viraj: sola dönüşte sağ yan dıştır (sideAt'te + sağ). 26 Aralık 2026'ya dek işaret tersti: korkuluk virajın içine, dorsenin kestiği yana dikiliyordu */const k=kivrim(i,ds);if(Math.abs(k)>1/260&&Math.sign(k)===s)return true;
 /* yol kenarı düşüyor: 30 m dışarıda zemin yolun 6 m altında */const p=sideAt(i,s*25);return getH(p.x,p.z)<RY[i]-3.5}
function bosluk(ds){const B=new Uint8Array(NS);const kapat=(i,m)=>{const r=Math.round(m/ds);for(let k=Math.max(0,i-r);k<=Math.min(NS-1,i+r);k++)B[k]=1};
 const gi=(typeof PORTOPS!=='undefined'&&PORTOPS&&PORTOPS.gi)||Math.round(220/ds);for(let k=0;k<Math.min(NS,gi+Math.round(120/ds));k++)B[k]=1;
 for(let k=Math.max(0,NS-Math.round(420/ds));k<NS;k++)B[k]=1;
 if(window.KENT)for(let k=0;k<NS;k++)if(KENT[k])kapat(k,40);
 try{const L=cepNoktalari();for(const ri of(L.ri||[]))kapat(ri,90)}catch(e){}
 try{const H=window.SANTIYE&&SANTIYE.HZ&&SANTIYE.HZ();if(H&&H.ri!=null)kapat(H.ri,120)}catch(e){}
 try{for(const e of(window.ETUT?ETUT.EN():[]))kapat(e.i,40)}catch(e){}
 for(const o of((window.KENAR&&typeof KENAR.liste==='function')?KENAR.liste():[])){const p=o.position;let bi=0,bd=1e18;for(let k=0;k<NS;k+=2){const d=(RS[k].x-p.x)**2+(RS[k].z-p.z)**2;if(d<bd){bd=d;bi=k}}if(bd<60*60)kapat(bi,50)}
 return B}
/* rayın durabileceği yer: dorsenin süpürdüğü alanın 1,2 m dışında ve hiçbir yol kolunun asfaltında değil */
const EKSEN=4.9,PAYI=1.2;
function bos(x,z,i){if(window.supurmeRay&&supurmeRay(x,z,PAYI))return false;for(let k=Math.max(0,i-150);k<=Math.min(NS-1,i+150);k++)if((RS[k].x-x)**2+(RS[k].z-z)**2<EKSEN*EKSEN)return false;return true}
function aciklik(a,b,i){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));for(let k=1;k<n;k++)if(!bos(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n,i))return false;return true}
/* i noktasında rayın yeri: olağan yer (KENAR ya da süpürmenin 1,6 m dışı). Orası olmuyorsa (firketenin içi) ya da zemin yoldan 45 cm'den çok
   aşağıdaysa asfalta en yakın boş yer aranır; hiç yoksa null (firkete göbeğinin ortası) */
function yer(i,s){const u=kenarUzak(i,s,KENAR),p=sideAt(i,s*u);const sigar=kenarSigar(i,s,KENAR);if(sigar&&(u<KENAR+.6||getH(p.x,p.z)>RY[i]-.45))return p;
 for(let q=EKSEN+.1;q<=(sigar?u:12);q+=.2){const r=sideAt(i,s*q);if(bos(r.x,r.z,i))return r}return sigar?p:null}
/* rayın çizgisi: noktalar 2 m aralıkla; firketenin içinde iki kolun rayı göbek ucunda birleşir. Birleşemeyen yerde bölünür, 12 m'den kısa parça konmaz (güdük kalmasın) */
function cizgi(i0,i1,s){const Hm=[];for(let i=i0;i<=i1;i++){const p=yer(i,s);if(p)Hm.push({x:p.x,z:p.z,i})}
 const L=[];let c=[];for(const q of Hm){const o=c[c.length-1];if(o){const d=Math.hypot(q.x-o.x,q.z-o.z);if(d<.4&&q.i<i1)continue;if(q.i-o.i>1||d>3.4){if(d>9||!aciklik(o,q,q.i)){L.push(c);c=[]}}}c.push(q)}L.push(c);
 const R=[];for(let P of L){if(P.length<4)continue;const ara=()=>{const Y=[P[0]];let kal=2;for(let k=1;k<P.length;k++){let a=P[k-1];const b=P[k];let d=Math.hypot(b.x-a.x,b.z-a.z);while(d>=kal){const f=kal/d;a={x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,i:f<.5?a.i:b.i};Y.push(a);d-=kal;kal=2}kal-=d}return Y};
  P=ara();for(let t=0;t<6;t++){const E=P.map(q=>({x:q.x,z:q.z}));for(let k=1;k<P.length-1;k++){const x=(E[k-1].x+2*E[k].x+E[k+1].x)/4,z=(E[k-1].z+2*E[k].z+E[k+1].z)/4;if((x-E[k].x)**2+(z-E[k].z)**2<1e-4||!bos(x,z,P[k].i))continue;P[k].x=x;P[k].z=z}}
  P=ara();if((P.length-1)*2<12)continue;R.push(P)}return R}
function kesim(i0,i1,s){for(const P of cizgi(i0,i1,s))parca(P,s)}
function parca(P,s){malz();const i0=P[0].i,i1=P[P.length-1].i;
 /* yükseklik yola göre: zemin yol kenarından düşse de ray yolun en çok 10 cm altından ölçülür, dikme zemine kadar uzar */for(const q of P){let j=q.i,bd=1e18;for(let k=Math.max(0,q.i-30);k<=Math.min(NS-1,q.i+30);k++){const d=(RS[k].x-q.x)**2+(RS[k].z-q.z)**2;if(d<bd){bd=d;j=k}}q.y=Math.max(getH(q.x,q.z),RY[j]-.1)}
 /* uçlar: ilk ve son 4 m'de ray yere iner (kıvrık uç başlığı) */
 const n=P.length,pos=[],nor=[],idx=[];
 const yuk=k=>{const u=Math.min(k,n-1-k)*2;return Math.min(1,u/4)};
 for(let k=0;k<n;k++){const q=P[k],e=yuk(k);const y0=q.y+RAY_Y0*e+.05,y1=q.y+RAY_Y1*e+.08,ym=(y0+y1)/2;
  const a=P[Math.max(0,k-1)],b=P[Math.min(n-1,k+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz*s,nz=tx*s;/* yoldan dışarı */
  /* W profil: üst ve alt dalga yola doğru şişkin, orta oluk geride */
  const W=[[y1,0],[y1-.07,-.06],[ym,-.015],[y0+.07,-.06],[y0,0]];for(const[yy,o]of W){pos.push(q.x+nx*o,yy,q.z+nz*o);nor.push(-nx,0,-nz)}}
 const sat=5;for(let k=0;k<n-1;k++)for(let j=0;j<sat-1;j++){const a=k*sat+j,b=a+1,c=a+sat,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);g.computeBoundingSphere();
 const ray=new THREE.Mesh(g,MAT);ray.castShadow=true;ray.receiveShadow=true;ray.userData.korkuluk=1;ray.userData.kenarSabit=1;ray.userData.parca=Math.floor(i0/500)*500;ray.userData.i0=i0;ray.userData.i1=i1;ray.userData.yan=s;scene.add(ray);KUR.push(ray);
 /* dikmeler: C profil gibi ince kutu, 2 m arayla, rayın arkasında */
 const D=new THREE.BoxGeometry(.1,1.05,.14);D.translate(0,.42,0);const dm=new THREE.InstancedMesh(D,DMAT,n);const o3=new THREE.Object3D();let c=0;
 for(let k=0;k<n;k++){if(yuk(k)<1)continue;const q=P[k];const a=P[Math.max(0,k-1)],b=P[Math.min(n-1,k+1)];const h=Math.atan2(b.x-a.x,b.z-a.z);
  const nx=-Math.cos(h)*s*.12,nz=Math.sin(h)*s*.12,p={x:q.x+nx,z:q.z+nz},t=getH(p.x,p.z)-.3;o3.position.set(p.x,t,p.z);o3.rotation.set(0,h,0);o3.scale.y=Math.max(1,(q.y+.645-t)/.945);o3.updateMatrix();dm.setMatrixAt(c++,o3.matrix)}
 dm.count=c;dm.castShadow=true;dm.userData.ince=1;dm.userData.kenarSabit=1;/* yeri rayla birlikte sınandı: kenar serbestliği (kati.js) dikmeyi kaldırıp rayı havada bırakmasın */dm.userData.korkuluk=1;dm.userData.parca=ray.userData.parca;dm.userData.ray=ray;/* q. dikme, rayın q+2. sütununda (uçtaki ikişer sütun yere iner) */dm.frustumCulled=false;scene.add(dm);KUR.push(dm)}
function kur(){temizle();if(typeof RS==='undefined'||!RS.length||!RY)return;const ds=ROADLEN/(NS-1);const B=bosluk(ds);const cift=RG().cift;
 for(const s of(cift?[1]:[1,-1])){let bas=-1;const enAz=Math.round(36/ds),birles=Math.round(30/ds);let son=-1e9;
  const kapat=(a,b)=>{if(b-a>=enAz)kesim(a,b,s)};
  for(let i=2;i<NS-2;i++){const kapali=B[i];const ok=!kapali&&gerekli(i,s,ds);if(ok){if(bas<0)bas=i;son=i}else if(bas>=0&&(kapali||i-son>birles)){kapat(bas,son);bas=-1}}
  if(bas>=0)kapat(bas,son)}}
if(typeof window.parcaAdim==='function'){const _pa=window.parcaAdim;window.parcaAdim=function(ti){_pa(ti);for(const m of KUR){const i0=m.userData.parca;if(i0==null)continue;const v=ti>i0-700&&ti<i0+1200;if(m.visible!==v)m.visible=v}}}
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('korkuluk',e)}};
window.KORKULUK={kur,liste:()=>KUR};
})();
