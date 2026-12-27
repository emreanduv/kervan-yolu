#!/usr/bin/env python3
"""27 Aralık 2026 küçükleri. K1: Ayarlar'da Direksiyon satırında Oklar / Direksiyon / Otomatik vardır; Otomatik kaydedilir, dokunmatikte direksiyonu, bilgisayarda okları seçer.
K2: duraklatınca türbin kanatları durur, devam edince döner. K3: bölge değiştikçe ekran kartındaki doku ve geometri birikmez.
K4: uyarı (toast) mini haritaya, göstergeye ve düğmelere binmez. K5: ince direğe ileri giderken çarpınca "geri git, elle dön" yazar.
Kullanım: python3 araclar/testler/kucukler-denetimi.py"""
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'));kotu=[]
def bak(ad,ok,ek=''):
    print(('✓ ' if ok else '✗ ')+ad,ek,flush=True)
    if not ok:kotu.append(ad)
BIN=r"""(uz)=>{const e=document.getElementById('toast');toast(uz,'#ff8a7f',9);const t=e.getBoundingClientRect(),B=[];for(const x of document.querySelectorAll('body *')){if(x===e||e.contains(x))continue;const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0||!(x.id||/\b(tb|sb|cb|pad|hud)\b/.test(x.className))||s.position!=='fixed'&&!x.closest('.pad,#adas,#cr,#cl'))continue;
const r=x.getBoundingClientRect();if(!r.width||!r.height||r.width>=innerWidth*.98&&r.height>=innerHeight*.9)continue;const w=Math.min(t.right,r.right)-Math.max(t.left,r.left),h=Math.min(t.bottom,r.bottom)-Math.max(t.top,r.top);if(w>1&&h>1)B.push((x.id||x.className)+' '+Math.round(w)+'x'+Math.round(h))}
const o=document.getElementById('obj').getBoundingClientRect(),m=document.getElementById('mini').getBoundingClientRect();if(Math.min(o.right,m.right)-Math.max(o.left,m.left)>1&&Math.min(o.bottom,m.bottom)-Math.max(o.top,m.top)>1)B.push('görev çubuğu ile harita');return B}"""
DUR="()=>({r:world.rotors.map(r=>r.r.rotation.z),f:SANTRAL.ft()?SANTRAL.ft().hubs.map(h=>h.rotation.z):[]})"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);hata=[]
    def ac(W,H,dokun,ciz=True):
        c=b.new_context(viewport={'width':W,'height':H},has_touch=dokun,is_mobile=dokun);g=c.new_page();g.on('pageerror',lambda e:hata.append(str(e)));g.goto(KOK);g.wait_for_timeout(800)
        if not ciz:g.evaluate("()=>{THREE.WebGLRenderer.prototype.render=function(){};0}")
        g.evaluate("()=>{pickLang('tr');0}");return g
    def bas(g,m='free',n=0,sn=4000):
        g.evaluate("([m,n])=>{startGame(m,n);0}",[m,n]);g.wait_for_timeout(sn)
        for _ in range(3):g.evaluate("()=>{const d=document.getElementById('docs');if(d.classList.contains('on'))document.getElementById('docsOk').click()}");g.wait_for_timeout(300)
    for dokun,bek in[(True,'teker'),(False,'ok')]:
        oto='Otomatik (Direksiyon)' if dokun else 'Otomatik (Oklar)'  # Otomatik neyi seçtiğini söyler
        g=ac(390,844,dokun,False) if dokun else ac(1280,800,dokun,False)
        g.evaluate("()=>{SAVE.dirTip='%s';save();openSettings();0}"%('ok' if dokun else 'teker'));g.wait_for_timeout(500)
        s=g.evaluate("()=>[...document.querySelectorAll('#rowDir [data-dt]')].map(b=>b.textContent)");bak('K1 üç seçenek',s==['Oklar','Direksiyon',oto],s)
        sat=g.locator('#ayarKok .ay-sat',has_text='Direksiyon').first;sat.get_by_text(oto,exact=True).first.click();g.wait_for_timeout(200)
        tas=g.evaluate("()=>[...document.querySelectorAll('#ayarKok .ay-sat')].some(e=>e.scrollWidth>e.clientWidth+1)")
        g.get_by_text('Değişiklikleri kaydet').first.click();g.wait_for_timeout(400)
        bak('K1 Otomatik kaydedildi',g.evaluate("()=>JSON.stringify(SAVE).includes('\"dirTip\":\"oto\"')&&document.querySelector('#rowDir .gold').dataset.dt==='oto'") and not tas)
        # İngilizcede de seçtiğini yazar, taşmaz; Tema satırı fillSettings ile (300 ms'lik kurulum saati beklenmeden) hazır ve doğru dilde
        r=g.evaluate("()=>{document.getElementById('rowTema').remove();pickLang('en');openSettings();const T=q=>[...document.querySelectorAll(q)].map(b=>b.textContent);const o=[T('#rowDir [data-dt]')[2],T('#rowTema [data-tm]'),[...document.querySelectorAll('#ayarKok .ay-sat')].some(e=>e.scrollWidth>e.clientWidth+1),/Theme/.test(document.getElementById('ayarKok').innerText)];pickLang('tr');openSettings();const c=document.querySelector('#rowTema [data-tm]').textContent;document.getElementById('sClose').click();return o.concat(c)}")
        bak('K1 İngilizce Otomatik ve Tema satırı',r==['Auto (Wheel)' if dokun else 'Auto (Arrows)',['System','Light','Dark'],False,True,'Sistem'],r)
        bas(g);bak('K1 Otomatik '+('dokunmatikte direksiyon' if dokun else 'bilgisayarda oklar'),g.evaluate("()=>document.body.classList.contains('dirTeker')?'teker':'ok'")==bek);g.context.close()
    g=ac(844,390,True);bas(g,sn=6000)
    g.evaluate("""()=>{0}""");a=g.evaluate(DUR);g.wait_for_timeout(700);c=g.evaluate(DUR);g.evaluate("()=>document.getElementById('hPause').click()");g.wait_for_timeout(200)
    d=g.evaluate(DUR);g.wait_for_timeout(900);e=g.evaluate(DUR);g.evaluate("()=>document.getElementById('pRes').click()");g.wait_for_timeout(700);f=g.evaluate(DUR)
    bak('K2 sürüşte döner, molada durur, sonra döner',a!=c and d==e and e!=f and len(a['r'])>0,f"kanat {len(a['r'])}, santral {len(a['f'])}")
    S=[]
    for r in['ege','sivas','marmara']*3:
        g.evaluate("r=>{SAVE.reg=r;startGame('free');0}",r);g.wait_for_timeout(5000);S.append(g.evaluate("()=>[renderer.info.memory.textures,renderer.info.memory.geometries]"))
    bak('K3 doku ve geometri birikmez',all(S[i+6][0]<=S[i+3][0]*1.05+3 and S[i+6][1]<=S[i+3][1]*1.05+20 for i in range(3)),S);g.context.close()
    for W,H in[(320,568),(375,667),(390,844),(568,320),(844,390),(768,1024),(1280,800)]:
        g=ac(W,H,W<1200,False);bas(g,'career',1)
        g.evaluate("()=>{const f=document.getElementById('hFM');f.hidden=false;0}");k=[]
        for uz in('Temiz','Kaza! Karşıdan gelen otomobil ile çarpıştın (sol tarafta). Sağ şeritte kal'):k+=g.evaluate(BIN,uz)
        bak(f'K4 {W}x{H}',not k,k or '')
        if W==390:
            g.evaluate("()=>{const v=truck.v,b=cevreKutu(truck.g,false);phase='drive';window.__K=OBS.splice(0);v.h=0;v.speed=0;truck.g.position.set(v.x,truck.g.position.y,v.z);truck.g.rotation.set(0,0,0);truck.g.updateMatrixWorld();OBS.push({c:1,x:v.x,z:v.z+b.min.z-.15,r:.2});0}")
            for dil,ara in(('tr','Geri git, sonra elle dön'),('en','Reverse, then steer')):
                y=g.evaluate("d=>{L=d;G.warnT=0;document.getElementById('toast').textContent='';const v=truck.v;const e=engel(v,v.x,v.z-.1);return[e,document.getElementById('toast').textContent]}",dil);bak('K5 direk ipucu '+dil,y[0] and ara in y[1],y)
        g.context.close()
    b.close()
bak('sayfa hatası yok',not hata,hata[:3]);print('SONUÇ','GEÇTİ' if not kotu else 'KALDI',kotu);sys.exit(1 if kotu else 0)
