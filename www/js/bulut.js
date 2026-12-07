/* Kervan Yolu · BULUTLAR (Emre, 7 Aralık 2026: "gerçekçiliğin zirvesi"; Gemini önerisi: gün batımında bulut tonlaması).
   Eski 18 bulut limanın çevresine sabitti; 10–20 km'lik gerçek rotada tır uzaklaşınca gökyüzü boş kalıyordu. Artık bulutlar gök
   katmanıdır: kameranın çevresinde ufkun 3–24° üstünde durur, rüzgârla çok yavaş kayar, her zaman görünür.
   Doku elde çizilir (kümülüs: üstü güneşte parlak, tabanı gri ve düz). Renk günün saatine göre: öğle beyaz, sabah pembe, akşam turuncu
   alt yüz, gece koyu ve seyrek. Bölge yağmurluysa (G.rain) bulutlar koyulaşır ve çoğalır. Tek doku atlası, 30 sprite. */
(function(){
'use strict';
const N=30;let B=null,T=null,sonTod=null;
function rnd(s){let x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
function doku(){const W=512,H=256,c=document.createElement('canvas');c.width=W;c.height=H*2;const q=c.getContext('2d');
 for(let v=0;v<2;v++){const oy=v*H;// iki çeşit: kabarık kümülüs, yayvan stratokümülüs
  const n=v?26:38;for(let k=0;k<n;k++){const t=k/n;const x=W*(.12+.76*rnd(k*3.1+v))+0,yb=oy+H*(.78-(v?.18:.42)*Math.pow(Math.sin(Math.PI*(x/W)),1.3)*rnd(k*7.7+v*3));
   const r=(v?28:38)+rnd(k*5.3+v)*(v?30:46);const y=yb-r*.35;const g=q.createRadialGradient(x-r*.25,y-r*.35,r*.1,x,y,r);
   g.addColorStop(0,'rgba(255,255,255,0.95)');g.addColorStop(.55,'rgba(246,248,252,0.75)');g.addColorStop(1,'rgba(235,240,248,0)');q.fillStyle=g;q.beginPath();q.arc(x,y,r,0,7);q.fill()}
  // taban gölgesi ve düz alt kenar
  const sg=q.createLinearGradient(0,oy+H*.35,0,oy+H*.8);sg.addColorStop(0,'rgba(120,130,150,0)');sg.addColorStop(1,'rgba(120,130,150,0.55)');
  q.globalCompositeOperation='source-atop';q.fillStyle=sg;q.fillRect(0,oy,W,H);q.globalCompositeOperation='destination-out';
  const kg=q.createLinearGradient(0,oy+H*.8,0,oy+H*.9);kg.addColorStop(0,'rgba(0,0,0,0)');kg.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=kg;q.fillRect(0,oy+H*.8,W,H*.2);q.globalCompositeOperation='source-over'}
 const t=new THREE.CanvasTexture(c);t.anisotropy=2;return t}
const RENK={sabah:['#ffe6e0',.8],ogle:['#ffffff',.9],aksam:['#ffd1a3',.85],gece:['#56607a',.32]};
function kur(){T=doku();B=[];for(let i=0;i<N;i++){const tx=T.clone();tx.needsUpdate=true;const v=i%3===0?1:0;tx.repeat.set(1,.5);tx.offset.set(0,v?0:.5);
  const m=new THREE.SpriteMaterial({map:tx,transparent:true,fog:false,depthWrite:false,opacity:.85});const s=new THREE.Sprite(m);
  const a=rnd(i*1.7)*Math.PI*2,el=(3+Math.pow(rnd(i*2.9),1.6)*21)*Math.PI/180,d=2200+rnd(i*4.1)*650,w=(v?900:620)+rnd(i*5.9)*700;
  s.userData.b={a,el,d,w,h:w*(v?.3:.42),hiz:.000004+rnd(i*8.3)*.000006,yag:rnd(i*9.1)<.45};s.renderOrder=-4;scene.add(s);B.push(s)}}
function adim(dt){if(typeof scene==='undefined'||typeof camera==='undefined')return;if(!B)kur();
 if(world&&world.clouds)for(const s of world.clouds)s.visible=false;
 const tod=typeof CUR_TOD!=='undefined'?CUR_TOD:'ogle',yag=!!(typeof G!=='undefined'&&G&&G.rain);const R=RENK[tod]||RENK.ogle;const col=new THREE.Color(R[0]);if(yag)col.lerp(new THREE.Color(tod==='gece'?'#30343c':'#9aa1aa'),.65);
 const cp=camera.position;for(const s of B){const b=s.userData.b;b.a+=b.hiz*(dt||.016)*60;const cx=Math.cos(b.el)*b.d;
  s.position.set(cp.x+Math.cos(b.a)*cx,cp.y+Math.sin(b.el)*b.d,cp.z+Math.sin(b.a)*cx);s.scale.set(b.w,b.h,1);
  s.material.color.copy(col);s.material.opacity=R[1];s.visible=(yag||!b.yag)&&(tod!=='gece'||b.el<.25)}}
addEventListener('load',()=>{if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim(dt)}catch(e){console.log('bulut',e)}return r}}});
window.BULUT={adim,liste:()=>B};
})();
