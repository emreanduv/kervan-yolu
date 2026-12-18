#!/usr/bin/env python3
"""Türk bayrağı denetimi (Emre, 4 Aralık 2026; oyuncu yorumu: "Türk bayrağını Türk Bayrağı Kanunu'na göre yenile").
1) Kaynakta bayrak yalnız turkBayragi() ile çizilir (başka yerde al zemin + ay dairesi çizimi yok).
2) turkBayragi() 2893 sayılı Kanun eki cetveldeki ölçüleri tutar: koddan bağımsız cetvel çizimiyle 5000 piksel karşılaştırılır (G=600, uçkurluklu ve uçkurluksuz); cetvel Wikipedia sağlamasıyla (hilal uçları çizgisi) doğrulanır.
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
    # 2) Kanun eki cetvel, koddan bağımsız (G = en): A ½G (uçkurluk dikişinden dış dairenin merkezine), F dış daire çapı ½G, C merkezler arası 1/16 G,
    #    D iç daire çapı 0,4G, E iç dairenin gönder yanı kenarından yıldız çevrel dairesinin gönder yanı kenarına ⅓G, B yıldız çevrel dairesi ¼G (bir ucu göndere bakar),
    #    L boy 1½G, M uçkurluk 1/30 G. Sağlama: iç dairenin sol kenarı hilal uçlarını birleştiren çizgiden 0,34875G, yıldızın sol ucu o çizgiyi 0,0154G geçer.
    #    Eski kod E'yi iç dairenin uç yanındaki kenarından ölçüyordu (yıldız 0,4G sağdaydı) ve eski denetim aynı formülü kullandığı için yakalamıyordu.
    import math,random
    def kanun(G,hem):
      M=G/30 if hem else 0;ox=M+G/2;cy=G/2;ix=ox+G/16;R=G/8;sx=ix-.2*G+G/3+R;ri=R*math.sin(math.pi/10)/math.sin(math.pi*.7)
      yp=[(sx+math.cos(math.pi+k*math.pi/5)*(ri if k%2 else R),cy+math.sin(math.pi+k*math.pi/5)*(ri if k%2 else R)) for k in range(10)]
      def ic(x,y,P):
        c=False;j=len(P)-1
        for i in range(len(P)):
          if (P[i][1]>y)!=(P[j][1]>y) and x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]:c=not c
          j=i
        return c
      def renk(x,y):
        if x<M:return 'B'
        if (x-ox)**2+(y-cy)**2<(G/4)**2 and not (x-ix)**2+(y-cy)**2<(.2*G)**2:return 'B'
        return 'B' if ic(x,y,yp) else 'A'
      def kenar(x,y,e=2.0):
        return any(renk(x+dx,y+dy)!=renk(x,y) for dx,dy in ((e,0),(-e,0),(0,e),(0,-e),(e,e),(-e,-e),(e,-e),(-e,e)))
      xk=ox+((G/4)**2-(.2*G)**2+(G/16)**2)/(2*G/16)
      return M,renk,kenar,dict(icSol_uclar=(xk-(ix-.2*G))/G,yildizUcu_gecer=(xk-(sx-R))/G,yildizMerkez=(sx-M)/G)
    for hem in (False,True):
      G=600;M,renk,kenar,sag=kanun(G,hem)
      if abs(sag['icSol_uclar']-.34875)>1e-4 or abs(sag['yildizUcu_gecer']-.0154)>3e-4:kotu.append(('cetvel sağlaması',hem,sag))
      rnd=random.Random(1923);pts=[]
      while len(pts)<5000:
        x=rnd.uniform(0,M+1.5*G);y=rnd.uniform(0,G)
        if rnd.random()<.7:x=rnd.uniform(M+G*.2,M+G*1.0);y=rnd.uniform(G*.2,G*.8)  # ay-yıldız çevresi sık
        if not kenar(x,y):pts.append((x,y))
      r=await pg.evaluate("""([hem,pts])=>{const G=600,M=hem?G/30:0,c=document.createElement('canvas');c.width=Math.round(G*1.5+M);c.height=G;const q=c.getContext('2d');const L=turkBayragi(q,0,0,G,hem);
        const d=q.getImageData(0,0,c.width,c.height).data;return {L,renk:pts.map(([x,y])=>{const i=(Math.floor(y)*c.width+Math.floor(x))*4;return d[i]>200&&d[i+1]>200&&d[i+2]>200?'B':(d[i]>180&&d[i+1]<60?'A':'?')})}}""",[hem,pts])
      if abs(r['L']-(M+G*1.5))>.5:kotu.append(('boy',hem,r['L']))
      yanlis=[(round(x),round(y),renk(x,y),r['renk'][i]) for i,(x,y) in enumerate(pts) if renk(x,y)!=r['renk'][i]]
      print('uçkurluk' if hem else 'uçkurluksuz','örnek',len(pts),'yanlış',len(yanlis),'yıldız merkezi',round(sag['yildizMerkez'],4),'G', yanlis[:5])
      if yanlis:kotu.append(('cetvel dışı piksel',hem,len(yanlis),yanlis[:5]))
    # 3) oyundaki dokular
    await pg.click('#lang .btn[data-lang=tr]');await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{SAVE.tips={gas:1,fork:1,strap:1,drone:1,cam:1,off:1,kanat:1,night:1,adas:1};startGame('free',0)}");await pg.wait_for_timeout(8000)
    o=await pg.evaluate("""()=>{const out=[];scene.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.material.map.image)return;const im=m.material.map.image;if(!im.getContext)return;let d;try{d=im.getContext('2d').getImageData(Math.round(im.width*.6),Math.round(im.height*.08),1,1).data}catch(e){return};
       const p=m.geometry.parameters||{};if((m.parent&&m.parent.userData.bayrak)||m===world.flag)out.push([im.width/im.height,p.width&&p.height?p.width/p.height:null,d[0],d[1]])});return out}""")
    for a in o:
      if abs(a[0]-(1.5+1/30))>.01 or (a[1] and abs(a[1]-(1.5+1/30))>.01): kotu.append(('oyundaki bayrak oranı',a))
    print('oyundaki bayrak:',len(o))
    await b.close()
asyncio.run(main())
print('SONUÇ',kotu)
sys.exit(1 if kotu else 0)
