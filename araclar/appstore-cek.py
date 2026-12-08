#!/usr/bin/env python3
"""İncelemedeki App Store gönderimini geri çeker (Emre'nin "geri çek" onayıyla, store/INCELEMEDEN-CEK).
YENI verilirse geri çekilen sürümün numarası ona çevrilir (ör. 1.3.3 -> 1.3.4), sonraki derleme aynı kayıtla gider."""
import os, time, jwt, requests
B='https://api.appstoreconnect.apple.com'
APP=os.environ['APP_ID']; YENI=os.environ.get('YENI','')
def H():
    t=jwt.encode({'iss':os.environ['ASC_ISSUER_ID'],'iat':int(time.time()),'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},os.environ['P8'],algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID'],'typ':'JWT'})
    return {'Authorization':'Bearer '+t,'Content-Type':'application/json'}
def get(p,**q):
    r=requests.get(B+p,headers=H(),params=q); r.raise_for_status(); return r.json()
def send(m,p,body=None):
    r=requests.request(m,B+p,headers=H(),json=body)
    ok=r.status_code<400; print(('✓' if ok else '✗'),m,p,r.status_code,'' if ok else r.text[:800]); return r
cekildi=False
for st in ('WAITING_FOR_REVIEW','IN_REVIEW','UNRESOLVED_ISSUES'):
    for s in get('/v1/reviewSubmissions',**{'filter[app]':APP,'filter[platform]':'IOS','filter[state]':st})['data']:
        print('gönderim',s['id'],st)
        r=send('PATCH',f"/v1/reviewSubmissions/{s['id']}",{'data':{'type':'reviewSubmissions','id':s['id'],'attributes':{'canceled':True}}})
        if r.status_code<400: cekildi=True
if not cekildi: print('Geri çekilecek gönderim yok')
for _ in range(18):
    v=get(f'/v1/apps/{APP}/appStoreVersions',**{'filter[platform]':'IOS','filter[appStoreState]':'DEVELOPER_REJECTED,PREPARE_FOR_SUBMISSION'})['data']
    if v: break
    time.sleep(10)
for x in v: print('düzenlenebilir sürüm',x['attributes']['versionString'],x['attributes']['appStoreState'])
if YENI and v and v[0]['attributes']['versionString']!=YENI:
    r=send('PATCH',f"/v1/appStoreVersions/{v[0]['id']}",{'data':{'type':'appStoreVersions','id':v[0]['id'],'attributes':{'versionString':YENI}}})
    if r.status_code>=400: raise SystemExit(1)
