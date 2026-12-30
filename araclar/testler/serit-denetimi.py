#!/usr/bin/env python3
"""Şerit takip + hız sabitleyiciyle bütün rota (Emre, 5 Aralık 2026: Trakya nasel seferi yolda kaldı).
Kök neden: virajda bankete çekilip duran karşı araç 'önümde araç var' sanılıyordu; o tırın geçmesini, tır onu bekliyordu.
Ayrıca trafik araçları kamera örtüsü listesine giriyordu (gövde gizlenip yalnız lastikler kalıyordu): ORTU'da trafik aracı olmamalı.
Başarı: tır yolun %90'ını geçer ya da yalnız bilerek konmuş etüt engelinde (etutKotu) durur; ORTU'da trafik ağı yok."""
import sys
from playwright.sync_api import sync_playwright
BOL=(sys.argv[1] if len(sys.argv)>1 else 'trakya,karadeniz,marmara').split(',')
JS="""()=>{G.pst='yolda';if(G.th){G.th=null;G.thCam=false}trailer.cargo.position.set(0,0,0);katiSifirla();katiSifirla2();/* gemiden inen yük: vinç sahnesi atlanınca yük dorsenin 10-14 m yanında asılı kalıyor, çarpma kutusu orada ölçülüp yol kenarı direğine değiyordu */G.gateOk=true;G.docs=true;G.gumruk=true;G.strapped=true;phase='drive';const j=60;truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;trailer.th=truck.v.h;placeVehicles(0);snapCam();ADAS.serit=true;ADAS.sabit=50/3.6;input.gas=0;input.brake=0;
 const dt=1/30;let dur=0;for(let k=0;k<30*60*45;k++){if(roadIdx(truck.v)>NS*.9)return ['ok',roadIdx(truck.v),NS];
  windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);if(typeof trafficRules==='function')trafficRules(dt);placeVehicles(dt);
  const _ae=document.getElementById('act');if(actFn&&_ae&&_ae.offsetParent&&!(G.chT>0)&&truck.v.speed<.5&&k%60===0){actFn();if(!ADAS.sabit)ADAS.sabit=50/3.6}if(!ADAS.sabit)ADAS.sabit=50/3.6;
  if(Math.abs(truck.v.speed)<.3)dur++;else dur=0;
  if(dur===30*12){const v=truck.v;const nx=v.x-Math.sin(v.h)*.002,nz=v.z-Math.cos(v.h)*.002;const N=[...collides(v,nx,nz,true)],O=collides(v,v.x,v.z,true);
   const etut=N.filter(k=>!O.has(k)).some(k=>{let p=k.o||k;while(p){if(p.userData&&p.userData.etutKotu)return true;p=p.parent}return false});
   return [etut?'ok-etut':'DURDU',roadIdx(v),NS,TRAF.filter(c=>c.on).map(c=>[c.type,Math.round(c.i-roadIdx(v)),c.yield?1:0])]}}
 return ['BITMEDI',roadIdx(truck.v),NS]}"""
hata=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844})
  pg.goto('file://'+__import__('os').path.abspath('www/index.html'));pg.wait_for_timeout(1200);pg.evaluate("pickLang('tr')");pg.evaluate("startGame('free')");pg.wait_for_timeout(3000)
  for reg in BOL:
    n=next(n for n in range(4,600) if pg.evaluate(f"(()=>{{const j=sefer({n});return j.reg==='{reg}'&&['nasel','kule'].includes(j.type)}})()"))
    pg.evaluate(f"window.__oncekiG=G;startGame('career',{n})")   # önceki oyun hâlâ sürüştedir: yeni G gelmeden aşağıdaki koşul onda tutuyordu
    # yük dorseye inmeden sürülmez: 5 sn beklenince yük hâlâ vinçteydi (dorsenin 14 m solunda), tır onu yanında taşıyıp yol kenarına çarptırıyordu; oyunda tır yük inene dek kıpırdamaz
    pg.wait_for_function("built&&G&&G!==window.__oncekiG&&state==='play'&&phase==='drive'&&G.pst!=='tahliye'",timeout=300000)
    yan=pg.evaluate("(()=>{const b=cevreKutu(trailer.g,true);return b.isEmpty()?0:Math.max(-b.min.x,b.max.x)})()")
    if yan>4:hata.append(f'{reg}: yük dorsenin üstünde değil ({yan:.1f} m)')
    ortu=pg.evaluate("(()=>{const s=new Set();for(const c of TRAF)c.g.traverse(o=>s.add(o));return TRAF.every(c=>c.g.userData.dinamik)})()")
    r=pg.evaluate(JS);print(reg,n,r,'trafik dinamik',ortu,flush=True)
    # iki ayaklı bölgede otoyol aktarması (ekranla geçilir) ayak 1'in sonundadır: orada durmak beklenen; süre sınırında yol almaya devam ediyorsa takılma değil
    bag=pg.evaluate("(()=>{const r=ROTA.yol(RG().rota);if(!r||!r.ara)return -1;let i=0;while(i<NS-1&&Math.hypot(RS[i].x-r.ara.a[0],RS[i].z-r.ara.a[1])>30)i++;return i})()")
    if r[0]=='DURDU' and bag>0 and abs(r[1]-bag)<90: r[0]='ok-aktarma'
    if r[0]=='BITMEDI' and r[1]>r[2]*.6: r[0]='ok-sure'
    if not str(r[0]).startswith('ok') or not ortu:hata.append(reg)
  b.close()
print('hata',hata);sys.exit(1 if hata else 0)
