/* Kervan Yolu · AĞAÇ KARTLARI (G136, 12 Aralık 2026; Emre: "mevcut oyunlar daha gerçekçi").
   Poly Haven CC0 ağaç modelleri Blender'da yandan çizildi (mranduv-studio/blender/kervan-yolu/agac_kart.py),
   oyunda çapraz iki düzlemde (kart) durur: yaprakları, dalları, gövdesiyle gerçek ağaç.
   buildTrees bu kartları kullanır; dosya yüklenmediyse eski koni/küre ağaçlar kalır. Gölge düşürür (saydamlığı tanır). */
window.AGAC=(function(){
 const L=new THREE.TextureLoader(),T={};
 function yukle(ad,src,asp,boy){const t=L.load(src,()=>{T[ad].hazir=true});t.anisotropy=4;T[ad]={t,asp,boy,hazir:false}}
 yukle('yaprak','doku/agac-yaprakli.webp',0.633,7.6);
 /* çam: Poly Haven "Pine Tree 01" modelinin üç ağacı (Dell'de Blender) */
 yukle('cam1','doku/agac-cam1.webp',0.32,11);yukle('cam2','doku/agac-cam2.webp',0.414,11);yukle('cam3','doku/agac-cam3.webp',0.398,11);
 function geo(asp){/* iki çapraz düzlem; UV'ler korunur (mergeGeos yalnız konum ve normal taşır) */
  const a=new THREE.PlaneGeometry(asp,1).toNonIndexed();a.translate(0,.5,0);const b=a.clone();b.rotateY(Math.PI/2);
  const m=new THREE.BufferGeometry();for(const k of['position','normal','uv']){const A=a.attributes[k],B=b.attributes[k];const arr=new Float32Array(A.array.length+B.array.length);arr.set(A.array,0);arr.set(B.array,A.array.length);m.setAttribute(k,new THREE.BufferAttribute(arr,A.itemSize))}
  /* ışık her iki yüzde de yukarıdan gelsin: kart düz bir yüzey gibi kararmasın */const n=m.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,n.getX(i)*.35,.94,n.getZ(i)*.35);return m}
 function var_(ad){return !!T[ad]||(ad==='cam'&&!!T.cam1)}
 /* liste: [{x,h,z,s,col}] */
 function kur(ad,liste){if(ad==='cam'&&T.cam1){/* üç çeşit çam, sırayla dağıtılır */const g=new THREE.Group();[0,1,2].forEach(i=>{const m=kur('cam'+(i+1),liste.filter((p,j)=>j%3===i));if(m)g.add(m)});return g.children.length?g:null}
  const k=T[ad];if(!k||!liste.length)return null;
  const m=new THREE.MeshStandardMaterial({map:k.t,alphaTest:.42,side:THREE.DoubleSide,roughness:.92,metalness:0});/* Standard: sahnenin ortam ışığını (environment) alır */
  const im=new THREE.InstancedMesh(geo(k.asp),m,liste.length);
  im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:k.t,alphaTest:.42});
  const d=new THREE.Object3D();
  liste.forEach((p,i)=>{d.position.set(p.x,p.h-.2,p.z);const b=p.s*k.boy;d.scale.set(b,b,b);d.rotation.set(0,p.r,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,p.col)});
  if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=false;/* kendi çapraz düzleminin gölgesiyle kararmasın */im.frustumCulled=false;im.userData.ince=1;/* ağaç gibi: zemine oturur, asfalttan itilir (kati.js) */return im}
 return {var:var_,kur};
})();
