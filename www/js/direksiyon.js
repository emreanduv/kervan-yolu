/* Kervan Yolu · DOKUNMATİK DİREKSİYON (oyuncu görüşü, Google Play, 18 Aralık 2026: "bi de direksiyon").
   Ayarlar › Direksiyon: Oklar / Direksiyon / Otomatik (varsayılan: dokunmatikte direksiyon, bilgisayarda oklar). Direksiyonda sol alttaki iki ok yerine çevrilen bir teker çıkar:
   parmakla döndürülür (±135°), bırakınca kendiliğinden ortaya döner. Değer input.dir'e (-1..1, + sola) yazılır;
   vehStep okların yerine bunu kullanır, yani dönüş yumuşaklığı ve hıza bağlı sınır aynen geçerli. Tek yer burası. */
(function(){
const TR={satir:'Direksiyon',ok:'Oklar',teker:'Direksiyon',oto:'Otomatik',ipucu:'Direksiyonu parmağınla çevir, bırakınca ortalanır.',ipucuOto:'Otomatik dokunmatik ekranda direksiyonu, bilgisayarda okları seçer.'},
      EN={satir:'Steering',ok:'Arrows',teker:'Wheel',oto:'Auto',ipucu:'Turn the wheel with your finger; let go and it centres.',ipucuOto:'Auto picks the wheel on touch screens and arrows on a computer.'};
const M=()=>L==='tr'?TR:EN;
const MAX=135;let aci=0,tut=null,sonA=0,acik=false,donus=0;
/* seçim yapılmamışsa ya da Otomatik seçiliyse: dokunmatikte direksiyon, bilgisayarda oklar (Emre, 26 Aralık 2026) */
const secim=()=>{const d=typeof SAVE!=='undefined'&&SAVE.dirTip;return d==='teker'||d==='ok'?d:'oto'};
const cihaz=()=>matchMedia('(pointer:coarse)').matches?'teker':'ok';const tip=()=>{const d=typeof SAVE!=='undefined'&&SAVE.dirTip;return d==='teker'||d==='ok'?d:cihaz()};

const st=document.createElement('style');st.textContent=
'#dirW{position:fixed;z-index:12;display:none;left:calc(env(safe-area-inset-left) + 10px);bottom:calc(env(safe-area-inset-bottom) + 10px);width:156px;height:156px;touch-action:none;-webkit-user-select:none;user-select:none}'+
'@media (max-width:359px){#dirW{width:130px;height:130px}}#dirW.on{display:block}#dirW svg{width:100%;height:100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45));will-change:transform}'+
'@media (orientation:landscape) and (max-height:520px){#dirW{width:136px;height:136px}body.dirTeker #adas{bottom:calc(env(safe-area-inset-bottom) + 16px)!important;left:calc(env(safe-area-inset-left) + 156px)!important;flex-direction:row!important}}'+
'body.dirTeker #adas{bottom:calc(env(safe-area-inset-bottom) + 176px)}';
document.head.appendChild(st);
const w=document.createElement('div');w.id='dirW';
w.innerHTML='<svg viewBox="0 0 100 100"><defs><radialGradient id="dwG" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#3a4a3f"/><stop offset="1" stop-color="#141c17"/></radialGradient></defs>'+
 '<circle cx="50" cy="50" r="45" fill="none" stroke="rgba(20,34,25,.78)" stroke-width="11"/>'+
 '<circle cx="50" cy="50" r="45" fill="none" stroke="rgba(160,200,170,.55)" stroke-width="1.5"/>'+
 '<circle cx="50" cy="50" r="39.5" fill="none" stroke="rgba(160,200,170,.35)" stroke-width="1"/>'+
 '<path d="M50 50 L12 56 M50 50 L88 56 M50 50 L50 89" stroke="rgba(20,34,25,.85)" stroke-width="9" stroke-linecap="round"/>'+
 '<circle cx="50" cy="50" r="13" fill="url(#dwG)" stroke="rgba(160,200,170,.55)" stroke-width="1.5"/>'+
 '<rect x="46" y="2" width="8" height="9" rx="2" fill="#f2b632"/>'+
 '<text x="50" y="54" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="9" fill="#f3d35a">1923</text></svg>';
document.body.appendChild(w);const sv=w.querySelector('svg');

function cizim(){sv.style.transform='rotate('+aci+'deg)';input.dir=acik?-aci/MAX:null}
function merkez(e){const r=w.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
w.addEventListener('pointerdown',e=>{e.preventDefault();tut=e.pointerId;sonA=merkez(e);cancelAnimationFrame(donus);try{w.setPointerCapture(e.pointerId)}catch(_){}
 if(typeof AC!=='undefined'&&AC&&AC.state==='suspended')AC.resume()});
w.addEventListener('pointermove',e=>{if(e.pointerId!==tut)return;const a=merkez(e);let d=a-sonA;if(d>180)d-=360;if(d<-180)d+=360;sonA=a;
 aci=Math.max(-MAX,Math.min(MAX,aci+d));cizim()});
function birak(e){if(e&&e.pointerId!==tut)return;tut=null;let t0=performance.now(),a0=aci;
 const adim=t=>{const k=Math.min(1,(t-t0)/260);aci=a0*(1-k)*(1-k);cizim();if(k<1&&tut===null)donus=requestAnimationFrame(adim)};donus=requestAnimationFrame(adim)}
w.addEventListener('pointerup',birak);w.addEventListener('pointercancel',birak);w.addEventListener('lostpointercapture',birak);

/* rehber kartı da direksiyonu anlatsın */
const GAS0={tr:STR.tr.c_gas,en:STR.en.c_gas},GAS1={tr:'Sağdaki GAZ pedalına basılı tut; soldaki direksiyonu parmağınla çevir.',en:'Hold the GAS pedal on the right; turn the wheel on the left with your finger.'};
function metin(){const t=tip()==='teker';STR.tr.c_gas=t?GAS1.tr:GAS0.tr;STR.en.c_gas=t?GAS1.en:GAS0.en;document.body.classList.toggle('dirTeker',t)}
metin();
const _sc=showCtl;showCtl=function(on){_sc(on);metin();const t=tip()==='teker';acik=!!on&&t;w.classList.toggle('on',acik);
 if(t)document.getElementById('cl').classList.remove('on');if(!acik){aci=0;tut=null;input.left=0;input.right=0}cizim()};

function satir(){const pb=document.querySelector('#setp .pbody');if(!pb||document.getElementById('rowDir'))return;const r=document.createElement('div');r.className='setrow';r.id='rowDir';
 r.innerHTML='<span id="sDirL"></span><span><button class="btn sm" data-dt="ok"></button> <button class="btn sm" data-dt="teker"></button> <button class="btn sm" data-dt="oto"></button></span>';
 const ref=document.getElementById('rowGrafik')||document.getElementById('rowKisa')||document.getElementById('setErase').parentNode;pb.insertBefore(r,ref);
 r.querySelectorAll('[data-dt]').forEach(b=>b.addEventListener('click',()=>{const once=tip();SAVE.dirTip=b.dataset.dt;save();yaz();
  const surus=document.getElementById('cl').classList.contains('on')||w.classList.contains('on');showCtl(surus);
  if(typeof toast==='function'){if(SAVE.dirTip==='oto')toast(M().ipucuOto,'#bfe4ff',3);else if(SAVE.dirTip==='teker'&&once!=='teker')toast(M().ipucu,'#bfe4ff',3)}}));yaz()}
/* Otomatik neyi seçtiyse yanında yazar: "Otomatik (Direksiyon)"; Grafik ve Yazı boyutu satırlarıyla aynı biçim (G163) */
const ad=d=>d==='oto'?M().oto+' ('+M()[cihaz()]+')':M()[d];
function yaz(){const r=document.getElementById('rowDir');if(!r)return;document.getElementById('sDirL').textContent=M().satir;const s=secim();
 r.querySelectorAll('[data-dt]').forEach(b=>{b.textContent=ad(b.dataset.dt);b.classList.toggle('gold',b.dataset.dt===s)})}
const _fs=typeof fillSettings==='function'?fillSettings:null;if(_fs){fillSettings=function(){_fs.apply(this,arguments);satir();yaz()}}
satir();
window.DIREKSIYON={aci:()=>aci,deger:()=>input.dir,acikMi:()=>acik};
})();
