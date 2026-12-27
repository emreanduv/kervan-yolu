# Kervan Yolu — Yayın durumu (22 Kasım 2026)

Kimlik: `com.anduv.kervanyolu` (iOS + Android) · SKU `kervan-yolu` · 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) (`com.anduv.kervanyolu.tamsurum`, ilk 3 sefer açık) · Dikey + yatay
Gizlilik: https://emreanduv.github.io/kervan-yolu/gizlilik.html (28 Kas 2026: repo private iken GitHub bağlantısı kırıldı; 1.1.5 ile değişti) · Mağaza metinleri: `store/magaza-metinleri.md`, `store/appstore-metadata/`
Görseller: `store/screenshots/{tr,en}/{iphone69,ipad13,play}` (`python3 araclar/magaza-gorselleri.py`), `store/play-icon-512.png`

## Durum
- [x] Oyun 1.0.0: 1923 sefer, 5 sefer türü (kasa/forklift, kule segmenti, 40 m kanat, acil yedek parça, dönüş), drone ile hasar tespiti, sigorta, gece/sabah/öğle/akşam, kabin içi kamera, çarpışmalar, Serbest Sürüş ilk sekme
- [x] Standart: dil sorusu, rehber, Nasıl Oynanır, puan, paylaş, Bize yaz, Verilerimi sil, Tam Sürüm + geri yükle, ekran uyanık, Mr. Anduv! pano seti, yayın öncesi kontrol
- [x] Capacitor iOS + Android projesi, simge ve açılış ekranı
- [x] Repo: emreanduv/kervan-yolu (Emre açtı, 21 Kas 2026)
- [x] Emre: `ASC_KEY_P8` girildi (21 Kas 2026) · [ ] Android sırları Google çalışmasında · [ ] değişken `FEEDBACK_MAIL`
- [x] Bundle ID kaydı tetiklendi (`asc-bundle-id.yml`, 21 Kas 2026)
- [x] App Store Connect kaydı açıldı (id 6837800818, 21 Kas 2026)
- [x] 21 Kas 2026: iOS 1.0.0 (1) TestFlight'ta, Mr. Anduv! Testçileri grubuna bağlı, beta incelemesi bekleniyor
- [x] App Store 1.0.0: metin + görseller TR/EN, fiyat ücretsiz, Tam Sürüm IAP (Prepare for Submission), inceleme notu, derleme 1 seçili
- [x] App Privacy "Data Not Collected" yayınlandı; gizlilik URL'si GitHub'daki docs/GIZLILIK.md
- [x] 22 Kas 2026, derleme 12: gerçekçilik: üretici ve yatırımcı adları isim bozma yöntemiyle (yük etiketleri, nasel/konteyner/kule logoları, saha giriş tabelası, iş kartı); hız sınırları ve levhalar (80/50/30, ağır yük 60, zincir 40), HUD'da sınır levhası, EDS kameraları ve trafik cezası (raporda satır); karşı şerit trafiği (otomobil, dolmuş, otobüs, pikap, traktör), sağ şerit kuralı, kaza; geniş yükte eskort aracı, karşı trafik kenara çekilir
- [x] 22 Kas 2026, derleme 11: yeni yükler (nasel 90 t, hub, güç aktarma, ankraj kafesi, malzeme konteyneri; Emre'nin ilk listesinden); yatay ekranda menü, mola ve sefer raporu tek ekrana sığar; zincir alanı buzsuz; G91 deftere
- [x] 22 Kas 2026, derleme 10: Trakya bölgesi (Tekirdağ Limanı → Ganos Dağı): ayçiçeği/buğday tarlaları, kavak sıraları, rüzgâr tulumları, hamle yapan yan rüzgâr ve rüzgâr göstergesi, yük uyarısı hedef hızla; rüzgâr/tipi sesi; zincir alanı belirgin (yol üstü köprü tabela, mavi halka, dubalar, mini haritada nokta, mesafeli uyarı; Emre: 'göremedim'); Ege ve Trakya serbest sürüşte ilk yük kanat; 10 ekran görüntüsü
- [x] 22 Kas 2026, derleme 9: İç Anadolu bölgesi (Samsun Limanı → Sivas Yaylası): kar çizgisi, tipi, buzlu yol (patinaj, zayıf fren), kar zinciri (zincir takma alanı, en çok 40 km/sa), ağıl ve Kangal köpekleri; 9 ekran görüntüsü ve metinler yüklendi, derleme 9 sürüme seçili (taslaktaki sürüm düzenleme için çıkarıldı, gönderim sürüm sayfasından yapılacak)
- [x] 22 Kas 2026: Emre derleme 8'i denedi, sorun yok dedi → gönderim başlatıldı; sürüm taslak gönderime (reviewSubmission) eklendi
- [ ] **Kalan tek adım:** Apple, ilk tek seferlik ürünün (Tam Sürüm) API'yle gönderilmesine izin vermiyor (`FIRST_NON_CONSUMABLE_MUST_BE_SUBMITTED_ON_VERSION`). Emre App Store Connect'e girince: sürüm 1.0.0 sayfası → "In-App Purchases" bölümünde Tam Sürüm'ü seç → "Add for Review" → "Submit for Review" (Claude yerleşik tarayıcıda yapar)
- Ders (bütün yeni ürünler): ilk Tam Sürüm ürünü her zaman sürüm sayfasından elle eklenir; sonraki sürümleri `malazgirt-akincilari` deposundaki `magaza-gonder` akışı gönderir
- [ ] 28 Kas 2026: Google Play başladı (1.1.7). Play Console'da uygulama formu dolduruldu (Kervan Yolu, com.anduv.kervanyolu, Türkçe, Oyun, Ücretsiz); beyanlar + Oluştur Emre'de. GitHub sırları ANDROID_KEYSTORE_B64 / ANDROID_KEYSTORE_PASSWORD Emre'de; sonra Android akışı elle başlatılır, imzalı AAB çıkar. Eski not: (Bekletiliyor, Emre 21 Kas 2026) Google Play: sonra bütün oyunlar için toplu çalışmada yapılacak. Android anahtarı hazır (`imza-anahtari/`, Emre'ye verildi)
- [ ] Steam (Electron) ve Meta Horizon (WebXR/Quest) paketleri: Apple ve Google'dan sonra
- [x] EN ekran görüntüleri yeniden üretildi (KM/H)
- [x] 22 Kas 2026: takılma düzeltmeleri (derleme 2-4), ses koruyucu v3 (5-6), yük kayması uyarısı hedef hızla (7)
- [x] 22 Kas 2026, derleme 8: Ege bölgesi (Aliağa Limanı → Bergama Tepeleri) + kanat kaldırıcı; bölge seçimi; 8 ekran görüntüsü TR/EN (ilk ikisi Ege), mağaza metinleri ve yenilikler güncellendi, appstore-hazir ile yüklendi, derleme 8 sürüme seçilir

## 28 Kasım 2026: 1.1.7 Android, Steam ve Meta Quest
- Google Play: uygulama açıldı (Console uygulama no 4973263960746336747). Beyanlar, kategori (Simülasyon), iletişim, TR mağaza metinleri girildi. İmzalı AAB `builds` dalında (kervan-yolu-1.1.7-2.aab). Emre'de: görseller, içerik derecelendirmesi (IARC şartı), kapalı test kanalı + AAB yükleme; sonra Tam Sürüm ürünü `com.anduv.kervanyolu.tamsurum` 1,99 $ ve Testers Community.
- Steam: `desktop/` (Electron + steamworks.js), `masaustu.yml` (tetik store/TETIK-MASAUSTU), Windows/macOS/Linux paketleri GitHub sürümü `masaustu-1.1.7`. Steam'de 1,99 $ tam oyun, uygulama içi satın alma yok (KY_MAGAZA='steam'). App ID gelince desktop/steam.json. Kayıt: Steam Auto-Cloud → Electron userData "Local Storage".
- Meta Quest: TWA `com.anduv.kervanyolu.vr`, site emreanduv.github.io/kervan-yolu/vr (KY_MAGAZA='quest'), assetlinks yükleme anahtarıyla; `quest.yml` (tetik store/TETIK-QUEST: sürüm adı + kodu) imzalı APK'yı GitHub sürümüne koyar. Horizon'da 1,99 $ tam oyun; uygulama Horizon panelinde açılacak.

## Android yükleme anahtarı — KAYBETME
`kervanyolu-upload.jks`, alias `kervanyolu`, şifre `SIFRE-OKU.txt` (git dışında, `imza-anahtari/`; Google Drive "Kervan Yolu — Yedekler" klasörüne de koy)
SHA-256: 06:D1:CD:D6:E7:08:75:1E:29:FE:20:CC:54:BD:38:3D:B3:CB:63:A9:D5:C0:A0:B7:08:57:A1:75:85:5F:75:5C

## 23 Kasım 2026, 00:10: App Store incelemesine gönderildi
- iOS 1.0.0 (13), Mr. Anduv! FM dahil, ve Tam Sürüm IAP (com.anduv.kervanyolu.tamsurum) aynı başvuruda.
- Yayın: onaydan sonra otomatik (AFTER_APPROVAL). Yayına çıkınca store/SON-SURUM = 1.0.0 yapılır.
- İnceleme sürerken bu sürüme dokunulmaz; sıradaki işler: Google Play, Steam, VR (Quest).

- 28 Kasım 2026 18:17: App Store 1.1.7 onaylandı, Ready for Distribution. store/SON-SURUM = 1.1.7.
- 28 Kasım 2026: Meta Quest doğal Android paketi (com.anduv.kervanyolu.vr, kod 2, 2D panel, 1,99 $). Meta PWA'yı yalnız ücretsiz satıyor; TWA bırakıldı. Steam: KYC belgeleri Valve kuyruğunda (45 iş günü); onay gelince App ID desktop/steam.json'a.
