/* bina-model.js — Türk taşra yapıları Blender modeli (araclar/bina/bina.py → model/bina.glb; 16 Aralık 2026, vitrin bölümü kalite turu)
   Kutu binaların yerine: köy evi (k1), iki katlı ev (k2), apartman (k3..k7: zemin kat dükkân + tente, çıkmalı balkonlar, saçaklı kırma çatı,
   güneş enerjili su ısıtıcısı, baca, anten, klima). Pencereler eski cephe dokusundan (cephe(); gece ışıkları hava.js pencereYama ile aynen yanar).
   js/dunya.js yapiKur her kat grubu için BINA_MODEL.var(key) sorar; model yoksa (file:// denetimleri, yükleme hatası) eski kutular kurulur.
   Ölçü: OSM taban alanına göre en/boy ölçeklenir ama pencereler bozulmasın diye 0,8..1,3 arasında; kat yüksekliği değişmez. */
(function(){
const V={};let hazir=false;
let dukT=null;function dukkanDoku(){if(dukT)return dukT;const c=document.createElement('canvas');c.width=256;c.height=192;const g=c.getContext('2d');
 /* bir bölme (4 m) zemin kat: subasman taşı, vitrin camı (alüminyum doğrama), kepenk kutusu, yazısız tabela bandı (reklam kuralı: başka marka yok) */
 g.fillStyle='#e8e2d6';g.fillRect(0,0,256,192);g.fillStyle='#9b958b';g.fillRect(0,168,256,24);g.fillStyle='#7f7a72';g.fillRect(0,166,256,3);
 g.fillStyle='#d9d3c6';g.fillRect(0,0,256,30);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,28,256,3);
 g.fillStyle='#5f6469';g.fillRect(16,36,224,10);g.fillStyle='#4a4f53';g.fillRect(16,46,224,3);
 g.fillStyle='#8d949a';g.fillRect(16,50,224,116);const gr=g.createLinearGradient(0,52,0,164);gr.addColorStop(0,'#3f5361');gr.addColorStop(.55,'#2b3a45');gr.addColorStop(1,'#1f2a32');
 g.fillStyle=gr;g.fillRect(21,54,140,108);g.fillRect(168,54,67,108);g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(30,54);g.lineTo(70,54);g.lineTo(40,162);g.lineTo(21,162);g.fill();
 g.fillStyle='#8d949a';g.fillRect(90,54,4,108);g.fillStyle='rgba(210,190,150,.18)';g.fillRect(24,120,134,40);g.fillStyle='#c9b98f';g.fillRect(200,108,3,10);
 dukT=new THREE.CanvasTexture(c);dukT.wrapS=dukT.wrapT=THREE.RepeatWrapping;dukT.anisotropy=4;return dukT}
let kirT=null;function kiremitDoku(){if(kirT)return kirT;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#b5573a';g.fillRect(0,0,128,128);for(let r=0;r<8;r++){const y=r*16;for(let k=0;k<9;k++){const x=k*16-(r%2)*8;const l=40+Math.random()*14;
  g.fillStyle=`hsl(${12+Math.random()*8},55%,${l}%)`;g.fillRect(x+1,y+1,14,13);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+1,y+12,14,3);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+3,y+2,3,9)}}
 kirT=new THREE.CanvasTexture(c);kirT.wrapS=kirT.wrapT=THREE.RepeatWrapping;kirT.repeat.set(2,4);kirT.anisotropy=4;return kirT}
const MAT={};function malzeme(ad,glbMat){if(MAT[ad])return MAT[ad];let m;
 if(ad==='siva')m=new THREE.MeshLambertMaterial({map:window.cephe()});
 else if(ad==='dukkan')m=new THREE.MeshLambertMaterial({map:dukkanDoku()});
 else if(ad==='kiremit')m=new THREE.MeshLambertMaterial({map:kiremitDoku()});
 else if(ad==='yapi')m=new THREE.MeshLambertMaterial({vertexColors:true});/* beton, demir, güneş paneli, depo, baca, klima, tente: renk köşe renginden (tek çizim çağrısı) */
 else{const c=glbMat&&glbMat.color?glbMat.color.clone():new THREE.Color('#cccccc');m=ad==='panel'||ad==='tank'||ad==='demir'?new THREE.MeshPhongMaterial({color:c,shininess:ad==='panel'?90:40,specular:0x666666}):new THREE.MeshLambertMaterial({color:c})}
 m.name='bina_'+ad;return MAT[ad]=m}
try{if(THREE.GLTFLoader)new THREE.GLTFLoader().load('model/bina.glb?v=2',gl=>{gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(!o.isMesh)return;
  const [v,ad]=o.name.split('_');if(!v||!ad)return;const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);/* Blender dışa aktarımı bizim köşe rengini ikinci kanala (COLOR_1) yazıyor, ilki boş beyaz */if(geo.attributes.color_1){geo.setAttribute('color',geo.attributes.color_1);geo.deleteAttribute('color_1')}geo.computeBoundingBox();(V[v]=V[v]||{parca:{},min:new THREE.Vector3(1e9,1e9,1e9),max:new THREE.Vector3(-1e9,-1e9,-1e9)});
  V[v].parca[ad]={geo,mat:o.material};if(ad==='siva'||ad==='dukkan'){V[v].min.min(geo.boundingBox.min);V[v].max.max(geo.boundingBox.max)}});
  for(const v in V){V[v].W=V[v].max.x-V[v].min.x;V[v].D=V[v].max.z-V[v].min.z}hazir=true},undefined,()=>{})}catch(e){}
let _tk=0;const dm=new THREE.Object3D(),col=new THREE.Color(),ak=new THREE.Color('#ffffff');
window.BINA_MODEL={
 hazir:()=>hazir,
 /* kat anahtarı ('k1'..'k7'; 's' sanayi kutu kalır) → varyant */
 var(key){if(!hazir||key==='s')return null;const n=Math.max(1,Math.min(7,+key.slice(1)||1));return V['k'+n]||null},
 /* en/boyu modelin ölçüsüne çek (pencereler bozulmasın): kaide, katı dünya ve kenar kuralları bu ölçüyle çalışır */
 olcu(M,L,pay){for(const b of L){let sx=Math.max(.8,Math.min(1.3,b[2]/M.W)),sz=Math.max(.8,Math.min(1.3,b[3]/M.D));
   /* model OSM tabanından büyük olabilir (küçük köy evi en az 0,8 × model): yola kalan paya sığmazsa küçülür (0,6'ya kadar), sığmazsa konmaz.
      Kenar denetimi 16 Ara 2026: ölçü yalnız OSM'ye göre ayarlanınca Çanakkale'de 7, Hatay ve Bolu'da 4'er bina köşesi asfalta değiyordu. */
   if(pay){const hd=pay(b),cur=Math.hypot(M.W*sx,M.D*sz)/2;if(cur>hd){const k=Math.max(0,hd)/cur;sx*=k;sz*=k}}
   if(Math.min(sx,sz)<.6){b.gizle=1;sx=sz=.001}b[2]=M.W*sx;b[3]=M.D*sz;b.sx=sx;b.sz=sz}},
 tak(g,M,L,taban){const kim_=++_tk;for(const ad in M.parca){const P=M.parca[ad];const im=new THREE.InstancedMesh(P.geo,malzeme(ad,P.mat),L.length);
   L.forEach((b,i)=>{const t=taban(b);dm.position.set(b[0],t[1]+.02,b[1]);dm.rotation.set(0,b[5],0);dm.scale.set(b.sx||1,b.gizle?.001:1,b.sz||1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);
    if(ad==='siva'||ad==='parapet'){col.set(b[6]);if(ad==='parapet')col.lerp(ak,.35);im.setColorAt(i,col)}});
   if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;
   im.userData.binaV=kim_;if(ad==='siva')im.userData.bina=1;else im.userData.binaParca=1;g.add(im)}}
};
})();
