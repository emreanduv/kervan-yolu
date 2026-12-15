/* Kervan Yolu · TIR ÇEKİCİSİ MODELİ (Emre, 11 Aralık 2026: "oha baya güzel görünüyor bravo").
   Çekicinin gövdesi kutulardan değil Blender modelinden gelir: araclar/tir/tir.py → www/model/tir.glb
   (markasız kendi tasarımımız; ölçüler buildTruck ile birebir: kabin z −5,36..−2,95, ön dingil −4,1, tandem −0,6 / 0,75, teker 0,56).
   Model yüklenirse eski kutu gövde gizlenir; tekerlekler oyunun kendi teker gruplarına (dönme, direksiyon, zincir) takılır.
   Kalanlar: sinyaller (sinyal yakma), tepe lambaları ve kornalar (tir.js), farların ışığı, yan levhalar, plakalar,
   oyunun gerçek yansıyan aynaları (kabin.js; modelin aynaları o varken gizlenir) ve kabin içi (kabin.js).
   Kabin içindeyken modelin camları gizlenir (kabin.js'in kendi ön camı var). file:// denetimlerinde model yüklenmez, eski gövde kalır. */
(function(){
const URL_='model/tir.glb?v=1';
let M=null;
function gizle(t,g){const kal=new Set();
 for(const a of[t.sig&&t.sig.L,t.sig&&t.sig.R])for(const m of a||[])kal.add(m);
 for(const o of[...g.children]){if(!o.isMesh||kal.has(o))continue;const ty=o.geometry&&o.geometry.type;
  if(ty==='PlaneGeometry'){// plakalar ve yan levhalar kalır, yeni gövdeye göre yerleşir
   const p=o.geometry.parameters;if(Math.abs(p.width-.52)<.01&&o.position.z<-5)o.position.z=-5.645;
   if(Math.abs(p.width-1.9)<.01){o.position.y=2.0;o.position.z=-4.15;o.scale.setScalar(.8)}continue}
  if(ty!=='BoxGeometry'&&ty!=='CylinderGeometry'&&ty!=='ExtrudeGeometry')continue;
  // tir.js'in tavan parçaları (tepe lambası, korna) kalır
  if(o.position.y>4.55&&Math.abs(o.position.z+4.4)<.5&&(Math.abs(Math.abs(o.position.x)-1.02)<.05||Math.abs(Math.abs(o.position.x)-.42)<.05))continue;
  o.visible=false;o.userData.eskiGovde=1}}
function tekerTak(t,tek){const hepsi=[...t.F,...t.W],zin=new Set(t.chains||[]);
 for(const w of hepsi){let en=null,d=1e9;for(const k of tek){const e=Math.abs(k.position.x-w.g.position.x)+Math.abs(k.position.z-w.g.position.z);if(e<d){d=e;en=k}}
  if(!en||d>.3)continue;for(const c of w.g.children)if(!zin.has(c))c.visible=false;en.position.set(0,0,0);w.g.add(en)}}
function kur(t,sahne){const tek=[];let gov=null,cam=null,ayna=null;
 sahne.traverse(o=>{if(/^teker/.test(o.name))tek.push(o);if(o.name==='govde')gov=o;if(o.name==='camlar')cam=o;if(o.name==='aynalar')ayna=o;
  if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const m=o.material;if(!m)return;m.side=THREE.FrontSide;
  if(m.name==='cam'){m.transparent=true;m.opacity=.68;m.depthWrite=false;m.roughness=.05;m.metalness=.6;o.castShadow=false}
  if(m.name==='boya'){m.envMapIntensity=1.1;window.TIR_BOYA=m;if(window.GARAJ)GARAJ.boyaUygula()}});
 if(!gov)return;// acil görev/otomobil modunda tır gövdesi acil.js'in GOVDE kabında gizlenir: model de o kaba girer
 const kap=(window.ACIL&&ACIL.govde&&ACIL.govde())||t.g;gizle(t,kap);for(const o of[gov,cam,ayna])if(o)kap.add(o);tekerTak(t,tek);
 if(ayna)ayna.visible=false;// oyunda gerçek yansıyan aynalar kabin.js'ten (model aynaları yalnız tanıtım görüntüsünde)
 M={gov,cam,ayna};if(typeof katiSifirla2==='function')katiSifirla2()}
function yukle(t){if(!t||!THREE.GLTFLoader||location.protocol==='file:')return;
 new THREE.GLTFLoader().load(URL_,gl=>{try{kur(t,gl.scene)}catch(e){console.warn('tir-model.js',e)}},undefined,()=>{})}
const _sv=setupVehicles;setupVehicles=function(){_sv.apply(this,arguments);try{yukle(truck)}catch(e){console.warn('tir-model.js',e)}};
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{
 if(M&&M.cam&&truck){const ic=truck.cab&&truck.cab.g&&truck.cab.g.visible;M.cam.visible=!ic}}catch(e){}return r}});
window.TIRMODEL={hazir:()=>!!M};
})();
