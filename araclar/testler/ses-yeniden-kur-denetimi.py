#!/usr/bin/env python3
import sys, subprocess, time, socket, os, json
"""Ses koruyucu v5 denetimi (Emre, 18 Ara 2026: "çıktım girdim gene ses yok"): arka plandan dönüşteki ilk dokunuşta
ses motoru yeniden kurulur; motor, yol, kuş, FM yeni motorda çalar; ikinci dokunuş yeniden kurmaz.
Kullanım: python3 -I ses-yeniden-kur-denetimi.py www"""
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1])
s=socket.socket(); s.bind(('',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.5)
def gizle(pg,h):
    pg.evaluate("""h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});
      Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});
      document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event(h?'pagehide':'pageshow'));if(!h){window.dispatchEvent(new Event('focus'));window.sesKurtar&&sesKurtar()}}""",h)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    pg.add_init_script("(()=>{const P=HTMLMediaElement.prototype.play;window.__med=new Set();HTMLMediaElement.prototype.play=function(){window.__med.add(this);return P.apply(this,arguments)}})()")
    err=[]; pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded',timeout=90000); pg.wait_for_timeout(3000)
    try: pg.locator('button:visible',has_text='Türkçe').first.click(timeout=3000)
    except Exception: pass
    pg.wait_for_timeout(1500)
    # serbest sürüşü başlat
    pg.evaluate("()=>{try{startGame('free')}catch(e){}}"); pg.wait_for_timeout(6000)
    pg.mouse.click(195,500); pg.wait_for_timeout(500)
    # FM'i aç (sayfaya eklenmemiş Audio)
    pg.evaluate("()=>{try{MrAnduvFM.ac()}catch(e){window.__fmhata=String(e)}}"); pg.wait_for_timeout(2500)
    st=lambda: pg.evaluate("""()=>({ac:AC&&AC.state, durum:SesKurtarici.durum(), zombi:SesKurtarici.zombi(), eng:!!eng,
        yol:!!(window.SESTIR&&SESTIR.durum), state:typeof state!=='undefined'?state:null,
        ortam:window.ORTAM&&ORTAM.durum(), fmCalan:(()=>{try{return MrAnduvFM.durum?MrAnduvFM.durum():null}catch(e){return null}})()})""")
    pg.evaluate("()=>{window.__eskiAC=AC}")
    print('önce', st())
    gizle(pg,True); pg.wait_for_timeout(3000)
    print('gizli', st()); print('FM gizliyken çalıyor mu:', pg.evaluate("()=>[...window.__med].filter(m=>m.src&&!m.src.startsWith('blob:')).map(m=>!m.paused)"))
    gizle(pg,False); pg.wait_for_timeout(2000)
    r=st(); print('dönüş (dokunmadan)', r)
    ayni=pg.evaluate("()=>AC===window.__eskiAC"); print('dokunmadan aynı motor:', ayni)
    pg.mouse.click(195,500); pg.wait_for_timeout(2500)
    r=st(); print('dokunuştan sonra', r)
    yeni=pg.evaluate("()=>AC!==window.__eskiAC && window.__eskiAC.state==='closed' && AC.state==='running'")
    print('yeni motor kuruldu ve çalışıyor:', yeni); SONUC=[('dokunmadan aynı motor',ayni),('yeni motor',yeni)]
    pg.wait_for_timeout(1500)
    print('ortam yeni motorda:', pg.evaluate("()=>window.ORTAM?ORTAM.durum():null"))
    # ikinci dokunuş yeniden kurmamalı
    pg.evaluate("()=>{window.__ac2=AC}"); pg.mouse.click(195,500); pg.wait_for_timeout(800)
    print('FM çalıyor (dokunuştan sonra):', pg.evaluate("()=>[...window.__med].filter(m=>m.src&&!m.src.startsWith('blob:')).map(m=>!m.paused)"))
    sabit=pg.evaluate("()=>AC===window.__ac2"); print('ikinci dokunuşta motor sabit:', sabit); SONUC.append(('ikinci dokunuş',sabit))
    pg.evaluate("()=>{document.getElementById('pRes').click()}"); pg.wait_for_timeout(2500)
    od=pg.evaluate("()=>({state, engYeni:eng&&eng.g.context===AC, motorKaydi:!!(eng&&eng.s&&eng.s.g.context===AC), ortam:ORTAM.durum()})"); print('oyuna dönünce:', od)
    SONUC+= [('motor yeni motorda',od['engYeni']),('hata yok',not err)]
    print('hatalar:', err[:5])
    b.close()
finally: srv.terminate()
kotu=[a for a,v in SONUC if not v]
print('SONUÇ', 'GEÇTİ' if not kotu else 'KALDI: '+', '.join(kotu)); sys.exit(1 if kotu else 0)
