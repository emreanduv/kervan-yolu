/* Kervan Yolu · KATMANLI SİS (Emre, 14 Aralık 2026; kaynak: Emre'nin Sapanca fotoğrafları: sis yamacın orta kotunda yatay bir şerit,
   ağaç tepeleri üstte kayboluyor; vadiler sabah beyaz). Mesafe sisinin üstüne yüksekliğe bağlı ikinci bir sis katmanı:
   - Sis vadide yoğun, yukarı çıktıkça incelir (üstel). Katmanın tabanı rotanın alçak kesimlerine göre (vadi tabanı + 12 m).
   - Kamera katmanın içindeyse uzak her şey sise gömülür; üstündeyse aşağıdaki vadiler beyaz bir şerit olarak görünür.
   - Gücü saate ve havaya göre: sabah belirgin, akşam ve gece orta, öğlen hafif pus; Karadeniz'de (fog:1) daha yoğun, yağmurda artar.
   Bütün sisli malzemelere tek yerden eklenir (Material.prototype.onBeforeCompile): yeni gelen modeller de kendiliğinden alır.
   Kendi onBeforeCompile'ı olan malzemelerde (gorsel.js arazi/asfalt) önce onlarınki, sonra sis çalışır. Gölgelendirici önbellek anahtarı korunur. */
(function(){
'use strict';
const U={sisTaban:{value:-1e4},sisKalin:{value:32},sisGuc:{value:0},sisMesafe:{value:300},sisRenk:{value:new THREE.Color(.84,.86,.88)}};
function yama(s){
 if(!s||!s.vertexShader||s.vertexShader.indexOf('#include <fog_vertex>')<0||s.vertexShader.indexOf('#include <begin_vertex>')<0||s.fragmentShader.indexOf('#include <fog_fragment>')<0)return;
 if(s.fragmentShader.indexOf('sisTaban')>=0)return;
 for(const k in U)s.uniforms[k]=U[k];
 s.vertexShader=s.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\nvarying vec3 sisWp;')
  .replace('#include <fog_vertex>','#include <fog_vertex>\n{vec4 sw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nsw=instanceMatrix*sw;\n#endif\nsisWp=(modelMatrix*sw).xyz;}');
 s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nvarying vec3 sisWp;uniform float sisTaban,sisKalin,sisGuc,sisMesafe;uniform vec3 sisRenk;')
  .replace('#include <fog_fragment>',`#include <fog_fragment>
#ifdef USE_FOG
 if(sisGuc>.001){float d=distance(cameraPosition,sisWp);
  float k1=exp(-max(0.,sisWp.y-sisTaban)/sisKalin),k2=exp(-max(0.,cameraPosition.y-sisTaban)/sisKalin);
  float a=sisGuc*(1.-exp(-d/sisMesafe*(.25*k2+.75*k1)*2.6));gl_FragColor.rgb=mix(gl_FragColor.rgb,sisRenk,clamp(a,0.,.96));}
#endif`)}
/* her malzemenin onBeforeCompile'ı: kendi işlevi + sis */
const P=THREE.Material.prototype;const ESKI=P.onBeforeCompile;
Object.defineProperty(P,'onBeforeCompile',{configurable:true,
 get(){const own=this._sisOBC;if(!own){if(!P._sisTek){const f=function(s,r){yama(s)};f.toString=()=>'sis1';P._sisTek=f}return P._sisTek}
  if(!this._sisSar||this._sisSar._own!==own){const f=function(s,r){own.call(this,s,r);yama(s)};f._own=own;f.toString=()=>own.toString()+'|sis1';this._sisSar=f}return this._sisSar},
 set(v){this._sisOBC=(v===ESKI)?null:v;this._sisSar=null}});
/* rota: vadi tabanı = yol yüksekliğinin alt %12'si */
function tabanHesapla(){try{if(typeof RY==='undefined'||!RY||!RY.length)return;const a=Array.from(RY).filter(v=>v>2).sort((x,y)=>x-y);if(!a.length)return;
 const q=a[Math.floor(a.length*.12)];U.sisTaban.value=q+12}catch(e){}}
const GUC={sabah:.85,ogle:.16,aksam:.36,gece:.4};
function guncelle(k){try{let g=GUC[k]!=null?GUC[k]:.2;const R=RG();if(R&&R.fog)g*=1.45;if(typeof rainOn!=='undefined'&&rainOn)g=Math.max(g,.55);U.sisGuc.value=Math.min(.9,g);
 const fc=scene.fog&&scene.fog.color;if(fc){U.sisRenk.value.copy(fc).lerp(new THREE.Color(k==='gece'?0x1d232c:0xdfe4e8),.35)}}catch(e){}}
if(typeof setTOD==='function'){const _st=setTOD;setTOD=function(k){_st(k);guncelle(k)}}
if(typeof buildRegion==='function'){const _br=buildRegion;buildRegion=function(r){_br(r);tabanHesapla();guncelle(typeof CUR_TOD!=='undefined'?CUR_TOD:'aksam')}}
window.SIS={U,guncelle,tabanHesapla};
})();
