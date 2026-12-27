// Oyun kolu listeleri baştan sona gezebiliyor mu (oyun-kolu.js v1.2). Taklit kol, fare ve klavye yok. Bir tarayıcı.
// 1) Küçük sayfa: kırpılan satır, yapışkan çubuğun altındaki satır, kayan sayfa, üstte duran pencere, uzaktaki düğme.
// 2) Kervan'ın Ayarlar ekranı: her düğmeye kolla gidilir ve seçilen düğme gerçekten görünür.
// Kullanım: node araclar/testler/kol-liste-denetimi.cjs   (BOY=844x390 tek ölçü; ulaşılamayan varsa çıkış 1)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const WWW = path.join(__dirname, '..', '..', 'www'), SEC = 'button,[role=button],a[href],input[type=range],input[type=checkbox],select,.btn,[data-kol]', D = { a: 0, yuk: 12, asa: 13, sol: 14, sag: 15 };
const BOY = (process.env.BOY || '844x390 390x844 1280x800').split(' ').map((x) => x.split('x').map(Number)), TUR = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const satir = (n, on) => Array.from({ length: n }, (_, i) => `<div style="height:40px"><button id="${on}${i}">${on}${i}</button></div>`).join('');
const KUCUK = (govde) => `<!doctype html><style>*{box-sizing:border-box}body{margin:0}button{height:30px;width:120px}.kutu{height:200px;width:200px;overflow:auto}</style>${govde}<script src="oyun-kolu.js"></script><script>OyunKolu.kur({menu:()=>true})</script>`;
(async () => {
  const yol = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(yol) ? { executablePath: yol } : {});
  const ac = async ([w, y], html) => {
    const c = await b.newContext({ viewport: { width: w, height: y }, locale: 'tr-TR' }), s = await c.newPage(); s.on('pageerror', (e) => h(false, 'sayfa hatası ' + e.message));
    await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); if (html && u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(WWW, decodeURIComponent(u.pathname)); fs.existsSync(f) ? r.fulfill({ path: f, contentType: TUR[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); });
    await s.addInitScript(() => { try { localStorage.setItem('mranduv.dil', 'tr'); } catch (e) {} const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g]; });
    await s.goto('http://localhost/index.html'); await s.waitForTimeout(html ? 200 : 1500);
    // basış kare sayısıyla ölçülür: yavaş makinede de tek basış tek adımdır
    s.bas = (t) => s.evaluate((i) => new Promise((ok) => { const n = (k, f) => k ? requestAnimationFrame(() => n(k - 1, f)) : f(); __kol.buttons[i] = { pressed: true, value: 1 }; n(3, () => { __kol.buttons[i] = { pressed: false, value: 0 }; n(3, ok); }); }), D[t]);
    s.odak = () => s.evaluate(() => (document.querySelector('.kol-odak') || {}).id || null);
    // seçilen düğme gerçekten görünüyor mu: ortasında kendisi duruyor
    s.gorunen = () => s.evaluate(() => { const o = document.querySelector('.kol-odak'); if (!o) return false; const r = o.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!u && (u === o || o.contains(u)); });
    s.in = async (t, n) => { const l = []; for (let i = 0; i < n; i++) { await s.bas(t); l.push((await s.odak()) + (await s.gorunen() ? '' : '?')); } return l; };
    s.kapat = () => c.close(); return s;
  };
  const E = [844, 390]; let s, l;
  s = await ac(E, KUCUK(`<div class="kutu">${satir(5, 'k')}${satir(10, 'm')}</div><button id="dis">dis</button>`)); l = await s.in('asa', 15);
  h(['m0', 'm5', 'm9'].every((x) => l.includes(x)) && l[14] === 'dis', 'kırpılan satırlara sırayla inildi, sonra kutunun dışındaki düğme: ' + l.join(' ')); l = await s.in('yuk', 15); h(l.includes('k0') && l[0] === 'm9', 'aynı yoldan yukarı çıkıldı: ' + l.join(' ')); await s.kapat();
  s = await ac(E, KUCUK(`<div class="kutu">${satir(12, 'k')}<div style="position:sticky;bottom:0;height:80px;background:#ccc"><span>kaydedilmedi</span></div></div>`)); l = await s.in('asa', 11);
  h(l[10] === 'k11' && !l.some((x) => /\?/.test(x)), 'yapışkan çubuğun altındaki satırlar seçilince görünür: ' + l.join(' ')); await s.kapat();
  s = await ac(E, KUCUK(satir(24, 'k'))); l = await s.in('asa', 23); h(l[22] === 'k23' && !l.some((x) => /\?/.test(x)), 'sayfanın kendisi kayarken son düğmeye inildi: ' + l.slice(-3).join(' ')); await s.kapat();
  s = await ac(E, KUCUK(`${satir(3, 'k')}<div style="height:1500px">uzun yazı</div>${satir(1, 'u')}`)); l = await s.in('asa', 6); h(!l.includes('u0'), 'uzun yazının altındaki uzak düğmeye atlanmadı: ' + l.join(' ')); await s.kapat();
  s = await ac(E, KUCUK(`<div class="kutu">${satir(12, 'k')}</div>${satir(20, 's')}<div style="position:fixed;inset:0;background:#0008;display:grid;place-items:center"><div>${satir(2, 'p')}</div></div>`));
  l = [...await s.in('asa', 4), ...await s.in('yuk', 4), ...await s.in('sol', 3), ...await s.in('sag', 3)]; const kay = await s.evaluate(() => document.querySelector('.kutu').scrollTop + document.scrollingElement.scrollTop);
  h(l.every((x) => /^p/.test(x)) && !kay, 'pencere açıkken arkadaki kutuya ve sayfaya kaçılmadı: ' + l.join(' ')); await s.kapat();

  for (const boy of BOY) {
    s = await ac(boy); await s.evaluate(() => { openSettings('menu'); }); await s.waitForTimeout(500);
    const oku = (i) => s.evaluate(([S, i]) => { const l = [...document.querySelectorAll('#setp ' + S.split(',').join(',#setp '))].filter((x) => x.getClientRects().length && !x.disabled), o = document.querySelector('.kol-odak'), a = o && o.getBoundingClientRect(), t = l[i] && l[i].getBoundingClientRect(); return { o: l.indexOf(o), ad: l.map((x) => (x.id + ' ' + x.textContent).trim().slice(0, 24)), dx: a && t ? t.left + t.width / 2 - a.left - a.width / 2 : 0, dy: a && t ? t.top + t.height / 2 - a.top - a.height / 2 : 0 }; }, [SEC, i]);
    const gez = new Set(), gizli = new Set(), bas = async (t) => { await s.bas(t); const y = await oku(-1); if (y.o >= 0) { gez.add(y.o); if (!(await s.gorunen())) gizli.add(y.ad[y.o]); } return y; };
    const ad = (await oku(-1)).ad, n = ad.length; let son = -2, ayni = 0;
    for (let i = 0; i < n && ayni < 3; i++) { const y = await bas('asa'); ayni = y.o === son ? ayni + 1 : 0; son = y.o; }   // önce hep aşağı
    for (let i = 0; i < n; i++) for (let k = 0, gor = {}; k < 40 && !gez.has(i); k++) { const y = await oku(i), g = gor[y.o] = (gor[y.o] || 0) + 1; let dik = Math.abs(y.dy) > 12; if (g > 3) break; if (g % 2 === 0) dik = !dik; await bas(dik ? (y.dy > 0 ? 'asa' : 'yuk') : (y.dx > 0 ? 'sag' : 'sol')); }
    const kalan = ad.filter((_, i) => !gez.has(i)), o = `Ayarlar ${boy.join('x')}: `;
    h(n > 20 && !kalan.length, o + (kalan.length ? `${n} düğmeden ${kalan.length} tanesine kolla ulaşılamıyor: ` + kalan.join(' | ') : n + ' düğmenin hepsine kolla gidildi')); h(!gizli.size, o + 'seçilen düğme hep görünür ' + [...gizli].join(' | ')); await s.kapat();
  }
  await b.close(); console.log('kol-liste-denetimi hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message.split('\n')[0]); process.exit(1); });
