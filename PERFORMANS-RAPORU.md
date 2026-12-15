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
