# Ufuk dağları: veri kaynağı ve üretim

`www/veri/ufuk-<parça>.js` her rota parçası için iki ızgara taşır:
- **İç:** rota çevresinde 30 km, 600 m ızgara, 16 bit (2 m adım).
- **Dış:** rota çevresinde 75 km, 1,5 km ızgara, 8 bit (18 m adım). Erciyes, Kaçkarlar, Uludağ gibi uzak doruklar buradan gelir.

**Kaynak:** AWS Terrain Tiles (Terrarium PNG, `s3.amazonaws.com/elevation-tiles-prod`), Mapzen derlemesi: SRTM, GMTED, ETOPO1 ve diğer açık kaynaklar. Açık veri; oyunda Yardım › Lisanslar ve kaynaklar'da anılır. Üretim tarihi: 7 Aralık 2026.

**Koordinat:** rota DEM dosyasındaki (`veri/dem-<parça>.js`) başlangıç noktasına göre doğu (x) ve kuzey (z) metre; oyunda rota parçasının `ileri()` dönüşümüyle yerleşir, iki ayaklı seferde ayak 2 aynı kot kaydırmasıyla.

**Yeniden üretim:** `python3 araclar/ufuk/ufuk_uret.py [parça ...]` (ağ erişimi gerekir; parça verilmezse hepsi).

**Fikir kaydı (HUKUK 14):** Gemini (7 Aralık 2026), istem: "three.js r128 telefonda, kare hızını öldürmeden en çok fark yaratacak 10 görsel iyileştirme" (kişisel veri yok). Önerilerinden ufuk halkası, sis-gök uyumu, çalı/kaya/ot kümeleri + rüzgâr sallantısı ve gün batımında bulut tonu alındı. Ufuk halkası gürültüyle değil gerçek yükseklik verisiyle yapıldı (gerçek veri kuralı).
