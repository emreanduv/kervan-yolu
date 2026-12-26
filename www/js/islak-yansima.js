/* Kervan Yolu · ISLAK ASFALTTA IŞIK YANSIMASI (Emre'nin İstanbul yağmurlu akşam karesi, 25 Aralık 2026; referans defteri 6. bölüm).
   Yağmurda asfalt ayna gibi olur: her ışık kaynağının altında, kameraya doğru uzanan ince parlak bir şerit.
   - Karşı ve önündeki trafiğin farları (beyaz) ve stop lambaları (kırmızı; frende parlar), refakat araçları, dorsenin stop lambaları.
   - Kasaba aydınlatma armatürleri (js/yolkenari.js LAMBA.yer): akşam ve gece sarı, uzun şerit (ışık 8,6 m yukarıda).
   - Şiddet ıslaklığa bağlı (yağmur başlayınca birkaç saniyede gelir, durunca kurur) ve günün saatine (gündüz soluk, gece tam).
   - Tek InstancedMesh, toplamalı karışım, gölge yok, katı değil; Grafik Düşük'te kapalı. Yansıma kameraya göre her karede döner. */
(function(){
const N=192;let IM=null,ISL=0;
/* veri dokusu (tuval değil): satır 0 kameraya doğru uç, son satır ışığın dibi (DataTexture'da v=0 ilk satır) */
function doku(){const W=64,H=256,d=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++){const t=1-y/(H-1);/* t=0 ışığın dibi, t=1 kameraya doğru uç */const boy=Math.pow(1-t,1.15)*(.8+.2*Math.min(1,t*9));const dalga=.82+.18*Math.sin(t*61+Math.sin(t*23)*2);
  for(let x=0;x<W;x++){const u=Math.abs(x-(W-1)/2)/((W-1)/2);const en=Math.exp(-u*u*(4.5+t*3)),i=(y*W+x)*4;const a=Math.min(1,en*boy*dalga);d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.round(255*a)}}
 const T=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;return T}
function kur(){if(IM)return;const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);g.translate(0,0,.5);/* yerel +z: kameraya doğru */
 const m=new THREE.MeshBasicMaterial({map:doku(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-9,toneMapped:false,fog:false});/* sis yansımayı karartmasın; uzaklıkla sönüş ekle()'de */
 IM=new THREE.InstancedMesh(g,m,N);IM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);IM.count=0;IM.frustumCulled=false;IM.renderOrder=3;
 IM.userData.gecirgen=1;IM.userData.dinamik=1;IM.castShadow=IM.receiveShadow=false;scene.add(IM)}
const _o=new THREE.Object3D(),_v=new THREE.Vector3(),_c=new THREE.Color();let k=0;
function ekle(x,y,z,en,uz,renk,guc){if(k>=N||guc<.02)return;const dx=camera.position.x-x,dz=camera.position.z-z,dd=Math.hypot(dx,dz);if(dd>170||dd<1.5)return;
 const L=Math.min(uz*(1+dd/45),dd*.85);_o.position.set(x,y,z);_o.rotation.set(0,Math.atan2(dx,dz),0);_o.scale.set(en*(1+dd/120),1,L);_o.updateMatrix();IM.setMatrixAt(k,_o.matrix);
 const yak=Math.min(1,(170-dd)/40);_c.setHex(renk).multiplyScalar(guc*yak);IM.setColorAt(k,_c);k++}
function arac(c,fo,to,yer){const g=c.g;if(!g||!g.visible)return;g.updateMatrixWorld();
 const br=c.brake?1.6:1;
 for(const h of(c.H||[])){h.getWorldPosition(_v);ekle(_v.x,yer(_v),_v.z,.6,7,0xfff0d2,fo*1.9)}
 for(const t of(c.T||[])){t.getWorldPosition(_v);ekle(_v.x,yer(_v),_v.z,.5,5.5,0xff2a14,to*br*1.7)}}
addEventListener('load',()=>{if(!window.EXT)return;const _s=EXT.step;EXT.step=function(dt,run){const r=_s?_s(dt,run):undefined;try{
  const dus=window.GRAFIK&&GRAFIK.seviye()==='dus';const w=!!(G&&G.rain)&&!dus;ISL+=((w?1:0)-ISL)*Math.min(1,dt*(w?.5:.25));
  if(ISL<.01||typeof phase==='undefined'||phase==='menu'){if(IM){IM.visible=false;IM.count=0}return r}
  kur();IM.visible=true;k=0;const t=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle',gece=t==='gece',ak=t==='aksam';
  const fo=ISL*(gece?1:ak?.75:.22),to=ISL*(gece?.85:ak?.6:.16);
  const yer=v=>getH(v.x,v.z)+.25;/* sürüş yüzeyi getH+0,2 (tır tekerleği orada) */
  for(const c of TRAF)if(c.on)arac(c,fo,to,yer);
  for(const c of[typeof ESC!=='undefined'?ESC:null,typeof ESC2!=='undefined'?ESC2:null,typeof POL!=='undefined'?POL:null])if(c)arac(c,fo,to,yer);
  if(typeof trailer!=='undefined'&&trailer&&trailer.g.visible&&trailer.bog){trailer.bog.updateMatrixWorld();const br=(typeof inp!=='undefined'&&inp.brake)?1.7:1;
   for(const s of[1,-1]){_v.set(s*.95,.95,1.95).applyMatrix4(trailer.bog.matrixWorld);ekle(_v.x,yer(_v),_v.z,.55,5,0xff2a14,to*br*1.7)}}
  if(window.LAMBA_YANSI!==false){const L=window.YOLKENARI&&YOLKENARI.lamba&&YOLKENARI.lamba();if(L&&L.yan&&L.yer){const lg=ISL*(gece?1:.7);
   for(let i=0;i<L.yer.length&&k<N;i+=3)ekle(L.yer[i],L.yer[i+1]+.21,L.yer[i+2],1.4,12,0xffc46e,lg*1.6)}}
  IM.count=k;IM.instanceMatrix.needsUpdate=true;if(IM.instanceColor)IM.instanceColor.needsUpdate=true;
 }catch(e){}return r}});
window.ISLAK={islak:()=>ISL,adet:()=>IM?IM.count:0,im:()=>IM};
})();
