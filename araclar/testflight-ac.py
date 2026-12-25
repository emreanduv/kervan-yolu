#!/usr/bin/env python3
"""TestFlight: son derlemeyi bekle, dış test grubunu kur, testçileri ekle, derlemeyi ver, Beta incelemesine gönder."""
import os, time, jwt, requests
from test_ekibi import ekip, gizle
B='https://api.appstoreconnect.apple.com/v1'
APP=os.environ['APP_ID']; GRUP='Mr. Anduv! Testçileri'
def H():
    t=jwt.encode({'iss':os.environ['ASC_ISSUER_ID'],'iat':int(time.time()),'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},os.environ['P8'],algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID'],'typ':'JWT'})
    return {'Authorization':'Bearer '+t,'Content-Type':'application/json'}
def get(p,**q):
    r=requests.get(B+p,headers=H(),params=q); r.raise_for_status(); return r.json()
def ekip_get(p):
    r=requests.get(B[:-3]+p,headers=H()); return r.json() if r.ok else None
def post(p,body):
    r=requests.post(B+p,headers=H(),json=body)
    if r.status_code>=400: print('!',p,r.status_code,gizle(r.text[:600]))
    return r
def patch(p,body):
    r=requests.patch(B+p,headers=H(),json=body)
    if r.status_code>=400: print('!',p,r.status_code,gizle(r.text[:600]))
    return r
# 1) son derleme işlensin
build=None
MIN=int(os.environ.get('MIN_BUILD') or (open('store/DERLEME').read().strip() if os.path.exists('store/DERLEME') else 0) or 0)
print('beklenen derleme no ≥',MIN)
# Zamanlanmış çalışmada uzun bekleme yok (Actions dakikası): tek bakış, olmuyorsa çık
HIZLI=os.environ.get('GITHUB_EVENT_NAME')=='schedule'
for i in range(1 if HIZLI else 70):
    d=get('/builds',**{'filter[app]':APP,'sort':'-uploadedDate','limit':1})['data']
    if d and int(d[0]['attributes']['version'])<MIN: print('derleme',MIN,'henüz görünmüyor'); time.sleep(60); continue
    if d:
        st=d[0]['attributes']['processingState']; print('derleme',d[0]['attributes']['version'],st)
        if st=='VALID': build=d[0]; break
        if st in ('FAILED','INVALID'): raise SystemExit('Derleme işlenemedi: '+st)
    time.sleep(60)
if not build:
    if HIZLI: print('derleme hazır değil; sonraki zamanlanmış bakışta'); raise SystemExit(0)
    raise SystemExit('Derleme 70 dakikada işlenmedi')
bid=build['id']
# 2) ihracat uyumu (şifreleme yok)
if build['attributes'].get('usesNonExemptEncryption') is None:
    patch(f'/builds/{bid}',{'data':{'type':'builds','id':bid,'attributes':{'usesNonExemptEncryption':False}}})
# 3) test bilgileri (Malazgirt'ten iletişim bilgisi kopyala)
src=get('/apps',**{'filter[bundleId]':os.environ['KAYNAK_BUNDLE']})['data']
if src:
    try:
        sd=get(f"/apps/{src[0]['id']}/betaAppReviewDetail")['data']['attributes']
        md=get(f'/apps/{APP}/betaAppReviewDetail')['data']
        at={k:sd.get(k) for k in ('contactFirstName','contactLastName','contactPhone','contactEmail')}
        at.update({'demoAccountRequired':False,'notes':'Tek kişilik, çevrimdışı tır simülasyonu (rüzgâr türbini lojistiği). Hesap/giriş yok. Sağda GAZ ve FREN pedalları, solda direksiyon okları. İlk 38 sefer ücretsiz.'})
        patch(f"/betaAppReviewDetails/{md['id']}",{'data':{'type':'betaAppReviewDetails','id':md['id'],'attributes':at}})
    except Exception as e: print('iletişim kopyalanamadı:',e)
    try:
        sl=get(f"/apps/{src[0]['id']}/betaAppLocalizations")['data']
        ml={x['attributes']['locale']:x for x in get(f'/apps/{APP}/betaAppLocalizations')['data']}
        for s in sl:
            loc=s['attributes']['locale']; a={'feedbackEmail':s['attributes'].get('feedbackEmail'),'description':'Kervan Yolu: tırla limandan rüzgâr sahasına kule, kanat, nasel ve yedek parça taşı; dört bölge, kanat kaldırıcı, kar zinciri, yan rüzgâr, forklift, drone ile hasar tespiti, 1923 sefer.'}
            if loc in ml: patch(f"/betaAppLocalizations/{ml[loc]['id']}",{'data':{'type':'betaAppLocalizations','id':ml[loc]['id'],'attributes':a}})
            else: post('/betaAppLocalizations',{'data':{'type':'betaAppLocalizations','attributes':dict(a,locale=loc),'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
    except Exception as e: print('yerelleştirme kopyalanamadı:',e)
# 4) "Neyi test etmeli"
for loc,txt in [('tr','YENİ (1.3.1): Boğaz geçişi sahnesi (Karadeniz ve Sivas seferinde İstanbul Boğazı, Marmara/Trakya/Çanakkale/Ankara–İstanbul seferinde Çanakkale Boğazı; kariyerde ithal yükün tahliyesinden önce); gerçek kanat gemisi; tır, vinç ve gece ışıkları; yol kenarında gerçek yerlerine göre lastikçi, akücü, oto tamir, sanayi sitesi, depo, antrepo, fabrika, deri fabrikası, üniversite, çay bahçesi, kafe, manav, fırın, lokanta, pazar yeri; kasabalarda simitçi ve mısırcı. Ayarlar › Grafik: Otomatik / Düşük / Yüksek. Test: Ankara–İstanbul Otoyolu (Derince–İzmit) ve Marmara yolunda kenara bak; Ayarlar › Grafik › Yüksek ile görüntüyü karşılaştır.'),('en-US','NEW (1.3.1): straits cinematic (Bosphorus on Black Sea jobs, Dardanelles on Marmara/Thrace/Canakkale/Ankara-Istanbul jobs; in career before unloading an import); real blade ship; truck, crane and night lights; roadside businesses at their real locations (tyre shop, batteries, car repair, industrial estate, warehouse, bonded warehouse, factory, tannery, university, tea garden, café, greengrocer, bakery, restaurant, market place; simit and corn carts in towns). Settings › Graphics: Auto / Low / High. Test: watch the roadside on the Ankara-Istanbul (Derince-Izmit) and Marmara roads; compare Settings › Graphics › High.')]:
    ex=[x for x in get(f'/builds/{bid}/betaBuildLocalizations')['data'] if x['attributes']['locale']==loc]
    if ex: patch(f"/betaBuildLocalizations/{ex[0]['id']}",{'data':{'type':'betaBuildLocalizations','id':ex[0]['id'],'attributes':{'whatsNew':txt}}})
    else: post('/betaBuildLocalizations',{'data':{'type':'betaBuildLocalizations','attributes':{'locale':loc,'whatsNew':txt},'relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
# 5) dış grup
g=[x for x in get(f'/apps/{APP}/betaGroups')['data'] if x['attributes']['name']==GRUP]
if g: gid=g[0]['id']
else:
    r=post('/betaGroups',{'data':{'type':'betaGroups','attributes':{'name':GRUP,'publicLinkEnabled':False},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}}); r.raise_for_status(); gid=r.json()['data']['id']
print('grup',gid)
# 6) testçiler
var={t['attributes']['email'].lower() for t in get(f'/betaGroups/{gid}/betaTesters',limit=200)['data']}
EKIP,IC_EKIP=ekip(ekip_get)
zaten=0
for e in EKIP:
    if e in var: zaten+=1; continue
    r=post('/betaTesters',{'data':{'type':'betaTesters','attributes':{'email':e},'relationships':{'betaGroups':{'data':[{'type':'betaGroups','id':gid}]}}}})
    print('testçi eklendi',r.status_code)
print('✓ zaten grupta:',zaten)
# 6b) dahili test (Emre'nin kuralı, 22 Kas 2026): Emre her üründe varsayılan dahili testçi;
#     dahili grup Apple beta incelemesini beklemez, derleme işlenir işlenmez telefona düşer
IC='Mr. Anduv! İç Test'
try:
    ig=[x for x in get(f'/apps/{APP}/betaGroups')['data'] if x['attributes'].get('isInternalGroup')]
    if ig: igid=ig[0]['id']
    else:
        r=post('/betaGroups',{'data':{'type':'betaGroups','attributes':{'name':IC,'isInternalGroup':True,'hasAccessToAllBuilds':True},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
        igid=r.json()['data']['id'] if r.status_code<400 else None
    if igid:
        iv={t['attributes']['email'].lower() for t in get(f'/betaGroups/{igid}/betaTesters',limit=200)['data']}
        for e in [x for x in IC_EKIP if x not in iv]:
            r=post('/betaTesters',{'data':{'type':'betaTesters','attributes':{'email':e,'firstName':'Emre','lastName':'Anduv'},'relationships':{'betaGroups':{'data':[{'type':'betaGroups','id':igid}]}}}})
            print('dahili testçi eklendi',r.status_code)
        post(f'/betaGroups/{igid}/relationships/builds',{'data':[{'type':'builds','id':bid}]})
        print('✓ dahili grup',igid)
except Exception as e: print('dahili grup kurulamadı:',e)
# 7) derlemeyi gruba ver + incelemeye gönder
post(f'/betaGroups/{gid}/relationships/builds',{'data':[{'type':'builds','id':bid}]})
# Aynı sürümde başka derleme beta incelemesindeyse (ANOTHER_BUILD_IN_REVIEW) o bitene kadar bekle ve yeniden dene
for den in range(1 if HIZLI else 13):
    r=post('/betaAppReviewSubmissions',{'data':{'type':'betaAppReviewSubmissions','relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
    print('beta incelemesi',r.status_code)
    if r.status_code<400 or 'ANOTHER_BUILD_IN_REVIEW' not in r.text: break
    if HIZLI: print('önceki derleme incelemede; sonraki zamanlanmış bakışta'); break
    print('önceki derleme incelemede; 5 dk sonra yeniden…'); time.sleep(300)
print('✓ Bitti: derleme',build['attributes']['version'],'→',GRUP)
