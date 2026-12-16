#!/usr/bin/env python3
# Kervan Yolu mağaza ekran görüntüleri (App Store iPhone 6.9", iPad 13", Google Play telefon) TR + EN.
# Kullanım: python3 araclar/magaza-gorselleri.py   (www/index.html'i açıp sahneleri kurar, kareleri store/ altına yazar)
# WebGL için Chrome gerekir: CHROME=/usr/bin/google-chrome (varsayılan) ya da playwright chromium.
import asyncio, os, subprocess, sys, socket, time
from playwright.async_api import async_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES0={'iphone69':(956,440,3),'ipad13':(1376,1032,2),'play':(960,540,2),'meta':(1280,720,2)}
# Meta Horizon (VRC.Quest.Asset.5): ekran görüntülerinde oyunda olmayan yazı/logo olmaz -> SZ=meta, başlık konmaz, store/meta/ekran-N.png
META=os.environ.get('SZ')=='meta'
SIZES={k:v for k,v in SIZES0.items() if (k!='meta' and not os.environ.get('SZ')) or k==os.environ.get('SZ')}
CAP={'tr':['Rüzgâr türbini kanadını gerçek rotalarda taşı','Karadeniz: bulutun içinden yayla yolu','Kar duvarları arasında tek şerit','Firketede kanadı lifterle kaldır','Trakya: tarlalar ve yan rüzgâr','Kabin içi: göstergeler, aynalar, yağmur','Gece: kasabada sokak lambaları','Limanda gemiden yük al','Kendi firmanı kur, tırını yükselt','1923 sefer: navlun, motorin, prim'],
     'en':['Haul wind turbine blades on real routes','Black Sea: a highland road inside the clouds','Single lane between walls of snow','Raise the blade on the lifter at hairpins','Thrace: open fields and crosswinds','Cab view: gauges, mirrors and rain','Night run: street lights through town','Collect your cargo from the ship','Build your company, upgrade your truck','1923 jobs: freight, diesel, bonus']}
PLACE=r'''([job,frac,back,cam])=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1};SAVE.muted=true;resetGame('career',job);if(G.job.type!=='kasa')doStrap();G.pst='yolda';G.docs=true;G.gateOk=true;G.gumruk=true;if(phase==='tahliye'){phase='drive';G.thCam=false;trailer.cargo.position.set(0,0,0)}const dd=document.getElementById('docs');if(dd)dd.classList.remove('on');
 const i=Math.round(frac*(NS-1));const j=back?i-1:i+1;truck.v.x=RS[i].x;truck.v.z=RS[i].z;truck.v.h=Math.atan2(-(RS[j].x-RS[i].x),-(RS[j].z-RS[i].z));trailer.th=truck.v.h+0.02;truck.v.speed=0;camMode=cam;camYaw=0.35;snapCam();setAct(null);coachHide();setObj(T('o_drive'));}'''
KAM=r'''([sag,ust,ileri,bakIleri,bakUst])=>{if(!window.__kamKur){const _u=updCamera;updCamera=function(dt){_u(dt);const C=window.__cam;if(C){camera.position.set(C[0],C[1],C[2]);camera.lookAt(C[3],C[4],C[5])}};window.__kamKur=1}
 const v=truck.v,fx=-Math.sin(v.h),fz=-Math.cos(v.h),rx=-fz,rz=fx;const y=getH(v.x,v.z);window.__cam=[v.x+rx*sag+fx*ileri,y+ust,v.z+rz*sag+fz*ileri,v.x+fx*bakIleri,y+bakUst,v.z+fz*bakIleri]}'''
KAMSIL="()=>{window.__cam=null}"
SERIT=r'''([i,yaw])=>{i=Math.max(12,Math.min(NS-14,Math.round(i)));const p=sideAt(i,LANE),q=sideAt(i+3,LANE);truck.v.x=p.x;truck.v.z=p.z;truck.v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));trailer.th=truck.v.h;if(trailer.iz)trailer.iz=null;truck.v.speed=0;G.ri=i;placeVehicles(0);for(let k=0;k<30;k++)placeVehicles(1/30);camMode=0;camYaw=yaw;snapCam()}'''
def bul(tip,reg,tod=None):
    t=f"&&j.tod==='{tod}'" if tod else ""
    return "()=>{for(let n=4;n<900;n++){const j=sefer(n);if(j.reg==='%s'&&j.type==='%s'%s)return n}return 4}"%(reg,tip,t)
async def frames(pg,n=40):
    # ara kareler düşük çözünürlükte (yazılım GPU'su), son 4 kare tam çözünürlükte: çekim 4-5 kat hızlı
    if n>8: await pg.evaluate("()=>{window.__pr=renderer.getPixelRatio();renderer.setPixelRatio(.25)}")
    for k in range(n):
        if n>8 and k==n-4: await pg.evaluate("()=>{renderer.setPixelRatio(window.__pr)}")
        await pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>r()))")
# file:// yerine yerel sunucu: fotoğraf dokuları (doku/*.jpg, ağaç kartları) file:// altında tuvali kirletip siyah çıkıyordu (12 Ara 2026)
_s=socket.socket();_s.bind(('127.0.0.1',0));PORT=_s.getsockname()[1];_s.close()
SRV=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(PORT)],cwd=os.path.join(KOK,'www'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        for lang in os.environ.get('LANGS','tr,en').split(','):
            for k,(w,h,d) in SIZES.items():
                out=os.path.join(KOK,'store','meta') if k=='meta' else os.path.join(KOK,'store','screenshots',lang,k);os.makedirs(out,exist_ok=True)
                pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=d)
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html');await pg.wait_for_timeout(600)
                await pg.click(f'#lang .btn[data-lang={lang}]');await pg.wait_for_timeout(200)
                await pg.evaluate("()=>{SAVE.tab='career';startGame('free')}");await pg.wait_for_timeout(5000)
                ns=await pg.evaluate("()=>{const o={};for(let n=4;n<400;n++){const j=sefer(n);if(!o[j.type+j.tod])o[j.type+j.tod]=n}return o}")
                ege=await pg.evaluate("()=>{const o={};for(let n=4;n<600;n++){const j=sefer(n);if(j.reg==='ege'&&!o[j.type+j.tod])o[j.type+j.tod]=n}return o}")
                SCN=['kanat','sis','koridor','firkete','tarla','kabin','gece','liman','garaj','rapor']
                if os.environ.get('ONLY'):SCN=[x for x in SCN if x in os.environ['ONLY'].split(',')] if not os.environ['ONLY'].isdigit() else SCN[:int(os.environ['ONLY'])]
                for si,i in enumerate(SCN):
                    si=['kanat','sis','koridor','firkete','tarla','kabin','gece','liman','garaj','rapor'].index(i)
                    if i=='kanat':
                        await pg.evaluate("()=>{buildRegion('marmara')}");n=await pg.evaluate(bul('kanat','marmara'))
                        await pg.evaluate(PLACE,[n,0.4,False,0]);await pg.evaluate("()=>setTOD('ogle')");await pg.evaluate(SERIT,[await pg.evaluate("()=>NS*.42"),0]);await pg.evaluate(KAM,[10,4.5,16,-14,2.5])
                    if i=='sis':
                        await pg.evaluate("()=>{buildRegion('karadeniz')}");n=await pg.evaluate(bul('nasel','karadeniz'))
                        await pg.evaluate(PLACE,[n,0.5,False,0]);await pg.evaluate("()=>setTOD('sabah')")
                        im=await pg.evaluate("()=>{const S=YOGUN_SIS().S;if(!S||!S.y)return NS*.5;S.on=true;return (S.y.i0*.7+S.y.i1*.3)}")
                        await pg.evaluate(SERIT,[im,0.7])
                    if i=='koridor':
                        rg=await pg.evaluate("()=>{for(const r of ['sivas','kapadokya','bolu','karadeniz']){buildRegion(r);if(KORIDOR())return r}return null}")
                        if not rg: raise SystemExit('kar koridoru hiçbir karlı bölgede kurulamadı: koridor karesi çekilemedi')
                        n=await pg.evaluate(bul('nasel',rg))
                        await pg.evaluate(PLACE,[n,0.5,False,0]);await pg.evaluate("()=>{setTOD('ogle');G.chain=1}")
                        await pg.evaluate("()=>{const K=KORIDOR();K.on=true;K.root.visible=true;const i=Math.round(K.i0+(K.i1-K.i0)*.42);const p=sideAt(i,0),q=sideAt(i+3,0);truck.v.x=p.x;truck.v.z=p.z;truck.v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));trailer.th=truck.v.h;if(trailer.iz)trailer.iz=null;truck.v.speed=0;G.ri=i;placeVehicles(0);for(let k=0;k<30;k++)placeVehicles(1/30);camMode=0}")
                        await pg.evaluate(KAM,[4.5,9.5,-30,18,2])
                    if i=='firkete':
                        rg=await pg.evaluate("()=>{for(const r of ['karadeniz','bolu','kapadokya','ege','hatay','sivas']){buildRegion(r);const f=FIRKETE();if(f&&f.FK&&f.FK.length)return r}return 'karadeniz'}")
                        n=await pg.evaluate(bul('kanat',rg))
                        await pg.evaluate(PLACE,[n,0.5,False,0]);await pg.evaluate("()=>setTOD('aksam')")
                        im=await pg.evaluate("()=>{const f=FIRKETE().FK[0];return f.i0!=null?f.i0+4:(f.i||NS*.5)}")
                        await pg.evaluate(SERIT,[im,1.25]);await pg.evaluate("()=>{G.bl=G.blT=1;if(CARGO.kanat)CARGO.kanat.rotation.x=-BL_ANG;placeVehicles(0);snapCam()}")
                    if i=='tarla':
                        await pg.evaluate("()=>{buildRegion('trakya')}");n=await pg.evaluate(bul('kanat','trakya'))
                        await pg.evaluate(PLACE,[n,0.3,False,0]);await pg.evaluate("()=>{setTOD('ogle');G.wind=14}");await pg.evaluate(SERIT,[await pg.evaluate("()=>NS*.33"),0]);await pg.evaluate(KAM,[-18,8,4,-6,1.5])
                    if i=='kabin':
                        await pg.evaluate("()=>{buildRegion('marmara')}");n=await pg.evaluate(bul('kule','marmara'))
                        await pg.evaluate(PLACE,[n,0.55,False,0]);await pg.evaluate("()=>{setTOD('ogle')}");await pg.evaluate(SERIT,[await pg.evaluate("()=>NS*.56"),0])
                        await pg.evaluate("()=>{EXT.yagmur(true);camMode=1;truck.v.speed=13;input.gas=1;snapCam()}")
                    if i=='gece':
                        await pg.evaluate("()=>{buildRegion('marmara')}");n=await pg.evaluate(bul('kule','marmara'))
                        await pg.evaluate(PLACE,[n,0.3,False,0]);await pg.evaluate("()=>setTOD('gece')")
                        im=await pg.evaluate("()=>{const L=YOLKENARI.liste();const m=L.find(o=>o.geometry&&o.geometry.parameters&&o.geometry.parameters.radiusBottom===.085);if(!m||!m.count)return NS*.3;const M=new THREE.Matrix4();m.getMatrixAt(Math.floor(m.count/2),M);const p=new THREE.Vector3().setFromMatrixPosition(M);let b=0,d=1e9;for(let k=0;k<NS;k++){const e=Math.hypot(RS[k].x-p.x,RS[k].z-p.z);if(e<d){d=e;b=k}}return b-14}")
                        await pg.evaluate(SERIT,[im,0.25])
                    if i=='liman':
                        await pg.evaluate("()=>{buildRegion('marmara')}");n=await pg.evaluate(bul('kanat','marmara'))
                        await pg.evaluate("([n])=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1};SAVE.muted=true;resetGame('career',n);setTOD('ogle');camMode=0;camYaw=-0.9;snapCam();coachHide()}",[n])
                        await frames(pg,240)
                    if i=='garaj':
                        await pg.evaluate("()=>{SAVE.money=1850000;SAVE.tir={model:'bozkurt',yk:{motor:true},boya:'lacivert'};SAVE.tab='firma';const dd=document.getElementById('docs');if(dd)dd.classList.remove('on');state='menu';show('menu');renderMenu();const g=document.querySelector('[data-gsub]');g&&g.click();const mb=$('mBody');const r=document.querySelector('[data-mod]');if(mb&&r)mb.scrollTop=Math.max(0,r.parentElement.parentElement.offsetTop-mb.offsetTop-120)}")
                    if i=='rapor':
                        await pg.evaluate("()=>{buildRegion('marmara')}")
                        n=await pg.evaluate(bul('konteyner','marmara'));await pg.evaluate(PLACE,[n,0.9,False,0]); await pg.evaluate("()=>{G.mont=true;G.dmg=0;startDrone();G.deliverT=168;world.markers.forEach(m=>m.userData.scanned=true);G.scanned=world.markers.length}")  # rapor aşağıda bir kez açılır (iki kez açılınca gelir ve mesafe iki kez yazılıyordu; ChatGPT incelemesi, PR #15)
                    await frames(pg,60)
                    if i=='kabin': await pg.evaluate("()=>{input.gas=0}")
                    if i=='rapor': await pg.evaluate("()=>{G.mont=true;showReport();document.getElementById('rateBox').style.display='none'}");await frames(pg,10)
                    await pg.evaluate("()=>{$('coach').style.display='none';$('toast').style.opacity=0;$('act').style.display='none'}")
                    if not META and i!='garaj': await pg.evaluate("""(t)=>{let e=document.getElementById('shotcap');if(!e){e=document.createElement('div');e.id='shotcap';document.body.appendChild(e);}
                      const rep=document.getElementById('over').classList.contains('on');e.style.cssText='position:fixed;left:'+(rep?'77%':'50%')+';transform:translateX(-50%);bottom:'+(rep?innerHeight*.12:innerHeight*.30)+'px;z-index:40;padding:8px 22px;border-radius:6px;background:linear-gradient(180deg,rgba(45,74,54,.95),rgba(15,26,19,.95));border:2px solid #f2b632;color:#fff;font:800 '+Math.round(Math.min(innerWidth,innerHeight)*(rep?.04:.068))+'px \"Barlow Condensed\";letter-spacing:.02em;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.5)';e.textContent=t;}""",CAP[lang][si])
                    await pg.wait_for_timeout(150)
                    await pg.screenshot(path=os.path.join(out,f'ekran-{si+1}.png' if META else f'{si+1:02d}.png'))
                    await pg.evaluate("()=>{const e=document.getElementById('shotcap');if(e)e.remove();show(null);showHud(true);$('act').style.display='';window.__cam=null}")
                if k=='iphone69' and lang=='tr' and not META and not os.environ.get('ONLY'):  # yalnız bazı kareler çekilirken IAP görseli yeniden yazılmaz
                    await pg.evaluate("()=>{openFull(4)}");await pg.wait_for_timeout(400)
                    await pg.screenshot(path=os.path.join(KOK,'store','iap-inceleme.png'))
                await pg.close()
        await b.close()
try:
    asyncio.run(main())
finally:
    SRV.terminate()
