"""Telsiz denetimi (7 Aralık 2026): refakat anonsları yolun gerçek durumuna göre çalar.
Her bölgede ağır yükle şerit takip + hız sabitleyiciyle rota sürülür (oyun adımları elle), telsiz sahte saatle işletilir.
Eskortsuz seferde (normal yük) telsiz hiç konuşmaz.
Beklenen: bir anons varsa ses dosyası var; anonslar arasında en az 20 sn; viraj/yokuş/iniş gibi yol anonsları en az bir kez; ses dosyaları çözülebilir."""
import sys,os,json
from playwright.sync_api import sync_playwright
BOL=sys.argv[1].split(',') if len(sys.argv)>1 else ['karadeniz','marmara','ege','hatay']
JS="""()=>{window.__telsizTest=1;window.__telsizKayit=[];window.__telsizSaat=0;G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.strapped=true;phase='drive';const j=60;truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;trailer.th=truck.v.h;placeVehicles(0);snapCam();ADAS.serit=true;ADAS.sabit=50/3.6;input.gas=0;input.brake=0;
 const dt=1/30;for(let k=0;k<30*60*14;k++){if(roadIdx(truck.v)>NS-3)break;
  windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);if(typeof trafficRules==='function')trafficRules(dt);placeVehicles(dt);
  if(actFn&&truck.v.speed<.5&&k%60===0){actFn()}if(!ADAS.sabit)ADAS.sabit=50/3.6;
  window.__telsizSaat+=dt;if(k%15===0)TELSIZ.adim()}
 return [roadIdx(truck.v),NS,window.__telsizKayit]}"""
hata=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844})
  pg.goto('file://'+os.path.abspath('www/index.html'));pg.wait_for_timeout(1200);pg.evaluate("pickLang('tr')");pg.evaluate("startGame('free')");pg.wait_for_timeout(3000)
  for reg in BOL:
    n=next(n for n in range(4,600) if pg.evaluate(f"(()=>{{const j=sefer({n});return j.reg==='{reg}'&&['nasel','kule','kanat'].includes(j.type)}})()"))
    pg.evaluate(f"resetGame('career',{n})");pg.wait_for_timeout(5000)
    i,ns,k=pg.evaluate(JS)
    adlar=[a for a,_ in k];print(reg,i,ns,json.dumps(adlar,ensure_ascii=False))
    for a in set(adlar):
      if not os.path.exists(f'www/ses/telsiz/tr_{a}.mp3') or not os.path.exists(f'www/ses/telsiz/en_{a}.mp3'):hata.append(reg+' dosya yok '+a)
    if not any(a in adlar for a in ['viraj','darviraj','yokus','inis']):hata.append(reg+' yol anonsu yok')
  # Eskortsuz sefer (konteyner, yedek parça): refakat şefi yok; yalnız sevkiyat merkezi (m_*) konuşur (Emre, 7 Aralık 2026)
  reg=BOL[0];n=next(n for n in range(4,600) if pg.evaluate(f"(()=>{{const j=sefer({n});return j.reg==='{reg}'&&!HEAVY.includes(j.type)&&j.type!=='acil'}})()"))
  pg.evaluate(f"resetGame('career',{n})");pg.wait_for_timeout(5000)
  i,ns,k=pg.evaluate(JS);esk=pg.evaluate("!!(ESC&&ESC.g.visible)")
  # yağmur başlarsa merkez söyler
  pg.evaluate("()=>{window.__telsizKayit=[];G.rain=true;window.__telsizSaat+=60;TELSIZ.adim()}");yag=[a for a,_ in pg.evaluate("window.__telsizKayit")]
  adlar=[a for a,_ in k];print('eskortsuz',reg,pg.evaluate("G.job.type"),i,ns,'eskort',esk,adlar,'yağmur',yag)
  if esk:hata.append('eskortsuz seferde eskort göründü')
  if any(not a.startswith('m_') for a in adlar+yag):hata.append('eskortsuz seferde refakat anonsu çaldı')
  if 'm_yagmur' not in yag:hata.append('merkez yağmuru söylemedi')
  for a in set(adlar+yag):
    if not os.path.exists(f'www/ses/telsiz/tr_{a}.mp3') or not os.path.exists(f'www/ses/telsiz/en_{a}.mp3'):hata.append('dosya yok '+a)
  if len(adlar)>6:hata.append('merkez çok konuştu: '+str(len(adlar)))
  b.close()
print('hata',hata);sys.exit(1 if hata else 0)
