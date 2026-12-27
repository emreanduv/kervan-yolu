/* Kervan Yolu · Tam Sürüm hakkı kayıttan ayrı durur (27 Aralık 2026). esitle.js'ten ve silme.js'ten ÖNCE yüklenir.
   Hak kervanyolu_v1'in içinde (full) duruyordu: iki kayıttan biri seçilince ya da silinince, öteki kayıttaki satın alma gidiyordu.
   Artık hangi kopyada görülürse (bu cihazdaki kayıt, yedekleri, iCloud'daki kayıt) kervanyolu_tam anahtarına yazılır; o anahtar silinmez, iCloud'la öteki cihazlara da gider.
   Önce yüklenmesinin iki nedeni var: iCloud'u her seferinde esitle.js'ten önce okur (o, silinmiş kaydın bulut kopyasının üstüne yazar)
   ve silme.js'in yazma kilidinden önceki setItem'ı kullanır (silme ile yeniden açılış arasında gelen hak da yazılır).
   Denetim: araclar/testler/tam-hak-denetimi.py */
(function(){
'use strict';
const K='kervanyolu_v1',T='kervanyolu_tam';
const H=window.TAMHAK={var:()=>false,koy:()=>{},geldi:null};/* geldi: hak oyun açıkken bulunursa oyuna haber */
let LS;try{LS=window.localStorage}catch(e){}if(!LS)return;
const yaz=Storage.prototype.setItem;/* esitle.js, kancasının dışında yazılan değeri gerçek değişiklik sayar ve gönderir */
const oku=k=>{try{return LS.getItem(k)}catch(e){return null}};
const dolu=v=>{if(!v)return false;try{return !!JSON.parse(v).full}catch(e){return /"full":(1|true)\b/.test(v)}};
H.var=()=>oku(T)==='1';
H.koy=()=>{if(H.var())return;try{yaz.call(LS,T,'1')}catch(e){}if(H.geldi)H.geldi()};
const yerel=()=>{if(!H.var()&&['','·eski','·eski2','·eski3','·eski0'].some(x=>dolu(oku(K+x))))H.koy()};
/* iCloud'daki kayda sorudan ve silmeden önce bakılır: hak yalnız oradaysa bu cihaza hemen gelir */
const C=window.Capacitor,P=C&&C.isNativePlatform&&C.isNativePlatform()?(C.Plugins&&C.Plugins.Esitle)||(C.isPluginAvailable&&C.isPluginAvailable('Esitle')&&C.registerPlugin?C.registerPlugin('Esitle'):null):null;
let z=0;
function bulut(){if(H.var()||!P||!P.oku)return;
 P.oku({anahtarlar:[K,T]}).then(r=>{const d=(r&&r.degerler)||{},v=k=>{try{return JSON.parse(d[k]).v}catch(e){return null}};if(v(T)==='1'||dolu(v(K)))H.koy()},()=>{clearTimeout(z);z=setTimeout(bulut,3000)})}/* esitle.js 5 sn sonra yeniden dener */
yerel();bulut();
if(P&&P.addListener)P.addListener('degisti',bulut);/* iCloud'un ilk indirmesi ve öteki cihazın yazışı */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bulut()});
addEventListener('mranduv-esitle-soru',e=>{yerel();if(e.detail&&e.detail.acik)bulut()});
})();
