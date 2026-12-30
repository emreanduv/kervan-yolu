/* Harita 2: iki ayaklı sefer (liman rüzgâr sahasından uzaksa). Limandan çıkan ilk gerçek kilometreler ve rüzgâr sahasına giden son gerçek kilometreler oynanır;
   aradaki otoyol oynanmaz. İki ayak oyunda kısa bir otoyol bağlantısıyla birleşir (rota.js, BAGL); bağlantının ortasında otoyol gişesi durur.
   Tır gişeye gelince aktarma ekranı açılır: gerçek güzergâh çizgisi (OSM/OSRM), gerçek uzaklık, bu yükün yasal hızıyla süre, motorin ve takograf molası.
   "Yola devam" tırı gişenin öbür yanına (ayak 2'nin başına) taşır; dönüşte tersi. Veri: veri/otoyol-<bölge>.js (OTOYOL_<BÖLGE>). */
(function(){
'use strict';
const ACIK={durum:null};
const TR={baslik:'Otoyol aktarması',gise:'OTOYOL GİŞESİ',giseAlt:'Kapıdan kapıya ağır nakliye',km:'Otoyol',sure:'Sürüş süresi',hiz:'Yasal hız',yakit:'Motorin',mola:'Takograf molası',
 devam:'Yola devam',yolda:'Otoyolda…',alindi:'Yolda motorin alındı',molaVar:'{n} mola (45 dk) dinlenme tesisinde',molaYok:'Mola gerekmedi',agir:'Özel izinli ağır yük: refakatle en çok 60 km/sa',
 normal:'Tır otoyolda en çok 80 km/sa',levha:'OTOYOL',gercek:'Gerçek güzergâh: OpenStreetMap (OSRM)',geri:'Dönüş: {a} → {b}'};
const EN={baslik:'Motorway transfer',gise:'MOTORWAY TOLL',giseAlt:'Door-to-door heavy haulage',km:'Motorway',sure:'Driving time',hiz:'Legal speed',yakit:'Diesel',mola:'Tachograph break',
 devam:'Continue',yolda:'On the motorway…',alindi:'Diesel bought on the way',molaVar:'{n} break(s) (45 min) at a rest area',molaYok:'No break needed',agir:'Special-permit heavy load: escorted, max 60 km/h',
 normal:'Trucks max 80 km/h on the motorway',levha:'MOTORWAY',gercek:'Real route: OpenStreetMap (OSRM)',geri:'Return: {a} → {b}'};
const M=()=>(typeof L!=='undefined'&&L==='en')?EN:TR;
let css=false;
function stil(){if(css)return;css=true;const st=document.createElement('style');st.textContent=
`#oty .panel{width:min(720px,100%)}#oty .pbody{display:block}
#oty .harita{position:relative;border:1px solid #3c5c45;border-radius:4px;overflow:hidden;background:#0d1712}
#oty canvas{display:block;width:100%;height:auto}
#oty .ozet{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
#oty .kut{border:1px solid #3c5c45;border-left:3px solid var(--acc);background:rgba(0,0,0,.2);border-radius:3px;padding:6px 8px}
#oty .kut span{display:block;color:var(--mut);font-size:12px;letter-spacing:.06em;text-transform:uppercase;font-family:'Barlow Condensed'}
#oty .kut b{display:block;font-family:'Barlow Condensed';font-size:22px;color:#fff;line-height:1.1}
#oty .not{color:var(--mut);font-size:13px;margin-top:6px;line-height:1.35}
#oty .ilerle{height:6px;border-radius:3px;background:#1a2b20;margin-top:8px;overflow:hidden}
#oty .ilerle i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5d9467,#f2b632)}
#oty .btn{margin-top:10px!important}
@media (max-width:620px){#oty .ozet{grid-template-columns:repeat(2,1fr)}}
@media (max-height:520px) and (min-width:560px){#oty .pbody{display:grid;grid-template-columns:1.35fr 1fr;gap:10px;align-items:start}#oty .harita{grid-row:1/span 4}#oty .ilerle{margin-top:0}#oty .ozet{grid-template-columns:1fr 1fr;margin-top:0}#oty .kut b{font-size:18px}}`;document.head.appendChild(st)}
function div(){let d=document.getElementById('oty');if(d)return d;stil();d=document.createElement('div');d.id='oty';d.className='scr';
 d.innerHTML='<div class="panel"><div class="phead"><span id="otyT"></span><span id="otyS"></span></div><div class="pbody"><div class="harita"><canvas id="otyC" width="1280" height="640"></canvas></div>'+
 '<div class="ilerle"><i id="otyI"></i></div><div class="ozet" id="otyO"></div><div class="not" id="otyN"></div><button class="btn go blk" id="otyB"></button></div></div>';document.body.appendChild(d);return d}
const fmt0=n=>Math.round(n).toLocaleString(typeof L!=='undefined'&&L==='en'?'en-US':'tr-TR');
const sa=dk=>{const h=Math.floor(dk/60),m=Math.round(dk%60);return h+(M()===EN?' h ':' sa ')+String(m).padStart(2,'0')+(M()===EN?' min':' dk')};
/* güzergâh çizimi: eşdikdörtgen izdüşüm (enlem kosinüsüyle), oyunun koyu yeşil paneli üstünde parlayan altın çizgi; oynanan ayaklar yeşil */
function ciz(c,O,t,geri){const g=c.getContext('2d'),W=c.width,H=c.height;const P=O.p.split(';').map(s=>s.split(',').map(Number));
 const la0=P.reduce((a,p)=>a+p[0],0)/P.length,kx=Math.cos(la0*Math.PI/180);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){const x=p[1]*kx,y=-p[0];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const pad=90,sc=Math.min((W-2*pad)/((x1-x0)||1),(H-2*pad)/((y1-y0)||1));const ox=(W-(x1-x0)*sc)/2,oy=(H-(y1-y0)*sc)/2;const pr=p=>[ox+(p[1]*kx-x0)*sc,oy+(-p[0]-y0)*sc];
 const bg=g.createRadialGradient(W*.5,H*.35,40,W*.5,H*.5,W*.75);bg.addColorStop(0,'#21392a');bg.addColorStop(1,'#0b140f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 /* enlem-boylam ağı (yarım derece) */g.strokeStyle='rgba(159,179,163,.12)';g.lineWidth=1;g.font='600 18px "Barlow Condensed",sans-serif';g.fillStyle='rgba(159,179,163,.45)';
 const lmin=Math.floor(Math.min(...P.map(p=>p[0]))*2)/2-.5,lmax=Math.ceil(Math.max(...P.map(p=>p[0]))*2)/2+.5,omin=Math.floor(Math.min(...P.map(p=>p[1]))*2)/2-.5,omax=Math.ceil(Math.max(...P.map(p=>p[1]))*2)/2+.5;
 for(let a=lmin;a<=lmax;a+=.5){const y=pr([a,0])[1];if(y<0||y>H)continue;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();g.fillText(a.toFixed(1)+'°K',8,y-4)}
 for(let o=omin;o<=omax;o+=.5){const x=pr([0,o])[0];if(x<0||x>W)continue;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();g.fillText(o.toFixed(1)+'°D',x+4,H-8)}
 const yol=(a,b,col,w,blur)=>{g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.shadowColor=col;g.shadowBlur=blur;g.beginPath();for(let i=a;i<=b;i++){const q=pr(P[i]);i===a?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1])}g.stroke();g.restore()};
 yol(0,P.length-1,'rgba(0,0,0,.55)',14,0);yol(O.i1,O.i2,'#f2b632',7,18);yol(0,O.i1,'#6fd38a',7,10);yol(O.i2,P.length-1,'#6fd38a',7,10);
 /* tırın otoyoldaki yeri (t: 0..1) */const n=O.i2-O.i1;let f=O.i1+(geri?(1-t):t)*n;const i=Math.min(O.i2-1,Math.floor(f)),u=f-i;const A=pr(P[i]),B=pr(P[i+1]);const tx=A[0]+(B[0]-A[0])*u,ty=A[1]+(B[1]-A[1])*u;
 g.save();g.shadowColor='#fff3c4';g.shadowBlur=26;g.fillStyle='#fff7da';g.beginPath();g.arc(tx,ty,11,0,7);g.fill();g.restore();g.fillStyle='#d0141a';g.beginPath();g.arc(tx,ty,5,0,7);g.fill();
 const etiket=(p,txt,alt,sag)=>{const q=pr(p);g.fillStyle='#0b140f';g.strokeStyle='#f2b632';g.lineWidth=3;g.beginPath();g.arc(q[0],q[1],10,0,7);g.fill();g.stroke();
  g.font='800 30px "Barlow Condensed",sans-serif';const w=Math.max(g.measureText(txt).width,(g.font='600 22px "Barlow Condensed",sans-serif',g.measureText(alt).width))+24;let bx=sag?q[0]+18:q[0]-18-w,by=q[1]-34;bx=Math.max(6,Math.min(W-w-6,bx));by=Math.max(6,Math.min(H-66,by));
  g.fillStyle='rgba(13,23,18,.88)';g.fillRect(bx,by,w,62);g.fillStyle='#f2b632';g.fillRect(bx,by,4,62);g.fillStyle='#fff';g.font='800 30px "Barlow Condensed",sans-serif';g.fillText(txt,bx+12,by+30);g.fillStyle='#9fb3a3';g.font='600 22px "Barlow Condensed",sans-serif';g.fillText(alt,bx+12,by+54)};
 const RG0=REGIONS[REG],l=M()===EN?'en':'tr';const s0=pr(P[0]),s1=pr(P[P.length-1]);etiket(P[0],RG0.from[l],O.ad?O.ad[l][0]:'',s0[0]<s1[0]?false:true);etiket(P[P.length-1],RG0.to[l],O.ad?O.ad[l][1]:'',s0[0]<s1[0]);
 g.fillStyle='rgba(159,179,163,.7)';g.font='600 18px "Barlow Condensed",sans-serif';g.textAlign='right';g.fillText('© OpenStreetMap',W-10,24);g.textAlign='left'}
/* gişeye gelince */
function ac(geri){const O=AKT.oto;if(!O)return gec(geri,null);const d=div(),m=M();const agir=HEAVY.includes(G.job.type)&&G.job.type!=='free';const hiz=agir?60:80;const dk=O.km/hiz*60;
 const lt=O.km*lPerKm();let alis=0;if(G.fuel!=null&&G.fuel-lt<60){alis=Math.min(TANK_L,Math.round(lt+160))-Math.max(0,Math.round(G.fuel-lt));alis=Math.max(0,alis)}
 let molaN=0;if(mode==='career'){const top=(G.drv||0)+dk;molaN=Math.floor(top/(TAKO_MAX-15))}
 ACIK.durum={geri,O,dk,lt,alis,molaN,t:0,t0:performance.now()};
 $('otyT').textContent=m.baslik;$('otyS').textContent=geri?m.geri.replace('{a}',REGIONS[REG].to[L==='en'?'en':'tr']).replace('{b}',REGIONS[REG].from[L==='en'?'en':'tr']):(O.yol||'');
 const kut=(a,b)=>'<div class="kut"><span>'+a+'</span><b>'+b+'</b></div>';
 $('otyO').innerHTML=kut(m.km,fmt0(O.km)+' km')+kut(m.hiz,hiz+' km/sa'.replace('sa',L==='en'?'h':'sa'))+kut(m.sure,sa(dk))+kut(m.yakit,fmt0(lt)+' L · '+fmt0(lt*DIZEL_TL)+' ₺');
 $('otyN').innerHTML=[agir?m.agir:m.normal,mode==='career'?(molaN?m.molaVar.replace('{n}',molaN):m.molaYok):'',alis?m.alindi+': '+fmt0(alis)+' L':''].filter(Boolean).join(' · ')+'<br>'+m.gercek;
 const b=$('otyB');b.textContent=m.yolda;b.disabled=true;b.style.opacity=.55;b.onclick=()=>{if(!b.disabled)gec(geri,ACIK.durum)};
 state='otoyol';d.classList.add('on');try{blip(392,523,.25)}catch(e){}ciz($('otyC'),O,0,geri)}
function animasyon(){const S=ACIK.durum;if(!S)return;S.t=Math.min(1,(performance.now()-S.t0)/2600);ciz($('otyC'),S.O,S.t*S.t*(3-2*S.t),S.geri);$('otyI').style.width=(S.t*100)+'%';
 if(S.t>=1){const b=$('otyB');if(b.disabled){b.disabled=false;b.style.opacity=1;b.textContent=M().devam}}}
function dongu(){requestAnimationFrame(dongu);if(state==='otoyol')animasyon()}requestAnimationFrame(dongu);
/* gişenin öbür yanına geç: yakıt, takograf, konum */
function gec(geri,S){const d=document.getElementById('oty');if(d)d.classList.remove('on');
 if(S){if(G.fuel!=null){if(S.alis){G.fuelTL=(G.fuelTL||0)+S.alis*DIZEL_TL;G.fuel+=S.alis}G.fuel=Math.max(5,G.fuel-S.lt)}
  if(mode==='career'){const top=(G.drv||0)+S.dk;G.drv=S.molaN?top-S.molaN*(TAKO_MAX-15):top;if(S.molaN){G.molaOk=true;G.takoW=0}}}
 /* dorse (uzayan kanat dorsesi 73 m) bütünüyle gişenin ötesine konur: arkası gişe direklerine, bağlantı yoluna değmez */const pay=10+Math.ceil(((trailer&&trailer.bog?trailer.bog.position.z:10.5)+22)/(ROADLEN/(NS-1)));const i=clamp(geri?AKT.a-pay:AKT.b+pay,3,NS-4),j=geri?i-1:i+1;const p=sideAt(i,geri?-LANE:LANE);const h=Math.atan2(-(RS[j].x-RS[i].x),-(RS[j].z-RS[i].z));
 truck.v=newVeh(p.x,p.z,h,TRUCKP);truck.v.h=h;truck.v.speed=0;trailer.th=h;trailer.steer=0;G.ri=i;G.otyTaraf=geri?0:1;
 TRAF.forEach(c=>{c.on=false;c.g.visible=false;c.cur=undefined;c.yield=false});G.trT=2;
 placeVehicles(0);snapCam();ACIK.durum=null;state='play';toast(geri?(REGIONS[REG].from[L==='en'?'en':'tr']+' ←'):(REGIONS[REG].to[L==='en'?'en':'tr']+' →'),'#8ff0a4',2.4)}
/* gişe ayak 1'in bitişinden ≈70 m sonra (bağlantı uzunsa otoyol arkada yokuşa devam eder) */
const gise=()=>Math.min(AKT.b-20,AKT.a+Math.round(70/(ROADLEN/(NS-1))));
window.OTOYOL={
 /* her karede: tır bağlantıya girince ekran açılır; taraf (0 = liman yanı, 1 = saha yanı) gişeyi hangi yönden geçtiğini söyler */
 adim(dt){if(!AKT||!G||phase!=='drive')return false;const i=roadIdx(truck.v);
  if(G.otyTaraf==null)G.otyTaraf=i<AKT.m?0:1;
  if(i<AKT.a-4)G.otyTaraf=0;else if(i>AKT.b+4)G.otyTaraf=1;
  else if(G.otyTaraf===0&&i>=gise()-8){truck.v.speed=0;ac(false);return true}
  else if(G.otyTaraf===1&&i<=AKT.b-6){truck.v.speed=0;ac(true);return true}
  return false},
 /* gişe: yolun iki yanında kulübeler (zarfın dışında), üstte 8,6 m'de kanopi (en yüksek yükün üstünde), yeşil otoyol levhası */
 kur(){if(!AKT)return;const mi=gise();const c=sideAt(mi,0);const y0=RY[mi];const g=new THREE.Group();g.userData.yolYapisi=1;g.position.set(c.x,y0,c.z);g.rotation.y=c.ang;scene.add(g);
  const m=M(),beyaz=P('#eef0ec',{shininess:30}),yesil=P('#0f6b3a',{shininess:20}),gri=P('#8b9296',{shininess:30}),koyu=P('#2b2e30');
  const kan=new THREE.Group();g.add(kan);addBox(24,.9,16,beyaz,0,9.05,0,kan);addBox(24.4,.35,16.4,yesil,0,9.65,0,kan);
  for(const z of[-8.25,8.25]){const t=new THREE.Mesh(new THREE.PlaneGeometry(14,1.6),new THREE.MeshBasicMaterial({map:ctex(1024,120,(q,w,h)=>{q.fillStyle='#0f6b3a';q.fillRect(0,0,w,h);q.strokeStyle='#fff';q.lineWidth=6;q.strokeRect(6,6,w-12,h-12);q.fillStyle='#fff';q.textAlign='center';q.font='800 76px "Barlow Condensed",sans-serif';q.fillText(m.gise,w/2,86)})}));t.position.set(0,9.1,z);if(z<0)t.rotation.y=Math.PI;kan.add(t)}
  for(const x of[-11.2,11.2])for(const z of[-6.5,6.5])addCyl(.45,.5,9,14,gri,x,4.5,z,g);
  /* kanopi altında aydınlatma şeritleri */for(const x of[-6,0,6]){const l=new THREE.Mesh(new THREE.PlaneGeometry(.5,12),new THREE.MeshBasicMaterial({color:0xfff6dc}));l.rotation.x=Math.PI/2;l.position.set(x,8.58,0);g.add(l)}
  /* gişe adaları ve kulübeler: yolun iki yanında, yol zarfının (±5 m) dışında */
  for(const s of[-1,1]){const x=s*7.6;addBox(2.2,.25,14,P('#d9d2c2'),x,.12,0,g);const k=new THREE.Group();k.position.set(x,.25,0);g.add(k);rbox(1.8,2.6,3.2,.12,beyaz,0,1.3,0,k);addBox(1.84,.5,3.24,yesil,0,2.35,0,k);addBox(.04,1,2.2,MAT.glass,-s*.92,1.5,0,k);
   for(const z of[-6.2,6.2]){addBox(.5,1,.5,P('#f2b632'),x,.75,z,g);addBox(.52,.2,.52,koyu,x,.95,z,g)}}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  /* yön levhaları: gişeden önce iki yanda (yeşil otoyol levhası, gerçek uzaklık) */
  const O=AKT.oto;for(const yon of[1,-1]){const ii=yon>0?Math.max(5,AKT.a-90):Math.min(NS-6,AKT.b+90);const p=sideAt(ii,yon*7.8);const t=new THREE.Group();t.position.set(p.x,getH(p.x,p.z),p.z);t.rotation.y=p.ang+(yon>0?Math.PI:0);scene.add(t);
   for(const x of[-1.6,1.6])addBox(.14,4.4,.14,MAT.steel,x,2.2,0,t);const hedef=yon>0?REGIONS[REG].to[L==='en'?'en':'tr']:REGIONS[REG].from[L==='en'?'en':'tr'];
   const lv=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:ctex(512,244,(q,w,h)=>{q.fillStyle='#0f6b3a';q.fillRect(0,0,w,h);q.strokeStyle='#fff';q.lineWidth=7;q.strokeRect(8,8,w-16,h-16);q.fillStyle='#fff';q.textAlign='center';q.font='800 64px "Barlow Condensed",sans-serif';q.fillText(m.levha+' ↑︎',w/2,92);q.font='700 50px "Barlow Condensed",sans-serif';q.fillText(hedef+(O?' '+fmt0(O.km)+' km':''),w/2,176)})}));lv.position.set(0,4.4,0);t.add(lv);obsC(p.x,p.z,.6);if(window.levhaYaz)levhaYaz(t)}}
};
})();
