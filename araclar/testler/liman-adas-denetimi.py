#!/usr/bin/env python3
"""Liman çıkışı sürüş destekleriyle (Emre, 6 Aralık 2026: Trakya kule seferinde şerit takip açıkken liman çıkışında kulübeye çarptı, yük %10 hasar, "Aracı yola çıkar").
Kök neden: şerit takip limanda (kapı, gümrük, evrak aşamaları) bekliyordu; tır avludaki başlangıçtan dümdüz gidiyordu.
Kural: şerit takip limanda da çalışır (avludan kapı geçiş çizgisine, şeridin yarısına girer), hız sabitleyici gümrük, evrak ve kapı duraklarında durur.
Her bölgede kule, konteyner (gümrüklü), yedek parça ve kasa seferi (kasa: forkliftsiz, dorsede hazır başlar; Emre 12 Aralık 2026); iki biçim: yalnız şerit takip + gaz, şerit takip + hız sabitleyici. Başarı: kapıyı geçer, hiç çarpmaz, hasar 0."""
import sys,os
from playwright.sync_api import sync_playwright
REGS=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya').split(',')
JS="""([kip])=>{window._hit=window._hit||[];_hit.length=0;if(!window._ew){window._ew=1;const _e=engel;engel=function(v,nx,nz){const r=_e(v,nx,nz);if(r&&v===truck.v)_hit.push([roadIdx(v),+v.speed.toFixed(2),G.pst]);return r}}
 ADAS.serit=1;ADAS.sabit=0;const dt=1/30;const log=[];let lastP='';G.dmg=0;
 for(let k=0;k<30*150;k++){if(kip==='gaz'){input.gas=1}else{input.gas=0;if(!ADAS.sabit)ADAS.sabit=50/3.6}input.brake=0;
  if(document.getElementById('docs').classList.contains('on'))docsPay();
  if(actFn&&truck.v.speed<.5&&actFn.port)actFn();
  windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);if(typeof trafficRules==='function')trafficRules(dt);placeVehicles(dt);
  if(G.pst!==lastP){lastP=G.pst;log.push([k,G.pst,roadIdx(truck.v)])}
  if(G.pst==='yolda'&&roadIdx(truck.v)>PORTOPS.gi+40)return {ok:true,log,hit:_hit.slice(0,3),dmg:+G.dmg.toFixed(1),sure:+(k/30).toFixed(1)}}
 input.gas=0;return {ok:false,log,hit:_hit.slice(0,3),dmg:+G.dmg.toFixed(1),i:roadIdx(truck.v),gi:PORTOPS.gi,sp:+truck.v.speed.toFixed(2),rd:+getRD(truck.v.x,truck.v.z).toFixed(1),act:actFn&&(actFn.name||'?')}}"""
kotu=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':844,'height':390})
  pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html')));pg.wait_for_timeout(1500);pg.evaluate("pickLang('tr')")
  for REG in REGS:
   pg.evaluate(f"SAVE.reg='{REG}';SAVE.tips={{gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,hard:1,lifter:1,chain:1,wind:1,adas:1}};startGame('free')");pg.wait_for_timeout(4000)
   for typ in ['kule','konteyner','yedek','kasa']:
    n=pg.evaluate(f"(()=>{{for(let n=5;n<900;n++){{const j=sefer(n);if(j.reg==='{REG}'&&j.type==='{typ}')return n}}return -1}})()")
    if n<0: continue
    for kip in ['gaz','sabit']:
      pg.evaluate(f"resetGame('career',{n})");pg.wait_for_timeout(2500);dugme=pg.evaluate("(()=>{for(let i=0;i<5;i++)driveLogic(1/30);return actFn===doStrap})()");assert dugme,'spanzet düğmesi çıkmadı (oyuncu bağlayamaz, tır kalkamaz)';pg.evaluate("actFn()")
      r=pg.evaluate(JS,[kip]);print(REG,typ,n,kip,r,flush=True)
      if not r['ok'] or r['dmg']>0: kotu.append((REG,typ,kip))
  b.close()
print('KOTU',kotu)
raise SystemExit(1 if kotu else 0)
