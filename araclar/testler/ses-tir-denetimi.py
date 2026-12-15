#!/usr/bin/env python3
"""Ses katmanı 2 (14 Aralık 2026): şanzıman, gerçek hava freni, yol uğultusu, sinyal rölesi.
Sayfa yerel http ile açılır (kayıtlar file:// ile yüklenmez). Başarı:
 - 10 kaydın hepsi çözülür (iPhone'da çalan .m4a, AudioContext.decodeAudioData),
 - düz yolda gazla kalkışta vites 1'den en az 8'e sırayla büyür, devir 600–1950 arasında kalır, vites değişimi arası ≥0,5 sn,
 - frenle dururken vites küçülür, durunca 1'e döner; gösterge paneli aynı vitesi okur,
 - konsolda hata yok."""
import sys,os,subprocess,time,socket
from playwright.sync_api import sync_playwright
www=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
JS="""async()=>{initAudio();for(let i=0;i<60&&SESTIR.durum().yuklu.length<10;i++)await new Promise(r=>setTimeout(r,100));
 G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.strapped=true;phase='drive';state='play';
 let j=60;/* en düz 400 m'yi bul */let en=1e9;for(let a=40;a<NS-260;a+=10){let m=0;for(let b=a;b<a+200;b+=10)m=Math.max(m,Math.abs(RS[b+10].y-RS[b].y)/Math.hypot(RS[b+10].x-RS[b].x,RS[b+10].z-RS[b].z));if(m<en){en=m;j=a}}
 truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;trailer.th=truck.v.h;placeVehicles(0);
 ADAS.serit=true;ADAS.sabit=0;input.gas=1;input.brake=0;const dt=1/30,iz=[];let t=0,gEski=1,sonDeg=-9,minAra=9,sira=true;
 const kay=()=>{const d=SESTIR.durum();if(d.vites!==gEski){const sessizDon=d.vites===1&&Math.abs(truck.v.speed)*3.6<3;/* durunca sessizce 1'e dönüş sayılmaz */if(!sessizDon&&t-sonDeg<minAra)minAra=t-sonDeg;sonDeg=t;if(input.gas&&d.vites!==gEski+1)sira=false;gEski=d.vites}iz.push([+t.toFixed(1),d.vites,d.rpm,Math.round(Math.abs(truck.v.speed)*3.6)])};
 for(let k=0;k<30*70;k++){t+=dt;vehStep(truck.v,dt,input,JT[G.job.type].acc);placeVehicles(dt);EXT.step(dt,true);kay();if(Math.abs(truck.v.speed)*3.6>78)break}
 const enYuksek=SESTIR.durum().vites;const gos=SESTIR.gosterge();input.gas=0;input.brake=1;const inis=[];
 for(let k=0;k<30*40;k++){t+=dt;vehStep(truck.v,dt,input,JT[G.job.type].acc);placeVehicles(dt);EXT.step(dt,true);kay();inis.push(SESTIR.durum().vites);if(Math.abs(truck.v.speed)<.05&&k>30)break}
 for(let k=0;k<30*4;k++){t+=dt;EXT.step(dt,true)}
 const rp=iz.map(r=>r[2]).filter((r,i)=>iz[i][3]>3);
 return {yuklu:SESTIR.durum().yuklu.length,enYuksek,sira,minAra:+minAra.toFixed(2),rpmMin:Math.min(...rp),rpmMax:Math.max(...rp),sonVites:SESTIR.durum().vites,inisKucul:Math.max(...inis)>Math.min(...inis),gosterge:gos&&gos.vites==String(enYuksek),ornek:iz.filter((r,i)=>i>0&&r[1]!==iz[i-1][1])}}"""
hata=[]
try:
  time.sleep(.8)
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':390,'height':844})
    konsol=[];pg.on('pageerror',lambda e:konsol.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/index.html');pg.wait_for_timeout(1500);pg.evaluate("pickLang('tr')");pg.evaluate("startGame('free')");pg.wait_for_timeout(4000)
    r=pg.evaluate(JS);print(r)
    if r['yuklu']<10:hata.append('kayit yuklenmedi')
    if r['enYuksek']<8:hata.append('vites buyumedi')
    if not r['sira']:hata.append('vites sira atladi')
    if r['minAra']<.5:hata.append('vites cok sik')
    if r['rpmMin']<590 or r['rpmMax']>1960:hata.append('devir disi')
    if r['sonVites']!=1 or not r['inisKucul']:hata.append('inis')
    if not r['gosterge']:hata.append('gosterge')
    if konsol:hata.append('konsol:'+konsol[0][:200])
    b.close()
finally:srv.terminate()
print('hata',hata);sys.exit(1 if hata else 0)
