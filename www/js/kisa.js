/* Kervan Yolu · KISA SEFER (Emre, 2 Aralık 2026: oynayanlar gerçek haritalarda seferi çok uzun buldu; rotalar 15–40 km, ağır yükle 30–60 dk).
   Gerçekçilik bozulmadan kısaltma: limandan çıkışın ilk ≈1,8 km'si ve rüzgâr sahasına varıştan önceki son ≈5,5 km (tırmanış, etüt engelleri, saha girişi)
   sürülür; aradaki yol "yol aktarması" ekranıyla geçilir. Ekran otoyol aktarmasındaki gibi gerçek hesabı gösterir: atlanan gerçek km, bu yükün
   yasal hızıyla süre, motorin (litre ve ₺), takograf molası; aradaki kantar ve zincir istasyonu da o sırada yapılmış sayılır. İki ayaklı bölgelerde
   aradaki otoyol da aynı aktarmanın içindedir (tek ekran).
   Ayarlar → "Sefer uzunluğu": Kısa (varsayılan) ya da Tam (bütün gerçek güzergâh). Denetimler tarayıcı otomasyonunda (navigator.webdriver) Tam ile
   başlar: bütün güzergâhı sürerler; kısa sefer kendi denetimiyle sınanır (acil-denetimi değil, kisa-denetimi.py).
   Tek yer: bu dosya (driveLogic sarmalayıcısı). */
(function(){
'use strict';
const TR={satir:'Sefer uzunluğu',kisa:'Kısa',tam:'Tam',
 baslik:'Yol aktarması',alt:'{a} → {b}',km:'Atlanan yol',sure:'Sürüş süresi',hiz:'Yasal hız',yakit:'Motorin',devam:'Yola devam',yolda:'Yolda…',
 kantar:'Kantarda tartıldın: izin sınırında',zincir:'Zincir istasyonunda zincir takıldı',molaVar:'{n} takograf molası (45 dk) dinlenme tesisinde',molaYok:'Mola gerekmedi',alindi:'Yolda motorin alındı',
 not:'Kısa sefer: limandan çıkış ve sahaya varış sürülür, aradaki gerçek yol bu ekranla geçilir. Ayarlar › Sefer uzunluğu › Tam ile bütün yolu sürebilirsin.',
 agir:'Özel izinli ağır yük: refakatle en çok 50 km/sa',normal:'Tır köy ve il yolunda en çok 70 km/sa',ipucu:'Kısa sefer: biraz sonra aradaki yol aktarmayla geçilecek.'};
const EN={satir:'Trip length',kisa:'Short',tam:'Full',
 baslik:'Road transfer',alt:'{a} → {b}',km:'Road skipped',sure:'Driving time',hiz:'Legal speed',yakit:'Diesel',devam:'Continue',yolda:'On the road…',
 kantar:'Weighed at the weighbridge: within the permit',zincir:'Chains fitted at the chain station',molaVar:'{n} tachograph break(s) (45 min) at a rest area',molaYok:'No break needed',alindi:'Diesel bought on the way',
 not:'Short trip: you drive out of the port and up to the site; the real road in between is covered by this screen. Settings › Trip length › Full lets you drive all of it.',
 agir:'Special-permit heavy load: at most 50 km/h with escort',normal:'Trucks on rural roads: at most 70 km/h',ipucu:'Short trip: the road in between will be covered by a transfer shortly.'};
const M=()=>L==='en'?EN:TR;
const BAS_M=1800,SON_M=5500,EN_AZ=2500;
function kisaMi(){if(SAVE.seferBoy==null)SAVE.seferBoy=navigator.webdriver?'tam':'kisa';return SAVE.seferBoy==='kisa'}
const ds=()=>ROADLEN/(NS-1);
/* aktarma penceresi: sürüş yönünde başlangıçtan BAS_M sonra A, hedeften SON_M önce B */
function pencere(){if(!G||!G.job||mode!=='career')return null;/* acil görev kendi kısa rotasında; deneme sürüşü (etüt) bütün güzergâhı ister */if(G.job.type==='acil'||G.job.dummy)return null;if(!G.target)return null;
 const geri=G.job.type==='donus',yon=geri?-1:1;const s0=G.kisaS0!=null?G.kisaS0:(G.kisaS0=roadIdx(truck.v));const tI=roadIdx(G.target);
 const top=Math.abs(tI-s0)*ds();if(top-BAS_M-SON_M<EN_AZ)return null;const A=s0+yon*Math.round(BAS_M/ds()),B=tI-yon*Math.round(SON_M/ds());return{A,B,yon,geri}}
function hiz(){const agir=typeof HEAVY!=='undefined'&&HEAVY.includes(G.job.type);return agir?50:70}
const fmt0=n=>Math.round(n).toLocaleString(L==='en'?'en-US':'tr-TR');
const sa=dk=>{const h=Math.floor(dk/60),m=Math.round(dk%60);return h+(L==='en'?' h ':' sa ')+String(m).padStart(2,'0')+(L==='en'?' min':' dk')};
let css=false;function div(){let d=document.getElementById('kisaD');if(d)return d;if(!css){css=true;const st=document.createElement('style');st.textContent=
`#kisaD .panel{width:min(720px,100%)}#kisaD .pbody{display:block}#kisaD canvas{display:block;width:100%;height:auto;border:1px solid #3c5c45;border-radius:4px;background:#0d1712}
#kisaD .ozet{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}#kisaD .kut{border:1px solid #3c5c45;border-left:3px solid var(--acc);background:rgba(0,0,0,.2);border-radius:3px;padding:6px 8px}
#kisaD .kut span{display:block;color:var(--mut);font-size:12px;letter-spacing:.06em;text-transform:uppercase;font-family:'Barlow Condensed'}#kisaD .kut b{display:block;font-family:'Barlow Condensed';font-size:22px;color:#fff;line-height:1.1}
#kisaD .not{color:var(--mut);font-size:13px;margin-top:6px;line-height:1.35}#kisaD .ilerle{height:6px;border-radius:3px;background:#1a2b20;margin-top:8px;overflow:hidden}#kisaD .ilerle i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5d9467,#f2b632)}
#kisaD .btn{margin-top:10px!important}@media (max-width:620px){#kisaD .ozet{grid-template-columns:repeat(2,1fr)}}
@media (max-height:520px) and (min-width:560px){#kisaD .pbody{display:grid;grid-template-columns:1.35fr 1fr;gap:10px;align-items:start}#kisaD canvas{grid-row:1/span 4}#kisaD .ilerle{margin-top:0}#kisaD .ozet{grid-template-columns:1fr 1fr;margin-top:0}#kisaD .kut b{font-size:18px}}`;document.head.appendChild(st)}
 d=document.createElement('div');d.id='kisaD';d.className='scr';d.innerHTML='<div class="panel"><div class="phead"><span id="kisaT"></span><span id="kisaS"></span></div><div class="pbody"><canvas id="kisaC" width="1280" height="560"></canvas>'+
 '<div class="ilerle"><i id="kisaI"></i></div><div class="ozet" id="kisaO"></div><div class="not" id="kisaN"></div><button class="btn go blk" id="kisaB"></button></div></div>';document.body.appendChild(d);return d}
/* oyunun kendi güzergâhı yukarıdan: sürülen kesimler yeşil, aktarma altın, tır işareti aktarma boyunca ilerler */
function ciz(W0,t){const c=document.getElementById('kisaC'),g=c.getContext('2d'),Wd=c.width,H=c.height;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<NS;i+=3){const p=RS[i];x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
 const pad=60,sc=Math.min((Wd-2*pad)/((x1-x0)||1),(H-2*pad)/((z1-z0)||1)),ox=(Wd-(x1-x0)*sc)/2,oy=(H-(z1-z0)*sc)/2,pr=p=>[ox+(p.x-x0)*sc,oy+(p.z-z0)*sc];
 const bg=g.createRadialGradient(Wd*.5,H*.35,40,Wd*.5,H*.5,Wd*.75);bg.addColorStop(0,'#21392a');bg.addColorStop(1,'#0b140f');g.fillStyle=bg;g.fillRect(0,0,Wd,H);
 const yol=(a,b,col,w,blur)=>{if(a>b)[a,b]=[b,a];g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.shadowColor=col;g.shadowBlur=blur;g.beginPath();for(let i=a;i<=b;i+=2){const q=pr(RS[Math.min(NS-1,i)]);i===a?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1])}g.stroke();g.restore()};
 const {A,B}=W0;yol(0,NS-1,'rgba(0,0,0,.55)',14,0);yol(A,B,'#f2b632',7,18);yol(0,Math.min(A,B),'#6fd38a',7,10);yol(Math.max(A,B),NS-1,'#6fd38a',7,10);
 const f=Math.round(A+(B-A)*t),q=pr(RS[Math.max(0,Math.min(NS-1,f))]);g.save();g.shadowColor='#fff3c4';g.shadowBlur=26;g.fillStyle='#fff7da';g.beginPath();g.arc(q[0],q[1],11,0,7);g.fill();g.restore();g.fillStyle='#d0141a';g.beginPath();g.arc(q[0],q[1],5,0,7);g.fill();
 const R=REGIONS[REG],l=L==='en'?'en':'tr';const et=(p,txt)=>{const s=pr(p);g.fillStyle='#0b140f';g.strokeStyle='#f2b632';g.lineWidth=3;g.beginPath();g.arc(s[0],s[1],10,0,7);g.fill();g.stroke();g.font='800 30px "Barlow Condensed",sans-serif';const w=g.measureText(txt).width+24;let bx=Math.max(6,Math.min(Wd-w-6,s[0]-w/2)),by=Math.max(6,Math.min(H-46,s[1]-56));g.fillStyle='rgba(13,23,18,.88)';g.fillRect(bx,by,w,40);g.fillStyle='#f2b632';g.fillRect(bx,by,4,40);g.fillStyle='#fff';g.fillText(txt,bx+12,by+30)};
 et(RS[0],R.from[l]);et(RS[NS-1],R.to[l])}
let S=null;
function ac(W0){const d=div(),m=M();let km=Math.abs(W0.B-W0.A)*ds()/1000;
 /* iki ayaklı bölge: aradaki otoyolun gerçek km'si de bu aktarmada (bağlantı yolunun oyundaki kısa uzunluğu yerine) */
 const ak=typeof AKT!=='undefined'&&AKT&&AKT.oto&&Math.min(W0.A,W0.B)<AKT.a&&Math.max(W0.A,W0.B)>AKT.b;if(ak)km+=AKT.oto.km-(AKT.b-AKT.a)*ds()/1000;
 const h=hiz(),dk=km/h*60,lt=km*lPerKm();let alis=0;if(G.fuel!=null&&G.fuel-lt<60){alis=Math.max(0,Math.min(TANK_L,Math.round(lt+160))-Math.max(0,Math.round(G.fuel-lt)))}
 let molaN=0;if(mode==='career'){molaN=Math.floor(((G.drv||0)+dk)/(TAKO_MAX-15))}
 const ic=k=>k!=null&&k>Math.min(W0.A,W0.B)&&k<Math.max(W0.A,W0.B);const agir=typeof HEAVY!=='undefined'&&HEAVY.includes(G.job.type);
 const kantar=agir&&!G.kantarOk&&typeof PLAN!=='undefined'&&PLAN&&ic(PLAN.ki),zincir=typeof CZ!=='undefined'&&CZ&&!G.chain&&ic(CZ.ci);
 S={W0,km,dk,lt,alis,molaN,kantar,zincir,ak,t0:performance.now(),t:0};
 const R=REGIONS[REG],l=L==='en'?'en':'tr';document.getElementById('kisaT').textContent=m.baslik;document.getElementById('kisaS').textContent=m.alt.replace('{a}',W0.geri?R.to[l]:R.from[l]).replace('{b}',W0.geri?R.from[l]:R.to[l]);
 const kut=(a,b)=>'<div class="kut"><span>'+a+'</span><b>'+b+'</b></div>';
 document.getElementById('kisaO').innerHTML=kut(m.km,fmt0(km)+' km')+kut(m.hiz,h+(L==='en'?' km/h':' km/sa'))+kut(m.sure,sa(dk))+kut(m.yakit,fmt0(lt)+' L · '+fmt0(lt*DIZEL_TL)+' ₺');
 document.getElementById('kisaN').innerHTML=[agir?m.agir:m.normal,kantar?m.kantar:'',zincir?m.zincir:'',mode==='career'?(molaN?m.molaVar.replace('{n}',molaN):m.molaYok):'',alis?m.alindi+': '+fmt0(alis)+' L':''].filter(Boolean).join(' · ')+'<br>'+m.not;
 const b=document.getElementById('kisaB');b.textContent=m.yolda;b.disabled=true;b.style.opacity=.55;b.onclick=()=>{if(!b.disabled)gec()};
 state='kisa';d.classList.add('on');try{blip(392,523,.25)}catch(e){}ciz(W0,0)}
function dongu(){requestAnimationFrame(dongu);if(state!=='kisa'||!S)return;S.t=Math.min(1,(performance.now()-S.t0)/2600);const e=S.t*S.t*(3-2*S.t);ciz(S.W0,e);document.getElementById('kisaI').style.width=(S.t*100)+'%';
 const b=document.getElementById('kisaB');if(S.t>=1&&b.disabled){b.disabled=false;b.style.opacity=1;b.textContent=M().devam}}requestAnimationFrame(dongu);
/* aktarmanın öbür ucuna geç: yakıt, takograf, kantar, zincir, konum (uzun dorse bütünüyle ileride) */
function gec(){const d=document.getElementById('kisaD');if(d)d.classList.remove('on');const W0=S.W0;
 if(G.fuel!=null){if(S.alis){G.fuelTL=(G.fuelTL||0)+S.alis*DIZEL_TL;G.fuel+=S.alis}G.fuel=Math.max(5,G.fuel-S.lt)}
 if(mode==='career'){const top=(G.drv||0)+S.dk;G.drv=S.molaN?top-S.molaN*(TAKO_MAX-15):top;if(S.molaN){G.molaOk=true;G.takoW=0}}
 if(S.kantar){G.kantarOk=true;G.kantarH=1}if(S.zincir){G.chain=1;if(truck.chains)truck.chains.forEach(c=>c.visible=true)}
 const pay=Math.ceil(((trailer&&trailer.bog?trailer.bog.position.z:10.5)+12)/ds());const i=clamp(W0.B+W0.yon*pay,3,NS-4),j=i+W0.yon;const p=sideAt(i,W0.yon*LANE);const h=Math.atan2(-(RS[j].x-RS[i].x),-(RS[j].z-RS[i].z));
 truck.v=newVeh(p.x,p.z,h,truck.v.p||TRUCKP);truck.v.h=h;truck.v.speed=0;trailer.th=h;trailer.steer=0;G.ri=i;if(S.ak)G.otyTaraf=W0.geri?0:1;G.kisaOk=true;
 TRAF.forEach(c=>{c.on=false;c.g.visible=false;c.cur=undefined;c.yield=false});G.trT=2;placeVehicles(0);snapCam();S=null;state='play'}
/* tetik: aktarmanın başına gelince (zorunlu bir iş, mola ya da kurtarma sürerken değil) */
const _dl=driveLogic;driveLogic=function(dt){const r=_dl(dt);try{if(!G||phase!=='drive'||G.kisaOk||state!=='play'||!kisaMi())return r;const W0=pencere();if(!W0)return r;const i=roadIdx(truck.v);
  if(!G.kisaH&&(W0.yon>0?i>=W0.A-Math.round(250/ds()):i<=W0.A+Math.round(250/ds()))){G.kisaH=1;toast(M().ipucu,'#bfe4ff',3)}
  if(W0.yon>0?i>=W0.A:i<=W0.A){if(actFn||G.molaT!=null||G.chT>0)return r;truck.v.speed=0;ac(W0)}}catch(e){console.log('kisa',e)}return r};
const _rg=resetGame;resetGame=function(m,n){_rg(m,n);if(G){G.kisaS0=null;G.kisaOk=false;G.kisaH=0}
 /* acil görev kısa seferde en yakın ilçeden çıkar: hedefe yol boyunca ≈6 km kala */
 try{if(G&&G.job&&G.job.type==='acil'&&mode==='career'&&kisaMi()&&G.target){const s0=roadIdx(truck.v),tI=roadIdx(G.target),yon=tI>=s0?1:-1,k=Math.round(6000/ds());if(Math.abs(tI-s0)>k+Math.round(1500/ds())){const i=tI-yon*k,j=i+yon;const p=sideAt(i,yon*LANE);const h=Math.atan2(-(RS[j].x-RS[i].x),-(RS[j].z-RS[i].z));
  truck.v=newVeh(p.x,p.z,h,truck.v.p||TRUCKP);truck.v.h=h;truck.v.speed=0;trailer.th=h;G.ri=i;if(typeof AKT!=='undefined'&&AKT)G.otyTaraf=i>AKT.b?1:0;G.portOk=true;placeVehicles(0);snapCam()}}}catch(e){console.log('kisa',e)}
 /* acil görevin süresi gerçek uzaklıktan: yol boyunca kalan mesafe, ortalama 45 km/sa (karda zincirle 32 km/sa) ve 3 dk hazırlık */
 try{if(G&&G.job&&G.job.type==='acil'&&mode==='career'&&G.target){const d=Math.abs(roadIdx(G.target)-roadIdx(truck.v))*ds();const kar=typeof CZ!=='undefined'&&!!CZ;G.deadline=Math.round(d/(kar?8.9:12.5)+180);G.t0=G.t}}catch(e){}};
/* Ayarlar satırı */
function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowKisa'))return;const r=document.createElement('div');r.className='setrow';r.id='rowKisa';
 r.innerHTML='<span id="sKisaL"></span><span><button class="btn sm" data-kb="kisa"></button> <button class="btn sm" data-kb="tam"></button></span>';const ref=document.getElementById('rowBil')||document.getElementById('setErase').parentNode;pb.insertBefore(r,ref);
 r.querySelectorAll('[data-kb]').forEach(b=>b.addEventListener('click',()=>{kisaMi();SAVE.seferBoy=b.dataset.kb;save();yaz()}));yaz()}
function yaz(){const r=document.getElementById('rowKisa');if(!r)return;kisaMi();document.getElementById('sKisaL').textContent=M().satir;r.querySelectorAll('[data-kb]').forEach(b=>{b.textContent=M()[b.dataset.kb];b.classList.toggle('gold',SAVE.seferBoy===b.dataset.kb)})}
const _t=setInterval(()=>{if(document.querySelector('#setp .pbody')&&typeof SAVE!=='undefined'){clearInterval(_t);satir()}},300);
/* dil değişip Ayarlar yeniden dolunca düğme yazıları da hemen o dile geçer */const _fsD=fillSettings;fillSettings=function(){_fsD.apply(this,arguments);yaz()};
addEventListener('click',()=>setTimeout(yaz,0),true);
window.KISA={pencere,kisaMi,ac,gec};
})();
