#!/usr/bin/env python3
"""Tema (G125) ve kendi müziğinle oyna (G140) denetimi.
 T1 Ayarlar'da Tema satırı üç düğmeyle (Sistem/Aydınlık/Koyu), TR ve EN.
 T2 Koyu (varsayılan) sınıf eklemez; Aydınlık 'aydinlik' ekler; Sistem cihazın açık/koyu ayarını izler.
 T3 Aydınlık temada menü paneli açık zeminli, HUD (hız paneli) koyu kalır.
 M1 Ayarlar'da "Kendi müziğim" satırı (Otomatik/Her zaman).
 M2 Dış müzik bildirilince (sesKurtarDisSes(true)) açılış teması durur; oyuncu FM'e basarsa radyo çalar.
 M3 Dış müzik yokken açılış teması her zamanki gibi başlar.
Kullanım: python3 araclar/testler/tema-muzik-denetimi.py"""
import asyncio,sys,os,subprocess,socket,time,json
from playwright.async_api import async_playwright
www=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','www')
s=socket.socket();s.bind(('',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
hata=[]
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
  for dil in ['tr','en']:
   pg=await b.new_page(viewport={'width':390,'height':844},color_scheme='dark')
   er=[];pg.on('pageerror',lambda e:er.append(str(e)))
   await pg.goto(f'http://127.0.0.1:{port}/index.html');await pg.wait_for_timeout(800)
   await pg.click(f'#lang .btn[data-lang={dil}]');await pg.wait_for_timeout(1200)
   await pg.evaluate("()=>openSettings('menu')");await pg.wait_for_timeout(700)
   r=json.loads(await pg.evaluate("""()=>JSON.stringify({tema:[...document.querySelectorAll('#rowTema button')].map(b=>b.textContent),temaL:(document.getElementById('sTemaL')||{}).textContent,
     dm:[...document.querySelectorAll('#rowDisMz button')].map(b=>b.textContent),varsayilan:document.documentElement.className})"""))
   print(dil,r)
   if len(r['tema'])!=3 or not all(r['tema']):hata.append(dil+' T1 tema satırı')
   if len(r['dm'])!=2:hata.append(dil+' M1 kendi müziğim satırı')
   if 'aydinlik' in r['varsayilan']:hata.append(dil+' T2 varsayılan koyu değil')
   await pg.click('#rowTema [data-tm=aydinlik]');a=await pg.evaluate("()=>document.documentElement.className")
   await pg.click('#rowTema [data-tm=sistem]');sk=await pg.evaluate("()=>document.documentElement.className")
   await pg.emulate_media(color_scheme='light');sa=await pg.evaluate("()=>{TEMA.uygula();return document.documentElement.className}")
   await pg.click('#rowTema [data-tm=koyu]');k=await pg.evaluate("()=>document.documentElement.className")
   print(' aydinlik',repr(a),'sistem/koyu',repr(sk),'sistem/acik',repr(sa),'koyu',repr(k))
   if 'aydinlik' not in a or 'aydinlik' in sk or 'aydinlik' not in sa or 'aydinlik' in k:hata.append(dil+' T2 tema sınıfı')
   await pg.click('#rowTema [data-tm=aydinlik]')
   bg=await pg.evaluate("""()=>{const L=e=>{const m=getComputedStyle(e).backgroundImage.match(/rgba?\\(([^)]*)\\)/)||getComputedStyle(e).backgroundColor.match(/rgba?\\(([^)]*)\\)/);const c=m[1].split(',').map(Number);return (c[0]*.3+c[1]*.59+c[2]*.11)};return [L(document.querySelector('#setp .panel')),L(document.getElementById('speedo'))]}""")
   print(' parlaklık panel/hud',bg)
   if bg[0]<170 or bg[1]>90:hata.append(dil+' T3 panel açık / HUD koyu')
   await pg.click('#rowTema [data-tm=koyu]')
   # müzik
   m3=await pg.evaluate("()=>{MrAnduvFM.acilis();return MrAnduvFM.durum().mod}")
   await pg.evaluate("()=>sesKurtarDisSes(true)");await pg.wait_for_timeout(200)
   m2=await pg.evaluate("()=>[MrAnduvFM.durum().mod,SesKurtarici.disMuzik()]")
   ac2=await pg.evaluate("()=>{MrAnduvFM.acilis();const x=MrAnduvFM.durum().mod;MrAnduvFM.ac();return [x,MrAnduvFM.durum().mod]}")
   await pg.evaluate("()=>{MrAnduvFM.kapat();sesKurtarDisSes(false)}")
   print(' müzik: önce',m3,'dış müzikte',m2,'dış müzikte açılış/elle FM',ac2)
   if m3!='acilis':hata.append(dil+' M3 açılış teması')
   if m2[0]!='yok' or not m2[1]:hata.append(dil+' M2 açılış durmadı')
   if ac2!=['yok','radyo']:hata.append(dil+' M2 elle FM / açılış')
   if er:hata.append(dil+' sayfa hatası '+er[0][:120])
   await pg.close()
  await b.close()
try: asyncio.run(main())
finally: srv.kill()
print('hata',hata);sys.exit(1 if hata else 0)
