#!/usr/bin/env python3
"""Google Play'e AAB yükler (Google Play Developer API, edits).

Kullanım: play-yukle.py <aab> <kanal> <sürüm adı>
Ortam: google-github-actions/auth'un kurduğu anahtarsız kimlik (Workload Identity), ya da PLAY_SERVICE_ACCOUNT_JSON; PAKET

- Yenilikler metni App Store notlarından gelir (store/appstore-metadata/<dil>/release_notes.txt):
  ilk satır "1.3.x:" başlığı atılır, Play sınırı 500 karakter.
- Bir sürüm incelemedeyse ona dokunulmaz: commit ERROR_IF_IN_REVIEW ile yapılır; Google
  "inceleme sürüyor" derse yükleme iptal edilir ve iş kırmızı biter: Play'e yeni sürüm gitmemiştir.
  Onay gelince iş akışı elle (workflow_dispatch) yeniden çalıştırılır ya da bir sonraki derleme gider.
- Aynı kod kanalda zaten yayındaysa yüklenmez, iş yeşil biter. Kod daha küçükse ya da aynı kod yalnız taslaktaysa kırmızı biter
  (ortak betikle aynı kural: emreanduv-tamga-yolu ortak/play).
"""
import json, os, sys, pathlib
import requests
import google.auth
from google.oauth2 import service_account
from google.auth.transport.requests import Request

API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications"
UP = "https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications"
KOK = pathlib.Path(__file__).resolve().parent.parent


def notlar():
    out = []
    for dosya, dil in (("tr", "tr-TR"), ("en-US", "en-US")):
        p = KOK / "store" / "appstore-metadata" / dosya / "release_notes.txt"
        if not p.exists():
            continue
        satir = p.read_text(encoding="utf-8").strip().splitlines()
        if satir and satir[0].rstrip().endswith(":"):
            satir = satir[1:]
        metin = "\n".join(satir).strip()
        if len(metin) > 500:
            kes = metin[:500].rsplit("\n", 1)[0]
            metin = kes if kes else metin[:497] + "..."
        if metin:
            out.append({"language": dil, "text": metin})
    return out


def uyar(m):
    print(f"::warning::{m}")


def main():
    deneme = sys.argv[1] == "--deneme"
    aab, kanal, surum = (None, sys.argv[2], "") if deneme else (sys.argv[1], sys.argv[2], sys.argv[3])
    paket = os.environ.get("PAKET", "com.anduv.kervanyolu")
    kapsam = ["https://www.googleapis.com/auth/androidpublisher"]
    if os.environ.get("PLAY_SERVICE_ACCOUNT_JSON"):
        kimlik = service_account.Credentials.from_service_account_info(
            json.loads(os.environ["PLAY_SERVICE_ACCOUNT_JSON"]), scopes=kapsam)
    else:
        kimlik, _ = google.auth.default(scopes=kapsam)
    kimlik.refresh(Request())
    s = requests.Session()
    s.headers["Authorization"] = f"Bearer {kimlik.token}"

    def kontrol(r, ne):
        if r.status_code >= 300:
            print(f"::error::{ne}: {r.status_code} {r.text[:800]}")
            sys.exit(1)
        return r.json() if r.text else {}

    duzen = kontrol(s.post(f"{API}/{paket}/edits"), "Düzenleme açılamadı")["id"]
    E = f"{API}/{paket}/edits/{duzen}"

    # Kanaldaki en büyük sürüm kodu
    iz = s.get(f"{E}/tracks/{kanal}")
    eski, yayinda = 0, set()
    if iz.status_code == 200:
        for rel in iz.json().get("releases", []):
            for k in rel.get("versionCodes", []):
                eski = max(eski, int(k))
                if rel.get("status") in ("completed", "inProgress"):
                    yayinda.add(int(k))

    if deneme:
        print(f"Bağlantı denemesi: giriş tamam, '{kanal}' kanalında en büyük sürüm kodu {eski}.")
        for rel in (iz.json().get("releases", []) if iz.status_code == 200 else []):
            print(f"  {rel.get('name')} kod {rel.get('versionCodes')} durum {rel.get('status')}")
        s.delete(E)
        return

    with open(aab, "rb") as f:
        r = s.post(f"{UP}/{paket}/edits/{duzen}/bundles?uploadType=media",
                   data=f, headers={"Content-Type": "application/octet-stream"}, timeout=900)
    kod = int(kontrol(r, "AAB yüklenemedi")["versionCode"])
    print(f"Yüklenen paket: sürüm {surum}, kod {kod} (kanalda en büyük kod: {eski})")
    if kod <= eski:
        s.delete(E)
        if kod == eski and kod in yayinda:
            uyar(f"Kod {kod} '{kanal}' kanalında zaten yayında; yeniden gönderilmedi.")
            return
        neden = f"kanaldaki en büyük kod {eski}, bu paket daha eski" if kod < eski else "aynı kod kanalda ama yayında değil (taslak ya da durdurulmuş)"
        print(f"::error::Kod {kod} '{kanal}' kanalına gönderilmedi: {neden}.")
        sys.exit(1)

    surum_kaydi = {"name": f"{surum} ({kod})", "versionCodes": [str(kod)], "status": "completed"}
    n = notlar()
    if n:
        surum_kaydi["releaseNotes"] = n
    kontrol(s.put(f"{E}/tracks/{kanal}", json={"track": kanal, "releases": [surum_kaydi]}),
            "Kanal güncellenemedi")

    r = s.post(f"{E}:commit", params={"changesInReviewBehavior": "ERROR_IF_IN_REVIEW"})
    if r.status_code >= 300:
        print(f"::error::Gönderilemedi: {r.status_code} {r.text[:800]}")
        if "already have changes in review" in r.text or "CHANGES_ALREADY_IN_REVIEW" in r.text:
            print("::error::Google Play'de bir sürüm zaten incelemede; ona dokunulmadı. "
                  "Onay gelince 'Google Play'e yükle' iş akışını elle çalıştır (aynı derleme gider).")
        s.delete(E)
        sys.exit(1)
    print(f"Google Play '{kanal}' kanalına incelemeye gönderildi: {surum} ({kod})")
    with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a") as ozet:
        ozet.write(f"Google Play `{kanal}`: **{surum} ({kod})** incelemeye gönderildi.\n")


if __name__ == "__main__":
    main()
