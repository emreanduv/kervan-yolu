/* Kervan Yolu · DORSE MODELİ (yol haritası: "tır ve dorse modeli"; tır çekicisinden sonra, 14 Aralık 2026).
   Dorsenin çeliği kutulardan değil Blender modelinden gelir: araclar/dorse/dorse.py → www/model/dorse.glb (markasız kendi tasarımımız).
   - 'dorse_on' dorse grubuna: I profil ana kirişler, yan kenar profili ve kazık cepleri, alttan görünen çapraz kafes, ön alın kafesi,
     king-pin plakası, destek ayakları (krank kolu, çapraz bağ), hava tankları, takım kutusu, yedek teker, galvaniz yan koruma.
   - 'dorse_arka' arka bojiye (teleskopik uzayınca onunla gider): kirişler, üç dingil, askı kolları ve hava körükleri, fren kampanaları,
     amortisörler, tek parça çamurluk, çamur paspasları, arka alt koruma tamponu, lamba gövdesi.
   - 'dorse_teker' her arka tekere bir kopya (sol yanda jant dışa döner); tekerlerin dönmesi ve bojinin dönmesi oyunun kendisinde.
   Oyunda kalanlar: ahşap güverte, sarı ve kırmızı-beyaz yansıtıcı şeritler, lambalar ve sinyaller, plaka, UZUN ARAÇ levhası, kanat uç çerçevesi,
   teleskop omurgası ve yük. Ölçüler buildTrailer ile birebir; file:// denetimlerinde model yüklenmez, eski gövde kalır. */
(function(){
const URL_='model/dorse.glb?v=1';
let M=null;
function gizle(tr){const sil=new Set([MAT.trailer,MAT.dark,MAT.dark2,MAT.white]);
 for(const par of[tr.g,tr.bog])for(const o of[...par.children]){if(!o.isMesh)continue;const ty=o.geometry&&o.geometry.type;if(ty!=='BoxGeometry')continue;if(!sil.has(o.material))continue;o.visible=false;o.userData.eskiGovde=1}}
function tekerTak(tr,tek){for(const w of tr.W){for(const c of w.g.children)c.visible=false;const k=tek.clone();k.position.set(0,0,0);k.rotation.set(0,w.g.position.x<0?Math.PI:0,0);k.castShadow=true;w.g.add(k)}}
function kur(tr,sahne){let on=null,ar=null,tek=null;
 sahne.traverse(o=>{if(o.name==='dorse_on')on=o;if(o.name==='dorse_arka')ar=o;if(o.name==='dorse_teker')tek=o;if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;if(o.material)o.material.side=THREE.FrontSide});
 if(!on||!ar)return;gizle(tr);tr.g.add(on);tr.bog.add(ar);/* düğüm konumu modeldeki yerdir (dorse kökenine göre), sıfırlanmaz */if(tek)tekerTak(tr,tek);
 M={on,ar};if(typeof katiSifirla2==='function')katiSifirla2()}
function yukle(tr){if(!tr||!THREE.GLTFLoader||location.protocol==='file:')return;
 new THREE.GLTFLoader().load(URL_,gl=>{try{kur(tr,gl.scene)}catch(e){console.warn('dorse-model.js',e)}},undefined,()=>{})}
const _sv=setupVehicles;setupVehicles=function(){_sv.apply(this,arguments);try{yukle(trailer)}catch(e){console.warn('dorse-model.js',e)}};
window.DORSEMODEL={hazir:()=>!!M};
})();
