import json
from playwright.sync_api import sync_playwright
F='file:///home/claude/emreanduv-tamga-yolu/pazarlama/haftalik-turk-yapimi/fonts/'
L='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
E='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF'
def ff(a,d,w): return ''.join(f"@font-face{{font-family:'{a}';font-weight:{w};src:url({F}{d}-{k}-{w}-normal.woff2);unicode-range:{r}}}" for k,r in (('latin',L),('latin-ext',E)))
CSS=ff('Kanit','kanit',700)+ff('Kanit','kanit',600)+ff('DM','dm-sans',700)+ff('DM','dm-sans',500)+ff('Corm','cormorant-garamond',600)+'''
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent;overflow:hidden;color:#fdf3d7;font-family:DM}
.c{position:absolute;left:0;right:0;text-align:center}.g{color:#f4b23c}
.t{font:700 120px/1 Kanit;text-shadow:0 0 30px #ffb34788,0 6px 24px #000}
.sh{text-shadow:0 3px 14px #000c}
'''
NOTE='<svg style="width:40px;height:40px;vertical-align:-6px;margin-right:12px" viewBox="0 0 24 24"><path fill="#f4b23c" d="M9 3v11.6A4 4 0 1 0 11 18V8h8V3z"/></svg>'
R=json.load(open('rotalar.json'))
AD={'marmara':('Marmara','Bandırma Limanı','Balıkesir Yaylası'),'ege':('Ege','Aliağa Limanı','Bergama Tepeleri'),'sivas':('İç Anadolu','Samsun Limanı','Sivas Yaylası'),
'trakya':('Trakya','Tekirdağ Limanı','Ganos Dağı'),'canakkale':('Çanakkale','Karabiga Limanı','Biga Tepeleri'),'hatay':('Hatay','İskenderun Limanı','Belen Geçidi'),
'karadeniz':('Karadeniz','Trabzon Limanı','Çaykara Yaylası'),'kapadokya':('Kapadokya','Mersin Limanı','Niğde-Kayseri Yaylası')}
def nf(x): return f"{x:,.0f}".replace(',','.')
def harita(k):
    legs=R[k]['legs']; pts=legs[-1]
    xs=[p[0] for p in pts];ys=[p[1] for p in pts];w=max(xs)-min(xs);h=max(ys)-min(ys);s=210/max(w,h,1)
    ox=(260-w*s)/2-min(xs)*s; oy=(260+h*s)/2+min(ys)*s
    P=[(p[0]*s+ox, oy-p[1]*s) for p in pts]
    d='M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in P)
    a,b=P[0],P[-1]
    return f'''<svg width="260" height="260" viewBox="0 0 260 260"><rect x="0" y="0" width="260" height="260" rx="22" fill="#0b0d18" opacity=".55"/>
<path d="{d}" fill="none" stroke="#f4b23c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px #ffb347)"/>
<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="10" fill="#fdf3d7" stroke="#0b0d18" stroke-width="3"/><circle cx="{b[0]:.1f}" cy="{b[1]:.1f}" r="12" fill="#f4b23c" stroke="#0b0d18" stroke-width="3"/>
<text x="246" y="34" text-anchor="end" font-family="DM" font-weight="700" font-size="20" fill="#fdf3d7aa">K ↑</text></svg>'''
P={}
P['kanca']=f'''<div style="position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(#05070fe8,#05070fb0 60%,#05070f00)"></div>
<div class="c" style="top:300px;font:700 34px DM;letter-spacing:.3em;color:#e9b44c">KERVAN YOLU 1.1.8</div>
<div class="c t" style="top:370px">Gerçek</div><div class="c t" style="top:490px">haritalar</div>
<div class="c" style="top:640px;font:700 56px DM;color:#f4b23c" >8 bölge · gerçek rotalar</div>
<div class="c sh" style="top:1500px;font:700 40px DM">{NOTE}Bu Yollar Bizim · Mr. Anduv!</div>'''
keys=list(AD)
for i,k in enumerate(keys):
    ad,fr,to=AD[k]; r=R[k]; ayak='2 ayak · ' if len(r['legs'])>1 else ''
    P[k]=f'''<div style="position:absolute;left:0;right:0;top:0;height:260px;background:linear-gradient(#05070fcc,#05070f00)"></div>
<div style="position:absolute;top:90px;left:56px;font:700 30px DM;letter-spacing:.24em;color:#e9b44c">GERÇEK HARİTALAR</div>
<div style="position:absolute;top:84px;right:56px;font:700 40px Kanit;color:#fdf3d7">{i+1}<span style="color:#fdf3d799"> / 8</span></div>
<div style="position:absolute;left:0;right:0;top:1040px;height:740px;background:linear-gradient(#05070f00,#05070fcc 28%,#05070fd0 72%,#05070f00)"></div>
<div style="position:absolute;left:56px;top:1190px">{harita(k)}</div>
<div style="position:absolute;left:350px;right:40px;top:1196px">
 <div style="font:700 86px/1 Kanit;text-shadow:0 0 24px #ffb34766">{ad}</div>
 <div style="margin-top:22px;font:700 36px/1.25 DM">{fr}<br><span class="g">→ {to}</span></div>
 <div style="margin-top:20px;font:500 30px DM;color:#fdf3d7cc">{ayak}{str(r['km']).replace('.',',')} km gerçek rota</div>
 <div style="margin-top:6px;font:500 30px DM;color:#fdf3d7cc">{nf(max(0,r['hmin']))} → {nf(r['hmax'])} m rakım</div></div>'''
P['final']='''<div style="position:absolute;inset:0;background:linear-gradient(#05070f00 20%,#05070fb0 45%,#05070fb0 65%,#05070f00 85%)"></div>
<div class="c t" style="top:700px;font-size:92px;line-height:1.12">Gerçek rota.<br>Gerçek arazi.<br><span class="g">Gerçek binalar.</span></div>
<div class="c sh" style="top:1110px;font:500 30px DM;color:#fdf3d7cc">Harita: © OpenStreetMap katkıda bulunanlar · Yükseklik: Copernicus DEM</div>'''
P['son']=f'''<div style="position:absolute;inset:0;background:#05070fdc"></div>
<div class="c t" style="top:560px;font-size:150px">Kervan Yolu</div>
<div class="c" style="top:740px;font:700 52px DM;color:#f4b23c">Gerçek haritalar · 1.1.8</div>
<div class="c" style="top:880px"><span style="display:inline-block;padding:22px 44px 20px;border:3px solid #e9b44c;border-radius:999px;font:700 46px DM;background:#0b0d18">App Store'da · İlk 3 sefer ücretsiz</span></div>
<div class="c" style="top:1040px;font:500 38px DM;color:#fdf3d7cc">{NOTE}Bu Yollar Bizim · Mr. Anduv!</div>
<div class="c" style="top:1180px;font:600 60px Corm;color:#e9b44c">Bir Mr. Anduv! yapımıdır.</div>'''
H='/tmp/claude-0/-home-claude/5baccc75-3cee-5d53-aeba-deee00d6882b/scratchpad/r118/o.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1920})
    for k,v in P.items():
        open(H,'w').write(f'<html><head><meta charset=utf-8><style>{CSS}</style></head><body>{v}</body></html>');pg.goto('file://'+H)
        pg.evaluate("document.fonts.load('700 100px Kanit','ıİşŞğĞçÇöÖüÜ')");pg.wait_for_timeout(500)
        pg.screenshot(path=f'ov-{k}.png',omit_background=True)
    b.close()
print('ok')
