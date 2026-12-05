# Kervan Yolu Reels sahne çekimi (5 Aralık 2026): sürüş dışı sinematik sahneler, sanal zamanla kare kare (30 fps).
#  sahne: 'tahliye' (limanda vinç yükü gemiden dorseye indirir), 'montaj' (sahada paletli vinç parçayı kuleye takar),
#         'santral' (biten türbinler, trafo, enerji nakil hattı), 'gemi' (rıhtımda gemi, yük güvertede, vinç beklerken).
#  cam: {merkez:'gemi'|'vinc'|'kule'|'saha'|'tir', r, h, a0 (derece, merkezin çevresinde), da (çekim boyu dönüş, derece), ly (bakış yüksekliği), fov, lx/lz (bakış kayması)}
#  Kullanım: python3 araclar/reels-sahne.py plan.json <çıktı klasörü>   (SEC=0,2 ile seçili çekimler)
import asyncio, os, sys, json, time, math
from playwright.async_api import async_playwright
KOK='/home/claude/kervan-yolu'
PLAN=json.load(open(sys.argv[1])); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
W,H,DSF=540,960,float(os.environ.get('DSF','2'))
INIT="""(()=>{let T=0;const q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
performance.now=()=>T;window.__tick=(ms,n)=>{for(let k=0;k<(n||1);k++){T+=ms;const c=q.splice(0);for(const f of c){try{f(T)}catch(e){console.error(e)}}}}})();"""
GIZLE="""()=>{for(const id of['adas','hPause','hSnd','hFM','bcam','limB','fmTk','hud','mm','obj','act','toast','coach'])document.getElementById(id)&&(document.getElementById(id).style.display='none');
 const st=document.createElement('style');st.textContent='#toast,#coach,#obj,#act,.mtov,#hud,#mm,.pad,#pedals,#steer,#ctl,.ctl{display:none!important;opacity:0!important}';document.head.appendChild(st);
 document.querySelectorAll('body > *').forEach(e=>{if(e!==renderer.domElement&&!e.contains(renderer.domElement)&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE')e.style.visibility='hidden'});document.querySelectorAll('canvas').forEach(e=>{if(e!==renderer.domElement)e.style.visibility='hidden'});document.querySelectorAll('button,.btn').forEach(e=>e.style.visibility='hidden')}"""
KUR="""([s])=>{const c=s.cam;window.__S=s;G.warnT=1e9;
 const tip=s.tip||'kanat';G.job.type=tip;for(const k in CARGO)CARGO[k].visible=false;
 if(s.sahne==='tahliye'||s.sahne==='gemi'){if(CARGO[tip])CARGO[tip].visible=true;GEMI.yukle(tip);if(s.sahne==='tahliye')tahliyeStart();else{truck.v.x=-68;truck.v.z=-26;truck.v.h=0;trailer.th=0;placeVehicles(0)}}
 if(s.sahne==='montaj'){const m=SAVE.mont=SAVE.mont||{};m[REG]=Object.assign({k:0,n:0,b:0,a:1},s.durum||{});SANTRAL.ciz();const K=SANTIYE.KULE();{const d=m[REG];K.seg.forEach((q,i)=>{q.visible=i<d.k;q.userData.fl.visible=i<d.k});K.nac.visible=!!d.n;K.hub.visible=!!d.h;K.bls.forEach((q,i)=>q.visible=i<(d.b||0));if(K.cuk){K.cuk.visible=!d.a;K.tem.visible=!!d.a}}truck.v.x=K.g.position.x+40;truck.v.z=K.g.position.z+40;placeVehicles(0);
   SANTIYE.montajBasla(tip,()=>{},false);input.gas=1}
 if(s.sahne==='santral'){const m=SAVE.mont=SAVE.mont||{};m[REG]=Object.assign({k:4,n:1,h:1,b:3,a:1,t:2,seb:1},s.durum||{});SANTRAL.ciz();try{kuleGoster()}catch(e){};truck.v.x=SITE.x+30;truck.v.z=SITE.z+30;placeVehicles(0)}
 if(s.tod)setTOD(s.tod);if(s.yagmur)EXT.yagmur(true);
 const M=()=>{if(c.merkez==='gemi'){const g=GEMI.grup();const p=new THREE.Vector3();g.getWorldPosition(p);return p}
  if(c.merkez==='vinc'){const p=new THREE.Vector3();PORTOPS.lv.cg.getWorldPosition(p);return p}
  if(c.merkez==='kule'){const K=SANTIYE.KULE();return K.g.position.clone()}
  if(c.merkez==='saha')return new THREE.Vector3(SITE.x,SITE_Y,SITE.z);
  return truck.g.position.clone()};
 window.__M=M();window.__k=0;window.__CAM=()=>{const t=window.__k/(s.nk||90);const a=(c.a0+(c.da||0)*t)*Math.PI/180;const O=window.__M;const r=c.r+(c.dr||0)*t;
  const p=new THREE.Vector3(O.x+Math.cos(a)*r,O.y+c.h+(c.dh||0)*t,O.z+Math.sin(a)*r);const l=new THREE.Vector3(O.x+(c.lx||0),O.y+(c.ly||0)+(c.dly||0)*t,O.z+(c.lz||0));
  if(c.takip==='parca'&&window.SANTIYE&&SANTIYE.MT()){const P=SANTIYE.MT().parca.position;l.lerp(P,.6)}
  if(c.takip==='yuk'){const P=new THREE.Vector3();trailer.cargo.getWorldPosition(P);l.lerp(P,.55)}
  return{p,l}}}"""
async def main():
    sec=set(int(x) for x in os.environ.get('SEC','').split(',') if x)
    async with async_playwright() as p:
      for k,s in enumerate(PLAN):
        if sec and k not in sec: continue
        b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=DSF)
        await pg.add_init_script(INIT)
        pg.on('pageerror',lambda e:print('HATA',str(e)[:200]))
        await pg.goto('file://'+KOK+'/www/index.html')
        for _ in range(20): await pg.evaluate("__tick(33.3)"); await pg.wait_for_timeout(50)
        await pg.click('#lang .btn[data-lang=tr]')
        for _ in range(10): await pg.evaluate("__tick(33.3)")
        await pg.evaluate(f"()=>{{SAVE.reg='{s['reg']}';SAVE.wx='clear';SAVE.tod='{s.get('tod','ogle')}';startGame('free')}}")
        for _ in range(40): await pg.evaluate("__tick(33.3)"); await pg.wait_for_timeout(80)
        await pg.evaluate(KUR,[s])
        await pg.evaluate(GIZLE)
        for _ in range(s.get('once',20)):
            await pg.evaluate("()=>{__tick(33.333);if(window.SANTIYE&&SANTIYE.MT())SANTIYE.MT().ruz=7}")
        # sahne kurulduktan sonra çevre karoları kamera konumuna yüklensin
        await pg.evaluate("()=>{const c=__CAM();if(typeof dunyaAdim==='function')for(let k=0;k<6;k++)dunyaAdim(c.p.x,c.p.z,60)}")
        d=os.path.join(OUT,f"{k:02d}"); os.makedirs(d,exist_ok=True)
        t0=time.time()
        for f in range(s['nk']):
            await pg.evaluate("(ms)=>{__tick(ms);if(window.SANTIYE&&SANTIYE.MT())SANTIYE.MT().ruz=7;window.__k++;const c=__CAM();const C=window.__S.cam;if(C.fov&&camera.fov!==C.fov){camera.fov=C.fov;camera.updateProjectionMatrix()}camera.position.copy(c.p);camera.lookAt(c.l);renderer.render(scene,camera)}",33.333*s.get("hiz",1))
            await pg.screenshot(path=os.path.join(d,f"{f:04d}.jpg"),type='jpeg',quality=92)
        print(k,s['sahne'],s['reg'],s['nk'],'kare',round(time.time()-t0,1),'sn',flush=True)
        await b.close()
asyncio.run(main())
