# Kenar serbestliği denetimi (Emre, 7 Aralık 2026: "yol kenarındakiler yol kenarında, yoldakiler yolda"):
# her bölgede asfaltın üstüne (tek yolda ±4,6 m, bölünmüş yolda karşı kol da: −17,2..−7,6 m) taşan sabit nesne olmamalı.
# Bilerek yola kurulanlar sayılmaz: yolYapisi (gişe, gümrük), hat (hemzemin geçit), etutKotu, gecirgen, dinamik araçlar.
import os,sys
from playwright.sync_api import sync_playwright
KOK=os.environ.get('DENETIM_URL') or 'file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','www','index.html'))   # DENETIM_URL=http://…/index.html: Blender modelleri (bina, tır, dorse) yüklenmiş hâliyle sınar
REG=(sys.argv[1] if len(sys.argv)>1 else 'marmara,ege,sivas,trakya,canakkale,hatay,karadeniz,kapadokya,bolu').split(',')
J="""(()=>{const L=[];let n=0;scene.updateMatrixWorld(true);const M=new THREE.Matrix4(),W=new THREE.Matrix4();
 const muaf=o=>{for(let q=o;q&&q!==scene;q=q.parent){const u=q.userData||{};if(u.dinamik||u.gecirgen||u.etutKotu||u.etutOk||u.yolYapisi||u.kenarSabit||u.hat||u.cift||u.zemin||u.kenarGizli)return true;
  if([world.terrain,world.roadMesh,world.water,world.sky,truck&&truck.g,trailer&&trailer.g,fork&&fork.g].includes(q))return true}return crates.includes(o)};
 const B=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh||!o.geometry||muaf(o))return;const m=o.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.5)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;if(bb.isEmpty())return;
  const c=o.isInstancedMesh?o.count:1;for(let k=0;k<c;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);if(Math.abs(M.determinant())<1e-6)continue;W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld);
   B.copy(bb).applyMatrix4(W);/* 60 m'den büyük düz yüzeyler (cep yolu, tesis zemini, köprü tabliyesi) yolun parçasıdır */if(Math.max(B.max.x-B.min.x,B.max.z-B.min.z)>60)continue;
   const r=kbYanDeger(o.geometry.boundingBox||bb,W);if(r){n++;if(L.length<8)L.push([o.geometry.type,(m&&m.color?m.color.getHexString():''),Math.round((B.min.x+B.max.x)/2),Math.round((B.min.z+B.max.z)/2),r.i,+r.off.toFixed(1),[+(B.max.x-B.min.x).toFixed(1),+(B.max.y-B.min.y).toFixed(1),+(B.max.z-B.min.z).toFixed(1)],o.parent&&o.parent!==scene?Object.keys(o.parent.userData).join('/'):'',o.isInstancedMesh?1:0])}}});
 const T={};for(const[g,off]of(window._kenarTas||[])){let ty={};g.traverse(o=>{if(o.isMesh)ty[o.geometry.type.replace('Geometry','')]=1});const k=Object.keys(g.userData).filter(x=>x!=='parca').join('/')+':'+Object.keys(ty).sort().join('+');T[k]=(T[k]||0)+1}return[n,L,window._kenarN,T]})()"""
kotu=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']);pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(KOK);pg.wait_for_timeout(900);pg.evaluate("pickLang('tr')")
    pg.evaluate("""window.kbYanDeger=(bb,W)=>{if(!bb||!bb.min)return null;const v=new THREE.Vector3();let y0=1e9,y1=-1e9;const P=[];for(const fx of[0,.5,1])for(const fz of[0,.5,1])for(const fy of[0,1]){v.set(bb.min.x+(bb.max.x-bb.min.x)*fx,bb.min.y+(bb.max.y-bb.min.y)*fy,bb.min.z+(bb.max.z-bb.min.z)*fz).applyMatrix4(W);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);if(!fy)P.push([v.x,v.z])}
      if(y1-y0<.1)return null;for(const[x,z]of P){const r=asfaltIci(x,z,0);if(r&&y1>RY[r.i]+.25&&y0<RY[r.i]+3)return r}return null}""")
    for r in REG:
        pg.evaluate(f"SAVE.reg='{r}';startGame('free')");pg.wait_for_timeout(5000)
        n,ornek,ks,T=pg.evaluate(J);print(r,'asfalta taşan',n,'düzeltilen',ks,ornek,T);sys.stdout.flush();kotu+=n
        pg.evaluate("toMenu()");pg.wait_for_timeout(300)
    print('hata',errs[:3])
raise SystemExit(1 if kotu or errs else 0)
