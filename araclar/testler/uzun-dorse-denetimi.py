#!/usr/bin/env python3
# Uzun dorse ve levhalar (26 Aralık 2026). U1: kanat ve kule yükünde gövdenin geçtiği hiçbir levha açık kalmaz. U2: yük inince hepsi geri gelir.
# U4: tır levha direğine önden gelince durur, direk gövdenin arasından geçmez.
# U3: dorsenin çarpma kutusu uzama durumundan bağımsız (tır görünmez engele takılmaz). Kullanım: uzun-dorse-denetimi.py [bölge,bölge]
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'ege,bolu,marmara,karadeniz,kapadokya,sivas,hatay,trakya,canakkale').split(',')
JS=r"""()=>{const U=UZUNDORSE,o={};const yuk=t=>{for(const k in CARGO)CARGO[k].visible=k===t;G.lifter=false;G.bl=0;G.job.type=t||'kanat';phase='drive';for(let q=0;q<30;q++)trailerExt(1)};
yuk(null);const L=U().L;o.levha=L.length;o.bosKapali=L.filter(l=>l.kapali||!l.o.r).length;const ilk=L.map(l=>l.g.visible);
for(const[t,LB]of[['kanat',10.5+TR_EXT],['kule',21.5]]){yuk(t);o[t]=L.filter(l=>l.kapali).length;o[t+'Acik']=L.filter(l=>(l.g.visible||l.o.r>0)&&U().deger(l,LB)).length;katiSifirla2();o[t+'Kutu']=+cevreKutu(trailer.g,false).max.z.toFixed(1)}
yuk(null);o.sonKapali=L.filter((l,i)=>l.g.visible!==ilk[i]||l.o.r!==l.r).length;{const v=truck.v,E={x:v.x,z:v.z,h:v.h},l=L.find(l=>l.g.visible&&l.o.r>0);let gec=0;for(let k=-7;k<=7;k++){const w=k*.22;let vurdu=false;v.h=0;for(let d=12;d>-2;d-=.15){v.x=l.o.x+w;v.z=l.o.z+d+5;truck.g.position.set(v.x,getH(v.x,v.z),v.z);truck.g.rotation.set(0,0,0);truck.g.updateMatrixWorld();trailer.g.visible=false;if(collides(v,v.x,v.z-.15,true).has(true)){vurdu=true;break}}if(!vurdu)gec++}trailer.g.visible=true;Object.assign(v,E);o.levhadanGecen=gec}return o}"""
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for r in REG:
        pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(KOK);pg.wait_for_timeout(700);pg.evaluate("THREE.WebGLRenderer.prototype.render=function(){};pickLang('tr');0")
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(3000);s=pg.evaluate(JS);print(r,s,errs[:2],flush=True)
        if errs or not s['levha'] or s['bosKapali'] or s['kanatAcik'] or s['kuleAcik'] or s['sonKapali'] or s['kanatKutu']>12.9 or s['kuleKutu']>12.9 or s['levhadanGecen']:kotu.append(r)
        pg.close()
    b.close()
print('kotu',kotu);sys.exit(1 if kotu else 0)
