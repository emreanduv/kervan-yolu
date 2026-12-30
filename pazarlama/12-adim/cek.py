# kullanım: cek.py <www dizini> <çıktı.png> [ileri_sn] [ekstra_js]
import sys,subprocess,time,socket,os
from playwright.sync_api import sync_playwright
www,out=sys.argv[1],sys.argv[2];ileri=float(sys.argv[3]) if len(sys.argv)>3 else 6;ek=sys.argv[4] if len(sys.argv)>4 else '';KAM=open('/tmp/evrim/kam.js').read() if os.environ.get('KAM') else ''
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
  pg=b.new_page(viewport={'width':1280,'height':592},device_scale_factor=1);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(f'http://127.0.0.1:{port}/index.html');pg.wait_for_timeout(2500)
  pg.evaluate(("""()=>{try{pickLang('tr')}catch(e){};try{localStorage.setItem('ky_onboard','1')}catch(e){};
   try{window.GrafikAyar&&GrafikAyar.ayarla('yuksek')}catch(e){};try{SAVE.reg=SAVE.reg||'marmara'}catch(e){};
   try{SAVE.kisa=false}catch(e){};try{ONCE_JS}catch(e){};try{startGame('free')}catch(e){console.log(e)}}""").replace('ONCE_JS',os.environ.get('ONCE','')))
  pg.wait_for_timeout(5000)
  if ek: pg.evaluate("()=>{try{"+ek+"}catch(e){}}");pg.wait_for_timeout(600)
  if ileri>0: pg.keyboard.down('ArrowUp');pg.wait_for_timeout(int(ileri*1000));ileri>0 and pg.keyboard.up('ArrowUp')
  pg.wait_for_timeout(900)
  if KAM: pg.evaluate(KAM);pg.wait_for_timeout(1500)
  pg.add_style_tag(content="body *{visibility:hidden!important} canvas{visibility:visible!important} #fps-yuksek{display:none!important}")
  pg.evaluate("()=>{const c=[...document.querySelectorAll('canvas')];c.sort((a,b)=>b.width*b.height-a.width*a.height);c.slice(1).forEach(x=>x.style.setProperty('visibility','hidden','important'))}")
  pg.wait_for_timeout(700)
  pg.screenshot(path=out)
  print('tamam',out,'hata:',errs[:2])
finally:
 srv.terminate()
