using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.UI;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.UI;

namespace KervanYolu
{
    /// <summary>Kervan Yolu Unity prototipi: sahne çalışma anında koddan kurulur.
    /// Akış: dil seçimi (her açılışta, Türkçe öne seçili) → ana menü (Serbest Sürüş ilk sekme) → sürüş → teslim.</summary>
    public class Oyun : MonoBehaviour
    {
        enum Durum { Dil, Menu, Surus, Mola, Yardim, Teslim, Sinema }
        Durum durum = Durum.Dil, oncekiDurum = Durum.Menu;
        bool serbest = true;

        Camera kam; Light gunes;
        Dunya dunya; Tir tir; Trafik trafik; Tesisler tes;
        Canvas tuval; RectTransform guvenli;
        GameObject ekranDil, ekranMenu, ekranHud, ekranMola, ekranYardim, ekranTeslim, ekranSinema;
        Bogaz bogaz; // görev başında Çanakkale Boğazı ara sahnesi
        Text hizT, sinirT, hedefT, gorevT, gorevKmT, toastT, ipucuT, sureT, teslimT;
        Image toastKenar, gorevDolgu; GameObject toastKutu, ipucuKutu;
        Basili bGaz, bFren, bSol, bSag;
        float toastBitis, toastSonHiz, toastSonCarp, toastSonYolDisi, toastSonKarsi;
        int sonSinir = -1;
        float sure, mesafe; int cezaHiz, carpma; Vector3 sonPoz;
        int kameraKip;
        float kamYaw; Vector3 kamHiz;
        bool varisUyarisi;
        int ipucuAdim;
        bool mobil;
        Ses ses;
        RectTransform hizPanel, surePanel, toastRT, gorevRT, menuRT, ipucuRT; bool sonDik;
        const float BaslangicS = 66f;
        // sürüş destekleri (web 1.3.1 ile aynı): şerit takip, hız sabitleyici, hız sınırlayıcı; varış halkasında kendiliğinden durur
        bool adasSerit, adasSabit, adasLimit; float sabitHiz = 50f / 3.6f;
        Button bSerit, bSabit, bLimit;
        // sefer güvencesi: Ana menü iki dokunuşla onaylanır, menüde "Sefere dön"
        bool seferVar, menuOnay; float menuOnayT; Text molaMenuT; GameObject menuSefereDon;

        void Start()
        {
            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;
            mobil = Application.isMobilePlatform;
            Parametreler();
            Malzeme.Hazirla();
            UI.Hazirla();
            Dil.Yukle();
            Ortam();
            var v = BolgeVeri.Yukle("trakya");
            dunya = new Dunya(v, transform);
            dunya.Yaricap = mobil ? 1150f : 1500f;
            tes = new Tesisler(dunya, transform);
            tir = new Tir(dunya, transform);
            bogaz = new Bogaz(transform);
            trafik = new Trafik(dunya, transform, mobil ? 12 : 18);
            tir.Arabalar = trafik.Araclar;
            dunya.Adim(tir.Poz, 400, 800f);
            kamYaw = tir.Yon;
            ses = new Ses(kam.gameObject);
            kam.gameObject.AddComponent<AudioListener>();
            ArayuzKur();
            Goster(Durum.Dil);
            Debug.Log($"[KY] hazır: yol {dunya.Yol.L / 1000f:0.0} km, karo {dunya.KaroSayisi}, katı cisim {dunya.Engel.Sayi}");
        }

        // ---------------- ışık, gök, sis ----------------
        void Ortam()
        {
            var kg = new GameObject("Kamera"); kam = kg.AddComponent<Camera>();
            kg.tag = "MainCamera";
            kam.nearClipPlane = 0.3f; kam.farClipPlane = 2600f; kam.fieldOfView = 58f;
            kam.clearFlags = CameraClearFlags.Skybox;
            var ek = kg.GetComponent<UniversalAdditionalCameraData>();
            if (ek == null) ek = kg.AddComponent<UniversalAdditionalCameraData>();
            ek.renderShadows = true;
            var lg = new GameObject("Güneş"); gunes = lg.AddComponent<Light>();
            gunes.type = LightType.Directional;
            gunes.color = new Color(1f, 0.95f, 0.86f); gunes.intensity = 1.35f;
            gunes.shadows = LightShadows.Soft; gunes.shadowStrength = 0.82f;
            lg.transform.rotation = Quaternion.Euler(42f, -35f, 0);
            RenderSettings.sun = gunes;
            var gok = Resources.Load<Material>("KY/Gok");
            if (gok != null) RenderSettings.skybox = gok;
            Color ufuk = new Color(0.70f, 0.78f, 0.86f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.Linear;
            RenderSettings.fogColor = ufuk;
            RenderSettings.fogStartDistance = 220f;
            RenderSettings.fogEndDistance = mobil ? 950f : 1300f;
            // ortam: gökten mavi, yerden sıcak yansıma
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.55f, 0.64f, 0.76f);
            RenderSettings.ambientEquatorColor = new Color(0.52f, 0.55f, 0.52f);
            RenderSettings.ambientGroundColor = new Color(0.33f, 0.3f, 0.24f);
            var sh = new SphericalHarmonicsL2();
            sh.AddAmbientLight(new Color(0.36f, 0.38f, 0.38f));
            sh.AddDirectionalLight(Vector3.up, new Color(0.30f, 0.38f, 0.5f), 0.9f);
            sh.AddDirectionalLight(Vector3.down, new Color(0.18f, 0.15f, 0.1f), 0.6f);
            RenderSettings.ambientProbe = sh;
            RenderSettings.ambientIntensity = 1f;
            var urp = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;
            if (urp != null && mobil) { urp.shadowDistance = 150f; urp.msaaSampleCount = 1; urp.renderScale = 0.9f; }
        }

        // ---------------- girdi ----------------
        float gaz, fren, yon; bool elFreni;
        void Girdi()
        {
            gaz = fren = yon = 0; elFreni = false;
            var kb = Keyboard.current;
            if (kb != null)
            {
                if (kb.wKey.isPressed || kb.upArrowKey.isPressed) gaz = 1;
                if (kb.sKey.isPressed || kb.downArrowKey.isPressed) fren = 1;
                if (kb.aKey.isPressed || kb.leftArrowKey.isPressed) yon -= 1;
                if (kb.dKey.isPressed || kb.rightArrowKey.isPressed) yon += 1;
                if (kb.spaceKey.isPressed) elFreni = true;
            }
            var gp = Gamepad.current;
            if (gp != null)
            {
                gaz = Mathf.Max(gaz, gp.rightTrigger.ReadValue());
                fren = Mathf.Max(fren, gp.leftTrigger.ReadValue());
                float sx = gp.leftStick.ReadValue().x; if (Mathf.Abs(sx) > 0.15f) yon += sx;
            }
            if (bGaz && bGaz.Bas) gaz = 1;
            if (bFren && bFren.Bas) fren = 1;
            if (bSol && bSol.Bas) yon -= 1;
            if (bSag && bSag.Bas) yon += 1;
            yon = Mathf.Clamp(yon, -1, 1);
        }

        // deneme: adres çubuğunda ?oto=1 (otomatik sürücü) ve &bas=<metre> (başlangıç noktası)
        bool oto; float basS = -1;
        void Parametreler()
        {
            string u = Application.absoluteURL ?? "";
            int q = u.IndexOf('?'); if (q < 0) return;
            foreach (var p in u.Substring(q + 1).Split('&'))
            {
                var kv = p.Split('=');
                if (kv.Length < 2) continue;
                if (kv[0] == "oto") oto = kv[1] == "1";
                if (kv[0] == "bas" && float.TryParse(kv[1], System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out float b)) basS = b;
            }
        }
        void OtoPilot()
        {
            float s = dunya.Yol.S[Mathf.Clamp(tir.YolIpucu, 0, dunya.Yol.N - 1)];
            float ileri = 14f + Mathf.Abs(tir.Hiz) * 1.2f;
            Vector3 h = dunya.Yol.SeritNokta(Mathf.Min(dunya.Yol.L, s + ileri), 1);
            Vector3 d = Yol.Duz(h - tir.Poz);
            float hedefAci = Mathf.Atan2(d.x, d.z);
            float fark = Mathf.DeltaAngle(tir.Yon * Mathf.Rad2Deg, hedefAci * Mathf.Rad2Deg) * Mathf.Deg2Rad;
            yon = Mathf.Clamp(fark * 3.2f, -1, 1);
            // virajda yavaşla
            float egri = Vector3.Angle(dunya.Yol.Yon(s), dunya.Yol.Yon(Mathf.Min(dunya.Yol.L, s + 80)));
            float sinir = Mathf.Min(dunya.HizSiniri(tir.YolIpucu), egri > 40 ? 25 : egri > 20 ? 40 : 90) / 3.6f;
            gaz = tir.Hiz < sinir - 0.6f ? 1 : 0;
            fren = tir.Hiz > sinir + 1.2f ? 0.6f : 0;
        }

        /* Şerit takip: tırı kendi şeridinin ortasında tutar (elle direksiyona dokununca bırakır); son 30 m'de burnu varış halkasına çevirir.
           Hız sabitleyici: seçilen hızı tutar, fren pedalına basınca kapanır (gerçek araçtaki gibi). Sınırlayıcı: yolun hız sınırını aşmaz.
           Varış: şerit takip ya da sabitleyici açıksa halkaya yaklaşırken yumuşak yavaşlar, halkanın ortasında durur, teslim gelir. */
        void Destek()
        {
            float s = dunya.Yol.S[Mathf.Clamp(tir.YolIpucu, 0, dunya.Yol.N - 1)];
            float dh = Yol.Duz(tir.Poz - tes.Hedef).magnitude;
            if (adasSerit && Mathf.Abs(yon) < 0.05f)
            {
                float ileri = 14f + Mathf.Abs(tir.Hiz) * 1.2f;
                Vector3 h = dh < 30f ? tes.Hedef : dunya.Yol.SeritNokta(Mathf.Min(dunya.Yol.L, s + ileri), 1);
                Vector3 d = Yol.Duz(h - tir.Poz);
                if (d.sqrMagnitude > 1f)
                {
                    float fark = Mathf.DeltaAngle(tir.Yon * Mathf.Rad2Deg, Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg) * Mathf.Deg2Rad;
                    yon = Mathf.Clamp(fark * 3.2f, -1, 1);
                }
            }
            if (adasSabit && fren > 0.05f) { adasSabit = false; DestekBoya(); Toast(Dil.Al("sabit_kapandi"), UI.Soluk, 1.6f); }
            float hv = float.MaxValue;
            if (adasSabit) hv = sabitHiz;
            if (adasLimit || adasSabit) hv = Mathf.Min(hv, dunya.HizSiniri(tir.YolIpucu) / 3.6f);
            bool varis = (adasSabit || adasSerit) && dh < 160f;
            if (varis) hv = Mathf.Min(hv, dh > 14f ? Mathf.Max(1.5f, Mathf.Sqrt(2f * Mathf.Max(0, dh - 9f))) : Mathf.Max(0, Mathf.Min(1.5f, (dh - 2.5f) * 0.45f)));
            if (hv == float.MaxValue) return;
            if (adasSabit || varis)
            {
                if (gaz < 0.5f || varis) gaz = tir.Hiz < hv - 0.4f ? 1 : 0;
                if (tir.Hiz > hv + 0.8f) fren = Mathf.Max(fren, Mathf.Clamp((tir.Hiz - hv) * 0.35f, 0.2f, 1f));
            }
            else if (tir.Hiz > hv) gaz = 0; // yalnız sınırlayıcı
        }

        void DestekBoya()
        {
            Color ac = Malzeme.Hex("#2f7a45"), kp = new Color(0.06f, 0.1f, 0.075f, 0.82f);
            if (bSerit) { bSerit.image.color = adasSerit ? ac : kp; }
            if (bSabit) { bSabit.image.color = adasSabit ? ac : kp; bSabit.GetComponentInChildren<Text>().text = Dil.Al("sabit") + (adasSabit ? $"  {Mathf.RoundToInt(sabitHiz * 3.6f)}" : ""); }
            if (bLimit) { bLimit.image.color = adasLimit ? ac : kp; }
        }

        void SabitDokun()
        {
            if (adasSabit) { adasSabit = false; }
            else { adasSabit = true; sabitHiz = Mathf.Max(30f, Mathf.Round(tir.Hiz * 3.6f / 10f) * 10f) / 3.6f; if (tir.Hiz < 2f) sabitHiz = 50f / 3.6f; }
            DestekBoya();
        }

        bool Basildi(Key k) { var kb = Keyboard.current; return kb != null && kb[k].wasPressedThisFrame; }

        // ---------------- döngü ----------------
        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            Girdi();
            if (oto && durum == Durum.Surus) OtoPilot();
            dunya.Dondur(dt);
            if (tes.Sutun) tes.Sutun.Rotate(0, 20 * dt, 0);
            // klavye kısayolları
            if (durum == Durum.Dil && (Basildi(Key.Enter) || Basildi(Key.NumpadEnter) || Basildi(Key.Space))) Goster(Durum.Menu);
            else if (durum == Durum.Menu && (Basildi(Key.Enter) || Basildi(Key.NumpadEnter))) Basla();
            else if (durum == Durum.Surus && (Basildi(Key.Escape) || Basildi(Key.P))) Goster(Durum.Mola);
            else if (durum == Durum.Mola && (Basildi(Key.Escape) || Basildi(Key.P))) Goster(Durum.Surus);
            else if (durum == Durum.Yardim && Basildi(Key.Escape)) Goster(oncekiDurum);
            else if (durum == Durum.Teslim && (Basildi(Key.Enter) || Basildi(Key.NumpadEnter))) Basla();
            if (durum == Durum.Sinema)
            {
                if (Basildi(Key.Enter) || Basildi(Key.Space) || Basildi(Key.Escape) || !bogaz.Adim(dt, kam)) SinemaBitir();
            }
            else if (durum == Durum.Surus)
            {
                if (Basildi(Key.C)) kameraKip = (kameraKip + 1) % 3;
                if (Basildi(Key.R)) YolaCikar();
                Surus(dt);
            }
            else if (durum == Durum.Menu || durum == Durum.Dil)
            {
                trafik.Adim(dt, tir, dunya.Yol.S[tir.YolIpucu]);
                MenuKamera(dt);
            }
            ses?.Guncelle(tir.Hiz, tir.Vmax, gaz, durum == Durum.Surus);
            if (toastKutu && toastKutu.activeSelf && Time.unscaledTime > toastBitis) toastKutu.SetActive(false);
            if (guvenli) GuvenliAlan();
        }

        void Surus(float dt)
        {
            Destek();
            tir.Adim(dt, gaz, fren, yon, elFreni);
            tir.Stop(fren > 0.05f && tir.Hiz > 0.2f || elFreni);
            float s = dunya.Yol.S[Mathf.Clamp(tir.YolIpucu, 0, dunya.Yol.N - 1)];
            trafik.Adim(dt, tir, s);
            dunya.Adim(tir.Poz, mobil ? 1 : 2);
            TakipKamera(dt);
            sure += dt;
            mesafe += Yol.Duz(tir.Poz - sonPoz).magnitude; sonPoz = tir.Poz;
            Hud(s);
            Uyarilar(s);
            Ipucu();
            // varış
            float dh = Yol.Duz(tir.Poz - tes.Hedef).magnitude;
            if (!varisUyarisi && dh < 320f) { varisUyarisi = true; Toast(Dil.Al("uyari_varis"), UI.Vurgu, 4f); }
            if (dh < 16f && Mathf.Abs(tir.Hiz) < 1.0f) Teslim();
        }

        void TakipKamera(float dt)
        {
            // 0: yüksek takip (kanat görüşü kapatmaz), 1: kanadın ucunun arkasından geniş, 2: alçak yakın
            float[] uz = { 15f, 82f, 9f }, yk = { 10.5f, 24f, 4.6f };
            Vector3 hedef = tir.Govde.position + Vector3.up * 3.0f;
            float hedefYaw = tir.Yon;
            if (tir.Hiz < -0.5f) hedefYaw = tir.Yon; // geri giderken de arkadan bakar
            kamYaw = Mathf.LerpAngle(kamYaw * Mathf.Rad2Deg, hedefYaw * Mathf.Rad2Deg, Mathf.Min(1, dt * 2.6f)) * Mathf.Deg2Rad;
            Vector3 f = new Vector3(Mathf.Sin(kamYaw), 0, Mathf.Cos(kamYaw));
            Vector3 istek = hedef - f * uz[kameraKip] + Vector3.up * yk[kameraKip];
            float zemin = dunya.Arazi.H(istek.x, istek.z) + 1.6f;
            if (istek.y < zemin) istek.y = zemin;
            kam.transform.position = Vector3.SmoothDamp(kam.transform.position, istek, ref kamHiz, 0.12f, 400f, dt);
            Vector3 bak = hedef + f * (kameraKip == 1 ? -20f : 16f);
            var hedefRot = Quaternion.LookRotation(bak - kam.transform.position);
            kam.transform.rotation = Quaternion.Slerp(kam.transform.rotation, hedefRot, Mathf.Min(1, dt * 10));
            tes.OrtuGuncelle(kam.transform.position, tir.Govde.position + Vector3.up * 2.5f);
        }

        float menuAci;
        void MenuKamera(float dt)
        {
            menuAci += dt * 0.06f;
            Vector3 m = tir.Govde.position + tir.Ileri * -14f;
            Vector3 p = m + new Vector3(Mathf.Sin(menuAci + 2.2f), 0, Mathf.Cos(menuAci + 2.2f)) * 52f + Vector3.up * 16f;
            kam.transform.position = p;
            kam.transform.rotation = Quaternion.LookRotation(m + Vector3.up * 3f - p);
        }

        // ---------------- akış ----------------
        void Goster(Durum d)
        {
            if (d == Durum.Yardim && durum != Durum.Yardim) oncekiDurum = durum;
            durum = d;
            ekranDil.SetActive(d == Durum.Dil);
            ekranMenu.SetActive(d == Durum.Menu);
            ekranHud.SetActive(d == Durum.Surus || d == Durum.Mola);
            ekranMola.SetActive(d == Durum.Mola);
            ekranYardim.SetActive(d == Durum.Yardim);
            ekranTeslim.SetActive(d == Durum.Teslim);
            if (ekranSinema) ekranSinema.SetActive(d == Durum.Sinema);
            if (menuSefereDon) menuSefereDon.SetActive(d == Durum.Menu && seferVar);
            if (d != Durum.Mola && molaMenuT) { menuOnay = false; molaMenuT.text = Dil.Al("ana_menu"); molaMenuT.fontSize = 28; }
        }

        void Basla()
        {
            tir.Yuklu = true;
            tir.Yerles(basS > 0 ? Mathf.Clamp(basS, BaslangicS, dunya.Yol.L - 60f) : BaslangicS, 1);
            if (basS > 0) dunya.Adim(tir.Poz, 400, 700f);
            sure = 0; mesafe = 0; cezaHiz = 0; carpma = 0; sonPoz = tir.Poz; varisUyarisi = false; sonSinir = -1;
            kamYaw = tir.Yon; kam.transform.position = tir.Poz - tir.Ileri * 20 + Vector3.up * 10;
            ipucuAdim = PlayerPrefs.GetInt("ky_ipucu", 0);
            seferVar = false;
            if (!serbest) { bogaz.Baslat(); Goster(Durum.Sinema); }
            else Goster(Durum.Surus);
        }

        void SinemaBitir()
        {
            if (durum != Durum.Sinema) return;
            bogaz.Bitir();
            kamYaw = tir.Yon; kam.transform.position = tir.Poz - tir.Ileri * 20 + Vector3.up * 10;
            kam.transform.LookAt(tir.Poz + Vector3.up * 2);
            Goster(Durum.Surus);
        }

        void YolaCikar()
        {
            var yk = dunya.Yol.EnYakin(tir.Poz.x, tir.Poz.z, 400f);
            float s = yk.d < 900 ? yk.s : dunya.Yol.S[tir.YolIpucu];
            tir.Yerles(Mathf.Clamp(s, 60f, dunya.Yol.L - 40f), 1);
            kamYaw = tir.Yon;
            if (durum == Durum.Mola) Goster(Durum.Surus);
        }

        void Teslim()
        {
            string t = $"{Dil.Al("sure")}: {Sure(sure)}\n{Dil.Al("mesafe")}: {mesafe / 1000f:0.0} km\n{Dil.Al("ortalama")}: {(sure > 1 ? mesafe / sure * 3.6f : 0):0} {Dil.Al("kmsa")}";
            if (!serbest) t += $"\n{Dil.Al("ceza")}: {cezaHiz}   {Dil.Al("carpma")}: {carpma}";
            teslimT.text = t;
            tir.Hiz = 0; seferVar = false;
            Goster(Durum.Teslim);
        }

        static string Sure(float s) { int m = (int)(s / 60), sn = (int)(s % 60); return $"{m:00}:{sn:00}"; }

        // ---------------- uyarılar (tek yerden, üstte kartta) ----------------
        void Toast(string s, Color kenar, float sn)
        {
            toastT.text = s;
            toastT.fontSize = s.Length > 46 ? 22 : 28;
            toastKenar.color = kenar;
            toastKutu.SetActive(true);
            toastBitis = Time.unscaledTime + sn;
        }

        void Uyarilar(float s)
        {
            int sinir = dunya.HizSiniri(tir.YolIpucu);
            float kmh = tir.Hiz * 3.6f;
            if (sinir != sonSinir)
            {
                if (sonSinir > 0 && s > 260 && s < dunya.Yol.L - 320)
                    Toast(sinir == 50 ? Dil.Al("uyari_kent", sinir) : Dil.Al("uyari_sinir", sinir), Malzeme.Hex("#e0892c"), 3.5f);
                sonSinir = sinir;
            }
            if (kmh > sinir + 6 && Time.unscaledTime - toastSonHiz > 7f)
            {
                toastSonHiz = Time.unscaledTime; cezaHiz++;
                Toast(Dil.Al("uyari_hiz", sinir), Malzeme.Hex("#e0892c"), 3f);
            }
            if (tir.Carpti && Time.unscaledTime - toastSonCarp > 2.5f)
            {
                toastSonCarp = Time.unscaledTime; carpma++;
                Toast(Dil.Al("uyari_carp", Dil.Al(tir.CarptiAd)), Malzeme.Hex("#d23a2e"), 3f);
            }
            if (tir.YolDisi && Mathf.Abs(tir.Hiz) > 2 && Time.unscaledTime - toastSonYolDisi > 8f && dunya.Arazi.AvluMaske(tir.Poz.x, tir.Poz.z) < 0.5f && dunya.Arazi.SahaMaske(tir.Poz.x, tir.Poz.z) < 0.5f)
            {
                toastSonYolDisi = Time.unscaledTime;
                Toast(Dil.Al("uyari_yoldisi"), Malzeme.Hex("#d23a2e"), 3f);
            }
            // karşı şerit: yalnız gövde orta çizgiyi geçince (tır merkezi orta çizgiye 0,9 m'den yakın)
            var yk = dunya.Yol.Yerel(tir.Poz.x, tir.Poz.z, tir.YolIpucu);
            if (!tir.YolDisi && yk.yan < 0.9f && tir.Hiz > 3f && Time.unscaledTime - toastSonKarsi > 9f && s > 260 && s < dunya.Yol.L - 320)
            {
                toastSonKarsi = Time.unscaledTime;
                Toast(Dil.Al("uyari_karsi"), Malzeme.Hex("#e0892c"), 2.5f);
            }
        }

        // adım adım rehber: ilk ipucu oyuncu gerçekten gaza basana kadar kalır; görülenler cihazda saklanır
        float ipucuSure;
        void Ipucu()
        {
            if (ipucuAdim >= 3) { if (ipucuKutu.activeSelf) ipucuKutu.SetActive(false); return; }
            string[] k = { "ipucu_gaz", "ipucu_yon", "ipucu_fren" };
            if (!ipucuKutu.activeSelf) { ipucuKutu.SetActive(true); ipucuSure = 0; }
            ipucuT.text = Dil.Al(k[ipucuAdim]);
            ipucuSure += Time.deltaTime;
            bool tamam = ipucuAdim == 0 ? tir.Hiz > 2.5f : ipucuAdim == 1 ? (Mathf.Abs(yon) > 0.1f && ipucuSure > 2f) || ipucuSure > 9f : (fren > 0.1f && ipucuSure > 1.5f) || ipucuSure > 9f;
            if (tamam) { ipucuAdim++; PlayerPrefs.SetInt("ky_ipucu", ipucuAdim); PlayerPrefs.Save(); ipucuKutu.SetActive(false); }
        }

        // ---------------- HUD ----------------
        void Hud(float s)
        {
            float kmh = Mathf.Abs(tir.Hiz) * 3.6f;
            hizT.text = Mathf.RoundToInt(kmh).ToString();
            int sinir = dunya.HizSiniri(tir.YolIpucu);
            sinirT.text = $"{Dil.Al("sinir")}  <color=#f2b632>{sinir}</color>";
            float kalan = Mathf.Max(0, dunya.Yol.L - s) / 1000f;
            hedefT.text = $"{Dil.Al("hedef")}  {kalan:0.0} km";
            gorevKmT.text = Dil.Al("kalan", kalan.ToString("0.0"));
            gorevDolgu.rectTransform.anchorMax = new Vector2(Mathf.Clamp01(s / dunya.Yol.L), 1);
            sureT.text = serbest ? "" : Sure(sure);
            hizT.color = kmh > sinir + 6 ? Malzeme.Hex("#ff8a3d") : UI.Metin;
        }

        void GuvenliAlan()
        {
            Rect sa = Screen.safeArea;
            if (Screen.width <= 0 || Screen.height <= 0) return;
            guvenli.anchorMin = new Vector2(sa.xMin / Screen.width, sa.yMin / Screen.height);
            guvenli.anchorMax = new Vector2(sa.xMax / Screen.width, sa.yMax / Screen.height);
            var sc = tuval.GetComponent<CanvasScaler>();
            bool dik = Screen.height > Screen.width;
            sc.referenceResolution = dik ? new Vector2(720, 1280) : new Vector2(1280, 720);
            sc.matchWidthOrHeight = dik ? 0f : 1f;
            if (hizPanel != null && dik != sonDik)
            {
                sonDik = dik;
                if (dik)
                {
                    // dikey: düğmelerin altında tam genişlik görev çubuğu, onun altında hız paneli, iki panelin altında uyarı kartı
                    Yer(gorevRT, new Vector2(0, 1), new Vector2(1, 1), new Vector2(12, -132), new Vector2(-12, -78));
                    Yer(hizPanel, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -284), new Vector2(-12, -142));
                    Yer(surePanel, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -320), new Vector2(-12, -288));
                    Yer(toastRT, new Vector2(0, 1), new Vector2(1, 1), new Vector2(12, -394), new Vector2(-12, -328));
                    Yer(ipucuRT, new Vector2(0, 1), new Vector2(1, 1), new Vector2(12, -474), new Vector2(-12, -404));
                    Yer(menuRT, new Vector2(0, 0), new Vector2(1, 0), new Vector2(16, 70), new Vector2(-16, 760));
                }
                else
                {
                    Yer(gorevRT, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-330, -62), new Vector2(330, -8));
                    Yer(hizPanel, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -150), new Vector2(-12, -8));
                    Yer(surePanel, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -186), new Vector2(-12, -154));
                    Yer(toastRT, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-300, -136), new Vector2(300, -72));
                    Yer(ipucuRT, new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-300, -214), new Vector2(300, -144));
                    Yer(menuRT, new Vector2(0, 0), new Vector2(0, 1), new Vector2(24, 70), new Vector2(560, -24));
                }
            }
        }

        static void Yer(RectTransform r, Vector2 a0, Vector2 a1, Vector2 o0, Vector2 o1)
        {
            if (r == null) return;
            r.anchorMin = a0; r.anchorMax = a1; r.offsetMin = o0; r.offsetMax = o1;
        }

        // ---------------- arayüz ----------------
        void ArayuzKur()
        {
            if (tuval) Destroy(tuval.gameObject);
            if (FindAnyObjectByType<EventSystem>() == null)
            {
                var es = new GameObject("EventSystem"); es.AddComponent<EventSystem>();
                var m = es.AddComponent<InputSystemUIInputModule>();
                m.AssignDefaultActions();
            }
            var tg = new GameObject("Arayüz"); tuval = tg.AddComponent<Canvas>(); tuval.renderMode = RenderMode.ScreenSpaceOverlay; tuval.sortingOrder = 10;
            var sc = tg.AddComponent<CanvasScaler>(); sc.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; sc.referenceResolution = new Vector2(1280, 720); sc.matchWidthOrHeight = 1f;
            tg.AddComponent<GraphicRaycaster>();
            guvenli = UI.Kutu(tg.transform, "güvenli alan", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            DilKur(); MenuKur(); HudKur(); MolaKur(); YardimKur(); TeslimKur(); SinemaKur();
            sonDik = false;
            GuvenliAlan();
        }

        void Imza(Transform ust, float y)
        {
            var r = UI.Kutu(ust, "imza", new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, y), new Vector2(0, y + 34));
            UI.Metn(r, "yapim", Dil.Al("yapim") + "   <color=#f2b632>1923</color>", 24, UI.Metin, TextAnchor.MiddleCenter, true);
        }

        void DilKur()
        {
            var e = UI.Kutu(guvenli, "Dil", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranDil = e.gameObject;
            var perde = e.gameObject.AddComponent<Image>(); perde.color = new Color(0.04f, 0.08f, 0.06f, 0.55f);
            var p = UI.Panel(e, "panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-270, -190), new Vector2(270, 190), UI.G1);
            var bas = UI.Panel(p.transform, "baslik", new Vector2(0, 1), new Vector2(1, 1), new Vector2(2, -64), new Vector2(-2, -2), UI.Baslik, false);
            UI.Metn(bas.transform, "t", "Dil seçin · Choose your language", 30, UI.Metin, TextAnchor.MiddleCenter, true);
            Button tr = null, en = null;
            void Boya() { tr.image.color = Dil.Tr ? UI.Vurgu * 0.9f : Malzeme.Hex("#2f523a"); en.image.color = !Dil.Tr ? UI.Vurgu * 0.9f : Malzeme.Hex("#2f523a"); }
            tr = UI.Dugme(p.transform, "tr", "Türkçe", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-230, 0), new Vector2(-10, 80), () => { Dil.Sec(true); Boya(); }, null, 36);
            en = UI.Dugme(p.transform, "en", "English", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(10, 0), new Vector2(230, 80), () => { Dil.Sec(false); Boya(); }, null, 36);
            Boya();
            UI.Dugme(p.transform, "devam", "Devam · Continue", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-150, -110), new Vector2(150, -40), () => { if (!Dil.Secildi) Dil.Sec(Dil.Tr); ArayuzKur(); Goster(Durum.Menu); }, UI.Vurgu * 0.85f, 32);
            Imza(e, 18);
        }

        void MenuKur()
        {
            var e = UI.Kutu(guvenli, "Menü", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranMenu = e.gameObject;
            var p = UI.Panel(e, "panel", new Vector2(0, 0), new Vector2(0, 1), new Vector2(24, 70), new Vector2(560, -24), UI.G1); menuRT = p.rectTransform;
            var t = p.transform;
            var b = UI.Kutu(t, "başlık", new Vector2(0, 1), new Vector2(1, 1), new Vector2(24, -110), new Vector2(-24, -14));
            UI.Metn(b, "ad", Dil.Al("oyun"), 72, UI.Vurgu, TextAnchor.UpperLeft, true);
            var a = UI.Kutu(t, "alt", new Vector2(0, 1), new Vector2(1, 1), new Vector2(26, -150), new Vector2(-24, -104));
            UI.Metn(a, "t", Dil.Al("alt_baslik") + "  ·  <color=#9fb3a3>" + Dil.Al("prototip") + "</color>", 26, UI.Metin, TextAnchor.MiddleLeft);
            // sekmeler: Serbest Sürüş ilk sekme
            Text acik = null; Button s1 = null, s2 = null;
            void Sekme(bool sb) { serbest = sb; s1.image.color = sb ? UI.Vurgu * 0.85f : Malzeme.Hex("#2f523a"); s2.image.color = !sb ? UI.Vurgu * 0.85f : Malzeme.Hex("#2f523a"); acik.text = Dil.Al(sb ? "serbest_acik" : "gorev_acik"); }
            s1 = UI.Dugme(t, "serbest", Dil.Al("serbest"), new Vector2(0, 1), new Vector2(0.5f, 1), new Vector2(24, -222), new Vector2(-6, -166), () => Sekme(true), null, 30);
            s2 = UI.Dugme(t, "görev", Dil.Al("gorev"), new Vector2(0.5f, 1), new Vector2(1, 1), new Vector2(6, -222), new Vector2(-24, -166), () => Sekme(false), null, 30);
            var ak = UI.Kutu(t, "açıklama", new Vector2(0, 1), new Vector2(1, 1), new Vector2(26, -330), new Vector2(-24, -232));
            acik = UI.Metn(ak, "t", "", 24, UI.Metin, TextAnchor.UpperLeft);
            Sekme(serbest);
            var kart = UI.Panel(t, "bölge", new Vector2(0, 1), new Vector2(1, 1), new Vector2(24, -440), new Vector2(-24, -340), UI.G2);
            var v = dunya.V;
            UI.Metn(kart.transform, "t", $"<color=#f2b632>{v.ad.Al()}</color>  ·  {v.nereden.Al()} – {v.nereye.Al()}\n<size=22><color=#9fb3a3>{dunya.Yol.L / 1000f:0.0} km · {v.uretici} 67 m · {v.yatirimci}</color></size>", 26, UI.Metin, TextAnchor.MiddleCenter);
            menuSefereDon = UI.Dugme(t, "sefere dön", Dil.Al("sefere_don"), new Vector2(0, 0), new Vector2(1, 0), new Vector2(24, 178), new Vector2(-24, 238), () => Goster(Durum.Surus), Malzeme.Hex("#2f7a45"), 32).gameObject;
            menuSefereDon.SetActive(seferVar);
            UI.Dugme(t, "başla", Dil.Al("basla"), new Vector2(0, 0), new Vector2(1, 0), new Vector2(24, 96), new Vector2(-24, 170), Basla, UI.Vurgu * 0.9f, 42);
            UI.Dugme(t, "nasıl", Dil.Al("nasil"), new Vector2(0, 0), new Vector2(0.5f, 0), new Vector2(24, 24), new Vector2(-6, 84), () => Goster(Durum.Yardim), null, 26);
            UI.Dugme(t, "dil", Dil.Al("dil"), new Vector2(0.5f, 0), new Vector2(1, 0), new Vector2(6, 24), new Vector2(-24, 84), () => Goster(Durum.Dil), null, 26);
            Imza(e, 18);
            var k = UI.Kutu(e, "kaynak", new Vector2(0.45f, 0), new Vector2(1, 0), new Vector2(0, 52), new Vector2(-16, 76));
            UI.Metn(k, "t", Dil.Al("kaynak"), 16, UI.Soluk, TextAnchor.MiddleRight);
        }

        void HudKur()
        {
            var e = UI.Kutu(guvenli, "HUD", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranHud = e.gameObject;
            // görev çubuğu (üstte)
            var g = UI.Panel(e, "görev", new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-330, -62), new Vector2(330, -8), new Color(0.06f, 0.1f, 0.075f, 0.86f)); gorevRT = g.rectTransform;
            var gk = UI.Kutu(g.transform, "metin", Vector2.zero, Vector2.one, new Vector2(14, 10), new Vector2(-14, -4));
            gorevT = UI.Metn(gk, "t", $"{dunya.V.nereden.Al()} – {dunya.V.nereye.Al()}", 24, UI.Metin, TextAnchor.UpperLeft, true);
            gorevKmT = UI.Metn(gk, "km", "", 24, UI.Vurgu, TextAnchor.UpperRight, true);
            var cb = UI.Kutu(g.transform, "çubuk", new Vector2(0, 0), new Vector2(1, 0), new Vector2(14, 7), new Vector2(-14, 13));
            var cbi = cb.gameObject.AddComponent<Image>(); cbi.color = new Color(1, 1, 1, 0.12f);
            var dl = UI.Kutu(cb, "dolgu", Vector2.zero, new Vector2(0, 1), Vector2.zero, Vector2.zero);
            gorevDolgu = dl.gameObject.AddComponent<Image>(); gorevDolgu.color = UI.Vurgu;
            // uyarı kartı: görev çubuğunun altında, yarı saydam koyu kart, üst kenar uyarının renginde
            var tk = UI.Kutu(e, "uyarı", new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-300, -136), new Vector2(300, -72)); toastKutu = tk.gameObject; toastRT = tk;
            var tb = tk.gameObject.AddComponent<Image>(); tb.sprite = UI.Yuvarlak; tb.type = Image.Type.Sliced; tb.color = new Color(0.06f, 0.1f, 0.075f, 0.84f); tb.raycastTarget = false;
            var tke = UI.Kutu(tk, "kenar", new Vector2(0, 1), new Vector2(1, 1), new Vector2(6, -5), new Vector2(-6, 0)); toastKenar = tke.gameObject.AddComponent<Image>(); toastKenar.raycastTarget = false;
            toastT = UI.Metn(tk, "t", "", 28, UI.Metin, TextAnchor.MiddleCenter, true); toastT.rectTransform.offsetMin = new Vector2(12, 4); toastT.rectTransform.offsetMax = new Vector2(-12, -6);
            toastKutu.SetActive(false);
            // hız paneli (sağ üst)
            var sp = UI.Panel(e, "hız", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -150), new Vector2(-12, -8), new Color(0.06f, 0.1f, 0.075f, 0.82f)); hizPanel = sp.rectTransform;
            var spk = UI.Kutu(sp.transform, "ic", Vector2.zero, Vector2.one, new Vector2(12, 6), new Vector2(-12, -4));
            hizT = UI.Metn(UI.Kutu(spk, "v", new Vector2(0, 0.45f), Vector2.one, Vector2.zero, Vector2.zero), "v", "0", 60, UI.Metin, TextAnchor.UpperRight, true);
            UI.Metn(UI.Kutu(spk, "u", new Vector2(0, 0.38f), new Vector2(1, 0.56f), Vector2.zero, Vector2.zero), "u", Dil.Al("kmsa"), 16, UI.Soluk, TextAnchor.MiddleRight);
            sinirT = UI.Metn(UI.Kutu(spk, "s", new Vector2(0, 0.18f), new Vector2(1, 0.38f), Vector2.zero, Vector2.zero), "s", "", 20, UI.Metin, TextAnchor.MiddleRight, true);
            hedefT = UI.Metn(UI.Kutu(spk, "h", new Vector2(0, 0), new Vector2(1, 0.18f), Vector2.zero, Vector2.zero), "h", "", 20, UI.Metin, TextAnchor.MiddleRight, true);
            var su = UI.Kutu(e, "süre", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-176, -186), new Vector2(-12, -154)); surePanel = su;
            sureT = UI.Metn(su, "t", "", 24, UI.Vurgu, TextAnchor.MiddleRight, true);
            // mola düğmesi (sol üst)
            UI.Dugme(e, "mola", "II", new Vector2(0, 1), new Vector2(0, 1), new Vector2(12, -70), new Vector2(72, -10), () => Goster(Durum.Mola), new Color(0.06f, 0.1f, 0.075f, 0.82f), 30);
            UI.Dugme(e, "kamera", "CAM", new Vector2(0, 1), new Vector2(0, 1), new Vector2(80, -70), new Vector2(150, -10), () => kameraKip = (kameraKip + 1) % 3, new Color(0.06f, 0.1f, 0.075f, 0.82f), 24);
            // dokunmatik: solda direksiyon, sağda GAZ/FREN (yeşil panel görünüşü)
            Color pd = new Color(0.17f, 0.29f, 0.21f, 0.78f);
            bSol = UI.Pedal(e, "sol", "", new Vector2(0, 0), new Vector2(0, 0), new Vector2(18, 18), new Vector2(148, 148), pd, UI.Ucgen, 180);
            bSag = UI.Pedal(e, "sağ", "", new Vector2(0, 0), new Vector2(0, 0), new Vector2(160, 18), new Vector2(290, 148), pd, UI.Ucgen, 0);
            bFren = UI.Pedal(e, "fren", Dil.Al("fren"), new Vector2(1, 0), new Vector2(1, 0), new Vector2(-292, 18), new Vector2(-166, 132), new Color(0.55f, 0.14f, 0.11f, 0.85f));
            bGaz = UI.Pedal(e, "gaz", Dil.Al("gaz"), new Vector2(1, 0), new Vector2(1, 0), new Vector2(-154, 18), new Vector2(-18, 182), new Color(0.2f, 0.48f, 0.27f, 0.88f));
            // sürüş destekleri (solda, pedalların üstünde)
            Color kp = new Color(0.06f, 0.1f, 0.075f, 0.82f);
            bSerit = UI.Dugme(e, "şerit", Dil.Al("serit"), new Vector2(0, 0), new Vector2(0, 0), new Vector2(18, 270), new Vector2(178, 318), () => { adasSerit = !adasSerit; DestekBoya(); }, kp, 26);
            bSabit = UI.Dugme(e, "sabit", Dil.Al("sabit"), new Vector2(0, 0), new Vector2(0, 0), new Vector2(18, 214), new Vector2(214, 262), SabitDokun, kp, 26);
            bLimit = UI.Dugme(e, "limit", Dil.Al("limit"), new Vector2(0, 0), new Vector2(0, 0), new Vector2(18, 158), new Vector2(178, 206), () => { adasLimit = !adasLimit; DestekBoya(); }, kp, 26);
            DestekBoya();
            // rehber kartı
            var ik = UI.Panel(e, "rehber", new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-300, -214), new Vector2(300, -144), new Color(0.06f, 0.1f, 0.075f, 0.9f)); ipucuKutu = ik.gameObject; ipucuRT = ik.rectTransform;
            ipucuT = UI.Metn(ik.transform, "t", "", 24, UI.Vurgu, TextAnchor.MiddleCenter, true); ipucuT.rectTransform.offsetMin = new Vector2(14, 4); ipucuT.rectTransform.offsetMax = new Vector2(-14, -4);
            ipucuKutu.SetActive(false);
        }

        void MolaKur()
        {
            var e = UI.Kutu(guvenli, "Mola", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranMola = e.gameObject;
            var perde = e.gameObject.AddComponent<Image>(); perde.color = new Color(0, 0, 0, 0.45f);
            var p = UI.Panel(e, "panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-240, -250), new Vector2(240, 250), UI.G1);
            var bas = UI.Panel(p.transform, "baslik", new Vector2(0, 1), new Vector2(1, 1), new Vector2(2, -64), new Vector2(-2, -2), UI.Baslik, false);
            UI.Metn(bas.transform, "t", Dil.Al("mola"), 32, UI.Metin, TextAnchor.MiddleCenter, true);
            string[] ad = { "devam", "yola_cikar", "kamera", "nasil", "dil", "ana_menu" };
            System.Action[] is_ = { () => Goster(Durum.Surus), YolaCikar, () => kameraKip = (kameraKip + 1) % 3, () => Goster(Durum.Yardim), () => { Dil.Sec(!Dil.Tr); ArayuzKur(); Goster(Durum.Mola); }, MolaAnaMenu };
            for (int i = 0; i < ad.Length; i++)
            {
                var b = UI.Dugme(p.transform, ad[i], Dil.Al(ad[i]), new Vector2(0, 1), new Vector2(1, 1), new Vector2(30, -140 - i * 66), new Vector2(-30, -84 - i * 66), is_[i], i == 0 ? UI.Vurgu * 0.85f : (Color?)null, 28);
                if (ad[i] == "ana_menu") molaMenuT = b.GetComponentInChildren<Text>();
            }
            ekranMola.SetActive(false);
        }

        // yanlışlıkla dokunuşta sefer gitmesin: ilk dokunuşta sorar, 4 sn içinde ikinci dokunuş menüye çıkar; sefer silinmez, menüde "Sefere dön"
        void MolaAnaMenu()
        {
            if (!menuOnay || Time.unscaledTime > menuOnayT)
            {
                menuOnay = true; menuOnayT = Time.unscaledTime + 4f;
                if (molaMenuT) { molaMenuT.text = Dil.Al("menu_onay"); molaMenuT.fontSize = 22; }
                return;
            }
            menuOnay = false; if (molaMenuT) { molaMenuT.text = Dil.Al("ana_menu"); molaMenuT.fontSize = 28; }
            seferVar = true; Goster(Durum.Menu);
        }

        void YardimKur()
        {
            var e = UI.Kutu(guvenli, "Yardım", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranYardim = e.gameObject;
            var perde = e.gameObject.AddComponent<Image>(); perde.color = new Color(0, 0, 0, 0.5f);
            var p = UI.Panel(e, "panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-420, -300), new Vector2(420, 300), UI.G1);
            var bas = UI.Panel(p.transform, "baslik", new Vector2(0, 1), new Vector2(1, 1), new Vector2(2, -64), new Vector2(-2, -2), UI.Baslik, false);
            UI.Metn(bas.transform, "t", Dil.Al("nasil"), 32, UI.Metin, TextAnchor.MiddleCenter, true);
            var m = UI.Kutu(p.transform, "metin", Vector2.zero, Vector2.one, new Vector2(30, 100), new Vector2(-30, -80));
            UI.Metn(m, "t", Dil.Al("yardim_metin"), 23, UI.Metin, TextAnchor.UpperLeft);
            UI.Dugme(p.transform, "rehber", Dil.Al("rehber_bastan"), new Vector2(0, 0), new Vector2(0.5f, 0), new Vector2(30, 24), new Vector2(-8, 84), () => { PlayerPrefs.SetInt("ky_ipucu", 0); PlayerPrefs.Save(); ipucuAdim = 0; }, null, 26);
            UI.Dugme(p.transform, "kapat", Dil.Al("kapat"), new Vector2(0.5f, 0), new Vector2(1, 0), new Vector2(8, 24), new Vector2(-30, 84), () => Goster(oncekiDurum), UI.Vurgu * 0.85f, 28);
            ekranYardim.SetActive(false);
        }

        void SinemaKur()
        {
            var e = UI.Kutu(guvenli, "Sinema", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranSinema = e.gameObject;
            var ust = UI.Panel(e, "bant üst", new Vector2(0, 1), new Vector2(1, 1), new Vector2(0, -70), Vector2.zero, new Color(0, 0, 0, 0.85f), false);
            var alt = UI.Panel(e, "bant alt", Vector2.zero, new Vector2(1, 0), Vector2.zero, new Vector2(0, 96), new Color(0, 0, 0, 0.85f), false);
            var b = UI.Kutu(alt.transform, "yazı", Vector2.zero, Vector2.one, new Vector2(24, 8), new Vector2(-180, -8));
            UI.Metn(b, "t", Dil.Al("bogaz"), 26, UI.Metin, TextAnchor.MiddleLeft, true);
            UI.Dugme(alt.transform, "geç", Dil.Al("gec"), new Vector2(1, 0.5f), new Vector2(1, 0.5f), new Vector2(-164, -28), new Vector2(-20, 28), SinemaBitir, UI.Vurgu * 0.85f, 28);
            ekranSinema.SetActive(false);
        }

        void TeslimKur()
        {
            var e = UI.Kutu(guvenli, "Teslim", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); ekranTeslim = e.gameObject;
            var perde = e.gameObject.AddComponent<Image>(); perde.color = new Color(0, 0, 0, 0.35f);
            var p = UI.Panel(e, "panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-300, -250), new Vector2(300, 250), UI.G1);
            var bas = UI.Panel(p.transform, "baslik", new Vector2(0, 1), new Vector2(1, 1), new Vector2(2, -70), new Vector2(-2, -2), UI.Baslik, false);
            UI.Metn(bas.transform, "t", Dil.Al("teslim"), 40, UI.Vurgu, TextAnchor.MiddleCenter, true);
            var a = UI.Kutu(p.transform, "açıklama", new Vector2(0, 1), new Vector2(1, 1), new Vector2(30, -160), new Vector2(-30, -84));
            UI.Metn(a, "t", Dil.Al("teslim_acik"), 24, UI.Metin, TextAnchor.MiddleCenter);
            var m = UI.Kutu(p.transform, "istatistik", new Vector2(0, 0), new Vector2(1, 1), new Vector2(30, 110), new Vector2(-30, -170));
            teslimT = UI.Metn(m, "t", "", 28, UI.Metin, TextAnchor.MiddleCenter, true);
            UI.Dugme(p.transform, "yeniden", Dil.Al("yeniden"), new Vector2(0, 0), new Vector2(0.5f, 0), new Vector2(30, 28), new Vector2(-8, 92), Basla, UI.Vurgu * 0.85f, 28);
            UI.Dugme(p.transform, "menü", Dil.Al("ana_menu"), new Vector2(0.5f, 0), new Vector2(1, 0), new Vector2(8, 28), new Vector2(-30, 92), () => { tir.Yerles(BaslangicS, 1); Goster(Durum.Menu); }, null, 28);
            Imza(e, 18);
            ekranTeslim.SetActive(false);
        }
    }
}
