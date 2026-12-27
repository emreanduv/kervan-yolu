#!/usr/bin/env python3
"""Yazılı telsiz tekrarı (27 Aralık 2026): eskortlu kanat seferinde aynı iki satır 62 dakikada 417 kez çıkıyordu.
62 dakikalık sefer, trafikle birlikte oyunun kendi telsizLogic'iyle geçilir; satırlar sayılır. Beklenen: aynı satır 4 dakika içinde yinelenmez, saatte en çok 40 satır, en az 5 ayrı satır; dolgu satırı üst üste aynı durumda söylenmez.
Ayrıca açılış: kayıt varken yalnız açılınca kervanyolu_v1 yeniden yazılmaz. Kullanım: python3 araclar/testler/telsiz-tekrar-denetimi.py [www]"""
import sys,os,subprocess,socket
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www');hata=[]
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
JS="""()=>{state='menu';const K=[],_t=telsiz;telsiz=x=>K.push([G.t,x]);phase='drive';G.pst='yolda';G.strapped=true;ESC.g.visible=true;G.t=0;G.tlz=null;G.tlzT=0;G.tlzS=null;G.tlzG=null;const v=truck.v,SN=62*60,dt=.1,n=SN/dt;let eski=-1;
 for(let k=0;k<n;k++){G.t+=dt;const f=6+(NS-14)*k/n,i=Math.floor(f);if(i!==eski){const p=sideAt(i,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(RS[i+1].x-RS[i].x),-(RS[i+1].z-RS[i].z));G.ri=i;eski=i}v.speed=6;trafficStep(dt);telsizLogic(dt)}
 telsiz=_t;return K}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.set_default_timeout(400000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
  u=f'http://127.0.0.1:{port}/index.html';hazir="document.readyState==='complete'&&window.AYAR_EKRANI&&window.TELSIZ"
  pg.goto(u,wait_until='domcontentloaded');pg.wait_for_function(hazir)
  # açılışta yazma
  pg.add_init_script("window.YAZ=[];(o=>{Storage.prototype.setItem=function(k,d){if(k==='kervanyolu_v1')YAZ.push(d===localStorage.getItem(k)?'aynı':'farklı');return o.call(this,k,d)}})(Storage.prototype.setItem)")
  for ses in(0,1):
   pg.evaluate("m=>{pickLang('tr');setMute(!!m)}",ses);pg.reload(wait_until='domcontentloaded');pg.wait_for_function(hazir);pg.wait_for_timeout(4000);y=pg.evaluate("[YAZ,!!SAVE.muted]");print('açılışta yazma, ses kapalı',ses,y)
   if y!=[[],bool(ses)]:hata.append(f'açılışta yazma {y}')
  y=pg.evaluate("()=>{setMute(false);return[YAZ.length,JSON.parse(localStorage.getItem('kervanyolu_v1')).muted]}")
  if y[0]<1 or y[1]:hata.append(f'ses seçimi yazılmadı {y}')
  n=pg.evaluate("()=>{pickLang('tr');for(let n=1;n<3000;n++){const j=sefer(n);if(j&&j.type==='kanat')return n}}");pg.evaluate("n=>startGame('career',n)",n);pg.wait_for_function("built&&G&&state==='play'&&!document.getElementById('load').classList.contains('on')")
  K=pg.evaluate(JS);son={};say={}
  for t,x in K:
   if x in son and t-son[x]<239:hata.append(f'{round(t)} sn: {round(t-son[x])} sn sonra yine "{x[:50]}"')
   son[x]=t;say[x]=say.get(x,0)+1
  print('sefer',n,'satır',len(K));[print(' ',c,x) for x,c in say.items()]
  if len(K)>41:hata.append(f'{len(K)} satır')
  if len(say)<5:hata.append(f'yalnız {len(say)} ayrı satır')
  b.close()
finally:srv.terminate()
print('SONUÇ','KALDI' if hata else 'GEÇTİ',len(hata),hata[:6]);sys.exit(1 if hata else 0)
