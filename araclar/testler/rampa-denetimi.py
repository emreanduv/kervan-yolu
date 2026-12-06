# Rampa denetimi (TAKILMA YOK kuralı): hiçbir bölgede, en ağır yükle (nasel), tır kalıcı olarak takılmaz.
# 1) Yolun en dik yerinde (karlıysa zincirli) gaza basılınca 12 saniyede en az 8 m ilerler.
# 2) Yağmurlu seferde saha yolunun çamurunda: ya ilerler ya da 6 saniye içinde "Dozer çağır" düğmesi çıkar (kurtarma yazısı onu örtmez).
# 3) Zorunlu durağı (geri manevra halkası) geçip duran tır kilitlenmez: durduğu yerde manevra düğmesi çıkar, kurtarma yazısı onu örtmez.
# 4) Aynı yerde ikinci kez "Aracı yola çıkar" gerekirse çekici tırı en az 60 m ileri çeker.
# 5) Gerçek rotanın tamamı (Emre, 28 Kasım 2026: "hiçbir rampada Çaykara'daki gibi kalmayalım"): her bölgede nasel ve kanatla yükleme yönünde
#    (limandan sahaya) ve dönüş yönünde (sahadan limana) bütün yol, iki ayaklı bölgelerde bağlantı yolu dahil, sürücü gibi sürülür (direksiyon şeridi
#    izler, virajda yavaşlar, yokuşta gaz hep basılı; çıkan her iş düğmesine basar). Tır hiçbir yerde geri kaymaz, kalıcı durmaz, kurtarma istemez;
#    gaz basılıyken yokuşta en az 5 km/sa gider. Cep yolları ve saha girişi de aynı sürüşle. 6) Bütün yük tipleriyle, iki yönde de en dik 12 yokuşun
#    dibinden duran tır gaza basar: hiç geri kaymaz, sürünme vitesine oturunca (8. saniyeden sonra) en az 5 km/sa. En dik gerçek eğimler ve hızları yazılır.
#    Etüt engelleri burada önceden açılır (onların düğmesi etut kuralının işi); kar bölgesinde zincir takılıdır; yakıt dolu.
# Kaynak: Emre, 28 Kasım 2026, Karadeniz saha rampasında yağmurlu nasel seferi kaldı.
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
KUR="""(async([i0,mud,chain])=>{phase='drive';G.pst='yolda';G.strapped=true;G.job.type='nasel';G.chain=chain;G.mud=mud;G.dozT=null;G.mudS=0;G.stuckT=0;G.manOk=true;setAct(null);
 const v=truck.v;v.x=RS[i0].x;v.z=RS[i0].z;rescue();G.rsc=null;window.__adim(5);const s0=roadIdx(v);clearInterval(window.__oto);input.gas=1;let doz=false;
 for(let k=0;k<24;k++){window.__adim(15);if(actFn&&actFn.dozer)doz=true}input.gas=0;window.__oto=setInterval(()=>window.__adim(1),40);const s1=roadIdx(v);return [(s1-s0)*ROADLEN/(NS-1),doz,+(v.slope||0).toFixed(3)]})"""
SUR=r"""(async([tip,yonP,maxs,yolA])=>{const uyu=ms=>new Promise(r=>setTimeout(r,ms));let nn=0;const dt=1/20;clearInterval(window.__oto);
 phase='drive';G.pst='yolda';G.strapped=true;G.job.type=tip;G.docs=true;/* kantar cebi ayrı sürülür (cep yolu) */G.kantarOk=yonP.indexOf('cep')!==0;G.gumruk=true;G.gateOk=true;G.windOk=true;G.job.windHold=0;G.mud=false;G.chain=!!RG().snow;G.dmg=0;
 if(window.ETUT){ETUT.EN().forEach(o=>o.acil=1);try{ETUT.gorsel()}catch(e){}}for(const k in CARGO)CARGO[k].visible=false;if(CARGO[tip])CARGO[tip].visible=true;for(let q=0;q<30;q++)trailerExt(1);
 /* yol: [[x,z],...] sürüş yönünde */const P=yolA.map(a=>({x:a[0],z:a[1]}));let v=truck.v;const p0=P[2],p1=P[5];v.x=p0.x;v.z=p0.z;v.h=Math.atan2(-(p1.x-p0.x),-(p1.z-p0.z));v.speed=0;trailer.th=v.h;placeVehicles(0);
 /* karşı trafik bu denetimin konusu değil: araçlar kapatılır, yenisi doğmaz; eskort ve polis oyundaki gibi (trafficStep) yürür */for(const c of TRAF){c.on=false;if(c.g)c.g.visible=false}/* dönüşte (sahadan limana) eskort düzeni yükleme yönü için kurulu: kenara alınır */const EGd=yonP==='dönüş'?[typeof ESC!=='undefined'&&ESC,typeof ESC2!=='undefined'&&ESC2,typeof POL!=='undefined'&&POL].filter(e=>e&&e.g):[];for(const e of EGd){e.g.visible=false;e.g.userData.__x=e.g.position.x;e.g.position.x+=1e6}
 const inp={gas:0,brake:0,left:0,right:0};const A=[],BT={};let buz=0,bek=-1,t=0,pi=2,geri=0,dur=0,durMax=0,son=-99,bt=-99,kur=0,onceH=0,sek=-99;const carp=[];const E=new Map();let enDik=[0,0,0];
 while(t<maxs){t+=dt;G.t+=dt;v=truck.v;if(G.fuel!=null)G.fuel=Math.max(G.fuel,400);
  /* otoyol aktarma ekranı (iki ayaklı bölge, gişe): sürücü gibi "devam"a basar, tır gişenin öbür yanına geçer */
  if(state==='otoyol'){const ob=document.getElementById('otyB');let k=0;while(state==='otoyol'&&k++<60){await uyu(120);window.__adim&&window.__adim(1);if(ob&&!ob.disabled){BT.otoyol=(BT.otoyol||0)+1;ob.onclick()}}son=t;continue}
  let bd=1e18;for(let q=Math.max(0,pi-10);q<Math.min(P.length,pi+40);q++){const d=(P[q].x-v.x)**2+(P[q].z-v.z)**2;if(d<bd){bd=d;pi=q}}if(bd>900)for(let q=0;q<P.length;q+=2){const d=(P[q].x-v.x)**2+(P[q].z-v.z)**2;if(d<bd){bd=d;pi=q}}const cepY=yonP.indexOf('cep')===0;if(pi>=P.length-4){if(!cepY)break;if(bek<0)bek=t;if(t-bek>12)break}
  const L=Math.max(3,Math.round((6+Math.abs(v.speed)*1.1)/2.2));const tp=P[Math.min(P.length-1,pi+L)];const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const dx=tp.x-v.x,dz=tp.z-v.z;const q0=P[pi],q1=P[Math.min(P.length-1,pi+1)];const sx=q1.x-q0.x,sz=q1.z-q0.z,sl=Math.hypot(sx,sz)||1;const ct=((v.x-q0.x)*sz-(v.z-q0.z)*sx)/sl;const e=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);/* direksiyon bu denetimin konusu değil: tır şeridi tam izler (burun ileri bakış noktasına), boylamasına fizik oyunun kendisi */inp.left=inp.right=0;v.steer=0;if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-dx,-dz),v.h),-dt*.9,dt*.9);
  let k=0;for(let j=1;j<10;j++){const a=P[Math.min(P.length-1,pi+j*3)],b=P[Math.min(P.length-1,pi+j*3+3)],c=P[Math.min(P.length-1,pi+j*3+6)];k=Math.max(k,Math.abs(angDiff(Math.atan2(c.x-b.x,c.z-b.z),Math.atan2(b.x-a.x,b.z-a.z))))}
  let hedef=clamp(9-k*25,2.5,9);if(cepY){let kal=0;for(let q=pi;q<P.length-1;q++)kal+=Math.hypot(P[q+1].x-P[q].x,P[q+1].z-P[q].z);hedef=Math.min(hedef,Math.max(0,(kal-3)/5));if(bek>=0)hedef=0}const yok=(v.slope||0)>.015;inp.gas=v.speed<hedef?1:0;inp.brake=v.speed>hedef+1.5?1:0;
  /* öndeki eskort ve polisle arayı korur (sürücü gibi) */for(const e of[typeof ESC!=='undefined'&&ESC,typeof POL!=='undefined'&&POL]){if(!e||!e.g||!e.g.visible)continue;const ex=e.g.position.x-v.x,ez=e.g.position.z-v.z,ileri=ex*fx+ez*fz,yan=Math.abs(ex*fz-ez*fx);if(ileri>0&&ileri<45&&yan<4.5){const hz=Math.max(0,(ileri-16)/3);if(v.speed>hz){inp.gas=0;inp.brake=v.speed>hz+.3?1:0}}}
  /* hemzemin geçit kapanıyorsa sürücü gibi dur çizgisinde bekle */{const gi=window.GECIT&&GECIT();if(gi!=null){const ri=roadIdx(v),sg=yonP==='dönüş'?-1:1,ka=(gi-ri)*sg*ROADLEN/(NS-1);if(ka>0&&ka<90){inp.gas=ka>24&&v.speed<2?1:0;inp.brake=ka<=24||v.speed>2?1:0;son=t;hedef=0}}}Object.assign(input,inp);
  windStep(dt);G.trT=1e9;if(!EGd.length)try{trafficStep(dt)}catch(er){}vehStep(v,dt,inp,JT[tip].acc);try{driveLogic(dt)}catch(er){A.push('hata '+er)}placeVehicles(dt);if(window.EXT)EXT.step(dt,true);
  if(Math.abs(v.speed)<.3){son=t;dur+=dt;durMax=Math.max(durMax,dur);if(dur>1)await uyu(20)}else dur=0;if(++nn%400===0)await uyu(0);
  if(typeof actFn==='function'&&Math.abs(v.speed)<.5&&t-bt>1.5){const lb=(document.getElementById('act')||{textContent:''}).textContent;const yolaC=/YOLA|ROAD/.test(lb);
   if(!yolaC||(dur>8&&hedef>0)){bt=t;BT[lb]=(BT[lb]||0)+1;if(yolaC){kur++;A.push('kurtarma i='+pi+' eğim='+((v.slope||0)*100).toFixed(1)+'% engel '+JSON.stringify([...collides(v,v.x-Math.sin(v.h)*.4,v.z-Math.cos(v.h)*.4,true)].slice(0,2).map(q=>{const o=q.o||q;let a=[];for(let r=o;r;r=r.parent){if(r.userData&&Object.keys(r.userData).length)a.push(Object.keys(r.userData).join('+'))}const B=new THREE.Box3().setFromObject(o);const c=B.getCenter(new THREE.Vector3());return [o.name||o.type,o.geometry&&o.geometry.type,a.slice(0,2),B.getSize(new THREE.Vector3()).toArray().map(x=>+x.toFixed(1)),+getRD(c.x,c.z).toFixed(1),+Math.min(...P.slice(Math.max(0,pi-30),pi+30).map(p=>Math.hypot(p.x-c.x,p.z-c.z))).toFixed(1),+Math.hypot(v.x-c.x,v.z-c.z).toFixed(1),+getRD(v.x,v.z).toFixed(1),o.parent&&o.parent.children.length,o.material&&o.material.color&&o.material.color.getHexString()]})))}try{actFn()}catch(er){A.push('düğme hata '+er)}}}
  /* çarpışma geri tepmesi (katı cisim kuralı) geri kayma değildir: hız bir karede tersine döner */if(v.speed<-.05&&onceH-v.speed>.5){if(t-sek>2){carp.push('i='+pi+' '+((document.getElementById('toast')||{}).textContent||'').slice(0,40))}sek=t}onceH=v.speed;
  if(inp.gas&&v.speed<-.3&&t-sek>4){geri++;if(geri<4)A.push('geri kaydı i='+pi+' eğim='+((v.slope||0)*100).toFixed(1)+'% hız='+v.speed.toFixed(2)+' yol='+getRD(v.x,v.z).toFixed(1)+' '+((document.getElementById('toast')||{}).textContent||'').slice(0,60))}
  if(v.ice)buz++;/* buz (zincirsiz) kendi kuralıyla: hız sayımına girmez */if(inp.gas&&yok&&!v.ice&&hedef>=2&&typeof actFn!=='function'&&t-bt>8&&t-son>8&&t-sek>4){const key=Math.round(v.slope*100);const o=E.get(key);if(o==null||v.speed<o)E.set(key,v.speed);if(v.slope>enDik[0])enDik=[v.slope,v.speed,pi]}
  if(phase!=='drive'){A.push('faz '+phase+' i='+pi);break}
  if(durMax>40){A.push('kalıcı durdu i='+pi+' pst='+G.pst+' '+(document.getElementById('toast')||{}).textContent);break}}
 Object.assign(input,{gas:0,brake:0,left:0,right:0});G.trT=0;for(const e of EGd){e.g.visible=true;e.g.position.x=e.g.userData.__x}window.__oto=setInterval(()=>window.__adim(1),40);
 const yavas=[...E.entries()].filter(([k,s])=>s<1.39);
 return {buz,cepOk:[G.kantarOk,G.molaOk,G.chain],carp:carp.slice(0,5),bitti:pi>=P.length-4,t:Math.round(t),geri,kur,durMax:+durMax.toFixed(1),BT,A:A.slice(0,6),yavas,enDik:[+(enDik[0]*100).toFixed(1),+(enDik[1]*3.6).toFixed(1),enDik[2]],hiz:[...E.entries()].sort((a,b)=>b[0]-a[0]).slice(0,4).map(([k,s])=>[k,+(s*3.6).toFixed(1)])}})"""
YOLLAR="""(()=>{const r=a=>a.map(p=>[+p.x.toFixed(2),+p.z.toFixed(2)]);/* limandan ve kapıdan sonra başlar: 73 m'lik kanat dorsesi arkada avluya ve limanda bekleyen arka eskorta değmesin (liman çıkışı kati/govde denetimlerinde) */const git=[],don=[];for(let i=150;i<NS-40;i++)git.push(sideAt(i,LANE));for(let i=NS-41;i>=60;i--)don.push(sideAt(i,-LANE));
 const dsm=ROADLEN/(NS-1),cep=[];const C=[];if(PORTOPS.mola)C.push([PORTOPS.mola.ri,CEP.yakit]);if(PLAN&&PLAN.ki)C.push([PLAN.ki,CEP.kantar]);if(CZ)C.push([CZ.ci,CEP.zincir]);
 for(const [ri,off] of C){const P=[];for(let d=-160;d<=2;d+=2){const i=Math.max(1,Math.min(NS-2,Math.round(ri+d/dsm)));const k=Math.max(0,Math.min(1,(d+45)/40));P.push(sideAt(i,LANE+(off-LANE)*k))}cep.push(r(P))}
 const sa=[];for(let i=Math.max(0,NS-260);i<=NS-12;i++)sa.push(sideAt(i,0));const a=RS[NS-12];for(let q=1;q<=24;q++){const f=q/24;sa.push({x:a.x+(SITE.x-a.x)*f,z:a.z+(SITE.z-a.z)*f})}
 return {git:r(git),don:r(don),cep,saha:r(sa)}})()"""
DIK="""(async(tipler)=>{const uyu=ms=>new Promise(r=>setTimeout(r,ms));clearInterval(window.__oto);const EG=[typeof ESC!=='undefined'&&ESC,typeof ESC2!=='undefined'&&ESC2,typeof POL!=='undefined'&&POL].filter(e=>e&&e.g&&e.g.visible);for(const e of EG)e.g.visible=false;const TB=TRAF.splice(0);for(const c of TB)if(c.g){c.g.visible=false;c.g.userData.__x=c.g.position.x;c.g.position.x+=1e6}const ds=ROADLEN/(NS-1),w=Math.max(2,Math.round(20/ds));const out=[];
 for(const yon of[1,-1]){const L=[];for(let i=60;i<NS-60;i+=2){const s=yon*(RY[i+w]-RY[i])/(w*ds);L.push([s,yon>0?i:i+w])}L.sort((a,b)=>b[0]-a[0]);const sec=[];for(const q of L){if(sec.length>=12)break;if(sec.every(z=>Math.abs(z[1]-q[1])>40))sec.push(q)}
  for(const [s,i] of sec)for(const tip of tipler){phase='drive';G.pst='yolda';G.strapped=true;G.job.type=tip;G.mud=false;G.chain=!!RG().snow;if(window.ETUT){ETUT.EN().forEach(o=>o.acil=1);try{ETUT.gorsel()}catch(e){}}for(const k in CARGO)CARGO[k].visible=false;if(CARGO[tip])CARGO[tip].visible=true;for(let q=0;q<30;q++)trailerExt(1);
   const i0=i-yon*6,p=sideAt(i0,yon*LANE),q=sideAt(i0+yon*3,yon*LANE);const v=truck.v;v.x=p.x;v.z=p.z;v.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));v.speed=0;trailer.th=v.h;placeVehicles(0);
   const inp={gas:1,brake:0,left:0,right:0};let mn=1e9,geri=0,t=0;const x0=v.x,z0=v.z;
   for(;t<14;t+=1/20){G.t+=1/20;const pi=roadIdx(v);const tp=sideAt(clamp(pi+yon*5,1,NS-2),yon*LANE);const fx=-Math.sin(v.h),fz=-Math.cos(v.h);const dx=tp.x-v.x,dz=tp.z-v.z;inp.left=inp.right=0;v.steer=0;if(Math.abs(v.speed)>.05)v.h+=clamp(angDiff(Math.atan2(-dx,-dz),v.h),-.045,.045);Object.assign(input,inp);
    vehStep(v,1/20,inp,JT[tip].acc);try{driveLogic(1/20)}catch(er){}placeVehicles(1/20);if(v.speed<-.05)geri++;if(t>8)mn=Math.min(mn,v.speed)}
   Object.assign(input,{gas:0,brake:0,left:0,right:0});out.push([yon,i,+(s*100).toFixed(1),tip,+(mn*3.6).toFixed(1),geri,Math.round(Math.hypot(v.x-x0,v.z-z0))]);await uyu(0)}}
 TRAF.push(...TB);for(const c of TB)if(c.g){c.g.visible=true;c.g.position.x=c.g.userData.__x}for(const e of EG)e.g.visible=true;window.__oto=setInterval(()=>window.__adim(1),40);return out})"""
TIPLER=['nasel','aktarma','kule','hub','ankraj','kanat','konteyner','kasa','yedek','donus','acil']
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page(viewport={'width':500,'height':500});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""(()=>{const cbs=[];let T=0;window.__adim=(n)=>{for(let k=0;k<n;k++){T+=1000/30;const c=cbs.splice(0);for(const f of c)try{f(T)}catch(e){console.error(e)}}};window.requestAnimationFrame=f=>{cbs.push(f);return cbs.length};window.__oto=setInterval(()=>window.__adim(1),40)})()""");pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in REG:
        n=pg.evaluate(f"(()=>{{for(let n=1;n<900;n++){{const j=sefer(n);if(j.reg==='{r}'&&j.type!=='donus')return n}}return -1}})()")
        if n<0: print(r,'sefer yok');continue
        pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(4500)
        dik=pg.evaluate("(()=>{let bi=80,bs=-1;const ds=ROADLEN/(NS-1),w=Math.max(2,Math.round(20/ds));for(let i=80;i<NS-140;i+=2){const s=(RY[i+w]-RY[i])/(w*ds);if(s>bs){bs=s;bi=i}}return [bi,bs]})()")
        kar=pg.evaluate("RG().snow?1:0")
        a=pg.evaluate(KUR,[dik[0],False,kar]);print(r,'en dik',round(dik[1]*100,1),'%',a)
        if a[0]<8: kotu.append((r,'yokuş',dik,a))
        sa=pg.evaluate("NS-1-64-4")
        c=pg.evaluate(KUR,[sa,True,kar]);print(r,'çamur',c)
        if c[0]<8 and not c[1]: kotu.append((r,'çamur',c))
        mr=pg.evaluate("""(()=>{const M=window.SANTIYE&&SANTIYE.MR();if(!M)return null;phase='drive';G.manOk=false;G.manT=undefined;G.job.type='nasel';G.job.dummy=false;G.mud=false;setAct(null);G.stuckT=0;
          const v=truck.v;const i=M.i+6;v.x=RS[i].x;v.z=RS[i].z;rescue();G.rsc=null;clearInterval(window.__oto);input.gas=1;let man=false;for(let k=0;k<10;k++){window.__adim(15);input.gas=k<4?1:0;if(actFn&&actFn.man)man=true}input.gas=0;window.__oto=setInterval(()=>window.__adim(1),40);return man})()""")
        if mr is not None:
            print(r,'manevra halkası geçildi, düğme',mr)
            if not mr: kotu.append((r,'manevra',mr))
        t=pg.evaluate("""(()=>{phase='drive';G.mud=false;const v=truck.v;const i=Math.round(NS*.4);v.x=RS[i].x;v.z=RS[i].z;rescue();const a=roadIdx(v);rescue();const b=roadIdx(v);return (b-a)*ROADLEN/(NS-1)})()""")
        print(r,'çekici',round(t,1))
        if t<60: kotu.append((r,'çekici',t))
        Y=pg.evaluate(YOLLAR)
        for ad,P in [('yükleme',Y['git']),('dönüş',Y['don'])]+[('cep%d'%q,c) for q,c in enumerate(Y['cep'])]+[('saha',Y['saha'])]:
            if os.environ.get('RAMPA_AD') and ad not in os.environ['RAMPA_AD'].split(','): continue
            for tip in (['nasel','kanat'] if ad in('yükleme','dönüş') else ['nasel']):
                o=pg.evaluate(SUR,[tip,ad,12000,P]);print(' ',r,ad,tip,'bitti' if o['bitti'] else 'BİTMEDİ',o['t'],'sn; en dik',o['enDik'],'(eğim %, km/sa, örnek); hızlar',o['hiz'],'düğmeler',o['BT'],o['A'],('çarpma (katı/etüt kuralı): %s'%o['carp']) if o['carp'] else '')
                if not o['bitti'] or o['geri'] or o['kur'] or o['yavas']: kotu.append((r,ad,tip,o['A'],o['yavas']))
        d=pg.evaluate(DIK,TIPLER)
        bad=[q for q in d if q[4]<5 or q[5]]
        en=sorted(d,key=lambda q:-q[2])[:3]
        print(' ',r,'en dik yokuşlar (yön, örnek, eğim %, yük, en düşük km/sa, geri, ilerleme m):',en,'| 5 km/sa altı ya da geri:',len(bad),bad[:4])
        if bad: kotu.append((r,'dik',bad[:6]))
        pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    print('SONUÇ',kotu,errs[:3])
raise SystemExit(1 if kotu or errs else 0)
