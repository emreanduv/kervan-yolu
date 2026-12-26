#!/usr/bin/env python3
"""Verilerimi sil denetimi. S1 ilk dokunuş soruyu gösterir, hiçbir şey silmez, kaydedilmemiş seçim durur, öne seçili düğme Vazgeç'tir, hızlı ikinci dokunuş (çift dokunuş) silmez;
S2 süre, başka düğme, Esc, kolda B, Android geri (SILME.vazgec) soruyu kapatır ve silmez; S3 onaylanınca kayıt ve ortak ayarlar gider, Tam Sürüm bir an bile kaybolmaz;
S4 silmeden sonra hiçbir şey yazamaz; S5 açık ikinci sekme eski kaydı geri yazamaz; S6 iCloud karşılaştırması bitmeden kayıt yazılmaz, buluttan gelen yeni kayıt ezilmez,
karşılaştırma bitmeden yapılan silme buluttan geri dönmez. Kullanım: python3 araclar/testler/silme-denetimi.py [www]"""
import sys,subprocess,socket,os,json
from playwright.sync_api import sync_playwright
kok=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server','--bind','127.0.0.1',str(port)],cwd=kok,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
hata=[];K='kervanyolu_v1';ORTAK={'mranduv_ses_ayar':'{"muzik":false}','mranduv_grafik':'dusuk','mrAnduvTitresim':'0','mranduv_yazi':'buyuk'}
def bak(ad,ok,ek=''):
 print('✓' if ok else '✗',ad,ek if not ok else '',flush=True)
 if not ok:hata.append(ad)
KAYIT={'lang':'tr','money':777000,'km':50,'done':{'1':1},'full':1,'tips':{}}
# sahte iCloud: window.name'de değil sessionStorage'da durur, yeniden açılışta kalır
BULUT="""(()=>{const g=()=>JSON.parse(sessionStorage.getItem('_bulut')||'{}');window.SAHTE_BULUT=g;
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{Esitle:{oku:()=>new Promise(r=>{const f=()=>setTimeout(()=>r({icloud:true,degerler:g()}),GECIKME);document.readyState==='loading'?addEventListener('DOMContentLoaded',f):f()}),
 yaz:async o=>{sessionStorage.setItem('_bulut',JSON.stringify(Object.assign(g(),o.degerler)))},addListener(){}}}}})();"""
YAZIM="""(()=>{window.YAZ=[];const s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){if(k==='kervanyolu_v1')YAZ.push(v);return s.call(this,k,v)};
 Storage.prototype.removeItem=function(k){if(k==='kervanyolu_v1')YAZ.push(null);return r.call(this,k)}})();"""
def ac(ctx,ilk=None,once=''):
 pg=ctx.new_page();pg.set_default_timeout(90000);pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:200]))
 pg.route('**/bos.html',lambda r:r.fulfill(body='<!doctype html>',content_type='text/html'))
 if ilk is not None:
  pg.goto(f'http://127.0.0.1:{port}/bos.html');pg.evaluate("o=>{for(const k in o.y)localStorage.setItem(k,o.y[k]);if(o.b)sessionStorage.setItem('_bulut',JSON.stringify(o.b))}",ilk)
 if once:pg.add_init_script(once)
 pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');pg.wait_for_function("window.AYAR_EKRANI&&document.readyState==='complete'");return pg
def kayit(pg):return json.loads(pg.evaluate("localStorage.getItem('kervanyolu_v1')") or 'null') or {}
SIL="#ayarKok [data-ay-e].kirmizi";GOR="()=>/Emin misin/.test(document.getElementById('ayarKok').innerText)"
def yeniden(pg,is_,ms=60000):
 pg.evaluate("window._eski=1")
 try:
  is_();pg.wait_for_function("!window._eski&&window.AYAR_EKRANI&&document.readyState==='complete'",timeout=ms);return True
 except Exception as e:print(str(e)[:300]);return False
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
  c=b.new_context(viewport={'width':844,'height':390});y={K:json.dumps(KAYIT),**ORTAK}
  pg=ac(c,{'y':y},YAZIM);iki=ac(c)
  pg.bring_to_front();pg.evaluate("openSettings('menu')")
  pg.click('#ayarKok [data-ay-k="tema"]:not(.on)');eski=pg.locator(SIL).first;eski.scroll_into_view_if_needed();pg.click(SIL)
  bak('S1 soru görünür',pg.evaluate(GOR));bak('S1 ilk dokunuş silmez',kayit(pg).get('money')==777000)
  bak('S1 kaydedilmemiş seçim durur',pg.evaluate("AyarEkrani.degisiklikVar()"))
  bak('S1 öne seçili düğme Vazgeç',pg.evaluate("document.activeElement.textContent")=='Vazgeç')
  pg.keyboard.press('Escape');pg.evaluate("()=>{for(let k=0;k<2;k++)document.querySelector('#ayarKok button.kirmizi').click()}");pg.wait_for_timeout(200);bak('S1 çift dokunuş silmez',kayit(pg).get('money')==777000)
  def kapanir(ad,js):
   if not pg.evaluate(GOR):pg.click(SIL)
   acikti=pg.evaluate(GOR);js();pg.wait_for_timeout(150);bak('S2 '+ad,acikti and not pg.evaluate(GOR) and kayit(pg).get('money')==777000 and pg.evaluate("getComputedStyle(document.getElementById('setp')).display!=='none'"))
  kapanir('Enter öne seçiliyi (Vazgeç) basar',lambda:pg.keyboard.press('Enter'))
  kapanir('Esc',lambda:pg.keyboard.press('Escape'))
  kapanir('başka düğme',lambda:pg.click('#ayarKok [data-ay-k="kisa"]:not(.on)'))
  bak('S2 başka düğme de işler',pg.evaluate("AyarEkrani.degisiklikVar()"))
  kapanir('Android geri',lambda:pg.evaluate("window.SILME&&SILME.vazgec()"))
  # sahte oyun kolu
  pg.evaluate("""()=>{window.KOL=Array.from({length:17},()=>({pressed:false,value:0}));navigator.getGamepads=()=>[{connected:true,buttons:KOL,axes:[0,0,0,0]}]}""");pg.wait_for_timeout(300)
  def kol(i):pg.evaluate("i=>{KOL[i].pressed=true}",i);pg.wait_for_timeout(250);pg.evaluate("i=>{KOL[i].pressed=false}",i);pg.wait_for_timeout(150)
  pg.click(SIL);pg.wait_for_timeout(300);bak('S2 kolda seçili düğme Vazgeç',pg.evaluate("(document.querySelector('.kol-odak')||{}).textContent")=='Vazgeç')
  kapanir('kolda A (seçili düğme)',lambda:kol(0));kapanir('kolda B',lambda:kol(1))
  pg.evaluate("navigator.getGamepads=()=>[]");kapanir('süre dolunca',lambda:pg.wait_for_timeout(6500))
  # S3-S5
  pg.click(SIL);pg.wait_for_timeout(900);pg.evaluate("YAZ.length=0")
  iki.evaluate("window._eski=1;window._z=setInterval(()=>save(),20)")
  EV="""()=>{const b=[...document.querySelectorAll('#ayarKok button.kirmizi')].pop();b.click();SAVE.money=5;save();localStorage.setItem('mranduv_yazi','buyuk');dispatchEvent(new Event('pagehide'));save();
   return{ara:YAZ.filter(v=>v===null||!JSON.parse(v).full).length,ham:localStorage.getItem('kervanyolu_v1'),yazi:localStorage.getItem('mranduv_yazi')}}"""
  try:r=pg.evaluate(EV)
  except Exception as e:r={'ara':-1,'ham':'{}','yazi':str(e)[:80]}
  h=json.loads(r['ham'] or '{}');bak('S3 Tam Sürüm hiç kaybolmaz',r['ara']==0 and h.get('full')==1,r);bak('S4 silmeden sonra yazılmaz',h.get('money')==0 and r['yazi'] is None,r)
  bak('S4 sayfa yeniden açılır',yeniden(pg,lambda:None));pg.wait_for_timeout(1500)
  bak('S5 ikinci sekme yeniden açılır',iki.evaluate("!window._eski"));k=kayit(pg)
  bak('S5 eski kayıt geri gelmez',k.get('money')==0 and not k.get('done') and k.get('full')==1 and k.get('lang')=='tr',k)
  o=pg.evaluate("l=>l.map(k=>localStorage.getItem(k))",list(ORTAK));bak('S3 ortak ayarlar silinir',o==[None]*4,o)
  # öbür sekmenin geç yerleşen eski yazışı açılışta atılır; silmeden sonraki gerçek ilerleme kalır
  pg.evaluate("SAVE.money=1234;save()");yeniden(pg,lambda:pg.reload());bak('S5 silmeden sonraki ilerleme kalır',kayit(pg).get('money')==1234,kayit(pg))
  iki.close();pg.evaluate("v=>localStorage.setItem('kervanyolu_v1',v)",json.dumps(KAYIT));yeniden(pg,lambda:pg.reload());k=pg.evaluate('SAVE');bak('S5 geç yerleşen eski kayıt atılır',k['money']==0 and k['full']==1 and k['lang']=='tr',k);c.close()
  # S6: bulutta daha yeni kayıt varken açılışta yazma
  z=lambda v,t:json.dumps({'t':t,'v':v})
  def ozet(v):
   h=5381
   for ch in v:h=((h<<5)+h+ord(ch))&0xffffffff
   return f"{len(v)}:{h-(1<<32) if h>=1<<31 else h}"
  ham=json.dumps(KAYIT);yeni=json.dumps({**KAYIT,'money':999000});esl={K:ham,K+'·t':'1000',K+'·h':ozet(ham)}
  c=b.new_context(viewport={'width':844,'height':390});pg=ac(c,{'y':esl,'b':{K:z(yeni,2000)}},BULUT.replace('GECIKME','2500')+"addEventListener('DOMContentLoaded',()=>{const n=+sessionStorage.getItem('_n')||0;sessionStorage.setItem('_n',n+1);if(!n)setInterval(()=>{try{SAVE.km=51;save()}catch(e){}},15)});")
  pg.wait_for_function("+sessionStorage.getItem('_n')>=2",timeout=60000)
  pg.wait_for_timeout(5000);bak('S6 buluttaki yeni kayıt ezilmez',kayit(pg).get('money')==999000 and json.loads(json.loads(pg.evaluate("SAHTE_BULUT()")[K])['v'])['money']==999000,kayit(pg));c.close()
  # bulut aynıysa bekleyen yazış sonra yapılır
  c=b.new_context(viewport={'width':844,'height':390});pg=ac(c,{'y':esl,'b':{K:z(ham,1000)}},BULUT.replace('GECIKME','6000'));pg.evaluate("SAVE.money=778000;save()")
  bak('S6 karşılaştırma bitmeden yazılmaz',pg.evaluate("ESITLE.durum")=='bekliyor' and kayit(pg)['money']==777000);pg.wait_for_function("ESITLE.durum!=='bekliyor'");pg.wait_for_timeout(2500)
  bak('S6 bitince yazılır ve buluta gider',kayit(pg)['money']==778000 and '778000' in pg.evaluate("SAHTE_BULUT()")[K]);c.close()
  c=b.new_context(viewport={'width':844,'height':390});pg=ac(c,{'y':{**esl,**ORTAK},'b':{K:z(ham,1000),'mranduv_yazi':z('buyuk',1000)}},BULUT.replace('GECIKME','6000'))
  bak('S6 erken silme: yeniden açılır',pg.evaluate("ESITLE.durum")=='bekliyor' and yeniden(pg,lambda:pg.evaluate("eraseArm=1;eraseData()")));pg.wait_for_function("ESITLE.durum!=='bekliyor'");pg.wait_for_timeout(3000);bl=pg.evaluate("SAHTE_BULUT()")
  bak('S6 erken silme buluttan geri dönmez',kayit(pg)['money']==0 and json.loads(json.loads(bl[K])['v'])['money']==0 and json.loads(bl['mranduv_yazi'])['v'] is None and pg.evaluate("localStorage.getItem('mranduv_yazi')") is None,[kayit(pg),bl]);c.close()
  b.close()
except Exception as e:hata.append('yarıda kaldı: '+str(e)[:300])
finally: srv.terminate()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata);sys.exit(1 if hata else 0)
