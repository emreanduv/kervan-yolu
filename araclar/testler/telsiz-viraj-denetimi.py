#!/usr/bin/env python3
"""Telsiz viraj denetimi (26 Aralık 2026): keskin virajın yalnız başı görünürken sıradan "viraj" deniyor, "dar viraj" hiç gelmiyordu.
Ağır yükle rota iki yöne 40 km/sa ile taranır (konum elle verilir, telsiz sahte saatle). Dar viraj: 60 m içinde 72°'den çok dönüş.
Beklenen: önünde 500 m'de başka viraj anonsu gerektiren yer olmayan her dar viraj için 60 m'den uzakta, kümenin ilk keskin yerine en çok 490 m kala "dar viraj" denir; olmayan yere denmez.
Kullanım: python3 araclar/testler/telsiz-viraj-denetimi.py [bölge,bölge] (www: WWW=...)"""
import sys,os
from playwright.sync_api import sync_playwright
KOK=os.path.abspath(os.environ.get('WWW') or os.path.join(os.path.dirname(__file__),'..','..','www'))
BOL=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',');hata=[]
JS="""()=>{const ds=ROADLEN/(NS-1),yn=(i,s)=>{const a=RS[i],b=RS[Math.max(0,Math.min(NS-1,i+s*3))];return Math.atan2(b.x-a.x,b.z-a.z)},dA=(x,y)=>{let d=x-y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d)};
 const o={dar:0,sakin:0,anonsVar:0,kacan:[],bos:[],karis:0};G.pst='yolda';G.job.type='nasel';phase='drive';state='play';G.wind=0;G.rain=false;ESC.g.visible=true;for(const c of TRAF){c.on=false}window.__telsizTest=1;SAVE.telsiz=true;truck.v.speed=40/3.6;const RY0=RY;
 for(const s of[1,-1]){const don=new Float32Array(NS);for(let i=5;i<NS-5;i++){for(const m of[20,40,60]){const k=i+s*Math.round(m/ds);if(k>4&&k<NS-5)don[i]=Math.max(don[i],dA(yn(k,s),yn(i,s)))}}
  const T0=[];/* tepeler: 200 m içindeki en keskin yer */for(let i=5;i<NS-5;i++){if(don[i]<=.6)continue;const r=Math.round(200/ds);let tep=true;for(let k=Math.max(0,i-r);k<=Math.min(NS-1,i+r);k++)if(don[k]>don[i]||(don[k]===don[i]&&k<i)){tep=false;break}if(tep)T0.push(i)}
  {const d=TELSIZ.durum().durum;d.vir=-1e9;d.virDar=false}/* öbür yön yeni sefer sayılır */window.__telsizKayit=[];window.__telsizSaat=(window.__telsizSaat||0)+1e5;RY=new Float32Array(NS);/* yokuş anonsu araya girmesin */
  for(let k=0;k<(NS-140)*2;k++){const i=s>0?70+(k>>1):NS-71-(k>>1);const a=RS[i-1],b=RS[i+1];truck.v.x=RS[i].x;truck.v.z=RS[i].z;truck.v.h=Math.atan2(-(b.x-a.x)*s,-(b.z-a.z)*s);G.ri=i;window.__telsizSaat+=ds/2/(40/3.6);TELSIZ.adim()}
  RY=RY0;const K=window.__telsizKayit.filter(q=>q[0]==='darviraj'||q[0]==='viraj');const D=K.filter(q=>q[0]==='darviraj');o.anonsVar+=D.length;
  const L=T0.filter(i=>i>250&&i<NS-250);for(const i of L){if(don[i]<=1.3)continue;o.dar++;const once=T0.some(j=>j!==i&&(i-j)*s>0&&(i-j)*s*ds<700);if(once)continue;o.sakin++;/* kümenin ilk keskin yeri: aralarında 200 m'den az olan keskin yerler tek anonsla geçilir */let ilk=i;for(let k=i,m=0;m<200&&k>4&&k<NS-5;k-=s){if(don[k]>1.25){ilk=k;m=0}else m+=ds}if(!D.some(q=>(i-q[1])*s*ds>60&&(ilk-q[1])*s*ds<490))o.kacan.push([s,i,+don[i].toFixed(2),K.filter(q=>Math.abs(q[1]-i)*ds<500).map(q=>q[0]+q[1]).join()])}
  for(const q of D){let en=0;for(let m=60;m<=510;m+=2){const k=q[1]+s*Math.round(m/ds);if(k>0&&k<NS)en=Math.max(en,don[k])}if(en<1.2)o.bos.push([s,q[1],+en.toFixed(2)])}}
 return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:hata.append(str(e)))
  pg.goto('file://'+KOK+'/index.html');pg.wait_for_timeout(900)
  pg.evaluate("pickLang('tr')")
  for r in BOL:
    pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(8000)
    s=pg.evaluate(JS);print(r,s,flush=True)
    if s['kacan']:hata.append(f"{r} dar viraj denmedi {len(s['kacan'])}/{s['sakin']}")
    if s['bos']:hata.append(f"{r} boş dar viraj anonsu {s['bos']}")
  b.close()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata[:20]);sys.exit(1 if hata else 0)
