#!/usr/bin/env python3
"""Garaj ve yük pazarı (15 Aralık 2026). Yerel http ile:
 G1 pazar: 4 teklif, ilki sıradaki sefer, bölge+yük tekrar etmez; seçilen sefer ana düğmenin seferi olur, bitince pazar sıradakine döner.
 G2 talep: çarpan 0,86–1,22, navlun 50 ₺'ye yuvarlı, dönüş seferi etkilenmez.
 G3 güç: düz yolda 0→40 km/sa Tulpar+motor ayarı Kervan'dan en az %15 kısa.
 G4 retarder: en dik inişte 60 km/sa'ten 8 sn boşta, retarderli hız kaybı en az 2,5 km/sa fazla; 18 km/sa altına kendisi indirmez.
 G5 tüketim: lPerKm Tulpar ×1,09, yakıt paketiyle ×0,92 katı.
 G6 kış lastiği: ıslak yolda EXT.wet kaybının %40'ı geri gelir.
 G7 menü: Firma › Tırım satın alma kasayı doğru düşer, takas geri ödemesi doğru, boya modele işler; kariyer sekmesinde pazar görünür.
 Ekran görüntüleri /tmp/garaj-*.png."""
import sys,os,subprocess,time,socket,json
from playwright.sync_api import sync_playwright
www=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'www')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
JS_SUR="""async()=>{const r={};
 const pz=GARAJ.teklifler();const keys=pz.map(n=>{const j=sefer(n);return j.reg+j.type});
 const base=(()=>{let n=1;while(n<=BOLUM_N&&SAVE.done[n])n++;return n})();
 SAVE.pazarSec=pz[2];const secOk=nextSefer()===pz[2];SAVE.done[pz[2]]=1;const geri=nextSefer()===base;delete SAVE.done[pz[2]];SAVE.pazarSec=null;
 r.G1={teklif:pz.length,ilk:pz[0]===base,tekrar:keys.length-new Set(keys).size,secOk,geri};
 let kmin=9,kmax=0,yuv=0,donus=true;for(let n=1;n<400;n++){const j=sefer(n);if(j.type==='donus'){if(j.talep)donus=false;continue}if(j.talep==null)continue;/* acil görevin kendi ücreti var */kmin=Math.min(kmin,j.talep);kmax=Math.max(kmax,j.talep);if(j.fee%50)yuv++}
 r.G2={kmin,kmax,yuv,donus};
 G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.strapped=true;phase='drive';state='play';
 let j=60,en=1e9;for(let a=40;a<NS-260;a+=10){let m=0;for(let b=a;b<a+200;b+=10)m=Math.max(m,Math.abs(RS[b+10].y-RS[b].y)/Math.hypot(RS[b+10].x-RS[b].x,RS[b+10].z-RS[b].z));if(m<en){en=m;j=a}}
 const koy=()=>{truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;trailer.th=truck.v.h;placeVehicles(0)};
 const kalk=()=>{koy();const inp={gas:1,brake:0,steer:0};let t=0;while(t<60&&truck.v.speed*3.6<40){vehStep(truck.v,1/30,inp,JT[G.job.type].acc);t+=1/30}return +t.toFixed(2)};
 /* en dik iniş: retarderin asıl işi */let ji=60,ee=0;for(let a=40;a<NS-60;a+=4){const e=(RY[a]-RY[a+24])/Math.hypot(RS[a+24].x-RS[a].x,RS[a+24].z-RS[a].z);if(e>ee){ee=e;ji=a}}r.inis_egim=+ee.toFixed(3);
 const bos=()=>{const jj=j;j=ji;koy();j=jj;truck.v.speed=60/3.6;const inp={gas:0,brake:0,steer:0};for(let k=0;k<240;k++)vehStep(truck.v,1/30,inp,JT[G.job.type].acc);return truck.v.speed*3.6};
 const yavas=()=>{koy();truck.v.speed=17/3.6;const inp={gas:0,brake:0,steer:0};for(let k=0;k<60;k++)vehStep(truck.v,1/30,inp,JT[G.job.type].acc);return truck.v.speed*3.6};
 SAVE.tir={model:'kervan',yk:{},boya:'kirmizi'};const t1=kalk(),b1=bos(),y1=yavas(),l1=lPerKm();
 SAVE.tir={model:'tulpar',yk:{motor:true,retarder:true},boya:'kirmizi'};const t2=kalk(),b2=bos(),y2=yavas(),l2=lPerKm();
 SAVE.tir={model:'tulpar',yk:{tasarruf:true},boya:'kirmizi'};const l3=lPerKm();
 r.G3={kervan_sn:t1,tulpar_sn:t2,oran:+(t2/t1).toFixed(3)};r.G4={retarsiz:+b1.toFixed(1),retarderli:+b2.toFixed(1),yavas_retarsiz:+y1.toFixed(2),yavas_retarderli:+y2.toFixed(2)};
 r.G5={tulpar:+(l2/l1).toFixed(3),paket:+(l3/l1).toFixed(3)};
 const ew=EXT._garaj?1:0;EXT.yagmur(true);window.__eskiW=null;SAVE.tir={model:'kervan',yk:{},boya:'kirmizi'};const w0=EXT.wet();SAVE.tir.yk.kis=true;const w1=EXT.wet();
 r.G6={garajKurulu:ew,lastiksiz:+w0.toFixed(3),kisLastik:+w1.toFixed(3)};SAVE.tir={model:'kervan',yk:{},boya:'kirmizi'};
 return r}"""
hata=[]
try:
  time.sleep(.8)
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844})
    konsol=[];pg.on('pageerror',lambda e:konsol.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/index.html');pg.wait_for_timeout(1500);pg.evaluate("pickLang('tr')")
    # G7 menü
    pg.evaluate("()=>{SAVE.money=3000000;SAVE.tir=null;SAVE.tab='career';save();state='menu';renderMenu();show('menu')}");pg.wait_for_timeout(400)
    pz=pg.evaluate("()=>document.querySelectorAll('#mBody [data-pz]').length");pg.screenshot(path='/tmp/garaj-pazar.png')
    pg.evaluate("()=>{document.querySelectorAll('#mBody [data-pz]')[1].click()}");pg.wait_for_timeout(200)
    secildi=pg.evaluate("()=>{const e=document.querySelectorAll('#mBody [data-pz]')[1];return e.classList.contains('on')&&+e.dataset.pz===nextSefer()}")
    pg.evaluate("()=>{SAVE.tab='firma';save();renderMenu();document.querySelector('[data-gsub]').click()}");pg.wait_for_timeout(300)
    m0=pg.evaluate("SAVE.money");pg.evaluate("()=>document.querySelector('[data-mod=tulpar]').click()");m1=pg.evaluate("SAVE.money")
    pg.evaluate("()=>document.querySelector('[data-yk=motor]').click()");m2=pg.evaluate("SAVE.money")
    pg.evaluate("()=>document.querySelector('[data-mod=kervan]').click()");m3=pg.evaluate("SAVE.money")
    yk=pg.evaluate("JSON.stringify(SAVE.tir.yk)")
    pg.evaluate("()=>document.querySelector('[data-mod=bozkurt]').click()");pg.evaluate("()=>document.querySelector('[data-boya=lacivert]').click()")
    pg.wait_for_timeout(300);pg.screenshot(path='/tmp/garaj-tir.png',full_page=True)
    G7={'pazar':pz,'secildi':secildi,'tulpar_odeme':m0-m1,'motor_odeme':m1-m2,'kervana_takas':m3-m2,'yuk_sifir':yk=='{}','model':pg.evaluate("SAVE.tir.model"),'boya':pg.evaluate("SAVE.tir.boya")}
    print('G7',G7)
    if pz!=4 or not secildi:hata.append('G7 pazar')
    if G7['tulpar_odeme']!=1600000 or G7['motor_odeme']!=140000 or G7['kervana_takas']!=800000 or not G7['yuk_sifir']:hata.append('G7 para')
    pg.evaluate("()=>{SAVE.tab='free';save();renderMenu()}");pg.evaluate("startGame('free')")
    for _ in range(30):
      pg.wait_for_timeout(1000)
      if pg.evaluate("!!window.TIR_BOYA"):break
    bb=pg.evaluate("()=>window.TIR_BOYA?'#'+TIR_BOYA.color.getHexString():null");print('boya',bb)
    if bb!='#1d3557':hata.append('G7 boya modele islemedi')
    r=pg.evaluate(JS_SUR);print(json.dumps(r,ensure_ascii=False))
    g=r['G1'];
    if g['teklif']!=4 or not g['ilk'] or g['tekrar'] or not g['secOk'] or not g['geri']:hata.append('G1')
    g=r['G2']
    if g['kmin']<.86 or g['kmax']>1.22 or g['yuv'] or not g['donus']:hata.append('G2')
    if r['G3']['oran']>.85:hata.append('G3 guc')
    g=r['G4']
    if g['retarsiz']-g['retarderli']<2.5 or g['yavas_retarderli']<g['yavas_retarsiz']-.05:hata.append('G4 retarder')
    if abs(r['G5']['tulpar']-1.09)>.005 or abs(r['G5']['paket']-1.09*.92)>.005:hata.append('G5')
    g=r['G6']
    if not g['garajKurulu'] or not(g['lastiksiz']<1 and abs((1-g['kisLastik'])-(1-g['lastiksiz'])*.6)<.002):hata.append('G6 '+str(g))
    if konsol:hata.append('konsol:'+konsol[0][:200])
    b.close()
finally:srv.terminate()
print('hata',hata);sys.exit(1 if hata else 0)
