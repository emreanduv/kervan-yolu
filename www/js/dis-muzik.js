/* dis-muzik.js — Kendi müziğinle oyna (Gelişim Defteri G140; Emre, 14 Aralık 2026: "arka planda Spotify, YouTube açıkken oyunlarımızı kullanabilsinler")
   Oyuncu Spotify, YouTube ya da başka bir uygulamada müzik dinlerken oyun o müziği durdurmaz: yerel kabuk dış sesi
   bildirir (iOS SesKoruyucu v4, Android MainActivity), ses-kurtarici.js v4 oturumu karışan türe alır, Mr. Anduv! FM
   v2 açılış temasını ve kendiliğinden açılan radyoyu susturur. Motor, fren, telsiz ve uyarı sesleri karışarak sürer.
   Ayarlar › "Kendi müziğim (Spotify vb.)": Otomatik (dış müzik varsa) / Her zaman. */
(function(){
const TR={satir:'Kendi müziğim (Spotify vb.)',oto:'Otomatik',acik:'Her zaman',
 ipB:'Kendi müziğinle sür',ipM:'Spotify, YouTube ya da başka bir uygulamada müzik açıkken oyuna geç: müziğin durmaz. Oyun kendi müziğini susturur, motor, fren ve telsiz sesleri müziğinle birlikte çalar. Ayarlar › Kendi müziğim › Her zaman ile oyun müziğini hep kapalı tutabilirsin.'};
const EN={satir:'My own music (Spotify etc.)',oto:'Auto',acik:'Always',
 ipB:'Drive to your own music',ipM:'Start music in Spotify, YouTube or any other app, then switch to the game: your music keeps playing. The game mutes its own music while engine, brake and radio sounds mix with yours. Settings › My own music › Always keeps the game music off for good.'};
const M=()=>(typeof L!=='undefined'&&L==='en')?EN:TR;
if(typeof HELP!=='undefined'&&HELP.tr&&HELP.en){HELP.tr.push([TR.ipB,TR.ipM]);HELP.en.push([EN.ipB,EN.ipM])}
function var_(){return !!(window.SesKurtarici&&SesKurtarici.disMuzikAyar)}
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||!var_()||document.getElementById('rowDisMz'))return;const r=document.createElement('div');r.className='setrow';r.id='rowDisMz';
 r.innerHTML='<span id="sDisMzL"></span><span><button class="btn sm" data-dm="oto"></button> <button class="btn sm" data-dm="acik"></button></span>';
 const fm=document.getElementById('rowFM');pb.insertBefore(r,fm?fm.nextSibling:pb.firstChild);
 r.querySelectorAll('[data-dm]').forEach(b=>b.addEventListener('click',()=>{SesKurtarici.disMuzikAyar(b.dataset.dm);yaz()}));yaz()}
function yaz(){const r=document.getElementById('rowDisMz');if(!r)return;document.getElementById('sDisMzL').textContent=M().satir;const v=SesKurtarici.disMuzikAyar();
 r.querySelectorAll('[data-dm]').forEach(b=>{b.textContent=M()[b.dataset.dm];b.classList.toggle('gold',v===b.dataset.dm)})}
const _t=setInterval(()=>{if(document.querySelector('#setp .pbody')){clearInterval(_t);satir()}},300);
addEventListener('click',()=>setTimeout(yaz,0),true);
})();
