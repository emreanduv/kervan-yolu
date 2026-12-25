#!/usr/bin/env python3
# "Aracı yola çıkar" dorse denetimi (25 Aralık 2026): rescue() dorseyi düzeltiyor ama şahmerdanın izini silmiyordu; tır 6 m'den az taşınınca
# uzayan dorse (kanat 56 m, kule 21 m) bir kare sonra eski yamuk açısına dönüyordu. Dorse 57° yamukken yola çıkarılır; 3 kare sonra 1°'den az olmalı.
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
DENE="""tur=>{const v=truck.v,ext=tur==='kanat'?46:11;G.job.type=tur;phase='drive';for(const k in CARGO)CARGO[k].visible=k===tur;
 trailer.ext=ext;trailer.bog.position.z=10.5+ext;const p=sideAt(1200,LANE),q=sideAt(1201,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;v.steer=0;
 trailer.th=v.h+1;trailer.iz=null;placeVehicles(0);const once=angDiff(trailer.th,v.h);G.rsc=null;/* ikinci basışta çekici 100 m ileri çeker, hatayı gizler */rescue();for(let k=0;k<3;k++)placeVehicles(1/30);
 return [once*57.3,angDiff(trailer.th,v.h)*57.3]}"""
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':844,'height':390})
    errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto(KOK);g.wait_for_timeout(1000);g.evaluate("pickLang('tr')");g.evaluate("SAVE.reg='marmara';startGame('free')");g.wait_for_timeout(5000)
    for tur in('kanat','kule'):
        once,sonra=g.evaluate(DENE,tur);print(f'{tur}: once {once:.1f} derece, yola cikardiktan sonra {sonra:.1f} derece')
        if abs(once)<50 or abs(sonra)>1: kotu.append(tur)
    b.close()
print('sayfa hatası',errs[:3]);print('kotu',kotu)
sys.exit(1 if kotu or errs else 0)
