/* Kervan Yolu · GECE SÜRÜŞÜ (7 Aralık 2026).
   1) Karşı farın kamaşması: gece karşıdan gelen aracın farı kameraya döndükçe ve yaklaştıkça ekranda yumuşak bir parlama (en güçlü tek far), yanında hafif ışık halkası.
   2) Kabin içinde göstergelerin ön camdaki silik turuncu-mavi yansıması (yalnız gece ve akşam, kabin kamerasında).
   Gerçek ışık değil; ekran üstü katman ve tek bir doku. Düşük grafikte yalnız kamaşma. */
(function(){
let el=null,ref=null,son=0;const _v=new THREE.Vector3(),_f=new THREE.Vector3(),_c=new THREE.Vector3();
function katman(){if(el)return el;el=document.createElement('div');el.id='farKamasma';el.style.cssText='position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .12s';
 el.innerHTML='<div style="position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,rgba(255,252,240,.95) 0%,rgba(255,236,200,.55) 12%,rgba(255,214,160,.18) 38%,rgba(255,200,140,0) 70%)"></div><div style="position:absolute;left:-40%;top:44%;width:180%;height:12%;border-radius:50%;background:radial-gradient(ellipse,rgba(255,240,215,.35),rgba(255,240,215,0) 70%)"></div>';
 document.body.appendChild(el);return el}
function yansima(){const cab=truck&&truck.cab&&truck.cab.g;if(!cab)return null;if(ref&&ref.parent===cab)return ref;
 const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');
 const t=(x,r,col)=>{const g=q.createRadialGradient(x,40,0,x,40,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,256,64)};
 t(70,34,'rgba(255,140,60,.55)');t(186,34,'rgba(255,140,60,.55)');t(128,26,'rgba(90,200,255,.5)');
 ref=new THREE.Mesh(new THREE.PlaneGeometry(.95,.24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
 // göstergenin (x -0,6) ön camda göze yansıyan yeri: camın alt kısmı, göstergenin hemen üstü
 ref.position.set(-.6,3.2,-5.31);ref.rotation.x=-.08;ref.renderOrder=7;ref.userData.gecirgen=1;ref.name='gosterge yansimasi';cab.add(ref);return ref}
function adim(dt){son+=dt||0;if(son<1/30)return;son=0;
 const gece=typeof CUR_TOD!=='undefined'&&(CUR_TOD==='gece'),aksam=typeof CUR_TOD!=='undefined'&&CUR_TOD==='aksam';
 const ic=typeof camMode!=='undefined'&&camMode===1,surus=typeof phase!=='undefined'&&phase==='drive'&&typeof state!=='undefined'&&state==='play';
 let dus=false;try{dus=GRAFIK.seviye()==='dus'}catch(e){}
 const r=yansima();if(r){r.visible=ic&&(gece||aksam)&&!dus;r.material.opacity=gece?.38:.16}
 const E=katman();if(!gece||!surus){E.style.opacity=0;return}
 let en=0,ex=0,ey=0;camera.getWorldPosition(_c);
 const L=[];try{if(typeof TRAF!=='undefined')L.push(...TRAF)}catch(e){}
 for(const c of L){if(!c.on||!c.g||!c.g.visible||!c._far||!c._far.sp.length)continue;
  const s=c._far.sp[0];s.getWorldPosition(_v);const d=_v.distanceTo(_c);if(d>110||d<4)continue;
  // aracın önü kameraya dönük mü
  _f.set(0,0,-1).applyQuaternion(c.g.getWorldQuaternion(new THREE.Quaternion()));const yon=_f.dot(_c.clone().sub(_v).normalize());if(yon<.75)continue;
  const p=_v.clone().project(camera);if(p.z>1||Math.abs(p.x)>1.1||Math.abs(p.y)>1.1)continue;
  const g=Math.pow(1-d/110,1.6)*Math.pow((yon-.75)/.25,2);if(g>en){en=g;ex=(p.x+1)/2*innerWidth;ey=(1-p.y)/2*innerHeight}}
 if(en<.02){E.style.opacity=0;return}
 const R=Math.round(innerHeight*(.18+en*.55));E.style.left=ex+'px';E.style.top=ey+'px';E.style.width=E.style.height=R*2+'px';E.style.transform='translate(-50%,-50%)';E.style.opacity=Math.min(.95,en*1.1).toFixed(2)}
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{adim(dt)}catch(e){}return r}});
window.GECE={adim:()=>{son=1;adim(0)}};
})();
