/* Kervan Yolu · YOL KENARI MODEL SETİ (15 Aralık 2026; Emre'nin sırası: tır ve dorse modeli → sesler → yol kenarı model seti).
   Yolda her an göze giren üç parça kutu olmaktan çıkar:
   1) Yol kenar dikmesi: cam elyaf takviyeli polyester, ≈1,3 m boy, ≈10 cm en, beyaz gövde, yuvarlatılmış kesit. Gelen trafiğe bakan yüzde
      kırmızı, öbür yüzde beyaz reflektör (eskiden her yana aynı turuncu küp). Korkuluk olan yerde dikme konmaz (reflektör korkulukta).
   2) Trafik levhası direği: galvaniz boru, kapak, iki kelepçe; levhanın arkası galvaniz sac (eskiden levha iki yüzlü çiziliyordu, arkadan da
      hız levhası okunuyordu). Daire levhanın arkası daire, dörtgeninki dörtgen. `levhaDirek()` her levhada kullanılır.
   3) Kasaba içi aydınlatma: KENT kesimlerinde (gerçek binaların olduğu yerler), düz kesimde tek yanda ≈36 m arayla tek kollu galvaniz direk ve
      LED armatür; akşam ve gece yanar, altındaki asfaltta ışık havuzu. Direk ince (<0,22 m) ve kol 8 m'nin üstünde (yol zarfı 7,8 m).
   Hepsi InstancedMesh. Gövde ve direk `ince` (kati.js zemine oturtur); reflektör, kol ve armatür yalnız `gecirgen` (ince olsalar
   zemineOturt onları tek başına yere indirirdi). Hiçbiri katı ızgaraya girmez, kenar/zarf kuralları bozulmaz, tır takılmaz. Görünürlük parça parça. */
(function(){
'use strict';
let KUR=[];
const temizle=()=>{for(const o of KUR){if(o.parent)o.parent.remove(o);if(o.geometry)o.geometry.dispose()}KUR=[]};
const GALV=new THREE.MeshPhongMaterial({color:0xaab2b8,specular:0x9aa4ac,shininess:70});
const BEYAZ=new THREE.MeshLambertMaterial({color:0xf3f3ee});
const REF_K=new THREE.MeshBasicMaterial({color:0xd8141a});
const REF_B=new THREE.MeshBasicMaterial({color:0xf2f2ea});

/* ---------- 1) Dikme ---------- */
function dikmeGeo(){/* kesit: yola bakan yüz 10 cm, derinlik 6 cm, köşeler yuvarlak; üstü eğik kesik */
 const w=.05,d=.03,r=.012,s=new THREE.Shape();
 s.moveTo(-w+r,-d);s.lineTo(w-r,-d);s.quadraticCurveTo(w,-d,w,-d+r);s.lineTo(w*.86,d-r);s.quadraticCurveTo(w*.84,d,w*.84-r,d);s.lineTo(-w*.84+r,d);s.quadraticCurveTo(-w*.84,d,-w*.86,d-r);s.lineTo(-w,-d+r);s.quadraticCurveTo(-w,-d,-w+r,-d);
 const g=new THREE.ExtrudeGeometry(s,{depth:1.22,bevelEnabled:false,curveSegments:3});g.rotateX(-Math.PI/2);/* boy +y; kesit x (yol boyu değil, yana) */
 /* üst uç: yola bakan yüzden arkaya doğru 3 cm eğim */const p=g.attributes.position;for(let k=0;k<p.count;k++){if(p.getY(k)>1.2)p.setY(k,1.22-.03*((p.getZ(k)+d)/(2*d)))}
 g.computeVertexNormals();return g}
function refGeo(z){const g=new THREE.PlaneGeometry(.07,.16);if(z<0)g.rotateY(Math.PI);g.translate(0,1.02,z);return g}
function dikmeler(){const n=Math.ceil(NS/4)*2+4;const gov=new THREE.InstancedMesh(dikmeGeo(),BEYAZ,n),rk=new THREE.InstancedMesh(refGeo(-.0315),REF_K,n),rb=new THREE.InstancedMesh(refGeo(.0315),REF_B,n);
 /* korkuluk olan kesim ve yan */const kork=new Set();if(window.KORKULUK)for(const o of KORKULUK.liste())if(o.userData.i0!=null&&o.userData.yan)for(let i=o.userData.i0;i<=o.userData.i1;i++)kork.add(o.userData.yan*1e6+i);
 const dm=new THREE.Object3D();let c=0;const cift=RG().cift;
 for(let i=4;i<NS-4;i+=4){if(yardMask(RS[i].x,RS[i].z)>.1||siteMask(RS[i].x,RS[i].z)>.1)continue;const a=RS[i-1],b=RS[i+1];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  for(const s of(cift?[1]:[1,-1])){if(c>=n)break;if(kork.has(s*1e6+i))continue;const U=kenarUzak(i,s,5.6),x=RS[i].x-tz*s*U,z=RS[i].z+tx*s*U;/* firketede yolun öbür koluna düşmesin */if(!kenarSigar(i,s,5.6))continue;
   /* +s yanında trafik artan i yönünde gider: kırmızı yüz (yerel -z) gelen trafiğe, yani -t'ye bakar */dm.position.set(x,getH(x,z),z);dm.rotation.set(0,Math.atan2(tx,tz)+(s>0?0:Math.PI),0);dm.updateMatrix();
   gov.setMatrixAt(c,dm.matrix);rk.setMatrixAt(c,dm.matrix);rb.setMatrixAt(c,dm.matrix);c++}}
 gov.castShadow=true;for(const m of[gov,rk,rb]){m.count=c;m.userData.dikme=1;/* uzun yük geçerken sökülür (uzun-dorse.js) */if(m===gov)m.userData.ince=1;m.userData.gecirgen=1;m.userData.yolKenari=1;m.frustumCulled=false;m.instanceMatrix.needsUpdate=true;scene.add(m);
  /* parça parça çizim (js/parca.js): uzaktaki dikme çizilmez */for(const p of(window.PARCACIZ?PARCACIZ.bol(m,{gor:500}):[m]))KUR.push(p)}return c}
/* eski kutu dikmeleri (buildRegion içinde kurulan .18×1×.18 kutu + turuncu küp) sahneden kalkar */
function eskiDikmeKaldir(){const sil=[];scene.traverse(o=>{if(!o.isInstancedMesh||!o.geometry||!o.geometry.parameters)return;const q=o.geometry.parameters;
 if((q.width===.18&&q.height===1&&q.depth===.18&&o.userData.ince)||(q.width===.2&&q.height===.14&&q.depth===.2&&o.material&&o.material.isMeshBasicMaterial))sil.push(o)});for(const o of sil)o.parent.remove(o);return sil.length}

/* ---------- 2) Levha direği ---------- */
/* g: levha grubu (yerel +z yola bakar), y: levhanın alt kenarı, w,h: levha ölçüsü, pn: levhanın yüzü (düzlem), daire: yuvarlak levha */
function levhaDirek(g,y,w,h,pn,daire){
 const boy=y+h-.08;const boru=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,boy,12),GALV);boru.position.set(0,boy/2,-.05);boru.castShadow=true;g.add(boru);
 const kap=new THREE.Mesh(new THREE.SphereGeometry(.04,10,6,0,Math.PI*2,0,Math.PI/2),GALV);kap.position.set(0,boy,-.05);g.add(kap);
 for(const k of[.22,.78]){const kel=new THREE.Mesh(new THREE.BoxGeometry(Math.min(.42,w*.5),.045,.05),GALV);kel.position.set(0,y+h*k,-.03);g.add(kel)}
 const arka=daire?new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,.018,40),GALV):new THREE.Mesh(new THREE.BoxGeometry(w,h,.018),GALV);
 if(daire)arka.rotation.x=Math.PI/2;arka.position.set(pn.position.x,pn.position.y,pn.position.z-.012);arka.castShadow=true;g.add(arka);
 if(pn.material){pn.material.side=THREE.FrontSide;pn.material.needsUpdate=true}
 g.traverse(o=>{if(o.isMesh)o.userData.levha=1});return g}

/* ---------- 3) Kasaba içi aydınlatma ---------- */
let LAMBA=null;
function havuzDoku(){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');const gr=q.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,226,170,.85)');gr.addColorStop(.45,'rgba(255,214,150,.35)');gr.addColorStop(1,'rgba(255,200,130,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);return t}
function lambalar(){if(typeof KENT==='undefined'||!KENT)return 0;
 const yerler=[];const ds=ROADLEN/(NS-1),ad=Math.max(4,Math.round(36/ds));let son=-999;
 for(let i=20;i<NS-20;i++){if(!KENT[i]||i-son<ad)continue;if(yardMask(RS[i].x,RS[i].z)>.1||siteMask(RS[i].x,RS[i].z)>.1)continue;
  /* yalnız düz kesim: ±30 m'de yön değişimi < 9° (virajda uzun kanat süpürür) */const a=RS[Math.max(0,i-12)],b=RS[i],c=RS[Math.min(NS-1,i+12)];if(Math.abs(angDiff(Math.atan2(c.x-b.x,c.z-b.z),Math.atan2(b.x-a.x,b.z-a.z)))>.16)continue;
  if(typeof otoyolda==='function'&&otoyolda(i,30))continue;yerler.push(i);son=i}
 const n=yerler.length;if(!n)return 0;
 const H=8.6,KOL=2.4,UZ=6.2;const direk=new THREE.CylinderGeometry(.055,.085,H,10);direk.translate(0,H/2,0);
 const kolE=new THREE.CatmullRomCurve3([new THREE.Vector3(0,H-.35,0),new THREE.Vector3(0,H+.05,.5),new THREE.Vector3(0,H+.2,KOL)]);const kol=new THREE.TubeGeometry(kolE,10,.035,6,false);
 const bas=new THREE.BoxGeometry(.32,.09,.62);bas.translate(0,H+.12,KOL+.22);const isik=new THREE.PlaneGeometry(.26,.5);isik.rotateX(Math.PI/2);isik.translate(0,H+.07,KOL+.24);
 const hv=new THREE.PlaneGeometry(15,15);hv.rotateX(-Math.PI/2);
 const HM=new THREE.MeshBasicMaterial({color:0x2a2c2e});const IM=new THREE.MeshBasicMaterial({color:0x4a4d50});
 const PM=new THREE.MeshBasicMaterial({map:havuzDoku(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
 const mD=new THREE.InstancedMesh(direk,GALV,n),mK=new THREE.InstancedMesh(kol,GALV,n),mB=new THREE.InstancedMesh(bas,HM,n),mI=new THREE.InstancedMesh(isik,IM,n),mP=new THREE.InstancedMesh(hv,PM,n);
 const dm=new THREE.Object3D(),pm=new THREE.Object3D();let k=0;const YER=[];
 for(const i of yerler){const s=(i>>4)&1&&!RG().cift?-1:1;/* bölünmüş yolda sağ yan; tek yolda kesimden kesime yan değişir */const a=RS[i-1],b=RS[i+1];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  const x=RS[i].x-tz*s*UZ,z=RS[i].z+tx*s*UZ;dm.position.set(x,getH(x,z),z);/* kol yola uzanır: yerel +z yol eksenine */dm.rotation.set(0,Math.atan2(tz*s,-tx*s),0);dm.updateMatrix();
  for(const m of[mD,mK,mB,mI])m.setMatrixAt(k,dm.matrix);const hx=RS[i].x-tz*s*(UZ-KOL-.22),hz=RS[i].z+tx*s*(UZ-KOL-.22);pm.position.set(hx,getH(hx,hz)+.04,hz);YER.push(hx,getH(hx,hz)+.04,hz);pm.updateMatrix();mP.setMatrixAt(k,pm.matrix);k++}
 mD.castShadow=mK.castShadow=true;LAMBA={IM,PM,yan:false,yer:YER/* ıslak yansıma (js/islak-yansima.js): armatürün altındaki asfalt */};const L0=LAMBA;
 for(const m of[mD,mK,mB,mI,mP]){m.count=k;if(m===mD)m.userData.ince=1;if(m!==mP)m.userData.dikme=1;/* uzun yükün geçtiği lamba da sökülür */m.userData.gecirgen=1;m.userData.yolKenari=1;m.frustumCulled=false;m.instanceMatrix.needsUpdate=true;scene.add(m);
  /* parça parça çizim (js/parca.js); ışık havuzu yalnız akşam ve gece */const kosul=m===mP?()=>L0.yan:null;if(m===mP)m.visible=false;
  for(const p of(window.PARCACIZ?PARCACIZ.bol(m,{gor:700,n:32,pay:25,kosul}):[m]))KUR.push(p)}
 todUygula();return k}
function todUygula(){if(!LAMBA)return;const t=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle',yan=t==='gece'||t==='aksam';LAMBA.IM.color.setHex(yan?0xfff1c8:0x4a4d50);LAMBA.yan=yan;LAMBA.PM.opacity=t==='gece'?1:.55;
 /* PARCA yoksa (eski yol) havuzlar doğrudan */for(const o of KUR)if(o.material===LAMBA.PM&&!o.userData.parca)o.visible=yan}

function kur(){temizle();LAMBA=null;const e=eskiDikmeKaldir();const d=dikmeler();const l=lambalar();window.YOLKENARI.son={eskiKalkan:e,dikme:d,lamba:l}}
window.levhaDirek=levhaDirek;
window.YOLKENARI={kur,liste:()=>KUR,son:null,lamba:()=>LAMBA};
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.log('yolkenari',e)}};
if(typeof setTOD==='function'){const _t=setTOD;setTOD=function(k){_t(k);try{todUygula()}catch(e){}}}
})();
