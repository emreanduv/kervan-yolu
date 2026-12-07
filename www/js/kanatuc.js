/* Kervan Yolu · KANAT UCU İŞARETİ (Emre'nin limandan ve sahadan gönderdiği gerçek fotoğraflar, 7 Aralık 2026):
   gerçek kanatların ucunda havacılık için kırmızı bantlar var (limanda istifte, gemide, dorsede ve dikili türbinde).
   bladeGeom() geometrisine kanatL yazılır; bu modül sahnede bu geometriyi kullanan her kanada iki kırmızı bant ekler:
   uçta (son %7) ve biraz içeride (%83–88). Bant kanadın kendi profilini izler, kanadı ancak 2 cm sarar. Katı değil. */
(function(){
'use strict';
const GEO=new Map();let MAT=null,t=0;
function bant(L,y0,y1){const k=L/40,c=L>50?1.45:1;const Y0=18*k;
 const sol=y=>-1*c+(-.25+1*c)*Math.min(1,Math.max(0,(y-Y0)/(L-Y0)));
 const sag=y=>{const a=.8*L;return y<a?.62*c:.62*c+(.2-.62*c)*Math.min(1,(y-a)/(L-a))};
 const sh=new THREE.Shape();sh.moveTo(sol(y0),y0);sh.lineTo(sag(y0),y0);sh.lineTo(sag(y1),y1);sh.lineTo(sol(y1),y1);sh.lineTo(sol(y0),y0);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.49,bevelEnabled:true,bevelThickness:.17,bevelSize:.14,bevelSegments:1,curveSegments:2});g.translate(0,1.8,-.24);return g}
function geo(L){if(!GEO.has(L)){const a=bant(L,L*.93,L),b=bant(L,L*.83,L*.88);GEO.set(L,[a,b])}return GEO.get(L)}
function tara(){if(typeof scene==='undefined')return;if(!MAT)MAT=new THREE.MeshLambertMaterial({color:0xc8202a});
 const L=[];scene.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.userData&&o.geometry.userData.kanatL&&!o.userData.ucVar)L.push(o)});
 for(const o of L){o.userData.ucVar=1;for(const g of geo(o.geometry.userData.kanatL)){const m=new THREE.Mesh(g,MAT);m.castShadow=o.castShadow;m.userData.gecirgen=1;m.userData.kanatUc=1;o.add(m)}}}
addEventListener('load',()=>{if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;t-=dt||.016;if(t<=0){t=2;try{tara()}catch(e){console.log('kanatuc',e)}}return r}}});
window.KANATUC={tara};
})();
