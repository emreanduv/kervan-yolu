# 1.2.0 "Acil görevler" Reels (3 Aralık 2026)

62 sn, 1080×1920, müzik: Çöz Düğümü (179,4 sn'den, 31 ölçü, 119 bpm; sessiz girişle başlar, sondaki sessiz ölçülerde biter).
- Çekim: `araclar/reels-cek.py plan.json <çıktı>`. 1.2.0 eklentileri: `acil` (görev türüyle sefer, isteğe bağlı `reg`), `yakin` (cami, bayrak, mola, tesis, hedef: aracı o nesnenin önünden geçirir; `cam.obj=[uzaklık, yükseklik, kayma, bakış yüksekliği, oran]` yolun öbür yanından nesneye bakan sabit kamera), `yangin` (arazöz olay yerine sürülür, SU SIK basılır), `kisa` (yol aktarması ekranı), `hud` (gösterilecek arayüz parçaları).
- Ders: oyunun kamera yumuşatması 20 m/sn üstünde aracın gerisinde kalıyordu; her karede kamera hedefe kilitlenir (`__LT`).
- Ders: uyarı/rehber yazıları CSS ile (`#toast,#coach,#obj,#act`) kapatılır; tek tek gizlemek yetmiyor (yeniden açılıyorlar).
- Yazılar: `ov.py`; birleştirme: `birles.py` (her çekim ayrı dosya, ölçü başında 0,3 sn xfade geçişleri, ilk karede başlık).
