# Kervan Yolu — Unity sürümü

Ana oyun web/Capacitor sürümüdür (`www/`); bu klasör aynı oyunun Unity karşılığıdır ve adım adım ana oyuna yetişir.

- Proje: `unity/KervanYolu` (Unity 6000.0.85f2 LTS, URP). Motor dosyaları repoya girmez.
- Sahne elle düzenlenmez: `Assets/Editor/Derle.cs` ayarları ve sahneyi koddan kurar (`Derle.Kur`), sonra derler (`Derle.WebGL`).
- Veri: `unity/araclar/veri_aktar.py` web oyunundaki gerçek rotayı (OSM + yükseklik) `Assets/Resources/Bolge/<bolge>.json`'a aktarır.
- Derleme: `.github/workflows/unity.yml`. Lisans Unity'nin güncel lisans istemcisiyle (Personal, `activate-unity-license@v2`); sırlar `UNITY_EMAIL`, `UNITY_PASSWORD`. Önizleme: emreanduv.github.io/kervan-yolu/unity/
- Bütün evren kuralları (CLAUDE.md) bu sürüm için de geçerlidir: açılışta dil sorusu, "Bir Mr. Anduv! yapımıdır.", katı cisimler, takılma yok.
