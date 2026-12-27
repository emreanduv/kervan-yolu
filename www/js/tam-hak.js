/* Kervan Yolu · Tam Sürüm hakkı kayıttan ayrı durur (27 Aralık 2026). esitle.js ve silme.js'ten sonra, oyundan önce yüklenir.
   Hak kervanyolu_v1'in içinde (full) duruyordu: iki kayıttan biri seçilince ya da silinince, öteki kayıttaki satın alma gidiyordu.
   Artık hangi kopyada görülürse (bu cihazdaki kayıt, yedekleri, iCloud'daki kayıt) kervanyolu_tam anahtarına yazılır; o anahtar silinmez, iCloud'la öteki cihazlara da gider.
   Denetim: araclar/testler/tam-hak-denetimi.py */
(function(){
'use strict';
const K='kervanyolu_v1',T='kervanyolu_tam';
const H=window.TAMHAK={var:()=>false,koy:()=>{},geldi:null};/* geldi: hak oyun açıkken bulunursa oyuna haber */
let LS;try{LS=window.localStorage}catch(e){}if(!LS)return;
const oku=k=>{try{return LS.getItem(k)}catch(e){return null}};
const dolu=v=>{if(!v)return false;try{return !!JSON.parse(v).full}catch(e){return /"full":(1|true)\b/.test(v)}};
H.var=()=>oku(T)==='1';
H.koy=()=>{if(H.var())return;try{LS.setItem(T,'1');LS.setItem(T+'·t',String(Date.now()))}catch(e){}/* ·t: açılışta yazılsa da iCloud'a gider */if(H.geldi)H.geldi()};
const yerel=()=>{if(!H.var()&&['','·eski','·eski2','·eski3','·eski0'].some(x=>dolu(oku(K+x))))H.koy()};
/* iCloud'daki kayda sorudan ve silmeden önce bakılır: hak yalnız oradaysa bu cihaza hemen gelir */
function bulut(){const C=window.Capacitor,P=C&&C.Plugins&&C.Plugins.Esitle;if(H.var()||!P||!P.oku)return;
 P.oku({anahtarlar:[K,T]}).then(r=>{const d=(r&&r.degerler)||{},v=k=>{try{return JSON.parse(d[k]).v}catch(e){return null}};if(v(T)==='1'||dolu(v(K)))H.koy()}).catch(()=>{})}
yerel();bulut();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bulut()});
addEventListener('mranduv-esitle-soru',e=>{yerel();if(e.detail&&e.detail.acik)bulut()});
})();
