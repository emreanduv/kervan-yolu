# Kervan Yolu Reels çekimi (1.2.0: acil görev, yakın nesne, yangın): sanal zamanla kare kare (30 fps), otomatik sürüş gerçek rota çizgisinde.
import asyncio, os, sys, json, time
from playwright.async_api import async_playwright
KOK='/home/claude/kervan-yolu'
PLACE=open(KOK+'/araclar/merak-place.js').read().replace('night:1}','night:1,adas:1}')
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
 if(!cam.yerinde)window.__A={s:s0,v:v0,at,L};else window.__A=null;
 if(!window.__vs){window.__vs=vehStep;window.vehStep=function(v,dt,inp,load){if(window.__A&&v===truck.v){const A=window.__A;A.s+=A.v*dt;const p=at(A.s),p2=at(A.s+6);
   let dh=p2.h-p.h;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;v.steer=Math.max(-.5,Math.min(.5,dh*1.2));
   v.x=p.x;v.z=p.z;v.h=p.h;v.speed=A.v;v.slope=0;return}return window.__vs(v,dt,inp,load)}}
 if(!cam.yerinde){const p=at(s0);truck.v.x=p.x;truck.v.z=p.z;truck.v.h=p.h;trailer.th=p.h;truck.v.speed=v0;}
 G.rain=false;try{if(typeof setRain==='function')setRain(false)}catch(e){};setTOD(tod);G.mud=false;if(scene.fog){scene.fog.near=Math.max(scene.fog.near,500);scene.fog.far=Math.max(scene.fog.far,2600)}
 window.__C=cam; window.__t0=null;
 if(!window._ct0)window._ct0=camTarget;
 camTarget=()=>{const v=truck.v,c=window.__C;
  if(c.obj&&window.__OBJ){const O=window.__OBJ,r=RS[O.i],a=RS[Math.min(NS-1,O.i+3)],b=RS[Math.max(0,O.i-3)];let nx=r.x-O.x,nz=r.z-O.z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;let tx=a.x-b.x,tz=a.z-b.z;const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
   const tt=(window.__ct=(window.__ct||0)+1/30);const B=c.obj[0],Hh=c.obj[1],S=c.obj[2]+(c.dS||0)*tt,LY=c.obj[3],F=c.obj[4]||.5;
   const p=new THREE.Vector3(r.x+nx*B+tx*S,0,r.z+nz*B+tz*S);p.y=Math.max(getH(p.x,p.z),r.y||getH(r.x,r.z))+Hh;
   const l=new THREE.Vector3(O.x+(r.x-O.x)*F,getH(O.x,O.z)+LY,O.z+(r.z-O.z)*F);window.__LT={p,l};return{p,l}}const tt=(window.__ct=(window.__ct||0)+1/30);const fx=-Math.sin(v.h),fz=-Math.cos(v.h),rx=Math.cos(v.h),rz=-Math.sin(v.h);
  const y0=truck.g.position.y;let D=c.D,R=c.R,Hh=c.H,LK=c.LK||[10,3];
  if(c.dD){D+=c.dD*tt}if(c.dR){R+=c.dR*tt}if(c.dH){Hh+=c.dH*tt}
  const p=new THREE.Vector3(v.x-fx*D+rx*R,0,v.z-fz*D+rz*R);p.y=Math.max(getH(p.x,p.z)+2,y0+Hh);
  const l=new THREE.Vector3(v.x+fx*LK[0],y0+LK[1],v.z+fz*LK[0]);window.__LT={p,l};return{p,l}};
 window.__ct=0;snapCam();showHud(false);
 for(const id of['adas','hPause','hSnd','hFM','bcam','limB','fmTk','hud','mm'])document.getElementById(id)&&(document.getElementById(id).style.display='none');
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
        if s.get('acil'):
            n=await pg.evaluate("([t,r])=>{let n=8;while(n<9000){const j=sefer(n);if(j.type==='acil'&&j.acil===t&&(!r||j.reg===r)&&!j.rain)return n;n++}return ACIL.ilk(t)}",[s['acil'],s.get('reg')])
            s['reg']=await pg.evaluate("(n)=>sefer(n).reg",n)
        else:
            n=await pg.evaluate("([r,t,m])=>{for(const tt of [t,'kanat','kule','nasel',null])for(let n=m;n<1900;n++){const j=sefer(n);if(j&&j.reg===r&&!j.rain&&!j.mud&&(!tt||j.type===tt))return n}}",[s['reg'],s['tip'],s.get('min',12)])
        await pg.evaluate(f"()=>buildRegion('{s['reg']}')")
        for _ in range(5): await pg.evaluate("__tick(33.3)"); await pg.wait_for_timeout(200)
        await pg.evaluate(PLACE,[n,s.get('frac',.3),False,0])
        s0=await pg.evaluate("""([f,yk,ileri,k])=>{const L=[0];for(let i=1;i<NS;i++)L.push(L[i-1]+Math.hypot(RS[i].x-RS[i-1].x,RS[i].z-RS[i-1].z));
          if(!yk)return L[NS-1]*f;let P=[];
          const GP=()=>yk==='hedef'?[G.target]:yk==='cami'?(window.CAMILER||[]):yk==='bayrak'?BAYRAK.liste().map(b=>b.g.position):yk==='mola'?[sideAt(PLAN.ri||Math.round(NS*.5),26)]:yk==='duvar'?DUVAR.liste().map(m=>m.position):yk.startsWith('k:')?KENAR.liste().filter(o=>o.userData.tur===yk.slice(2)).map(o=>o.position):yk.startsWith('y:')?YASAM.liste().filter(o=>{const t=yk.slice(2),D=new Set();let n=0;o.traverse(c=>{n++;if(c.material&&c.material.map&&c.material.map.image)D.add(c.material.map.image.width+'x'+c.material.map.image.height)});return t==='pankart'?D.has('1024x200'):t==='tabela'?(o.type==='Mesh'&&D.has('512x128')):t==='kahve'?(o.type==='Group'&&!D.size&&n>30):t==='tezgah'?(D.has('512x256')&&n>12):t==='odun'?(D.has('512x256')&&n<=12):t==='cay'?D.has('512x116'):false}).map(o=>o.position):TESIS.liste().map(g=>g.position);P=GP();
          P=P.map(p=>{let bi=0,bd=1e9;for(let i=0;i<NS;i+=2){const d=Math.hypot(RS[i].x-p.x,RS[i].z-p.z);if(d<bd){bd=d;bi=i}}return [bd,bi]}).filter(q=>q[0]<160&&L[q[1]]>ileri+50).sort((a,b)=>k<0?a[1]-b[1]:a[0]-b[0]);
          window.__YK=P.length;if(!P.length)return L[NS-1]*f;const q=P[Math.min(k<0?-k-1:(k||0),P.length-1)];const P0=GP();const o=P0.find(p=>Math.abs(Math.hypot(RS[q[1]].x-p.x,RS[q[1]].z-p.z)-q[0])<1e-6);window.__OBJ={x:o.x,z:o.z,y:getH(o.x,o.z),i:q[1],d:q[0]};return L[q[1]]-ileri}""",[s.get('s0f',.4),s.get('yakin'),s.get('ileri',60),s.get('k',0)])
        if s.get('fk') is not None:
            s0=await pg.evaluate("""([k,geri])=>{const L=[0];for(let i=1;i<NS;i++)L.push(L[i-1]+Math.hypot(RS[i].x-RS[i-1].x,RS[i].z-RS[i-1].z));const F=FIRKETE().FK;window.__FKN=F.length;if(!F.length)return L[NS-1]*.5;const q=F[Math.min(k,F.length-1)];return Math.max(0,L[q[0]]+geri)}""",[s['fk'],s.get('geri',60)])
            print('firkete',await pg.evaluate('window.__FKN'),s0,flush=True)
        if s.get('koridor'):
            s0=await pg.evaluate("""(geri)=>{const K=KORIDOR();if(!K)return -1;K.on=true;K.root.visible=true;const L=[0];for(let i=1;i<NS;i++)L.push(L[i-1]+Math.hypot(RS[i].x-RS[i-1].x,RS[i].z-RS[i-1].z));return Math.max(0,L[K.i0]-geri)}""",s.get('geri',40))
            print('koridor',s0,flush=True)
        if s.get('yakin'): print('yakin',s['yakin'],await pg.evaluate('window.__YK'),flush=True)
        if s.get('yangin'):
            r=await pg.evaluate("""()=>{G.t+=600;G.pst='yolda';G.gateOk=true;phase='drive';const ti=roadIdx(G.target);const j=Math.max(5,ti-12);truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;placeVehicles(0);
              const dt=1/30;for(let k=0;k<30*30;k++){const d=Math.hypot(truck.v.x-G.target.x,truck.v.z-G.target.z);if(d>9&&!window._b){input.brake=0;input.gas=truck.v.speed<3?1:0}else{window._b=1;input.gas=0;input.brake=truck.v.speed>.2?1:0}
              windStep(dt);trafficStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);driveLogic(dt);placeVehicles(dt);updParticles&&updParticles(dt);G.t+=dt;
              if(actFn&&truck.v.speed<.3){input.brake=0;return $('act').textContent}}return 'yok'}""")
            print('yangin',r,flush=True)
            for _ in range(s.get('once',0)): await pg.evaluate("__tick(33.3)")
            await pg.evaluate("()=>{actFn&&actFn()}")
            s['cam']['yerinde']=1
        await pg.evaluate(AUTO,[s.get('v',14),s0,s.get('lane',2.3),s.get('tod','ogle'),s['cam']])
        for _ in range(s.get('isin',40)): await pg.evaluate("__tick(33.3)")
        if s.get('kisa'):
            print('kisa',await pg.evaluate("()=>{SAVE.seferBoy='kisa';const W=KISA.pencere();if(W){KISA.ac(W);return [W.A,W.B]}return null}"),flush=True)
        if s.get('yagmur'):
            await pg.evaluate("()=>{EXT.yagmur(true)}")
            for _ in range(30): await pg.evaluate("__tick(33.3)")
        if s.get('trafik'):
            print('trafik',await pg.evaluate("""([t,d])=>{const v=truck.v;let bi=0,bd=1e9;for(let i=0;i<NS;i+=2){const q=Math.hypot(RS[i].x-v.x,RS[i].z-v.z);if(q<bd){bd=q;bi=i}}for(const c of TRAF){c.on=false;c.g.visible=false}
              const c=TRAF.find(c=>c.type===t);if(!c)return 'yok';c.on=true;c.g.visible=true;c.i=bi+d;c.dir=-1;c.off=-LANE;c.cur=c.spd=8;c.yield=false;c.vir=undefined;c.brake=false;c.honk=0;c.hit=0;c.crashT=0;c.ayni=0;c.cift=0;c.izle=false;G.trT=1e9;return bi}""",[s['trafik'],s.get('tmesafe',60)]),flush=True)
        if s.get('blz') is not None:
            await pg.evaluate("(v)=>{window.__BLZ=v;G.blT=v}",s['blz'])
            for _ in range(60): await pg.evaluate("()=>{G.blT=window.__BLZ;__tick(33.3)}")
        if s.get('blT'):
            await pg.evaluate("()=>{G.blT=1}")
            for _ in range(s.get('blOnce',0)): await pg.evaluate("__tick(33.3)")
        if s.get('hud'):
            await pg.evaluate("(ids)=>ids.forEach(i=>{const e=document.getElementById(i);if(e)e.style.display=''})",s['hud'])
        await pg.add_style_tag(content='#toast,#coach,#obj,#act{display:none!important;opacity:0!important}')
        await pg.evaluate("()=>{window.__ct=0;snapCam()}")
        d=os.path.join(OUT,f"{k:02d}"); os.makedirs(d,exist_ok=True)
        nk=s['nk']; t0=time.time()
        for f in range(nk):
            await pg.evaluate("()=>{if(window.__BLZ!=null)G.blT=window.__BLZ;__tick(33.333);if(window.__BLZ!=null)G.blT=window.__BLZ}")
            await pg.evaluate("()=>{const t=window.__LT;if(t){const C=window.__C;if(C&&C.fov&&camera.fov!==C.fov){camera.fov=C.fov;camera.updateProjectionMatrix()}camera.position.copy(t.p);camera.lookAt(t.l);if(renderer&&scene)renderer.render(scene,camera)}}")
            await pg.screenshot(path=os.path.join(d,f"{f:04d}.jpg"),type='jpeg',quality=92)
        print(k,s['reg'],n,nk,'kare',round(time.time()-t0,1),'sn',flush=True)
        await b.close()
asyncio.run(main())
