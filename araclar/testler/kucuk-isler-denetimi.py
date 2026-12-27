#!/usr/bin/env python3
"""1.3.41 küçük işler. K1 menü sekmeleri (Serbest / Kariyer / Firma) kolla ve klavyeyle seçilir. K2 kolda B Tam Sürüm ekranını kapatır: menüden açılınca menüye, moladaki Ayarlar'dan açılınca Ayarlar'a döner, sefer sürer.
K3 yazılı telsiz çıkalı 3 sn olmadan viraj anonsu onun yerine geçmez; sonra söylenir. K4 sayfa dili (html lang) açılışta kayıtlı dildir, dil değişince değişir. Kullanım: python3 araclar/testler/kucuk-isler-denetimi.py [www]"""
import sys,subprocess,socket,os
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
hata=[]
def bak(ad,ok,ek=''):
 print('✓' if ok else '✗',ad,'' if ok else ek,flush=True)
 if not ok:hata.append(ad)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
  pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');pg.wait_for_function("window.AYAR_EKRANI&&window.TELSIZ&&document.readyState==='complete'")
  pg.evaluate("window.WebKilit=null;pickLang('tr');SAVE.reg='marmara';startGame('free')");pg.wait_for_function("built&&G&&state==='play'&&!document.getElementById('load').classList.contains('on')")
  pg.evaluate("window.requestAnimationFrame=(r=>f=>setTimeout(()=>r(f),60))(requestAnimationFrame.bind(window));window.KOL=Array.from({length:17},()=>({pressed:false,value:0}));navigator.getGamepads=()=>[{connected:true,buttons:KOL,axes:[0,0,0,0]}]")
  ek=lambda:pg.evaluate("((document.querySelector('.scr.on')||{}).id||'yok')+':'+state")
  def kol(i):
   pg.evaluate("i=>{KOL[i].pressed=true}",i);pg.wait_for_timeout(450);pg.evaluate("i=>{KOL[i].pressed=false}",i);pg.wait_for_timeout(350)
  for w,h in((390,844),(844,390)):
   for l in('tr','en'):
    pg.set_viewport_size({'width':w,'height':h});e=f'{w}x{h} {l} ';pg.evaluate("l=>{pickLang(l);toMenu();SAVE.tab='free';renderMenu()}",l);pg.wait_for_timeout(400)
    # K1: yukarı basa basa sekmelere çıkılır, sağa gidilir, A seçer
    sec=[]
    for _ in range(25):
     if pg.evaluate("!!document.querySelector('.tab.kol-odak')"):break
     kol(12)
    for _ in range(3):
     if pg.evaluate("(document.querySelector('.tab.kol-odak')||{}).id")=='tFree':break
     kol(14)
    kol(0);sec.append(pg.evaluate("SAVE.tab"))
    for _ in range(2):kol(15);kol(0);sec.append(pg.evaluate("SAVE.tab+(document.querySelector('.tab.on')||{dataset:{}}).dataset.tab"))
    bak('K1 '+e+'kol sekme seçer',sec==['free','careercareer','firmafirma'],sec)
    pg.evaluate("document.getElementById('tCar').focus()");pg.keyboard.press('Enter');bak('K1 '+e+'klavye sekme seçer',pg.evaluate("SAVE.tab")=='career')
    # K2
    pg.evaluate("openFull(null)");pg.wait_for_timeout(300);a=ek();kol(1);bak('K2 '+e+'menüden açılan Tam Sürüm B ile kapanır',[a,ek()]==['fullp:menu','menu:menu'],[a,ek()])
    pg.evaluate("startGame('free')");pg.wait_for_function("G&&state==='play'&&!document.getElementById('load').classList.contains('on')")
    r=[];pg.evaluate("pauseGame();document.getElementById('pSet').click();document.getElementById('setBuy').click()");pg.wait_for_timeout(300);r.append(ek())
    for _ in range(3):kol(1);r.append(ek())
    bak('K2 '+e+"moladaki Ayarlar'dan açılınca adım adım döner, sefer sürer",r==['fullp:paused','setp:paused','pause:paused','yok:play'],r)
    if ek()!='yok:play':pg.evaluate("startGame('free')");pg.wait_for_timeout(1500)
  # K3 (WebKilit yok: mağaza sürümünün Tam Sürüm ekranı)
  r=pg.evaluate("""()=>{state='menu';window.__telsizTest=1;window.__telsizKayit=[];window.__telsizSaat=1e6;SAVE.telsiz=true;SAVE.muted=false;telsiz('yazılı');const o=[];for(const t of[0,1,2.9,3.1]){window.__telsizSaat=1e6+t;o.push(TELSIZ.cal('darviraj',false,true))}return o}""")
  bak('K3 viraj anonsu yazılı telsizi 3 sn bekler',r==[False,False,False,True],r)
  # K4: ilk betikten önce okunur; açılışta kayda yazılmaz
  c=b.new_context();q=c.new_page();q.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');q.wait_for_function("document.readyState==='complete'&&typeof pickLang==='function'")
  r=[q.evaluate("document.documentElement.lang")];q.evaluate("pickLang('en')");r.append(q.evaluate("document.documentElement.lang"))
  q.add_init_script("new MutationObserver((l,o)=>{const s=document.querySelector('script[src]');if(s){window.ILK=document.documentElement.lang;o.disconnect()}}).observe(document,{childList:true,subtree:true})")
  for d in('en','tr'):
   q.evaluate("d=>pickLang(d)",d);q.reload(wait_until='domcontentloaded');q.wait_for_function("document.readyState==='complete'&&typeof pickLang==='function'");r+=q.evaluate("[window.ILK,document.documentElement.lang]")
  bak('K4 sayfa dili kayıtlı dil',r==['tr','en','en','en','tr','tr'],r);b.close()
finally:srv.terminate()
print('SONUÇ','KALDI' if hata else 'GEÇTİ',hata);sys.exit(1 if hata else 0)
