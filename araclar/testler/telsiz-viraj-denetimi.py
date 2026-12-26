"""Telsizin viraj anonsu (27 Aralık 2026). Kural: dar viraj her zaman "dar viraj" diye söylenir; öteki viraj en az 150 m önceden söylenir, yetişmiyorsa hiç söylenmez.
Tır rotada iki yöne 30, 50 ve 80 km/sa ile taşınır; arada başka anonslar da telsizi doldurur. Anonslar yolun ayrıca ölçülen virajlarıyla karşılaştırılır.
Kullanım: python3 araclar/testler/telsiz-viraj-denetimi.py [marmara,ege,...]"""
import os,sys
from playwright.sync_api import sync_playwright
BOL=sys.argv[1].split(',') if len(sys.argv)>1 else ['marmara','ege','sivas','trakya','hatay','karadeniz','canakkale','kapadokya','bolu']
JS="""([s,kmh])=>{
 const ds=ROADLEN/(NS-1),n=Math.max(2,Math.round(60/ds)),C=(i)=>Math.max(0,Math.min(NS-1,i));
 const aci=i=>{const a=RS[C(i)],b=RS[C(i+s*3)];return Math.atan2(b.x-a.x,b.z-a.z)},fark=d=>Math.abs(Math.atan2(Math.sin(d),Math.cos(d))),don=k=>fark(aci(k+s*n)-aci(k));
 // öteki anonsların nedenleri kalkar; telsizi biz doldururuz. G yenilenince telsiz de sıfırdan başlar
 G=Object.assign({},G);window.__telsizTest=1;window.__telsizKayit=[];window.__telsizSaat=0;G.rain=false;G.pst='yolda';state='play';phase='drive';truck.v.speed=kmh/3.6;curLimit=()=>200;window.GECIT_RI=()=>null;for(const c of TRAF)c.on=false;
 ESC.g.visible=true;const ry=RY.slice();for(let i=0;i<RY.length;i++)RY[i]=0;
 const ilk=s>0?4:NS-5,son=s>0?NS-5:4,uz=(son-ilk)*s*ds,dolgu=['hiz','yokus','karsi','inis','gecit'];let dn=0,dt=11;
 for(let m=0;m<uz;m+=kmh/3.6*.25){const i=ilk+s*Math.round(m/ds);G.ri=i;G.tlzT=dn%2?5:0;truck.v.x=RS[i].x;truck.v.z=RS[i].z;truck.v.h=Math.atan2(-(RS[i+s].x-RS[i].x),-(RS[i+s].z-RS[i].z));window.__telsizSaat+=.25;
  if(__telsizSaat>dt){TELSIZ.cal(dolgu[dn++%5],true);dt+=23}TELSIZ.adim()}
 for(let i=0;i<RY.length;i++)RY[i]=ry[i];
 const ses=window.__telsizKayit.filter(a=>a[0]==='viraj'||a[0]==='darviraj').map(a=>[a[0],a[1]*s*ds]);
 const vir=[];let v=null;for(let k=ilk;(son-k)*s>=0;k+=s){const d=don(k),m=k*s*ds;if(s>0?k>NS-3-n:k<3+n){v=null;continue}if(d>.7){if(!v)vir.push(v={a:m,b:m,en:0,p:m});v.b=m;if(d>v.en){v.en=d;v.p=m}}else v=null}
 let sus=0,darSus=0,gec=0,yersiz=0,dar=0;const yer=[];
 for(const x of vir){const D=x.en>1.25,o=ses.filter(a=>a[1]<=x.p&&x.a-a[1]<=545);dar+=D;
  if(D&&!o.some(a=>a[0]==='darviraj')){darSus++;yer.push('dar sustu '+Math.round(Math.abs(x.a))+' m, '+Math.round(x.en*57.3)+'°')}else if(!o.length)sus++}
 for(const a of ses){const x=vir.find(x=>x.b>=a[1]);if(!x||x.a-a[1]>340)yersiz++;else if(a[0]==='viraj'&&!vir.some(y=>y.a-a[1]>=145&&y.a-a[1]<=340)){gec++;yer.push('geç '+Math.round(Math.abs(a[1]))+' m')}}
 return{viraj:vir.length,dar,anons:ses.length,darSus,gec,yersiz,siradanSus:sus,yer,oteki:window.__telsizKayit.length-ses.length}}"""
hata=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844})
  pg.on('pageerror',lambda e:hata.append('sayfa hatası '+str(e)[:120]))
  pg.goto('file://'+os.path.abspath('www/index.html'));pg.wait_for_timeout(1200);pg.evaluate("pickLang('tr')");pg.evaluate("startGame('free')");pg.wait_for_timeout(3000)
  for reg in BOL:
    n=pg.evaluate("r=>{for(let n=1;n<3000;n++){let j;try{j=sefer(n)}catch(e){continue}if(j&&j.reg===r&&HEAVY.includes(j.type)&&j.type!=='acil')return n}return null}",reg)
    if n is None:print(reg,'ağır yüklü sefer yok');continue
    pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(4000)
    for yon in (1,-1):
      for kmh in (30,50,80):
        r=pg.evaluate(JS,[yon,kmh]);ad=f"{reg} {'gidiş' if yon>0 else 'dönüş'} {kmh} km/sa";print(ad,r,flush=True)
        if r['darSus'] or r['gec'] or r['yersiz']:hata.append(f"{ad}: {r['darSus']} dar sustu, {r['gec']} geç, {r['yersiz']} yersiz")
        if not r['anons'] and r['viraj']:hata.append(ad+' hiç anons yok')
  b.close()
print('hata',len(hata),*hata,sep='\n');sys.exit(1 if hata else 0)
