# Islak asfaltta ışık yansıması denetimi (js/islak-yansima.js, 25 Aralık 2026).
#  Y1 kuru havada yansıma yok.  Y2 yağmurlu akşamda ıslaklık birkaç saniyede 1'e yaklaşır, en az bir far/stop/lamba yansıması çizilir.
#  Y3 yağmur durunca kurur, yansımalar söner.  Y4 Grafik Düşük'te yansıma yok.  Y5 sayfa hatası yok.
# Kareler: /tmp/yansima/<bölge>-*.png (844x390 yatay telefon).
import os,sys
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
os.makedirs('/tmp/yansima',exist_ok=True)
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,trakya').split(',')
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':844,'height':390});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""(()=>{const cbs=[];let T=0;window.__adim=(n)=>{for(let k=0;k<n;k++){T+=1000/30;const c=cbs.splice(0);for(const f of c)try{f(T)}catch(e){console.error(e)}}};window.requestAnimationFrame=f=>{cbs.push(f);return cbs.length};window.__oto=setInterval(()=>window.__adim(1),40)})()""")
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    # yazılımla çizim (swiftshader) Otomatik'te Düşük seçer; denetim Orta'da çalışır
    pg.evaluate("window.GrafikAyar&&GrafikAyar.ayarla('orta')")
    for r in REG:
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500);pg.evaluate("clearInterval(window.__oto)")
        kuru=pg.evaluate("(()=>{G.rain=false;phase='drive';for(let k=0;k<60;k++)window.__adim(1);return ISLAK.adet()})()")
        if kuru: kotu.append((r,'Y1 kuruda yansıma',kuru))
        # yağmurlu akşam: önde ve karşıda trafik olsun
        y=pg.evaluate("""(()=>{G.rain=true;setTOD('aksam');phase='drive';const v=truck.v;
          let n=0;for(const c of TRAF){if(n>=4)break;c.on=true;c.g.visible=true;c.i=G.ri+30+n*25;c.dir=n%2?1:-1;c.off=n%2?LANE:-LANE;c.cur=c.spd=0;n++}
          for(let k=0;k<240;k++)window.__adim(1);return {isl:+ISLAK.islak().toFixed(2),adet:ISLAK.adet()}})()""")
        print(r,'yağmur akşam',y)
        if y['isl']<.85 or y['adet']<1: kotu.append((r,'Y2',y))
        pg.evaluate('window.__oto=setInterval(()=>window.__adim(1),40)');pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/yansima/{r}-aksam.png')
        g=pg.evaluate("(()=>{setTOD('gece');return ISLAK.adet()})()");pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/yansima/{r}-gece.png');pg.evaluate('clearInterval(window.__oto)');print(r,'gece',g)
        d=pg.evaluate("(()=>{G.rain=false;for(let k=0;k<900;k++)window.__adim(1);return {isl:+ISLAK.islak().toFixed(3),adet:ISLAK.adet()}})()");print(r,'kuruyunca',d)
        if d['isl']>.02: kotu.append((r,'Y3',d))
        if pg.evaluate("!!(window.GRAFIK&&window.GrafikAyar)"):
            q=pg.evaluate("(()=>{G.rain=true;GrafikAyar.ayarla('dusuk');GRAFIK.uygula&&GRAFIK.uygula();for(let k=0;k<120;k++)window.__adim(1);const a=ISLAK.adet(),s=GRAFIK.seviye();GrafikAyar.ayarla('orta');G.rain=false;return {a,s}})()");print(r,'düşük',q)
            if q['s']=='dus' and q['a']: kotu.append((r,'Y4',q))
        pg.evaluate("window.__oto=setInterval(()=>window.__adim(1),40);toMenu()");pg.wait_for_timeout(300)
    if errs: kotu.append(('sayfa','Y5',errs[:3]))
print('SONUC',kotu)
sys.exit(1 if kotu else 0)
