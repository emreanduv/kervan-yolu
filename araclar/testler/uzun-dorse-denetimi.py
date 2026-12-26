#!/usr/bin/env python3
# Uzun dorse ve levhalar (26 Aralık 2026). U1: kanat ve kule yükünde gövdenin geçtiği hiçbir levha açık kalmaz. U2: yük inince hepsi geri gelir.
# U4: tır levha direğine gelince durur, direk gövdenin arasından geçmez: ileride yavaş, 30 kare/sn'de 50 ve 79 km/sa, geride 9 km/sa (60 deneme).
# U3: dorsenin çarpma kutusu uzama durumundan bağımsız (tır görünmez engele takılmaz). Kullanım: uzun-dorse-denetimi.py [bölge,bölge]
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'ege,bolu,marmara,karadeniz,kapadokya,sivas,hatay,trakya,canakkale').split(',')
JS=r"""()=>{const U=UZUNDORSE,o={};const yuk=t=>{for(const k in CARGO)CARGO[k].visible=k===t;G.lifter=false;G.bl=0;G.job.type=t||'kanat';phase='drive';for(let q=0;q<30;q++)trailerExt(1)};
yuk(null);const L=U().L;o.levha=L.length;o.bosKapali=L.filter(l=>l.kapali||!l.o.r).length;const ilk=L.map(l=>l.g.visible);
for(const[t,LB]of[['kanat',10.5+TR_EXT],['kule',21.5]]){yuk(t);o[t]=L.filter(l=>l.kapali).length;o[t+'Acik']=L.filter(l=>(l.g.visible||l.o.r>0)&&U().deger(l,LB)).length;katiSifirla2();o[t+'Kutu']=+cevreKutu(trailer.g,false).max.z.toFixed(1)}
yuk(null);o.sonKapali=L.filter((l,i)=>l.g.visible!==ilk[i]||l.o.r!==l.r).length;{const v=truck.v,E={x:v.x,z:v.z,h:v.h},l=L.find(l=>l.g.visible&&l.o.r>0);let gec=0;const T=trailer.g.position.clone(),TR=trailer.g.rotation.clone();
for(const[adim,geri]of[[.15,0],[.46,0],[.73,0],[.083,1]])for(let k=-7;k<=7;k++){const w=k*.17;let vurdu=false;v.h=0;for(let d=12;d>-2;d-=adim){const z=geri?l.o.z-12.8-d-8:l.o.z+d+5;v.x=l.o.x+w;v.z=z;truck.g.position.set(v.x,getH(v.x,z),z);truck.g.rotation.set(0,0,0);truck.g.updateMatrixWorld();trailer.g.visible=!!geri;if(geri){trailer.g.position.set(v.x,getH(v.x,z+8),z+8);trailer.g.rotation.set(0,0,0);trailer.g.updateMatrixWorld()}
if(collides(v,v.x,v.z+(geri?adim:-adim),true).has(true)){vurdu=true;break}}if(!vurdu)gec++}trailer.g.position.copy(T);trailer.g.rotation.copy(TR);trailer.g.visible=true;Object.assign(v,E);o.levhadanGecen=gec}return o}"""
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
