/* Kervan Yolu · GRAFİK KALİTESİ (App Store yorumu, 5 Aralık 2026: "oyun kalitesi düzeltilirse çok iyi oyun olur").
   Ayarlar › Grafik: Otomatik (varsayılan; cihaza göre), Düşük (eski telefonlar: akıcılık), Yüksek (keskin görüntü, ince gölge, uzak görüş).
   Otomatik: masaüstünde Yüksek, telefonda dengeli ayar (1.3.0'daki görüntü). Tek yer burası. */
(function(){
const TR={satir:'Grafik',oto:'Otomatik',dus:'Düşük',yuk:'Yüksek'},EN={satir:'Graphics',oto:'Auto',dus:'Low',yuk:'High'};
const M=()=>L==='tr'?TR:EN;
function seviye(){const s=(typeof SAVE!=='undefined'&&SAVE.grafik)||'oto';if(s==='dus'||s==='yuk')return s;const c=navigator.hardwareConcurrency||4;const dpr=devicePixelRatio||1;
 if(!MOBILE)return 'yuk';return 'orta'}/* telefonda iOS çekirdek sayısını gizler; otomatik bugünkü dengeli ayar, Yüksek isteyene */
const AYAR={dus:{pr:1,sm:1024,sk:45,sis:.8},orta:{pr:1.5,sm:1024,sk:55,sis:1},yuk:{pr:MOBILE?2.25:2,sm:2048,sk:55,sis:1.35}};
let sisK=1;
// Yüksek grafikte gölge alanı dar (55 m), gölge daha keskin; telefonda dolgu yükü artmasın.

function uygula(){const a=AYAR[seviye()];renderer.setPixelRatio(Math.min(devicePixelRatio||1,a.pr));
 if(sun.shadow.mapSize.x!==a.sm){sun.shadow.mapSize.set(a.sm,a.sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 Object.assign(sun.shadow.camera,{left:-a.sk,right:a.sk,top:a.sk,bottom:-a.sk});sun.shadow.camera.updateProjectionMatrix();sun.shadow.needsUpdate=true;
 sisK=a.sis;try{setTOD(CUR_TOD)}catch(e){}try{resize()}catch(e){}}
const _st=setTOD;setTOD=function(k){_st(k);if(sisK!==1){scene.fog.near*=sisK;scene.fog.far*=sisK}};
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowGrafik'))return;const r=document.createElement('div');r.className='setrow';r.id='rowGrafik';
 r.innerHTML='<span id="sGrafikL"></span><span><button class="btn sm" data-gr="oto"></button> <button class="btn sm" data-gr="dus"></button> <button class="btn sm" data-gr="yuk"></button></span>';
 const ref=document.getElementById('rowKisa')||document.getElementById('rowBil')||document.getElementById('setErase').parentNode;pb.insertBefore(r,ref);
 r.querySelectorAll('[data-gr]').forEach(b=>b.addEventListener('click',()=>{SAVE.grafik=b.dataset.gr;save();uygula();yaz()}));yaz()}
function yaz(){const r=document.getElementById('rowGrafik');if(!r)return;document.getElementById('sGrafikL').textContent=M().satir;const s=SAVE.grafik||'oto';r.querySelectorAll('[data-gr]').forEach(b=>{b.textContent=M()[b.dataset.gr];b.classList.toggle('gold',s===b.dataset.gr)})}
const _t=setInterval(()=>{if(document.querySelector('#setp .pbody')&&typeof SAVE!=='undefined'){clearInterval(_t);satir();uygula()}},300);
addEventListener('click',()=>setTimeout(yaz,0),true);
window.GRAFIK={uygula,seviye};
})();
