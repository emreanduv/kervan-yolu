/* Kervan Yolu · Ayarlar ekranı (Gelişim Defteri G162, G163, G164; Emre, 26 Aralık 2026: "settings maddelerinin tüm oyun ve
   uygulamalarımızda benzer ya da aynı şekilde var olduğundan eksiksiz emin olalım"). Düzen CBM'in Ayarlar'ı: ortak ayarlar.js,
   seçimler taslağa girer, "✔ Değişiklikleri kaydet" ile uygulanır; kaydetmeden çıkarken sorulur.
   Eski satırlar (#setp .pbody; tema.js, grafik.js, kisa.js, direksiyon.js, his.js, telsiz.js, bildirim.js bunlara yazar) gizli kalır:
   kaydedince o modüllerin kendi düğmesine basılır, böylece her modülün yan etkisi (tema, gölge, direksiyon kipi…) aynen çalışır.
   Satır listesi Unreal (Ayaz, Kervan Modern) ile ortaktır: evren/AYAR-ESLIGI.md. */
(function(){
'use strict';
if(!window.AyarEkrani||typeof openSettings!=='function')return;
const $=id=>document.getElementById(id);
const pb=document.querySelector('#setp .pbody');if(!pb)return;
const kok=document.createElement('div');kok.id='ayarKok';kok.className='pbody';pb.parentNode.insertBefore(kok,pb.nextSibling);
pb.style.display='none';pb.setAttribute('aria-hidden','true');
const st=document.createElement('style');st.textContent='#ayarKok{font-family:inherit}#ayarKok .ay-sat b{font-size:15px}@media (max-height:520px){#ayarKok .ay-onay{padding:6px 10px;gap:6px;margin-top:8px}#ayarKok .ay-onay span{font-size:12px}#ayarKok .ay-bt{min-height:36px;padding:5px 12px}}';document.head.appendChild(st);
const A={tr:{oyun:'🎮 Oyun',dilA:'Oyunun dili.',temaA:'Menü ve panellerin rengi. Sistem telefonun koyu/aydınlık ayarına uyar.',
  sesA:'Oyunun bütün sesi. Kapalıyken müzik, motor ve telsiz susar.',fmA:'Mr. Anduv! FM radyosunun ses düzeyi.',telA:'Refakat aracı ve merkezden kısa telsiz anonsları.',
  grafikA:'Otomatik cihaza göre seçer, takılırsa bir kademe iner. Düşük pil ve ısı için hafif çizer; Yüksek en keskin görüntü.',
  dirA:'Ok tuşları ya da ekranda çevrilen direksiyon simidi. Otomatik dokunmatik ekranda direksiyonu, bilgisayarda okları seçer.',hisA:'Çarpma ve bozuk yolda kamera sarsıntısı ve titreşim.',kisaA:'Kısa sefer yolun bir bölümünü atlar; Tam sefer bütün yolu sürer.',
  bilA:'Sahadan acil çağrılar (uygulama kapalıyken).',tam:'★ Tam Sürüm',tamA:'Bütün bölgeler ve yükler, tek sefer ödeme.',
  yardim:'💬 Yardım ve destek',nasil:'❓ Nasıl Oynanır',nasilA:'Kontroller, ipuçları ve rehber.',ac:'Aç',puan:'⭐ Puan ver',puanA:'Beğendiysen mağazada bir puan çok yardımcı olur.',
  oner:'📣 Arkadaşına öner',onerA:'Oyunu bir arkadaşına gönder.',yaz:'✉️ Bize yaz',yazA:'Hata, öneri ya da soru: doğrudan yapımcıya gider.',gonder:'Gönder',
  diger:'🎲 Diğer oyunlarımız',digerA:'Mr. Anduv! oyunları ve uygulamaları.',gor:'Gör',lis:'📜 Lisanslar ve kaynaklar',lisA:'Harita, yükseklik, ses, yazı tipi ve model kaynakları (Nasıl Oynanır\'ın sonunda).',
  sil:'🗑️ Verilerimi sil',silA:'Kazanç, sefer ve ayarlar silinir. Tam Sürüm kalır.',
  emin:'⚠️ Emin misin?',eminA:'Kazanç, sefer ve ayarlar silinir, geri alınamaz. Tam Sürüm kalır.',eminWeb:'Bu adresteki öbür oyunlarımızın ortak ayarları (ses, grafik) da sıfırlanır.',evet:'Evet, sil',vazgec:'Vazgeç'},
 en:{oyun:'🎮 Game',dilA:'The game language.',temaA:'Colour of menus and panels. System follows your phone’s dark/light setting.',
  sesA:'All game sound. When off, music, engine and radio are silent.',fmA:'Volume of the Mr. Anduv! FM radio.',telA:'Short radio calls from the escort car and dispatch.',
  grafikA:'Auto picks for your device and steps down if it stutters. Low draws light for battery and heat; High is the sharpest picture.',
  dirA:'Arrow buttons or an on-screen steering wheel. Auto picks the wheel on touch screens and arrows on a computer.',hisA:'Camera shake and vibration on impacts and rough roads.',kisaA:'Short trip skips part of the road; Full trip drives all of it.',
  bilA:'Urgent calls from the sites (while the app is closed).',tam:'★ Full Version',tamA:'Every region and load, one-time payment.',
  yardim:'💬 Help and support',nasil:'❓ How to Play',nasilA:'Controls, tips and the guide.',ac:'Open',puan:'⭐ Rate',puanA:'If you like it, a store rating helps a lot.',
  oner:'📣 Tell a friend',onerA:'Send the game to a friend.',yaz:'✉️ Write to us',yazA:'Bug, idea or question: goes straight to the developer.',gonder:'Send',
  diger:'🎲 Our other games',digerA:'Mr. Anduv! games and apps.',gor:'See',lis:'📜 Licences and sources',lisA:'Map, elevation, sound, font and model sources (at the end of How to Play).',
  sil:'🗑️ Erase my data',silA:'Earnings, trips and settings are erased. Full Version stays.',
  emin:'⚠️ Are you sure?',eminA:'Earnings, trips and settings are erased for good. Full Version stays.',eminWeb:'Shared settings (sound, graphics) of our other games at this address are reset too.',evet:'Yes, delete',vazgec:'Cancel'}};
const at=k=>A[L==='en'?'en':'tr'][k];
const yazi=(id,y)=>{const e=$(id);return (e&&e.textContent.trim())||y};
const gorunur=id=>{const e=$(id);return !!e&&!e.hidden&&e.style.display!=='none'};
// Eski satırın seçenekleri: [değer, yazı]; seçili olan altın (gold) düğme
function secenek(row,attr){const r=$(row);return r?[...r.querySelectorAll('['+attr+']')].map(b=>[b.getAttribute(attr),b.textContent.trim()]):[]}
function secili(row,attr){const r=$(row),b=r&&r.querySelector('['+attr+'].gold');return b?b.getAttribute(attr):''}
function bas(row,attr,v){const r=$(row),b=r&&r.querySelector('['+attr+'="'+v+'"]');if(b)b.click()}
function kipli(k,ikon,row,attr,lab,aciklama){return {k,baslik:ikon+' '+yazi(lab,''),aciklama,secenekler:secenek(row,attr),oku:()=>secili(row,attr),yaz:v=>bas(row,attr,v),goster:()=>!!$(row)}}
function acKap(k,baslik,aciklama,oku,yaz,goster){return {k,baslik,aciklama,secenekler:[['1',T('on')],['0',T('off')]],oku:()=>oku()?'1':'0',yaz:v=>yaz(v==='1'),goster}}
const ayril=fn=>()=>AyarEkrani.cik(fn);
const FMSES=[['0.3','%30'],['0.55','%55'],['0.8','%80'],['1','%100']];
function fmOku(){const F=window.MrAnduvFM;const v=F?F.durum().vol:1;let e=FMSES[0];FMSES.forEach(o=>{if(Math.abs(+o[0]-v)<Math.abs(+e[0]-v))e=o});return e[0]}
/* Verilerimi sil: ilk dokunuş aynı satırda soruyu açar. "Vazgeç" öne seçilidir ve soru açıldıktan sonraki 0,7 sn "Evet" işlemez (çift dokunuş ya da basılı kalan tuş silmez).
   Soru 6 sn sonra, başka bir düğmeye basılınca, Esc / kolda B / Android geri ile ya da uygulama arka plana gidince kapanır. Kaydedilmemiş seçimlere dokunmaz. */
let silAcik=false,silT=0,silAn=-1e4;
/* tarayıcıda aynı adresteki öbür oyunlarımız ses/grafik ayarını paylaşır (localStorage); uygulamada paylaşmaz */const WEB=()=>!CAP()&&!window.KY_MAGAZA;
function silDugme(c){return kok.querySelector('.'+c)}
const silOrta=b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
/* b düğmesini, az önce basılan düğmenin durduğu yüksekliğe kaydırır; parmak aynı yerde kalır */
function silHizala(b,y){let k=b.parentElement;while(k&&!(k.scrollHeight>k.clientHeight+1&&/auto|scroll/.test(getComputedStyle(k).overflowY)))k=k.parentElement;if(k)k.scrollTop+=silOrta(b)[1]-y}
function silOdak(b,y){try{silHizala(b,y);b.focus({preventScroll:true})}catch(e){}}
/* "Vazgeç" satırı boydan boya kaplar, "Evet, sil" her zaman "Sil"in durduğu kenarın karşı ucundadır: aynı yere art arda dokunmak silemez */
function silSor(){const an=performance.now(),b0=silDugme('sil-bas');if(an-silAn<700){silAn=an;return}/* hızlı dokunuş sürerken soru yeniden açılmaz */
 const [x,y]=b0?silOrta(b0):[0,0];silAcik=true;silAn=an;clearTimeout(silT);silT=setTimeout(silKapat,6000);AyarEkrani.yenile();
 const v=silDugme('sil-vazgec'),e=silDugme('sil-evet');if(!v||!e)return;const d=v.parentElement,r=d.closest('.ay-sat').getBoundingClientRect(),sol=x<r.left+r.width/2;
 d.style.cssText='flex:1 1 100%;flex-wrap:nowrap';v.style.flex='1 1 auto';if(sol)d.insertBefore(v,e);silOdak(v,y)}
function silKapat(){if(!silAcik)return false;const v=silDugme('sil-vazgec'),o=document.activeElement,icte=!!(o&&o.closest&&o.closest('.sil-vazgec,.sil-evet')),y=v?silOrta(v)[1]:0;
 silAcik=false;silAn=performance.now();clearTimeout(silT);AyarEkrani.yenile();const b=silDugme('sil-bas');if(icte&&b)silOdak(b,y);return true}
const silSatir={get baslik(){return at(silAcik?'emin':'sil')},get aciklama(){return at(silAcik?'eminA':'silA')+(silAcik&&WEB()?' '+at('eminWeb'):'')},
 get dugmeler(){return silAcik?[[at('evet'),()=>{if(performance.now()-silAn<700)return;silKapat();eraseData()},'kirmizi sil-evet'],[at('vazgec'),silKapat,'on sil-vazgec']]:[[T('erase'),silSor,'kirmizi sil-bas']]}};
document.addEventListener('click',e=>{if(silAcik&&!(e.target.closest&&e.target.closest('.sil-bas,.sil-evet,.sil-vazgec')))silKapat()});
addEventListener('keydown',e=>{if(!silAcik)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();e.stopImmediatePropagation();silKapat()}else if(!/^(Tab|Enter|Space|Shift|Arrow)/.test(e.code))silKapat()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)silKapat()});
SILME.vazgec=silKapat;
function kur(){
 silAcik=false;clearTimeout(silT);
 try{fillSettings()}catch(e){}   // gizli satırların yazıları güncel dile gelsin
 const oyun=[
  {k:'dil',baslik:'🌐 Dil · Language',aciklama:at('dilA'),secenekler:[['tr','🇹🇷 Türkçe'],['en','🇬🇧 English']],oku:()=>L,yaz:v=>{pickLang(v);try{fillSettings()}catch(e){}},son:true,ceviriYok:true},
  kipli('tema','🌓','rowTema','data-tm','sTemaL',at('temaA')),
  AyarEkrani.ortak.yazi(),
  acKap('ses','🔈 '+yazi('sSndL',T('sound')),at('sesA'),()=>!SAVE.muted,v=>setMute(!v)),
  AyarEkrani.ortak.muzik(),AyarEkrani.ortak.efekt(),
  {k:'fm',baslik:'📻 '+T('fmVol'),aciklama:at('fmA'),secenekler:FMSES,oku:fmOku,yaz:v=>{try{MrAnduvFM.ses(+v);fmSet()}catch(e){}},goster:()=>!!(window.MrAnduvFM&&MrAnduvFM.hazir())},
  acKap('telsiz','🗣️ '+yazi('sTelsizL','Telsiz'),at('telA'),()=>SAVE.telsiz!==false,v=>{if((SAVE.telsiz!==false)!==v)$('sTelsiz').click()},()=>!!$('sTelsiz')),
  kipli('grafik','🖼','rowGrafik','data-gr','sGrafikL',at('grafikA')),
  kipli('dir','🎮','rowDir','data-dt','sDirL',at('dirA')),
  kipli('his','📳','rowHis','data-h','sHisL',at('hisA')),
  kipli('kisa','🛣️','rowKisa','data-kb','sKisaL',at('kisaA')),
  acKap('bil','🔔 '+yazi('sBilL','Bildirimler'),at('bilA'),()=>SAVE.bildirim===1,v=>{if((SAVE.bildirim===1)!==v)$('sBil').click()},()=>gorunur('rowBil'))
 ];
 const gruplar=[{baslik:at('oyun'),satirlar:oyun}];
 if(gorunur('setFullRow'))gruplar.push({baslik:at('tam'),satirlar:[{baslik:at('tam'),aciklama:at('tamA'),dugmeler:[[yazi('setBuy','★'),ayril(()=>$('setBuy').click())],[yazi('setRestore','↺'),()=>$('setRestore').click()]]}]});
 const yr=[{baslik:at('nasil'),aciklama:at('nasilA'),dugmeler:[[at('ac'),ayril(()=>openHelp('setp'))]]}];
 if(gorunur('rowRate'))yr.push({baslik:at('puan'),aciklama:at('puanA'),dugmeler:[[yazi('setRate','⭐'),()=>$('setRate').click()]]});
 yr.push({baslik:at('oner'),aciklama:at('onerA'),dugmeler:[[at('gonder'),()=>$('sShare').click()]]},{baslik:at('yaz'),aciklama:at('yazA'),dugmeler:[[at('gonder'),()=>$('setFeed').click()]]});
 if(window.Vitrin&&Vitrin.liste().length)yr.push({baslik:at('diger'),aciklama:at('digerA'),dugmeler:[[at('gor'),()=>Vitrin.ac()]]});
 yr.push({baslik:at('lis'),aciklama:at('lisA'),dugmeler:[[at('ac'),ayril(()=>{openHelp('setp');setTimeout(()=>{const b=$('hBody');if(b)b.scrollTop=b.scrollHeight},50)})]]},
  silSatir);
 gruplar.push({baslik:at('yardim'),satirlar:yr});
 AyarEkrani.ac(kok,{dil:()=>L==='en'?'en':'tr',koyu:()=>!document.documentElement.classList.contains('aydinlik'),gruplar,kaydedildi:()=>kur(),imza:false});
}
const _ac=openSettings;window.openSettings=openSettings=function(){const r=_ac.apply(this,arguments);try{kur()}catch(e){}return r};
const kapa=$('sClose');if(kapa){const _k=kapa.onclick;kapa.onclick=()=>AyarEkrani.cik(()=>_k&&_k())}
window.AYAR_EKRANI={kur};
})();
