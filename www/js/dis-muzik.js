/* dis-muzik.js — Kendi müziğinle sür (Gelişim Defteri G140, G150; Emre, 19 Aralık 2026: "oyun oynarken Spotify dinlemek isteyen
   gider ayarlardan müziği kapalı olarak işaretler"). Oyun dış müziği artık kendiliğinden sezmez (ses-kurtarici.js v6):
   Ayarlar › Müzik: Kapalı (ortak ses-ayar.js) Mr. Anduv! FM'in açılış temasını ve kendiliğinden açılan radyoyu susturur;
   motor, fren, telsiz ve uyarı sesleri karışarak sürer. Bu dosya yalnız Nasıl Oynanır'a ipucunu ekler. */
(function(){
const TR={ipB:'Kendi müziğinle sür',ipM:'Spotify, YouTube ya da başka bir uygulamada müzik dinlerken sürmek için Ayarlar › Müzik: Kapalı de. Oyunun müziği susar; motor, fren ve telsiz sesleri müziğinle birlikte çalar.'};
const EN={ipB:'Drive to your own music',ipM:'To drive while listening to Spotify, YouTube or any other app, set Settings › Music: Off. The game music goes quiet while engine, brake and radio sounds mix with yours.'};
if(typeof HELP!=='undefined'&&HELP.tr&&HELP.en){HELP.tr.push([TR.ipB,TR.ipM]);HELP.en.push([EN.ipB,EN.ipM])}
if(window.SesAyar)SesAyar.kur({ayarSatiri:'#sSnd',konusma:false,dil:()=>(typeof L!=='undefined'&&L==='en')?'en':'tr'});
})();
