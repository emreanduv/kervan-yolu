#!/usr/bin/env python3
"""Tema (G125) ve kendi müziğinle oyna (G140) denetimi.
 T1 Ayarlar'da Tema satırı üç düğmeyle (Sistem/Aydınlık/Koyu), TR ve EN.
 T2 Koyu (varsayılan) sınıf eklemez; Aydınlık 'aydinlik' ekler; Sistem cihazın açık/koyu ayarını izler.
 T3 Aydınlık temada menü paneli açık zeminli, HUD (hız paneli) koyu kalır.
 T4 Ortak Ayarlar ekranında (G162) Tema satırı üç seçenekle; kaydetmeden uygulanmaz, kaydedince uygulanır.
 M1 Ayarlar'da Müzik ve Ses efektleri satırları (ortak ses-ayar.js, G150).
 M2 Ayarlar › Müzik: Kapalı deyince açılış teması durur; oyuncu FM'e basarsa radyo çalar; müzik açılınca tema geri gelir.
 M4 Dış müzik kendiliğinden sezilmez (ses-kurtarici.js v6 'el'): sesKurtarDisSes(true) açılış temasını durdurmaz.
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
     dm:[...document.querySelectorAll('#setp .sesAyarSatir')].map(b=>b.textContent),varsayilan:document.documentElement.className})"""))
   print(dil,r)
   if len(r['tema'])!=3 or not all(r['tema']):hata.append(dil+' T1 tema satırı')
   if len(r['dm'])!=2:hata.append(dil+' M1 müzik / ses efektleri satırları')
   if 'aydinlik' in r['varsayilan']:hata.append(dil+' T2 varsayılan koyu değil')
   t4=await pg.evaluate("""()=>{const k=document.getElementById('ayarKok');const o=[...k.querySelectorAll('[data-ay-k=tema]')].length;
     k.querySelector('[data-ay-k=tema][data-ay-v=aydinlik]').click();const once=document.documentElement.classList.contains('aydinlik');
     k.querySelector('[data-ay-a=kaydet]').click();const sonra=document.documentElement.classList.contains('aydinlik');
     k.querySelector('[data-ay-k=tema][data-ay-v=koyu]').click();k.querySelector('[data-ay-a=kaydet]').click();
     return [o,once,sonra,document.documentElement.classList.contains('aydinlik')]}""")
   print(' ortak ekran tema',t4)
   if t4!=[3,False,True,False]:hata.append(dil+' T4 ortak Ayarlar ekranı tema')
   await pg.evaluate("()=>document.querySelector('#rowTema [data-tm=aydinlik]').click()");a=await pg.evaluate("()=>document.documentElement.className")
   await pg.evaluate("()=>document.querySelector('#rowTema [data-tm=sistem]').click()");sk=await pg.evaluate("()=>document.documentElement.className")
   await pg.emulate_media(color_scheme='light');sa=await pg.evaluate("()=>{TEMA.uygula();return document.documentElement.className}")
   await pg.evaluate("()=>document.querySelector('#rowTema [data-tm=koyu]').click()");k=await pg.evaluate("()=>document.documentElement.className")
   print(' aydinlik',repr(a),'sistem/koyu',repr(sk),'sistem/acik',repr(sa),'koyu',repr(k))
   if 'aydinlik' not in a or 'aydinlik' in sk or 'aydinlik' not in sa or 'aydinlik' in k:hata.append(dil+' T2 tema sınıfı')
   await pg.evaluate("()=>document.querySelector('#rowTema [data-tm=aydinlik]').click()")
   bg=await pg.evaluate("""()=>{const L=e=>{const m=getComputedStyle(e).backgroundImage.match(/rgba?\\(([^)]*)\\)/)||getComputedStyle(e).backgroundColor.match(/rgba?\\(([^)]*)\\)/);const c=m[1].split(',').map(Number);return (c[0]*.3+c[1]*.59+c[2]*.11)};return [L(document.querySelector('#setp .panel')),L(document.getElementById('speedo'))]}""")
   print(' parlaklık panel/hud',bg)
   if bg[0]<170 or bg[1]>90:hata.append(dil+' T3 panel açık / HUD koyu')
   await pg.evaluate("()=>document.querySelector('#rowTema [data-tm=koyu]').click()")
   # müzik
   m3=await pg.evaluate("()=>{MrAnduvFM.acilis();return MrAnduvFM.durum().mod}")
   m4=await pg.evaluate("()=>{sesKurtarDisSes(true);const x=[MrAnduvFM.durum().mod,SesKurtarici.disMuzik()];sesKurtarDisSes(false);return x}")
   await pg.evaluate("()=>SesAyar.ayarla('muzik',false)");await pg.wait_for_timeout(200)
   m2=await pg.evaluate("()=>[MrAnduvFM.durum().mod,SesKurtarici.disMuzik()]")
   ac2=await pg.evaluate("()=>{MrAnduvFM.acilis();const x=MrAnduvFM.durum().mod;MrAnduvFM.ac();return [x,MrAnduvFM.durum().mod]}")
   await pg.evaluate("()=>{MrAnduvFM.kapat();MrAnduvFM.acilis();SesAyar.ayarla('muzik',true)}");await pg.wait_for_timeout(200)
   m5=await pg.evaluate("()=>MrAnduvFM.durum().mod")
   print(' müzik: önce',m3,'dış ses bildirimi',m4,'müzik kapalı',m2,'kapalıyken açılış/elle FM',ac2,'yeniden açık',m5)
   if m3!='acilis':hata.append(dil+' M3 açılış teması')
   if m4!=['acilis',False]:hata.append(dil+' M4 dış ses kendiliğinden susturdu')
   if m2[0]!='yok':hata.append(dil+' M2 müzik kapalıyken açılış durmadı')
   if ac2!=['yok','radyo']:hata.append(dil+' M2 elle FM / açılış')
   if m5!='acilis':hata.append(dil+' M2 müzik açılınca açılış teması gelmedi')
   if er:hata.append(dil+' sayfa hatası '+er[0][:120])
   await pg.close()
  await b.close()
try: asyncio.run(main())
finally: srv.kill()
print('hata',hata);sys.exit(1 if hata else 0)
