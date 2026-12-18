# Kervan Yolu lansman reels: ekran yazıları (1080x1920, saydam PNG)
from playwright.sync_api import sync_playwright
import os,sys
DIL=sys.argv[1] if len(sys.argv)>1 else 'tr'
F='file:///home/claude/emreanduv-tamga-yolu/pazarlama/haftalik-turk-yapimi/fonts/'
L='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
E='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF'
def ff(a,d,w): return ''.join(f"@font-face{{font-family:'{a}';font-weight:{w};src:url({F}{d}-{k}-{w}-normal.woff2);unicode-range:{r}}}" for k,r in (('latin',L),('latin-ext',E)))
CSS=ff('Kanit','kanit',700)+ff('DM','dm-sans',700)+ff('DM','dm-sans',500)+ff('Corm','cormorant-garamond',600)+'''
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent;overflow:hidden;color:#fdf3d7;font-family:DM}
.c{position:absolute;left:0;right:0;text-align:center}
.t{font:700 120px/1.02 Kanit;text-shadow:0 0 30px #ffb34788,0 6px 24px #000}
.ust{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(#05070fcc,#05070f00)}
.alt{position:absolute;left:0;right:0;top:960px;height:960px;background:linear-gradient(#05070f00,#05070fc0 35%,#05070fd8)}
.etk{position:absolute;top:96px;left:56px;font:700 30px DM;letter-spacing:.24em;color:#e9b44c}
.kart{position:absolute;left:64px;right:150px;top:1170px}
.kart .a{font:700 112px/1.0 Kanit;text-shadow:0 0 24px #ffb34766}
.kart .b{margin-top:22px;font:700 46px/1.3 DM;color:#f4b23c}
'''
NOTE='<svg style="width:38px;height:38px;vertical-align:-6px;margin-right:12px" viewBox="0 0 24 24"><path fill="#f4b23c" d="M9 3v11.6A4 4 0 1 0 11 18V8h8V3z"/></svg>'
def kart(etk,a,b): return f'<div class="ust"></div><div class="etk">KERVAN YOLU · {etk}</div><div class="alt"></div><div class="kart"><div class="a">{a}</div><div class="b">{b}</div></div>'
IKON='file:///home/claude/kervan-yolu/store/play-icon-512.png'
T={'tr':dict(
 hook=('Bu kanadı','şu virajdan','geçirebilir misin?'),
 liman=('LİMAN','Limandan yükle','Kanatlar gemide, vinç iş başında'),
 gemi=('LİMAN','Gerçek limanlar','Kanatlar güvertede, sıra sende'),
 otoyol=('YOL','Gerçek yollar','Rotalar haritadaki gerçek yollardan'),
 koridor=('KIŞ','Karda tek şerit','Kar duvarlarının arasından geç'),
 gece=('GECE','Gece yolu','Pencerelerde ışık, karşıdan farlar'),
 yagmur=('HAVA','Yağmur','Islak asfalt, tekerlekten su sisi'),
 lamba=('ÖZEL YÜK','Tepe lambaları','Özel yükte dönen turuncu ışık'),
 montaj=('SAHA','Türbini kur','Paletli vinçle kanat göbeğe'),
 son=('App Store · Google Play','Ücretsiz indir · Reklamsız','Kervan Dönüyor · Mr. Anduv!')),
'en':dict(
 hook=('Can you take','this blade through','that bend?'),
 liman=('PORT','Load at the port','Blades on the ship, the crane at work'),
 gemi=('PORT','Real ports','Blades on deck, your turn'),
 otoyol=('ROAD','Real roads','Routes follow real-world roads'),
 koridor=('WINTER','One lane in snow','Squeeze between walls of snow'),
 gece=('NIGHT','Night run','Lit windows, oncoming headlights'),
 yagmur=('WEATHER','Rain','Wet asphalt, spray off the tyres'),
 lamba=('OVERSIZE LOAD','Beacons on','Rotating amber lights on special loads'),
 montaj=('SITE','Build the turbine','Crawler crane lifts the blade to the hub'),
 son=('App Store · Google Play','Free to download · No ads','Kervan Dönüyor · Mr. Anduv!'))}[DIL]
P={}
h=T['hook']
P['hook']=f'''<div style="position:absolute;left:0;right:0;top:0;height:760px;background:linear-gradient(#05070fe0,#05070fa8 60%,#05070f00)"></div>
<div class="c" style="top:150px;font:700 34px DM;letter-spacing:.3em;color:#e9b44c">KERVAN YOLU</div>
<div class="c t" style="top:230px">{h[0]}</div><div class="c t" style="top:352px">{h[1]}</div><div class="c t" style="top:474px;color:#f4b23c">{h[2]}</div>'''
for k in ['liman','gemi','otoyol','koridor','gece','yagmur','lamba','montaj']: P[k]=kart(*T[k])
s=T['son']
P['son']=f'''<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#0b1022d0,#05070ff0)"></div>
<div class="c" style="top:250px"><img src="{IKON}" style="width:300px;height:300px;border-radius:66px;box-shadow:0 18px 60px #000a,0 0 0 4px #e9b44c55"></div>
<div class="c t" style="top:590px;font-size:150px">Kervan Yolu</div>
<div class="c" style="top:750px;font:700 44px DM;letter-spacing:.32em;color:#e9b44c">TRUCK SIMULATOR</div>
<div class="c" style="top:870px"><span style="display:inline-block;padding:24px 48px 22px;border:3px solid #e9b44c;border-radius:999px;font:700 50px DM;background:#0b0d18">{s[0]}</span></div>
<div class="c" style="top:1010px;font:700 46px DM;color:#8ff0a4">{s[1]}</div>
<div class="c" style="top:1130px;font:500 36px DM;color:#fdf3d7cc">{NOTE}{s[2]}</div>
<div class="c" style="top:1300px;font:600 56px Corm;color:#e9b44c">Bir Mr. Anduv! yapımıdır.</div>'''
H=os.path.abspath('o.html')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1920})
    for k,v in P.items():
        open(H,'w').write(f'<html><head><meta charset=utf-8><style>{CSS}</style></head><body>{v}</body></html>');pg.goto('file://'+H)
        for f in ("700 100px Kanit","700 40px DM","500 40px DM","600 40px Corm"): pg.evaluate(f"document.fonts.load('{f}','ıİşŞğĞçÇöÖüÜ')")
        pg.wait_for_timeout(500);pg.screenshot(path=f'ov-{DIL}-{k}.png',omit_background=True)
    b.close()
print('ok')
