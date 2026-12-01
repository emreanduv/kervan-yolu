# Kervan Yolu 1.1.8 Reels çekimi: sanal zamanla kare kare (30 fps), otomatik sürüş gerçek rota çizgisinde.
import asyncio, os, sys, json, time
from playwright.async_api import async_playwright
KOK='/home/claude/kervan-yolu'
PLACE=open(KOK+'/araclar/merak-place.js').read()
PLAN=json.load(open(sys.argv[1])); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
W,H,DSF=540,960,float(os.environ.get('DSF','2'))
INIT="""(()=>{let T=0;const q=[];window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
performance.now=()=>T;window.__tick=(ms,n)=>{for(let k=0;k<(n||1);k++){T+=ms;const c=q.splice(0);for(const f of c){try{f(T)}catch(e){console.error(e)}}}}})();"""
AUTO="""([v0,s0,lane,tod,cam])=>{
 // yol çizgisi boyunca uzunluk
 const L=[0];for(let i=1;i<NS;i++)L.push(L[i-1]+Math.hypot(RS[i].x-RS[i-1].x,RS[i].z-RS[i-1].z));
 function at(s){s=Math.max(0,Math.min(L[NS-1]-1,s));let lo=0,hi=NS-1;while(hi-lo>1){const m=(lo+hi)>>1;if(L[m]<=s)lo=m;else hi=m}
  const t=(s-L[lo])/((L[lo+1]-L[lo])||1);const x=RS[lo].x+(RS[lo+1].x-RS[lo].x)*t,z=RS[lo].z+(RS[lo+1].z-RS[lo].z)*t;
  const j=Math.min(NS-1,lo+3),i0=Math.max(0,lo-2);const dx=RS[j].x-RS[i0].x,dz=RS[j].z-RS[i0].z;const h=Math.atan2(-dx,-dz);
  return {x:x+Math.cos(h)*lane,z:z-Math.sin(h)*lane,h}}
 window.__A={s:s0,v:v0,at,L};
 if(!window.__vs){window.__vs=vehStep;window.vehStep=function(v,dt,inp,load){if(window.__A&&v===truck.v){const A=window.__A;A.s+=A.v*dt;const p=at(A.s),p2=at(A.s+6);
   let dh=p2.h-p.h;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;v.steer=Math.max(-.5,Math.min(.5,dh*1.2));
   v.x=p.x;v.z=p.z;v.h=p.h;v.speed=A.v;v.slope=0;return}return window.__vs(v,dt,inp,load)}}
 const p=at(s0);truck.v.x=p.x;truck.v.z=p.z;truck.v.h=p.h;trailer.th=p.h;truck.v.speed=v0;
 G.rain=false;try{if(typeof setRain==='function')setRain(false)}catch(e){};setTOD(tod);G.mud=false;if(scene.fog){scene.fog.near=Math.max(scene.fog.near,500);scene.fog.far=Math.max(scene.fog.far,2600)}
 window.__C=cam; window.__t0=null;
 if(!window._ct0)window._ct0=camTarget;
 camTarget=()=>{const v=truck.v,c=window.__C;const tt=(window.__ct=(window.__ct||0)+1/30);const fx=-Math.sin(v.h),fz=-Math.cos(v.h),rx=Math.cos(v.h),rz=-Math.sin(v.h);
  const y0=truck.g.position.y;let D=c.D,R=c.R,Hh=c.H,LK=c.LK||[10,3];
  if(c.dD){D+=c.dD*tt}if(c.dR){R+=c.dR*tt}if(c.dH){Hh+=c.dH*tt}
  const p=new THREE.Vector3(v.x-fx*D+rx*R,0,v.z-fz*D+rz*R);p.y=Math.max(getH(p.x,p.z)+2,y0+Hh);
  const l=new THREE.Vector3(v.x+fx*LK[0],y0+LK[1],v.z+fz*LK[0]);return{p,l}};
 window.__ct=0;snapCam();showHud(false);
 for(const id of['hPause','hSnd','hFM','bcam','limB','fmTk','hud','mm'])document.getElementById(id)&&(document.getElementById(id).style.display='none');
 document.querySelectorAll('#coach,#toast,#act,.pad,#pedals,#steer,#hud .tb,#uyari,.uyari').forEach(e=>e.style.display='none');
 G.warnT=1e9;
}"""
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
        await pg.evaluate("()=>{startGame('free')}")
        for _ in range(30): await pg.evaluate("__tick(33.3)"); await pg.wait_for_timeout(100)
        n=await pg.evaluate("([r,t,m])=>{for(const tt of [t,'kanat','kule','nasel',null])for(let n=m;n<1900;n++){const j=sefer(n);if(j&&j.reg===r&&!j.rain&&!j.mud&&(!tt||j.type===tt))return n}}",[s['reg'],s['tip'],s.get('min',12)])
        await pg.evaluate(f"()=>buildRegion('{s['reg']}')")
        for _ in range(5): await pg.evaluate("__tick(33.3)"); await pg.wait_for_timeout(200)
        await pg.evaluate(PLACE,[n,s.get('frac',.3),False,0])
        s0=await pg.evaluate("(f)=>{let L=0;for(let i=1;i<NS;i++)L+=Math.hypot(RS[i].x-RS[i-1].x,RS[i].z-RS[i-1].z);return L*f}",s.get('s0f',.4))
        await pg.evaluate(AUTO,[s.get('v',14),s0,s.get('lane',2.3),s.get('tod','ogle'),s['cam']])
        for _ in range(s.get('isin',40)): await pg.evaluate("__tick(33.3)")
        await pg.evaluate("()=>{window.__ct=0;snapCam()}")
        d=os.path.join(OUT,f"{k:02d}"); os.makedirs(d,exist_ok=True)
        nk=s['nk']; t0=time.time()
        for f in range(nk):
            await pg.evaluate("__tick(33.333)")
            await pg.screenshot(path=os.path.join(d,f"{f:04d}.jpg"),type='jpeg',quality=92)
        print(k,s['reg'],n,nk,'kare',round(time.time()-t0,1),'sn',flush=True)
        await b.close()
asyncio.run(main())
