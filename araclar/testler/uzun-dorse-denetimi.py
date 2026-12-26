#!/usr/bin/env python3
# Uzun dorse ve levhalar (26 Aralık 2026). U1: kanat ve kule yükünde gövdenin geçtiği hiçbir levha açık kalmaz. U2: yük inince hepsi geri gelir.
# U4: tır levha direğine gelince durur, direk gövdenin arasından geçmez: ileride yavaş, 30 kare/sn'de 50 ve 79 km/sa, geride 9 km/sa (60 deneme).
# U5: direğe değmişken gaza basınca tır içine girmez, geri çıkar, iki direk arasında sıkışmaz; uzamış dorsenin arkası da. U6: gövdenin geçtiği korkuluk sökülür, sonra takılır; korkuluk virajın iç yanında yalnız uçurum varsa durur (icte: metre).
# U7: kabinin yanındaki direk geri çıkışı kesince ne yapılacağı yazılır.
# U3: dorsenin çarpma kutusu uzama durumundan bağımsız (tır görünmez engele takılmaz). Kullanım: uzun-dorse-denetimi.py [bölge,bölge]
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'ege,bolu,marmara,karadeniz,kapadokya,sivas,hatay,trakya,canakkale').split(',')
JS=r"""()=>{const U=UZUNDORSE,o={};const yuk=t=>{for(const k in CARGO)CARGO[k].visible=k===t;G.lifter=false;G.bl=0;G.job.type=t||'kanat';phase='drive';for(let q=0;q<30;q++)trailerExt(1)};
yuk(null);const L=U().L;o.levha=L.length;o.bosKapali=L.filter(l=>l.kapali||!l.o.r).length;const ilk=L.map(l=>l.g.visible);
for(const[t,LB]of[['kanat',10.5+TR_EXT],['kule',21.5]]){yuk(t);o[t]=L.filter(l=>l.kapali).length;o[t+'Acik']=L.filter(l=>(l.g.visible||l.o.r>0)&&U().deger(l,LB)).length;katiSifirla2();o[t+'Kutu']=+cevreKutu(trailer.g,false).max.z.toFixed(1)}
/* U6: gövdenin geçtiği korkuluk ve dikme sökülür, yük inince eksiksiz geri gelir */
{const say=LB=>{let acik=0,top=0,ray=0;scene.traverse(m=>{const u=m.userData;if(m.isInstancedMesh&&(u.korkuluk||u.dikme)){const a=m.instanceMatrix.array;for(let q=0;q<m.count;q++){const x=a[q*16+12],z=a[q*16+14];if(Math.hypot(a[q*16],a[q*16+2])<1e-6)continue;top++;if(LB){if(U().gecer(x,z,.1,LB))acik++}}}
else if(u.korkuluk&&u.i0!=null){const g=m.geometry;ray+=Math.min(g.drawRange.count,g.index.count)}});return{acik,top,ray}};
yuk(null);const s0=say(0);const t0=performance.now();yuk('kanat');o.ms=Math.round(performance.now()-t0);const s1=say(10.5+TR_EXT);yuk('kule');const s2=say(21.5);yuk(null);const s3=say(0);o.icte=0;{const ds=ROADLEN/(NS-1),r=Math.round(18/ds);for(const m of KORKULUK.liste()){const u=m.userData;if(u.i0==null)continue;for(let i=Math.max(r+1,u.i0);i<Math.min(NS-r-2,u.i1);i+=2){const a=RS[i-r],b=RS[i],c=RS[i+r],mx=(a.x+c.x)/2-b.x,mz=(a.z+c.z)/2-b.z;if((r*ds)**2/2/Math.max(Math.hypot(mx,mz),1e-6)>200)continue;const p=sideAt(i,u.yan*5),q=sideAt(i,u.yan*25);if((p.x-b.x)*mx+(p.z-b.z)*mz>0&&getH(q.x,q.z)>=RY[i]-3.5)o.icte+=2*ds}}o.icte=Math.round(o.icte)}o.u6=[s0.top,s1.top,s2.top,s3.top];o.u6ray=[s0.ray,s1.ray,s2.ray,s3.ray];o.u6kotu=s1.acik+s2.acik+(s3.top!==s0.top||s3.ray!==s0.ray?1:0)}
yuk(null);o.sonKapali=L.filter((l,i)=>l.g.visible!==ilk[i]||l.o.r!==l.r).length;{const v=truck.v,E={x:v.x,z:v.z,h:v.h},l=L.find(l=>l.g.visible&&l.o.r>0);let gec=0;const T=trailer.g.position.clone(),TR=trailer.g.rotation.clone();
for(const[adim,geri]of[[.15,0],[.46,0],[.73,0],[.083,1]])for(let k=-7;k<=7;k++){const w=k*.17;let vurdu=false;v.h=0;for(let d=12;d>-2;d-=adim){const z=geri?l.o.z-12.8-d-8:l.o.z+d+5;v.x=l.o.x+w;v.z=z;truck.g.position.set(v.x,getH(v.x,z),z);truck.g.rotation.set(0,0,0);truck.g.updateMatrixWorld();trailer.g.visible=!!geri;if(geri){trailer.g.position.set(v.x,getH(v.x,z+8),z+8);trailer.g.rotation.set(0,0,0);trailer.g.updateMatrixWorld()}
if(collides(v,v.x,v.z+(geri?adim:-adim),true).has(l.o)){vurdu=true;break}}if(!vurdu)gec++}trailer.g.position.copy(T);trailer.g.rotation.copy(TR);trailer.g.visible=true;
/* U5: direğe değmişken gaz: giremez, geri çıkar; uzamış dorsenin arkasıyla da öyle; önde ve arkada birer direk varken sıkışmaz */
{const b=cevreKutu(truck.g,false),B=cevreKutu(trailer.g,false),K=OBS.splice(0),e0=trailer.ext,o5=[];let sira=0;const kur=(z,ek,e)=>{v.x=E.x+3*++sira/* önceki denemenin sıkışma yeri sayılmasın */;v.z=E.z;v.h=0;v.speed=0;trailer.th=0;trailer.ext=e;truck.g.position.set(v.x,getH(v.x,v.z),v.z);truck.g.rotation.set(0,0,0);trailer.g.position.copy(truck.g.position);trailer.g.rotation.set(0,0,0);truck.g.updateMatrixWorld();trailer.g.updateMatrixWorld();OBS.length=0;for(const q of[z,...ek])OBS.push({c:1,x:v.x+.4,z:v.z+q,r:.2})};
const it=(ad,m,n)=>{const z0=v.z;for(let i=0;i<n;i++)if(!DIREK_ENGEL(v,v.x,v.z+m))v.z+=m;return Math.abs(v.z-z0)};const DIREK_ENGEL=(a,x,z)=>engel(a,x,z);
const on=b.min.z-.15,ar=B.max.z+.15;kur(on,[],0);if(it('',-.01,200)>.02)o5.push('ön girdi');if(it('',.05,40)<1.9)o5.push('ön çıkamadı');
kur(ar,[],0);if(it('',.01,200)>.02)o5.push('arka girdi');if(it('',-.05,40)<1.9)o5.push('arka çıkamadı');
kur(ar+46,[],46);if(it('',.01,200)>.02)o5.push('uzun arka girdi');if(it('',-.05,40)<1.9)o5.push('uzun arka çıkamadı');kur(ar+48,[],46);if(it('',.05,80)>2.1)o5.push('uzun arka direği geçti');
kur(on,[ar],0);if(it('',-.05,40)>.2)o5.push('iki direkte ön girdi');it('',.05,40);if(it('',-.05,40)<1.9)o5.push('iki direk arasında sıkıştı');
/* bırakılan direk 30 m sonra, yeni bir takılma beklemeden, yeniden engel olur */if(!OBS.some(q=>q.serbest))o5.push('bırakılan direk yok');v.z-=40;it('',-.05,1);if(OBS.some(q=>q.serbest))o5.push('bırakılan direk geri gelmedi');
/* U7: kabinin yanındaki direk düz geri çıkışı kesiyorsa oyuncuya ne yapacağı söylenir ve dediği işe yarar (önce ileri, olmazsa geri) */
const yur=(m,n)=>{const z0=v.z;for(let i=0;i<n;i++)if(!engel(v,v.x,v.z+m)){v.z+=m;truck.g.position.z=trailer.g.position.z=v.z;truck.g.updateMatrixWorld();trailer.g.updateMatrixWorld()}return Math.abs(v.z-z0)};let dar=0;for(const yan of[-1,1])for(const lz of[-4,-2,0,2]){kur(0,[],0);OBS.length=0;OBS.push({c:1,x:v.x+yan*((yan>0?b.max.x:-b.min.x)+.1),z:v.z+lz,r:.2});G.warnT=0;$('toast').textContent='';if(yur(.05,40)>1.9)continue;dar++;if(!/Direğe değiyorsun/.test($('toast').textContent))o5.push('kabin yanı '+[yan,lz]+' mesaj yok');if(yur(-.05,40)<1.9&&yur(.05,40)<1.9)o5.push('kabin yanı '+[yan,lz]+' ileri, sonra geri de çıkarmadı')}if(!dar)o5.push('kabin yanı hiç denenmedi');
OBS.length=0;OBS.push(...K);trailer.ext=e0;o.u5=o5}
Object.assign(v,E);o.levhadanGecen=gec}return o}"""
kotu=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    for r in REG:
        pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(KOK);pg.wait_for_timeout(700);pg.evaluate("THREE.WebGLRenderer.prototype.render=function(){};pickLang('tr');0")
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(3000);s=pg.evaluate(JS);print(r,s,errs[:2],flush=True)
        if errs or not s['levha'] or s['bosKapali'] or s['kanatAcik'] or s['kuleAcik'] or s['sonKapali'] or s['kanatKutu']>12.9 or s['kuleKutu']>12.9 or s['levhadanGecen'] or s['u5'] or s['u6kotu']:kotu.append(r)
        pg.close()
    b.close()
print('kotu',kotu);sys.exit(1 if kotu else 0)
