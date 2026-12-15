/* Kervan Yolu · GARAJ VE YÜK PAZARI (15 Aralık 2026; kuzey yıldızı Hard Truck 2: "kendi firman, tır al/yükselt, yük pazarı").
   Firma sekmesine "Tırım" bölümü, kariyer sekmesine yük pazarı ekler. Her şeyin sürüşte ölçülür bir karşılığı vardır:
   - Çekici: üç markasız model (evrenin adlarıyla). Güç kalkışta ve yokuşta çekişi (vehStep'in yük çarpanı), tüketim motorini (lPerKm) değiştirir.
     Yeni çekici alınınca eskisi yarı fiyatına takas edilir, yükseltmeler çekiciye aittir (yeni çekici yükseltmesiz gelir).
   - Yükseltmeler: motor ayarı (+%6 güç), retarder (gaz ve fren bırakılınca 18 km/sa üstünde motor freni), yakıt paketi (−%8 motorin),
     kış lastiği (ıslak/karlı yolda frenin kaybettiği tutuşun %40'ı geri gelir, çamurda çekiş +%25).
   - Boyahane: kabin rengi (Blender modelinin 'boya' malzemesi), 12.000 ₺.
   - Yük pazarı: kariyerde sıradaki seferin yanında yapılmamış dört sefer arasından seçilir (bölge/yük çeşitli). Bölgelerin talebi her iki
     seferde bir değişir (navlun ×0,86–1,22); seçilen sefer bitince pazar yenilenir. Tam Sürüm kilidi aynen geçerli (needFull).
   Çekici etkileri yalnız tır sürülürken (otomobil ve acil görev araçları etkilenmez). */
(function(){
'use strict';
const TRg={gTir:'Tırım',gCekici:'Çekici',gGuc:'Güç',gTuk:'Tüketim',gTakas:'Takas',gAl:'AL',gSende:'Sende',gYuk:'Yükseltmeler',gBoya:'Boyahane',
 gNot:'Yükseltmeler çekiciye aittir; yeni çekici yükseltmesiz gelir, eskisi yarı fiyatına takas edilir.',
 m_kervan:'Kervan 420',m_bozkurt:'Bozkurt 500',m_tulpar:'Tulpar 580',
 md_kervan:'Firmanın ilk çekicisi. Sağlam, sade.',md_bozkurt:'Yokuşta nefes almayan orta sınıf. Ağır yükte fark edilir.',md_tulpar:'Ağır nakliyenin amiral gemisi. Kanat ve nasel seferinin çekicisi.',
 u_motor:'Motor ayarı',u_retarder:'Retarder',u_tasarruf:'Yakıt paketi',u_kis:'Kış lastiği',
 ud_motor:'+%6 güç: kalkış ve yokuş çekişi artar.',ud_retarder:'Gaz ve fren bırakılınca devreye girer: inişte hızı tutar (%10 eğime kadar), düzde ek yavaşlatır; balata ısınmaz. Hız panelinde RETARDER yanar.',ud_tasarruf:'Aerodinamik set + düşük dirençli lastik: motorin −%8.',ud_kis:'Islak ve karlı yolda fren tutuşu, çamurda çekiş artar.',
 b_kirmizi:'Kırmızı',b_lacivert:'Lacivert',b_beyaz:'Beyaz',b_sari:'Sarı',b_yesil:'Yeşil',b_siyah:'Siyah',
 pzBaslik:'YÜK PAZARI',gBg:'bg',pzTalep:'Talep',pzNot:'Bölge talebi her iki seferde bir değişir.'};
const ENg={gTir:'My truck',gCekici:'Tractor',gGuc:'Power',gTuk:'Fuel use',gTakas:'Trade-in',gAl:'BUY',gSende:'Owned',gYuk:'Upgrades',gBoya:'Paint shop',
 gNot:'Upgrades belong to the tractor; a new tractor comes without them and the old one is traded in at half price.',
 m_kervan:'Kervan 420',m_bozkurt:'Bozkurt 500',m_tulpar:'Tulpar 580',
 md_kervan:'The company\'s first tractor. Tough and plain.',md_bozkurt:'Mid class that never runs out of breath on a climb. You feel it with heavy loads.',md_tulpar:'Flagship of heavy haulage. Made for blade and nacelle runs.',
 u_motor:'Engine tune',u_retarder:'Retarder',u_tasarruf:'Fuel pack',u_kis:'Winter tyres',
 ud_motor:'+6% power: better pull from standstill and on climbs.',ud_retarder:'Works when off both pedals: holds your speed downhill (up to 10% grades) and slows you on the flat; brakes stay cool. RETARDER lights up on the speed panel.',ud_tasarruf:'Aero kit + low rolling resistance tyres: −8% diesel.',ud_kis:'Better braking grip on wet and snowy roads, more traction in mud.',
 b_kirmizi:'Red',b_lacivert:'Navy',b_beyaz:'White',b_sari:'Yellow',b_yesil:'Green',b_siyah:'Black',
 pzBaslik:'FREIGHT MARKET',gBg:'hp',pzTalep:'Demand',pzNot:'Regional demand changes every two jobs.'};
Object.assign(STR.tr,TRg);Object.assign(STR.en,ENg);

const MODEL={kervan:{bg:420,guc:1,tuk:1,fiyat:0},bozkurt:{bg:500,guc:1.14,tuk:1.05,fiyat:900000},tulpar:{bg:580,guc:1.26,tuk:1.09,fiyat:1600000}};
const YUK={motor:140000,retarder:180000,tasarruf:95000,kis:75000};
const BOYA={kirmizi:'#b8131f',lacivert:'#1d3557',beyaz:'#e9e9e4',sari:'#e0a614',yesil:'#2e6b3f',siyah:'#17191b'},BOYA_TL=12000;
function G_(){if(!SAVE.tir)SAVE.tir={model:'kervan',yk:{},boya:'kirmizi'};const t=SAVE.tir;t.yk=t.yk||{};if(!MODEL[t.model])t.model='kervan';if(!BOYA[t.boya])t.boya='kirmizi';return t}
const fm=n=>fmt(Math.round(n));
const tirSurulur=()=>!(window.OTO&&OTO.aktif&&OTO.aktif())&&!(window.ACIL&&ACIL.aktif&&ACIL.aktif());
function guc(){const t=G_();return MODEL[t.model].guc*(t.yk.motor?1.06:1)}
function tuketim(){const t=G_();return MODEL[t.model].tuk*(t.yk.tasarruf?.92:1)}

/* ---------- sürüşe etkiler ---------- */
const _vs=vehStep;vehStep=function(v,dt,inp,load){if(typeof truck==='undefined'||!truck||v!==truck.v||!tirSurulur()){if(_rg&&typeof truck!=='undefined'&&truck&&v===truck.v)retGoster(false);return _vs(v,dt,inp,load)}
 const t=G_();let l=(load||1)*guc();if(t.yk.kis&&inp.gas&&window.EXT&&EXT.inMud&&EXT.inMud(v))l*=1.25;const r=_vs(v,dt,inp,l);
 /* Retarder (Gelişim Defteri G139: etkisi gerçek ve görünür): gaz ve fren bırakılınca motor/şanzıman freni. Gerçek hidrodinamik
    retarder gibi inişte yerçekimi çekişinin çoğunu karşılar (en çok 2,2 m/s²), düz yolda 1,1 m/s² ek yavaşlatır; düşük hızda
    etkisi söner (25 km/sa altında azalır, 18 km/sa'da biter). Hız panelinde RETARDER yanar. */
 let ret=0;if(t.yk.retarder&&!inp.gas&&!inp.brake&&v.speed>5){const sol=Math.min(1,(v.speed-5)/2);const yer=Math.max(0,-9.8*(v.slope||0)*(v.p&&v.p.slopeK||1))*.5;
  ret=Math.min(2.2,1.1+yer)*sol;v.speed=Math.max(5,v.speed-ret*dt)}
 retGoster(ret>.05);return r};
let _rg=null;function retGoster(on){let e=document.getElementById('retB');if(!e){const sp=document.getElementById('speedo');if(!sp)return;e=document.createElement('div');e.id='retB';
 e.style.cssText="display:none;margin-top:4px;font:700 12px 'Barlow Condensed',sans-serif;letter-spacing:.14em;color:#1a1200;background:#f2b632;border-radius:3px;padding:1px 6px;text-align:center";e.textContent='RETARDER';sp.appendChild(e)}
 if(_rg!==on){_rg=on;e.style.display=on?'block':'none'}}
const _lp=lPerKm;lPerKm=function(){const x=_lp();return tirSurulur()?x*tuketim():x};
function exKur(){if(!window.EXT||EXT._garaj||typeof EXT.wet!=='function')return;const _w=EXT.wet;EXT.wet=function(){const w=_w.apply(this,arguments);return G_().yk.kis&&tirSurulur()&&w<1?1-(1-w)*.6:w};EXT._garaj=1}

/* ---------- boya ---------- */
function boyaUygula(){const m=window.TIR_BOYA;if(m&&m.color)m.color.set(BOYA[G_().boya])}

/* ---------- yük pazarı ---------- */
const _ns=nextSefer;
function talep(reg){const gun=Math.floor(Object.keys(SAVE.done||{}).length/2);const h=hash2(gun*7+1,REG_KEYS.indexOf(reg)*13+91);return Math.round((.86+h*.36)*100)/100}
const _sf=sefer;sefer=function(n){const j=_sf(n);if(j&&n<100000&&j.fee&&j.type!=='donus'&&!j._talep){const k=talep(j.reg);j.fee=Math.round(j.fee*k/50)*50;j.talep=k;j._talep=1}return j};
function teklifler(){const b=_ns(),out=[b],gor=new Set();const j0=sefer(b);gor.add(j0.reg+j0.type);
 for(let n=b+1;n<=BOLUM_N&&n<b+60&&out.length<4;n++){if(SAVE.done[n])continue;const j=sefer(n);const k=j.reg+j.type;if(gor.has(k))continue;gor.add(k);out.push(n)}return out}
nextSefer=function(){const s=SAVE.pazarSec;if(s&&!SAVE.done[s]&&s<=BOLUM_N&&teklifler().includes(s))return s;return _ns()};

/* ---------- menü ---------- */
let GSUB=false;
const ok=k=>k>=1?'▲':'▼';
function pazarHTML(){const sec=nextSefer();return `<div style="font-family:'Barlow Condensed';letter-spacing:.1em;color:var(--mut);font-size:13px;margin-bottom:4px">${T('pzBaslik')}</div><div class="chips" style="margin-bottom:8px">${teklifler().map(n=>{const j=sefer(n),k=j.talep||1,lk=needFull(n);
  return `<div class="chip ${n===sec?'on':''}" data-pz="${n}"><b>${T('j_'+j.type).split(/[,(]/)[0].trim()}${lk?' &#x2605;&#xFE0E;':''}</b><br><span style="font-size:12px;opacity:.85">${REGIONS[j.reg].name[L]}</span><br><span style="font-size:12px" class="${!j.talep||n===sec?'':k>=1?'pos':'neg'}">${fm(j.fee)}${j.talep?' '+ok(k)+Math.abs(Math.round((k-1)*100))+'%':''}</span></div>`}).join('')}</div>`}
function tirHTML(){const t=G_(),m=MODEL[t.model],takas=Math.round(m.fiyat*.5);
 const satir=(ad,des,sag)=>`<div style="padding:8px 0;border-bottom:1px solid #1d3025"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:15px">${ad}</b>${sag}</div><div style="font-size:12px;opacity:.75;margin-top:2px">${des}</div></div>`;
 let h=`<div class="kv"><span>${T('gCekici')}</span><b>${T('m_'+t.model)}</b></div><div class="kv"><span>${T('gGuc')}</span><b>${Math.round(m.bg*(t.yk.motor?1.06:1))} ${T('gBg')}</b></div><div class="kv"><span>${T('gTuk')}</span><b>×${tuketim().toFixed(2)}</b></div>`;
 h+=Object.keys(MODEL).map(k=>{const x=MODEL[k];const d=x.fiyat-takas;const sag=k===t.model?`<span class="pos" style="font-weight:700">${T('gSende')} ✓</span>`:`<button class="btn sm ${d>0?'gold':''}" data-mod="${k}">${d>0?T('gAl')+' · '+fm(d):T('gTakas')+' · +'+fm(-d)}</button>`;
  return satir(`${T('m_'+k)} · ${x.bg} ${T('gBg')}`,T('md_'+k)+(k!==t.model&&takas?` (${T('gTakas')}: ${fm(takas)})`:''),sag)}).join('');
 h+=`<div style="margin-top:10px;font-family:'Barlow Condensed';letter-spacing:.1em;color:var(--mut);font-size:13px">${T('gYuk').toUpperCase()}</div>`;
 h+=Object.keys(YUK).map(k=>satir(T('u_'+k),T('ud_'+k),t.yk[k]?`<span class="pos" style="font-weight:700">${T('gSende')} ✓</span>`:`<button class="btn sm gold" data-yk="${k}">${T('gAl')} · ${fm(YUK[k])}</button>`)).join('');
 h+=`<div style="margin-top:10px;font-family:'Barlow Condensed';letter-spacing:.1em;color:var(--mut);font-size:13px">${T('gBoya').toUpperCase()} · ${fm(BOYA_TL)}</div><div class="chips">${Object.keys(BOYA).map(k=>`<div class="chip ${t.boya===k?'on':''}" data-boya="${k}"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:5px;background:${BOYA[k]};border:1px solid #fff4"></span>${T('b_'+k)}</div>`).join('')}</div><div style="font-size:12px;opacity:.7;margin-top:8px">${T('gNot')}</div>`;
 return h}
function al(tl){if(SAVE.money<tl){toast(T('yetmez'),'#ff8a5c',2);return false}SAVE.money-=tl;return true}
const _rm=renderMenu;renderMenu=function(){_rm();try{const b=$('mBody');if(!b)return;
 if(SAVE.tab==='career'){b.insertAdjacentHTML('afterbegin',pazarHTML());b.querySelectorAll('[data-pz]').forEach(e=>e.onclick=()=>{SAVE.pazarSec=+e.dataset.pz;save();renderMenu()})}
 else if(SAVE.tab==='firma'){const ch=b.querySelector('.chips');const fs=$('fSub');if(!ch||!fs)return;
  ch.querySelectorAll('[data-sub]').forEach(e=>{const o=e.onclick;e.onclick=()=>{GSUB=false;o&&o()};if(GSUB)e.classList.remove('on')});
  ch.insertAdjacentHTML('afterbegin',`<div class="chip ${GSUB?'on':''}" data-gsub="1">${T('gTir')}</div>`);ch.querySelector('[data-gsub]').onclick=()=>{GSUB=true;renderMenu()};
  if(GSUB){fs.innerHTML=tirHTML();
   fs.querySelectorAll('[data-mod]').forEach(e=>e.onclick=()=>{const t=G_(),k=e.dataset.mod;const d=MODEL[k].fiyat-Math.round(MODEL[t.model].fiyat*.5);if(d>0){if(!al(d))return}else SAVE.money-=d;t.model=k;t.yk={};save();blip(523,784,.3);renderMenu()});
   fs.querySelectorAll('[data-yk]').forEach(e=>e.onclick=()=>{const t=G_(),k=e.dataset.yk;if(t.yk[k]||!al(YUK[k]))return;t.yk[k]=true;save();blip(523,784,.3);renderMenu()});
   fs.querySelectorAll('[data-boya]').forEach(e=>e.onclick=()=>{const t=G_(),k=e.dataset.boya;if(t.boya===k||!al(BOYA_TL))return;t.boya=k;save();boyaUygula();blip(659,988,.25);renderMenu()})}}}catch(e){console.log('garaj',e)}};

window.GARAJ={retAktif:()=>!!_rg,guc,tuketim,talep,teklifler,boyaUygula,durum:()=>JSON.parse(JSON.stringify(G_()))};
addEventListener('load',()=>{try{exKur();boyaUygula()}catch(e){}});
if(window.EXT){const _st=EXT.step;EXT.step=function(dt,run){exKur();return _st?_st(dt,run):undefined}}
})();
