# 1.1.8 "Gerçek haritalar" Reels (1 Aralık 2026)

48 sn, 1080×1920, müzik: Bu Yollar Bizim (171,85 sn'den, 20 ölçü, 99,8 bpm).
- Çekim: `araclar/reels-cek.py plan.json <çıktı>` — oyun sanal zamanla kare kare (30 fps) çalışır, tır gerçek rota çizgisinde (RS) kinematik sürülür, her çekim yeni tarayıcıda (çok bölge kurulunca WebGL düşüyordu). Yağmursuz/çamursuz sefer seçilir, sis uzağa itilir.
- Yazılar: `ov.py` (bölge kartında gerçek rotanın OSM verisinden çizimi, km ve rakım: `rotalar.json`), birleştirme: `birles.py`.
- Ders: ilk karede başlık olsun (yoksa LinkedIn/Instagram önizlemesi yazısız kare seçer).
