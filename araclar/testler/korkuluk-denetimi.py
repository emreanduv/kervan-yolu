#!/usr/bin/env python3
"""Korkuluk denetimi (26 Aralık 2026): dorse payı verilince Karadeniz firketelerinin içinde 717 m korkuluk kaybolmuştu.
Dorse payı hiç yokmuş gibi kurulan korkulukla karşılaştırır. Beklenen, her bölgede:
 K1 iki örnekten (≈4 m) uzun kayıp yok; K2 rayın üstü yoldan en az 35 cm yukarıda (uçlar dışında); K3 ray noktaları 0,3-3,5 m arayla (kırık çizgi yok);
 K4 12 m'den kısa (güdük) parça yok; K5 ray hiçbir yol kolunun asfaltında değil (eksenden en az 4,8 m); K6 hiçbir ray dikmesiz (havada) kalmaz.
Kullanım: python3 araclar/testler/korkuluk-denetimi.py [bölge,bölge] (www: WWW=...)"""
import sys,os
from playwright.sync_api import sync_playwright
KOK=os.path.abspath(os.environ.get('WWW') or os.path.join(os.path.dirname(__file__),'..','..','www'))
BOL=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',');hata=[]
JS="""r=>{REG=r;buildRegion(r);const ds=ROADLEN/(NS-1),RAY=()=>KORKULUK.liste().filter(o=>o.userData.i0!=null);
 const kap=()=>{const S=new Set();for(const o of RAY())for(let i=o.userData.i0;i<=o.userData.i1;i++)S.add(o.userData.yan*1e6+i);return S};
 const Y=kap();let alcak=0,kirik=0,gudu=0,asfalt=0,boyT=0;
 for(const o of RAY()){const u=o.userData,p=o.geometry.attributes.position,n=p.count/5;let boy=0;for(let k=0;k<n;k++){const x=p.getX(k*5),z=p.getZ(k*5);let d=1e18,j=0;for(let q=Math.max(0,u.i0-150);q<=Math.min(NS-1,u.i1+150);q++){const e=(RS[q].x-x)**2+(RS[q].z-z)**2;if(e<d){d=e;j=q}}
   if(Math.sqrt(d)<4.8)asfalt++;if(k>1&&k<n-2&&p.getY(k*5)-RY[j]<.35)alcak++;if(k){const l=Math.hypot(x-p.getX(k*5-5),z-p.getZ(k*5-5));boy+=l;if(l<.3||l>3.5)kirik++}}boyT+=boy;if(boy<12)gudu++}
 let dikmesiz=0,dikme=0;for(const o of KORKULUK.liste())if(o.isInstancedMesh){const a=o.instanceMatrix.array;for(let q=0;q<o.count;q++){dikme++;if(Math.hypot(a[q*16+4],a[q*16+5],a[q*16+6])<.5)dikmesiz++}}
 const E=['kenarUzak','kenarSigar','supurmeUstunde','supurmeRay'].map(a=>[a,window[a]]);window.kenarUzak=(i,s,e)=>e;window.kenarSigar=()=>true;window.supurmeUstunde=window.supurmeRay=()=>false;KORKULUK.kur();const O=kap();for(const[a,f]of E)window[a]=f;KORKULUK.kur();
 const K=[...O].filter(k=>!Y.has(k)).map(k=>k>0?[1,k-1e6]:[-1,k+1e6]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),P=[];for(const[s,i]of K){const l=P[P.length-1];if(l&&l[0]===s&&i-l[2]===1)l[2]=i;else P.push([s,i,i])}
 return{gereken:Math.round(O.size*ds),konan:Math.round(boyT),kayip:Math.round(K.length*ds),uzunKayip:P.filter(q=>q[2]-q[1]>=2),alcak,kirik,gudu,asfalt,dikme,dikmesiz}}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:hata.append(str(e)))
  pg.goto('file://'+KOK+'/index.html');pg.wait_for_timeout(900)
  for r in BOL:
    s=pg.evaluate(JS,r);print(r,s,flush=True)
    for k in('uzunKayip','alcak','kirik','gudu','asfalt','dikmesiz'):
      if s[k]:hata.append(f'{r} {k} {s[k]}')
  b.close()
print('SONUÇ','GEÇTİ' if not hata else 'KALDI',hata[:20]);sys.exit(1 if hata else 0)
