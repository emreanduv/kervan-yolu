#!/usr/bin/env python3
"""Teslim süresi denetimi: www/index.html'deki YASAL tablosu (menünün gösterdiği) dokuz bölgede yoldan hesaplanan yasal süreyle aynı mı,
ve her yükün süresi yasal sürenin en az 1,2 katı mı; ayrıca sahada tam SAHA_TURBIN türbin var ve hiçbiri iletim hattına girmiyor mu. Tabloyu yeniden yazdırmak: --tablo. Kullanım: python3 araclar/testler/sure-denetimi.py [www]"""
import sys,subprocess,socket,os,json
from playwright.sync_api import sync_playwright
ar=[a for a in sys.argv[1:] if a!='--tablo'];kok=os.path.abspath(ar[0] if ar else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
hata=[];tablo={}
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':844,'height':390});pg.on('pageerror',lambda e:hata.append(str(e)))
  pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');pg.wait_for_timeout(2500)
  # ilk açılış: hiçbir bölge kurulmadan menüde her sefer kartının süresi yazar ("—" olmaz) ve sürüşteki süreyle aynıdır
  ilk=pg.evaluate("()=>{const o={};for(const r in REGIONS){o[r]={};for(const t in JT)o[r][t]=ROADLENS[r]?sureSiniri(t,r):null}return o}")
  for r in pg.evaluate("()=>Object.keys(REGIONS)"):
   d=pg.evaluate("""r=>{REG=r;buildRegion(r);const menu={};for(const t in JT)menu[t]=sureSiniri(t,r);const o=[];const yeni={};
     for(const t in JT){const y=yasalSure(t),s=sureSiniri(t,r);yeni[yasalAd(t,r)]=Math.round(y);if(s<y*1.2-1)o.push(t+' pay yok');if(!(Math.abs(menu[t]-s)<=3))o.push(t+' menü '+menu[t]+' sürüş '+s)}
     if(CZ){const y=yasalSure('yedek'),d=yasalSure('donus');if(CZ.ci<NS-200&&!(y>d+5))o.push('zincir 40 sınırı sayılmıyor '+Math.round(y)+' '+Math.round(d))}let en=1e9;for(const q of world.turbines)for(let i=Math.max(4,NS-265);i+22<NS-5;i+=22){const A=sideAt(i,-46),B=sideAt(i+22,-46);for(let f=0;f<=1;f+=.05)en=Math.min(en,Math.hypot(A.x+(B.x-A.x)*f-q.x,A.z+(B.z-A.z)*f-q.z))}if(world.turbines.length!==SAHA_TURBIN)o.push('türbin sayısı '+world.turbines.length);if(en<10)o.push('türbin iletim hattına '+en.toFixed(1)+' m');return{o,yeni}}""",r)
   for t,v in pg.evaluate("r=>{const o={};for(const t in JT)o[t]=sureSiniri(t,r);return o}",r).items():
    if ilk[r][t] is None or abs(ilk[r][t]-v)>3: hata.append(f'{r}: {t} ilk açılışta {ilk[r][t]}, sürüşte {v}')
   tablo.update(d['yeni']);hata+=[f'{r}: {x}' for x in d['o']];print(r,d['yeni'],flush=True)
  b.close()
finally: srv.terminate()
if '--tablo' in sys.argv: print('const YASAL='+json.dumps(tablo,separators=(',',':')))
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata[:60]);sys.exit(1 if hata else 0)
