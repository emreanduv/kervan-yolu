/* Kervan Yolu · GRAFİK KALİTESİ (App Store yorumu, 5 Aralık 2026: "oyun kalitesi düzeltilirse çok iyi oyun olur").
   G152 (Emre, 21 Aralık 2026): kademe artık ortak çekirdekten (grafik-ayar.js): Ayarlar › Grafik: Otomatik / Düşük / Orta / Yüksek.
   Otomatik cihaza bakar (masaüstü Yüksek, telefon dengeli Orta), oyunda takılırsa bir kademe iner. Bu dosya kademeyi Kervan'ın ayarına çevirir. */
(function(){
const GA=window.GrafikAyar;
const KOD={dusuk:'dus',orta:'orta',yuksek:'yuk'};
// eski kayıt (SAVE.grafik: oto/dus/yuk) bir kez ortak ayara taşınır
let tasindi=false;
function tasi(){if(tasindi||!GA||typeof SAVE==='undefined')return;tasindi=true;let v=null;try{v=localStorage.getItem('mranduv_grafik')}catch(e){}
 if(!v&&(SAVE.grafik==='dus'||SAVE.grafik==='yuk'))GA.ayarla(SAVE.grafik==='dus'?'dusuk':'yuksek');
 if('grafik' in SAVE){delete SAVE.grafik;try{save()}catch(e){}}}
function seviye(){if(GA)return KOD[GA.seviye()];const s=(typeof SAVE!=='undefined'&&SAVE.grafik)||'oto';if(s==='dus'||s==='yuk')return s;return MOBILE?'orta':'yuk'}
const AYAR={dus:{pr:1,sm:1024,sk:45,sis:.8},orta:{pr:1.5,sm:1024,sk:55,sis:1},yuk:{pr:MOBILE?2.25:2,sm:2048,sk:55,sis:1.35}};
let sisK=1;
// Yüksek grafikte gölge alanı dar (55 m), gölge daha keskin; telefonda dolgu yükü artmasın.
const gercekDpr=()=>GA?GA.gercekDpr():(devicePixelRatio||1);
function uygula(){const a=AYAR[seviye()];renderer.setPixelRatio(Math.min(gercekDpr(),a.pr));
 if(sun.shadow.mapSize.x!==a.sm){sun.shadow.mapSize.set(a.sm,a.sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 Object.assign(sun.shadow.camera,{left:-a.sk,right:a.sk,top:a.sk,bottom:-a.sk});sun.shadow.camera.updateProjectionMatrix();sun.shadow.needsUpdate=true;
 sisK=a.sis;try{setTOD(CUR_TOD)}catch(e){}try{resize()}catch(e){}}
const _st=setTOD;setTOD=function(k){_st(k);if(sisK!==1){scene.fog.near*=sisK;scene.fog.far*=sisK}};
const SECIM=['oto','dusuk','orta','yuksek'];
const ESKI={oto:'Otomatik',dusuk:'Düşük',orta:'Orta',yuksek:'Yüksek'},ESKI_EN={oto:'Auto',dusuk:'Low',orta:'Medium',yuksek:'High'};
function ad(v){if(GA)return v==='oto'?GA.deger('oto'):GA.etiket(v);return (L==='tr'?ESKI:ESKI_EN)[v]}
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowGrafik'))return;const r=document.createElement('div');r.className='setrow';r.id='rowGrafik';
 r.innerHTML='<span id="sGrafikL"></span><span>'+SECIM.map(v=>'<button class="btn sm" data-gr="'+v+'"></button>').join(' ')+'</span>';
 const ref=document.getElementById('rowKisa')||document.getElementById('rowBil')||document.getElementById('setErase').parentNode;pb.insertBefore(r,ref);
 r.querySelectorAll('[data-gr]').forEach(b=>b.addEventListener('click',()=>{if(GA)GA.ayarla(b.dataset.gr);else{SAVE.grafik={oto:'oto',dusuk:'dus',orta:'oto',yuksek:'yuk'}[b.dataset.gr];save();uygula()}yaz()}));yaz()}
function yaz(){const r=document.getElementById('rowGrafik');if(!r)return;document.getElementById('sGrafikL').textContent=L==='tr'?'Grafik':'Graphics';const s=GA?GA.secim():'oto';r.querySelectorAll('[data-gr]').forEach(b=>{b.textContent=ad(b.dataset.gr);b.classList.toggle('gold',s===b.dataset.gr)})}
if(GA)GA.kur({dil:()=>(typeof L!=='undefined'&&L==='en')?'en':'tr',kendiliginden:false});
addEventListener('mranduv-grafik',()=>{try{uygula()}catch(e){}yaz()});   // elle seçim ya da Otomatik'in takılınca inmesi
const _t=setInterval(()=>{if(document.querySelector('#setp .pbody')&&typeof SAVE!=='undefined'){clearInterval(_t);tasi();satir();uygula()}},300);
/* dil değişip Ayarlar yeniden dolunca düğme yazıları da hemen o dile geçer */const _fsD=fillSettings;fillSettings=function(){_fsD.apply(this,arguments);yaz()};
addEventListener('click',()=>setTimeout(yaz,0),true);
window.GRAFIK={uygula,seviye};
})();
