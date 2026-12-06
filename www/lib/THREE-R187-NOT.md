# Three.js r187 denemesi (dal: deneme/three-r187, birleştirilmedi)

- `lib/three.min.js`: three 0.187.0 + GLTFLoader, esbuild ile tek dosya, global `THREE`.
- `lib/three-uyum.js`: r128 varsayımları için uyum (tuval dokuları sRGB, eski ışık birimi ×π, eski nokta/spot sönümü, PCFSoft → PCF).
- Çalışıyor, ama görünüm r128'den farklı: gökyüzü ve sis tonu koyulaşıyor, bazı örneklenmiş ağaçlar görünmüyor.
  Sekiz bölgede ışık/renk yeniden ayarlanmadan ana dala alınmaz (6 Aralık 2026).
