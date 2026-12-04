# Düşey denetim: rampa iniş-çıkışlarında (düşey kıvrım: tepe ve çukur) tırın, dorsenin ve yükün hiçbir noktası yolun içine girmez.
# Her yük tipinde (kule, kanat, kanat 80 m, nasel, hub, aktarma, ankraj, konteyner, raf, kasa) tır yolun her iki yönünde, iki ayaklı
# bölgelerde bağlantı yolu dahil bütün güzergâh boyunca, cep yollarında ve saha girişinde adım adım dizilir (dorsenin arka bojisi yolun
# üstünde); oyunun kendi oturtma kodu (placeVehicles) çalışır, sonra tırın, dorsenin ve yükün bütün köşe noktaları (tekerlekler hariç)
# o noktadaki zemine (getH) bakılır. Yolun üstünde (yol eksenine en çok 3,5 m) zeminin 5 cm'den fazla içinde kalan nokta hatadır (düşey kıvrım:
# tepede dorsenin ortası, çukurda arka çıkıntı). Dar virajda yolun dışına (iç yamaca, şeve) taşıp toprağa giren kanat şev/etüt kuralının işidir;
# o konumlar sayılır ve yazılır, hata sayılmaz. Yatay kural ayrıca sınanır: yol ekseni hiçbir yerde YATAY_R'den dar dönmez, serpantinin iki kolu 11 m'den yakın değildir.
import os,sys
from playwright.sync_api import sync_playwright
KOK='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
TIPLER=['kule','kanat','kanat80','nasel','hub','aktarma','ankraj','konteyner','raf','kasa']
J="""((tip)=>{const t=tip==='kanat80'?'kanat':tip;const job=G.job;const sj={type:job.type,kl80:job.kl80};job.type=t;job.kl80=tip==='kanat80';G.lifter=false;G.bl=0;
 for(const k in CARGO)CARGO[k].visible=false;crates.forEach(c=>{if(c.parent===trailer.g)scene.add(c);c.visible=false});
 if(t==='kasa'){crates.forEach((cr,i)=>{trailer.g.add(cr);cr.position.copy(trailer.slots[i]);cr.rotation.set(0,0,0);cr.visible=true})}else CARGO[t].visible=true;
 for(let k=0;k<20;k++)trailerExt(10);trailer.steer=0;trailer.bog.rotation.y=0;
 /* yerel nokta bulutu: her görünen ağın köşeleri, dorse/tır yerel ekseninde; 0,5 m ızgarada en alçak nokta */
 const yerel=(root,haric)=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();const B=new Map();const v=new THREE.Vector3();
  const gor=o=>{for(let q=o;q&&q!==root;q=q.parent){if(!q.visible||haric.has(q))return false}return true};
  root.traverse(o=>{if(!o.isMesh||!gor(o)||!o.geometry||!o.geometry.attributes.position)return;if(o.material&&o.material.transparent)return;const M0=inv.clone().multiply(o.matrixWorld);const P=o.geometry.attributes.position;const st=Math.max(1,Math.floor(P.count/4000));
   const Ms=[];if(o.isInstancedMesh){const im=new THREE.Matrix4();for(let q=0;q<o.count;q++){o.getMatrixAt(q,im);Ms.push(M0.clone().multiply(im))}}else Ms.push(M0);
   for(const M of Ms)for(let n=0;n<P.count;n+=st){v.fromBufferAttribute(P,n).applyMatrix4(M);const key=Math.round(v.x*2)+':'+Math.round(v.z*2);const b=B.get(key);if(!b||v.y<b.y)B.set(key,v.clone())}});
  return [...B.values()]};
 const tek=new Set();for(const w of truck.W.concat(truck.F,trailer.W))tek.add(w.g);
 const PT=yerel(trailer.g,tek),PK=yerel(truck.g,tek);
 const Lb=trailer.bog.position.z,ZM=Math.max(...PT.map(p=>p.z));let viraj=0;const out=[];const w=new THREE.Vector3();let n=0;
 const sina=(P,lab)=>{/* P: sürüş yönünde sıralı yol noktaları; çekici P[k]'de, dorsenin arka bojisi geride yolun üstünde */
  for(let k=1;k<P.length-1;k++){const a=P[k],b=P[k+1];let j=k,d=0;while(j>0){d=Math.hypot(P[j-1].x-a.x,P[j-1].z-a.z);j--;if(d>=Lb)break}if(d<Lb)continue;
   const v=truck.v;v.x=a.x;v.z=a.z;v.h=Math.atan2(-(b.x-a.x),-(b.z-a.z));v.speed=0;trailer.th=Math.atan2(P[j].x-a.x,P[j].z-a.z);placeVehicles(0);trailer.bog.rotation.y=0;n++;/* dorse tıra 69°'den fazla kırılıyorsa (dar serpantin, uzun kanat) oyun da dorseyi o açıda tutar: yatay kural */if(Math.abs(angDiff(trailer.th,v.h))>1.2){viraj++;continue}
   /* yalnız yolun üstündeki noktalar (yol eksenine en çok 3,5 m): dar virajda yolun dışına (şeve, iç yamaca) taşan kanat şev/etüt kuralının işidir */
   const ustte=(w,ileri)=>{const dw=Math.hypot(w.x-a.x,w.z-a.z);let q0=k;const sg=ileri?1:-1;while(q0+sg>=0&&q0+sg<P.length&&Math.hypot(P[q0].x-a.x,P[q0].z-a.z)<dw)q0+=sg;for(let q=Math.max(0,q0-5);q<=Math.min(P.length-1,q0+5);q++)if((P[q].x-w.x)**2+(P[q].z-w.z)**2<12.25)return true;return false};/* ve altındaki yol, dorsenin o noktasının kendi izi (çekiciden aynı uzaklık): serpantinde öbür kolun üstünden geçen kiriş yatay kuraldır */let dis=false;
   for(const [g,L] of [[trailer.g,PT],[truck.g,PK]]){g.updateMatrixWorld(true);const M=g.matrixWorld;let en=null;for(const p of L){w.copy(p).applyMatrix4(M);const dz=w.y-getH(w.x,w.z);if(dz<-.05&&(!en||dz<en[0])){if(ustte(w,p.z<0))en=[dz,p.z,+p.y.toFixed(2)];else dis=true}}if(dis)viraj++;
    if(en){out.push([lab,k,g===truck.g?'tir':'dorse',+en[0].toFixed(2),+en[1].toFixed(1)]);break}}}};
 const yol=[],ters=[];for(let i=0;i<NS;i++){const p=sideAt(i,LANE);yol.push(p)}for(let i=NS-1;i>=0;i--)ters.push(sideAt(i,-LANE));
 sina(yol,'gidis');sina(ters,'donus');
 /* cep yolları: şeritten cebe girip halkaya kadar */
 const dsm=ROADLEN/(NS-1);const cepler=[];if(PORTOPS.mola)cepler.push([PORTOPS.mola.ri,CEP.yakit]);if(PLAN&&PLAN.ki)cepler.push([PLAN.ki,CEP.kantar]);if(CZ)cepler.push([CZ.ci,CEP.zincir]);
 for(const [ri,off] of cepler){const P=[];for(let d=-140;d<=14;d+=2){const i=Math.max(1,Math.min(NS-2,Math.round(ri+d/dsm)));const kk=Math.max(0,Math.min(1,(d+45)/40));P.push(sideAt(i,LANE+(off-LANE)*kk))}sina(P,'cep'+ri)}
 /* saha girişi: yolun sonundan saha merkezine */
 {const P=[];for(let i=Math.max(0,NS-120);i<=NS-12;i++)P.push(sideAt(i,0));const a=RS[NS-12];for(let q=1;q<=24;q++){const f=q/24;P.push({x:a.x+(SITE.x-a.x)*f,z:a.z+(SITE.z-a.z)*f})}sina(P,'saha')}
 job.type=sj.type;job.kl80=sj.kl80;for(const k in CARGO)CARGO[k].visible=false;crates.forEach(c=>{if(c.parent===trailer.g)scene.add(c);c.visible=false});trailer.ext=0;trailerExt(0);
 return {n,out,viraj}})"""
YAT="""(()=>{const k=4,o=[];const R3=(a,b,c)=>{const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ca=Math.hypot(a.x-c.x,a.z-c.z),A=Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))/2;return A<1e-9?1e9:ab*bc*ca/(4*A)};
 for(let i=k;i<NS-k;i++){const r=R3(RS[i-k],RS[i],RS[i+k]);if(r<YATAY_R*.9)o.push(['dar',i,Math.round(r)])}
 const B=new Map(),C=10;for(let i=0;i<NS;i++){const q=Math.floor(RS[i].x/C)*100003+Math.floor(RS[i].z/C);(B.get(q)||B.set(q,[]).get(q)).push(i)}
 for(let i=0;i<NS;i+=2){const cx=Math.floor(RS[i].x/C),cz=Math.floor(RS[i].z/C);for(let u=cx-1;u<=cx+1;u++)for(let w=cz-1;w<=cz+1;w++)for(const j of B.get(u*100003+w)||[]){if(Math.abs(j-i)<30)continue;const d=Math.hypot(RS[j].x-RS[i].x,RS[j].z-RS[i].z);if(d<10.5)o.push(['kol',i,j,+d.toFixed(1)])}}
 return o})()"""
kotu=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    for r in REG:
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(4000)
        top=0;vj={}
        y=pg.evaluate(YAT)
        if y: print(' ',r,'yatay',len(y),y[:6]);top+=len(y)
        for t in TIPLER:
            o=pg.evaluate(J,t);out=o['out'];top+=len(out);vj[t]=o['viraj']
            if out:
                bolum={}
                for q in out:bolum.setdefault(q[0][:4],[]).append(q)
                print(' ',r,t,o['n'],'konum (yamaca taşan',o['viraj'],'),',len(out),'hata; en kötü:',sorted(out,key=lambda q:q[3])[:4],{k:len(v) for k,v in bolum.items()})
        print(r,'hata',top,'| yoldan dışarı taşan konum (şev/etüt kuralı, sayılmadı):',{k:v for k,v in vj.items() if v},flush=True);kotu+=top;pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    print('sayfa hatası',errs[:3])
raise SystemExit(1 if kotu or errs else 0)
