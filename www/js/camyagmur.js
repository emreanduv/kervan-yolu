/* Kervan Yolu · CAMDA YAĞMUR (7 Aralık 2026). Kabin içinden bakarken ön camda yağmur damlaları: düşer, birleşip büyüyen damla aşağı süzülür,
   hızlanınca hava akımı damlaları yukarı iter; silecek kolunun taradığı yay temizlenir (kol açısı js/genis.js ile aynı formülden: EXT.silecek()).
   Tek tuval dokusu, ön cam düzleminin hemen içinde; yağmur yoksa ya da kabin içinde değilken çizilmez. Düşük grafikte damla sayısı yarıya iner. */
(function(){
const W=512,H=256,CW=2.5,CH=1.25,CY=3.42,CZ=-5.335;
const PIV=[-1.0,-.06].map(x=>({x:(x+CW/2)/CW*W,y:(1-(2.82-(CY-CH/2))/CH)*H}));const PX=W/CW;// metre başına piksel
let cv=null,q=null,tex=null,mesh=null,D=[],eskiA=null,son=0;
function kur(){const cab=truck&&truck.cab&&truck.cab.g;if(!cab)return false;if(mesh&&mesh.parent===cab)return true;
 cv=document.createElement('canvas');cv.width=W;cv.height=H;q=cv.getContext('2d');tex=new THREE.CanvasTexture(cv);
 mesh=new THREE.Mesh(new THREE.PlaneGeometry(CW,CH),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:1}));
 mesh.position.set(0,CY,CZ);mesh.rotation.x=-.08;mesh.renderOrder=6;mesh.name='camda yagmur';mesh.userData.gecirgen=1;mesh.visible=false;cab.add(mesh);D=[];return true}
function kolAci(w){return -1.5+(Math.sin(w-Math.PI/2)*.5+.5)*1.75}
function kolYon(a){return Math.atan2(Math.cos(a),-Math.sin(a))}// tuvalde: x sağa, y yukarı (sonra çevrilir)
function adim(dt){const S=window.EXT&&EXT.silecek?EXT.silecek():null;const ic=typeof camMode!=='undefined'&&camMode===1&&typeof phase!=='undefined'&&phase==='drive';
 if(!S||!kur())return;const yag=S.rainOn;if(!ic||(!yag&&!D.length)){mesh.visible=false;if(!yag)D=[];return}
 son+=dt;if(son<1/24)return;const h=son;son=0;
 let dus=false;try{dus=GRAFIK.seviye()==='dus'}catch(e){}
 const sp=Math.abs(truck.v.speed);
 // yeni damlalar
 if(yag){const n=(dus?14:30)*h*(1+sp/14);for(let k=0;k<n;k++){if(D.length>(dus?140:300))break;D.push({x:Math.random()*W,y:Math.random()*H,r:1.6+Math.random()*2.6,vy:0,a:.55+Math.random()*.35})}}
 // hareket: büyük damla süzülür, hız varken hava akımı yukarı ve dışa iter
 const hava=Math.max(0,sp-6)*2.2;
 for(const d of D){if(d.r>3.6)d.vy=Math.min(70,d.vy+h*90);d.y+=d.vy*h-hava*h*(.4+d.r*.15);d.x+=(d.x-W/2)/W*hava*h*.6;if(Math.random()<h*.6)d.r=Math.min(6,d.r+.3)}
 // silecek: önceki ve şimdiki kol açısı arasındaki yay temizlenir
 const a=kolAci(S.wipe);if(eskiA!=null&&yag){const lo=Math.min(a,eskiA)-.04,hi=Math.max(a,eskiA)+.04;
  D=D.filter(d=>{for(const p of PIV){const dx=(d.x-p.x)/PX,dy=(p.y-d.y)/PX,L=Math.hypot(dx,dy);if(L<.08||L>.97)continue;const t=Math.atan2(-dx,dy);if(t>=lo&&t<=hi)return false}return true})}
 eskiA=a;
 D=D.filter(d=>d.y>-6&&d.y<H+6&&d.x>-6&&d.x<W+6);if(!yag)D=D.filter(()=>Math.random()>h*.5);
 // çiz
 q.clearRect(0,0,W,H);
 for(const d of D){const r=d.r,ry=r*(1+Math.min(1.6,d.vy/40));q.globalAlpha=d.a;
  q.fillStyle='rgba(30,38,46,.42)';q.beginPath();q.ellipse(d.x,d.y,r,ry,0,0,7);q.fill();
  q.fillStyle='rgba(240,246,252,.75)';q.beginPath();q.ellipse(d.x-r*.3,d.y-ry*.35,r*.45,ry*.4,0,0,7);q.fill();
  if(d.vy>20){q.fillStyle='rgba(200,215,225,.14)';q.fillRect(d.x-r*.35,d.y-ry-d.vy*.25,r*.7,d.vy*.25)}}
 q.globalAlpha=1;tex.needsUpdate=true;mesh.visible=true}
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim(dt||1/60)}catch(e){}return r}});
window.CAMYAGMUR={say:()=>D.length,ileri:(t)=>{for(let k=0;k<t*24;k++)adim(1/24)}};
})();
