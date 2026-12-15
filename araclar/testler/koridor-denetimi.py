# Kar koridoru ve yoğun sis denetimi (14 Aralık 2026).
# Kar koridoru (sivas, karadeniz, kapadokya, bolu): her bölgede kurulur ya da neden kurulmadığı yazılır.
#  K1 ortadan sürülen tır duvara değmez, takılmaz, koridoru 30 km/sa sınırla geçer.
#  K2 sağ şeritten (eksen +2,6 m) sürülen tır duvara sürtünür: yavaşlar, hasar en çok %10, kabin içeri itilir, takılmaz, koridordan çıkar.
#  K3 kanatla (en uzun yük) ortadan geçiş: takılma yok, hasar en çok %10.
#  K4 karşıdan gelen araç koridora girmez: öbür uçtaki durma çizgisinde bekler, tır çıkınca yoluna devam eder.
#  K5 duvar yüzü yol ekseninden 3,4 m'den yakın değil; duvarlar geçirgen (katı dünyaya girmez).
# Yoğun sis (karadeniz, bolu): S1 sis kesiminde görüş (fog.far) 160 m'nin altına iner, S2 çıkınca eski değerine döner, S3 sis şeritleri yoldan ≥50 m uzakta.
# Kareler: /tmp/koridor/<bölge>-*.png (390x844 telefon ölçüsü).
import os,sys,json
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
os.makedirs('/tmp/koridor',exist_ok=True)
KREG=(sys.argv[1] if len(sys.argv)>1 else 'sivas,karadeniz,kapadokya,bolu').split(',')
SUR=r"""(async([tip,hof,ileri])=>{const K=KORIDOR();K.on=true;K.root.visible=true;K.uyari=0;K.dmg=0;K.sur=0;K.bekle=0;K.say=null;let Rmin=1e9;for(let i=K.i0;i<K.i1;i+=2){const a=RS[i-10],b=RS[i],c=RS[i+10];const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ca=Math.hypot(a.x-c.x,a.z-c.z);const ar=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;if(ar>1e-6)Rmin=Math.min(Rmin,ab*bc*ca/(4*ar))}
 phase='drive';G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.kantarOk=true;G.windOk=true;G.strapped=true;G.job.type=tip;G.chain=true;G.dmg=0;G.mud=false;if(G.fuel!=null)G.fuel=400;for(const k in CARGO)CARGO[k].visible=false;if(CARGO[tip])CARGO[tip].visible=true;for(let q=0;q<30;q++)trailerExt&&trailerExt(1);
 for(const c of TRAF){c.on=false;if(c.g)c.g.visible=false}
 const v=truck.v;const s0=K.i0-60;const p0=sideAt(s0,LANE),p1=sideAt(s0+4,LANE);v.x=p0.x;v.z=p0.z;v.h=Math.atan2(-(p1.x-p0.x),-(p1.z-p0.z));v.speed=0;trailer.th=v.h;G.ri=s0;placeVehicles(0);
 const dt=1/30;let t=0,maxV=0,minIc=99,durT=0,durMax=0,ofsMin=99;const ds=ROADLEN/(NS-1);
 while(t<150){t+=dt;const tf=roadF(v);if(tf>K.i1+60)break;const L=Math.round((7+Math.abs(v.speed))/ds);const tq=Math.min(NS-2,Math.round(tf)+L);const tp=sideAt(tq,tq>K.i0-15&&tq<K.i1+12?hof:LANE);const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const dx=tp.x-v.x,dz=tp.z-v.z;const e=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);
  input.left=input.right=0;v.steer=0;if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-dx,-dz),v.h),-dt*.9,dt*.9);const kmh=Math.abs(v.speed)*3.6;input.gas=kmh<ileri?1:0;input.brake=kmh>ileri+4?1:0;window.__adim(1);
  if(tf>K.i0&&tf<K.i1){maxV=Math.max(maxV,kmh);const o=Math.abs(laneOf(Math.round(tf),v.x,v.z));ofsMin=Math.min(ofsMin,o)}if(kmh<1)durT+=dt;else durT=0;durMax=Math.max(durMax,durT)}
 input.gas=0;input.left=input.right=0;return {gecti:roadF(v)>K.i1+20,t:+t.toFixed(1),sur:+K.sur.toFixed(2),dmg:+G.dmg.toFixed(2),maxV:Math.round(maxV),durMax:+durMax.toFixed(1),lim:curLimit(),say:K.say,Rmin:Math.round(Rmin)}})"""
KARSI=r"""(async()=>{const K=KORIDOR();K.on=true;K.root.visible=true;phase='drive';G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.kantarOk=true;G.windOk=true;G.strapped=true;G.job.type='konteyner';G.chain=true;
 for(const c of TRAF){c.on=false;if(c.g)c.g.visible=false}
 const v=truck.v;const s0=K.i0-80;const p0=sideAt(s0,LANE),p1=sideAt(s0+4,LANE);v.x=p0.x;v.z=p0.z;v.h=Math.atan2(-(p1.x-p0.x),-(p1.z-p0.z));v.speed=0;trailer.th=v.h;G.ri=s0;G.trSgn=1;placeVehicles(0);
 const c=TRAF[0];c.on=true;c.i=K.i1+110;c.dir=-1;c.ayni=0;c.cift=0;c.off=-LANE;c.spd=c.spd0||12;c.cur=c.spd;c.brake=false;c.yield=false;c.crashT=0;c.hit=0;c.offV=0;c.g.visible=true;G.trT=999;
 const dt=1/30;let t=0,minI=1e9,icinde=false,tc=-1,bas=0,son=0;const ds=ROADLEN/(NS-1);
 while(t<220){t+=dt;G.trT=999;const tf=roadF(v);const L=Math.round((7+Math.abs(v.speed))/ds);const tq=Math.min(NS-2,Math.round(tf)+L);const tp=sideAt(tq,tq>K.i0-15&&tq<K.i1+12?0:LANE);const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const dx=tp.x-v.x,dz=tp.z-v.z;const e=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);
  input.left=input.right=0;v.steer=0;if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-dx,-dz),v.h),-dt*.9,dt*.9);const kmh=Math.abs(v.speed)*3.6;input.gas=kmh<22?1:0;input.brake=0;window.__adim(1);
  if(tc<0&&!c.on){c.on=true;c.g.visible=true}minI=Math.min(minI,c.i);if(tf<K.i1+20&&tf>K.i0-10&&c.i<K.i1+8)icinde=true;if(tf>K.i1+50&&tc<0){tc=t;bas=c.i}if(tc>0&&c.on)son=c.i;if(tc>0&&t-tc>6)break}
 input.gas=0;input.left=input.right=0;return {durma:K.i1+40,minI:+minI.toFixed(1),icinde,bas:+bas.toFixed(1),yurudu:+((bas-son)*ROADLEN/(NS-1)).toFixed(1)}})"""
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""(()=>{const cbs=[];let T=0;window.__adim=(n)=>{for(let k=0;k<n;k++){T+=1000/30;const c=cbs.splice(0);for(const f of c)try{f(T)}catch(e){console.error(e)}}};window.requestAnimationFrame=f=>{cbs.push(f);return cbs.length};window.__oto=setInterval(()=>window.__adim(1),40)})()""")
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in KREG:
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500);pg.evaluate("clearInterval(window.__oto)")
        k=pg.evaluate("(()=>{const K=KORIDOR();if(!K)return null;const ds=ROADLEN/(NS-1);let wmin=99;for(let i=K.i0+14;i<K.i1-14;i++)wmin=Math.min(wmin,K.Wi[i]);let gec=true;K.root.traverse(o=>{if(o.isMesh&&o.userData.karDuvari&&!o.userData.gecirgen)gec=false});return {i0:K.i0,boy:Math.round((K.i1-K.i0)*ds),wmin:+wmin.toFixed(2),gec,snow:RG().snowLine,ry:+RY[K.i0].toFixed(0)}})()")
        print(r,'koridor',k)
        if not k: kotu.append((r,'koridor kurulmadı'));pg.evaluate("window.__oto=setInterval(()=>window.__adim(1),40);toMenu()");pg.wait_for_timeout(300);continue
        if k['wmin']<3.35 or not k['gec']: kotu.append((r,'K5',k))
        a=pg.evaluate(SUR,['konteyner',0,28]);print(' K1 orta',a)
        if not a['gecti'] or a['sur']>0 or a['durMax']>3: kotu.append((r,'K1',a))
        pg.evaluate("(()=>{const K=KORIDOR();const i=Math.round((K.i0+K.i1)/2);const p=sideAt(i-10,0),q=sideAt(i+6,0);const v=truck.v;v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));trailer.th=v.h;G.ri=i-10;placeVehicles(0);camMode=0;$('docs').classList.remove('on');for(let k=0;k<20;k++)window.__adim(1)})()");pg.screenshot(path=f'/tmp/koridor/{r}-ic.png')
        a=pg.evaluate(SUR,['konteyner',2.6,28]);print(' K2 sag',a)
        if not a['gecti'] or a['sur']<=0 or a['dmg']>10.01 or a['durMax']>3: kotu.append((r,'K2',a))
        a=pg.evaluate(SUR,['kanat',0,24]);print(' K3 kanat',a)
        if not a['gecti'] or a['dmg']>10.01 or a['durMax']>3: kotu.append((r,'K3',a))
        a=pg.evaluate(KARSI);print(' K4 karşı',a)
        if a['icinde'] or a['minI']<a['durma']-1.5 and a['yurudu']<=0 or a['yurudu']<3: kotu.append((r,'K4',a))
        pg.evaluate("window.__oto=setInterval(()=>window.__adim(1),40);toMenu()");pg.wait_for_timeout(300)
    for r in ['karadeniz','bolu']:
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500);pg.evaluate("clearInterval(window.__oto)")
        s=pg.evaluate("""(()=>{const o=YOGUN_SIS();const S=o.S;if(!S||!S.y)return null;S.on=true;phase='drive';const f0=scene.fog.far;const v=truck.v;const put=i=>{const p=sideAt(i,LANE),q=sideAt(i+4,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;G.ri=i;placeVehicles(0)};
          put(Math.round((S.y.i0+S.y.i1)/2));for(let k=0;k<200;k++)window.__adim(1);const fi=scene.fog.far;window.__tabf=YOGUN_SIS().TAB.f;let uz=1e9;for(const p of S.P){if(p.i<0)continue;uz=Math.min(uz,Math.abs(laneOf(p.i,p.x,p.z)))}
          return {f0:Math.round(f0),fi:Math.round(fi),uz:Math.round(uz),i0:S.y.i0}})()""")
        print(r,'sis',s)
        if not s: kotu.append((r,'sis kurulmadı'));continue
        camr=pg.evaluate("camMode=0;$('docs').classList.remove('on');for(let k=0;k<10;k++)window.__adim(1);1");pg.screenshot(path=f'/tmp/koridor/{r}-sis.png')
        e=pg.evaluate("""(()=>{const S=YOGUN_SIS().S;const v=truck.v;const i=Math.max(5,S.y.i0-900);const p=sideAt(i,LANE),q=sideAt(i+4,LANE);v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));G.ri=i;placeVehicles(0);for(let k=0;k<300;k++)window.__adim(1);return [Math.round(scene.fog.far),Math.round(YOGUN_SIS().TAB.f),YOGUN_SIS().K]})()""")
        print(' çıkış far',e)
        if s['fi']>160: kotu.append((r,'S1',s))
        if abs(e[0]-e[1])>e[1]*.02 or e[2]>0: kotu.append((r,'S2',e))
        if s['uz']<50: kotu.append((r,'S3',s))
        pg.screenshot(path=f'/tmp/koridor/{r}-acik.png')
        pg.evaluate("window.__oto=setInterval(()=>window.__adim(1),40);toMenu()");pg.wait_for_timeout(300)
    print('hata',errs[:3]);print('kotu',kotu)
raise SystemExit(1 if kotu or errs else 0)
