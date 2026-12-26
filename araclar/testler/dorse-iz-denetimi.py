#!/usr/bin/env python3
# Uzayan dorse izi denetimi (Emre, 14 Aralık 2026: kanat dorsesi serpantinde havaya dikiliyordu).
# Her bölgenin en keskin virajlı 900 m'lik kesiminde (264 m önceden yaklaşarak; firkete.js kanadı kaldırır) kanat yükü (56 m dorse) şerit ortasından 30 km/sa sürülür:
#  D1 arka boji her an yolun üstünde (eksenden en çok 6 m), D2 dorse eğimi yol eğiminden fazla değil (|pitch| < 9°),
#  D3 dorse ile tır arasındaki açı sınırı aşmaz (72°), kare atlaması yok (açı hızı < 120°/sn).
import os,sys,json
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'karadeniz,bolu,kapadokya,ege,sivas,hatay').split(',')
SUR=r"""(()=>{let eniyi=0,ei=0;const egr=i=>{const a=RS[i-10],b=RS[i],c=RS[i+10];const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ca=Math.hypot(a.x-c.x,a.z-c.z);const ar=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;return ar<1e-6?1e9:ab*bc*ca/(4*ar)};
 const B=410;for(let i=200;i<NS-B-60;i+=20){if(typeof otoyolda==='function'&&(otoyolda(i-150,30)||otoyolda(i+B,30)))continue;if(CZ&&Math.abs(i-CZ.ci)<B+150)continue;if(GECIT_RI!=null&&Math.abs(i-GECIT_RI)<B+150)continue;let t=0;for(let k=i;k<i+B;k+=5)t+=1/Math.max(15,egr(k));if(t>eniyi){eniyi=t;ei=i}}
 if(window.KORIDOR&&KORIDOR())KORIDOR().on=false;
 phase='drive';G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.kantarOk=true;G.windOk=true;G.strapped=true;G.job.type='kanat';G.chain=true;G.dmg=0;G.mud=false;G.fuel=400;for(const k in CARGO)CARGO[k].visible=false;CARGO.kanat.visible=true;G.lifter=false;G.bl=0;for(let q=0;q<30;q++)trailerExt(1);
 for(const c of TRAF){c.on=false;if(c.g)c.g.visible=false};for(const e of[typeof ESC!=='undefined'?ESC:null,typeof ESC2!=='undefined'?ESC2:null,typeof POL!=='undefined'?POL:null])if(e&&e.g){e.g.visible=false;e.on=false}
 const s0=Math.max(20,ei-120);const v=truck.v;const p0=sideAt(s0,LANE),p1=sideAt(s0+4,LANE);v.x=p0.x;v.z=p0.z;v.h=Math.atan2(-(p1.x-p0.x),-(p1.z-p0.z));v.speed=0;trailer.th=v.h;trailer.iz=null;G.ri=s0;placeVehicles(0);
 const dt=1/30;let t=0,bojiMax=0,pMax=0,yolP=0,aciMax=0,sal=0,onceA=null,durT=0;const ds=ROADLEN/(NS-1);let Rmin=1e9;for(let k=ei;k<ei+B;k+=3)Rmin=Math.min(Rmin,egr(k));
 while(t<260){t+=dt;G.trT=999;const tf=roadF(v);if(tf>ei+B)break;const L=Math.round((7+Math.abs(v.speed))/ds);const tq=Math.min(NS-2,Math.round(tf)+L);const tp=sideAt(tq,LANE);const dx=tp.x-v.x,dz=tp.z-v.z;
  input.left=input.right=0;v.steer=0;if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-dx,-dz),v.h),-dt*.9,dt*.9);input.gas=Math.abs(v.speed)*3.6<28?1:0;input.brake=0;window.__adim(1);
  if(Math.abs(v.speed)<.3)durT+=dt;else durT=0;if(durT>6)break;
  if(t>2&&tf>ei){const LB=trailer.bog.position.z;const bp=new THREE.Vector3();trailer.bog.getWorldPosition(bp);const j=roadF(bp);const o=Math.abs(laneOf(Math.round(j),bp.x,bp.z));bojiMax=Math.max(bojiMax,o);
   const p=Math.abs(trailer.g.rotation.x);pMax=Math.max(pMax,p);const hy=getH(v.x,v.z),hb=getH(bp.x,bp.z);yolP=Math.max(yolP,Math.abs(Math.atan2(hy-hb,LB)));
   const a=angDiff(trailer.th,v.h);aciMax=Math.max(aciMax,Math.abs(a));if(onceA!==null)sal=Math.max(sal,Math.abs(a-onceA)/dt);onceA=a}}
 input.gas=0;return {ei,Rmin:Math.round(Rmin),t:+t.toFixed(1),bitti:roadF(v)>ei+B,boji:+bojiMax.toFixed(2),pitch:+(pMax*57.3).toFixed(1),yolPitch:+(yolP*57.3).toFixed(1),aci:+(aciMax*57.3).toFixed(1),salHiz:+(sal*57.3).toFixed(1)}})()"""
kotu=[];hata=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""(()=>{const cbs=[];let T=0;window.__adim=(n)=>{for(let k=0;k<n;k++){T+=1000/30;const c=cbs.splice(0);for(const f of c)try{f(T)}catch(e){console.error(e)}}};window.requestAnimationFrame=f=>{cbs.push(f);return cbs.length};window.__oto=setInterval(()=>window.__adim(1),40)})()""")
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in REG:
        try:
            pg.evaluate("setInterval(()=>0,1e9)");pg.evaluate("if(!window.__oto)window.__oto=setInterval(()=>window.__adim(1),40)")
            pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500);pg.evaluate("clearInterval(window.__oto);window.__oto=0")
            pg.evaluate("THREE.WebGLRenderer.prototype.render=function(){};try{renderer.render=function(){}}catch(e){};0")# ölçümde çizim gerekmez: ~5 kat hızlı
            s=pg.evaluate(SUR);print(r,s,flush=True)
            if not s['bitti'] or s['boji']>6 or s['pitch']>max(9,s['yolPitch']+2) or s['aci']>72 or s['salHiz']>120: kotu.append((r,s))
        except Exception as e: hata.append((r,str(e)[:200]))
    b.close()
print('sayfa hatası',errs[:3]);print('hata',hata);print('kotu',kotu)
sys.exit(1 if kotu or hata or errs else 0)
