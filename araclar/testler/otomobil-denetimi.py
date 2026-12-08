# Otomobil denetimi (Emre, 8 Aralık 2026: Serbest Sürüş'te tırın yanında otomobil):
# O1 her bölgede otomobil limanın çıkışında yolda başlar, şerit takip + hız sabitleyiciyle 50 sn sürer: hata, hasar, çarpışma yok; hız sınırı otomobilinki.
# O2 sollama: aynı yöndeki traktör karşı şeritten geçilince +15 puan. O3 tır moduna dönünce tır gövdesi, dorse ve tır fiziği geri gelir.
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
kotu=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page(viewport={'width':844,'height':390});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr');SAVE.tips.oto=1;SAVE.tips.gas=1;SAVE.tab='free';SAVE.arac='oto';SAVE.otoDeneme=1")
    ADIM="()=>{G.t+=1/30;trafficStep(1/30);vehStep(truck.v,1/30,input,1);driveLogic(1/30);placeVehicles(1/30)}"
    for r in REG:
        pg.evaluate(f"SAVE.arac='oto';SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500)
        res=pg.evaluate("""()=>{const st=%s;ADAS.serit=true;ADAS.sabit=31;let mx=0,lim=0,cr=0;const oT=toast;toast=(s,c,d)=>{if(s===T('t_crash'))cr++;oT(s,c,d)};const i0=roadIdx(truck.v);
          for(let k=0;k<1500;k++){input.gas=0;st();mx=Math.max(mx,truck.v.speed*3.6);lim=Math.max(lim,curLimit())}toast=oT;ADAS.serit=false;ADAS.sabit=0;
          return {aktif:OTO.aktif(),govdeGizli:!truck.g.children[0].visible,dorseGizli:!trailer.g.visible,yol:roadIdx(truck.v)-i0,hiz:Math.round(mx),sinir:lim,hasar:G.dmg,carp:cr}}"""%ADIM)
        ok=res['aktif'] and res['govdeGizli'] and res['dorseGizli'] and res['yol']>150 and res['hasar']==0 and res['carp']==0 and res['sinir']>=50 and res['hiz']<=res['sinir']+3
        print('O1',r,'TAMAM' if ok else 'HATA',res);sys.stdout.flush();kotu+=0 if ok else 1
        pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    pg.evaluate("SAVE.arac='oto';SAVE.reg='trakya';startGame('free')");pg.wait_for_timeout(4500)
    r=pg.evaluate("""()=>{const st=%s;const ti=roadIdx(truck.v),sgn=G.trSgn||1;const c=TRAF.find(c=>c.type==='traktor');c.on=true;c.g.visible=true;c.i=ti+sgn*6;c.dir=sgn;c.ayni=1;c.off=LANE*sgn;c.spd=7.5;c.cur=7.5;
     truck.v.speed=0;for(let k=0;k<10;k++)st();const b0=G.bonus;const j=ti-sgn*4;const p=sideAt(j,-LANE*sgn);truck.v.x=p.x;truck.v.z=p.z;truck.v.speed=20;G.ri=j;
     for(let k=0;k<90;k++){input.gas=1;st()}input.gas=0;return {once:b0,sonra:G.bonus,hasar:G.dmg}}"""%ADIM)
    ok=r['sonra']-r['once']==15;print('O2 sollama','TAMAM' if ok else 'HATA',r);kotu+=0 if ok else 1
    # O4 (Emre, 1.3.5: gaza basılı tutunca şerit takip virajda yoldan çıkardı): şerit takip açık, gaz sürekli basılı; araç yolda kalır (eksenden ≤6 m)
    for r in ['kapadokya','bolu','karadeniz']:
        pg.evaluate(f"SAVE.arac='oto';SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500)
        res=pg.evaluate("""()=>{ADAS.serit=true;ADAS.sabit=0;let mx=0;const i0=roadIdx(truck.v);for(let k=0;k<3000;k++){G.t+=1/30;input.gas=1;trafficStep(1/30);vehStep(truck.v,1/30,input,1);driveLogic(1/30);placeVehicles(1/30);const ii=roadIdx(truck.v);mx=Math.max(mx,Math.abs(laneOf(ii,truck.v.x,truck.v.z)))}input.gas=0;ADAS.serit=false;return {yol:roadIdx(truck.v)-i0,sapma:+mx.toFixed(1)}}""")
        ok=res['sapma']<=6 and res['yol']>500;print('O4 gaz basılı şerit takip',r,'TAMAM' if ok else 'HATA',res);sys.stdout.flush();kotu+=0 if ok else 1;pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    pg.evaluate("toMenu();SAVE.arac='tir';startGame('free')");pg.wait_for_timeout(4000)
    r=pg.evaluate("[OTO.aktif(),truck.v.p===TRUCKP,trailer.g.visible,truck.g.children[0].visible,document.body.classList.contains('otoMod')]")
    ok=r==[False,True,True,True,False];print('O3 tıra dönüş','TAMAM' if ok else 'HATA',r);kotu+=0 if ok else 1
    print('hata',errs[:3])
raise SystemExit(1 if kotu or errs else 0)
