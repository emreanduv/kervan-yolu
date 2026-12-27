/* his.js — Oyun hissi (Gelişim Defteri G117 + G127; 16 Aralık 2026)
   Tır bir şeye çarpınca ya da yük hasar alınca: kamera kısa bir sarsıntıyla titrer (travma², çok yavaş gürültü, 1,6/sn sönüm),
   telefon titrer (Capacitor Haptics; yoksa navigator.vibrate). Sarsıntı hasarla orantılı: hafif sürtünme fark edilir ama rahatsız
   etmez, sert darbe belirgindir. Kaynak tek: G.dmg artışı (bütün hasar yolları oradan geçer: çarpma, etüt, kar duvarı, montaj).
   Kabin içinde sarsıntı daha küçük (kabin zaten pürüzle sallanıyor). Cihazın "Hareketi azalt" ayarına ve Ayarlar › Sarsıntı ve
   titreşim satırına (Açık/Kapalı, SAVE.his) uyar. */
(function(){
const TR={satir:'Sarsıntı ve titreşim',ac:'Açık',kap:'Kapalı'},EN={satir:'Shake and vibration',ac:'On',kap:'Off'};
const M=()=>(typeof L!=='undefined'&&L==='en')?EN:TR;
const azalt=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const acik=()=>typeof SAVE==='undefined'||SAVE.his!==false;
let trav=0,son=null,birik=0,sonG=null,tT=0,bT=0;const o=new THREE.Vector3();
const titret=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
/* tek titreşim kapısı: ayar kapalıysa hiçbir yol titretmez; aynı darbede iki istek gitmez (140 ms) */
function titre(s){if(!acik())return;const now=performance.now();if(now-tT<140)return;tT=now;
 /* navigator.vibrate titresim.js'in tek kapısıdır (Haptics, oyun kolu, yedek); Haptics'i burada ayrıca çağırıp reddinde yine
    navigator.vibrate'e (yani yine Haptics'e) dönmek çift istek ve yakalanmamış ret üretiyordu (ChatGPT, KY #34) */
 titret(Math.round(18+s*50))}
/* oyunun eski titre(g) çağrıları (trafik çarpması, yoldan çıkma, kanat sürtmesi, etüt, kar duvarı…) da bu kapıdan geçer */
const eskiTitre=window.titre;if(typeof eskiTitre==='function')window.titre=function(g){if(!acik())return;const now=performance.now();if(now-tT<140)return;tT=now;return eskiTitre.apply(this,arguments)};
window.HIS={vur(s){s=Math.max(0,Math.min(1,s));try{window.SESTIR&&SESTIR.carp(s)}catch(e){}if(!acik())return;trav=Math.min(1,trav+s);titre(s)},trav:()=>trav};
/* hasar izi: darbe, kare süresine göre ölçülür (eşik max(0,05; 6·dt)): yavaş süren hasar (yoldan çıkma ≈1,4/sn, kanat sürtmesi,
   kar duvarı) düşük FPS'te de darbe sayılmaz (20 FPS'te her kare gümleme çalıyordu; ChatGPT, KY #34). Gerçek çarpmalar ≥2.
   Yavaş hasar birikir, 0,5'te yalnız hafif kamera sarsıntısı (ses ve titreşim yok; uyarı titreşimini oyun zaten veriyor),
   en çok 1,5 sn'de bir. Yeni sefer (yeni G) ya da hasarın düşmesi izi ve eski seferin travmasını sıfırlar. */
function izle(dt){if(typeof G==='undefined'||!G||G.dmg==null){son=null;birik=0;return}
 if(G!==sonG){sonG=G;son=null;birik=0;trav=0;o.set(0,0,0)}
 if(son!=null){const d=G.dmg-son,now=performance.now();if(d<0)birik=0;else if(d>=Math.max(.05,6*Math.min(dt||.016,.25))){birik=0;HIS.vur(Math.min(1,.18+d/10))}
  else if((birik+=d)>=.5){birik=0;if(acik()&&now-bT>1500){bT=now;trav=Math.min(1,trav+.15)}}}son=G.dmg}
const asil=window.updCamera;
if(typeof asil==='function'){window.updCamera=function(dt){camera.position.sub(o);o.set(0,0,0);/* önceki karenin sarsıntısı geri alınır: takip kamerası kaymaz */asil.apply(this,arguments);izle(dt);
 if(typeof state!=='undefined'&&state!=='play')return;/* molada ve menüde sarsıntı durur, travma sönmez (G128) */
 if(trav>0&&acik()){const k=(typeof camMode!=='undefined'&&camMode===1)?.35:1;const a=trav*trav*(azalt()?.25:1)*k;const t=performance.now()/1000;
  o.set(Math.sin(t*37.1)+Math.sin(t*23.7)*.5,Math.sin(t*41.3+1.7)*.8,Math.sin(t*29.9+.6)+Math.sin(t*17.3)*.4).multiplyScalar(a*.32);
  camera.position.add(o);camera.rotateZ(Math.sin(t*33.3)*a*.012)}
 trav=Math.max(0,trav-(dt||.016)*1.6)}}
/* teslim ödülü sesi: rapor açılınca para, hasarsız ve cezasızsa yazar kasa */
const rap=window.showReport;if(typeof rap==='function'){window.showReport=function(){const r=rap.apply(this,arguments);try{window.SESTIR&&SESTIR.odul((G.dmg||0)<.5&&!G.tickets)}catch(e){}return r}}
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowHis'))return;const r=document.createElement('div');r.className='setrow';r.id='rowHis';
 r.innerHTML='<span id="sHisL"></span><span><button class="btn sm" data-h="1"></button> <button class="btn sm" data-h="0"></button></span>';
 const dm=document.getElementById('rowDisMz')||document.getElementById('rowFM');pb.insertBefore(r,dm?dm.nextSibling:pb.firstChild);
 r.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{SAVE.his=b.dataset.h==='1';try{save()}catch(e){}yaz();if(SAVE.his)titre(.4)}));yaz()}
function yaz(){const r=document.getElementById('rowHis');if(!r)return;document.getElementById('sHisL').textContent=M().satir;
 r.querySelectorAll('[data-h]').forEach(b=>{b.textContent=b.dataset.h==='1'?M().ac:M().kap;b.classList.toggle('gold',(b.dataset.h==='1')===acik())})}
/* dil değişip Ayarlar yeniden dolunca düğme yazıları da hemen o dile geçer */const _fsD=fillSettings;fillSettings=function(){_fsD.apply(this,arguments);yaz()};
setInterval(()=>{satir();yaz()},1500);setTimeout(satir,300);
})();
