#!/usr/bin/env python3
"""Tam Sürüm hakkı iCloud eşitlemesinde kaybolmaz (www/js/tam-hak.js). Oyunun kendisi, sahte iCloud, iki cihaz; mağaza hiç cevap vermez (en kötü hal).
Hak iki kopyadan hangisindeyse, oyuncu hangisini seçerse seçsin ikisinde de ve hemen kalır; "Verilerimi sil" onu götüremez; kimsede yoksa kendiliğinden açılmaz.
Kullanım: python3 araclar/testler/tam-hak-denetimi.py   (CHROMIUM=yol: kurulu tarayıcı, BUL=yazı: yalnız adı geçen deneme). Sorun varsa çıkış 1."""
import functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
WWW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "www")
K, T = "kervanyolu_v1", "kervanyolu_tam"
GUN, SIMDI, hata = 86400000, int(time.time() * 1000), []


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()


class Sunucu(http.server.ThreadingHTTPServer):
    daemon_threads = True
    def handle_error(self, *a): pass


J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
def kayit(n, hak): return J({"lang": "tr", "money": n * 1000, "km": n * 50, "best": n, "done": {str(i + 1): 3 for i in range(n)}, "full": 1 if hak else 0, "tips": {"a": 1}, "tab": "free", "tod": "aksam", "reg": "marmara"})
def ozet(v):
    h = 5381
    for ch in v: h = ((h << 5) + h + ord(ch)) & 0xffffffff
    return f"{len(v)}:{h - (1 << 32) if h >= 1 << 31 else h}"
def yerel(n, hak): v = kayit(n, hak); return {K: v, K + "·t": str(SIMDI - 9 * GUN), K + "·h": ozet(v)}   # eski sürümün eşitlenmiş kaydı
def bulut(n, hak, t=None): return {K: J({"t": t or SIMDI - GUN, "v": kayit(n, hak)})}


KABUK = """(()=>{const Y=%s,L=localStorage;if(!L.getItem('_ekildi')){for(const k in Y)L.setItem(k,Y[k]);L.setItem('_ekildi','1');window.__bekle=%s}
window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',isPluginAvailable:()=>false,Plugins:{Esitle:{addListener:(a,f)=>(window.__din=window.__din||[]).push(f),yaz:o=>__yaz(JSON.stringify(o.degerler)),
 oku:async()=>{while(window.__bekle)await new Promise(r=>setTimeout(r,30));await new Promise(r=>setTimeout(r,250));return{icloud:true,degerler:JSON.parse(await __oku())}}}}}})()"""


class Cihaz:
    def __init__(self, b, port, depo, y, bekle=False):
        self.c = b.new_context(viewport={"width": 844, "height": 390}, locale="tr-TR"); self.c.set_default_timeout(60000); self.url = f"http://127.0.0.1:{port}/index.html"
        self.c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:", "blob:")) else r.abort())
        self.p = self.c.new_page(); self.p.expose_function("__oku", lambda: J(depo)); self.p.expose_function("__yaz", lambda x: depo.update(json.loads(x)))
        self.p.add_init_script(KABUK % (J(y), "true" if bekle else "false")); self.ac()
    def ac(self): self.p.goto(self.url, wait_until="load"); self.p.wait_for_timeout(1500)
    def ev(self, x, *a):
        for i in range(8):
            try: return self.p.evaluate(x, *a)
            except Exception:
                if i == 7: raise
                self.p.wait_for_timeout(800)
    def hak(self): return self.ev("()=>!!SAVE.full&&document.getElementById('bFull').hidden")
    def km(self): return self.ev("()=>SAVE.km")
    def bekle(self, js, ms=30000):
        t = time.time() + ms / 1000
        while time.time() < t:
            if self.ev(js): return True
            self.p.wait_for_timeout(200)
        return False
    def dokun(self): self.ev("()=>{for(const t of ['pointerdown','pointerup'])document.body.dispatchEvent(new PointerEvent(t,{bubbles:true}))}")
    def oyna(self): self.dokun(); self.ev("()=>{window.__bekle=false;SAVE.done={...SAVE.done,6:3};SAVE.km=300;save()}")
    def sec(self, s):
        if not self.bekle("()=>!!document.getElementById('esitle-soru')"): raise AssertionError("soru çıkmadı")
        if s == "cihaz" and not self.p.locator("#esitle-soru [data-secim=cihaz]").count():   # ilk pencere "sonra" der; yeniden açılınca iki kayıt sorulur
            self.p.wait_for_timeout(900); self.p.locator("#esitle-soru [data-secim=sonra]").click(); self.p.wait_for_timeout(2500); self.ac(); return self.sec(s)
        self.p.wait_for_timeout(900); self.p.locator(f"#esitle-soru [data-secim={s}]").click(); self.p.wait_for_timeout(1000)
    def sil(self): self.dokun(); self.ev("()=>{eraseData()}"); self.p.wait_for_timeout(4500)
    def don(self):
        self.ev("()=>{for(const h of [true,false]){Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}))}}"); self.p.wait_for_timeout(4500)
    def kapa(self): self.c.close()


def bulutta(d):
    v = lambda k: json.loads(d[k])["v"] if k in d else None
    try: return v(T) == "1" or bool(json.loads(v(K) or "{}").get("full"))
    except Exception: return False


def main():
    srv = Sunucu(("127.0.0.1", 0), functools.partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start(); port = srv.server_port
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"])
        def dene(ad, f):
            if os.environ.get("BUL", "") not in ad: return
            try: r = f()
            except Exception as e: r = {"yarıda kaldı": str(e)[:200]}
            kotu = {k: v for k, v in r.items() if v is not True}; print("tamam " if not kotu else "HATA  ", ad, kotu or "", flush=True)
            if kotu: hata.append(ad)
        def secim(burada, orada, s, sil=False):
            def f():
                d = bulut(40, orada); c = Cihaz(b, port, d, yerel(5, burada), True); c.oyna(); c.sec(s); r = {}
                if s == "cihaz": r["hemen açık"] = c.hak()            # sayfa yeniden açılmadan
                c.p.wait_for_timeout(3500); r["seçilen kayıt"] = c.km() == (300 if s == "cihaz" else 2000)
                if sil: c.sil(); r["ilerleme silindi"] = c.km() == 0
                r["bu cihazda"] = c.hak(); c.ac(); r["yeniden açınca"] = c.hak(); c.p.wait_for_timeout(2500); r["iCloud'da"] = bulutta(d)
                o = Cihaz(b, port, d, yerel(40, orada)); o.p.wait_for_timeout(3500); o.ac(); r["öteki cihazda"] = o.hak(); o.kapa(); c.kapa(); return r
            return f
        dene('hak yalnız iCloud\'daki kayıtta, "Bu cihaz"', secim(False, True, "cihaz"))
        dene('hak yalnız iCloud\'daki kayıtta, "iCloud"', secim(False, True, "bulut"))
        dene('hak yalnız bu cihazda, "iCloud"', secim(True, False, "bulut"))
        dene('hak yalnız bu cihazda, "Bu cihaz"', secim(True, False, "cihaz"))
        dene('hak yalnız iCloud\'daydı, "Bu cihaz", hemen "Verilerimi sil"', secim(False, True, "cihaz", True))
        def erken():
            d = bulut(5, True); c = Cihaz(b, port, d, yerel(5, False), True); c.sil(); c.ev("()=>{window.__bekle=false}"); c.p.wait_for_timeout(5000); c.ac(); c.p.wait_for_timeout(2500)
            r = {"ilerleme silindi": c.km() == 0, "bu cihazda": c.hak(), "iCloud'da": bulutta(d)}; c.kapa(); return r
        dene('iCloud cevap vermeden "Verilerimi sil", hak yalnız orada', erken)
        def an(once):     # iCloud ilk açılışta boş görünür (çevrimdışı); haklı eski kayıt "degisti" ile sonradan iner
            def f():
                d = {}; c = Cihaz(b, port, d, yerel(5, False)); c.dokun(); c.ev("()=>{eraseData()}")
                c.p.wait_for_timeout(once); r = {}
                if once < 1500: r["kilitliyken geldi"] = c.ev("()=>SILME.kilitli()")
                d.update(bulut(5, True)); c.ev("()=>(window.__din||[]).forEach(f=>f({anahtarlar:['kervanyolu_v1']}))"); c.p.wait_for_timeout(5000)
                r["hemen"] = c.hak(); c.ac(); c.p.wait_for_timeout(65000 if once < 1500 else 3000); r.update({"ilerleme silindi": c.km() == 0, "bu cihazda": c.hak(), "iCloud'da": bulutta(d)}); c.kapa(); return r
            return f
        dene("çevrimdışı silinir, hak yalnız iCloud'da, sonra iner", an(6000))
        dene("silme kilidi sürerken iCloud'dan iner", an(300))
        def cevapta():
            d = bulut(5, True); c = Cihaz(b, port, d, yerel(5, False), True); c.dokun(); c.ev("()=>{window.__bekle=false;eraseData()}"); c.p.wait_for_timeout(6000); c.ac(); c.p.wait_for_timeout(3000)
            r = {"ilerleme silindi": c.km() == 0, "bu cihazda": c.hak(), "iCloud'da": bulutta(d)}; c.kapa(); return r
        dene("iCloud'un ilk cevabı gelirken silinir", cevapta)
        def oteki():
            d = bulut(5, True); c = Cihaz(b, port, d, yerel(5, True)); c.p.wait_for_timeout(2500); d[K] = J({"t": SIMDI + 60000, "v": None}); c.don(); c.ac(); c.p.wait_for_timeout(1500)
            r = {"bu cihazda": c.hak(), "iCloud'da": bulutta(d)}; c.kapa(); return r
        dene("öteki cihaz kaydı tümden siler", oteki)
        def ileri():
            d = bulut(40, False, SIMDI + 60000); c = Cihaz(b, port, d, yerel(5, True)); c.p.wait_for_timeout(4000)
            if c.ev("()=>!!document.getElementById('esitle-soru')"): c.sec("bulut"); c.p.wait_for_timeout(3000)
            r = {"ileri kayıt geldi": c.km() == 2000, "bu cihazda": c.hak(), "iCloud'da": bulutta(d)}; c.kapa(); return r
        dene("haksız ve ileri kayıt açılışta gelir", ileri)
        def yok():
            d = bulut(40, False); c = Cihaz(b, port, d, yerel(5, False), True); c.oyna(); c.sec("cihaz"); c.p.wait_for_timeout(3000); a = c.hak(); c.sil(); c.ac()
            r = {"kapalı": not a, "silince de kapalı": not c.hak(), "anahtar yok": c.ev("k=>localStorage.getItem(k)===null", T), "iCloud'da yok": not bulutta(d)}; c.kapa(); return r
        dene("kimsede hak yoksa açılmaz", yok)
        b.close()
    srv.shutdown(); print("SONUÇ", "GEÇTİ" if not hata else f"KALDI {hata}"); return 1 if hata else 0


if __name__ == "__main__": sys.exit(main())
