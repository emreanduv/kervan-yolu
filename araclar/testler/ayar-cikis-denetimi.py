#!/usr/bin/env python3
"""Ayarlar'dan çıkış denetimi. A1 moladan açılan Ayarlar'da değişiklik varken Esc, kolda B ve geri tuşu (panelGeri) sorar, sürüşe dönmez; Kaydet ve Kaydetmeden çık molaya döner;
ikinci geri yalnız soruyu kapatır; değişiklik yokken doğrudan molaya döner; molada Esc sürüşe döner. A2 dil değişince Ayarlar'daki bütün yazılar hemen o dile geçer.
A3 mola › Ayarlar › Nasıl Oynanır › ✕ › ✕ adım adım molaya döner, sefer durur (ana menüden açılınca ana menüye). Kullanım: python3 araclar/testler/ayar-cikis-denetimi.py [www]"""
import sys,subprocess,socket,os
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
hata=[]
def bak(ad,ok,ek=''):
 print('✓' if ok else '✗',ad,'' if ok else ek,flush=True)
 if not ok:hata.append(ad)
EKRAN="()=>(document.querySelector('.mra-ay-perde')?'soru+':'')+((document.querySelector('.scr.on')||{}).id||'yok')+':'+state"
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
  pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');pg.wait_for_function("window.AYAR_EKRANI&&document.readyState==='complete'")
  pg.evaluate("pickLang('tr');SAVE.reg='marmara';startGame('free')");pg.wait_for_function("built&&G&&state==='play'&&!document.getElementById('load').classList.contains('on')");pg.wait_for_timeout(500)
  pg.evaluate("window.requestAnimationFrame=(r=>f=>setTimeout(()=>r(f),60))(requestAnimationFrame.bind(window));window.KOL=Array.from({length:17},()=>({pressed:false,value:0}));navigator.getGamepads=()=>[]")
  ek=lambda:pg.evaluate(EKRAN)
  def bekle(e,ms=4000):
   try:pg.wait_for_function("e=>("+EKRAN+")()===e",arg=e,timeout=ms)
   except Exception:pass
   return ek()
  def kol(i):
   pg.evaluate("i=>{KOL[i].pressed=true;navigator.getGamepads=()=>[{connected:true,buttons:KOL,axes:[0,0,0,0]}]}",i);pg.wait_for_timeout(500);pg.evaluate("i=>{KOL[i].pressed=false}",i);pg.wait_for_timeout(400)
  def kolYok():pg.evaluate("navigator.getGamepads=()=>[]");pg.wait_for_timeout(200)
  def ayar(degis=True):
   pg.evaluate("()=>{const d=document.querySelector('.mra-ay-perde');if(d)d.remove();if(state==='menu')throw Error('sefer bırakıldı');state='play';show(null);pauseGame();document.getElementById('pSet').click()}")
   if degis:pg.evaluate("document.querySelector('#ayarKok [data-ay-k=\"kisa\"]:not(.on)').click()")
  geri={'Esc':lambda:pg.keyboard.press('Escape'),'kolda B':lambda:kol(1),'geri tuşu':lambda:pg.evaluate("typeof panelGeri==='function'?panelGeri(1):0")}
  for w,h in((390,844),(844,390)):
   for l in('tr','en'):
    pg.set_viewport_size({'width':w,'height':h});pg.evaluate("l=>pickLang(l)",l);e=f'{w}x{h} {l} '
    for ad,f in geri.items():
     r=[];ayar();f();r.append(bekle('soru+setp:paused'));f();r.append(bekle('setp:paused'));deg=pg.evaluate("AyarEkrani.degisiklikVar()");f();r.append(bekle('soru+setp:paused'))
     once=pg.evaluate("SAVE.seferBoy")
     if ad=='kolda B':sec=pg.evaluate("(document.querySelector('.kol-odak')||{dataset:{}}).dataset.s");kol(0)
     else:
      sec='e';pg.evaluate("(document.querySelector('.mra-ay-perde [data-s=e]')||document.body).click()")
     r.append(bekle('pause:paused'));kay=pg.evaluate("SAVE.seferBoy")!=once
     bak('A1 '+e+ad+' sorar, Kaydet molaya döner',r==['soru+setp:paused','setp:paused','soru+setp:paused','pause:paused'] and deg and kay and sec=='e',[r,deg,kay,sec])
     once=pg.evaluate("SAVE.seferBoy");ayar();f();bekle('soru+setp:paused');pg.evaluate("(document.querySelector('.mra-ay-perde [data-s=h]')||document.body).click()")
     bak('A1 '+e+ad+' Kaydetmeden çık molaya döner',bekle('pause:paused')=='pause:paused' and pg.evaluate("SAVE.seferBoy")==once,ek())
     ayar(False);f();bak('A1 '+e+ad+' değişiklik yokken molaya döner',bekle('pause:paused')=='pause:paused',ek());kolYok()
    pg.keyboard.press('Escape');bak('A1 '+e+'molada Esc sürüşe döner',bekle('yok:play')=='yok:play',ek())
    # A3
    for ad,f in {'✕':None,**geri}.items():
     r=[];ayar(False);pg.evaluate("openHelp('setp')");r.append(ek())
     for x in('hClose','sClose'):
      f() if f else pg.evaluate("x=>document.getElementById(x).click()",x)
      r.append(bekle('setp:paused' if x=='hClose' else 'pause:paused'))
     bak('A3 '+e+ad+' adım adım molaya',r==['help:paused','setp:paused','pause:paused'],r);kolYok()
     if ek().endswith('menu'):pg.evaluate("state='paused';phase='drive'")
    ayar(False);pg.evaluate("show('pause');openHelp('pause')");pg.keyboard.press('Escape');bak('A3 '+e+'moladan Nasıl Oynanır',bekle('pause:paused')=='pause:paused',ek())
    # A2: öbür dile geçince ekran, yeniden açılmış haliyle aynı
    o='en' if l=='tr' else 'tr';ayar(False);pg.evaluate("o=>{document.querySelector('#ayarKok [data-ay-k=dil][data-ay-v='+o+']').click();document.querySelector('#ayarKok [data-ay-a=kaydet]').click()}",o)
    y="()=>[...document.querySelectorAll('#ayarKok .ay-p')].map(e=>e.innerText).join('\\n').split('\\n')";a=pg.evaluate(y);pg.wait_for_timeout(2000);pg.evaluate("AYAR_EKRANI.kur()");c=pg.evaluate(y)
    bak('A2 '+e+'→ '+o+' hemen çevrilir',a==c and pg.evaluate("L")==o,[x for x in a if x not in c][:12]);pg.evaluate("l=>pickLang(l)",l)
  pg.evaluate("toMenu();openSettings('menu');openHelp('setp');document.getElementById('hClose').click();document.getElementById('sClose').click()");bak('A3 ana menüden açılınca ana menüye',ek()=='menu:menu',ek())
  b.close()
except Exception as e:hata.append('yarıda kaldı: '+str(e)[:300])
finally:srv.terminate()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata[:40]);sys.exit(1 if hata else 0)
