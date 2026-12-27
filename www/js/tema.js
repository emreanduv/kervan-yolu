/* tema.js — Ayarlar › Tema: Sistem / Aydınlık / Koyu (Gelişim Defteri G125; Testers Community, Kervan Yolu raporu, 9 Aralık 2026)
   Koyu = oyunun bilinen yeşil paneli (varsayılan, görünüm değişmez). Aydınlık = açık kâğıt zemin, koyu yeşil yazı.
   Sistem = cihazın açık/koyu ayarını (prefers-color-scheme) izler, değişince hemen uyar.
   Yalnız menüler, paneller, kartlar ve belge pencereleri temaya uyar; oyun sahnesinin HUD'u (hız paneli, mini harita,
   görev çubuğu, dokunmatik düğmeler, uyarılar) okunurluk için her temada koyu kalır. */
(function(){
const TR={satir:'Tema',sistem:'Sistem',aydinlik:'Aydınlık',koyu:'Koyu'};
const EN={satir:'Theme',sistem:'System',aydinlik:'Light',koyu:'Dark'};
const M=()=>(typeof L!=='undefined'&&L==='en')?EN:TR;
const mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function secim(){try{if(typeof SAVE!=='undefined'&&SAVE.tema)return SAVE.tema;const s=JSON.parse(localStorage.getItem('kervanyolu_v1')||'{}');return s.tema||'koyu'}catch(e){return 'koyu'}}
function uygula(){const v=secim();const acik=v==='aydinlik'||(v==='sistem'&&mq&&!mq.matches);document.documentElement.classList.toggle('aydinlik',!!acik);
 const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',acik?'#efe9d8':'#0b1410');yaz()}
const st=document.createElement('style');st.textContent=`
/* Koyu yazı rengi YALNIZ açık zeminli panellerde. Kökte (html) tanımlanırsa sürüş ekranının koyu kutularına da geçer, yazı okunmaz (Emre, 26 Aralık 2026). */
html.aydinlik .panel{--txt:#1d2e23;--mut:#46584b}
html.aydinlik .panel{background:linear-gradient(180deg,#f7f3e8,#ebe4d2);border-color:#b9b195;box-shadow:0 20px 60px rgba(0,0,0,.35);color:#1d2e23}
html.aydinlik #menu .panel{background:linear-gradient(180deg,rgba(247,243,232,.9),rgba(235,228,210,.94))}
html.aydinlik .phead{color:#fff}
html.aydinlik .tab{background:#e2dac4;color:#46584b;border-color:#c9c0a6}
html.aydinlik .tab.on{color:#fff;background:linear-gradient(180deg,#44704f,#2f523a)}
html.aydinlik .chip{background:#e9e2cd;border-color:#b9b195;color:#2d4a36}
html.aydinlik .chip.on{color:#2a1a00;background:var(--acc);border-color:#c98f16}
html.aydinlik .alt{background:#e2dac4;border-top-color:#c9c0a6}
html.aydinlik .kv:nth-child(odd){background:rgba(45,74,54,.06)}
html.aydinlik .jobcard{background:rgba(255,255,255,.55);border-color:#b9b195;border-left-color:var(--acc)}
html.aydinlik .hist span{background:#e9e2cd;border-color:#c9c0a6;color:#2d4a36}
html.aydinlik .panel .btn:not(.go):not(.gold){background:linear-gradient(180deg,#fbf8ef,#e4dcc6);border-color:#b9b195;color:#1d2e23}
html.aydinlik .panel .btn.go{color:#fff}
html.aydinlik .price,html.aydinlik .stars{color:#b97a0c}
html.aydinlik .panel .sub,html.aydinlik .panel .small{color:#46584b}
html.aydinlik #rateBox{background:rgba(255,255,255,.5);border-color:#8fb096}
html.aydinlik #docs{background:rgba(30,30,20,.35)}
html.aydinlik .panel input,html.aydinlik .panel select{background:#fffdf6!important;color:#1d2e23!important;border-color:#b9b195!important}
html.aydinlik .panel a{color:#2f6a40}
html.aydinlik .panel .sig{color:#46584b;opacity:1}
html.aydinlik .panel .desc{color:#2d4a36}
html.aydinlik .panel .tip{border-bottom-color:rgba(45,74,54,.12)}
html.aydinlik .panel .tip b{color:#8a5a00}
html.aydinlik .panel .pos{color:#17652b}html.aydinlik .panel .neg{color:#b3261e}
html.aydinlik :is(#kisaD,#oty) .kut{background:#fffdf6;border-color:#b9b195;border-left-color:var(--acc)}html.aydinlik :is(#kisaD,#oty) .kut b{color:#1d2e23}
html.aydinlik .panel .chip.on .pos,html.aydinlik .panel .chip.on .neg{color:#2a1a00}
`;document.head.appendChild(st);
if(mq){if(mq.addEventListener)mq.addEventListener('change',uygula);else if(mq.addListener)mq.addListener(uygula)}
/* olay kaçarsa (bazı WebView'ler change göndermez): uygulamaya dönüşte ve 4 sn'de bir yeniden bak */
addEventListener('visibilitychange',()=>{if(!document.hidden)uygula()});setInterval(()=>{if(secim()==='sistem')uygula()},4000);
uygula();
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowTema'))return;const r=document.createElement('div');r.className='setrow';r.id='rowTema';
 r.innerHTML='<span id="sTemaL"></span><span><button class="btn sm" data-tm="sistem"></button> <button class="btn sm" data-tm="aydinlik"></button> <button class="btn sm" data-tm="koyu"></button></span>';
 const ref=document.getElementById('rowKisa')||document.getElementById('rowBil')||document.getElementById('setErase').parentNode;pb.insertBefore(r,ref);
 r.querySelectorAll('[data-tm]').forEach(b=>b.addEventListener('click',()=>{SAVE.tema=b.dataset.tm;save();uygula();yaz()}));yaz()}
function yaz(){const r=document.getElementById('rowTema');if(!r)return;document.getElementById('sTemaL').textContent=M().satir;const v=secim();
 r.querySelectorAll('[data-tm]').forEach(b=>{b.textContent=M()[b.dataset.tm];b.classList.toggle('gold',v===b.dataset.tm)})}
const _t=setInterval(()=>{if(document.querySelector('#setp .pbody')&&typeof SAVE!=='undefined'){clearInterval(_t);satir();uygula()}},300);
/* dil değişip Ayarlar yeniden dolunca düğme yazıları da hemen o dile geçer */const _fsD=fillSettings;fillSettings=function(){_fsD.apply(this,arguments);satir();yaz()};
addEventListener('click',()=>setTimeout(yaz,0),true);
window.TEMA={uygula,secim};
})();
