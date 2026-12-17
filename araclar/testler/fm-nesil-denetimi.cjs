// Mr. Anduv! FM nesil denetimi (v2.2 + v2.3): durdurulan ya da değiştirilen çalma gecikmeli çağrılarla geri gelmez.
// Kullanım: node araclar/testler/fm-nesil-denetimi.cjs [FM betiği]
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const src = require('node:fs').readFileSync(process.argv[2] || require('node:path').join(__dirname, '../../www/muzik/mranduv-fm.js'), 'utf8');

async function kur(parcalar = [{d:'a.m4a',ad:'A'}]) {
  const timers = [], listeners = {}, ses = {};
  let disOn = false;
  const audio = {
    plays: 0, reddet: false,
    setAttribute() {}, pause() {},
    addEventListener(e, f) { ses[e] = f; },
    play() {
      this.plays++;
      return this.reddet ? Promise.reject(new Error('Dokunuş gerekli')) : Promise.resolve();
    }
  };
  const node=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='gain'||k==='frequency'||k==='detune')?(t[k]={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}):(()=>{})});
  class AudioContext{constructor(){this.state='running';this.currentTime=0;this.destination={}}createGain(){return node()}createBiquadFilter(){return node()}createOscillator(){return node()}}
  const ortam = {
    Audio: class { constructor() { return audio; } }, AudioContext,
    navigator: {onLine:true}, localStorage: {getItem:()=>JSON.stringify({acik:true}), setItem(){}},
    requestAnimationFrame() {},
    setTimeout(f, ms) { timers.push({f, ms}); return timers.length; },
    addEventListener(e, f) { (listeners[e] ||= []).push(f); },
    SesKurtarici: {disMuzik:()=>disOn},
    fetch: async()=>({json:()=>({parcalar})})
  };
  ortam.window = ortam;
  vm.runInNewContext(src, ortam);
  const fm = ortam.MrAnduvFM;
  await fm.kur({});
  fm.oyunBasladi();
  return {
    fm, audio, ses,
    disMuzik() { disOn = true; listeners['mranduv-dismuzik'].forEach(f=>f()); },
    dokun() { listeners.pointerdown.forEach(f=>f()); },
    ilerle(ms) {
      assert.deepEqual(timers.map(t=>t.ms), [ms]);
      timers.shift().f();
    },
    sessiz(plays) {
      assert.equal(audio.plays, plays);
      assert.equal(fm.durum().mod, 'yok');
    }
  };
}

test('Dış müzik gelince jingle sonunda radyo başlamaz', async()=>{
  const t = await kur();
  t.disMuzik();
  t.ilerle(1250);
  t.sessiz(0);
});

test('Kapatıldıktan sonra hata yeniden denemesi radyoyu açmaz', async()=>{
  const t = await kur();
  t.ilerle(1250);
  assert.equal(t.audio.plays, 1);
  t.ses.error();
  t.fm.kapat();
  t.ilerle(400);
  t.sessiz(1);
});

test('Dış müzik gelince dokunuş bekleyen radyo çalmaz', async()=>{
  const t = await kur();
  t.audio.reddet = true;
  t.ilerle(1250);
  await Promise.resolve(); // play() reddi işlenip bekleyen kurulsun
  assert.equal(t.audio.plays, 1);
  t.audio.reddet = false;
  t.disMuzik();
  t.dokun();
  t.sessiz(1);
});

test('Jingle sırasında parça değişirse eski jingle eski parçayı başlatmaz', async()=>{
  const t = await kur([{d:'a.m4a',ad:'A'},{d:'b.m4a',ad:'B'}]);
  t.fm.sonraki();               // jingle (1250 ms) beklerken oyuncu sonraki parçaya geçer
  assert.equal(t.audio.plays, 1);
  const ad = t.fm.durum().ad, src = t.audio.src;
  t.ilerle(1250);               // eski jingle biter
  assert.equal(t.audio.plays, 1);
  assert.equal(t.audio.src, src);
  assert.equal(t.fm.durum().ad, ad);
  assert.ok(src.endsWith(ad === 'A' ? 'a.m4a' : 'b.m4a'));
});
