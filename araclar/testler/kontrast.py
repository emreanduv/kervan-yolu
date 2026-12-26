#!/usr/bin/env python3
"""Okunurluk denetimi (G154): menülerde ve SÜRÜŞ EKRANINDA her yazı, gerçekte üstünde durduğu zemine göre ölçülür.
Aydınlık ve koyu tema, Türkçe, dik ve yatay telefon. Normal yazı en az 4,5:1, büyük/kalın en az 3:1.
Gradyan zeminde bütün renk durakları, yarı saydam panelde hem parlak hem karanlık sahne denenir; en kötüsü sayılır.
Kullanım: python3 araclar/testler/kontrast.py [www klasörü]. Sorun varsa ya da sürüş ekranı ölçülemezse çıkış 1."""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WWW = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(KOK, "www")
OLC = r"""() => {
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4 }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]) };
  const renkler = s => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map(m => { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0],p[1],p[2],p.length>3?p[3]:1] });
  const kar = (u,a) => [0,1,2].map(i => u[i]*u[3]+a[i]*(1-u[3]));
  function zeminler(el) {   // olası zeminlerin listesi; altında yeterli dolgu yoksa null (yazı doğrudan sahnede)
    const kat = []; let ort = 0;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e); let k = [];
      if (/url\(/.test(cs.backgroundImage)) return null;
      if (/gradient/.test(cs.backgroundImage)) k = renkler(cs.backgroundImage);
      const c = renkler(cs.backgroundColor)[0]; if (!k.length && c && c[3] > 0) k = [c];
      if (!k.length || e === document.body || e === document.documentElement) continue;
      kat.push(k); ort = 1-(1-ort)*(1-Math.min(...k.map(x => x[3]))); if (ort > .985) break;
    }
    if (ort < .5) return null;
    let z = [[255,255,255],[0,0,0]];
    for (const k of kat.reverse()) z = z.flatMap(a => k.map(u => kar(u,a))).filter((v,i,l) => l.findIndex(o => o.join() === v.join()) === i).slice(0,64);
    return z;
  }
  const sorun = [], gor = new Set(); let olculen = 0;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement; if (!t || !el || gor.has(el) || /^(SCRIPT|STYLE|OPTION)$/.test(el.tagName)) continue; gor.add(el);
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    let gizli = false, pasif = false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) gizli = true; if (e.disabled) pasif = true; }
    if (gizli || pasif) continue;
    const cs = getComputedStyle(el), y = renkler(cs.color)[0], z = zeminler(el); if (!y || !z || y[3] === 0) continue; olculen++;
    const oran = Math.min(...z.map(b => { const a = lum(kar(y,b)), c = lum(b); return (Math.max(a,c)+.05)/(Math.min(a,c)+.05) }));
    const px = parseFloat(cs.fontSize), esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5;
    if (oran < esik) { let k = el; while (k && !k.id) k = k.parentElement; sorun.push(`${oran.toFixed(2)} < ${esik}  #${k ? k.id : '?'} .${(''+el.className).slice(0,20)}  "${t.slice(0,40)}"  ${cs.color}`) }
  }
  return { olculen, sorun };
}"""
def kos(ayar):
    tema, boy = ayar; cikti = []; surus = 0
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport=boy, locale="tr-TR")
        pg.goto("file://" + WWW + "/index.html"); pg.wait_for_timeout(700)
        pg.evaluate("t => { SAVE.tema = t; TEMA.uygula() }", tema)
        def olc(ad):
            s = pg.evaluate(OLC); cikti.append((ad, s["olculen"], s["sorun"])); return s["olculen"]
        olc("dil")
        pg.evaluate("document.querySelector('#lang .btn[data-lang=tr]').click()"); pg.wait_for_timeout(500)
        for i in range(pg.evaluate("document.querySelectorAll('.tab').length")):
            pg.evaluate("i => document.querySelectorAll('.tab')[i].click()", i); pg.wait_for_timeout(250); olc(f"menü sekme {i+1}")
        for s in pg.evaluate("SCRS"):
            pg.evaluate("s => show(s)", s); pg.wait_for_timeout(120); olc("ekran " + s)
        pg.evaluate("openSettings()"); pg.wait_for_timeout(500); n = olc("Ayarlar açık")
        if n < 10: cikti.append(("Ayarlar", 0, ["Ayarlar ekranı ölçülemedi"]))
        pg.evaluate("startGame('free')"); pg.wait_for_timeout(5000)
        surus = olc("sürüş serbest")
        pg.evaluate("startGame('career', 7)"); pg.wait_for_timeout(5000); olc("sefer belgesi")
        pg.evaluate("document.getElementById('docsOk').click()"); pg.wait_for_timeout(600)
        pg.evaluate("toast('Deneme uyarısı'); setAct('TESLİM ET', () => {})"); pg.wait_for_timeout(300)
        surus = min(surus, olc("sürüş sefer"))
        for ad, ac, kap in (("kısa yol", "KISA.ac({A:20,B:200,yon:1,geri:false})", "kisaD"),):
            pg.evaluate(ac); pg.wait_for_timeout(300); n = olc(ad)
            if n < 6: cikti.append((ad, 0, [ad + " penceresi ölçülemedi"]))
            pg.evaluate("i => document.getElementById(i).classList.remove('on')", kap)
        if os.environ.get("KARE"): pg.screenshot(path=os.path.join(os.environ["KARE"], f"{tema}-{boy['width']}.png"))
        b.close()
    return tema, boy, surus, cikti
if __name__ == "__main__":
    ayar = [(t, {"width": w, "height": h}) for t in ("aydinlik", "koyu") for w, h in ((390, 844), (844, 390))]
    hata = 0; gorulen = set()
    with ThreadPoolExecutor(4) as h:
        for tema, boy, surus, cikti in h.map(kos, ayar):
            print(f"== {tema} {boy['width']}x{boy['height']}: {sum(c[1] for c in cikti)} yazı ölçüldü, sürüş ekranında {surus}")
            if surus < 8: hata += 1; print("  HATA: sürüş ekranı ölçülemedi")
            for ad, _, s in cikti:
                for x in s:
                    hata += 1
                    if (tema, x) not in gorulen: gorulen.add((tema, x)); print(f"  {ad}: {x}")
    print("hata =", hata); sys.exit(1 if hata else 0)
