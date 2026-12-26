/* Kervan Yolu · HAVA SEÇİMİ (Emre, 25 Aralık 2026: "açık, yağmurlu, karlı, sisli ve otomatik seçeneği de eklenmeli").
   Serbest Sürüş › Hava: Otomatik / Açık / Yağmurlu / Karlı / Sisli. Varsayılan Otomatik.
   Otomatik: bölgenin iklimi ve cihazın takvimdeki ayına göre her seferde bir kez seçilir (kışın İç Anadolu'da kar, Karadeniz'de yağmur ve sis, yazın Ege'de açık).
   Kariyerde hava seferin kendisinden gelir (değişmez). Uygulanan hava G.wx'te; window.HAVA.durum() denetim içindir. */
(function(){
const TR={wx_oto:'Otomatik',snow:'Karlı',fog:'Sisli',t_kar:'Kar yağıyor: yol kaygan, mesafeni aç, yavaş sür.',t_sis:'Yoğun sis: görüş kısa, farlarını yak, hızını düşür.',t_acik:'Hava açık, yol kuru.',t_hava:'Hava: {h}'};
const EN={wx_oto:'Automatic',snow:'Snowy',fog:'Foggy',t_kar:'Snow is falling: the road is slippery, keep your distance, drive slow.',t_sis:'Dense fog: short visibility, lights on, slow down.',t_acik:'Clear skies, dry road.',t_hava:'Weather: {h}'};
Object.assign(STR.tr,TR);Object.assign(STR.en,EN);
const SEC=['oto','clear','rain','snow','fog'];
// bölge iklimi: [kış, bahar/güz, yaz] için {kar, yağmur, sis} olasılıkları
const IKLIM={
 marmara:[{k:.12,y:.35,s:.08},{k:0,y:.25,s:.05},{k:0,y:.08,s:.02}],
 trakya:[{k:.15,y:.3,s:.12},{k:0,y:.22,s:.06},{k:0,y:.08,s:.02}],
 ege:[{k:.04,y:.32,s:.05},{k:0,y:.18,s:.03},{k:0,y:.03,s:0}],
 canakkale:[{k:.06,y:.32,s:.08},{k:0,y:.2,s:.05},{k:0,y:.04,s:.02}],
 hatay:[{k:0,y:.3,s:.04},{k:0,y:.15,s:.03},{k:0,y:.02,s:0}],
 sivas:[{k:.55,y:.08,s:.08},{k:.2,y:.2,s:.05},{k:0,y:.08,s:.02}],
 kapadokya:[{k:.45,y:.08,s:.06},{k:.15,y:.18,s:.04},{k:0,y:.06,s:.02}],
 karadeniz:[{k:.35,y:.25,s:.15},{k:.08,y:.35,s:.15},{k:0,y:.3,s:.12}],
 bolu:[{k:.45,y:.15,s:.15},{k:.12,y:.25,s:.12},{k:0,y:.12,s:.08}]};
const SISLI={karadeniz:1,bolu:1};
function mevsim(){const m=new Date().getMonth();return m===11||m<=1?0:(m>=5&&m<=8?2:1)}
function otoSec(r){const I=(IKLIM[r]||IKLIM.marmara)[mevsim()];const u=Math.random();if(u<I.k)return 'snow';if(u<I.k+I.y)return 'rain';if(u<I.k+I.y+I.s)return 'fog';return 'clear'}
let WX='clear',KAR=null,ilk=true;
function karKur(){if(KAR)return KAR;const N=MOBILE?1400:2400,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*120;pos[i*3+1]=Math.random()*60;pos[i*3+2]=(Math.random()-.5)*120}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.6,transparent:true,opacity:.95,depthWrite:false,map:TEX.soft}));p.frustumCulled=false;p.userData.gecirgen=1;p.userData.dinamik=1;p.visible=false;scene.add(p);KAR={pts:p,N};return KAR}
/* karlı havada arazi karla örtülür: zemin malzemesinin rengi dokunun açık yerlerinden başlayarak beyaza karışır (yollar açık kalır: küreme) */
const KU={value:0};
function ortu(){try{const T=world.terrain;if(!T)return;const S=new Set();T.traverse(o=>{if(o.isMesh&&o.material&&o.material.onBeforeCompile!==o.material.userData.karFn)S.add(o.material)});for(const m of S)ortuM(m)}catch(e){}}
function ortuM(m){try{/* gorsel.js arazi yamasını sonradan kurup onBeforeCompile'ı değiştirebilir: o zaman yeniden sarılır */const eski=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(eski)eski.call(this,sh,r);sh.uniforms.uKar=KU;sh.fragmentShader='uniform float uKar;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','if(uKar>0.){float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),clamp(uKar*(.7+l*.9),0.,.92));}\n#include <emissivemap_fragment>')};m.userData.karFn=m.onBeforeCompile;const ck=m.customProgramCacheKey;m.customProgramCacheKey=function(){return (ck?ck.call(this):'')+'karOrtu'};m.needsUpdate=true}catch(e){}}
function uygula(){const snowReg=!!RG().snow;ortu();KU.value=WX==='snow'?(snowReg?.45:.78):0;
 // kar yağışı: karlı bölgede bölgenin kendi tanecikleri, öbür bölgelerde bizimkiler
 const karAc=WX==='snow';
 if(KAR)KAR.pts.visible=false;
 if(snowReg){if(world.snow&&world.snow!==KAR)world.snow.pts.visible=karAc}
 else{if(world.snow===KAR)world.snow=null;if(karAc){const K=karKur();K.pts.visible=true;world.snow=K}}
 // yağmur
 if(window.EXT&&EXT.yagmur)EXT.yagmur(WX==='rain');else G.rain=WX==='rain';if(mode!=='career')G.mud=G.rain;
 // Karadeniz ve Bolu'nun yoğun sis kesimi Sisli'de mutlaka, Açık/Yağmurlu/Karlı'da hiç
 try{const Y=window.YOGUN_SIS&&YOGUN_SIS();if(Y&&Y.S&&mode!=='career')Y.S.on=WX==='fog'}catch(e){}
 setTOD(CUR_TOD)}
const _rg=resetGame;window.resetGame=resetGame=function(m,n){const r=_rg.apply(this,arguments);try{if(!G)return r;
 if(m==='career'){const j=G.job||{};WX=j.rain?'rain':(RG().snow?'snow':'clear')}else{const s=SEC.includes(SAVE.wx)?SAVE.wx:'oto';WX=s==='oto'?(navigator.webdriver?'clear':otoSec(REG)):s}/* denetimler (webdriver) Otomatik'te hep açık havada koşar, sonuçları zara bağlı olmasın */
 G.wx=WX;G.wxSoyle=1;uygula()}catch(e){console.log('hava',e)}return r};
// kar ve sis gökyüzünü, ışığı ve görüşü değiştirir (yağmurun ayarı genis.js'de)
function sarTOD(){const _sT=setTOD;window.setTOD=setTOD=function(k){_sT(k);try{if(!G||!scene.fog)return;const gece=k==='gece';
 if(WX==='snow'){const c=new THREE.Color(gece?0x262c35:0xc4ccd5);HOR.lerp(c,.6);TOP.lerp(c.clone().multiplyScalar(.9),.6);if(typeof updEnv==='function')updEnv();sun.intensity*=.32;hemi.intensity*=1.05;scene.fog.color.lerp(c,.6);scene.fog.near*=.5;scene.fog.far*=.55;if(scene.background&&scene.background.isColor)scene.background.lerp(c,.6)}
 else if(WX==='fog'&&!SISLI[REG]){const c=new THREE.Color(gece?0x1f242b:k==='aksam'?0x8d8e92:0xc6cbd0);HOR.lerp(c,.8);TOP.lerp(c,.7);if(typeof updEnv==='function')updEnv();sun.intensity*=.55;hemi.intensity*=1.1;scene.fog.color.copy(c);scene.fog.near=4;scene.fog.far=Math.min(scene.fog.far,170);if(scene.background&&scene.background.isColor)scene.background.copy(c)}}catch(e){}}}
/* ufuk.js ve başkaları setTOD'u load anında sarar; bizimki en dışta olsun diye onlardan sonra sarılır */
addEventListener('load',()=>setTimeout(()=>{sarTOD();try{if(G)setTOD(CUR_TOD)}catch(e){}},0));
// kar yolu kaydırır (kış lastiği bunun da bir kısmını geri verir: garaj.js EXT.wet üstünden)
addEventListener('load',()=>{if(!window.EXT)return;const _w=EXT.wet;EXT.wet=function(){const w=_w?_w():1;return WX==='snow'&&mode!=='career'&&!(RG().snow)?Math.min(w,.62):w};
 const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(!G)return r;
  if((WX==='fog'&&!SISLI[REG])||WX==='snow'){/* ufuk dağları ve bulutlar sisin ardında görünmez (ufuk.js/bulut.js görünürlüğü her karede yeniden yazar; bu adım onlardan sonra çalışır) */
   const U=window.UFUK&&UFUK.mesh();if(U&&WX==='fog')for(const p of U)for(const mm of p.g)mm.visible=false;
   const B=window.BULUT&&BULUT.liste();if(B&&WX==='fog')for(const b of B){const sp=b.s||b;if(sp&&'visible' in sp)sp.visible=false}}
  if(WX==='fog'&&!SISLI[REG]&&scene.fog){/* başka bir katman sisi önbellekten geri yazsa da görüş kısa kalır */if(scene.fog.far>170){scene.fog.far=170;scene.fog.near=4}}
  if(WX==='snow'){G.karT=(G.karT||0)+dt;if(G.karT>2){G.karT=0;ortu()}}/* yeni açılan arazi karoları da örtülsün */
  if(G.wxSoyle&&run&&phase==='drive'&&state==='play'){G.wxSoyle=0;const sx=WX==='snow'?'t_kar':WX==='fog'?'t_sis':WX==='clear'?(SAVE.wx==='oto'?'t_acik':null):null;if(sx)toast(T(sx),WX==='clear'?'#8ff0a4':'#cfe6ff',3.2)}}catch(e){}return r}});
// Menü: Serbest Sürüş'teki iki seçeneklik satırın yerine beş seçenek
const _rm=renderMenu;window.renderMenu=renderMenu=function(){_rm();try{if(SAVE.tab!=='free')return;const b=$('mBody');if(!b)return;const eski=b.querySelector('[data-wx]');const kap=eski&&eski.closest('.chips');if(!kap)return;
 kap.innerHTML=SEC.map(k=>`<div class="chip ${SAVE.wx===k?'on':''}" data-wx="${k}">${T(k==='oto'?'wx_oto':k)}</div>`).join('');
 kap.querySelectorAll('[data-wx]').forEach(c=>c.onclick=()=>{SAVE.wx=c.dataset.wx;save();renderMenu()})}catch(e){}};
window.HAVA={durum:()=>WX,sec:SEC,oto:otoSec,iklim:IKLIM};
})();
