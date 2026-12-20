/* Kervan Yolu · NASEL VE GÖBEK MODELİ (vitrin turu devamı, 20 Aralık 2026; render taramasında en kaba görüntü nasel kutusuydu).
   Rüzgâr türbininin makine dairesi ve göbek kabuğu kutulardan değil Blender modelinden gelir: araclar/nasel/nasel.py → www/model/nasel.glb
   (markasız kendi tasarımımız).
   - 'nasel': cam elyaf kabuk (kesitlerden örülmüş, önde ve arkada daralan, üst kenarları yuvarlak), panel derzleri, yanlarda panjurlar,
     tavanda servis kapağı ve pasif soğutucu, önde ana yatak flanşı ve cıvatalı mavi taşıma kapağı, arkada servis kapısı.
     Ölçüsü eski kutuyla birebir (3,9 × 3,9 × 10,4 m, taban y=0,2): katı cisim kutusu, bağlama bantları, taşıma kızağı, korkuluk ve logo değişmez.
   - 'burun': göbek kabuğu (spinner), üç kanat kökü yuvası; arka yüz z=+1,7, yuvalar z=-0,45'te +y'den 120° arayla (kanatlarla aynı sıra).
   Kullanım: NASELM.nasel(par,x,y,z,kurulu,yedek) ve NASELM.burun(par,x,y,z,yedek). Model hazırsa kopyası konur; değilse yedek() eski kutuyu
   kurar ve model gelince eskisi gizlenip model konur. 'kurulu' (kuledeki nasel): taşıma kapağı ve kulpu görünmez.
   file:// denetimlerinde model yüklenmez, eski kutular kalır. */
(function(){
const URL_='model/nasel.glb?v=1';
let N=null,B=null;const bekleyen=[];
function kopya(src,kurulu){const c=src.clone(true);c.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;
 if(kurulu&&o.material&&(o.material.name==='kapak'||o.material.name==='sari'))o.visible=false});return c}
function koy(ad,par,x,y,z,kurulu){const c=kopya(ad==='nasel'?N:B,kurulu);c.position.set(x,y,z);c.userData.naselModel=1;par.add(c);return c}
function kur(ad,par,x,y,z,kurulu,yedek){
 if(N&&B)return koy(ad,par,x,y,z,kurulu);
 const eski=yedek?[].concat(yedek()).filter(Boolean):[];bekleyen.push({ad,par,x,y,z,kurulu,eski});return null}
function yukle(){if(!window.THREE||!THREE.GLTFLoader||location.protocol==='file:')return;
 new THREE.GLTFLoader().load(URL_,gl=>{try{
  gl.scene.traverse(o=>{if(o.name==='nasel'&&!N)N=o;if(o.name==='burun'&&!B)B=o;if(o.isMesh&&o.material)o.material.side=THREE.FrontSide});
  if(!N||!B)return;N.position.set(0,0,0);B.position.set(0,0,0);
  for(const b of bekleyen.splice(0)){for(const e of b.eski)e.visible=false;koy(b.ad,b.par,b.x,b.y,b.z,b.kurulu)}
  if(typeof katiSifirla2==='function')katiSifirla2()}catch(e){console.warn('nasel-model.js',e)}},undefined,()=>{})}
window.NASELM={nasel:(par,x,y,z,kurulu,yedek)=>kur('nasel',par,x,y,z,kurulu,yedek),burun:(par,x,y,z,yedek)=>kur('burun',par,x,y,z,false,yedek),hazir:()=>!!(N&&B)};
yukle();
})();
