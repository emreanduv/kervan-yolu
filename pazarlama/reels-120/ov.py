from playwright.sync_api import sync_playwright
import os
F='file:///home/claude/emreanduv-tamga-yolu/pazarlama/haftalik-turk-yapimi/fonts/'
L='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
E='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF'
def ff(a,d,w): return ''.join(f"@font-face{{font-family:'{a}';font-weight:{w};src:url({F}{d}-{k}-{w}-normal.woff2);unicode-range:{r}}}" for k,r in (('latin',L),('latin-ext',E)))
CSS=ff('Kanit','kanit',700)+ff('Kanit','kanit',600)+ff('DM','dm-sans',700)+ff('DM','dm-sans',500)+ff('Corm','cormorant-garamond',600)+'''
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent;overflow:hidden;color:#fdf3d7;font-family:DM}
.c{position:absolute;left:0;right:0;text-align:center}.g{color:#f4b23c}
.t{font:700 132px/1 Kanit;text-shadow:0 0 30px #ffb34788,0 6px 24px #000}
.sh{text-shadow:0 3px 14px #000c}
.ust{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(#05070fcc,#05070f00)}
.alt{position:absolute;left:0;right:0;top:1180px;height:740px;background:linear-gradient(#05070f00,#05070fc8 30%,#05070fd8)}
.etk{position:absolute;top:96px;left:56px;font:700 30px DM;letter-spacing:.24em;color:#e9b44c}
.say{position:absolute;top:88px;right:56px;font:700 40px Kanit}
.kart{position:absolute;left:64px;right:64px;top:1370px}
.kart .a{font:700 104px/1.02 Kanit;text-shadow:0 0 24px #ffb34766}
.kart .b{margin-top:22px;font:700 44px/1.3 DM;color:#f4b23c}
.kart .d{margin-top:14px;font:500 34px/1.35 DM;color:#fdf3d7d8}
.cz{position:absolute;left:64px;top:1370px;width:10px;height:0}
'''
NOTE='<svg style="width:40px;height:40px;vertical-align:-6px;margin-right:12px" viewBox="0 0 24 24"><path fill="#f4b23c" d="M9 3v11.6A4 4 0 1 0 11 18V8h8V3z"/></svg>'
def kart(etk,a,b,d='',say=''):
    s=f'<div class="say">{say}</div>' if say else ''
    return f'''<div class="ust"></div><div class="etk">{etk}</div>{s}<div class="alt"></div>
<div class="kart"><div class="a">{a}</div><div class="b">{b}</div>{f'<div class="d">{d}</div>' if d else ''}</div>'''
P={}
P['kanca']=f'''<div style="position:absolute;left:0;right:0;top:0;height:980px;background:linear-gradient(#05070fe8,#05070fb8 62%,#05070f00)"></div>
<div class="c" style="top:290px;font:700 34px DM;letter-spacing:.3em;color:#e9b44c">KERVAN YOLU · YENİ SÜRÜM 1.2.0</div>
<div class="c t" style="top:370px">Acil</div><div class="c t" style="top:500px">görevler</div>
<div class="c" style="top:668px;font:700 56px DM;color:#f4b23c">Artık sadece tır değil.</div>
<div class="c sh" style="top:1560px;font:700 40px DM">{NOTE}Çöz Düğümü · Mr. Anduv!</div>'''
S='<span style="color:#fdf3d799"> / 5</span>'
P['ambulans']=kart('ACİL GÖREV','112 Ambulans','Türbinde iş kazası','Kırsalda hedef 30 dakika',f'1{S}')
P['jandarma']=kart('ACİL GÖREV','Jandarma','Kablo hırsızlığı ihbarı','Erken varırsan şüpheliler kaçamaz',f'2{S}')
P['servis']=kart('ACİL GÖREV','Servis aracı','Arızalı türbine yedek parça','Türbin durdukça üretim kaybı büyür',f'3{S}')
P['ekip']=kart('ACİL GÖREV','Saha ekibi','Denetim ekibini sahaya götür','Acele yok: yolcuları sarsma',f'4{S}')
P['itfaiye']=kart('ACİL GÖREV','Arazöz','Türbin dibinde çalı yangını','Yangın rüzgârla büyür',f'5{S}')
P['yangin']=kart('ACİL GÖREV','Su topuyla<br>söndür','','',f'5{S}')
P['siren']=kart('SİREN','Siren açık','Karşıdan gelenler sağa çeker','Hız uyarısı ve radar cezası yok')
P['adas']=kart('SÜRÜŞ YARDIMCILARI','Şerit takip','Hız sabitleyici · Hız sınırlayıcı','Sol alttaki düğmeler · Klavyede L, K, J')
P['cami']=kart('YOL BOYUNCA','Camiler','ve köylerin arasından geçen yollar')
P['bayrak']=kart('YOL BOYUNCA','Dalgalanan<br>Türk bayrakları','')
P['mola']=kart('YOL ÜSTÜ TESİSLER','Akaryakıt<br>istasyonları','Dinlenme tesisinde mola ver')
P['lokanta']=kart('YOL ÜSTÜ TESİSLER','Yöresel<br>lokantalar','Köfteci, menemenci, bölgenin yemeği')
P['muayene']=kart('YOL ÜSTÜ TESİSLER','Araç muayene<br>istasyonu','')
P['kisa']=f'''<div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(#05070fe0,#05070f00)"></div>
<div class="etk">KISA SEFER</div><div class="c t" style="top:160px;font-size:92px">Yol aktarması</div>
<div class="c sh" style="top:280px;font:700 40px DM;color:#f4b23c">Uzun yolun arası tek ekranda geçilir</div>'''
P['tir']=kart('TIR SEFERLERİ DE YERİNDE','8 bölge','gerçek rotalar · kanat, kule, nasel','')
P['son']=f'''<div style="position:absolute;inset:0;background:#05070fdc"></div>
<div class="c t" style="top:540px;font-size:150px">Kervan Yolu</div>
<div class="c" style="top:722px;font:700 52px DM;color:#f4b23c">1.2.0 · Acil görevler</div>
<div class="c" style="top:860px"><span style="display:inline-block;padding:22px 44px 20px;border:3px solid #e9b44c;border-radius:999px;font:700 46px DM;background:#0b0d18">App Store'da · İlk 3 sefer ücretsiz</span></div>
<div class="c" style="top:1020px;font:500 38px DM;color:#fdf3d7cc">{NOTE}Çöz Düğümü · Mr. Anduv!</div>
<div class="c" style="top:1160px;font:600 60px Corm;color:#e9b44c">Bir Mr. Anduv! yapımıdır.</div>'''
H=os.path.abspath('o.html')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1920})
    for k,v in P.items():
        open(H,'w').write(f'<html><head><meta charset=utf-8><style>{CSS}</style></head><body>{v}</body></html>');pg.goto('file://'+H)
        pg.evaluate("document.fonts.load('700 100px Kanit','ıİşŞğĞçÇöÖüÜ')");pg.evaluate("document.fonts.load('700 40px DM','ıİşŞğĞçÇöÖüÜ')");pg.wait_for_timeout(500)
        pg.screenshot(path=f'ov-{k}.png',omit_background=True)
    b.close()
print('ok')
