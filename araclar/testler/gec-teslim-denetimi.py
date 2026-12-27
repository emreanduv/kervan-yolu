#!/usr/bin/env python3
"""Geç teslim denetimi (26 Aralık 2026): süresini aşan hasarsız teslime "Drone raporu temiz" denip kusursuz teslim primi de veriliyordu.
Beklenen: zamanında, hasarsız, cezasız teslimde %10 prim ve "temiz" notu; 1 sn bile geç kalınca prim yok, not gecikmeyi söyler, ceza kesilir (TR ve EN).
Kullanım: python3 araclar/testler/gec-teslim-denetimi.py (www: WWW=...)"""
import sys,os
from playwright.sync_api import sync_playwright
KOK=os.path.abspath(os.environ.get('WWW') or os.path.join(os.path.dirname(__file__),'..','..','www'))
hata=[]
JS="""gec=>{G.mont=true;G.nbad=0;G.dmg=0;G.tickets=0;G.fines=0;G.costs=[];G.ext=[];G.fuelBas=null;G.fuelTL=0;G.deadline=600;G.deliverT=600+gec;const para=SAVE.money;showReport();
 const sat=[...document.querySelectorAll('#rRows .kv')].map(e=>[e.children[0].textContent,e.children[1].textContent]),al=k=>sat.find(q=>q[0]===T(k))[1];
 return{prim:al('r_bonus'),ceza:al('r_late'),not:$('rNote').textContent,net:SAVE.money-para,navlun:G.job.fee}}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:hata.append(str(e)))
  pg.goto('file://'+KOK+'/index.html');pg.wait_for_timeout(900)
  for dil in('tr','en'):
    pg.evaluate(f"pickLang('{dil}');startGame('career',3)");pg.wait_for_timeout(9000)
    temiz=pg.evaluate("T('r_note_ok')")
    for gec in(-60,0,1,60):
      s=pg.evaluate(JS,gec);print(dil,gec,s,flush=True);g=gec>0
      if(s['prim']=='—')!=g:hata.append(f'{dil} {gec} prim {s["prim"]}')
      if(s['not']==temiz)==g:hata.append(f'{dil} {gec} not {s["not"]}')
      if g and not s['net']<s['navlun']:hata.append(f'{dil} {gec} net {s["net"]}')
      if not g and abs(s['net']-s['navlun']*1.1)>2:hata.append(f'{dil} {gec} net {s["net"]}')
  b.close()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata[:20]);sys.exit(1 if hata else 0)
