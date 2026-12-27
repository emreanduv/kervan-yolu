// Oynarken oyun kolu koparsa mola açılıyor mu (oyun-kolu.js v1.3.1); Kervan'da Start molayı açıp kapatıyor mu. Taklit kol; gerçek kolla deneme değildir. Bir tarayıcı.
// Kullanım: node araclar/testler/kol-kopus-denetimi.cjs   (KOLU=başka oyun-kolu.js, SAYFA=başka index.html: bozma denemesi; KARE=görüntü klasörü)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const WWW = path.join(__dirname, '..', '..', 'www'), KOLU = process.env.KOLU || path.join(WWW, 'oyun-kolu.js'), D = { a: 0, b: 1, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
const TUR = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const YAZI = { tr: 'Oyun kolunun bağlantısı koptu', en: 'Controller disconnected' };
// küçük oyun: P molayı açar, kapatır; "sessiz" ürün kancayla, "menüsüz" ürün menu vermeden kurar
const KUCUK = (kur) => `<!doctype html><html lang="tr"><meta charset="utf-8"><body><button id="devam" hidden onclick="durum='oyun';this.hidden=true">Devam</button><script src="oyun-kolu.js"></script><script>var durum='oyun',tus=[];addEventListener('keydown',e=>{tus.push(e.code);if(e.code==='KeyP'){durum=durum==='oyun'?'mola':'oyun';devam.hidden=durum!=='mola'}});OyunKolu.kur(${kur})</script></body></html>`;
const NORMAL = "{menu:()=>durum!=='oyun'}";
(async () => {
  const yol = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(yol) ? { executablePath: yol } : {});
  const ac = async (html, { dil = 'tr', boy = [844, 390], kol = 1 } = {}) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', hasTouch: true }), s = await c.newPage(); s.setDefaultTimeout(60000); s.on('pageerror', (e) => h(false, 'sayfa hatası ' + e.message));
    await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); if (html && u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = u.pathname === '/oyun-kolu.js' ? KOLU : u.pathname === '/index.html' && process.env.SAYFA ? process.env.SAYFA : path.join(WWW, decodeURIComponent(u.pathname)); fs.existsSync(f) ? r.fulfill({ path: f, contentType: TUR[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); });
    await s.addInitScript(([dil, kol]) => { try { localStorage.setItem('mranduv.dil', dil); } catch (e) {} window.__k = (i) => ({ connected: true, id: 'deneme', index: i, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.__l = Array.from({ length: kol }, (_, i) => __k(i)); navigator.getGamepads = () => __l; }, [dil, kol]);
    await s.goto('http://localhost/index.html'); await s.waitForTimeout(html ? 200 : 2500);
    s.kare = (n) => s.evaluate((n) => new Promise((ok) => { const f = (k) => k ? requestAnimationFrame(() => f(k - 1)) : ok(); f(n); }), n);
    s.tut = (t, v, i = 0) => s.evaluate(([n, v, i]) => { __l[i].buttons[n] = { pressed: !!v, value: +v }; }, [D[t], v, i]);
    s.bas = async (t) => { await s.tut(t, 1); await s.kare(3); await s.tut(t, 0); await s.kare(3); };
    s.git = async (i = 0) => { await s.evaluate((i) => { __l[i] = null; }, i); await s.kare(4); };
    s.gel = async (i = 0, basili) => { await s.evaluate(([i, n]) => { __l[i] = __k(i); if (n != null) __l[i].buttons[n] = { pressed: true, value: 1 }; }, [i, basili == null ? null : D[basili]]); await s.kare(5); };
    s.yazi = () => s.evaluate(() => { const e = document.getElementById('kol-koptu'); return e ? e.textContent : ''; }); s.durum = () => s.evaluate(() => window.durum || state);
    s.kapat = () => c.close(); return s;
  };
  let s = await ac(KUCUK(NORMAL)); await s.tut('sag', 1); await s.kare(3); await s.git();
  h(await s.durum() === 'mola' && await s.yazi() === YAZI.tr, `oynarken koptu: ${await s.durum()}, "${await s.yazi()}"`); await s.kare(40); h(await s.durum() === 'mola', 'molada kalır');
  await s.gel(0, 'a'); await s.tut('a', 0); await s.kare(3); h(await s.durum() === 'mola' && !await s.yazi(), `kol basılı bir düğmeyle döndü: oyun kendiliğinden sürmez (${await s.durum()}), yazı kalktı`);
  await s.git(); h(await s.durum() === 'mola', 'moladayken yine koptu, oyuna dönmedi: ' + await s.durum()); await s.gel(0, 'a'); await s.tut('a', 0); await s.kare(3); h(await s.durum() === 'mola', 'ikinci kez basılı döndü, yine molada: ' + await s.durum()); await s.bas('a'); h(await s.durum() === 'oyun', 'yeni basışla Devam çalışır: ' + await s.durum()); await s.kapat();
  s = await ac(KUCUK(NORMAL)); await s.evaluate(() => { durum = 'mola'; devam.hidden = false; }); await s.bas('sag'); await s.git(); await s.gel(0, 'a'); await s.tut('a', 0); await s.kare(3); h(await s.durum() === 'oyun', 'kopunca açılmamış menüde ilk basış yutulmaz: ' + await s.durum()); await s.kapat();
  s = await ac(KUCUK(NORMAL)); await s.git(); h(await s.durum() === 'oyun' && !await s.yazi(), 'hiç kullanılmamış kol koptu: oyun sürer'); await s.kapat();
  for (const [ad, f] of [['klavye', (s) => s.keyboard.press('F8')], ['dokunma', (s) => s.touchscreen.tap(400, 200)], ['fare', (s) => s.mouse.click(400, 200)]]) { s = await ac(KUCUK(NORMAL)); await s.bas('sag'); await f(s); await s.kare(3); await s.git(); h(await s.durum() === 'oyun' && !await s.yazi(), ad + ' ile oynarken boştaki kol uyudu: oyun sürer'); await s.kapat(); }
  s = await ac(KUCUK(NORMAL)); await s.bas('sag'); await s.evaluate(() => { const e = document.createElement('div'); e.id = 'esitle-soru'; document.body.append(e); }); await s.git(); h(await s.durum() === 'oyun' && !await s.yazi(), `eşitleme sorusu kolu aldı: kopma sayılmaz (${await s.durum()}, "${await s.yazi()}")`);
  await s.evaluate(() => document.getElementById('esitle-soru').remove()); await s.gel(); await s.bas('sag'); await s.git(); h(await s.durum() === 'mola' && await s.yazi() === YAZI.tr, 'soru kapandıktan sonra gerçek kopma molayı açar: ' + await s.durum()); await s.kapat();
  s = await ac(KUCUK(NORMAL), { kol: 2 }); await s.bas('sag'); await s.git(1); h(await s.durum() === 'oyun' && !await s.yazi(), 'iki kol, boştaki gitti: oyun sürer'); await s.gel(1); await s.git(0); h(await s.durum() === 'mola' && await s.yazi() === YAZI.tr, 'iki kol, oynanan gitti: ' + await s.durum()); await s.tut('a', 1, 1); await s.kare(3); await s.tut('a', 0, 1); await s.kare(3); h(await s.durum() === 'oyun', 'kalan kolla Devam: ' + await s.durum()); await s.kapat();
  s = await ac(KUCUK("{menu:()=>false,koptu:()=>{window.__kanca=(window.__kanca||0)+1}}")); await s.bas('sag'); await s.evaluate(() => { tus.length = 0; }); await s.git(); h(await s.evaluate(() => window.__kanca === 1 && !tus.length), 'ürünün kancası bir kez çağrıldı, tuş gönderilmedi'); await s.kapat();
  s = await ac(KUCUK('{}')); await s.bas('sag'); await s.git(); h(await s.durum() === 'oyun' && !await s.evaluate(() => tus.includes('KeyP')), 'menü bilgisi vermeyen üründe tuş gönderilmez'); await s.kapat();

  for (const [dil, boy] of [['tr', [844, 390]], ['en', [1280, 800]], ['tr', [390, 844]]]) {
    s = await ac('', { dil, boy }); const o = `Kervan ${boy.join('x')} ${dil}: `; await s.evaluate((dil) => { SAVE.lang = dil; toMenu(); }, dil); await s.kare(3);
    const ekran = () => s.evaluate(() => [...document.querySelectorAll('.scr.on')].map((x) => x.id).join('+')), m0 = await s.durum(), e0 = await ekran(); await s.bas('asa'); await s.git(); h(await s.durum() === m0 && await ekran() === e0, `${o}menüde koptu, ekran aynı (${m0} ${e0})`); await s.gel();
    await s.evaluate(() => { state = 'play'; show(null); }); await s.kare(3); await s.bas('sag'); await s.tut('sag', 1); await s.kare(3); await s.git();
    const y = await s.evaluate(() => { const e = document.getElementById('kol-koptu'); if (!e) return null; const r = e.getBoundingClientRect(), k = [...document.querySelectorAll('#pause button')].filter((x) => { const q = x.getBoundingClientRect(); return q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).map((x) => x.id); return { t: e.textContent, sigar: r.left >= 0 && r.right <= innerWidth && r.top >= 0, k }; });
    h(await s.durum() === 'paused' && await s.evaluate(() => $('pause').classList.contains('on') && !input.right && !input.gas), o + 'sürerken koptu, mola açıldı, tuşlar bırakıldı: ' + await s.durum()); h(!!y && y.t === YAZI[dil] && y.sigar && !y.k.length, `${o}yazı ekrana sığar, düğme örtmez: ${JSON.stringify(y)}`);
    if (process.env.KARE) await s.screenshot({ path: path.join(process.env.KARE, `kopus-${boy.join('x')}-${dil}.png`) });
    await s.gel(); h(await s.durum() === 'paused', o + 'kol döndü, molada kaldı'); for (let i = 0; i < 12 && await s.evaluate(() => (document.querySelector(".kol-odak") || {}).id) !== "pRes"; i++) await s.bas(i < 8 ? "yuk" : "sol"); await s.bas("a"); h(await s.durum() === "play", o + "kolla Devam et: " + await s.durum()); 
    // Start molayı açar ve kapatır; basılı tutulunca bir kez çalışır; A ve B oyuna taşmaz
    const uzun = async (t) => { await s.tut(t, 1); await s.kare(25); const d = await s.durum(); await s.tut(t, 0); await s.kare(4); return d + '>' + await s.durum(); }, acik = (q) => s.evaluate((q) => !!document.querySelector(q), q);
    let a = await uzun('start'), z = await uzun('start'); h(a === 'paused>paused' && z === 'play>play', `${o}basılı tutulan Start molayı bir kez açar (${a}), bir kez kapatır (${z})`);
    h(await s.evaluate(() => !document.querySelector('.kol-odak') && document.activeElement === document.body), o + 'oyuna dönünce seçili düğme kalmaz');
    await s.evaluate(() => { window.__t = []; addEventListener('keydown', (e) => { if (e._oyunKolu) __t.push(e.code); }, true); }); await s.bas('start'); await s.evaluate(() => { __t.length = 0; }); z = await uzun('b'); h(z === 'play>play' && !await s.evaluate(() => __t.length), `${o}B molayı kapatır, korna çalmaz (${z})`);
    // ayarlar moladan açıldıysa Start sırayla geri gider: soruları geçmez, hiçbir şeyi kaydetmez ve silmez
    await s.bas('start'); await s.evaluate(() => openSettings('pause')); await s.kare(3); z = await uzun('start'); h(z === 'paused>paused' && await acik('#pause.on'), `${o}ayarlarda Start molaya döner, oyuna geçmez (${z})`);
    await s.evaluate(() => openSettings('pause')); await s.kare(3); const kayit = () => s.evaluate(() => JSON.stringify({ ...localStorage })), k0 = await kayit();
    await s.evaluate(() => [...document.querySelectorAll('#ayarKok [data-ay-k]')].find((x) => x.getAttribute('aria-pressed') !== 'true' && !/pri|on|sec/.test(x.className) && x.getClientRects().length).click()); await s.kare(3); z = await uzun('start');
    h(z === 'paused>paused' && await acik('.mra-ay-perde') && await acik('#setp.on'), `${o}kaydedilmemiş ayar varken Start soruyu sorar (${z})`); z = await uzun('start'); h(z === 'paused>paused' && await acik('.mra-ay-perde') && await kayit() === k0, `${o}soru açıkken Start soruyu geçmez, kaydetmez (${z})`);
    await s.evaluate(() => document.querySelector('.mra-ay-perde [data-s="h"]').click()); await s.kare(3); await s.evaluate(() => { openSettings('pause'); document.querySelector('#ayarKok .sil-bas').click(); }); await s.kare(3); const sv = await acik('#ayarKok .sil-vazgec'); z = await uzun('start');
    h(sv && z === 'paused>paused' && await acik('#setp.on') && !await acik('#ayarKok .sil-vazgec') && await kayit() === k0, `${o}silme sorusunda Start yalnız vazgeçer, silmez, oyuna geçmez (${z})`);
    await s.kapat();
  }
  await b.close(); console.log('kol-kopus-denetimi hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message.split('\n')[0]); process.exit(1); });
