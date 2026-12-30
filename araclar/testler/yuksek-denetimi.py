# Grafik Yüksek efektleri denetimi (js/yuksek.js, 30 Aralık 2026).
#  U1 Yüksek'te parlama zinciri kurulur ve çizer; Orta/Düşük'te hiç kurulmaz (renderer.render doğrudan).
#  U2 yağmurlu akşam Yüksek'te ıslak yol yansıması açılır (refK>0), kuruyunca söner.
#  U3 gündüz yağmursuz Orta ve Yüksek'te kuş sürüsü görünür; gece, yağmurda ve Düşük'te görünmez.
#  U4 sisli sabah Yüksek'te ışık huzmesi görünür; Orta'da görünmez.
#  U5 ölçüm göstergesinden efektler kapatılınca hepsi söner.  U6 sayfa hatası yok.
# Kareler: /tmp/yuksek/<bölge>-<durum>-<acik|kapali>.png (844x390), aynı kare efektli/efektsiz.
import os,sys
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
os.makedirs('/tmp/yuksek',exist_ok=True)
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara').split(',')
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':844,'height':390});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""(()=>{const cbs=[];let T=0;window.__adim=(n)=>{for(let k=0;k<n;k++){T+=1000/30;const c=cbs.splice(0);for(const f of c)try{f(T)}catch(e){console.error(e)}}};window.requestAnimationFrame=f=>{cbs.push(f);return cbs.length};window.__oto=setInterval(()=>window.__adim(1),40)})()""")
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    def kare(ad):
        # kare tarayıcıya ancak gerçek bir çizim turunda düşer: birkaç gerçek kare çalıştır
        pg.evaluate("document.querySelectorAll('.coach,#coach,.ipucu,.rehber').forEach(e=>e.style.display='none')")
        for d,son in ((False,'acik'),(True,'kapali')):
            pg.evaluate(f"YUKSEK.kapat({'true' if d else 'false'});window.__oto=setInterval(()=>window.__adim(1),40)")
            pg.wait_for_timeout(1300);pg.screenshot(path=f'/tmp/yuksek/{ad}-{son}.png');pg.evaluate('clearInterval(window.__oto)')
        pg.evaluate('YUKSEK.kapat(false)')
    for r in REG:
        pg.evaluate("GrafikAyar.ayarla('yuksek')")
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4500);pg.evaluate("clearInterval(window.__oto)")
        # U3 gündüz kuş
        d=pg.evaluate("(()=>{G.rain=false;setTOD('ogle');phase='drive';window.__adim(60);return YUKSEK.durum()})()");print(r,'öğle yüksek',d)
        if not d['parlama']: kotu.append((r,'U1 parlama yok',d))
        if not d['kus']: kotu.append((r,'U3 kuş yok',d))
        kare(f'{r}-ogle')
        # U2 yağmurlu akşam
        y=pg.evaluate("(()=>{G.rain=true;setTOD('aksam');window.__adim(240);return YUKSEK.durum()})()");print(r,'yağmur akşam',y)
        if y['yansima']<.2: kotu.append((r,'U2 yansıma yok',y))
        kare(f'{r}-yagmur')
        g=pg.evaluate("(()=>{setTOD('gece');window.__adim(20);return YUKSEK.durum()})()");print(r,'yağmur gece',g)
        if g['kus']: kotu.append((r,'U3 gece kuş',g))
        kare(f'{r}-gece')
        k=pg.evaluate("(()=>{G.rain=false;setTOD('ogle');window.__adim(500);return YUKSEK.durum()})()");print(r,'kuruyunca',k)
        if k['yansima']>.02: kotu.append((r,'U2 kurumadı',k))
        # U4 sisli sabah huzme
        h=pg.evaluate("(()=>{setTOD('sabah');if(window.SIS)SIS.U.sisGuc.value=.8;window.__adim(60);const s=YUKSEK.durum();return s})()");print(r,'sisli sabah',h)
        if not h['huzme']: kotu.append((r,'U4 huzme yok',h))
        kare(f'{r}-sabah')
        # U5 gösterge kapatınca
        c=pg.evaluate("(()=>{YUKSEK.kapat(true);window.__adim(30);const s=YUKSEK.durum();YUKSEK.kapat(false);return s})()");print(r,'kapalı',c)
        if c['parlama'] or c['huzme'] or c['kus']: kotu.append((r,'U5 kapanmadı',c))
        # Orta: parlama ve huzme yok, kuş var
        o=pg.evaluate("(()=>{GrafikAyar.ayarla('orta');setTOD('sabah');window.__adim(30);return YUKSEK.durum()})()");print(r,'orta',o)
        if o['parlama'] or o['huzme']: kotu.append((r,'U1/U4 Orta’da açık',o))
        q=pg.evaluate("(()=>{GrafikAyar.ayarla('dusuk');window.__adim(30);return YUKSEK.durum()})()");print(r,'düşük',q)
        if q['parlama'] or q['huzme'] or q['kus']: kotu.append((r,'Düşük’te açık',q))
        pg.evaluate("GrafikAyar.ayarla('yuksek');window.__oto=setInterval(()=>window.__adim(1),40);toMenu()");pg.wait_for_timeout(300)
    if errs: kotu.append(('sayfa','U6',errs[:3]))
print('SONUC',kotu)
sys.exit(1 if kotu else 0)
