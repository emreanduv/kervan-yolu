#!/usr/bin/env python3
"""Süpürme denetimi (Emre, 26 Aralık 2026: "virajları dönerken yol kenarı çitler, refüjler ... içinden geçiyoruz").
Tır şerit takip ve hız sabitleyiciyle rotayı gerçek sürüş koduyla geçer; her adımda çekicinin ve dorsenin tabanına giren
yol kenarı dikmesi, korkuluk rayı ve dikmesi, lamba ve levha direği sayılır. Başarı: 0. Ayrıca en geniş taşma yazılır.
Kullanım: python3 araclar/testler/supurme-denetimi.py bölge[,bölge] [yedek|kule|donus] (www: WWW=...)"""
import sys,os
from playwright.sync_api import sync_playwright
BOL=(sys.argv[1] if len(sys.argv)>1 else 'ege').split(',');YUK=sys.argv[2] if len(sys.argv)>2 else 'yedek'
KOK=os.path.abspath(os.environ.get('WWW') or os.path.join(os.path.dirname(__file__),'..','..','www'))
JS="""([yuk,sinir])=>{G.pst='yolda';G.gateOk=true;G.docs=true;G.gumruk=true;G.strapped=true;G.chain=true;/* karlı geçitte zincirsiz tır geri kayar, iz bozulur */G.job.type=yuk;for(const k in CARGO)CARGO[k].visible=k===yuk;phase='drive';G.akT=null;
 const j=60;truck.v.x=RS[j].x;truck.v.z=RS[j].z;truck.v.h=Math.atan2(-(RS[j+1].x-RS[j].x),-(RS[j+1].z-RS[j].z));truck.v.speed=0;trailer.th=truck.v.h;trailer.iz=null;placeVehicles(0);ADAS.serit=true;ADAS.sabit=80/3.6;
 const H=new Map(),KC=10,M=new THREE.Matrix4(),W=new THREE.Matrix4();let say=0;const ekle=(x,z,ad)=>{const k=Math.floor(x/KC)+','+Math.floor(z/KC);if(!H.has(k))H.set(k,[]);H.get(k).push([x,z,ad,0]);say++};
 scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(o.isInstancedMesh){if(!u.ince||!(u.yolKenari||u.korkuluk))return;for(let q=0;q<o.count;q++){o.getMatrixAt(q,M);if(Math.abs(M.determinant())<1e-6)continue;W.multiplyMatrices(o.matrixWorld,M);ekle(W.elements[12],W.elements[14],u.korkuluk?'korkuluk':'dikme')}}
  else if(u.korkuluk&&u.i0!=null){/* rayın kendisi 1 m arayla; uzun yük için sökülen kesim sayılmaz */const q=o.geometry.attributes.position,A=u.kol||[];for(let k=0;k<q.count/5;k++){if(A[k])continue;ekle(q.getX(k*5),q.getZ(k*5),'ray');if(k&&!A[k-1])ekle((q.getX(k*5)+q.getX(k*5-5))/2,(q.getZ(k*5)+q.getZ(k*5-5))/2,'ray')}}
  else if(u.levha&&o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop<.05){ekle(o.matrixWorld.elements[12],o.matrixWorld.elements[14],'levha')}});
 const V={};const ORN=[];let enSag=0,kaydi=0,latS=0;const LIM={kule:3,kanat:3.2}[yuk]||3.6;const t0=performance.now(),dt=1/20;let i=0,dur=0,adim=0;
 const bak=(x0,z0,h,hw,za,zb,ad)=>{const s=Math.sin(h),c=Math.cos(h);const ORT=[];for(let q=za;q<zb;q+=8)ORT.push(q);ORT.push(zb);for(const zz of ORT){const px=x0+s*zz,pz=z0+c*zz;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=H.get((Math.floor(px/KC)+a)+','+(Math.floor(pz/KC)+b));if(!l)continue;for(const e of l){if(e[3])continue;const dx=e[0]-x0,dz=e[1]-z0,lz=dx*s+dz*c,lx=dx*c-dz*s;if(Math.abs(lx)<hw&&lz>za&&lz<zb){e[3]=1;V[e[2]]=(V[e[2]]||0)+1;if(ORN.length<6){let m=0,md=1e9;for(let q=0;q<NS;q++){const d=Math.hypot(RS[q].x-e[0],RS[q].z-e[1]);if(d<md){md=d;m=q}}ORN.push([e[2],'yol',i,'direğin yolu',m,'uzaklık',+md.toFixed(2),'süpürme',+(window.supurme?Math.max(supurme(m,1),supurme(m,-1)):0).toFixed(2),ad,+(truck.v.speed*3.6).toFixed(0)])}}}}}};
 for(let k=0;k<20*60*150;k++){adim++;i=roadIdx(truck.v);if(i>NS*.95)break;if(performance.now()-t0>sinir*1000)break;
  windStep(dt);vehStep(truck.v,dt,input,JT[G.job.type].acc);if(truck.v.speed<.5&&k>100){dur++}else dur=0;if(dur>100){truck.v.speed=3;dur=0}
  latS+=(Math.abs(truck.v.lat)-latS)*Math.min(1,dt*2.2);if(latS>LIM)kaydi+=dt;G.ri=i;placeVehicles(dt);const v=truck.v,e=trailer.ext;bak(v.x,v.z,v.h,1.27,-4.6,.6,'çekici');bak(v.x,v.z,trailer.th,1.3,-.9,e>1?12.9+e:12.4,'dorse')/* uzayan dorsede gövdenin tamamı */;
  for(const [zz,xx]of[[4,1.3],[8,1.3],[12.4+e,1.3]])for(const s of[-1,1]){const x=v.x+Math.sin(trailer.th)*zz+Math.cos(trailer.th)*xx*s,z=v.z+Math.cos(trailer.th)*zz-Math.sin(trailer.th)*xx*s;const d=getRD(x,z);if(d>enSag)enSag=d}}
 return {yol:Math.round(i/NS*100),nesne:say,vurulan:V,ornek:ORN,enUzak:+enSag.toFixed(1),yukKaydiSn:+kaydi.toFixed(1),oyunSn:Math.round(adim*dt)}}"""
kotu=0
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto('file://'+KOK+'/index.html');pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
  for r in BOL:
    pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(5000);s=pg.evaluate(JS,[YUK,float(os.environ.get('SINIR','45'))]);print(r,YUK,s,flush=True);kotu+=sum(s['vurulan'].values())+(0 if s['yol']>=90 else 1);pg.evaluate("toMenu()");pg.wait_for_timeout(300)
  b.close()
print('SONUÇ','GEÇTİ' if not kotu and not errs else 'KALDI',errs[:3]);sys.exit(1 if kotu or errs else 0)
