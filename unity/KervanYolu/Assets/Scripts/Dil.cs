using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Türkçe + İngilizce metinler. Dil ilk açılışta sorulur (Türkçe öne seçili), Ayarlar'dan değişir.</summary>
    public static class Dil
    {
        public static bool Tr = true;
        public static bool Secildi => PlayerPrefs.HasKey("ky_dil");
        public static void Yukle() { Tr = PlayerPrefs.GetString("ky_dil", "tr") != "en"; }
        public static void Sec(bool tr) { Tr = tr; PlayerPrefs.SetString("ky_dil", tr ? "tr" : "en"); PlayerPrefs.Save(); }

        static readonly Dictionary<string, string[]> M = new Dictionary<string, string[]>
        {
            ["dil_baslik"] = new[] { "Dil seçin", "Choose your language" },
            ["devam"] = new[] { "Devam", "Continue" },
            ["oyun"] = new[] { "KERVAN YOLU", "KERVAN YOLU" },
            ["alt_baslik"] = new[] { "Rüzgâr türbini lojistiği", "Wind turbine logistics" },
            ["yapim"] = new[] { "Bir Mr. Anduv! yapımıdır.", "Bir Mr. Anduv! yapımıdır." },
            ["serbest"] = new[] { "Serbest Sürüş", "Free Ride" },
            ["gorev"] = new[] { "Görev", "Job" },
            ["serbest_acik"] = new[] { "Süre yok, ceza yok. Tekirdağ Limanı'ndan 67 metrelik kanatla çık, Trakya'nın gerçek yollarını keşfet.",
                                       "No timer, no penalties. Leave Tekirdağ Port with a 67 m blade and explore Thrace's real roads." },
            ["gorev_acik"] = new[] { "Kanadı zamanında ve hasarsız Ganos rüzgâr sahasına teslim et. Hız sınırına uy.",
                                     "Deliver the blade to the Ganos wind farm on time and undamaged. Keep to the speed limit." },
            ["basla"] = new[] { "BAŞLA", "START" },
            ["nasil"] = new[] { "Nasıl Oynanır", "How to Play" },
            ["ayarlar"] = new[] { "Ayarlar", "Settings" },
            ["dil"] = new[] { "Dil: Türkçe", "Language: English" },
            ["kamera"] = new[] { "Kamera", "Camera" },
            ["yola_cikar"] = new[] { "Aracı yola çıkar", "Put truck back on road" },
            ["ana_menu"] = new[] { "Ana menü", "Main menu" },
            ["bogaz"] = new[] { "Çanakkale Boğazı · yükün gemisi Marmara'ya geçiyor", "Dardanelles · the cargo ship heads for the Marmara" },
            ["gec"] = new[] { "Geç ▶\uFE0E", "Skip ▶\uFE0E" },
            ["menu_onay"] = new[] { "Emin misin? Sefer kaybolur · tekrar dokun", "Are you sure? The trip is lost · tap again" },
            ["sefere_don"] = new[] { "▶\uFE0E Sefere dön", "▶\uFE0E Back to the trip" },
            ["serit"] = new[] { "ŞERİT", "LANE" },
            ["sabit"] = new[] { "SABİT", "CRUISE" },
            ["limit"] = new[] { "LİMİT", "LIMIT" },
            ["sabit_kapandi"] = new[] { "Hız sabitleyici kapandı (fren)", "Cruise control off (brake)" },
            ["mola"] = new[] { "MOLA", "PAUSED" },
            ["kapat"] = new[] { "Kapat", "Close" },
            ["gaz"] = new[] { "GAZ", "GAS" },
            ["fren"] = new[] { "FREN", "BRAKE" },
            ["kmsa"] = new[] { "km/sa", "km/h" },
            ["sinir"] = new[] { "Sınır", "Limit" },
            ["hedef"] = new[] { "Hedef", "Goal" },
            ["sure"] = new[] { "Süre", "Time" },
            ["teslim"] = new[] { "TESLİM EDİLDİ", "DELIVERED" },
            ["teslim_acik"] = new[] { "Kanat Ganos rüzgâr sahasının istif alanında. Vinç ekibi devraldı.", "The blade is at the Ganos wind farm laydown area. The crane crew has it now." },
            ["yeniden"] = new[] { "Yeniden sür", "Drive again" },
            ["ipucu_gaz"] = new[] { "GAZ'a bas (W ya da yukarı ok) ve limandan çık", "Press GAS (W or Up arrow) to leave the port" },
            ["ipucu_yon"] = new[] { "Sol ve sağ düğmelerle direksiyon (A/D). 67 m kanat virajda geniş döner: virajı geniş al.", "Steer with the left/right buttons (A/D). The 67 m blade swings wide: take bends wide." },
            ["ipucu_fren"] = new[] { "FREN (S ya da aşağı ok). Durunca FREN geri vites.", "BRAKE (S or Down arrow). Once stopped, BRAKE reverses." },
            ["uyari_hiz"] = new[] { "Hız sınırı {0} km/sa", "Speed limit {0} km/h" },
            ["uyari_carp"] = new[] { "Dikkat: {0}! Geri çık ya da başka yöne dön.", "Careful: {0}! Back up or steer away." },
            ["uyari_yoldisi"] = new[] { "Yol dışındasın: kanat yolda güvende", "You're off the road: keep the blade on the road" },
            ["uyari_kent"] = new[] { "Yerleşim yeri: {0} km/sa", "Built-up area: {0} km/h" },
            ["uyari_sinir"] = new[] { "Hız sınırı: {0} km/sa", "Speed limit: {0} km/h" },
            ["uyari_varis"] = new[] { "Sahaya yaklaştın: istif alanında dur", "Almost there: stop at the laydown area" },
            ["uyari_karsi"] = new[] { "Karşı şeritteysin", "You're in the oncoming lane" },
            ["bina"] = new[] { "bina", "building" },
            ["araç"] = new[] { "araç", "vehicle" },
            ["türbin"] = new[] { "türbin", "turbine" },
            ["deniz"] = new[] { "rıhtım kenarı", "quay edge" },
            ["cami"] = new[] { "yapı", "building" },
            ["tesis"] = new[] { "liman yapısı", "port structure" },
            ["yardim_metin"] = new[] {
                "Tekirdağ Limanı'nda gemiden indirilen 67 m'lik kanadı Ganos (Işıklar Dağı) rüzgâr sahasına götür. Yol, arazi, binalar ve türbinler gerçek veriden (OpenStreetMap, Copernicus DEM).\n\n" +
                "Dokunmatik: solda sol/sağ direksiyon, sağda GAZ ve FREN. Durunca FREN geri vitestir.\n" +
                "Klavye: W A S D ya da oklar (W/yukarı gaz, S/aşağı fren-geri, A/D direksiyon), Boşluk el freni, C kamera, R aracı yola çıkar, Esc/P mola.\n\n" +
                "Uzun kanat virajda iç tarafa değil dış tarafa doğru savrulur; virajı geniş al, karşı şeride dikkat et. Araçlar ve yapılar katıdır: çarparsan dur, geri çık.",
                "Take the 67 m blade unloaded at Tekirdağ Port to the Ganos (Mount Işıklar) wind farm. Road, terrain, buildings and turbines come from real data (OpenStreetMap, Copernicus DEM).\n\n" +
                "Touch: left/right steering on the left, GAS and BRAKE on the right. Once stopped, BRAKE reverses.\n" +
                "Keyboard: W A S D or arrows (W/Up gas, S/Down brake-reverse, A/D steer), Space handbrake, C camera, R back on road, Esc/P pause.\n\n" +
                "The long blade swings out on bends; take them wide and watch the oncoming lane. Vehicles and buildings are solid: if you hit something, stop and back up." },
            ["rehber_bastan"] = new[] { "Rehberi baştan göster", "Show tips again" },
            ["prototip"] = new[] { "Unity prototipi · önizleme", "Unity prototype · preview" },
            ["kaynak"] = new[] { "Harita: © OpenStreetMap katkıcıları (ODbL) · Arazi: Copernicus DEM / SRTM", "Map: © OpenStreetMap contributors (ODbL) · Terrain: Copernicus DEM / SRTM" },
            ["kalan"] = new[] { "{0} km kaldı", "{0} km to go" },
            ["mesafe"] = new[] { "Mesafe", "Distance" },
            ["ortalama"] = new[] { "Ortalama", "Average" },
            ["ceza"] = new[] { "Hız aşımı", "Speeding" },
            ["carpma"] = new[] { "Çarpma", "Collisions" },
        };

        public static string Al(string k)
        {
            if (M.TryGetValue(k, out var v)) return Tr ? v[0] : v[1];
            return k;
        }
        public static string Al(string k, object a) => string.Format(Al(k), a);
    }
}
