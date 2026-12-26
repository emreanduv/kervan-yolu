/* Kervan Yolu · DORSE SÜPÜRME PAYI (Emre, 26 Aralık 2026: "virajları dönerken yol kenarı çitler, refüjler ... içinden geçiyoruz").
   Dorsenin arkası virajda içeri kayar (dingil bağlantıdan 10,5 m geride): dar virajda taban, asfaltın kenarını (4,6 m) aşar.
   Bölge kurulunca dorse kendi şeridinde iki yöne hesapla yürütülür; her yol noktasında tabanın iki yanda ulaştığı en uzak yer yazılır.
   supurme(i,s): eksenden uzaklık (m), s=+1 sağ, −1 sol; düzde 0'a yakın değil, şeritteki dorsenin kenarıdır (≈3,6).
   Kullananlar: dikme (yolkenari.js), korkuluk (korkuluk.js), levha, ağaç, yapı (kati.js asfaltIci). Uzayan dorsede (kanat, kule) boji iz
   sürer, taban daha az taşar. Denetim: araclar/testler/supurme-denetimi.py */
(function(){
'use strict';
let TAKIP=null/* şerit takiple giden çekicinin izi, yön başına [x, z, yol sırası, yön] */;let ANA=null,SAG=null,SOL=null,IZ=null,IZ2=null,ek=false;/* IZ: dorsenin durduğu yerler (x, z, yön), 10 m'lik ızgarada */
const PAY=1.6/* sürücü payı */,L=10.5,YARI=1.3,NOKTA=[-.9,3,6,9,12.4],CEKICI=[-4.6,-2,2.5]/* çekicinin gövdesi; uzayan dorsenin bojisi de bu izden geçer */;
function kur(){ANA=RS;TAKIP={1:[],'-1':[]};IZ=new Map();IZ2=new Map();const n=NS;SAG=new Float32Array(n);SOL=new Float32Array(n);
 const yaz=(x0,z0,th,i,y,N)=>{const s=Math.sin(th),c=Math.cos(th);const ka=Math.floor((x0+s*5.75)/10)*100003+Math.floor((z0+c*5.75)/10);const M=ek?IZ2:IZ;let kl=M.get(ka);if(!kl)M.set(ka,kl=[]);kl.push(x0,z0,s,c,N[0],N[N.length-1]);if(ek)return;for(const z of N)for(const w of[-YARI,YARI]){const x=x0+s*z+c*w,zz=z0+c*z-s*w;let bi=i,bd=1e18;for(let k=i-y*12;k!==i+y*4;k+=y){if(k<1||k>n-2)continue;const d=(RS[k].x-x)**2+(RS[k].z-zz)**2;if(d<bd){bd=d;bi=k}}
   const a=RS[bi-1],b=RS[bi+1];if(!a||!b)continue;const tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;const off=((x-RS[bi].x)*-tz+(zz-RS[bi].z)*tx)/l;if(off>SAG[bi])SAG[bi]=off;if(-off>SOL[bi])SOL[bi]=-off}};
 const WB=TRUCKP.wb,MS=TRUCKP.steer,ds=ROADLEN/(n-1),ileri=Math.max(1,Math.round(11/ds));
 for(const y of[1,-1]){
  /* 1) şerit çizgisini tam izleyen sürücü */let i=y>0?1:n-2;const p0=sideAt(i,y*LANE),q0=sideAt(i+y,y*LANE);const th0=Math.atan2(p0.x-q0.x,p0.z-q0.z);let th=th0,ox=p0.x,oz=p0.z;
  const cek=(x,z)=>{const ax=ox+Math.sin(th)*L,az=oz+Math.cos(th)*L;th=Math.atan2(ax-x,az-z);ox=x;oz=z};
  for(;i>0&&i<n-1;i+=y){const p=sideAt(i,y*LANE);cek(p.x,p.z);yaz(ox,oz,th,i,y,NOKTA)}
  /* 2) şerit takip (surucu.js): 11 m ilerideki noktaya bakar, dar virajı içten keser. hz>0: direksiyonun gecikmesi ve hızla azalan açısı da sayılır (firkete çıkışında çekici
     0,5-1 m daha içeri girer); bu geçiş yalnız rayın yerini etkiler, dikme ve levha paylarını değiştirmez */for(const hz of[0,4,5]){i=y>0?1:n-2;let x=p0.x,z=p0.z,h=th0,st=0;th=th0;ox=x;oz=z;ek=hz>0;const bol=hz?6:1,dd=ds/bol;
  for(let adim=0;adim<n*3*bol&&i>0&&i<n-1;adim++){const d=i+y*ileri;if(d<1||d>n-2)break;const q=sideAt(d,y*LANE),dx=q.x-x,dz=q.z-z,l=Math.hypot(dx,dz)||1,fx=-Math.sin(h),fz=-Math.cos(h);
   const ms=MS/(1+hz*TRUCKP.steerFall),is=Math.max(-ms,Math.min(ms,Math.atan(2*WB*-(fx*dz-fz*dx)/l/l)));st=hz?st+(is-st)*Math.min(1,3*dd/hz):is;h+=Math.tan(st)/WB*dd;x-=Math.sin(h)*dd;z-=Math.cos(h)*dd;cek(x,z);if(adim%bol===0){yaz(x,z,th,i,y,NOKTA);yaz(x,z,h,i,y,CEKICI);if(!ek)TAKIP[y].push([x,z,i,h])}
   let bd=1e18,bi=i;for(let k=i;k!==i+y*5&&k>0&&k<n-1;k+=y){const e=(RS[k].x-x)**2+(RS[k].z-z)**2;if(e<bd){bd=e;bi=k}}i=bi}}ek=false}
 /* yayıp yumuşat: korkuluk çizgisi kırılmasın; ortalama, yayılan en büyüğün altına inmez */const m=6;const yum=A=>{const E=new Float32Array(n),O=new Float32Array(n);for(let i=0;i<n;i++){let e=0;for(let k=Math.max(0,i-2*m);k<=Math.min(n-1,i+2*m);k++)if(A[k]>e)e=A[k];E[i]=e}
  for(let i=0;i<n;i++){let t=0,c=0;for(let k=Math.max(0,i-2*m);k<=Math.min(n-1,i+2*m);k++){t+=E[k];c++}O[i]=Math.max(A[i],t/c)}return O};SAG=yum(SAG);SOL=yum(SOL)}
/* nokta, dorsenin geçtiği alanın içinde mi (1,3 m payla; PAY bundan büyük olmalı, yoksa dışa alınan korkuluk da silinir) */
function ustunde(x,z,P=1.3,T){if(ANA!==RS)kur();T=T||IZ;const cx=Math.floor(x/10),cz=Math.floor(z/10);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=T.get((cx+a)*100003+cz+b);if(!l)continue;
 for(let k=0;k<l.length;k+=6){const dx=x-l[k],dz=z-l[k+1],boy=dx*l[k+2]+dz*l[k+3];if(boy<l[k+4]-P||boy>l[k+5]+P)continue;if(Math.abs(dx*l[k+3]-dz*l[k+2])<YARI+P)return true}}return false}
window.supurmeUstunde=(x,z,P)=>ustunde(x,z,P);window.supurmeIz=()=>{if(ANA!==RS)kur();return TAKIP};
/* korkuluk için: direksiyon gecikmesiyle geçilen yer de sayılır */window.supurmeRay=(x,z,P)=>ustunde(x,z,P)||ustunde(x,z,P,IZ2);
window.supurme=(i,s)=>{if(ANA!==RS)kur();return (s>0?SAG:SOL)[i]||0};
/* yol kenarı nesnesinin eksenden uzaklığı: normalde `en`, süpürülen yerde payıyla dışarı */
window.kenarUzak=(i,s,en)=>Math.max(en,supurme(i,s)+PAY);
/* o uzaklık yola geri katlanmıyor mu: firketenin iç göbeğinde yarıçaptan uzağa gidilirse nokta yolun öbür koluna düşer; oraya dikme, korkuluk konmaz */
window.kenarSigar=(i,s,en)=>{const u=kenarUzak(i,s,en);const p=sideAt(i,s*u);if(ustunde(p.x,p.z))return false;if(u<=en+.05)return true;for(let k=Math.max(1,i-60);k<=Math.min(NS-2,i+60);k++)if(Math.hypot(RS[k].x-p.x,RS[k].z-p.z)<u-.35)return false;return true};
})();
