# Hava seçimi denetimi (js/hava-secim.js, 25 Aralık 2026).
#  H1 Serbest Sürüş menüsünde beş seçenek (Otomatik, Açık, Yağmurlu, Karlı, Sisli); yeni oyuncuda Otomatik seçili.
#  H2 her seçim kendi havasını kurar: Yağmurlu → G.rain; Karlı → kar tanecikleri görünür, yağmur yok; Sisli → görüş ≤ 180 m (Karadeniz/Bolu'da yoğun sis kesimi açık); Açık → yağmur, kar, sis yok.
#  H3 Otomatik: 200 seçimde yaz-kış ve bölge iklimine uyar (Hatay'da kar hiç yok); her seçim dört havadan biri.
#  H4 kariyer seferinin havası değişmez.  H5 sayfa hatası yok.
# Kareler: /tmp/hava/<bölge>-<hava>.png (844x390).
import os,sys,json
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
os.makedirs('/tmp/hava',exist_ok=True)
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,sivas,karadeniz').split(',')
kotu=[]
DURUM="""(()=>{const Y=window.YOGUN_SIS&&YOGUN_SIS();return {wx:G.wx,rain:!!G.rain,kar:!!(world.snow&&world.snow.pts.visible),far:Math.round(scene.fog.far),sis:!!(Y&&Y.S&&Y.S.on)}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':844,'height':390});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(900);pg.evaluate("pickLang('tr');window.GrafikAyar&&GrafikAyar.ayarla('orta');SAVE.tab='free';renderMenu()")
    m=pg.evaluate("(()=>{const c=[...document.querySelectorAll('#mBody [data-wx]')];return {n:c.length,on:(c.find(e=>e.classList.contains('on'))||{}).dataset?.wx,ad:c.map(e=>e.textContent)}})()")
    print('menü',m)
    if m['n']!=5 or m['on']!='oto': kotu.append(('H1',m))
    for r in REG:
        for w in ['clear','rain','snow','fog']:
            pg.evaluate(f"SAVE.wx='{w}';SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4200)
            d=pg.evaluate(DURUM);print(r,w,d)
            ok={'clear':not d['rain'] and not d['kar'] and not d['sis'],'rain':d['rain'] and not d['kar'],'snow':d['kar'] and not d['rain'],'fog':(d['far']<=180 or d['sis']) and not d['rain']}[w] and d['wx']==w
            if not ok: kotu.append(('H2',r,w,d))
            if w in('snow','fog'): pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/hava/{r}-{w}.png')
            pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    o=pg.evaluate("""(()=>{const say=(r)=>{const c={clear:0,rain:0,snow:0,fog:0};for(let i=0;i<200;i++)c[HAVA.oto(r)]++;return c};return {sivas:say('sivas'),hatay:say('hatay'),karadeniz:say('karadeniz'),ay:new Date().getMonth()}})()""")
    print('otomatik',o)
    if o['hatay']['snow']>0 or sum(o['sivas'].values())!=200: kotu.append(('H3',o))
    pg.evaluate("SAVE.wx='snow'");n=pg.evaluate("(()=>{for(let n=7;n<300;n++){const j=sefer(n);if(j.rain&&!REGIONS[j.reg].snow)return n}return -1})()")
    if n>0:
        pg.evaluate(f"startGame('career',{n})");pg.wait_for_timeout(4500);d=pg.evaluate(DURUM);print('kariyer yağmurlu sefer',n,d)
        if not d['rain'] or d['kar']: kotu.append(('H4',d))
    if errs: kotu.append(('H5',errs[:3]))
print('SONUC',kotu)
sys.exit(1 if kotu else 0)
