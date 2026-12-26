# Acil görev denetimi (Kervan Yolu, Aralık 2026): beş türün her biri (servis, jandarma, ambulans, itfaiye, ekip) kendi bölgesinde başlar,
# olay yerine şerit takip ve hız sabitleyiciyle sürülür, türün düğmesi (PARÇAYI VER, OLAY YERİNİ KORUMAYA AL, HASTAYI AL, SU SIK, EKİBİ İNDİR) çıkar,
# basılınca olay yeri animasyonu oynar ve rapor türün satırlarıyla gelir. Hasar 0, sayfa hatası yok. Kazanım denetiminin K12 satırı budur.
import asyncio,sys,os
os.makedirs('/tmp/acil-den',exist_ok=True)
from playwright.async_api import async_playwright
import os
K=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
TIPS=sys.argv[1:] or ['servis','jandarma','ambulans','itfaiye','ekip']
async def one(p,TIP):
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+K+'/www/index.html');await pg.wait_for_timeout(800)
    await pg.click('#lang .btn[data-lang=tr]');await pg.wait_for_timeout(300)
    n=await pg.evaluate("(t)=>ACIL.ilk(t)",TIP)
    await pg.evaluate("(n)=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('career',n)}",n);await pg.wait_for_timeout(9000)
    info=await pg.evaluate("()=>[G.job.acil,G.job.reg,ACIL.tip(),truck.v.p.wb,$('obj').textContent,G.fuel,G.siren]")
    print(TIP,n,info)
    await pg.evaluate("()=>{G.pst='yolda';G.gateOk=true;phase='drive';const ti=roadIdx(G.target);const j=Math.max(5,ti-90);truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;placeVehicles(0);snapCam();ADAS.serit=true;ADAS.sabit=60/3.6;input.gas=0;input.brake=0}")
    r=await pg.evaluate("""()=>{const out=[];const dt=1/30;let shot=0;for(let k=0;k<30*120;k++){const d=Math.hypot(truck.v.x-G.target.x,truck.v.z-G.target.z);if(d<35){ADAS.sabit=0;if(d>9&&!window._b){input.brake=0;input.gas=truck.v.speed<3?1:0}else{window._b=1;input.gas=0;input.brake=truck.v.speed>.2?1:0}}
     windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);if(typeof trafficRules==='function')trafficRules(dt);placeVehicles(dt);updParticles&&updParticles(dt);
     if(k%90===0)out.push([k/30|0,Math.round(truck.v.speed*3.6),d.toFixed(1),actFn?$('act').textContent:'',Math.round(G.dmg),ACIL.siren()]);
     if(actFn&&truck.v.speed<.3){const lb=$('act').textContent;if(Object.values(STR.tr.ac_btn).includes(lb)){input.brake=0;input.gas=0;truck.v.speed=0;out.push(["ACT",lb,d.toFixed(1)]);return out}else if(!window._a||window._a<4){window._a=(window._a||0)+1;out.push(['diger',lb]);const f=actFn;f();ADAS.sabit=60/3.6}}}return out}""")
    for x in r: print(' ',x)
    await pg.evaluate('()=>snapCam()');await pg.wait_for_timeout(600)
    await pg.screenshot(path=f'/tmp/acil-den/{TIP}-1.png')
    print("  DURUM",await pg.evaluate("()=>[!!actFn,$(\"act\").textContent,phase,G.pst,truck.v.speed,Math.hypot(truck.v.x-G.target.x,truck.v.z-G.target.z)]"))
    ok=await pg.evaluate("()=>{if(!actFn)return false;input.brake=0;actFn();return true}")
    if ok:
      OLC="""(sn)=>{const dt=1/30;let ic=0;const gorunur=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
        for(let k=0;k<30*sn;k++){G.t+=dt;placeVehicles(dt);updParticles(dt);
         /* sedye ve sağlık ekibi aracın gövde kutusuna girmesin (Emre 8 Ara 2026: "sedyeyle aracın içinden geçtiler") */
         const K=(typeof ACIL.kisiler==='function')?ACIL.kisiler():null;if(!K||!K.sedye||!K.sedye.visible)continue;
         /* kutu aracın kendi ekseninde: dünya eksenli kutu, araç yolda çapraz durunca şişip sahte uyarı veriyordu */
         const y0=truck.g.position.clone(),r0=truck.g.rotation.clone();truck.g.position.set(0,0,0);truck.g.rotation.set(0,0,0);truck.g.updateMatrixWorld(true);
         const kutu=new THREE.Box3();truck.g.traverse(o=>{if(o.isMesh&&gorunur(o)){const b=new THREE.Box3().setFromObject(o);if(b.getCenter(new THREE.Vector3()).y>.4)kutu.union(b)}});
         truck.g.position.copy(y0);truck.g.rotation.copy(r0);truck.g.updateMatrixWorld(true);
         if(kutu.isEmpty())continue;kutu.expandByScalar(-.15);const p=truck.g.worldToLocal(K.sedye.position.clone());p.y=kutu.min.y+.5;if(kutu.containsPoint(p))ic++}
        snapCam();return ic}"""
      icinden=await pg.evaluate(OLC,4)
      await pg.screenshot(path=f'/tmp/acil-den/{TIP}-2.png')
      icinden+=await pg.evaluate(OLC,3)
      if TIP=='ambulans': print("  SEDYE GOVDE ICINDE (kare)",icinden)
      await pg.wait_for_timeout(14000)
      rows=await pg.evaluate("()=>[...document.querySelectorAll('#rRows .kv')].slice(0,4).map(e=>e.textContent)")
      print('  RAPOR',rows)
      await pg.screenshot(path=f'/tmp/acil-den/{TIP}-3.png')
    else: rows=[];icinden=0
    hasar=await pg.evaluate("()=>Math.round(G.dmg||0)")
    ok_=bool(ok) and len(rows)>=2 and not errs and hasar==0 and not icinden
    print('  ERR',errs[:5],'hasar',hasar,'OK' if ok_ else 'HATA');SONUC.append((TIP,ok_));await b.close()
SONUC=[]
async def main():
  async with async_playwright() as p:
    for t in TIPS: await one(p,t)
asyncio.run(main())
print('ACİL',SONUC);print('hata',[t for t,o in SONUC if not o])
sys.exit(1 if any(not o for t,o in SONUC) else 0)
