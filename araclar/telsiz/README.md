# Telsiz anonsları: kaynak ve yapay zekâ kaydı

Kervan Yolu'ndaki refakat şefi telsizi (`www/js/telsiz.js`, ses dosyaları `www/ses/telsiz/<dil>_<ad>.mp3`).
Hukuk kuralı (evren/HUKUK.md 14-15) gereği bu dosya, yapay zekâ kullanımının kaydıdır.

## Ses
- **Araç:** ElevenLabs, Text to Speech, model Eleven v4.
- **Ses:** geliştiricinin kendi profesyonel ses klonu ("Emre Anduv", kendi hesabında). Başka birinin sesi kullanılmadı.
- **Tarih:** 7 Aralık 2026.
- **Yöntem:** 13 anons tek metinde, aralarında `[long pause]` etiketiyle; Türkçe ve İngilizce ayrı birer üretim.
- **İşleme:** `bol.py` sessizliklerden 13 parçaya böler; uçlardaki sessizliği kırpar; 350 Hz-3,3 kHz bant, sıkıştırıcı, başta ve sonda 0,16 sn telsiz cızırtısı (ffmpeg ile üretilen gürültü); 32 kHz mono, 56 kbps mp3.
  `python3 araclar/telsiz/bol.py kayit.mp3 tr www/ses/telsiz cizirti.wav`
- Anonslarda marka adı ("Mr. Anduv!") geçmez.

## Metin
- İlk metinler Claude tarafından yazıldı.
- **ChatGPT** (7 Aralık 2026) metinleri gözden geçirdi: daha kısa ve telsiz diline uygun söyleyişler önerdi. Uyanlar alındı. İstemde kişisel veri ya da anahtar yoktu; yalnız 13 anonsun metni ve "gerçekçi refakat şefi telsiz dili" isteği vardı.
- Önerilen ek durumlar (alçak hat, kavşak dönüşü, mola/yük kontrolü) fikir defterinde; henüz oyunda yok.

## Metinler (oyundaki `MET` ile aynı)
| ad | TR | EN |
|---|---|---|
| konvoy | Konvoy hazır. Ben öndeyim, elliyle gel, beni takip et. | Convoy ready. I'm in front, bring it at fifty, follow me. |
| viraj | Üç yüz metre sonra viraj. Yavaşla, karşı şerit bende. | Bend in three hundred metres. Slow down, I've got the oncoming lane. |
| darviraj | Dar viraj geliyor. Kanat bankete yaklaşacak, ağır gel. | Tight bend coming. The blade will come close to the verge, take it slow. |
| gecit | Hemzemin geçit geliyor. Rayların üstünde kesinlikle durma. | Level crossing ahead. Never stop on the tracks. |
| acik | Önümüz temiz, aynen devam. | Road's clear ahead, carry on. |
| yokus | Yokuş başlıyor. Vites küçült, arayı koru. | Climb starting. Gear down, keep your distance. |
| inis | İniş başlıyor. Motor frenini kullan, freni sürekli tutma. | Downhill starting. Use the engine brake, don't hold the brakes on. |
| karsi | Karşıdan araç geliyor. Biraz daha sağ, kontrollü gel. | Oncoming vehicle. A bit more to the right, nice and steady. |
| yagmur | Yağmur başladı, zemin kaygan. Mesafeyi aç. | Rain's started, the road is slippery. Open the gap. |
| hiz | Hızını düşür, limitin üstündesin. | Ease off, you're over the limit. |
| santiye | Şantiye yoluna giriyoruz. Zemin gevşek, ağır gel. | Turning onto the site road. Loose ground, take it slow. |
| teslim | Teslim noktası önünde. Halkanın içinde dur, vinç ekibi hazır. | Delivery point ahead. Stop inside the ring, the crane crew is ready. |
| gumruk | Gümrük işlemleri tamam. Kapı açılıyor, hayırlı yolculuklar. | Customs cleared. Gate's opening, safe travels. |

Metin değişirse iki dil yeniden üretilir, `bol.py` ile bölünür ve `MET` güncellenir.

## Sevkiyat merkezi (eskortsuz sefer), 7 Aralık 2026
Emre'nin TestFlight notu: konteyner seferinde eskort yokken refakat anonsları geliyordu. Artık refakat şefi yalnız eskort varken konuşur; eskortsuz seferde firmanın sevkiyat merkezi arar.
- **Fikir:** aynı istem (kişisel veri yok; oyundaki olay listesi ve "merkezin göremeyeceği şeyi söyletme" şartı) ChatGPT'ye (oturumsuz) ve Gemini'ye soruldu. ChatGPT: merkez sakin, resmî, seyrek konuşsun; gecikme durumu. Gemini: yan rüzgâr, acil parça ("türbin duruyor"). Kantar ve gece anonsu alınmadı (kantar yalnız ağır yükte; gece için merkez genelde aramaz).
- **Ses:** aynı ses klonu, Eleven v4; `bol.py ... --merkez` ile 11 parça.
- **Kural:** iki merkez anonsu arası ≥45 sn; her biri seferde bir kez (hız 240 sn'de bir). Merkez viraj, karşı araç, yokuş söylemez.

| ad | TR | EN |
|---|---|---|
| m_cikis | Merkezden bilgi. Liman çıkışın sisteme düştü, rotan açık. İyi yolculuklar. | Dispatch here. Your port exit is logged, route is open. Safe travels. |
| m_acil | Merkezden bilgi. Bu sefer acil, sahada türbin duruyor. Kurallara uyarak gel. | Dispatch here. This run is urgent, a turbine is down on site. Stay within the rules. |
| m_yakit | Merkez. Yakıt seviyen düşük görünüyor. İlk tesiste depoyu doldur. | Dispatch. Your fuel is looking low. Fill up at the first rest stop. |
| m_tako | Merkez. Takografında yarım saat kaldı. İlk uygun tesiste molanı ver. | Dispatch. Thirty minutes left on your tacho. Take your break at the first stop. |
| m_yagmur | Merkez. Güzergâhında yağış bildirildi. Takip mesafeni aç, hızını düşür. | Dispatch. Rain reported on your route. Widen the gap and ease off. |
| m_hiz | Merkez. Araç takipte hızın sınırın üstünde görünüyor. Lütfen yavaşla. | Dispatch. Tracking shows you over the limit. Please slow down. |
| m_buz | Merkez. Yüksek kesimde buzlanma uyarısı var. Zincir cebini atlama. | Dispatch. Ice warning on the high ground. Don't skip the chain bay. |
| m_ruzgar | Merkez. Bölgede kuvvetli yan rüzgâr var. Açık alanlarda direksiyonu sıkı tut. | Dispatch. Strong crosswinds in the area. Keep a firm grip in open stretches. |
| m_gecikme | Merkez. Varışın planın biraz gerisinde. Sahaya haber verdim, acele etme. | Dispatch. You're running a bit behind. I've told the site, no need to rush. |
| m_santiye | Merkez. Saha yoluna girişin kaydedildi, saha ekibine haber verdim. | Dispatch. Site road entry logged, I've let the site team know. |
| m_teslim | Merkez. Teslim noktasına yaklaştın. Ekip hazır, varınca haber ver. | Dispatch. You're nearing the delivery point. Crew is ready, call in on arrival. |
