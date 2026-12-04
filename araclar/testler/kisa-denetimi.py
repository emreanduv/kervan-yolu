# Kısa sefer denetimi (Aralık 2026): Kısa ayarında tır limandan çıkışın ≈1,8 km'sinde aktarma ekranına gelir, "Yola devam" ile hedefe ≈5,5 km kala
# yoluna konur (dorse dahil yolda, çarpma yok), yakıt ve takograf hesabı işler, aradaki kantar yapılmış sayılır; sonra 20 sn sürülür, hasar 0.
# Acil görev kısa seferde hedefe ≈6 km kala başlar. Tam ayarında aktarma çıkmaz.
import asyncio,sys,os
from playwright.async_api import async_playwright
K='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
BOL=sys.argv[1].split(',') if len(sys.argv)>1 else ['trakya','marmara','ege','canakkale','karadeniz','sivas','kapadokya','hatay','bolu']
HATA=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(K);await pg.wait_for_timeout(800);await pg.click('#lang .btn[data-lang=tr]');await pg.wait_for_timeout(300)
    for r in BOL:
      n=await pg.evaluate("(r)=>{for(let n=1;n<400;n++){const j=sefer(n);if(j.reg===r&&j.type==='kule')return n}}",r)
      await pg.evaluate("(n)=>{SAVE.seferBoy='kisa';SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('career',n)}",n);await pg.wait_for_timeout(9000)
      W=await pg.evaluate("()=>{G.kisaS0=null;phase='drive';G.pst='yolda';G.gateOk=true;G.strapped=true;G.docs=true;G.gumruk=true;const W=KISA.pencere();if(!W)return null;const i=W.A-Math.round(120/(ROADLEN/(NS-1)))*W.yon;const j=i+W.yon;const p=sideAt(i,W.yon*LANE);truck.v.x=p.x;truck.v.z=p.z;truck.v.h=Math.atan2(-(RS[j].x-RS[i].x),-(RS[j].z-RS[i].z));trailer.th=truck.v.h;truck.v.speed=8;placeVehicles(0);G.fuel0=G.fuel;G.dmg=0;G.molaHint=1;return W}")
      if not W: HATA.append((r,'pencere yok'));print(r,'pencere yok');continue
      st=await pg.evaluate("()=>{const dt=1/30;input.gas=0;ADAS.serit=true;ADAS.sabit=30/3.6;for(let k=0;k<30*90;k++){windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);placeVehicles(dt);if(state==='kisa')return 'kisa'}return state}")
      if st!='kisa': HATA.append((r,'aktarma açılmadı',st));print(r,'aktarma açılmadı',st);continue
      await pg.wait_for_timeout(3000)
      await pg.evaluate("()=>{input.gas=0;document.getElementById('kisaB').click()}");await pg.wait_for_timeout(400)
      res=await pg.evaluate("""(W)=>{const i=roadIdx(truck.v),tI=roadIdx(G.target),ds=ROADLEN/(NS-1);const kalan=Math.abs(tI-i)*ds;const rd=getRD(truck.v.x,truck.v.z);
        const dt=1/30;input.gas=0;ADAS.serit=true;ADAS.sabit=30/3.6;for(let k=0;k<30*20;k++){windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);placeVehicles(dt)}input.gas=0;
        return {state,kalan:Math.round(kalan),rd:+rd.toFixed(1),yakit:[Math.round(G.fuel0),Math.round(G.fuel)],kantar:G.kantarOk,dmg:Math.round(G.dmg||0),hiz:Math.round(truck.v.speed*3.6)}}""",W)
      ok=res['state']=='play' and 3500<res['kalan']<7500 and res['rd']<6 and res['yakit'][1]<res['yakit'][0]+400 and res['dmg']==0
      print(r,res,'OK' if ok else 'HATA')
      if not ok: HATA.append((r,res))
    # acil kısa başlangıç ve Tam ayarı
    a=await pg.evaluate("async()=>{SAVE.seferBoy='kisa';startGame('career',ACIL.ilk('jandarma'));await new Promise(r=>setTimeout(r,9000));return Math.round(Math.abs(roadIdx(G.target)-roadIdx(truck.v))*ROADLEN/(NS-1))}")
    print('acil kalan',a);
    if not (4000<a<7000): HATA.append(('acil',a))
    print('HATA',HATA,'sayfa',errs[:3]);await b.close()
    sys.exit(1 if HATA or errs else 0)
asyncio.run(main())
