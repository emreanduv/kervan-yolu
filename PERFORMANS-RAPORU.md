# Kervan Yolu | Kısmi kalite denetimi

14 Aralık 2026 · Kaynak 1f40b805f1f35e9273bcf9f622e88b003844c1b9 · Issue #3

## Ölçüm durumu

Serbest sürüşte 8 bölge × 3 ekran × 60 saniye planlandı. Tamamlanan koşu 0/24. Terminal GitHub ve PyPI adreslerini çözemedi. Python Playwright yok. Node Playwright ile Chrome, SwiftShader ayarlarıyla sayfa açılmadan kapandı. Çizgiler ölçüm yok anlamına gelir.

| Ekran | FPS ort. ve %1 | Draw calls | Heap | Açılış |
|---|---|---|---|---|
| 390×844 | — | — | — | — |
| 844×390 | — | — | — | — |
| 1440×900 (önerilen) | — | — | — | — |

Önce ve sonra verileri, üçgen, geometri ve doku sayıları, aktarılan baytlar, GC ve 50 ms üzeri görev izleri yok. Maliyet sıralaması yapılamadı. Oyun kodu değişmedi. Cihaz hedefleri doğrulanmadı.

## Statik bulgular ve doğrulama sırası

1. Açılış riski. www/index.html içindeki 134 harici betik etiketinin 82’si veri dizininden geliyor. Bölge seçilmeden farklı rotaların verileri isteniyor. Soğuk açılışta ağ ve ayrıştırma sürelerini ayrı ölç. Etiket sayısı indirme boyutunu göstermez.
2. Grafik. www/js/grafik.js satır 7–13 içinde otomatik mod mobilde orta, masaüstünde yüksek seçiyor. Kare süresini izlemiyor. Mobilde piksel oranı üst sınırı ortada 1,5 ve yüksekte 2,25. seviye() içinde c ve dpr okunup kullanılmıyor. Profil alınmadan kaliteyi değiştirme.
3. Ekonomi. www/index.html satır 1804 yakıtı başlangıç + satın alınan − kalan olarak hesaplıyor. Servis ücretini litre hesabından ayırıp maliyete ekliyor ve toplamı en yakın 50 TL’ye yuvarlıyor. Düşük tüketimde 25 TL altı maliyet sıfıra inebilir. Zarar, yıldızlar ve puan için sınır testleri gerekiyor.
4. Taranan HTML ve 50 uygulama betiğinde iki düz ok karakteri bulundu. İkisinde de metin sunumu işareti veya kaçış gösterimi bulundu. iPhone görünümü sınanmadı.

Node 24 ile 50 uygulama betiği ve 5 satır içi blok birleştirilerek node --check geçti. Veri dosyaları ve üçüncü taraf kütüphaneleri kapsam dışı. Tanımsız isim, konsol, çarpışma, ses dönüşü, mola ve depo denetimleri çalıştırılmadı.

Sonraki adım aynı kaynak sürümünde Playwright ve SwiftShader ile 24 koşuyu tamamlamak. En yavaş %1 kare süresinin ortalamasından düşük FPS değerini hesapla. Aynı rota ve girdilerle değişiklik sonrası tekrarla. Bütün denetimler geçmeden PR açma.


## 20 Aralık 2026: ölçüm ve ilk düzeltme (Claude, dal `claude/parca-cizim`)

Ölçüm bu kez alındı: Node Playwright + SwiftShader, 390×844, serbest sürüş, bölge başına 10 sn gaz; karede çizilen üçgen ve draw call `renderer.info`'dan, kare süresi requestAnimationFrame aralığından. SwiftShader yazılım çizimi olduğu için kare süresi telefonu göstermez, yalnız önce/sonra karşılaştırması içindir; üçgen ve draw call sayısı cihazdan bağımsızdır.

**Bulgu:** karede çizilen üçgenin büyük kısmı, yolun her yerine dağılmış ve `frustumCulled=false` olan InstancedMesh'lerden geliyordu (InstancedMesh'in kutusu tek örneğe göre olduğu için kapatılmıştı). Trakya'da 707 bin üçgenin 414 binini yolun bütün dikmeleri (6905 örnek) veriyordu; gölge geçişinde ayrıca 488 bin üçgen. Hatay'da portakal bahçesi (1680 meyve, 420 ağaç) ve 344 sokak lambası da aynı durumdaydı.

**Düzeltme:** `www/js/parca.js`. `PARCA.bol(im)` dolu bir InstancedMesh'i yol sırasıyla parçalara böler, her çizimden önce kameraya uzak ya da görüş dışındaki parçayı çizmez (dikme 500 m, lamba 700 m, bahçe ağacı 1100 m, portakal 350 m; sis 180 m'de başlar). Gizleme `visible` ile değil katmanla yapılır: çarpışma (`katiDunyaVar` → `kdGorunur`) ve kamera örtüsü `visible`'a baktığı için katılık değişmez.

| Bölge | Karede üçgen | Azalma | Draw call | Kare (SwiftShader) |
|---|---|---|---|---|
| Trakya | 715 bin → 257 bin | %64 | 560 → 533 | 231 → 163.1 ms |
| Marmara | 446 bin → 224 bin | %50 | 560 → 560 | 228.8 → 205.7 ms |
| Ege | 637 bin → 253 bin | %60 | 962 → 844 | 263.2 → 169.8 ms |
| Çanakkale | 416 bin → 194 bin | %53 | 696 → 692 | 236 → 197.6 ms |
| Karadeniz | 931 bin → 710 bin | %24 | 675 → 670 | 324 → 317.7 ms |
| Sivas | 1044 bin → 644 bin | %38 | 1288 → 1283 | 316.7 → 267.9 ms |
| Kapadokya | 972 bin → 627 bin | %36 | 497 → 497 | 288.9 → 239 ms |
| Hatay | 719 bin → 419 bin | %42 | 573 → 572 | 256.5 → 224.9 ms |
| Bolu | 1054 bin → 617 bin | %41 | 574 → 567 | 299.3 → 239.1 ms |

Toplam (9 bölge): 6934 bin → 3945 bin üçgen (%43 az). Aynı kamerayla önce/sonra görüntü farkı Hatay'da 254 piksel (%0,08; uzaktaki birkaç piksellik dikme ve meyve).

**Denetimler:** `araclar/testler/parca-denetimi.py` (yeni), kenar, yol-engel ve zemin denetimleri 9 bölgede 0 hata, tanımsız isim 156 betik 0 sorun, Türkçe yazı ✓, yayın kontrolü (yalnız "dal main değil").

**Sıradakiler (ölçüme göre):**
1. Orman ağaçları (`js/dunya.js` + `js/agac.js`): Bolu ve Karadeniz'de ≈640 ağaç, ağaç başına ≈800 üçgen, karede 340 bin üçgen ve gölgede bir o kadar. Parçalamak için örnekler önce konuma göre sıralanmalı (rastgele dağıtılıyor) ve gövde→tepe eşlemesi (`userData.kol`) korunmalı; bu yüzden bu tura alınmadı.
2. Draw call: tır (≈320 parça) ve dorse/yük (≈340 parça) karede ≈250 çağrı. Aynı malzemeli sabit parçaların birleştirilmesi; dönen teker, lamba ve kapılar ayrı kalmalı.
3. Telefonda gerçek FPS ölçümü (TestFlight derlemesi).

## 21 Aralık 2026: orman ağaçları (Claude, aynı dal)

**Bulgu:** Bolu, Karadeniz ve Sivas gibi karlı bölgelerde kart ağaçlar (`js/agac.js`) yerine eski geometrik ağaçlar kullanılıyor. Yapraklı tepe ağaç başına 800 üçgen. `dunya.js`'in dilim sistemi (`parcaAdim`) tıra 1,5 km'den uzak dilimleri zaten gizliyordu. Ama görünen dilimlerdeki ~640 ağacın hepsi, kameranın arkasındakiler dahil, gölgesiyle çiziliyordu.

**Düzeltme:**
- `PARCACIZ.sonra()`: ağaçları bölge kuruluşundaki bütün geçişlerden (zemineOturt, kenarSerbest, katiDunyaKur) sonra, ilk çizimde konuma göre 220 m'lik hücrelere ayırır. Görüş dışı ve sisin ötesi çizilmez.
- 180 m'den uzakta tepeler aynı yöntemle (`leafGeo(true)`, `pineGeo(true)`; aynı gölge rengi) kurulmuş, yaklaşık 4 kat az üçgenli modelle çizilir.
- Asıl ağ hiç çizilmeden yerinde kalır; çarpışma kaydındaki görünürlük zinciri değişmez.
- Gövde katı kalır (test edildi).
- `window.PARCA` adı, `dunya.js` ve `firma.js`'teki yerel `PARCA` ile karışmasın diye `PARCACIZ` oldu.

**Ölçüm (güncel main fe497fa ile bu dal, 390×844, bölge başına 10 sn serbest sürüş):**

| Bölge | Karede üçgen | Azalma | Draw call |
|---|---|---|---|
| Trakya | 715 bin → 257 bin | %64 | 586 → 541 |
| Marmara | 444 bin → 222 bin | %50 | 559 → 562 |
| Ege | 635 bin → 252 bin | %60 | 953 → 863 |
| Çanakkale | 414 bin → 192 bin | %54 | 695 → 694 |
| Karadeniz | 931 bin → 359 bin | %61 | 672 → 683 |
| Sivas | 1043 bin → 303 bin | %71 | 1288 → 1327 |
| Kapadokya | 972 bin → 287 bin | %70 | 497 → 510 |
| Hatay | 717 bin → 418 bin | %42 | 572 → 574 |
| Bolu | 1054 bin → 271 bin | %74 | 573 → 578 |

Toplam: 6.92 milyon → 2.56 milyon üçgen (%63 az). Kare süresi bu koşuda yazılmadı: aynı anda arka planda rampa denetimi çalışıyordu.

**Görsel:** Aynı karede, yeni sistemle ve parçalama/LOD kapalıyken çizildi. Fark Karadeniz'de 412, Bolu'da 230 piksel (%0,1). Ufuktaki dağların önce/sonra görüntüde farklı çıkması kare hızındandı: sis ve ufuk kare kare açılıyor. 12 saniye beklenince fark 204 piksel.

**Denetimler:**
- parca-denetimi: 14 madde ✓.
- kati, kenar, yol-engel, zemin: 0 hata ✓.
- Tanımsız isim: 157 betik, 0 sorun ✓.
- Türkçe yazı ✓.

**Rampa denetimi (bu PR'dan bağımsız, önceden var olan hata):** Karadeniz yükleme kanat ve Bolu dönüş kanat seferinde test çöküyor (`t.updateWorldMatrix is not a function`). Sebep: `collides(..., hepsi)` eski engel haritasında (`hitObs`) çarpışma bulunca kümeye nesne yerine `true` koyuyor, testin teşhis satırı da onu nesne sanıyor. Eski main (61b8f74) iki bölgede de aynı seferde aynı hatayla düşüyor. hitObs görünürlüğe bakmadığı için parçalama onu etkileyemez. Ayrı iş: kanat seferinde hitObs çarpışmasının kendisi ve testin teşhis satırı.

## 22 Aralık 2026: tır ve dorse parça birleştirme (Claude, `claude/tir-cizim-birlestir`)

**Ölçüm (önce):** Blender tır ve dorse modelleri eski kutu gövdenin çoğunu zaten gizlemişti. Görünür parça tırda 66, dorsede 151. Ama tır + dorse karede yine 404 çizim çağrısıydı (gölge geçişi dahil), bütün karenin ≈%41'i. Dorsenin kökünde 48 ayrı yansıtıcı şerit kutusu (iki malzeme), lamba gövdeleri, levhalar; tekerlerin her biri 4–5 ağ.

**Yapılan:** `js/birlestir.js`. Aynı gruptaki, aynı malzemeli sabit parçalar tek ağda çizilir:
- Asıl parçalar yerinde kalır ve `visible` olarak kalır: çarpışma, kabin, tır/dorse model yükleyicileri ve acil.js ona bakar. Yalnız çizimden katmanla çekilir (`layers.mask=0`), birleşik ağ aynı gruba eklenir ve geçirgendir.
- Her karede asıl parçaların görünürlüğü, malzemesi, yeri, ölçeği ve gölgesi denetlenir. Biri değişirse o grubun birleşik ağı yeniden kurulur. 5 sn içinde üç kez değişen parça (yanıp sönen, kayan) birleştirmeden kalıcı çıkar.
- Dönen tekerler kendi gruplarında olduğu için birleşmez; teleskop arka boji kendi grubunda birleşir.
- Maliyet: tarama + denetim karede en çok 0,16 ms (SwiftShader, 521 üye).
- `js/kabin.js`: kabin içinde tavan parçalarını toplayan döngü birleşik ağı almaz (yoksa tavan dışındaki üyeleri de gizlerdi).

**Ölçüm (sonra):** serbest sürüş, 390×844, aynı karede birleştirme açık ve kapalı çizildi.

| Bölge | Çizim çağrısı | Azalma | Farklı piksel |
|---|---|---|---|
| Trakya | 938 → 780 | 158 | %0 |
| Marmara | 1073 → 896 | 177 | %0,001 |
| Ege | 1364 → 1200 | 164 | %0 |
| Çanakkale | 1113 → 936 | 177 | %0,001 |
| Karadeniz | 1185 → 1008 | 177 | %0 |
| Sivas | 1811 → 1634 | 177 | %0 |
| Kapadokya | 961 → 784 | 177 | %0 |
| Hatay | 1065 → 888 | 177 | %0 |
| Bolu | 1100 → 923 | 177 | %0 |

Tır + dorse 404 → 227 çağrı. Üçgen sayısı aynı kalır. Tek fark, birleşik ağın tek sınır küresinden gelir: ekran dışındaki küçük bir parça artık ayrı elenmiyor. Modelli tırda en çok +68 üçgen, eski kutu tırda kabin içinden +%0,8.

**Denetim:** `araclar/testler/birlestir-denetimi.py`:
- Serbest sürüş, bölgedeki her yük türü, kabin içi ve gece için görüntü aynı mı.
- Gizlenen parçada birleşik ağ yeniden kuruluyor mu.
- Oynak parça birleştirmeden çıkıyor ve katmanı geri geliyor mu.
- Asıl parçalar visible kalıyor mu.
- Sayfa hatası var mı.

Hem file:// (eski kutu tır) hem `DENETIM_URL` (Blender modelleri) ile çalışır.

**Sıradakiler:**
1. Tekerler: tır 6 × 4, dorse 6 × 5 ağ. Aynı dingildeki tekerler aynı açıyla döner; dingil başına tek ağ olabilir, ama dönüş ve direksiyon teker grubundan okunuyor.
2. Telefonda gerçek FPS (TestFlight).
