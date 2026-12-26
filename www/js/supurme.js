/* Kervan Yolu · DORSE SÜPÜRME PAYI (Emre, 26 Aralık 2026: "virajları dönerken yol kenarı çitler, refüjler ... içinden geçiyoruz").
   Dorsenin arkası virajda içeri kayar (dingil bağlantıdan 10,5 m geride): dar virajda taban, asfaltın kenarını (4,6 m) aşar.
   Bölge kurulunca dorse kendi şeridinde iki yöne hesapla yürütülür; her yol noktasında tabanın iki yanda ulaştığı en uzak yer yazılır.
   supurme(i,s): eksenden uzaklık (m), s=+1 sağ, −1 sol; düzde 0'a yakın değil, şeritteki dorsenin kenarıdır (≈3,6).
   Kullananlar: dikme (yolkenari.js), korkuluk (korkuluk.js), levha, ağaç, yapı (kati.js asfaltIci). Uzayan dorsede (kanat, kule) boji iz
   sürer, taban daha az taşar. Denetim: araclar/testler/supurme-denetimi.py */
(function(){
'use strict';
let TAKIP=null/* şerit takiple giden çekicinin izi, yön başına [x, z, yol sırası, yön] */;let ANA=null,SAG=null,SOL=null,IZ=null;/* IZ: dorsenin durduğu yerler (x, z, yön), 10 m'lik ızgarada */
const PAY=1.6/* sürücü payı */,L=10.5,YARI=1.3,NOKTA=[-.9,3,6,9,12.4],CEKICI=[-4.6,-2,2.5]/* çekicinin gövdesi; uzayan dorsenin bojisi de bu izden geçer */;
function kur(){ANA=RS;TAKIP={1:[],'-1':[]};IZ=new Map();const n=NS;SAG=new Float32Array(n);SOL=new Float32Array(n);
 const yaz=(x0,z0,th,i,y,N)=>{const s=Math.sin(th),c=Math.cos(th);const ka=Math.floor((x0+s*5.75)/10)*100003+Math.floor((z0+c*5.75)/10);let kl=IZ.get(ka);if(!kl)IZ.set(ka,kl=[]);kl.push(x0,z0,s,c,N[0],N[N.length-1]);for(const z of N)for(const w of[-YARI,YARI]){const x=x0+s*z+c*w,zz=z0+c*z-s*w;let bi=i,bd=1e18;for(let k=i-y*12;k!==i+y*4;k+=y){if(k<1||k>n-2)continue;const d=(RS[k].x-x)**2+(RS[k].z-zz)**2;if(d<bd){bd=d;bi=k}}
   const a=RS[bi-1],b=RS[bi+1];if(!a||!b)continue;const tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;const off=((x-RS[bi].x)*-tz+(zz-RS[bi].z)*tx)/l;if(off>SAG[bi])SAG[bi]=off;if(-off>SOL[bi])SOL[bi]=-off}};
 const WB=TRUCKP.wb,MS=TRUCKP.steer,ds=ROADLEN/(n-1),ileri=Math.max(1,Math.round(11/ds));
 for(const y of[1,-1]){
  /* 1) şerit çizgisini tam izleyen sürücü */let i=y>0?1:n-2;const p0=sideAt(i,y*LANE),q0=sideAt(i+y,y*LANE);const th0=Math.atan2(p0.x-q0.x,p0.z-q0.z);let th=th0,ox=p0.x,oz=p0.z;
  const cek=(x,z)=>{const ax=ox+Math.sin(th)*L,az=oz+Math.cos(th)*L;th=Math.atan2(ax-x,az-z);ox=x;oz=z};
  for(;i>0&&i<n-1;i+=y){const p=sideAt(i,y*LANE);cek(p.x,p.z);yaz(ox,oz,th,i,y,NOKTA)}
  /* 2) şerit takip (surucu.js): 11 m ilerideki noktaya bakar, dar virajı içten keser */i=y>0?1:n-2;let x=p0.x,z=p0.z,h=th0;th=th0;ox=x;oz=z;
  for(let adim=0;adim<n*3&&i>0&&i<n-1;adim++){const d=i+y*ileri;if(d<1||d>n-2)break;const q=sideAt(d,y*LANE),dx=q.x-x,dz=q.z-z,l=Math.hypot(dx,dz)||1,fx=-Math.sin(h),fz=-Math.cos(h);
   const st=Math.max(-MS,Math.min(MS,Math.atan(2*WB*-(fx*dz-fz*dx)/l/l)));h+=Math.tan(st)/WB*ds;x-=Math.sin(h)*ds;z-=Math.cos(h)*ds;cek(x,z);yaz(x,z,th,i,y,NOKTA);yaz(x,z,h,i,y,CEKICI);
   TAKIP[y].push([x,z,i,h]);let bd=1e18,bi=i;for(let k=i;k!==i+y*5&&k>0&&k<n-1;k+=y){const e=(RS[k].x-x)**2+(RS[k].z-z)**2;if(e<bd){bd=e;bi=k}}i=bi}}
 /* yayıp yumuşat: korkuluk çizgisi kırılmasın; ortalama, yayılan en büyüğün altına inmez */const m=6;const yum=A=>{const E=new Float32Array(n),O=new Float32Array(n);for(let i=0;i<n;i++){let e=0;for(let k=Math.max(0,i-2*m);k<=Math.min(n-1,i+2*m);k++)if(A[k]>e)e=A[k];E[i]=e}
  for(let i=0;i<n;i++){let t=0,c=0;for(let k=Math.max(0,i-2*m);k<=Math.min(n-1,i+2*m);k++){t+=E[k];c++}O[i]=Math.max(A[i],t/c)}return O};SAG=yum(SAG);SOL=yum(SOL)}
/* nokta, dorsenin geçtiği alanın içinde mi (1,3 m payla; PAY bundan büyük olmalı, yoksa dışa alınan korkuluk da silinir) */
function ustunde(x,z){if(ANA!==RS)kur();const cx=Math.floor(x/10),cz=Math.floor(z/10),P=1.3;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=IZ.get((cx+a)*100003+cz+b);if(!l)continue;
 for(let k=0;k<l.length;k+=6){const dx=x-l[k],dz=z-l[k+1],boy=dx*l[k+2]+dz*l[k+3];if(boy<l[k+4]-P||boy>l[k+5]+P)continue;if(Math.abs(dx*l[k+3]-dz*l[k+2])<YARI+P)return true}}return false}
window.supurmeUstunde=ustunde;window.supurmeIz=()=>{if(ANA!==RS)kur();return TAKIP};
window.supurme=(i,s)=>{if(ANA!==RS)kur();return (s>0?SAG:SOL)[i]||0};
/* yol kenarı nesnesinin eksenden uzaklığı: normalde `en`, süpürülen yerde payıyla dışarı */
window.kenarUzak=(i,s,en)=>Math.max(en,supurme(i,s)+PAY);
/* o uzaklık yola geri katlanmıyor mu: firketenin iç göbeğinde yarıçaptan uzağa gidilirse nokta yolun öbür koluna düşer; oraya dikme, korkuluk konmaz */
window.kenarSigar=(i,s,en)=>{const u=kenarUzak(i,s,en);const p=sideAt(i,s*u);if(ustunde(p.x,p.z))return false;if(u<=en+.05)return true;for(let k=Math.max(1,i-60);k<=Math.min(NS-2,i+60);k++)if(Math.hypot(RS[k].x-p.x,RS[k].z-p.z)<u-.35)return false;return true};
})();
