// Mr. Anduv! FM v2.2 denetimi: otomatik radyo jingle çalarken dış müzik gelirse jingle bitince radyo çalmamalı.
// Kullanım: node araclar/testler/fm-nesil-denetimi.cjs www/muzik/mranduv-fm.js
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
let plays=0, timers=[], listeners={};
global.window=global; global.localStorage={getItem:()=>JSON.stringify({acik:true}),setItem(){}};
global.requestAnimationFrame=()=>{};
global.setTimeout=(f,ms)=>{timers.push(f);return 1};
global.addEventListener=(e,f)=>{(listeners[e]=listeners[e]||[]).push(f)};
global.navigator={onLine:true};
class A{constructor(){this.l={};this.volume=1}setAttribute(){}addEventListener(e,f){this.l[e]=f}play(){plays++;return Promise.resolve()}pause(){}}
global.Audio=A;
const node=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='gain'||k==='frequency'||k==='detune')?(t[k]={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}):(()=>{})});
global.AudioContext=class{constructor(){this.state='running';this.currentTime=0;this.destination={}}createGain(){return node()}createBiquadFilter(){return node()}createOscillator(){return node()}}; let disOn=false;
global.SesKurtarici={disMuzik:()=>disOn};
global.fetch=()=>Promise.resolve({json:()=>({parcalar:[{d:'a.m4a',ad:'A'}]})});
eval(src);
(async()=>{await MrAnduvFM.kur({});
 MrAnduvFM.oyunBasladi(); // otomatik radyo, jingle (ac yok -> sonra hemen? ) 
 disOn=true; listeners['mranduv-dismuzik'].forEach(f=>f());
 timers.splice(0).forEach(f=>f());
 console.log('plays after dismuzik:',plays, MrAnduvFM.durum().mod);
 process.exit(plays===0&&MrAnduvFM.durum().mod==='yok'?0:1);})();
