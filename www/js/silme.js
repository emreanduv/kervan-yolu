/* Kervan Yolu · "Verilerimi sil" ve kayıt bekçisi (26 Aralık 2026). esitle.js'ten hemen sonra, oyun betiklerinden ÖNCE yüklenir.
   1) Silme tek adımdır: yeni kayıt tek yazışta eskisinin yerine geçer (Tam Sürüm bir an bile kaybolmaz), ortak ayarlar silinir, sayfa kilitlenip yeniden açılır.
      Kilitliyken hiçbir zamanlayıcı ya da kapanış olayı kayda yazamaz.
   2) Açık kalmış ikinci sekme silinen kaydı geri yazamaz: silme izi değişince o sekme de kilitlenir ve yeniden açılır; araya giren son yazış da açılışta atılır.
   3) iCloud'lu cihazda ilk karşılaştırma bitmeden oyun kaydı yazılmaz (sayfa açıldıktan sonra en çok 10 sn beklenir); buluttan yeni kayıt geldiyse eldeki eski kayıt üstüne yazılmaz.
   Onay ekranı: js/ayar-ekrani.js. Denetim: araclar/testler/silme-denetimi.py */
(function(){
'use strict';
const K='kervanyolu_v1',IZ='_kervanyolu_silindi';
const AYARLAR=['mranduv_ses_ayar','mranduv_grafik','mranduv_grafik_oto','mrAnduvTitresim','mranduv_yazi','mrAnduvFM'];
/* vazgec: silme sorusu açıksa kapatır ve true döner (oyun kolu B, Android geri) */
const S=window.SILME={sil:()=>false,vazgec:()=>false,kilitli:()=>false};
let LS;try{LS=window.localStorage}catch(e){}if(!LS)return;
const P=Storage.prototype,yazA=P.setItem,oku=k=>P.getItem.call(LS,k);
const bulut=()=>!!(window.ESITLE&&ESITLE.durum!=='yok'),karsilasiyor=()=>!!(window.ESITLE&&ESITLE.durum==='bekliyor');
let iz=oku(IZ),son=oku(K),kilit=false,bekle=karsilasiyor(),bekleyen=null;
function yenidenAc(ms){if(kilit)return;kilit=true;setTimeout(()=>location.reload(),ms||0)}
/* Öbür sekmenin izi görmeden yola çıkmış son yazışı silmeden sonra yerleşmiş olabilir: silme izini taşımayan kayıt eskidir, açılışta atılır (Tam Sürüm ve dil kalır).
   iCloud'da yapılmaz: orada tek pencere var, izsiz kayıt başka cihazın gerçek ilerlemesi olabilir */
if(iz&&son&&!bulut())try{const o=JSON.parse(son);if(o&&o.silIz!==iz){son=JSON.stringify({lang:o.lang||null,full:o.full?1:0,silIz:iz});yazA.call(LS,K,son)}}catch(e){}
/* Kayıt hâlâ bu sayfanın mı? Başka sekmede silindiyse ya da (tek pencereli uygulamada) buluttan yenisi geldiyse yazma, yeniden aç */
function gecerli(){if(!kilit&&(oku(IZ)!==iz||(bulut()&&oku(K)!==son)))yenidenAc();return !kilit}
P.setItem=function(k,v){if(this!==LS)return yazA.call(this,k,v);if(!gecerli())return;
 if(k!==K)return yazA.call(this,k,v);if(bekle){bekleyen=String(v);return}yazA.call(this,k,v);son=String(v)};
if(bekle){let t0=Date.now();const z=setInterval(()=>{if(document.readyState!=='complete')t0=Date.now();if(karsilasiyor()&&Date.now()-t0<10000)return;clearInterval(z);bekle=false;const b=bekleyen;bekleyen=null;if(gecerli()&&b!==null&&b!==son)try{LS.setItem(K,b)}catch(e){}},50)}
addEventListener('storage',e=>{if(e.storageArea===LS&&(e.key===IZ||e.key===null||(e.key===K&&e.newValue===null)))yenidenAc()});
addEventListener('pageshow',e=>{if(e.persisted)gecerli()});
S.kilitli=()=>kilit;
S.sil=kayit=>{if(!gecerli())return false;const erken=karsilasiyor(),t=Date.now();
 iz=t+'-'+Math.random().toString(36).slice(2,8);yazA.call(LS,IZ,iz);/* önce iz: öbür sekme bundan sonra yazamaz */
 kayit.silIz=iz;const yeni=JSON.stringify(kayit);try{yazA.call(LS,K,yeni);son=yeni}catch(e){}
 yenidenAc(bulut()?1800:900);/* esitle.js buluta 1,5 sn sonra gönderir */
 for(const k of AYARLAR)LS.removeItem(k);
 for(const k of[K,...AYARLAR])LS.removeItem(k+'·eski');
 /* ilk karşılaştırma bitmeden silindiyse: silme buluttakinden yeni sayılsın, eski kayıt geri gelmesin */
 if(erken){for(const k of[K,...AYARLAR])yazA.call(LS,k+'·t',String(t));yazA.call(LS,K+'·h','silindi')}return true};
})();
