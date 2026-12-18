/* Kervan Yolu · ORTAM SESİ (G127 "sessiz sahne bırakılmaz", 12 Aralık 2026).
   Gündüz kırda kuşlar (yavaşlayınca ve dururken daha çok duyulur), limanda martılar.
   Gece, yağmurda ve karda kuşlar susar; kabin kamerasında boğuk ve kısık. Ses kapalıysa hiçbiri çalmaz.
   Kayıtlar CC0 (ses/LISANSLAR-SES.md): kuşlar isaiah658, martılar Rango Mango (OpenGameArt). */
(function(){
 let kus=null,kusG=null,martiB=[],sonMarti=0,kuruldu=false;
 function yukle(ad){return fetch('ses/'+ad+'.m4a').then(r=>{if(!r.ok&&r.status!==0)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{const p=AC.decodeAudioData(b,ok,no);if(p&&p.then)p.then(ok,no)}))}
 function kur(){if(kuruldu||typeof AC==='undefined'||!AC)return;kuruldu=true;
  yukle('kus').then(buf=>{kus=AC.createBufferSource();kus.buffer=buf;kus.loop=true;kusG=AC.createGain();kusG.gain.value=0;kus.connect(kusG);kusG.connect(AC.destination);kus.start()}).catch(()=>{});
  if(!martiB.length)['marti1','marti2','marti3'].forEach(a=>yukle(a).then(b=>martiB.push(b)).catch(()=>{}))}
 function adim(){try{if(typeof AC==='undefined'||!AC)return;if(kusG&&kusG.context!==AC){kus=null;kusG=null;kuruldu=false}/* ses motoru yeniden kurulduysa (ses-kurtarici v5) kuşlar yeni motora */kur();
  const oyun=typeof state!=='undefined'&&state==='play'&&!SAVE.muted;
  const gece=typeof CUR_TOD!=='undefined'&&CUR_TOD==='gece';
  const yagis=(typeof rainOn!=='undefined'&&rainOn)||(typeof RG==='function'&&RG().snow);
  const kabin=typeof camMode!=='undefined'&&camMode===1;
  const v=typeof truck!=='undefined'&&truck&&truck.v;const hiz=v?Math.abs(v.speed):0;
  const liman=v&&typeof yardMask==='function'?yardMask(v.x,v.z):0;
  if(kusG){const h=oyun&&!gece&&!yagis?(.05+.13*(1-Math.min(1,hiz/18)))*(1-.7*liman)*(kabin?.45:1):0;kusG.gain.setTargetAtTime(h,AC.currentTime,.8)}
  const t=AC.currentTime;
  if(oyun&&liman>.3&&martiB.length&&t-sonMarti>6+Math.random()*9){sonMarti=t;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=martiB[(Math.random()*martiB.length)|0];s.playbackRate.value=.94+Math.random()*.12;g.gain.value=(gece?.08:.22)*(kabin?.5:1);s.connect(g);g.connect(AC.destination);s.start()}
 }catch(e){}}
 setInterval(adim,500);
 window.ORTAM={durum:()=>({kus:kusG?+kusG.gain.value.toFixed(3):null,marti:martiB.length,son:+sonMarti.toFixed(1)})};
})();
