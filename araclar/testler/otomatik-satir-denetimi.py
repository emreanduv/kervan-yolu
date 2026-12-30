#!/usr/bin/env python3
"""Ayarlar'da Otomatik neyi seçtiğini yazar (G163): Direksiyon satırı dokunmatikte "Otomatik (Direksiyon)", bilgisayarda "Otomatik (Oklar)"; TR ve EN.
Elle seçince satır onu işaretler, Otomatik'in yazısı cihazınkini göstermeyi sürdürür. Kullanım: python3 araclar/testler/otomatik-satir-denetimi.py"""
import os,sys
from playwright.sync_api import sync_playwright
hata=[];KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www'))+'/index.html'
OKU="d=>{pickLang(d);fillSettings();const f=k=>document.querySelector('#rowDir [data-dt='+k+']');return [f('oto').textContent,[...document.querySelectorAll('#rowDir .gold')].map(b=>b.dataset.dt).join(),!!document.getElementById('rowTema')]}"
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
  for dokun,bek in((True,{'tr':'Otomatik (Direksiyon)','en':'Auto (Wheel)'}),(False,{'tr':'Otomatik (Oklar)','en':'Auto (Arrows)'})):
    c=b.new_context(viewport={'width':844,'height':390},has_touch=dokun,is_mobile=dokun);pg=c.new_page();pg.set_default_timeout(90000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
    pg.goto(KOK);pg.wait_for_function("window.AYAR_EKRANI&&document.readyState==='complete'&&document.getElementById('rowDir')")
    for sec in('oto','ok','teker'):
      pg.evaluate("s=>{SAVE.dirTip=s}",sec)
      for d in('tr','en'):
        r=pg.evaluate(OKU,d);ok=r==[bek[d],sec,True];print('✓' if ok else '✗','dokunmatik' if dokun else 'bilgisayar',sec,d,r)
        if not ok:hata.append(str(r))
    c.close()
  b.close()
print('SONUÇ','KALDI' if hata else 'GEÇTİ',hata);sys.exit(1 if hata else 0)
