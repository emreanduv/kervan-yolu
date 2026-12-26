/* Firkete virajlarda kanat (Emre, 14 Aralık 2026: "bu ne havalara dikiliyor bu kanat", "transformers oldu bizim tır").
   56 m'ye uzamış kanat dorsesi 12–40 m yarıçaplı firketeden geçemez: gerçekte de geçemez, dağ yollarında kanat
   blade lifter ile kaldırılır, dorse kısalır, kanat göğe bakar ve tır ağır ağır döner.
   Bu dosya yolun dar virajlarını (yarıçap < 40 m) bir kez bulur; kanat yüklüyken tır bir firketeye 110 m kala
   lifter operatörü kanadı kendiliğinden kaldırır (G.blT=1; dorse uzantısı kanadın açısıyla kısalır, hız en çok 18 km/sa),
   firkete bitip önünde yenisi yoksa indirir. Oyuncunun köy için kendisi kaldırdığı kanada dokunulmaz.
   Yolun yarısından sonra (Emre, 15 Aralık 2026: "yolu yarıladıktan sonra kanadı blade lifter gibi taşıyalım, hep inip kalkmasın"):
   rotada firkete varsa kanat yarı yolda bir kez kalkar ve sahaya 150 m kalana dek kalkık gider; açık yolda lifter hızı 30 km/sa, firketede 18.
   Tek yer: bu dosya. Kancalar: buildRegion, resetGame, EXT.step. Denetim: araclar/testler/dorse-iz-denetimi.py */
(function(){
'use strict';
Object.assign(STR.tr,{fk_kalk:'Dar firkete: lifter kanadı kaldırıyor. Kanat kalkıkken en çok 18 km/sa.',fk_tz:'Lifter: Firketeye giriyoruz, kanadı kaldırıyorum. Ağır ağır gel.',fk_in:'Firkete bitti: kanat iniyor.',fk_yari:'Yolun yarısı: kanat sahaya kadar lifterde, kalkık gidiyor. Açık yolda en çok 30 km/sa.',fk_saha:'Sahaya yaklaştın: kanat iniyor.',c_firkT:'Firkete',c_firk:'Uzun kanat dar virajdan düz geçemez. Lifter kanadı kaldırır, dorse kısalır; firkete bitince kanat iner.'});
Object.assign(STR.en,{fk_kalk:'Hairpin ahead: the lifter is raising the blade. Max 18 km/h with the blade raised.',fk_tz:'Lifter: Hairpin coming, raising the blade. Take it slow.',fk_in:'Hairpin cleared: blade coming down.',fk_yari:'Halfway: the blade stays raised on the lifter until the site. Max 30 km/h on open road.',fk_saha:'Nearing the site: blade coming down.',c_firkT:'Hairpin',c_firk:'A long blade cannot take a tight bend flat. The lifter raises it, the trailer shortens, and it comes down after the bend.'});
if(typeof COACH!=='undefined'&&COACH)COACH.firk=['c_firkT','c_firk'];
let FK=[];/* [başlangıç, bitiş] örnek indeksleri, yaklaşma payı dahil */
let oto=false,bolge=-1,kalici=false,sahaIn=false;
function egri(i){const a=RS[Math.max(0,i-10)],b=RS[i],c=RS[Math.min(NS-1,i+10)];const ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),ca=Math.hypot(a.x-c.x,a.z-c.z);const ar=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;return ar<1e-6?1e9:ab*bc*ca/(4*ar)}
function bul(){const z=[];if(typeof RS==='undefined'||!RS||NS<40)return z;const ds=ROADLEN/(NS-1);const once=Math.round(110/ds),sonra=Math.round(30/ds);
 for(let i=10;i<NS-10;i+=2){if(egri(i)<40){const a=Math.max(0,i-once),b=Math.min(NS-1,i+sonra);const s=z[z.length-1];/* aradaki düzlük 150 m'den kısaysa kanat inmeden devam */if(s&&a-s[1]<150/ds)s[1]=b;else z.push([a,b])}}return z}
function icinde(i){for(let k=0;k<FK.length;k++)if(i>=FK[k][0]&&i<=FK[k][1])return k;return -1}
/* hedef: sahanın yol üstündeki yeri (G.target); başlangıç rotanın öbür ucu (liman). Tırın anlık yönü (G.trSgn) kullanılmaz: geri manevrada döner */
function hedefI(){return G.target?roadIdx(G.target):NS-1}
function ilerleme(i){const t=hedefI(),b=t>NS/2?0:NS-1;const top=Math.abs(t-b)||1;return 1-Math.abs(t-i)/top}
function kalan(i){return Math.abs(hedefI()-i)*ROADLEN/(NS-1)}
window.blHiz=()=>{if(kalici&&truck&&truck.v&&icinde(roadIdx(truck.v))<0)return 30/3.6;return typeof BL_VMAX!=='undefined'?BL_VMAX:5};
/* teslim süresi hesabı için: i noktasında kanadın hız sınırı (km/sa); ters = liman öbür uçta */
window.kanatSinir=(i,ters)=>{if(icinde(i)>=0)return 18;const g=(ters?NS-1-i:i)/(NS-1);if(FK.length&&g>=.5)return (1-g)*ROADLEN<150?99:30;return typeof VZ!=='undefined'&&VZ&&i>=VZ.v0&&i<=VZ.v1?18:99};
function adim(){if(typeof G==='undefined'||!G||phase!=='drive'||typeof bladeOn!=='function')return;
 if(!bladeOn()||G.akT!=null){oto=false;bolge=-1;kalici=false;return}
 const v=truck.v,i=roadIdx(v),k=icinde(i),il=ilerleme(i),kl=kalan(i);
 /* sahaya 150 m kala: kanat iner, teslim olağan */
 if(kl<150){if((oto||kalici)&&G.blT>.5){G.blT=0;toast(T('fk_saha'),'#8ff0a4',2.4);G.warnT=2.6;if(typeof blip==='function')blip(500,260,.5)}oto=false;kalici=false;sahaIn=true;return}
 /* yolun yarısından sonra, rotada firkete varsa: kanat sahaya dek lifterde */
 if(!kalici&&!sahaIn&&FK.length&&il>=.5){kalici=true;oto=true;if(G.blT<.5){G.blT=1;toast(T('fk_yari'),'#ffe08a',3.2);G.warnT=3.4;if(typeof blip==='function')blip(300,520,.5);if(typeof telsiz==='function')telsiz(T('fk_tz'));if(typeof coach==='function')coach('firk')}}
 if(kalici){if(G.blT<.5&&oto)G.blT=1;return}
 if(k>=0&&G.blT<.5){G.blT=1;oto=true;bolge=k;toast(T('fk_kalk'),'#ffe08a',3);G.warnT=3;if(typeof blip==='function')blip(300,520,.5);if(typeof telsiz==='function')telsiz(T('fk_tz'));if(typeof coach==='function')coach('firk')}
 else if(k<0&&oto&&G.blT>.5){G.blT=0;oto=false;bolge=-1;toast(T('fk_in'),'#8ff0a4',2.4);G.warnT=2.6;if(typeof blip==='function')blip(500,260,.5)}}
const _br=buildRegion;window.buildRegion=buildRegion=function(r){_br.apply(this,arguments);try{FK=bul()}catch(e){FK=[]}};
const _rg=resetGame;window.resetGame=resetGame=function(){const r=_rg.apply(this,arguments);oto=false;bolge=-1;kalici=false;sahaIn=false;return r};
window.FIRKETE=()=>({FK,oto,bolge,kalici});
addEventListener('load',()=>{if(!window.EXT)return;const _st=EXT.step;EXT.step=function(dt,run){const r=_st?_st(dt,run):undefined;try{if(run)adim()}catch(e){console.log('firkete',e)}return r}});
})();
