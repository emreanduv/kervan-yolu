# Kervan Yolu — Steam hazırlığı (6 Aralık 2026)

Kaynak: gamedev `steam-publish` tarifi + bizim kurallarımız (HUKUK.md, Fiyat kuralı, Tek isim). Çelişkide bizim kuralımız geçer.

## Durum

| İş | Kimde | Durum |
|---|---|---|
| Masaüstü derlemeleri (Windows, macOS universal, Linux) | Claude | ✓ `masaustu.yml` (Electron + steamworks.js) |
| Kapsül görselleri | Claude | ✓ `gorseller/` (aşağıda) |
| SteamPipe derleme betikleri | Claude | ✓ `scripts/` (App ID ve depo numaraları bekliyor) |
| Mağaza metni TR + EN, etiketler, sistem gereksinimleri | Claude | ✓ bu dosya |
| Steamworks ortak hesabı, Steam Direct ücreti (100 $), vergi/banka | **Emre** | ⏳ |
| Uygulamayı açmak → **App ID** ve depo numaraları | **Emre** | ⏳ (bana yazması yeter) |
| Yalnız derleme yetkili ayrı Steam hesabı | **Emre** | ⏳ |
| İçerik anketi (Content Survey) ve "Coming Soon" | **Emre** (son adım) | ⏳ |

App ID gelince: `desktop/steam.json` ve `scripts/*.vdf` doldurulur, önce `"Preview" "1"` ile kuru deneme, sonra `beta-test` dalına yükleme. `default` dala geçiş Steamworks sitesinde elle yapılır (Steam kuralı).

## Satış düzeni (bizim kuralımız)
Ücretsiz indirme + oyun içinde tek seferlik **Tam Sürüm 1,99 $** (ilk 38 sefer ücretsiz, Tam Sürüm 39–1923). Steam'de karşılığı: ücretsiz uygulama + **"Tam Sürüm" DLC** (1,99 $); oyun `steamworks.js` ile DLC sahipliğine bakar. İlk 3 sefer herkese açık.

## Görseller (`gorseller/`)
| Dosya | Steam alanı |
|---|---|
| `header_capsule_920x430.png` | Header capsule |
| `small_capsule_462x174.png` | Small capsule |
| `main_capsule_1232x706.png` | Main capsule |
| `vertical_capsule_748x896.png` | Vertical capsule |
| `library_capsule_600x900.png` | Library capsule |
| `library_header_920x430.png` | Library header |
| `library_hero_3840x1240.png` | Library hero (yazısız; Steam şartı) |
| `library_logo_1280x720.png` | Library logo (saydam) |
| `page_background_1438x810.png` | Sayfa arka planı |

Arka plan görseli ChatGPT ile üretildi (istem: kurgu, markasız tır ve kanat dorsesi; 6 Aralık 2026), Claude yazıyı ve kesimi yaptı. Lisans kaydı: Mac `Belgeler/Sosyal-Tanitim/Kervan-Yolu/YZ-Kapak-Denemeleri/LISANS-KAYDI.md`. Ekran görüntüleri (1920×1080) oyunun kendisinden alınır.

## İçerik anketi cevapları (Emre doldurur)
- Şiddet, cinsellik, kumar, kullanıcı içeriği: **yok**.
- **Yapay zekâ — önceden üretilmiş içerik: evet.** "Mağaza kapak görselinin arka planı bir yapay zekâ görsel aracıyla (ChatGPT) üretildi, ekibimiz düzenledi. Oyunun içindeki bütün 3B dünya, araçlar, metinler ve sesler ekibimizce hazırlandı." (Oyun içine YZ çıktısı girerse bu metin güncellenir.)
- Oyun çalışırken üretilen YZ içeriği: **yok**.

## Mağaza metni

**Kısa açıklama (TR):** Rüzgâr türbini lojistiği simülasyonu: limandan dağdaki rüzgâr sahasına 72 metrelik kanat, kule ve nasel taşı. Sekiz gerçek güzergâh, gece konvoyu, kar zinciri, yan rüzgâr, drone ile güzergâh keşfi ve 1923 sefer.

**Short description (EN):** Wind turbine logistics simulator: haul 72 m blades, tower sections and nacelles from the port to a hilltop wind farm. Eight real routes, night convoys, snow chains, crosswinds, drone route surveys and 1923 jobs.

**Uzun açıklama:** `store/appstore-metadata/tr/description.txt` ve `en-US/description.txt` (her mağazada aynı metin; Steam'de başlıklar `[h2]` ile).

**Etiketler:** Simulation, Driving, Truck, Logistics, Realistic, Open World, Singleplayer, Relaxing, Vehicles, Physics, Transportation, Management.

**Dil:** Türkçe (arayüz + altyazı), İngilizce (arayüz + altyazı).

**Sistem gereksinimleri (en az):** Windows 10 64-bit / macOS 12 / Ubuntu 22.04; 4 GB bellek; WebGL2 destekli ekran kartı (Intel HD 620, GTX 750, RX 460 ve üstü); 600 MB disk.

## Kurulum seçenekleri (Steamworks → Installation)
- Windows: `KervanYolu.exe`
- macOS: `Kervan Yolu.app` (içindeki ikiliyi değil, `.app`'yi göster: Apple Silicon'da doğal çalışsın)
- Linux: `KervanYolu`

Her depo hem **Developer Comp** paketine hem mağaza paketine eklenir; yapılandırma **Publish** edilir.
