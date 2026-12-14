/* Kervan Yolu · SES KATMANI (7 Aralık 2026).
   Hava freni: tır frenle durunca kısa "pşşt" (dar bantlı gürültü, hızlı söner); park freni çekilince daha uzun bir boşalma.
   Kabin içi: kabin kamerasında motor sesi dışarıdan daha boğuk (alçak geçiren süzgecin tepesi iner).
   Bütün sesler AudioContext ile üretilir, dosya yok; ses kapalıysa çalmaz. */
(function(){
let hizEski=0,fren=0,sonPss=-9,noiseCache=new Map();
function pss(sure,ses){if(typeof AC==='undefined'||!AC||SAVE.muted)return;try{const t=AC.currentTime;if(t-sonPss<1.5)return;sonPss=t;if(window.SESTIR&&SESTIR.pss(sure))return;/* gerçek kayıt (ses-tir.js); yoksa sentez */
 const n=AC.createBufferSource(),key=AC.sampleRate+':'+sure;let b=noiseCache.get(key);if(!b){b=AC.createBuffer(1,Math.floor(AC.sampleRate*sure),AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;if(noiseCache.size>=8)noiseCache.clear();noiseCache.set(key,b)}n.buffer=b;
 const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(1500,t+sure);f.Q.value=.9;
 const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ses,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+sure);
 n.connect(f);f.connect(g);g.connect(AC.destination);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()};n.start();n.stop(t+sure+.05)}catch(e){}}
function adim(dt){if(typeof truck==='undefined'||!truck||typeof phase==='undefined'||phase!=='drive'||state!=='play')return;
 const sp=Math.abs(truck.v.speed);if(input.brake&&sp>1)fren=Math.min(3,fren+dt);else if(sp>2)fren=Math.max(0,fren-dt*.5);
 if(hizEski>.6&&sp<=.25&&fren>.25){pss(.55,.09);fren=0}
 hizEski=sp;
}
window.SESEK={pss,parkFreni:()=>pss(1.1,.07)};
// kabin içi boğukluk: ana betiğin ses güncellemesinden sonra süzgeç ve rüzgâr kısılır
function boguk(){try{if(!eng||!AC||typeof camMode==='undefined'||camMode!==1)return;const t=AC.currentTime;eng.f.frequency.cancelScheduledValues(t);eng.f.frequency.setTargetAtTime(240+(input.gas?150:0)+Math.abs(truck.v.speed)*4,t,.1);if(eng.s){eng.s.lp.frequency.cancelScheduledValues(t);eng.s.lp.frequency.setTargetAtTime(520+(input.gas?260:0),t,.1)}}catch(e){}}
addEventListener('load',()=>{if(typeof updAudio==='function'){const _u=updAudio;window.updAudio=updAudio=function(){_u();boguk()}}
 if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim(dt||1/60)}catch(e){}return r}});
})();
/* Sefer sonu fotoğrafı (7 Aralık 2026): teslim ekranında "Fotoğraf" düğmesi; mevcut fotoğraf modu (index.html FOTO) açılır, kapatınca teslim ekranına dönülür. */
(function(){addEventListener('load',()=>{const b=document.getElementById('rFoto');if(!b||typeof fotoAc!=='function')return;
 const yaz=()=>{b.innerHTML='&#x1F4F7;&#xFE0E; '+(typeof L!=='undefined'&&L==='en'?'Photo':'Fotoğraf')};yaz();
 let donus=false;b.onclick=()=>{donus=true;state='play';fotoAc()};
 const _k=fotoKapat;window.fotoKapat=fotoKapat=function(){_k.apply(this,arguments);if(donus){donus=false;state='over';show('over')}};
 const fk=document.getElementById('fKapat');if(fk)fk.onclick=()=>fotoKapat();
 const _s=typeof show==='function'?show:null;if(_s){window.show=show=function(id){const r=_s.apply(this,arguments);if(id==='over')yaz();return r}}})})();
