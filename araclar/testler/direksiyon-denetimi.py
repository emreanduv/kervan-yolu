#!/usr/bin/env python3
"""Dokunmatik direksiyon denetimi (js/direksiyon.js): telefon ölçüsünde (dik 390x844 ve yatay 844x390)
Ayarlar'dan Direksiyon seçilir, sürüşte teker görünür, oklar gizlenir; parmakla sağa çevrilince input.dir < 0 ve tır sağa döner,
bırakınca teker ortalanır (input.dir 0); Oklar'a dönünce oklar geri gelir. Kullanım: [BOYLAR=320x568] python3 araclar/testler/direksiyon-denetimi.py [www]"""
import sys,subprocess,socket,os,math
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
hata=[]
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
  for W,H in [tuple(map(int,x.split('x'))) for x in os.environ.get('BOYLAR','390x844,844x390,320x568').split(',')]:
    pg=b.new_page(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=2)
    pg.on('pageerror',lambda e:hata.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded',timeout=90000);pg.wait_for_timeout(3000)
    try: pg.locator('button:visible',has_text='Türkçe').first.click(timeout=3000)
    except Exception: pass
    pg.evaluate("()=>{delete SAVE.dirTip;save()}")  # seçim yok: dokunmatikte direksiyon gelmeli
    pg.evaluate("()=>{try{startGame('free')}catch(e){window.__h=String(e)}}");pg.wait_for_timeout(6000)
    pg.evaluate("()=>{try{document.querySelectorAll('.coach,#coach').forEach(c=>c.classList.remove('on'))}catch(e){}}")
    for _ in range(8):
      if pg.evaluate("()=>document.getElementById('docs').classList.contains('on')"): pg.evaluate("()=>document.getElementById('docsOk').click()")
      pg.wait_for_timeout(500)
    d=pg.evaluate("()=>({w:document.getElementById('dirW').classList.contains('on'),ok:document.getElementById('cl').classList.contains('on'),r:document.getElementById('dirW').getBoundingClientRect().toJSON()})")
    print(W,H,'teker görünür:',d['w'],'oklar gizli:',not d['ok'],'kutu:',{k:round(v) for k,v in d['r'].items() if k in('x','y','width','height')})
    if not d['w'] or d['ok']: hata.append(f'{W}x{H}: teker/ok görünürlüğü yanlış')
    print('  üstteki öğe:',pg.evaluate("()=>{const r=document.getElementById('dirW').getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&(e.id||e.className||e.tagName)}"))
    r=d['r'];cx=r['x']+r['width']/2;cy=r['y']+r['height']/2;R=r['width']*.42
    pg.mouse.move(cx,cy-R);pg.mouse.down()
    for i in range(1,21):
      a=-math.pi/2+i*(math.pi*.6/20);pg.mouse.move(cx+R*math.cos(a),cy+R*math.sin(a));pg.wait_for_timeout(16)
    s0=pg.evaluate("()=>truck.v.steer");pg.evaluate("()=>{input.gas=1}");pg.wait_for_timeout(1200)
    v=pg.evaluate("()=>({dir:input.dir,aci:DIREKSIYON.aci(),steer:truck.v.steer})");print('  sağa çevrildi:',v)
    if not(v['dir'] is not None and v['dir']<-0.5 and v['steer']<-0.01): hata.append(f'{W}x{H}: sağa dönmedi {v}')
    ust=pg.evaluate("()=>document.getElementById('dirW').getBoundingClientRect().right-document.querySelector('#cr .brk').getBoundingClientRect().left")
    if ust>0: hata.append(f'{W}x{H}: direksiyon freni {ust:.0f} px örtüyor')
    if os.environ.get('GORUNTU'): pg.screenshot(path=os.path.join(os.environ['GORUNTU'],f'direksiyon-{W}x{H}.png'))
    pg.evaluate("()=>{window.__ev=[];['pointerup','pointercancel','lostpointercapture','pointermove'].forEach(t=>document.getElementById('dirW').addEventListener(t,e=>__ev.push(t+':'+e.pointerId)))}")
    pg.mouse.up();pg.wait_for_timeout(1500);print('  olaylar:',pg.evaluate("()=>__ev.slice(0,8)"));v2=pg.evaluate("()=>({dir:input.dir,aci:DIREKSIYON.aci()})");print('  bırakınca:',v2)
    if abs(v2['aci'])>1 or abs(v2['dir'])>0.01: hata.append(f'{W}x{H}: ortalanmadı {v2}')
    pg.evaluate("()=>{input.gas=0;SAVE.dirTip='ok';showCtl(true)}")
    o=pg.evaluate("()=>({w:document.getElementById('dirW').classList.contains('on'),ok:document.getElementById('cl').classList.contains('on'),dir:input.dir})")
    print('  oklara dönüş:',o)
    if o['w'] or not o['ok'] or o['dir'] is not None: hata.append(f'{W}x{H}: oklara dönüş yanlış {o}')
    pg.close()
  b.close()
finally: srv.terminate()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata);sys.exit(1 if hata else 0)
