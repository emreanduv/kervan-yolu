/* Sefer güvencesi (Emre, 6 Ara 2026: molada yanlışlıkla Ana Menü'ye basınca sefer bütün emeğiyle gidiyordu).
   1) Moladaki "Ana Menü" ve "Yeniden Başla" iki dokunuşla onaylanır: ilk dokunuşta düğme "Emin misin? Sefer kaybolur" der, 4 sn içinde ikinci dokunuş gerekir.
   2) Moladan Ana Menü'ye çıkılsa da sefer silinmez: ana menünün en üstünde "Sefere dön" düğmesi çıkar, kaldığın yerden sürersin.
      Yeni bir sefer ya da serbest sürüş başlatılınca eski sefer bırakılır. */
(function(){
const TX={tr:{emin:'Emin misin? Sefer kaybolur · tekrar dokun',emin2:'Emin misin? Baştan başlar · tekrar dokun',don:'▶︎ Sefere dön',donAlt:'Yarım kalan seferin seni bekliyor'},
 en:{emin:'Are you sure? The trip is lost · tap again',emin2:'Are you sure? It restarts · tap again',don:'▶︎ Back to the trip',donAlt:'Your unfinished trip is waiting'}};
const t=k=>(TX[typeof L!=='undefined'&&TX[L]?L:'tr'])[k];
let ara=null;// moladan çıkılan seferin durumu
function iki(id,metin,fn){const b=$(id);if(!b)return;const eski=b.onclick;let zam=0,yazi='';
 b.onclick=function(e){const yolda=G&&phase!=='menu';if(!yolda)return fn?fn():eski&&eski.call(this,e);
  if(zam){clearTimeout(zam);zam=0;b.textContent=yazi;b.classList.remove('uyar');return fn?fn():eski.call(this,e)}
  yazi=b.textContent;b.textContent=t(metin);b.classList.add('uyar');try{titre&&titre(0)}catch(_){}
  zam=setTimeout(()=>{zam=0;b.textContent=yazi;b.classList.remove('uyar')},4000)}}
addEventListener('load',()=>{
 const st=document.createElement('style');st.textContent='.btn.uyar{background:linear-gradient(#b0482e,#8a3320)!important;color:#fff!important;border-color:#ffb38f!important}#sefDon{margin-bottom:12px}';document.head.appendChild(st);
 iki('pMenu','emin',()=>{ara={phase,arrow:!!(window.arrow&&arrow.visible)};toMenu()});
 iki('pRetry','emin2',null);
 const _rm=renderMenu;renderMenu=function(){_rm.apply(this,arguments);try{if(!ara||!G)return;const mb=$('mBody');if(!mb||document.getElementById('sefDon'))return;
  const d=document.createElement('div');d.id='sefDon';d.innerHTML=`<button class="btn go blk">${t('don')}</button><div class="small" style="opacity:.8;margin-top:4px;text-align:center">${t('donAlt')}</div>`;mb.prepend(d);
  d.querySelector('button').onclick=()=>{const a=ara;ara=null;phase=a.phase;state='play';show(null);showHud(true);if(window.arrow&&a.arrow)arrow.visible=true;window.MrAnduvFM&&MrAnduvFM.oyunBasladi&&MrAnduvFM.oyunBasladi()}}catch(e){console.log('sefDon',e)}};
 const _sg=startGame;startGame=function(){ara=null;return _sg.apply(this,arguments)};
 if(typeof resetGame==='function'){const _rg=resetGame;resetGame=function(){ara=null;return _rg.apply(this,arguments)}}
});
})();
