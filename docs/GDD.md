# Kervan Yolu — Oyun Tasarım Belgesi (GDD)

**Version:** 1.0 · **Updated:** 2026-12-06 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

Tek sayfa: oyun bütün olarak. Kurallar önce evrendedir (emreanduv/emreanduv-tamga-yolu `evren/`), bu belge oyuna özgü olanı tutar. Sayılar koddadır; burada yalnız özet.

## Summary
Oyuncu tırla limandan dağdaki rüzgâr sahasına kule, kanat, nasel ve yedek parça taşır: belge, izin, gece konvoyu, kar zinciri, yan rüzgâr ve dar virajlarla. Kendi nakliye firması ve 10 türbinlik RES projesi.

| | |
|---|---|
| Genre and camera | Rüzgâr türbini lojistiği simülasyonu (3B sürüş) |
| Audience | Her yaş, gündelik oyuncu; Türkçe + İngilizce |
| Platforms and input | iOS, Android, (Steam, Quest uygun olanlarda) · Dokunmatik; klavye; oyun kolu; direksiyon |
| Session | Sefer 10–25 dk (Kısa sefer varsayılan); 1923 sefer |
| Engine | three.js r128 + Capacitor; Electron (Steam), Quest; ayrıca `unity/` ve `unreal/` iskeleti (G115) |
| Scope | Yayında / yayına hazırlanıyor; 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) |
| References | Tır simülasyonları; gerçek türbin lojistiği (sektör dili) |

## Pillars
1. **Gerçek süreç.** Belge, izin, gümrük, takograf, kantar; sektör dili doğru.
2. **Hiçbir şey hiçbir şeyin içinden geçmez.** Katı cisim kuralı ve on iki denetim.
3. **Takılma yok.** Hiçbir rampada, kapıda kalıcı kilit olmaz.

## Core loop
```
iş seç → limanda yükle → yol, kural, hava → sahaya teslim → montaj → gelir, firma büyür
```

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Yük tipleri | implemented | MVP | Kanat, kule, nasel, hub, kasa | — |
| Sekiz bölge | implemented | MVP | Gerçek rotalı | — |
| Sürüş destekleri | implemented | MVP | Şerit takip, hız sabitleyici | — |
| Acil görevler | implemented | MVP | Beş tür | — |
| Kabin içi | implemented | MVP | Blender modeli, gerçek aynalar | — |
| Steam | implemented | MVP | steam/STEAM.md | — |
| Dil sorusu ve rehber | implemented | MVP | İlk açılışta dil; ilk karşılaşmada ipucu kartı; Nasıl Oynanır (Standart 1-2, 9) | — |
| Puan, paylaş, bize yaz, verilerimi sil | implemented | MVP | Test geri bildirim standardı (Standart 3-6) | — |
| Ses koruyucu, ekran uyanık, kayıt eşitleme, bildirim | implemented | MVP | Ortak çekirdek dosyalar (G75, G84, G90, G109) | — |
| Oyun hissi (his.js) | idea | later | Yumuşak sarsıntı, vuruş duraklaması (G117) | — |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-06 | Fiyat: ücretsiz indirme + ilk bölüm sonunda oyun içinde tek seferlik Tam Sürüm 1,99 $ | Peşin ücret; reklam | Önce dene, sonra al; reklamsız kalır (Emre, 17 ve 30 Kas 2026) | Tam Sürüm, mağaza |
| D-002 | 2026-12-06 | Mr. Anduv! evreninde yaşar: Türk / Türk-İslam kaynağı, ortak karakterler, 1923 ve imza | Bağımsız tema | Her ürün ötekinin kapısı (EVREN.md) | İçerik, metin, çizim |
| D-003 | 2026-12-06 | Önce evren ve kurallarımız, sonra yardımcılar (ChatGPT, Gemini, gamedev tarifleri) | — | HUKUK.md 15. madde | Bütün işler |

## Open questions
- **Risks:** Test geri bildirimi gelince bu belgede ilgili satır güncellenir.

## Change log
**1.0 (2026-12-06):** ilk tek sayfalık belge, mağaza metni ve koddan (gamedev game-docs, G118).
