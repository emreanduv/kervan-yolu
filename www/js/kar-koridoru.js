/* Kervan Yolu · KAR KORİDORU (Emre, 11 Aralık 2026 isteği; 14 Aralık 2026 "şimdi devam edebilirsin").
   Kaynak: Emre'nin yayla yolu videosu ve 14 Aralık'ta çektiği karlı dağ yolu görüntüleri (proje belgesi: gerçek referans fotoğrafları, 4. bölüm).
   Karlı bölgede (Sivas, Karadeniz, Kapadokya, Bolu) rotanın kar çizgisi üstündeki yayla/geçit kesiminde ≈300 m: küreme aracının açtığı
   tek şeritlik yol, iki yanda tır boyunu aşan kar duvarı (bıçak izli dik yüz, yuvarlak tepe, dışa doğru yatan yığın), zeminde sıkışmış kar ve
   tekerlek izi. Her seferde değil, ara sıra (kariyerde sefer numarasına bağlı %60, serbest sürüşte %60).
   Kurallar:
   · Duvarlar katı dünyaya girmez (gecirgen): tır duvara sürtünür, durmaz. Sürtünmede yavaşlar, kariyerde hafif hasar alır (koridor başına
     en çok %10), kar savrulur ve ses gelir. Kabin duvardan içeri itilir: takılma yok (takılma kuralı).
   · Uzun kanatla virajda kanadın kuyruğu duvara değerse yine hafif hasar: ayrı beceri.
   · Karşı trafik koridora girmez: tır koridora yaklaşınca karşıdan gelen araç koridorun öbür ucunda, cepte bekler; tır çıkınca yoluna devam eder.
   · Koridorda hız sınırı 30 km/sa; şerit takip yolun ortasını izler (tek şerit). Duvarın yola bakan yüzü yolun ortasından 3,4 m.
   · Üstten geçen tel yoktur (köy, zincir cebi, hemzemin geçit, EDS ve cep yerlerinden uzak kurulur).
   Tek yer: bu dosya. Kancalar sarmalama ile: buildRegion, resetGame, curLimit, trafficStep, EXT.step, window.seritCarpan (surucu.js). */
(function(){
'use strict';
Object.assign(STR.tr,{kk_yak:'Önde kar koridoru: tek şerit, iki yanda kar duvarı. Yolun ortasından, en çok 30 km/sa.',kk_sur:'Kar duvarına sürtüyorsun! Ortaya al, yavaşla.',
 kk_kanat:'Kanadın kuyruğu kar duvarına değiyor! Virajı geniş al, yavaş gel.',kk_bekle:'Karşıdan gelen araç koridorun öbür ucunda, cepte bekliyor.',kk_tz:'Eskort 1: Önde kar koridoru, tek şerit. Karşıyı öbür uçta durdurduk, ortadan gel.',
 kk_lev1:'TEK ŞERİT',kk_lev2:'Kar koridoru 300 m · karşıdan gelen bekler',c_korT:'Kar koridoru',c_kor:'Küreme aracı yolu tek şerit açmış, iki yanda tır boyunu aşan kar duvarı var. Yolun ortasından, en çok 30 km/sa geç. Duvara sürtünürsen yavaşlarsın ve yük hafif hasar alır; uzun kanatla virajı geniş al.'});
Object.assign(STR.en,{kk_yak:'Snow corridor ahead: single lane, snow walls on both sides. Keep to the middle, max 30 km/h.',kk_sur:'You are scraping the snow wall! Move to the middle and slow down.',
 kk_kanat:'The blade tail is touching the snow wall! Take the bend wide and slow.',kk_bekle:'An oncoming car is waiting in the lay-by at the far end of the corridor.',kk_tz:'Escort 1: Snow corridor ahead, single lane. We held oncoming traffic at the far end, come down the middle.',
 kk_lev1:'SINGLE LANE',kk_lev2:'Snow corridor 300 m · oncoming traffic waits',c_korT:'Snow corridor',c_kor:'The snowplough has cut a single lane with walls of snow taller than the truck on both sides. Keep to the middle, max 30 km/h. Scraping a wall slows you down and lightly damages the cargo; take bends wide with a long blade.'});
if(typeof COACH!=='undefined')COACH.kor=['c_korT','c_kor'];
if(typeof HELP!=='undefined'){HELP.tr.splice(12,0,['Kar koridoru','Karlı yolların yayla kesiminde küreme aracı ara sıra yalnız tek şerit açar: iki yanda tır boyunu aşan kar duvarı, zeminde sıkışmış kar. Yolun ortasından, en çok 30 km/sa geç; karşıdan gelen araç koridorun öbür ucunda bekler. Duvara sürtünürsen yavaşlarsın ve yük hafif hasar alır; uzun kanatla virajı geniş al.']);
 HELP.en.splice(12,0,['Snow corridor','On the high stretch of snowy roads the plough sometimes opens only a single lane: walls of snow taller than the truck on both sides, packed snow underfoot. Keep to the middle, max 30 km/h; oncoming traffic waits at the far end. Scraping a wall slows you down and lightly damages the cargo; take bends wide with a long blade.'])}

const W0=3.4,BOY=136;/* duvarın yola bakan yüzü yolun ortasından 3,4 m; ≈300 m (2,2 m aralıkla 136 örnek) */
let KK=null;window.KORIDOR=()=>KK;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function egri(i){const a=RS[Math.max(0,i-10)],b=RS[i],c=RS[Math.min(NS-1,i+10)];const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ca=Math.hypot(a.x-c.x,a.z-c.z);const ar=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;return ar<1e-6?1e9:ab*bc*ca/(4*ar)}
/* yer seçimi: kar çizgisinin üstü, otoyol/köy/zincir cebi/geçit/EDS/cep yerlerinden uzak, keskin viraj yok (yarıçap > 45 m) */
function yerSec(){const R=RG();if(!R||!R.snow||typeof RY==='undefined')return null;const sl=R.snowLine;const gr=window.GECIT_RI?GECIT_RI():null;const cams=typeof CAMS!=='undefined'?CAMS:[];
 const uy=i=>{if(i<60||i>NS-170)return false;if(!(RY[i]>sl+2))return false;if(typeof otoyolda==='function'&&otoyolda(i,20))return false;if(VZ&&i>VZ.v0-80&&i<VZ.v1+80)return false;if(CZ&&i<CZ.ci+70)return false;
  if(gr!==null&&Math.abs(i-gr)<90)return false;for(const c of cams)if(Math.abs(i-c)<40)return false;if(typeof onPad==='function'){const a=sideAt(i,9),b=sideAt(i,-9);if(onPad(a.x,a.z)||onPad(b.x,b.z))return false}return egri(i)>45};
 const n=Math.floor((NS-260)/4);const ofs=Math.floor(hash2(seed||1923,REG.length*31)*n);
 for(let k=0;k<n;k++){const s=60+((k+ofs)%n)*4;let ok=true;for(let i=s-30;i<=s+BOY+30;i+=2){if(!uy(i)){ok=false;break}}if(ok)return s}return null}

/* duvar dokusu: bıçağın bıraktığı yatay izler, gölgede mavimsi kar; tepe ve zemin ayrı */
function duvarDoku(){return ctex(256,256,(g,w,h)=>{g.fillStyle='#e9eef3';g.fillRect(0,0,w,h);for(let k=0;k<90;k++){const y=Math.random()*h,t=1+Math.random()*3;g.fillStyle=`rgba(${150+Math.random()*40|0},${170+Math.random()*40|0},${200+Math.random()*30|0},${.08+Math.random()*.16})`;g.fillRect(0,y,w,t)}
 for(let k=0;k<1400;k++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.5)':'rgba(140,160,185,.18)';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}})}
function zeminDoku(){return ctex(256,256,(g,w,h)=>{g.fillStyle='#d9dee3';g.fillRect(0,0,w,h);for(let k=0;k<2200;k++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.45)':'rgba(120,130,140,.12)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
 /* iki tekerlek izi çifti (sıkışmış, ıslak, kirli) */for(const c of[.33,.67]){for(const d of[-.035,.035]){const x=(c+d)*w;const gr=g.createLinearGradient(x-14,0,x+14,0);gr.addColorStop(0,'rgba(90,92,96,0)');gr.addColorStop(.5,'rgba(90,92,96,.55)');gr.addColorStop(1,'rgba(90,92,96,0)');g.fillStyle=gr;g.fillRect(x-14,0,28,h)}}
 for(let k=0;k<60;k++){g.fillStyle='rgba(70,72,78,.25)';g.fillRect([.31,.35,.65,.69][k%4]*w+(Math.random()-.5)*8,Math.random()*h,3,10+Math.random()*20)}})}

function kur(root){const s0=yerSec();if(s0===null)return null;const i0=s0,i1=s0+BOY;const dk=duvarDoku();dk.wrapS=dk.wrapT=THREE.RepeatWrapping;const zd=zeminDoku();zd.wrapS=zd.wrapT=THREE.RepeatWrapping;
 const Wi=new Float32Array(NS),Hh=new Float32Array(NS);/* boyda en çok 5,9 m; uçlarda alçalır ve açılır (girişte cep); virajda dorse içeri kestiği için kepçe koridoru genişletir (70/R, en çok 1,6 m) */
 for(let i=i0-20;i<=i1+20;i++){const t=ss(i0-20,i0+14,i)*(1-ss(i1-14,i1+20,i));Wi[i]=W0+(1-t)*3+(1+Math.sin(i*.37))*.04+Math.min(1.6,70/egri(i));Hh[i]=t*(4.6+fbm(i*.05,3,2)*1.0+Math.sin(i*.21)*.15)}
 /* profil: yolun yanında dik kesilmiş yüz, yuvarlak tepe, dışa yatan yığın */
 const PR=[[0,-.35],[.04,.5],[.16,.55],[.3,1],[1.2,1.07],[3.1,.72],[6.2,.04]];
 const mat=new THREE.MeshLambertMaterial({map:dk,vertexColors:true,side:THREE.DoubleSide});
 for(const yon of[-1,1]){const pos=[],col=[],uv=[],idx=[];let u=0;
  for(let i=i0-20;i<=i1+20;i++){if(i>i0-20){const a=RS[i-1],b=RS[i];u+=Math.hypot(b.x-a.x,b.z-a.z)/9}
   for(let k=0;k<PR.length;k++){const[lo,hv]=PR[k];const off=yon*(Wi[i]+lo*(.5+.5*Math.min(1,Hh[i]/4)));const p=sideAt(i,off);const yG=getH(p.x,p.z)+.2;const h=k===0?hv:Math.max(.02,Hh[i]*hv);pos.push(p.x,yG+h,p.z);
    const c=k<=2?[.86,.9,.96]:k<=4?[.98,.99,1]:[.93,.95,.97];col.push(...c);uv.push(u,k<=3?h/5:1+lo/6)}}
  const nr=PR.length,M=i1-i0+41;for(let r=0;r<M-1;r++)for(let k=0;k<nr-1;k++){const a=r*nr+k,b=a+1,c=a+nr,d=c+1;/* yüz yola bakar: tır koridorun içinden duvarı görür */if(yon>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
  const m=new THREE.Mesh(gg,mat);m.receiveShadow=true;m.castShadow=false;m.userData.gecirgen=1;m.userData.karDuvari=1;root.add(m)}
 /* zemin: sıkışmış kar ve tekerlek izi, tekerleğin bastığı yükseklikte (getH+0,2), yolun üstünde */
 {const pos=[],uv=[],idx=[];const nk=6;let v=0;for(let i=i0-20;i<=i1+20;i++){if(i>i0-20){const a=RS[i-1],b=RS[i];v+=Math.hypot(b.x-a.x,b.z-a.z)/7}for(let k=0;k<=nk;k++){const f=k/nk;const off=(f*2-1)*(Wi[i]+.2);const p=sideAt(i,off);pos.push(p.x,getH(p.x,p.z)+.212,p.z);uv.push(f*(Wi[i]+.2)/(W0+.2),v)}}
  const M=i1-i0+41;for(let r=0;r<M-1;r++)for(let k=0;k<nk;k++){const a=r*(nk+1)+k,b=a+1,c=a+nk+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
  const zm=new THREE.MeshLambertMaterial({map:zd,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const m=new THREE.Mesh(gg,zm);m.receiveShadow=true;m.userData.gecirgen=1;m.userData.karZemin=1;root.add(m)}
 /* kar örtüsü: duvarların dışında tarla da kar altında; duvardan 30 m dışarı doğru seyrelir, koridorun iki ucunda daralarak biter (yeşil çayırın ortasında kar duvarı kalmasın) */
 {const tx=ctex(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w;const n=fbm(x*.03,y*.03,3);let a=u<.3?1:Math.max(0,1-(u-.3)/.7*(1.25-n*.6));a=Math.min(1,Math.max(0,a));const o=(y*w+x)*4;const c=236+((n*18)|0);im.data[o]=c-6;im.data[o+1]=c-2;im.data[o+2]=c+4;im.data[o+3]=a*255}g.putImageData(im,0,0)});tx.wrapS=THREE.ClampToEdgeWrapping;
  const mat=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const a0=Math.max(2,i0-70),a1=Math.min(NS-3,i1+70),nk=8;
  for(const yon of[1,-1]){const pos=[],uv=[],idx=[];let v=0,r=0;for(let i=a0;i<=a1;i+=2){if(i>a0){const p0=RS[i-2],p1=RS[i];v+=Math.hypot(p1.x-p0.x,p1.z-p0.z)/24}const tp=ss(a0,i0+10,i)*(1-ss(i1-10,a1,i));const w=Wi[i]||W0;const ic=w+3,dis=w+3+31*tp+1;
   for(let k=0;k<=nk;k++){const f=k/nk;const p=sideAt(i,yon*(ic+(dis-ic)*f));pos.push(p.x,getH(p.x,p.z)+.07,p.z);uv.push(f,v)}r++}
   for(let q=0;q<r-1;q++)for(let k=0;k<nk;k++){const a=q*(nk+1)+k,b=a+1,c=a+nk+1,d=c+1;if(yon>0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
   const m=new THREE.Mesh(gg,mat);m.receiveShadow=true;m.renderOrder=1;m.userData.gecirgen=1;m.userData.karOrtu=1;root.add(m)}}
 /* giriş levhaları: iki uçta, gelen araca bakar */
 const lev=(i,ang)=>{for(const off of[8.6,-8.6]){const p=sideAt(i,off);const g=new THREE.Group();g.position.set(p.x,getH(p.x,p.z),p.z);g.rotation.y=p.ang+ang;root.add(g);addBox(.14,3.4,.14,MAT.steel,0,1.7,0,g);
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#f2c21b';x.fillRect(0,0,512,256);x.strokeStyle='#111';x.lineWidth=12;x.strokeRect(8,8,496,240);x.fillStyle='#111';x.textAlign='center';x.font='800 92px "Barlow Condensed",sans-serif';x.fillText(T('kk_lev1'),256,110);x.font='600 38px "Barlow Condensed",sans-serif';x.fillText(T('kk_lev2'),256,190);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));pl.position.y=3.5;g.add(pl);if(typeof obsC==='function')obsC(p.x,p.z,.5)}};
 lev(i0-38,Math.PI);lev(i1+38,0);
 /* savrulan kar: duvar tepesinden rüzgârla uçan ince toz */
 const sm=new THREE.SpriteMaterial({map:TEX.soft,color:0xffffff,transparent:true,opacity:.0,depthWrite:false});const toz=[];for(let k=0;k<(MOBILE?10:18);k++){const s=new THREE.Sprite(sm.clone());s.scale.set(5,2,1);s.visible=false;root.add(s);toz.push({s,t:Math.random()*3,i:i0,y:0})}
 return {i0,i1,Wi,Hh,root,toz,on:false,uyari:0,tz:0,sur:0,dmg:0,ses:0}}

/* kar sürtünme sesi: dar bantlı gürültü, kısa "hışşş" */let sesT=-9,nb=null;
function hisirti(ses){if(typeof AC==='undefined'||!AC||(typeof SAVE!=='undefined'&&SAVE.muted))return;try{const t=AC.currentTime;if(t-sesT<.45)return;sesT=t;const sure=.5;
 if(!nb||nb.sampleRate!==AC.sampleRate){nb=AC.createBuffer(1,Math.floor(AC.sampleRate*sure),AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const n=AC.createBufferSource();n.buffer=nb;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1100+Math.random()*500;f.Q.value=.7;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(ses,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+sure);
 n.connect(f);f.connect(g);g.connect(AC.destination);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()};n.start();n.stop(t+sure+.05)}catch(e){}}

/* bir noktanın yola göre yeri: en yakın örnek ve yanal uzaklık (sağ +) */
function yanal(x,z,ia,ib){let bi=ia,bd=1e18;for(let j=ia;j<=ib;j++){const d=(RS[j].x-x)**2+(RS[j].z-z)**2;if(d<bd){bd=d;bi=j}}return [bi,laneOf(bi,x,z)]}
const _p=new THREE.Vector3();
function adim(dt){const K=KK;if(!K||!K.on||!G||phase!=='drive'||state!=='play')return;const v=truck.v;const tf=roadF(v),ds=ROADLEN/(NS-1),sgn=G.trSgn||1;
 const yak=sgn>0?(K.i0-tf)*ds:(tf-K.i1)*ds;/* koridora kalan (önde +) */
 if(yak>0&&yak<240&&!K.uyari){K.uyari=1;toast(T('kk_yak'),'#cfe6ff',3.2);G.warnT=3;if(mode==='career'&&typeof ESC!=='undefined'&&ESC&&ESC.g&&ESC.g.visible&&typeof telsiz==='function')telsiz(T('kk_tz'))}
 if(yak<60&&yak>-BOY*ds&&typeof coach==='function')coach('kor');
 const ic=tf>K.i0-25&&tf<K.i1+25;
 /* savrulan kar: koridordayken ya da yakınken duvar tepelerinden */
 if(tf>K.i0-120&&tf<K.i1+120){for(const o of K.toz){o.t-=dt;if(o.t<=0){o.t=2.5+Math.random()*2;o.i=Math.round(clamp(tf+sgn*(10+Math.random()*60),K.i0+4,K.i1-4));o.yon=Math.random()<.5?-1:1;o.l=0;o.s.visible=K.Hh[o.i]>1}
   if(!o.s.visible)continue;o.l+=dt;const p=sideAt(o.i,o.yon*(K.Wi[o.i]+.6-o.l*.8));const y=getH(p.x,p.z)+.2+K.Hh[o.i]+.3+o.l*.25;o.s.position.set(p.x,y,p.z);o.s.material.opacity=Math.max(0,.32*Math.sin(Math.min(1,o.l/2.5)*Math.PI));o.s.scale.set(4+o.l*2,1.6+o.l*.6,1)}}
 else for(const o of K.toz)o.s.visible=false;
 if(!ic)return;
 /* sürtünme: kabin noktaları duvardan içeri itilir; dorse ve yük yalnız sürtünür (yavaşlama + hafif hasar) */
 const kisa=(window.OTO&&OTO.aktif())||(window.ACIL&&ACIL.aktif());const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const ia=Math.max(1,Math.round(tf)-50),ib=Math.min(NS-2,Math.round(tf)+16);
 let kab=0,arka=0,kanat=0,itx=0,itz=0,yer=null;
 const kabN=kisa?[[0,.9],[1.6,.9],[3,.9]]:[[.4,1.27],[3.5,1.27],[6.2,1.27]];
 for(const[a,r]of kabN){const x=v.x+fx*a,z=v.z+fz*a;const[j,o]=yanal(x,z,ia,ib);if(j<K.i0-20||j>K.i1+20||K.Hh[j]<.3)continue;const pen=Math.abs(o)+r-K.Wi[j];if(pen>0){kab=Math.max(kab,pen);const q=sideAt(j,0),q2=sideAt(j,Math.sign(o));itx+=(q.x-q2.x)*pen;itz+=(q.z-q2.z)*pen;yer=[x+(q2.x-q.x)*r,z+(q2.z-q.z)*r,j]}}
 if(!kisa&&trailer.g.visible){const kan=G.job.type==='kanat'&&CARGO.kanat&&CARGO.kanat.visible;trailer.g.updateMatrixWorld();const TM=trailer.g.matrixWorld;const zs=G.job.type==='kule'?[3,8,13,18,22]:[2,6,10,13];
  for(const zz of zs){_p.set(0,0,zz).applyMatrix4(TM);const[j,o]=yanal(_p.x,_p.z,ia,ib);if(j<K.i0-20||j>K.i1+20||K.Hh[j]<.3)continue;const pen=Math.abs(o)+1.27-K.Wi[j];if(pen>0){arka=Math.max(arka,pen);if(!yer){const q=sideAt(j,Math.sign(o)*K.Wi[j]);yer=[q.x,q.z,j]}}}
  if(kan){CARGO.kanat.updateMatrixWorld(true);const KM=CARGO.kanat.matrixWorld;const kz=G.job.kl80?[24,34,44,54,62,70,78]:[24,34,44,54,62,70];for(const zz of kz){_p.set(0,-1,zz).applyMatrix4(KM);const[j,o]=yanal(_p.x,_p.z,Math.max(1,Math.round(tf)-60),ib);if(j<K.i0-20||j>K.i1+20||K.Hh[j]<.3)continue;
   const yG=getH(_p.x,_p.z)+.2;if(_p.y>yG+K.Hh[j]+.2)continue;const rr=zz<40?1.1:.6;const pen=Math.abs(o)+rr-K.Wi[j];if(pen>0){kanat=Math.max(kanat,pen);if(!yer){const q=sideAt(j,Math.sign(o)*K.Wi[j]);yer=[q.x,q.z,j]}}}}}
 if(kab>0){/* duvar kabini içeri iter: tır duvara gömülmez ve takılmaz */const L=Math.hypot(itx,itz)||1;const it=Math.min(kab,.5);v.x+=itx/L*it;v.z+=itz/L*it}
 const sur=kab>0||arka>0||kanat>0;if(sur){K.say=K.say||{kab:0,arka:0,kanat:0};if(kab>0)K.say.kab+=dt;if(arka>0)K.say.arka+=dt;if(kanat>0)K.say.kanat+=dt}
 /* yalnız kanat ucu kara sürtünürse: kar yumuşaktır, uç duvarın kenarını süpürür; yavaşlatmaz, hasar vermez (virajda ucun dışarı savrulması kaçınılmaz) */
 const yalnizKanat=kanat>0&&kab===0&&arka===0;
 if(sur){const sp=Math.abs(v.speed);if(sp>2.2&&!yalnizKanat)v.speed*=Math.exp(-dt*(kab>0?2.6:1.6));K.sur+=dt;
  if(mode==='career'&&K.dmg<10&&!yalnizKanat){const d=Math.min(10-K.dmg,dt*(.5+sp*.12)*(kanat>0?1.3:1));K.dmg+=d;G.dmg=Math.min(100,G.dmg+d)}
  if(G.warnT<=0){toast(T(kanat>0&&kab===0&&arka===0?'kk_kanat':'kk_sur'),'#ffb36b',2.2);G.warnT=2.6;if(typeof titre==='function')titre(1)}
  if(yer&&typeof emit==='function'&&Math.random()<.8){const j=yer[2];const y=getH(yer[0],yer[1])+.2+Math.min(K.Hh[j],2.2)*Math.random();for(let k=0;k<2;k++)emit(yer[0],y,yer[1],(Math.random()-.5)*1.4,1.2+Math.random()*1.2,(Math.random()-.5)*1.4,.9,1.2,'#f4f7fa',.6)}
  hisirti(Math.min(.32,.1+Math.abs(v.speed)*.03))}}

/* karşı trafik: tır koridora yaklaşınca karşıdan gelen araç koridorun öbür ucundan 40 örnek (≈88 m) dışarıda, kendi banketine yanaşıp durur: tır çıkıp kendi şeridine döner, dorsenin kuyruğu geçince araç yoluna devam eder; koridorun içinde uzaktaki araç kaldırılır */
function trafikOnce(){const K=KK;if(!K||!K.on||!G||phase!=='drive')return null;const tf=roadF(truck.v),sgn=G.trSgn||1,ds=ROADLEN/(NS-1);
 const sI=sgn>0?K.i1+40:K.i0-40;const etkin=sgn>0?(tf>K.i0-150&&tf<sI+10):(tf<K.i1+150&&tf>sI-10);if(!etkin)return null;const sak=[];
 for(const c of TRAF){if(!c.on||c.ayni||c.cift||c.dir===sgn)continue;const once=(c.i-sI)*sgn;/* durma çizgisine kalan (örnek) */
  if(once<0&&(sgn>0?c.i>K.i0-4:c.i<K.i1+4)&&Math.abs(c.i-tf)*ds>100&&!c.crashT){c.on=false;c.g.visible=false;continue}
  if(once>=0&&once*ds<160){const kalan=once*ds;sak.push([c,c.spd]);c.honk=1;/* bekleyen araç korna/uyarı vermez: tır koridorda yolun ortasını kullanır */c.spd=Math.min(c.spd,Math.sqrt(Math.max(0,2*1.6*kalan)));if(kalan<70&&Math.abs(c.off)<LANE+1){const hd=Math.sign(c.off||-sgn)*(LANE+1);c.off+=(hd-c.off)*Math.min(1,.04)}if(kalan<2&&!K.bekle){K.bekle=1;if(G.warnT<=0){toast(T('kk_bekle'),'#cfe6ff',2.4);G.warnT=2.6}}}}
 return {sak,sI,sgn}}
function trafikSonra(r){if(!r)return;for(const[c,s]of r.sak){c.spd=s;if((c.i-r.sI)*r.sgn<0){c.i=r.sI;c.cur=0}}}
const _ts=trafficStep;window.trafficStep=trafficStep=function(dt){const r=trafikOnce();try{return _ts(dt)}finally{trafikSonra(r)}};

/* koridorda hız sınırı 30, şerit takip yolun ortasını izler */
const _cl=curLimit;window.curLimit=curLimit=function(){const l=_cl();const K=KK;if(!K||!K.on||!G)return l;const tf=G.ri||0;return tf>K.i0-12&&tf<K.i1+12?Math.min(l,30):l};
window.seritCarpan=k=>{const K=KK;if(!K||!K.on)return 1;/* koridorda yolun ortası; çıkışta 12 örnekte kendi şeridine döner */if(k>K.i0-30&&k<K.i1)return .05;if(k>=K.i1&&k<K.i1+12)return .05+.95*(k-K.i1)/12;if(k<=K.i0-30&&k>K.i0-42)return .05+.95*(K.i0-30-k)/12;return 1};

const _br=buildRegion;window.buildRegion=buildRegion=function(r){_br(r);KK=null;try{if(!REGIONS[r]||!REGIONS[r].snow)return;const root=new THREE.Group();root.name='karKoridoru';root.userData.gecirgen=1;scene.add(root);if(typeof WOBJ!=='undefined')WOBJ.push(root);KK=kur(root);if(!KK){scene.remove(root);return}root.visible=false}catch(e){console.log('kar koridoru',e);KK=null}};
const _rg=resetGame;window.resetGame=resetGame=function(m,n){const r=_rg.apply(this,arguments);try{if(KK){const on=m==='career'?hash2(n||1,4471)<.6:Math.random()<.6;KK.on=on;KK.root.visible=on;KK.uyari=0;KK.dmg=0;KK.bekle=0;KK.sur=0}}catch(e){}return r};
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(run)adim(dt||1/60)}catch(e){console.log(e)}return r}});
})();
