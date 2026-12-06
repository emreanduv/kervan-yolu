using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Çekici + uzayan kanat dorsesi. Kinematik model (bisiklet modeli + dorse dingil izi), gerçek ölçüler:
    /// çekici dingil arası 3,9 m, dorse şahmerdandan arka bojiye 48 m (dümenli boji: etkin dingil 18 m), kanat 67 m, arka çıkıntı ≈20 m.
    /// Sürünme vitesi: gaza basılıyken hiçbir eğimde geri kaymaz, en az ≈5 km/sa ilerler (takılma yok).</summary>
    public class Tir
    {
        public Vector3 Poz;          // arka tandem ortası (yerde)
        public float Yon;            // radyan, ileri = (sin, 0, cos)
        public float Hiz;            // m/s (geri < 0)
        public float Direksiyon;     // radyan
        public float DorseYon;
        public int YolIpucu;
        public bool Yuklu = true;
        public float Vmax => Yuklu ? 70f / 3.6f : 85f / 3.6f;
        public Transform Govde, Dorse, Bogi, Kanat;
        readonly List<Transform> tekerlekler = new List<Transform>();
        readonly List<Transform> onTeker = new List<Transform>();
        readonly List<Transform> bogiTeker = new List<Transform>();
        GameObject stopIsik;
        readonly Dunya d;
        public const float DingilArasi = 3.9f, SahmerdanZ = 0.35f, BojiL = 48f, EtkinL = 18f, KanatL = 67f;
        float tekerDonus;
        public bool Carpti; public string CarptiAd;
        public float SonCarpma = -10f;
        public List<Trafik.Arac> Arabalar;
        float yy, egimY, dorseEgim;
        public float Egim => egimY;
        public bool YolDisi;

        public Tir(Dunya d, Transform ust)
        {
            this.d = d;
            Kur(ust);
            Yerles(66f, 1);
        }

        public Vector3 Ileri => new Vector3(Mathf.Sin(Yon), 0, Mathf.Cos(Yon));
        public Vector3 DorseIleri => new Vector3(Mathf.Sin(DorseYon), 0, Mathf.Cos(DorseYon));
        public Vector3 Sahmerdan => Poz + Ileri * SahmerdanZ;
        public Vector3 BogiPoz => Sahmerdan - DorseIleri * BojiL;

        /// <summary>yolun s noktasına, sağ şeride, yola paralel koy</summary>
        public void Yerles(float s, int yon)
        {
            Vector3 p = d.Yol.SeritNokta(s, yon);
            Vector3 f = d.Yol.Yon(s) * yon;
            Poz = p; Yon = Mathf.Atan2(f.x, f.z);
            // dorse: yol boyunca geride
            Vector3 g = d.Yol.SeritNokta(Mathf.Max(0, s - BojiL * yon), yon);
            Vector3 df = Yol.Duz(Sahmerdan - g);
            DorseYon = df.sqrMagnitude > 1 ? Mathf.Atan2(df.x, df.z) : Yon;
            Hiz = 0; Direksiyon = 0;
            YolIpucu = d.Yol.EnYakin(p.x, p.z, 60).i;
            yy = d.Arazi.Zemin(p.x, p.z);
            Gorunus(0);
        }

        // ---------------- fizik ----------------
        public void Adim(float dt, float gaz, float fren, float yonGirdi, bool elFreni)
        {
            var yk = d.Yol.Yerel(Poz.x, Poz.z, YolIpucu);
            YolIpucu = yk.i;
            YolDisi = yk.d > Yol.YolYari + 1.0f;
            // eğim (ileri yönde)
            float hOn = d.Arazi.Zemin(Poz.x + Ileri.x * DingilArasi, Poz.z + Ileri.z * DingilArasi);
            float hArka = d.Arazi.Zemin(Poz.x, Poz.z);
            egimY = (hOn - hArka) / DingilArasi;
            float yuk = Yuklu ? 0.72f : 1f;
            float acc = 0;
            float vmax = Vmax * (YolDisi ? 0.4f : 1f);
            if (gaz > 0.05f)
                acc = Hiz >= -0.2f ? 1.25f * yuk * gaz * (1 - Mathf.Max(0, Hiz) / vmax) : 5f;
            if (fren > 0.05f)
                acc = Hiz > 0.3f ? -5.2f * fren : -1.1f * fren * (1 - Mathf.Min(1, -Hiz / 2.6f));
            if (gaz <= 0.05f && fren <= 0.05f)
            {
                float r = 0.12f + Mathf.Abs(Hiz) * 0.012f + (YolDisi ? 0.6f : 0);
                acc = -Mathf.Sign(Hiz) * Mathf.Min(Mathf.Abs(Hiz) / Mathf.Max(dt, 1e-3f), r);
            }
            if (elFreni) acc = -Mathf.Sign(Hiz) * Mathf.Min(Mathf.Abs(Hiz) / Mathf.Max(dt, 1e-3f), 7f);
            acc -= 9.8f * egimY * 0.55f;
            float yeniHiz = Hiz + acc * dt;
            // sürünme vitesi: gazdayken asla geri kaymaz, en az ~5 km/sa
            if (gaz > 0.05f && fren <= 0.05f && !elFreni && Hiz >= -0.2f) yeniHiz = Mathf.Max(yeniHiz, Mathf.Min(1.4f, Hiz + 2.5f * dt));
            // gazsız, frensiz, el freni yokken durmuşsa yokuşta da durur (fren tutar)
            if (gaz <= 0.05f && fren <= 0.05f && Mathf.Abs(Hiz) < 0.3f) yeniHiz = 0;
            if (Hiz > 0 && yeniHiz < 0 && fren > 0.05f && Hiz > 0.3f) yeniHiz = 0;
            if (YolDisi && yeniHiz > vmax) yeniHiz = Mathf.MoveTowards(yeniHiz, vmax, 4f * dt);
            // direksiyon: hızla kısılır
            float azami = 0.6f / (1f + Mathf.Abs(Hiz) * 0.09f);
            float hedef = yonGirdi * azami;
            Direksiyon = Mathf.MoveTowards(Direksiyon, hedef, (Mathf.Abs(hedef) > Mathf.Abs(Direksiyon) ? 1.1f : 1.8f) * dt);
            // yeni durum
            float yYon = Yon + yeniHiz / DingilArasi * Mathf.Tan(Direksiyon) * dt;
            Vector3 yPoz = Poz + new Vector3(Mathf.Sin(yYon), 0, Mathf.Cos(yYon)) * (yeniHiz * dt);
            Vector3 yS = yPoz + new Vector3(Mathf.Sin(yYon), 0, Mathf.Cos(yYon)) * SahmerdanZ;
            float yDorse = DorseYon + yeniHiz / EtkinL * Mathf.Sin(yYon - DorseYon) * dt;
            // katı cisimler: yalnız yeni bir cisme girerken dur
            Carpti = false;
            if (Mathf.Abs(yeniHiz) > 0.01f)
            {
                string ad = YeniTemas(yPoz, yYon, yS, yDorse);
                if (ad != null)
                {
                    Carpti = true; CarptiAd = ad; SonCarpma = Time.time;
                    Hiz = 0; Gorunus(dt);
                    return;
                }
            }
            Hiz = yeniHiz; Yon = yYon; Poz = yPoz; DorseYon = yDorse;
            // makas açısı sınırı (çekici dorseye çarpmaz)
            float mk = Mathf.DeltaAngle(DorseYon * Mathf.Rad2Deg, Yon * Mathf.Rad2Deg);
            if (Mathf.Abs(mk) > 80) DorseYon = (Yon * Mathf.Rad2Deg - Mathf.Sign(mk) * 80) * Mathf.Deg2Rad;
            Gorunus(dt);
        }

        // gövde noktaları (yatay), yükseklikleriyle
        readonly List<Vector3> noktalar = new List<Vector3>(80);
        void Noktalar(Vector3 p, float yon, Vector3 sah, float dyon, List<Vector3> l)
        {
            l.Clear();
            Vector3 f = new Vector3(Mathf.Sin(yon), 0, Mathf.Cos(yon)), r = Yol.Sag(f);
            float y = d.Arazi.Zemin(p.x, p.z);
            for (float z = -1.6f; z <= 6.0f; z += 1.9f)
                foreach (float x in new[] { -1.25f, 1.25f }) l.Add(p + f * z + r * x + Vector3.up * (y + 1.6f));
            Vector3 df = new Vector3(Mathf.Sin(dyon), 0, Mathf.Cos(dyon)), dr = Yol.Sag(df);
            float ys = d.Arazi.Zemin(sah.x, sah.z);
            for (float z = 2f; z <= KanatL + 1; z += 4f)
            {
                float t = z / KanatL;
                float w = Mathf.Lerp(1.3f, 0.3f, t);
                if (z > BojiL - 2 && z < BojiL + 3) w = 1.35f;
                foreach (float x in new[] { -w, w }) l.Add(sah - df * z + dr * x + Vector3.up * (ys + 3.4f));
            }
        }
        readonly List<Vector3> eskiN = new List<Vector3>(80);
        string YeniTemas(Vector3 p, float yon, Vector3 sah, float dyon)
        {
            Noktalar(p, yon, sah, dyon, noktalar);
            Noktalar(Poz, Yon, Sahmerdan, DorseYon, eskiN);
            for (int i = 0; i < noktalar.Count; i++)
            {
                int e = d.Engel.Icinde(noktalar[i]);
                if (e >= 0 && d.Engel.Icinde(eskiN[i]) != e) return d.Engel.Ad(e);
                // deniz / rıhtım
                if (i < 8 && d.Arazi.H(noktalar[i].x, noktalar[i].z) < 0.3f && d.Arazi.H(eskiN[i].x, eskiN[i].z) >= 0.3f) return "deniz";
                if (Arabalar != null)
                    foreach (var a in Arabalar)
                    {
                        if (!a.Aktif) continue;
                        bool ic = a.Icinde(noktalar[i], 0.2f), once = a.Icinde(eskiN[i], 0.2f);
                        if (ic && !once) return "araç";
                    }
            }
            return null;
        }

        /// <summary>trafik aracının bir noktası tırın gövdesinde mi (iki yön de kapalı)</summary>
        public bool Kaplar(Vector3 q, float pay)
        {
            Vector3 f = Ileri, r = Yol.Sag(f);
            Vector3 dq = Yol.Duz(q - Poz);
            float lz = Vector3.Dot(dq, f), lx = Vector3.Dot(dq, r);
            if (lz > -2f - pay && lz < 6.4f + pay && Mathf.Abs(lx) < 1.3f + pay) return true;
            Vector3 df = DorseIleri, dr = Yol.Sag(df);
            Vector3 ds = Yol.Duz(q - Sahmerdan);
            float tz = -Vector3.Dot(ds, df), tx = Vector3.Dot(ds, dr);
            if (tz > 0 && tz < KanatL + 1 + pay && Mathf.Abs(tx) < Mathf.Lerp(1.5f, 0.6f, tz / KanatL) + pay) return true;
            return false;
        }

        // ---------------- görünüş ----------------
        void Gorunus(float dt)
        {
            Vector3 f = Ileri;
            float hR = d.Arazi.Zemin(Poz.x, Poz.z), hF = d.Arazi.Zemin(Poz.x + f.x * DingilArasi, Poz.z + f.z * DingilArasi);
            Vector3 r = Yol.Sag(f);
            float hL = d.Arazi.Zemin(Poz.x - r.x * 1.1f + f.x * 2, Poz.z - r.z * 1.1f + f.z * 2), hRr = d.Arazi.Zemin(Poz.x + r.x * 1.1f + f.x * 2, Poz.z + r.z * 1.1f + f.z * 2);
            float hedefY = Mathf.Min(hR, hF) + (Mathf.Abs(hF - hR) * 0.5f);
            yy = dt > 0 ? Mathf.Lerp(yy, hedefY, Mathf.Min(1, dt * 12)) : hedefY;
            float pitch = -Mathf.Atan2(hF - hR, DingilArasi) * Mathf.Rad2Deg;
            float roll = Mathf.Atan2(hRr - hL, 2.2f) * Mathf.Rad2Deg * 0.8f;
            Govde.SetPositionAndRotation(new Vector3(Poz.x, yy, Poz.z), Quaternion.Euler(pitch, Yon * Mathf.Rad2Deg, roll));
            // dorse: şahmerdan çekicinin üstünde, arka boji yerde
            Vector3 sah = Govde.TransformPoint(new Vector3(0, 1.32f, SahmerdanZ));
            Vector3 b = BogiPoz; float hb = d.Arazi.Zemin(b.x, b.z) + 1.32f;
            float yat = Vector2.Distance(new Vector2(sah.x, sah.z), new Vector2(b.x, b.z));
            float de = -Mathf.Atan2(sah.y - hb, yat) * Mathf.Rad2Deg;
            dorseEgim = dt > 0 ? Mathf.Lerp(dorseEgim, de, Mathf.Min(1, dt * 8)) : de;
            Dorse.SetPositionAndRotation(sah, Quaternion.Euler(dorseEgim, DorseYon * Mathf.Rad2Deg, 0));
            // dümenli arka boji
            float mk = Mathf.DeltaAngle(DorseYon * Mathf.Rad2Deg, Yon * Mathf.Rad2Deg);
            Bogi.localRotation = Quaternion.Euler(0, -Mathf.Clamp(mk * 0.55f, -30, 30), 0);
            // tekerlekler
            tekerDonus += Hiz * dt / 0.52f * Mathf.Rad2Deg;
            foreach (var t in tekerlekler) t.localRotation = Quaternion.Euler(tekerDonus, 0, 0);
            foreach (var t in onTeker) t.localRotation = Quaternion.Euler(tekerDonus, Direksiyon * Mathf.Rad2Deg, 0);
            foreach (var t in bogiTeker) t.localRotation = Quaternion.Euler(tekerDonus, 0, 0);
            // özel yüklü seferde tepe lambaları döner gibi yanıp söner (web 1.3.1 tir.js)
            if (tepeMat) { float k = Mathf.Max(0, Mathf.Sin(Time.time * 9f)); tepeMat.SetColor("_EmissionColor", tepeRenk * (0.25f + 4.5f * k * k * k)); }
        }

        Material tepeMat; Color tepeRenk = new Color(1f, 0.55f, 0.1f);
        public void Stop(bool acik) { if (stopIsik && stopIsik.activeSelf != acik) stopIsik.SetActive(acik); }

        // ---------------- model ----------------
        Transform Teker(Transform ust, Vector3 p, float r, float gen, Material lastik, Material jant, List<Transform> liste, bool ikiz = false)
        {
            var t = new GameObject("teker").transform; t.SetParent(ust, false); t.localPosition = p;
            var m = new MeshYapici();
            m.Teker(Vector3.zero, r, gen, 18);
            if (ikiz) { m.Teker(new Vector3(Mathf.Sign(p.x) * -(gen + 0.04f), 0, 0), r, gen, 18); }
            m.Nesne("lastik", t, lastik);
            var j = new MeshYapici();
            float dis = Mathf.Sign(p.x) * (gen / 2 + 0.01f);
            j.Teker(new Vector3(dis, 0, 0), r * 0.62f, 0.04f, 12);
            for (int k = 0; k < 8; k++)
            {
                float a = k / 8f * Mathf.PI * 2;
                j.Kutu(new Vector3(dis + Mathf.Sign(p.x) * 0.02f, Mathf.Cos(a) * r * 0.4f, Mathf.Sin(a) * r * 0.4f), new Vector3(0.03f, 0.07f, 0.07f));
            }
            j.Nesne("jant", t, jant);
            liste.Add(t);
            return t;
        }

        // plaka yazısı dokuya piksel yazıyla çizilir: TextMesh dinamik yazı tipini arayüzle paylaşınca WebGL'de doku yeniden kurma döngüsüne giriyordu
        static readonly System.Collections.Generic.Dictionary<char, string[]> Glif = new System.Collections.Generic.Dictionary<char, string[]>
        {
            ['1'] = new[] { "00100", "01100", "00100", "00100", "00100", "00100", "01110" },
            ['2'] = new[] { "01110", "10001", "00001", "00010", "00100", "01000", "11111" },
            ['3'] = new[] { "11110", "00001", "00001", "01110", "00001", "00001", "11110" },
            ['4'] = new[] { "00010", "00110", "01010", "10010", "11111", "00010", "00010" },
            ['9'] = new[] { "01110", "10001", "10001", "01111", "00001", "00010", "01100" },
            ['M'] = new[] { "10001", "11011", "10101", "10101", "10001", "10001", "10001" },
            ['A'] = new[] { "01110", "10001", "10001", "11111", "10001", "10001", "10001" },
        };
        static Texture2D plakaDoku;
        static Texture2D PlakaDoku(string s)
        {
            if (plakaDoku) return plakaDoku;
            int W = 160, H = 40, olc = 4;
            var t = new Texture2D(W, H, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, anisoLevel = 4 };
            var px = new Color32[W * H];
            for (int i = 0; i < px.Length; i++) { int x = i % W, y = i / W; bool kenar = x < 2 || y < 2 || x >= W - 2 || y >= H - 2; px[i] = kenar ? new Color32(20, 20, 24, 255) : x < 16 ? new Color32(18, 60, 160, 255) : new Color32(246, 246, 242, 255); }
            int gen = 0; foreach (char c in s) gen += c == ' ' ? 3 * olc : 6 * olc;
            int x0 = 16 + (W - 16 - gen) / 2, y0 = (H - 7 * olc) / 2;
            foreach (char c in s)
            {
                if (c == ' ') { x0 += 3 * olc; continue; }
                if (Glif.TryGetValue(c, out var g))
                    for (int r = 0; r < 7; r++) for (int k = 0; k < 5; k++)
                        if (g[r][k] == '1') for (int a = 0; a < olc; a++) for (int b = 0; b < olc; b++)
                            { int x = x0 + k * olc + a, y = y0 + (6 - r) * olc + b; if (x >= 0 && x < W && y >= 0 && y < H) px[y * W + x] = new Color32(16, 16, 20, 255); }
                x0 += 6 * olc;
            }
            t.SetPixels32(px); t.Apply(true);
            return plakaDoku = t;
        }
        static void Yazi(Transform ust, string s, Vector3 p, float aci)
        {
            var m = new MeshYapici();
            m.M = Matrix4x4.TRS(p, Quaternion.Euler(0, aci, 0), Vector3.one);
            m.Dortgen(new Vector3(-0.3f, -0.07f, 0), new Vector3(-0.3f, 0.07f, 0), new Vector3(0.3f, 0.07f, 0), new Vector3(0.3f, -0.07f, 0),
                new Vector2(0, 0), new Vector2(0, 1), new Vector2(1, 1), new Vector2(1, 0));
            m.Nesne("plaka " + s, ust, Malzeme.Dokulu(PlakaDoku(s), Color.white, 0.3f));
        }

        void Kur(Transform ust)
        {
            var kirmizi = Malzeme.Boya(Malzeme.Hex("#b0221b"), 0.72f, 0.15f);
            var koyu = Malzeme.Boya(Malzeme.Hex("#1d2124"), 0.35f);
            var gri = Malzeme.Boya(Malzeme.Hex("#5d6368"), 0.4f, 0.3f);
            var krom = Malzeme.Boya(Malzeme.Hex("#c9ced2"), 0.92f, 0.9f);
            var cam = Malzeme.Boya(Malzeme.Hex("#1b2a36"), 0.95f, 0.2f);
            var lastik = Malzeme.Boya(Malzeme.Hex("#161718"), 0.15f);
            var jant = Malzeme.Boya(Malzeme.Hex("#b8bcc0"), 0.7f, 0.7f);
            var sari = Malzeme.Boya(Malzeme.Hex("#f2b632"), 0.5f);
            var beyaz = Malzeme.Boya(Malzeme.Hex("#eef0f1"), 0.62f);
            var far = Malzeme.Isik(new Color(1f, 0.97f, 0.85f), 2.5f);
            var stop = Malzeme.Isik(new Color(0.9f, 0.08f, 0.05f), 1.2f);
            var stopParlak = Malzeme.Isik(new Color(1f, 0.1f, 0.05f), 6f);
            var turuncu = Malzeme.Isik(new Color(1f, 0.55f, 0.1f), 2f);

            Govde = new GameObject("Çekici").transform; Govde.SetParent(ust, false);
            // şasi
            var s = new MeshYapici();
            s.Kutu(new Vector3(0.48f, 0.95f, 1.8f), new Vector3(0.22f, 0.32f, 7.0f));
            s.Kutu(new Vector3(-0.48f, 0.95f, 1.8f), new Vector3(0.22f, 0.32f, 7.0f));
            s.Kutu(new Vector3(0, 1.2f, SahmerdanZ), new Vector3(1.5f, 0.14f, 1.5f));        // şahmerdan tablası
            s.Kutu(new Vector3(0, 0.75f, 5.55f), new Vector3(2.5f, 0.45f, 0.3f));          // tampon
            s.Nesne("sasi", Govde, koyu);
            // kabin: yuvarlatılmış gövde, eğik ön cam, rüzgârlık, güneşlik, yan etekler
            var k = new MeshYapici();
            k.YuvarlakKutu(new Vector3(0, 2.5f, 4.35f), new Vector3(2.5f, 2.45f, 2.15f), 0.22f, 4, 0.28f);
            k.YuvarlakKutu(new Vector3(0, 4.05f, 4.0f), new Vector3(2.4f, 0.7f, 1.6f), 0.3f, 4, 0.55f);   // tavan rüzgârlığı
            k.YuvarlakKutu(new Vector3(1.3f, 1.25f, 1.9f), new Vector3(0.14f, 0.62f, 2.4f), 0.06f, 2);    // yan etekler
            k.YuvarlakKutu(new Vector3(-1.3f, 1.25f, 1.9f), new Vector3(0.14f, 0.62f, 2.4f), 0.06f, 2);
            k.YuvarlakKutu(new Vector3(1.12f, 1.42f, 3.95f), new Vector3(0.36f, 0.22f, 1.3f), 0.1f, 3);    // çamurluk
            k.YuvarlakKutu(new Vector3(-1.12f, 1.42f, 3.95f), new Vector3(0.36f, 0.22f, 1.3f), 0.1f, 3);
            k.Kutu(new Vector3(1.26f, 2.2f, 4.25f), new Vector3(0.02f, 0.02f, 1.7f));                      // kapı çizgisi yeri
            k.Nesne("kabin", Govde, kirmizi);
            var c = new MeshYapici();
            c.M = Matrix4x4.TRS(new Vector3(0, 3.0f, 5.33f), Quaternion.Euler(-9, 0, 0), Vector3.one);
            c.YuvarlakKutu(Vector3.zero, new Vector3(2.22f, 1.0f, 0.06f), 0.12f, 3);                     // ön cam
            c.M = Matrix4x4.identity;
            c.YuvarlakKutu(new Vector3(1.255f, 3.0f, 4.75f), new Vector3(0.03f, 0.85f, 0.9f), 0.1f, 2);  // yan camlar
            c.YuvarlakKutu(new Vector3(-1.255f, 3.0f, 4.75f), new Vector3(0.03f, 0.85f, 0.9f), 0.1f, 2);
            c.YuvarlakKutu(new Vector3(1.255f, 2.95f, 3.85f), new Vector3(0.03f, 0.7f, 0.6f), 0.08f, 2);
            c.YuvarlakKutu(new Vector3(-1.255f, 2.95f, 3.85f), new Vector3(0.03f, 0.7f, 0.6f), 0.08f, 2);
            c.Nesne("cam", Govde, cam);
            var gl = new MeshYapici();
            gl.Kutu(new Vector3(0, 3.62f, 5.42f), new Vector3(2.3f, 0.12f, 0.35f));                        // güneşlik
            gl.YuvarlakKutu(new Vector3(0, 0.78f, 5.52f), new Vector3(2.5f, 0.5f, 0.32f), 0.12f, 3);      // tampon
            gl.Kutu(new Vector3(0, 1.32f, 5.25f), new Vector3(0.8f, 0.5f, 0.3f));                          // basamak arası
            gl.Nesne("koyu", Govde, koyu);
            var kr = new MeshYapici();
            kr.YuvarlakKutu(new Vector3(0, 1.9f, 5.43f), new Vector3(1.75f, 1.05f, 0.06f), 0.1f, 2);      // ızgara çerçevesi
            for (int i = 0; i < 6; i++) kr.Kutu(new Vector3(0, 1.5f + i * 0.16f, 5.47f), new Vector3(1.6f, 0.05f, 0.04f));
            foreach (float sx in new[] { 1f, -1f })
            {
                kr.Kutu(new Vector3(sx * 1.32f, 3.15f, 5.15f), new Vector3(0.5f, 0.05f, 0.05f));            // ayna kolu
                kr.YuvarlakKutu(new Vector3(sx * 1.55f, 2.85f, 5.12f), new Vector3(0.1f, 0.62f, 0.28f), 0.05f, 2);  // ayna
                kr.Silindir(new Vector3(sx * 0.95f, 3.7f, 3.15f), 0.09f, 0.09f, 1.2f, 10);                // egzoz/hava borusu
            }
            kr.Nesne("krom", Govde, krom);
            var tk = new MeshYapici();
            tk.M = Matrix4x4.TRS(new Vector3(0.95f, 0.85f, 2.4f), Quaternion.Euler(90, 0, 0), Vector3.one);
            tk.Silindir(new Vector3(0, -0.6f, 0), 0.32f, 0.32f, 1.2f, 16);                  // yakıt deposu
            tk.M = Matrix4x4.TRS(new Vector3(-0.95f, 0.85f, 2.4f), Quaternion.Euler(90, 0, 0), Vector3.one);
            tk.Silindir(new Vector3(0, -0.45f, 0), 0.28f, 0.28f, 0.9f, 16);                 // AdBlue/hava tankı
            tk.M = Matrix4x4.identity;
            tk.Nesne("depo", Govde, krom);
            var f = new MeshYapici();
            f.YuvarlakKutu(new Vector3(0.88f, 1.08f, 5.6f), new Vector3(0.48f, 0.2f, 0.04f), 0.06f, 2);
            f.YuvarlakKutu(new Vector3(-0.88f, 1.08f, 5.6f), new Vector3(0.48f, 0.2f, 0.04f), 0.06f, 2);
            for (int i = -2; i <= 2; i++) f.Kutu(new Vector3(i * 0.38f, 3.72f, 5.6f), new Vector3(0.2f, 0.1f, 0.05f));  // tavan lambaları
            f.Nesne("farlar", Govde, far);
            var ik = new MeshYapici(); ik.Kutu(new Vector3(0, 4.45f, 4.0f), new Vector3(1.0f, 0.14f, 0.25f));
            ik.Kutu(new Vector3(1.2f, 1.08f, 5.6f), new Vector3(0.12f, 0.16f, 0.05f)); ik.Kutu(new Vector3(-1.2f, 1.08f, 5.6f), new Vector3(0.12f, 0.16f, 0.05f));
            ik.Nesne("tepe lambası", Govde, turuncu);
            // "uzun araç" levhası (gerçek ağır nakliye uyarısı)
            var lv = new MeshYapici(); lv.Kutu(new Vector3(0, 4.62f, 4.0f), new Vector3(1.5f, 0.32f, 0.05f)); lv.Nesne("uzun araç", Govde, sari);
            Teker(Govde, new Vector3(1.05f, 0.52f, DingilArasi), 0.52f, 0.34f, lastik, jant, onTeker);
            Teker(Govde, new Vector3(-1.05f, 0.52f, DingilArasi), 0.52f, 0.34f, lastik, jant, onTeker);
            foreach (float z in new[] { 0.65f, -0.65f })
            {
                Teker(Govde, new Vector3(1.05f, 0.52f, z), 0.52f, 0.3f, lastik, jant, tekerlekler, true);
                Teker(Govde, new Vector3(-1.05f, 0.52f, z), 0.52f, 0.3f, lastik, jant, tekerlekler, true);
            }

            // ---- dorse
            Dorse = new GameObject("Dorse").transform; Dorse.SetParent(ust, false);
            var ds = new MeshYapici();
            ds.Kutu(new Vector3(0, 0.25f, -1.6f), new Vector3(2.5f, 0.5f, 4.2f));            // kaz boynu
            ds.Kutu(new Vector3(0, 0.05f, -BojiL / 2 - 1.5f), new Vector3(0.6f, 0.4f, BojiL - 5f));  // uzayan omurga
            ds.Kutu(new Vector3(0, 1.05f, -2.2f), new Vector3(3.2f, 0.18f, 0.5f));          // kök bağlama çerçevesi
            ds.Kutu(new Vector3(1.5f, 1.6f, -2.2f), new Vector3(0.18f, 1.3f, 0.4f));
            ds.Kutu(new Vector3(-1.5f, 1.6f, -2.2f), new Vector3(0.18f, 1.3f, 0.4f));
            ds.Nesne("dorse", Dorse, gri);
            var ds2 = new MeshYapici(); ds2.Kutu(new Vector3(0, 0.52f, -0.8f), new Vector3(2.52f, 0.06f, 1.5f)); ds2.Nesne("şerit", Dorse, sari);
            Bogi = new GameObject("Boji").transform; Bogi.SetParent(Dorse, false); Bogi.localPosition = new Vector3(0, 0, -BojiL);
            var bg = new MeshYapici();
            bg.Kutu(new Vector3(0, -0.15f, 0), new Vector3(2.5f, 0.45f, 5.2f));
            bg.Kutu(new Vector3(0, 0.6f, 0.6f), new Vector3(0.7f, 1.4f, 0.6f));             // uç destek ayağı
            bg.Kutu(new Vector3(0, 1.45f, 0.6f), new Vector3(2.2f, 0.3f, 1.4f));             // uç beşiği
            bg.Nesne("boji", Bogi, gri);
            var bk = new MeshYapici();
            bk.Kutu(new Vector3(0.95f, -0.2f, -2.62f), new Vector3(0.4f, 0.18f, 0.06f));
            bk.Kutu(new Vector3(-0.95f, -0.2f, -2.62f), new Vector3(0.4f, 0.18f, 0.06f));
            bk.Nesne("stop", Bogi, stop);
            var sp = new MeshYapici();
            sp.Kutu(new Vector3(0.95f, -0.2f, -2.64f), new Vector3(0.42f, 0.2f, 0.06f));
            sp.Kutu(new Vector3(-0.95f, -0.2f, -2.64f), new Vector3(0.42f, 0.2f, 0.06f));
            stopIsik = sp.Nesne("fren", Bogi, stopParlak); stopIsik.SetActive(false);
            foreach (float z in new[] { 1.5f, 0f, -1.5f })
            {
                Teker(Bogi, new Vector3(1.0f, -0.8f, z), 0.48f, 0.3f, lastik, jant, bogiTeker, true);
                Teker(Bogi, new Vector3(-1.0f, -0.8f, z), 0.48f, 0.3f, lastik, jant, bogiTeker, true);
            }
            // kanat (67 m): kök kaz boynunun üstünde, uç arka bojinin 20 m ötesinde
            Kanat = new GameObject("Kanat").transform; Kanat.SetParent(Dorse, false);
            Kanat.localPosition = new Vector3(0, 2.25f, -1.2f);
            var kn = new MeshYapici();
            kn.M = Matrix4x4.Rotate(Quaternion.Euler(-90, 0, 0));
            Dunya.KanatAgi(kn, KanatL - 1.6f, 0.25f);
            kn.Nesne("kanat", Kanat, beyaz);
            /* 1.3.1 tır gerçekçiliği: tavanda iki turuncu tepe lambası, kurgu plaka 34 MA 1923, dorsede sarı yan ve kırmızı-beyaz arka kontur şeridi,
               kanadın ucunda kırmızı-beyaz çıkıntı levhası (web: js/tir.js) */
            tepeMat = new Material(turuncu);
            var tl = new MeshYapici();
            foreach (float sx in new[] { 0.78f, -0.78f }) { tl.Silindir(new Vector3(sx, 4.5f, 4.55f), 0.13f, 0.11f, 0.22f, 12); }
            tl.Nesne("tepe lambaları", Govde, tepeMat);
            var plk = new MeshYapici(); plk.Kutu(new Vector3(0, 0.78f, 5.7f), new Vector3(0.62f, 0.15f, 0.02f)); plk.Kutu(new Vector3(0, -0.2f, -2.68f), new Vector3(0.62f, 0.15f, 0.02f));
            plk.Nesne("plaka", Govde, beyaz);
            Yazi(Govde, "34 MA 1923", new Vector3(0, 0.78f, 5.715f), 180f);
            Yazi(Bogi, "34 MA 1923", new Vector3(0, -0.2f, -2.7f), 0f);
            var kontur = new MeshYapici(); var konturB = new MeshYapici();
            for (int i = 0; i < 10; i++) (i % 2 == 0 ? kontur : konturB).Kutu(new Vector3(-1.125f + i * 0.25f, 0.12f, -2.66f), new Vector3(0.25f, 0.12f, 0.02f));
            kontur.Nesne("kontur kırmızı", Bogi, Malzeme.Isik(new Color(0.85f, 0.08f, 0.06f), 0.6f)); konturB.Nesne("kontur beyaz", Bogi, Malzeme.Isik(new Color(0.95f, 0.95f, 0.95f), 0.5f));
            var yan = new MeshYapici(); foreach (float sx in new[] { 1.26f, -1.26f }) yan.Kutu(new Vector3(sx, 0.1f, 0), new Vector3(0.02f, 0.1f, 4.6f)); yan.Nesne("yan kontur", Bogi, sari);
            var cl = new MeshYapici(); var clB = new MeshYapici();
            for (int i = 0; i < 4; i++) (i % 2 == 0 ? cl : clB).Kutu(new Vector3(0, -0.55f + i * 0.28f, -KanatL - 0.5f), new Vector3(0.9f, 0.28f, 0.03f));
            cl.Nesne("çıkıntı kırmızı", Kanat, Malzeme.Isik(new Color(0.85f, 0.08f, 0.06f), 0.8f)); clB.Nesne("çıkıntı beyaz", Kanat, beyaz);
            var ku = new MeshYapici(); ku.Kutu(new Vector3(0, 0, -KanatL - 0.2f), new Vector3(0.4f, 0.3f, 0.5f)); ku.Nesne("uç bayrağı", Kanat, Malzeme.Isik(new Color(1f, 0.2f, 0.1f), 2.5f));
        }
    }
}
