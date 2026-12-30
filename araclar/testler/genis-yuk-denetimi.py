#!/usr/bin/env python3
"""Geniş yük + şerit takip + hız sabitleyici, yol kenarı (27 Aralık 2026). Kural: şerit takip geniş yükü (nasel, hub, güç aktarma, ankraj, konteyner, kule, kanat)
dokuz bölgede, yolun iki yönünde, hiçbir direğe, ağaca, korkuluğa ve levhaya değdirmeden götürür; engel aşılıp sürüş sürer, değilen HER cisim yazılır.
T1 gemiden inen yük: vinç sahnesi bitince yük dorsenin ortasındadır, çarpma kutusu da orada ölçülür (asılıyken ölçülürse kutu 10-14 m yana kayar).
T2 karşı deney: yükün geçtiği yere konan ince direk her yönde yakalanır (denetim kör değil). Trafik kapalıdır, o serit-denetimi.py'nin işi.
T3 levhanın çarpma alanı levhanın olduğu yerdedir (kenara itilen levhanın alanı eski yerinde kalıyordu: görünmez direk).
T4 kanat yüklüyken gövdenin geçtiği yerde açık çarpma alanı ve ağaç (çizilen kopyası dahil) kalmaz. T5 yük inince levha, ağaç ve alanlar aynen geri gelir.
Kullanım: python3 genis-yuk-denetimi.py [bölgeler] [yükler]   (hepsi yaklaşık 1,5 saat; varsayılan hepsi; yük yerine "hiç": yalnız T1-T5)"""
import sys,os,json
from playwright.sync_api import sync_playwright
BOL=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
TIP=(sys.argv[2] if len(sys.argv)>2 else 'nasel,hub,aktarma,ankraj,konteyner,kule,kanat').split(',')
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','www');kotu=[]
def bak(ad,ok,ek=''):
  print('✓' if ok else '✗',ad,ek,flush=True)
  if not ok:kotu.append(ad)
JS=r"""([t,y,kmh,direk])=>{/* serit takip + sabit hız; hareket engeli kapalı, değilen her cisim yazılır */
 G.job=Object.assign({},G.job,{type:t});for(const k in CARGO)CARGO[k].visible=k===t;crates.forEach(c=>c.visible=false);G.lifter=false;G.bl=0;G.pst='yolda';G.gateOk=G.docs=G.gumruk=G.strapped=true;phase='drive';state='menu';G.target={x:1e7,z:1e7};
 G.th=null;G.thCam=false;trailer.cargo.position.set(0,0,0);katiSifirla();_cevC=new WeakMap();for(let q=0;q<60;q++)trailerExt(1);for(const c of TRAF){c.on=false;c.g.visible=false}for(const e of[ESC,ESC2,POL])if(e&&e.g)e.g.visible=false;
 const ds=ROADLEN/(NS-1),v=truck.v,E=engel,H=new Map(),K=new Map();window.engel=engel=()=>false;const bas=y>0?60:NS-60,son=direk?bas+y*140:y>0?NS-60:60;
 const kp=sideAt(bas+y*80,y*(LANE+2.1)),kd={c:1,x:kp.x,z:kp.z,r:.51};if(direk)OBS.push(kd);const p=sideAt(bas,y*LANE),q=sideAt(bas+y,y*LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(p.x-q.x,p.z-q.z);trailer.th=v.h;trailer.iz=null;v.steer=0;v.speed=5;G.ri=bas;state='play';ADAS.serit=true;ADAS.sabit=kmh/3.6;input.gas=input.brake=input.left=input.right=0;input.dir=0;
 const dt=1/20;let n=0,enyan=0,enyanI=0,ts=performance.now(),disari=0;const ice=RG().snow;RG().snow=false;
 for(;n<20*60*120;n++){const i=roadIdx(v);if((son-i)*y<=0)break;G.chain=1;G.dmg=0;G.fuel=300;v.speed=Math.max(v.speed,1.5);const a=v.x,b=v.z;vehStep(v,dt,input,1);placeVehicles(dt);
  const o=Math.abs(laneOf(roadIdx(v),v.x,v.z)-y*LANE);if(o>enyan){enyan=o;enyanI=i}if(!ADAS.sabit)ADAS.sabit=kmh/3.6;
  const N=collides(v,v.x,v.z,true);for(const k of N){if(H.has(k))continue;H.set(k,1);let w={i,m:Math.round(i*ds)};const l=L0(k);w=Object.assign(w,l);w.tir=+laneOf(i,v.x,v.z).toFixed(2);K.set(k,w)}}
 function L0(k){if(k.o===undefined&&k.x!==undefined){const j=yak(k.x,k.z);const lv=UZUNDORSE().L.find(l=>l.o===k);return{tur:'OBS',r:k.r,yan:+laneOf(j,k.x,k.z).toFixed(2),levha:!!lv}}const o=k.o||k;const A=[];let p=o;while(p&&p!==scene){A.push((p.type||'')+':'+Object.keys(p.userData||{}).join('/'));p=p.parent}const c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());return{tur:A.join('<').slice(0,140),geo:o.geometry&&o.geometry.type}}
 function yak(x,z){let bi=0,bd=1e18;for(let k=0;k<NS;k++){const d=(RS[k].x-x)**2+(RS[k].z-z)**2;if(d<bd){bd=d;bi=k}}return bi}
 if(direk)OBS.splice(OBS.indexOf(kd),1);window.engel=engel=E;RG().snow=ice;state='menu';const c=[cevreKutu(truck.g,false),cevreKutu(trailer.g,false),cevreKutu(trailer.g,true)].map(b=>b.isEmpty()?0:[+b.min.x.toFixed(2),+b.max.x.toFixed(2),+b.min.z.toFixed(1),+b.max.z.toFixed(1)]);
 return{n,ms:Math.round(performance.now()-ts),bitti:(son-roadIdx(v))*y<=0,enyan:+enyan.toFixed(2),enyanI,kutu:c,vur:[...K.values()]}}"""
YER=r"""()=>{const U=UZUNDORSE(),yuk=t=>{for(const k in CARGO)CARGO[k].visible=k===t;G.job=Object.assign({},G.job,{type:t||'konteyner'});G.lifter=false;G.bl=0;phase='drive';for(let q=0;q<60;q++)trailerExt(1)};state='menu';yuk(null);
 const KE=()=>{const S=new Set();for(const a of KD.h.values())for(const e of a)if(e.o&&e.o.isInstancedMesh&&e.o.userData.ince)S.add(e);return[...S]},iz=()=>{let h=0,n=0;scene.traverse(m=>{if(!m.isInstancedMesh)return;const a=m.instanceMatrix.array;for(let q=0;q<m.count*16;q++){h=(h*31+Math.round(a[q]*1000))|0;n++}});return h+'/'+n+'/'+OBS.map(o=>(o.r||0)+','+Math.round((o.x||0)*10)).join(';').length+'/'+OBS.reduce((s,o)=>s+(o.r||0),0).toFixed(3)+'/'+KE().filter(e=>e.yok).length};
 const o={levha:U.L.length,kayik:U.L.filter(l=>l.o.r&&Math.hypot(l.g.position.x-l.o.x,l.g.position.z-l.o.z)>.05).length};const ilk=iz();yuk('kanat');const LB=+UZUNDORSE().hal;
 /* zincir alanının köprü tabelası sökülmez; 1,2 m sürücü payının içindedir, kanadın değmeden geçtiğini sürüş satırları sınar */const kopru=k=>CZ&&k.r===.5&&Math.abs(yakinRS(k.x,k.z)-(CZ.ci-26))<4;o.acik=OBS.filter(k=>k.c&&k.r>0&&!kopru(k)&&(i=>i>60&&i<NS-60&&Math.abs(laneOf(i,k.x,k.z))<60)(yakinRS(k.x,k.z))&&U.gecer(k.x,k.z,k.r,LB)).map(k=>[yakinRS(k.x,k.z),k.r]);const A=KE();o.cekilen=A.filter(e=>e.yok).length;o.agac=A.filter(e=>!e.yok&&U.gecer(e.position.x,e.position.z,.1,LB)).length;o.cizili=0;scene.traverse(m=>{if(!m.isInstancedMesh||!m.userData.parca||!m.parent)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();if(g.boundingBox.max.y-g.boundingBox.min.y<.3)return;/* yere serili ışık lekesi engel değil */const a=m.instanceMatrix.array;for(let q=0;q<m.count;q++){const e=q*16;if((a[e]||a[e+2])&&UZUNDORSE().gecer(a[e+12],a[e+14],.1,LB))o.cizili++}});yuk(null);o.ayni=iz()===ilk;return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(600000);pg.on('pageerror',lambda e:print('SAYFA',str(e)[:200]))
  pg.goto('file://'+os.path.abspath(KOK+'/index.html'));pg.wait_for_function("window.AYAR_EKRANI&&document.readyState==='complete'");pg.evaluate("pickLang('tr')")
  n=pg.evaluate("()=>{for(let n=1;n<3000;n++){const j=sefer(n);if(j.type==='nasel')return n}}")
  pg.evaluate("n=>startGame('career',n)",n);pg.wait_for_function("built&&G&&phase==='tahliye'",polling=50)
  pg.wait_for_function("phase==='drive'",timeout=300000);k=pg.evaluate("(b=>[trailer.cargo.position.length(),b.min.x,b.max.x])(cevreKutu(trailer.g,true))")
  bak('T1 gemiden inen nasel dorsenin ortasında',k[0]<.01 and abs(k[1]+k[2])<.05,k)
  for r in BOL:
    n=pg.evaluate("r=>{for(let n=1;n<3000;n++){let j;try{j=sefer(n)}catch(e){continue}if(j&&j.reg===r&&HEAVY.includes(j.type)&&j.type!=='acil')return n}}",r)
    pg.evaluate("n=>startGame('career',n)",n);pg.wait_for_function("built&&G&&state==='play'&&!document.getElementById('load').classList.contains('on')");pg.wait_for_timeout(1500)
    o=pg.evaluate(YER);bak(f'T3 {r} çarpma alanı levhanın yerinde',o['levha']>0 and not o['kayik'],o);bak(f'T4 {r} kanadın yolu açık',not o['acik'] and not o['agac'] and not o['cizili'],o['cizili']);bak(f'T5 {r} yük inince aynen geri gelir',o['ayni'])
    for y in(1,-1):
      o=pg.evaluate(JS,['nasel',y,50,True]);bak(f'T2 {r} yön {y} karşı deney direği yakalanır',any(w.get('tur')=='OBS' and w.get('r')==.51 for w in o['vur']),o['vur'][:3])
      for t in TIP if TIP!=['hiç'] else []:
        o=pg.evaluate(JS,[t,y,50,False]);bak(f'{r} {t} yön {y}',o['bitti'] and not o['vur'],[o['enyan'],o['kutu'][2]]+[json.dumps(w,ensure_ascii=False) for w in o['vur'][:6]])
  b.close()
print('SONUÇ','GEÇTİ' if not kotu else 'KALDI',kotu);sys.exit(1 if kotu else 0)
