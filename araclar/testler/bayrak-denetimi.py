#!/usr/bin/env python3
"""Türk bayrağı denetimi (Emre, 4 Aralık 2026; oyuncu yorumu: "Türk bayrağını Türk Bayrağı Kanunu'na göre yenile").
1) Kaynakta bayrak yalnız turkBayragi() ile çizilir (başka yerde al zemin + ay dairesi çizimi yok).
2) turkBayragi() 2893 sayılı Kanun eki cetveldeki ölçüleri tutar: piksel örnekleri (G=600, uçkurluklu ve uçkurluksuz).
3) Oyunda kurulan bayrak dokuları (gönder bayrakları, saha girişi bayrağı) en/boy oranı 1,5 + 1/30.
"""
import asyncio,re,os,sys,glob
from playwright.async_api import async_playwright
K=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
kotu=[]
# 1) kaynak taraması
for f in [K+'/www/index.html']+glob.glob(K+'/www/js/*.js'):
  s=open(f,encoding='utf-8').read()
  if 'function turkBayragi' in s: s=s[:s.index('function turkBayragi')]+s[s.index('return M+Lb}',s.index('function turkBayragi')):]
  for m in re.finditer(r"['\"]#[eE]30[aA]17['\"]",s):
    pen=s[m.start():m.start()+260]
    if 'arc(' in pen: kotu.append(('elle bayrak çizimi',os.path.basename(f),s[:m.start()].count('\n')+1))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':844})
    await pg.goto('file://'+K+'/www/index.html');await pg.wait_for_timeout(800)
    for hem in (False,True):
      r=await pg.evaluate("""(hem)=>{const G=600,M=hem?G/30:0,c=document.createElement('canvas');c.width=Math.round(G*1.5+M);c.height=G;const q=c.getContext('2d');const L=turkBayragi(q,0,0,G,hem);
        const px=(x,y)=>{const d=q.getImageData(Math.round(x),Math.round(y),1,1).data;return d[0]>200&&d[1]>200&&d[2]>200?'B':(d[0]>180&&d[1]<60?'A':'?')};const cy=G/2,ax=M+G/2,R=G/8,sx=ax+G/16+G*.2+G/3+R;
        return {L,beklenen:M+G*1.5,ornek:{
         uckurluk:hem?px(M/2,cy):'B', zeminSolUst:px(M+5,5), aySolKenarIci:px(ax-G/4+4,cy), aySolKenarDisi:px(ax-G/4-4,cy),
         ayIcDaireIci:px(ax+G/16,cy), ayUstHilal:px(ax,cy-G/4+4), ayIcSagKenarDisi:px(ax+G/16+G*.2+3,cy),
         yildizMerkez:px(sx,cy), yildizSolUcIci:px(sx-R+6,cy), yildizSolUcDisi:px(sx-R-4,cy), yildizSagGirinti:px(sx+R*.35,cy),
         yildizUstSagUc:px(sx+Math.cos(Math.PI+2*Math.PI/5*3)*R*.9,cy+Math.sin(Math.PI+2*Math.PI/5*3)*R*.9), yildizArasi:px(sx-R-G/3/2,cy), sagUc:px(M+G*1.5-4,cy)}}}""",hem)
      bek={'uckurluk':'B','zeminSolUst':'A','aySolKenarIci':'B','aySolKenarDisi':'A','ayIcDaireIci':'A','ayUstHilal':'B','ayIcSagKenarDisi':'A',
           'yildizMerkez':'B','yildizSolUcIci':'B','yildizSolUcDisi':'A','yildizSagGirinti':'B','yildizUstSagUc':'B','yildizArasi':'A','sagUc':'A'}
      if abs(r['L']-r['beklenen'])>.5: kotu.append(('boy',hem,r['L']))
      for k,v in bek.items():
        if r['ornek'][k]!=v: kotu.append(('ölçü',hem,k,r['ornek'][k],v))
    # 3) oyundaki dokular
    await pg.click('#lang .btn[data-lang=tr]');await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('free',0)}");await pg.wait_for_timeout(8000)
    o=await pg.evaluate("""()=>{const out=[];scene.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.material.map.image)return;const im=m.material.map.image;if(!im.getContext)return;const d=im.getContext('2d').getImageData(Math.round(im.width*.6),Math.round(im.height*.08),1,1).data;
       const p=m.geometry.parameters||{};if((m.parent&&m.parent.userData.bayrak)||m===world.flag)out.push([im.width/im.height,p.width&&p.height?p.width/p.height:null,d[0],d[1]])});return out}""")
    for a in o:
      if abs(a[0]-(1.5+1/30))>.01 or (a[1] and abs(a[1]-(1.5+1/30))>.01): kotu.append(('oyundaki bayrak oranı',a))
    print('oyundaki bayrak:',len(o))
    await b.close()
asyncio.run(main())
print('SONUÇ',kotu)
sys.exit(1 if kotu else 0)
