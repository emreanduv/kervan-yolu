#!/usr/bin/env python3
"""Tam sefer: ilk kariyer seferi baştan sona oyunun kendi döngüsüyle sürülür (yükü bağla, evrak, kapı, yol, durup teslim, drone, rapor). Gaz, fren ve direksiyon oyuncununki gibi girdiyle verilir, tır taşınmaz.
Beklenen: sayfa hatası yok, rapor ekranı açılır, para yazılır, menüde sıradaki sefer 2 olur. Kullanım: python3 araclar/testler/tam-sefer-denetimi.py [sefer]"""
import sys,os,time
from playwright.sync_api import sync_playwright
KOK=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www'));N=int(sys.argv[1]) if len(sys.argv)>1 else 1;hata=[]
KUR="""()=>{const bekle=[];window.requestAnimationFrame=f=>{if(f!==frame)bekle.push(f);return 1};renderer.render=()=>{};window._t=performance.now()+1e4;last=_t;window._kurtar=0;
 window.SUR=n=>{for(let k=0;k<n&&state==='play'&&phase==='drive';k++){const v=truck.v,i=roadIdx(v),sp=v.speed*3.6;
  if($('docs').classList.contains('on')){docsPay();continue}
  const hd=Math.hypot(v.x-G.target.x,v.z-G.target.z),ds=ROADLEN/(NS-1);input.gas=input.brake=input.left=input.right=0;input.dir=0;
  let lim=curLimit()*.92,p;const il=Math.max(4,Math.round((8+v.speed*.7)/ds));
  if(hd<45||i>=NS-1-il){p=G.target;lim=Math.min(lim,Math.max(4,hd-6))}else{p=sideAt(i+il,LANE);const a=RS[i],b=RS[Math.min(NS-1,i+il*2)],c=RS[Math.min(NS-1,i+il*4)];const q=Math.abs(angDiff(Math.atan2(b.x-a.x,b.z-a.z),Math.atan2(c.x-b.x,c.z-b.z)));if(q>.15)lim=Math.min(lim,Math.max(14,45-q*45))}
  const h=Math.atan2(-(p.x-v.x),-(p.z-v.z));input.dir=clamp(angDiff(h,v.h)*3,-1,1);
  let dur=hd<10;if(!G.strapped)dur=true;
  for(const c of TRAF){if(!c.on)continue;const w=c.g?c.g.position:c,dx=w.x-v.x,dz=w.z-v.z,on=-Math.sin(v.h)*dx-Math.cos(v.h)*dz,yan=Math.abs(Math.cos(v.h)*dx-Math.sin(v.h)*dz);if(on>0&&on<14+v.speed*1.6&&yan<2.2)dur=true}
  if(actFn&&(actFn.port||actFn===doStrap||actFn===startDrone||actFn===rescue||hd<12)){if(actFn===rescue)_kurtar++;const f=actFn;f();continue}
  if(['gumruk'].includes(G.pst)&&i>=PORTOPS.ci-2&&!G.gumruk)dur=true;if((G.pst==='kapiBekle'||G.pst==='evrak')&&!G.docs)dur=true;
  if(dur){if(v.speed>.3)input.brake=1}else if(sp>lim+3)input.brake=1;else if(sp<lim)input.gas=1;
  _t+=50;frame(_t)}
  return{state,phase,pst:G.pst,i:roadIdx(truck.v),NS,kmh:Math.round(truck.v.speed*3.6),hasar:+G.dmg.toFixed(1),sure:Math.round(G.t-(G.t0||0)),deadline:G.deadline,kurtar:_kurtar,ceza:G.tickets||0,act:$('act').classList.contains('on')?$('act').textContent:''}}}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
  pg.goto('file://'+KOK+'/index.html');pg.wait_for_function("window.AYAR_EKRANI&&document.readyState==='complete'");pg.evaluate("n=>{pickLang('tr');startGame('career',n)}",N)
  pg.wait_for_function("built&&G&&state==='play'&&!document.getElementById('load').classList.contains('on')");pg.wait_for_timeout(800);para=pg.evaluate("SAVE.money");once=pg.evaluate("nextSefer()")
  print(pg.evaluate("[G.job.type,REG,Math.round(ROADLEN),phase]"),flush=True);pg.evaluate(KUR);t0=time.time();r=None
  while time.time()-t0<1000:
    r=pg.evaluate("SUR(2000)");print(r,flush=True)
    if r['phase']!='drive' or r['state']!='play':break
  if not r or r['phase']!='drone':hata.append('teslim edilemedi '+str(r))
  else:
    pg.evaluate("()=>{for(let k=0;k<40;k++){_t+=50;frame(_t)}}")
    for _ in range(80):
      if not pg.evaluate("""()=>{for(let k=0;k<6;k++){_t+=50;frame(_t)}const m=world.markers.find(m=>!m.userData.scanned);if(!m)return false;scene.updateMatrixWorld(true);camera.updateMatrixWorld();const v=m.position.clone().project(camera);tapScene((v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight);return true}"""):break
    for _ in range(60):  # drone bitince saha montajı, sonra rapor
      pg.wait_for_timeout(300);pg.evaluate("()=>{for(let k=0;k<40&&phase!=='report';k++){input.brake=0;input.gas=phase==='montaj'?1:0;_t+=50;frame(_t)}}")
      if pg.evaluate("phase")=='report':break
    s=pg.evaluate("[(document.querySelector('.scr.on')||{}).id,phase,SAVE.money,$('rNote').textContent,$('rStars').textContent]");print(s)
    if s[1]!='report':hata.append('rapor açılmadı '+str(s))
    if s[2]<=para:hata.append('para yazılmadı')
    pg.evaluate("toMenu()");n2=pg.evaluate("nextSefer()");print('sıradaki',once,'→',n2)
    if N==1 and n2!=2:hata.append('sıradaki sefer '+str(n2))
  b.close()
print('SONUÇ','KALDI' if hata else 'GEÇTİ',hata);sys.exit(1 if hata else 0)
