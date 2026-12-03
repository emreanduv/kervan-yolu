/* Kervan Yolu · DUVAR YAZILARI VE CAMİ PANKARTLARI (Emre, 3 Aralık 2026: "bazı binalara 'Şehitler ölmez, vatan bölünmez' tarzı yazılar,
   camilere de 'İçki bütün kötülüklerin anasıdır' gibi").
   Türkiye'de yol boyunca gerçekte görülen şeyler: köy evinin yola bakan duvarına boyayla yazılmış sözler ve cami duvarına asılmış bez pankart.
   Duvar yazıları: halkın gerçekte yazdığı bilinen sözler (uydurma slogan yok). Cami pankartları: Türkiye'de camilerde yaygın kullanılan,
   kaynağı belli hadis meâlleri, kelimesi kelimesine; değiştirilmez, yenisi uydurulmaz:
     "İçki bütün kötülüklerin anasıdır" (Nesâî, Eşribe 44), "Temizlik imanın yarısıdır" (Müslim, Tahâret 1),
     "Cennet annelerin ayakları altındadır" (Nesâî, Cihâd 6 meâli).
   Saygı kuralı: pankart cami duvarında durağan bir yazıdır; etkileşim, hasar yok. Tek yer: bu dosya; bölge kurulunca (buildRegion sarmalayıcısı, kati.js'den önce). */
(function(){
'use strict';
const DUVAR={tr:[['ŞEHİTLER ÖLMEZ','VATAN BÖLÜNMEZ'],['NE MUTLU TÜRKÜM','DİYENE'],['HER ŞEY','VATAN İÇİN'],['VATAN SANA','CANIMIZ FEDA']],
 en:[['MARTYRS NEVER DIE','THE HOMELAND','IS INDIVISIBLE'],['HOW HAPPY IS','ONE WHO SAYS','I AM A TURK'],['EVERYTHING','FOR THE HOMELAND'],['HOMELAND, OUR LIVES','ARE YOURS']]};
const PANKART={tr:['İçki bütün kötülüklerin anasıdır','Temizlik imanın yarısıdır','Cennet annelerin ayakları altındadır'],
 en:['Alcohol is the mother of all evils','Cleanliness is half of faith','Paradise lies beneath the feet of mothers']};
let KUR=[];const DOKU={};
const yIdx=(x,z)=>{let bi=0,bd=1e18;for(let i=0;i<NS;i+=4){const d=(RS[i].x-x)**2+(RS[i].z-z)**2;if(d<bd){bd=d;bi=i}}return bi};
function duvarDoku(k){const key='d'+k+L;if(DOKU[key])return DOKU[key];const sat=(L==='tr'?DUVAR.tr:DUVAR.en)[k];
 return DOKU[key]=ctex(512,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(240,236,226,.92)';q.fillRect(6,6,w-12,h-12);
  /* boyayla yazılmış: al harf, kenarda hafif taşma */q.fillStyle='#c4141c';q.textAlign='center';const fs=sat.length>2?60:78;q.font=`800 ${fs}px "Barlow Condensed",sans-serif`;
  let f2=fs;while(sat.some(t=>q.measureText(t).width>w-44)&&f2>36){f2-=2;q.font=`800 ${f2}px "Barlow Condensed",sans-serif`}const y0=h/2-(sat.length-1)*fs*.55+fs*.35;sat.forEach((t,i)=>{const yy=y0+i*fs*1.1;q.globalAlpha=.25;q.fillText(t,w/2+2,yy+2);q.globalAlpha=1;q.fillText(t,w/2,yy)})})}
function pankartDoku(k){const key='p'+k+L;if(DOKU[key])return DOKU[key];const t=(L==='tr'?PANKART.tr:PANKART.en)[k];
 return DOKU[key]=ctex(1024,200,(q,w,h)=>{q.fillStyle='#f6f3ea';q.fillRect(0,0,w,h);q.fillStyle='#1f6b3a';q.fillRect(0,0,w,14);q.fillRect(0,h-14,w,14);
  q.fillStyle='#174f2b';q.textAlign='center';let fs=104;q.font=`700 ${fs}px "Barlow Condensed",sans-serif`;while(q.measureText(t).width>w-60&&fs>40){fs-=2;q.font=`700 ${fs}px "Barlow Condensed",sans-serif`}q.fillText(t,w/2,h/2+fs*.34)})}
function levha(tex,W,H,x,y,z,ry,bez){const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:tex,transparent:!bez,side:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-2}));
 m.position.set(x,y,z);m.rotation.y=ry;m.userData.gecirgen=1;scene.add(m);KUR.push(m);return m}
function kur(){for(const m of KUR)scene.remove(m);KUR=[];if(typeof RS==='undefined'||!RS)return;
 /* 1) ev duvarları: yoldan 14–60 m'de, yola bakan yüzü en az 6 m olan evler; her 700 m'de en çok bir yazı */
 const sec=[];for(const b of(window.EVLER||[])){const [x,z,w,d,h,a]=b;if(h<3)continue;const rd=getRD(x,z);if(rd<14||rd>60)continue;
  const c=Math.cos(a),s=Math.sin(a);let en=null;for(const[nx,nz,yar,uz]of[[c,-s,w/2,d],[-c,s,w/2,d],[s,c,d/2,w],[-s,-c,d/2,w]]){if(uz<6)continue;const fx=x+nx*yar,fz=z+nz*yar;const r2=getRD(fx,fz);if(r2<rd-1&&(!en||r2<en.r))en={nx,nz,yar,uz,r:r2,fx,fz}}
  if(!en)continue;const yi=yIdx(x,z);if(sec.some(o=>Math.abs(o.yi-yi)*ROADLEN/(NS-1)<700))continue;sec.push({b,en,yi});if(sec.length>=8)break}
 for(const {b,en,yi} of sec){const [x,z,w,d,h]=b;const t=typeof taban==='function'?taban(b):[getH(x,z),getH(x,z)];const W=Math.min(9,en.uz*.8),H=W/2;const yy=t[1]+.02+Math.min(h-H/2-.2,Math.max(H/2+.4,h*.5));
  const m=levha(duvarDoku(Math.floor(hash2(yi,41)*4)%4),W,H,en.fx+en.nx*.06,yy,en.fz+en.nz*.06,Math.atan2(en.nx,en.nz));m.userData.parca=Math.floor(yi/500)*500}
 /* 2) cami pankartı: harimin yola en yakın yan duvarına (giriş revakının olduğu yüze değil), bez pankart */
 (window.CAMILER||[]).forEach((cm,ci)=>{if(cm.y==null)return;const {x,z,S,yaw,y,H}=cm;const c=Math.cos(yaw),s=Math.sin(yaw);
  let en=null;for(const[lx,lz]of[[1,0],[-1,0],[0,1]]){const nx=lx*c+lz*s,nz=-lx*s+lz*c;const fx=x+nx*S/2,fz=z+nz*S/2;const r=getRD(fx,fz);if(!en||r<en.r)en={nx,nz,fx,fz,r,lx,lz}}
  /* minare o köşedeyse pankart yüzün öbür yarısına kayar */let kay=0;if(cm.mk&&en.lx&&Math.sign(cm.mk[0])===en.lx)kay=S*.12;
  const W=Math.min(S*.62,9),Hh=W*.2;const tx=-en.nz,tz=en.nx;levha(pankartDoku(Math.floor(hash2(ci,77)*3)%3),W,Hh,en.fx+en.nx*.08+tx*kay,y+1+H*.32,en.fz+en.nz*.08+tz*kay,Math.atan2(en.nx,en.nz),1)})}
/* evler yolun parçalarıyla birlikte görünür/gizlenir (dunya.js parcaAdim): yazı da evinin parçasıyla */
if(typeof window.parcaAdim==='function'){const _pa=window.parcaAdim;window.parcaAdim=function(ti){_pa(ti);for(const m of KUR){const i0=m.userData.parca;if(i0==null)continue;const v=ti>i0-700&&ti<i0+1200;if(m.visible!==v)m.visible=v}}}
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('duvar',e)}};
window.DUVAR={kur,liste:()=>KUR};
})();
