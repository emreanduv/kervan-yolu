#!/usr/bin/env python3
"""Refakat araçları tekerleriyle yürür, yana kaymaz (Emre, 16 Aralık 2026: "ön eskort yola çıkarken de yoldan çekilirken de kaya kaya
yola çıkıyor, normal araç gibi tekerin üstünden giderek çıkmalı"). Kök neden: onRoad şerit kaymasını ileri gidişten bağımsız 3 m/s ile
değiştiriyor, gövdeyi yola paralel tutuyordu; sefer sonunda dururken bile yana kayıyordu.
Senaryolar (her bölgede, ESC, ESC2, POL için): E1 banketten şeride çıkış (sefer başı, tır kalkıyor), E2 seyirde şeritten bankete
çekiliş ve durma (sefer sonu), E3 hiç kıpırdamadan yana geçiş isteği (tır durmuş).
Ölçüt: her karede aracın gerçek yer değiştirmesi gövdenin baktığı yöne en çok 12° açıyla olur (yana kayma yok); hareket varsa
gövdeye göre yanal bileşen ≤ ileri bileşen × tan(31°); 20 sn içinde hedef şeride/bankete varılır; ön tekerler manevrada kırılır."""
import sys,os
from playwright.sync_api import sync_playwright
BOL=(sys.argv[1] if len(sys.argv)>1 else 'marmara,karadeniz,trakya').split(',')
JS="""(ad)=>{const o=ad==='ESC'?ESC:ad==='ESC2'?ESC2:POL;if(!o)return['yok'];const ds=ROADLEN/(NS-1),dt=1/30,sgn=1;o.g.visible=true;
 const sonuc={};
 function kos(ad2,f0,off0,hedefF,hedefOff,sure){o.fi=undefined;onRoad(o,f0,off0,sgn,dt);let kotu=0,enAci=0,kir=0,kare=0,px=o.g.position.x,pz=o.g.position.z;
  for(let k=0;k<sure*30;k++){const t=k*dt;const fi=hedefF(t);onRoad(o,fi,hedefOff,sgn,dt);
   const x=o.g.position.x,z=o.g.position.z,dx=x-px,dz=z-pz,m=Math.hypot(dx,dz);px=x;pz=z;
   const fx=-Math.sin(o.g.rotation.y),fz=-Math.cos(o.g.rotation.y);const il=dx*fx+dz*fz,yn=Math.abs(dx*fz-dz*fx);
   if(m>.004){kare++;const a=Math.atan2(yn,Math.max(1e-6,il))*180/Math.PI;enAci=Math.max(enAci,a);if(a>12||il<0)kotu++}
   else if(yn>.003)kotu++;
   kir=Math.max(kir,Math.abs(o.kir||0))}
  const vardi=Math.abs(o.of-hedefOff)<.05;sonuc[ad2]={kotu,enAci:+enAci.toFixed(1),kir:+kir.toFixed(2),kare,vardi}}
 const L=LANE*sgn,B=9*sgn,v=8/ds;
 kos('E1',46,B,t=>46+v*Math.max(0,t-1),L,20);              /* banketten çıkış: 1 sn bekler, sonra tır 8 m/s */
 const son=NS-46;kos('E2',son-v*12,L,t=>Math.min(son,son-v*12+v*t),B,26);  /* bankete çekiliş: son noktada durur, sonra kenara */
 kos('E3',300,L,t=>300,B,20);                              /* tır durmuş, yana geçiş isteniyor */
 return sonuc}"""
hata=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844})
  pg.goto('file://'+os.path.abspath('www/index.html'));pg.wait_for_timeout(1200);pg.evaluate("pickLang('tr')");pg.evaluate("startGame('free')");pg.wait_for_timeout(3000)
  for reg in BOL:
    n=next(n for n in range(4,600) if pg.evaluate(f"(()=>{{const j=sefer({n});return j.reg==='{reg}'&&j.type==='kanat'}})()"))
    pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(5000)
    for ad in ['ESC','ESC2','POL']:
      r=pg.evaluate(JS,ad)
      if r==['yok']:print(reg,ad,'yok');continue
      for k,s in r.items():
        ok=s['kotu']==0 and s['vardi'] and s['kir']>.05
        print(reg,ad,k,s,'OK' if ok else 'KÖTÜ')
        if not ok:hata.append((reg,ad,k))
  b.close()
print('hata',hata);sys.exit(1 if hata else 0)
