# Google Play: üretime erişim başvurusu (Kervan Yolu)

Kaynak: Testers Community raporları (9 Aralık 2026, `com.anduv.kervanyolu`): çökme ve hata yok; öneriler: yeni kullanıcıya adım adım rehber, sistem teması seçeneği, Ayarlar'da puan düğmesi.
Kural (CLAUDE.md 8. madde): kalıp metin değil, gerçek süreç ve testten sonra yapılan gerçek değişiklikler yazılır. Aşağıdaki İngilizce cevaplar Play Console formuna olduğu gibi yapıştırılır. Formu gönderen son adım Emre'nin.

Durum (9 Aralık 2026):
- Adım adım rehber: zaten vardı (her mekanikte ilk kez ipucu kartı, ilk "Yola çık" ipucu gaza basılana kadar kalır, Nasıl Oynanır → "Rehberi baştan göster"). Raporun istediği **atlama seçeneği eklendi**: ipucu kartında "Rehberi atla".
- Puan ver: zaten vardı (Ayarlar → "Oyunu beğendin mi? · Puan ver", Play In-App Review; başarılı teslimden sonra en çok 2 kez sorulur). Bize yaz (görüş e-postası) da Ayarlar'da.
- Sistem teması: menüler için Sistem / Aydınlık / Koyu seçeneği sıradaki güncellemede. Formda yapılmış gibi yazılmaz.

---

**1) How did you recruit users for your closed test?**
We combined a paid testing provider (Testers Community) with our own testers: family members and friends who play on their own Android phones, plus the developer, who drove every build on a phone before release. The paid group gave us coverage across many devices and Android versions; our own testers played long sessions and sent detailed notes with screenshots.

**2) How easy was it to recruit testers for your app?**
Easy

**3) Describe the engagement you received from testers during your closed test.**
Testers played full deliveries across the game's regions (port pick-up, documents, highway driving, delivery to the wind farm) and the new emergency missions. Our own testers reported back almost daily with screenshots: for example, the lane-keeping assistant leaving the road on hairpin bends, oncoming traffic stopping for no reason, a stretcher animation passing through the ambulance, and the same turbine being chosen for every emergency. The paid group confirmed that the app ran without crashes or functional bugs on all tested devices and SDK levels.

**4) Provide a summary of the feedback that you received from testers. Include how you collected the feedback.**
Feedback came from three channels: the Testers Community report (device/SDK testing plus usability review), screenshots and messages from our own testers after each build, and the in-game "Write to us" e-mail in Settings, which attaches the version, platform and progress. The paid report found no crashes or bugs and suggested a skippable walkthrough for new players, a system theme option and an easy way to rate the game. Our own testers focused on driving feel and realism: lane-keeping and cruise control behaviour at speed, traffic behaviour, collision feedback, snow-chain prompts and the length of free-drive routes.

**5) Who is the intended audience for your app?**
Players who enjoy truck and driving simulators, especially heavy-haul and logistics fans, and people curious about how wind turbines (blades, tower sections, nacelles) are transported from the port to a wind farm on real Turkish roads. The game is in Turkish and English and is suitable for teens and adults.

**6) Describe how your app provides value to the users.**
Kervan Yolu is a heavy-cargo truck simulator built on real road geometry from OpenStreetMap and real elevation data. Players load wind turbine components at real ports, clear customs and permits, weigh at the scale, refuel, follow escort vehicles and deliver to the site, with realistic speed limits, weight rules and weather such as snow and crosswind. It is fun to drive and it also shows how a real energy-logistics operation works. It downloads free; the first jobs are free and a one-time in-app Full Version unlocks all jobs. There are no ads.

**7) How many installs do you expect your app to have in your first year?**
1K - 10K *(Emre seçer; niş bir simülasyon için gerçekçi tahmin bu. 10K - 100K da seçilebilir.)*

**8) What changes did you make to your app based on what you learned during your closed test?**
- Added a "Skip the tips" option to the step-by-step guide; the guide can be turned back on from How to Play.
- Confirmed and kept the in-game rating (Google Play In-App Review, asked at most twice after a successful delivery, never after a failure) and the "Write to us" feedback e-mail in Settings.
- Driver assistance: lane keeping, adaptive cruise control and a speed limiter, made reliable on hairpin bends and inside the port.
- Traffic realism: oncoming vehicles pull over only for the long truck or an emergency vehicle with its siren on; otherwise they keep their lane.
- Emergency missions (ambulance, fire brigade, gendarmerie, service van, site team): the incident turbine now varies, and the crew walks around the vehicle instead of through it.
- Solid-body rules: vehicles, loads and animations can no longer pass through each other or through roadside objects, each checked by automated tests before every build.
- Stronger collision feedback, a fix for snow-chain prompts, shorter free-drive stages, and roadside services (fuel station, weigh scale, rest areas).

**9) How did you decide that your app is ready for production?**
Every build is checked by a pre-release script and more than ten automated gameplay tests (collisions, overhead clearance, ramps, the train level crossing, crane animations, emergency missions and others) before it is uploaded. We then play it on real phones. Production readiness was decided when the paid test reported no crashes or bugs across devices, our own testers' blocking issues were fixed and verified on device, and the store listing, privacy policy and data-deletion option were complete.

**10) What did you do differently this time?**
We set up a fixed loop: tester note, fix, automated test for that exact problem, new build the same day, re-test on device. Each issue testers found (for example, people walking through a vehicle) became a permanent automated check, so it cannot come back in later versions. We also used one shared feedback standard across all our games, so improvements requested here (skip option, rating, feedback e-mail) are applied to every game we publish.
