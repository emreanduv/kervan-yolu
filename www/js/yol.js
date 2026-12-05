/* Kervan Yolu · YOL ÇİZGİLERİ GERÇEĞE UYGUN (Emre, 5 Aralık 2026, oyuncu yorumu "biraz daha gerçekçi").
   Türkiye'de iki yönlü yolda orta çizgi her yerde kesik değildir: görüşün kısaldığı yerde geçme yasağı için DEVAMLI (düz) çizgi çekilir
   (Karayolları Trafik Yönetmeliği, yatay işaretleme: devamlı yol çizgisi "geçme yasağı"; KGM Yatay İşaretleme el kitabı). Devamlı çizgiden önce
   uzun kesikli UYARI çizgisi gelir (çizgi uzun, ara kısa).
   Burada gerçek rotanın kendi geometrisinden hesaplanır:
   - yatay: ±70 m içinde yön değişimi 18°'yi aşan virajlar,
   - düşey: tepe üstü (dışbükey kıvrım), ±90 m içinde eğim farkı %4'ü aşan yerler,
   - devamlı kesimler 35 m uzatılır, aradaki 80 m'den kısa boşluklar kapatılır, 30 m'den kısa kesim çizilmez; önüne ve arkasına 60 m uyarı çizgisi.
   Liman ve şantiye düzlüğünde ve bölünmüş yolda (orta refüj) çizilmez. Çizgi yol dokusunun kesik orta çizgisinin üstüne serilir. */
(function(){
let MESH=[];
function kesimler(){const n=NS,ds=new Float32Array(n);for(let i=1;i<n;i++)ds[i]=ds[i-1]+RS[i].distanceTo(RS[i-1]);
 const idx=s=>{let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi)>>1;if(ds[m]<s)lo=m+1;else hi=m}return lo};
 const yon=i=>{const a=RS[Math.max(0,i-1)],b=RS[Math.min(n-1,i+1)];return Math.atan2(b.x-a.x,b.z-a.z)};
 const egim=(i,j)=>{const d=ds[j]-ds[i];return d>1?(RY[j]-RY[i])/d:0};
 const D=new Uint8Array(n);
 for(let i=0;i<n;i++){const a=idx(ds[i]-70),b=idx(ds[i]+70);let d=yon(b)-yon(a);d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.314)D[i]=1;
  const c0=idx(ds[i]-90),c1=idx(ds[i]+90);if(c0<i&&c1>i&&egim(c0,i)-egim(i,c1)>.04)D[i]=1}
 // düzlük, refüj
 for(let i=0;i<n;i++){const p=RS[i];if(yardMask(p.x,p.z)>.05||siteMask(p.x,p.z)>.05)D[i]=2}
 // uzat, boşluk kapat, kısa kesimi at
 const say=s=>idx(s);const E=new Uint8Array(n);for(let i=0;i<n;i++)if(D[i]===1){const a=say(ds[i]-35),b=say(ds[i]+35);for(let k=a;k<=b;k++)if(D[k]!==2)E[k]=1}
 let son=-1;for(let i=0;i<n;i++){if(E[i]){if(son>=0&&i-son>1&&ds[i]-ds[son]<80)for(let k=son+1;k<i;k++)if(D[k]!==2)E[k]=1;son=i}}
 const K=[];for(let i=0;i<n;){if(!E[i]){i++;continue}let j=i;while(j+1<n&&E[j+1])j++;if(ds[j]-ds[i]>=30)K.push([i,j]);i=j+1}
 return{K,ds,idx}}
function serit(pos,ix,i0,i1,y,w,ds,dash){// dash: [çizgi, ara] metre; null = devamlı
 const nokta=(i,t)=>{const j=Math.min(NS-2,i);const a=sideAt(j,0),b=sideAt(j+1,0);const p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};const an=a.ang+(b.ang-a.ang)*t;const tx=Math.sin(an),tz=Math.cos(an);const yy=RY[j]+(RY[j+1]-RY[j])*t+y;return[p.x+tz*w,yy,p.z-tx*w,p.x-tz*w,yy,p.z+tx*w]};
 const ekle=(q)=>{const k=pos.length/3;pos.push(...q);return k};
 if(!dash){let prev=null;for(let i=i0;i<=i1;i++){const k=ekle(nokta(i,0));if(prev!==null)ix.push(prev,prev+2,prev+1,prev+1,prev+2,prev+3);prev=k}return}
 const s0=ds[i0],s1=ds[i1];for(let s=s0;s<s1;s+=dash[0]+dash[1]){const e=Math.min(s1,s+dash[0]);const at=q=>{let i=i0;while(i<i1&&ds[i+1]<q)i++;const L=Math.max(.01,ds[i+1]-ds[i]);return[i,Math.min(1,(q-ds[i])/L)]};
  const[a,ta]=at(s),[b,tb]=at(e);let prev=ekle(nokta(a,ta));for(let i=a+1;i<=b;i++){const k=ekle(nokta(i,0));ix.push(prev,prev+2,prev+1,prev+1,prev+2,prev+3);prev=k}const k=ekle(nokta(b,tb));ix.push(prev,prev+2,prev+1,prev+1,prev+2,prev+3)}}
function kur(){for(const m of MESH){scene.remove(m);m.geometry.dispose()}MESH=[];window.YOL_CIZGI=null;
 if(!RS||!RS.length||(RG().cift))return;const{K,ds,idx}=kesimler();const pos=[],ix=[];let toplam=0,uyari=0;
 for(const[i,j]of K){serit(pos,ix,i,j,.215,.145,ds,null);toplam+=ds[j]-ds[i];
  for(const yon of[-1,1]){const s=yon<0?ds[i]:ds[j];const a=yon<0?idx(s-60):j,b=yon<0?i:idx(s+60);if(b>a){serit(pos,ix,a,b,.215,.145,ds,[6,2.5]);uyari+=ds[b]-ds[a]}}}
 if(!pos.length){window.YOL_CIZGI={kesim:0,m:0};return}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xe9e6dc,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-6,side:THREE.DoubleSide}));m.receiveShadow=true;m.userData.gecirgen=1;m.userData.yolCizgi=1;scene.add(m);MESH.push(m);
 window.YOL_CIZGI={K,kesim:K.length,m:Math.round(toplam),uyari:Math.round(uyari),oran:+(toplam/ds[NS-1]).toFixed(2)}}
const _br=buildRegion;buildRegion=function(r){_br(r);try{kur()}catch(e){console.warn('yol.js',e)}};
})();
