#!/usr/bin/env python3
"""Ses koruyucu denetimi (Emre, 18 Ara 2026: "çıktım girdim gene ses yok"; G156, 22 Ara 2026: her dönüşte motor yeniden kurulmaz, oyunu takıltıyordu).
1) Sağlam motor: uygulamadan çıkıp dönünce ses dokunmadan geri gelir, motor aynı kalır (yeniden kurma yok), FM çalar, oyuna dönünce motor ve ortam gerçekten ses verir.
2) Bozuk motor (telefon eski motoru açmıyor): ses motoru bir kez yeniden kurulur, eskisi kapanır, tır motoru ve ortam yeni motorda ses verir; sonraki dokunuşlar yeniden kurmaz.
Ses "çalışıyor" yazısından değil, hoparlöre giden sinyalden ölçülür. Kullanım: python3 -I ses-yeniden-kur-denetimi.py www"""
import sys,subprocess,time,socket,os
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1])
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.5);hata=[]
def bak(ad,ok,ek=''):
  print('✓' if ok else '✗',ad,'' if ok else ek,flush=True)
  if not ok:hata.append(ad)
# hoparlöre bağlanan her şey bir ölçere de bağlanır; sayfa dışı çalarlar (FM) toplanır
KUR="""(()=>{const P=HTMLMediaElement.prototype.play;window.__med=new Set();HTMLMediaElement.prototype.play=function(){__med.add(this);return P.apply(this,arguments)};
 const C=AudioNode.prototype.connect,O=new WeakMap();AudioNode.prototype.connect=function(d){if(d===this.context.destination){let a=O.get(this.context);if(!a){a=this.context.createAnalyser();a.fftSize=2048;O.set(this.context,a)}C.call(this,a)}return C.apply(this,arguments)};
 window.SINYAL=async c=>{const a=O.get(c);if(!a)return 0;let en=0;const b=new Float32Array(2048);for(let k=0;k<25;k++){a.getFloatTimeDomainData(b);if(c.state==='running')for(const x of b)en=Math.max(en,Math.abs(x));await new Promise(r=>setTimeout(r,40))}return +en.toFixed(4)}})()"""
FM="()=>[...__med].filter(m=>m.src&&!m.src.startsWith('blob:')).map(m=>!m.paused)"
def gizle(pg,h):
  pg.evaluate("""h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});
   document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event(h?'pagehide':'pageshow'));if(!h){window.dispatchEvent(new Event('focus'));window.sesKurtar&&sesKurtar()}}""",h)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for bozuk in(False,True):
      e='bozuk motor: ' if bozuk else 'sağlam motor: '
      pg=b.new_page(viewport={'width':390,'height':844},has_touch=True);pg.set_default_timeout(90000);pg.add_init_script(KUR);err=[];pg.on('pageerror',lambda x:err.append(str(x)))
      pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');pg.wait_for_timeout(3000)
      pg.locator('button:visible',has_text='Türkçe').first.click();pg.wait_for_timeout(1000)
      pg.evaluate("startGame('free')");pg.wait_for_function("G&&state==='play'&&phase==='drive'");pg.wait_for_timeout(2500);pg.mouse.click(195,500);pg.evaluate("MrAnduvFM.ac()");pg.wait_for_timeout(2500)
      sin=lambda:pg.evaluate("()=>AC?SINYAL(AC):0")
      pg.evaluate("()=>{window.__eski=AC}");bak(e+'önce ses var',sin()>.0005)
      gizle(pg,True);pg.wait_for_timeout(3000);d=pg.evaluate("[AC.state,state]");bak(e+'arkadayken motor susar, oyun durur',d==['suspended','paused'],d)
      if bozuk:pg.evaluate("()=>{__eski.resume=()=>new Promise(()=>{})}")
      gizle(pg,False);pg.wait_for_timeout(2500)
      if bozuk:pg.mouse.click(195,840);pg.wait_for_timeout(2500)
      d=pg.evaluate("()=>[AC===__eski,__eski.state,AC.state,SesKurtarici.durum()]")
      if bozuk:bak(e+'motor yeniden kurulur, eskisi kapanır',d[:3]==[False,'closed','running'],d)
      else:bak(e+'dokunmadan geri gelir, motor yeniden kurulmaz',d[:3]==[True,'running','running'] and set(d[3])=={'running'},d)
      m=pg.evaluate(FM);bak(e+'FM çalar',bool(m) and all(m),m)
      pg.evaluate("()=>{window.__ac2=AC}")
      for _ in range(2):pg.mouse.click(195,840);pg.wait_for_timeout(900)
      bak(e+'sonraki dokunuşlar yeniden kurmaz',pg.evaluate("AC===__ac2"))
      pg.evaluate("document.getElementById('pRes').click()");pg.wait_for_timeout(2500)
      d=pg.evaluate("()=>({state,motor:!!eng&&eng.g.context===AC,kayit:!!(eng&&eng.s&&eng.s.g.context===AC),ortam:ORTAM.durum()})");g=sin()
      bak(e+'oyuna dönünce tır motoru ve ortam ses verir',d['state']=='play' and d['motor'] and d['kayit'] and g>.0005,[d,g]);print('   sinyal',g,d['ortam'])
      bak(e+'sayfa hatası yok',not err,err[:3]);pg.close()
    b.close()
finally:srv.terminate()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI: '+', '.join(hata));sys.exit(1 if hata else 0)
