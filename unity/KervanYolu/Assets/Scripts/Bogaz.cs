using UnityEngine;

namespace KervanYolu
{
    /// <summary>
    /// Çanakkale Boğazı ara sahnesi (web 1.3.1 ile aynı): kanat yüklü gemi Ege'den Marmara'ya geçer;
    /// Kilitbahir ve Çimenlik kaleleri, Şehitler Abidesi ve kırmızı kuleli 1915 Çanakkale Köprüsü.
    /// Görev modunda sefer başında ≈13 sn oynar, "Geç" ile atlanır. Sahne dünyadan uzakta kurulur, bitince kapanır.
    /// Ölçüler: boğaz dar yerinde ≈1,2 km, köprü kuleleri 318 m (burada sis yüzünden ≈0,55 ölçek), abide 41,7 m.
    /// </summary>
    public class Bogaz
    {
        public const float Sure = 13f;
        readonly GameObject kok; readonly Transform gemi;
        float t; bool ilk; public bool Aktif { get; private set; }
        static readonly Vector3 O = new Vector3(0, 0, -40000f);

        public Bogaz(Transform ust)
        {
            kok = new GameObject("Çanakkale Boğazı");
            kok.transform.SetParent(ust, false);
            kok.transform.position = O;
            var r = kok.transform;

            var su = Malzeme.Su();
            var cimen = Malzeme.Dokulu(Malzeme.Cimen(), Malzeme.Hex("#6f8a4a"), 0.05f, new Vector2(40, 40));
            var kaya = Malzeme.Boya(Malzeme.Hex("#b9ab8c"), 0.15f);
            var tas = Malzeme.Boya(Malzeme.Hex("#cfc3a6"), 0.2f);
            var koyuTas = Malzeme.Boya(Malzeme.Hex("#9d9178"), 0.2f);
            var kursun = Malzeme.Boya(Malzeme.Hex("#6c7378"), 0.35f, 0.3f);
            var kirmizi = Malzeme.Boya(Malzeme.Hex("#c8262c"), 0.5f, 0.2f);
            var celik = Malzeme.Boya(Malzeme.Hex("#d9dcde"), 0.5f, 0.5f);
            var asfalt = Malzeme.Boya(Malzeme.Hex("#3a3d40"), 0.2f);
            var beyaz = Malzeme.Boya(Color.white, 0.6f);
            var govde = Malzeme.Boya(Malzeme.Hex("#1f3d5a"), 0.4f, 0.2f);
            var karina = Malzeme.Boya(Malzeme.Hex("#9a2f2a"), 0.3f);
            var guverte = Malzeme.Boya(Malzeme.Hex("#6d6a62"), 0.25f);
            var koyuYesil = Malzeme.Boya(Malzeme.Hex("#3f5a32"), 0.05f);
            var isik = Malzeme.Isik(Malzeme.Hex("#ffd27a"), 2.5f);

            // su
            var s = new MeshYapici(); s.Kutu(new Vector3(0, -1, 0), new Vector3(6000, 2, 6000)); s.Nesne("su", r, su);

            // iki kıyı: Avrupa (batı, Gelibolu) ve Asya (doğu, Çanakkale); dalgalı tepeler
            var k = new MeshYapici();
            for (int yan = -1; yan <= 1; yan += 2)
                for (float z = -2400; z < 2400; z += 120)
                {
                    float gen = 650 + 90 * Mathf.Sin(z * 0.0021f + yan) + (Mathf.Abs(z) < 260 ? -70 : 0);
                    float h = 26 + 22 * Mathf.PerlinNoise(z * 0.004f, yan * 3.1f) + 50 * Mathf.PerlinNoise(z * 0.0013f + 7, yan);
                    k.Kutu(new Vector3(yan * (gen + 900), h / 2 - 1, z + 60), new Vector3(1800, h, 124), 0.02f);
                    // kıyı kayalığı
                    k.Kutu(new Vector3(yan * (gen + 6), 2, z + 60), new Vector3(16, 6, 126), 0.05f);
                }
            k.Nesne("kıyılar", r, cimen);

            // kıyıda ağaçlar (koyu çam lekeleri)
            var ag = new MeshYapici();
            var rnd = new System.Random(1915);
            for (int i = 0; i < 260; i++)
            {
                int yan = rnd.Next(2) * 2 - 1; float z = (float)rnd.NextDouble() * 4400 - 2200;
                float gen = 650 + 90 * Mathf.Sin(z * 0.0021f + yan) + (Mathf.Abs(z) < 260 ? -70 : 0);
                float x = yan * (gen + 40 + (float)rnd.NextDouble() * 500);
                float h = 26 + 22 * Mathf.PerlinNoise(z * 0.004f, yan * 3.1f) + 50 * Mathf.PerlinNoise(z * 0.0013f + 7, yan);
                float b = 5 + (float)rnd.NextDouble() * 5;
                ag.Kure(new Vector3(x, h + b * 0.8f, z), new Vector3(b, b * 1.3f, b), 7, 5);
            }
            ag.Nesne("ağaçlar", r, koyuYesil);

            float KiyiY(int yan, float z) => 26 + 22 * Mathf.PerlinNoise(z * 0.004f, yan * 3.1f) + 50 * Mathf.PerlinNoise(z * 0.0013f + 7, yan);
            float KiyiX(int yan, float z) => yan * (650 + 90 * Mathf.Sin(z * 0.0021f + yan) + (Mathf.Abs(z) < 260 ? -70 : 0));

            // Kilitbahir Kalesi (Avrupa yakası, dar yer): yonca planlı iç kale + yürek biçimli sur
            {
                float z = -20; float x = KiyiX(-1, z) - 30; var m = new MeshYapici();
                m.Kutu(new Vector3(x - 10, 4, z), new Vector3(110, 8, 120));
                for (int i = 0; i < 3; i++)
                {
                    float a = i * Mathf.PI * 2 / 3 + 0.5f;
                    m.Silindir(new Vector3(x - 10 + Mathf.Cos(a) * 9, 8, z + Mathf.Sin(a) * 9), 11, 10.5f, 22, 16);
                }
                m.Silindir(new Vector3(x - 10, 8, z), 9, 9, 30, 16);
                // sur ve burçlar
                for (int i = 0; i < 9; i++)
                {
                    float a = -1.2f + i * 0.3f;
                    m.Silindir(new Vector3(x - 10 + Mathf.Cos(a) * 52, 8, z + Mathf.Sin(a) * 52), 5, 5, 9, 10);
                }
                m.Nesne("Kilitbahir", r, tas);
                var c = new MeshYapici(); c.Silindir(new Vector3(x - 10, 38, z), 9.5f, 0.5f, 6, 16); c.Nesne("Kilitbahir çatı", r, kursun);
            }

            // Çimenlik Kalesi (Asya yakası, Çanakkale şehri): kare sur içinde kare iç kale
            {
                float z = 60; float x = KiyiX(1, z) + 40; var m = new MeshYapici();
                m.Kutu(new Vector3(x + 30, 4, z), new Vector3(110, 8, 110));
                m.Kutu(new Vector3(x + 30, 16, z), new Vector3(34, 16, 34));
                for (int i = 0; i < 4; i++) m.Silindir(new Vector3(x + 30 + (i % 2 == 0 ? -50 : 50), 8, z + (i < 2 ? -50 : 50)), 6, 6, 10, 12);
                m.Nesne("Çimenlik", r, koyuTas);
                // şehir: alçak evler ve akşam ışıkları
                var ev = new MeshYapici(); var cam = new MeshYapici();
                for (int i = 0; i < 70; i++)
                {
                    float ez = -500 + (float)rnd.NextDouble() * 1100, ex = KiyiX(1, ez) + 40 + (float)rnd.NextDouble() * 380;
                    if (Mathf.Abs(ez - z) < 70 && ex < x + 100) continue;
                    float eh = 8 + (float)rnd.NextDouble() * 14; float y0 = KiyiY(1, ez);
                    ev.Kutu(new Vector3(ex, y0 + eh / 2, ez), new Vector3(12, eh, 14));
                    if (i % 3 == 0) cam.Kutu(new Vector3(ex - 6.05f, y0 + eh * 0.6f, ez), new Vector3(0.2f, 1.4f, 3));
                }
                ev.Nesne("şehir", r, Malzeme.Boya(Malzeme.Hex("#e7dccb"), 0.2f));
                cam.Nesne("pencereler", r, isik);
            }

            // Şehitler Abidesi (Avrupa yakası güneyi, Hisarlık tepe): 41,7 m, dört ayak üstünde kare tabla
            {
                float z = -1250; float x = KiyiX(-1, z) - 160; float y0 = KiyiY(-1, z);
                var m = new MeshYapici();
                m.Kutu(new Vector3(x, y0 + 1.5f, z), new Vector3(60, 3, 60));
                for (int i = 0; i < 4; i++)
                    m.Kutu(new Vector3(x + (i % 2 == 0 ? -9 : 9), y0 + 3 + 17.5f, z + (i < 2 ? -9 : 9)), new Vector3(7, 35, 7));
                m.Kutu(new Vector3(x, y0 + 3 + 35 + 3.5f, z), new Vector3(25, 7, 25));
                m.Nesne("Şehitler Abidesi", r, tas);
            }

            // 1915 Çanakkale Köprüsü (kuzeyde, Gelibolu–Lapseki): kırmızı kuleler, beyaz ana kablo, asma tabliye
            {
                float z = 1300, kx = 470, kh = 175, ty = 40;
                var kule = new MeshYapici();
                for (int yan = -1; yan <= 1; yan += 2)
                {
                    float x = yan * kx;
                    kule.Kutu(new Vector3(x, 6, z), new Vector3(30, 12, 48));                               // ayak
                    for (int b = -1; b <= 1; b += 2)
                        kule.YuvarlakKutu(new Vector3(x, kh / 2 + 6, z + b * 15), new Vector3(9, kh, 7), 2.5f);
                    kule.Kutu(new Vector3(x, kh * 0.55f, z), new Vector3(8, 6, 30));                         // ara kiriş
                    kule.Kutu(new Vector3(x, kh + 2, z), new Vector3(9, 8, 38));                             // tepe kiriş
                }
                kule.Nesne("köprü kuleleri", r, kirmizi);

                var tb = new MeshYapici();
                tb.Kutu(new Vector3(0, ty, z), new Vector3(2400, 3.2f, 36));
                tb.Nesne("tabliye", r, asfalt);
                var tk = new MeshYapici(); tk.Kutu(new Vector3(0, ty - 2.2f, z), new Vector3(2400, 1.4f, 34)); tk.Nesne("tabliye alt", r, celik);

                // ana kablolar (parabol) ve askılar
                var kb = new MeshYapici();
                for (int b = -1; b <= 1; b += 2)
                {
                    float zz = z + b * 15;
                    System.Func<float, float> Y = xx =>
                    {
                        float ax = Mathf.Abs(xx);
                        if (ax <= kx) return ty + 6 + (kh - ty - 4) * Mathf.Pow(ax / kx, 2);
                        return kh + 2 - (kh - ty - 6) * Mathf.Clamp01((ax - kx) / 700f);
                    };
                    const float adim = 20;
                    for (float xx = -1180; xx < 1180; xx += adim)
                    {
                        Vector3 a = new Vector3(xx, Y(xx), zz), c = new Vector3(xx + adim, Y(xx + adim), zz);
                        Vector3 d = c - a;
                        kb.M = Matrix4x4.TRS((a + c) / 2, Quaternion.FromToRotation(Vector3.right, d.normalized), Vector3.one);
                        kb.Kutu(Vector3.zero, new Vector3(d.magnitude + 0.3f, 1.1f, 1.1f));
                        kb.M = Matrix4x4.identity;
                        if (Mathf.Abs(xx) < kx - 4 && Mathf.Abs(xx) > 6)
                        {
                            float yy = Y(xx);
                            kb.Kutu(new Vector3(xx, (yy + ty) / 2, zz), new Vector3(0.25f, yy - ty, 0.25f));
                        }
                    }
                }
                kb.Nesne("kablolar", r, beyaz);
                // kule tepesinde uçak ikaz ışıkları
                var il = new MeshYapici();
                for (int yan = -1; yan <= 1; yan += 2) il.Kure(new Vector3(yan * kx, kh + 7, z), new Vector3(1.2f, 1.2f, 1.2f), 8, 6);
                il.Nesne("ikaz", r, Malzeme.Isik(Malzeme.Hex("#ff3b30"), 4f));
            }

            // gemi: 140 m genel yük gemisi, güvertede üç rüzgâr türbini kanadı
            {
                var g = new GameObject("gemi").transform; g.SetParent(r, false); gemi = g;
                float L = 140, B = 22, H = 12;
                var h = new MeshYapici();
                int bol = 14;
                for (int i = 0; i < bol; i++)
                {
                    float z0 = -L / 2 + i * L / bol, z1 = z0 + L / bol;
                    float w0 = Genis(z0, L, B), w1 = Genis(z1, L, B);
                    for (int yan = -1; yan <= 1; yan += 2)
                    {
                        Vector3 a = new Vector3(yan * w0 / 2, -4, z0), b = new Vector3(yan * w1 / 2, -4, z1), c = new Vector3(yan * w1 / 2, H - 4, z1), d = new Vector3(yan * w0 / 2, H - 4, z0);
                        if (yan < 0) h.Dortgen(a, d, c, b); else h.Dortgen(a, b, c, d);
                    }
                    h.Dortgen(new Vector3(-w0 / 2, H - 4, z0), new Vector3(-w1 / 2, H - 4, z1), new Vector3(w1 / 2, H - 4, z1), new Vector3(w0 / 2, H - 4, z0));
                }
                h.Kutu(new Vector3(0, H / 2 - 4, -L / 2 + 0.2f), new Vector3(B, H, 0.4f));
                h.Nesne("gövde", g, govde);
                var kr = new MeshYapici();
                for (int i = 0; i < bol; i++)
                {
                    float z0 = -L / 2 + i * L / bol, z1 = z0 + L / bol; float w0 = Genis(z0, L, B) + 0.1f, w1 = Genis(z1, L, B) + 0.1f;
                    for (int yan = -1; yan <= 1; yan += 2)
                    {
                        Vector3 a = new Vector3(yan * w0 / 2, -4.2f, z0), b = new Vector3(yan * w1 / 2, -4.2f, z1), c = new Vector3(yan * w1 / 2, 0.6f, z1), d = new Vector3(yan * w0 / 2, 0.6f, z0);
                        if (yan < 0) kr.Dortgen(a, d, c, b); else kr.Dortgen(a, b, c, d);
                    }
                }
                kr.Nesne("karina", g, karina);
                var kp = new MeshYapici();
                kp.Kutu(new Vector3(0, H - 4 + 7, -L / 2 + 12), new Vector3(B - 2, 14, 16));
                kp.Kutu(new Vector3(0, H - 4 + 15, -L / 2 + 13), new Vector3(B + 4, 2.4f, 9));
                kp.Silindir(new Vector3(0, H - 4 + 14, -L / 2 + 6), 1.8f, 1.6f, 9, 12);
                kp.Nesne("köprüüstü", g, beyaz);
                var vn = new MeshYapici();
                for (int i = 0; i < 2; i++)
                {
                    float vz = -10 + i * 48;
                    vn.Silindir(new Vector3(-B / 2 + 3, H - 4, vz), 0.7f, 0.5f, 22, 10);
                    var m = Matrix4x4.TRS(new Vector3(-B / 2 + 3, H + 14, vz), Quaternion.Euler(0, 0, -55), Vector3.one);
                    vn.M = m; vn.Kutu(new Vector3(0, 9, 0), new Vector3(0.8f, 18, 0.8f)); vn.M = Matrix4x4.identity;
                }
                vn.Nesne("vinçler", g, Malzeme.Boya(Malzeme.Hex("#f2b632"), 0.4f));
                var gv = new MeshYapici(); gv.Kutu(new Vector3(0, H - 4 + 0.1f, 6), new Vector3(B - 3, 0.3f, L - 40)); gv.Nesne("güverte", g, guverte);
                var kn = new MeshYapici();
                for (int i = 0; i < 3; i++)
                {
                    kn.M = Matrix4x4.TRS(new Vector3(-6 + i * 6, H - 4 + 3.5f + (i == 1 ? 3 : 0), -40), Quaternion.Euler(90, 0, 0), Vector3.one * 0.95f);
                    Dunya.KanatAgi(kn, 72, 0.25f);
                }
                kn.M = Matrix4x4.identity;
                kn.Nesne("kanatlar", g, Malzeme.Boya(Malzeme.Hex("#f4f5f2"), 0.55f));
                var sk = new MeshYapici();
                for (int i = 0; i < 6; i++) sk.Kutu(new Vector3(-6 + (i % 3) * 6, H - 4 + 1.2f, -36 + (i / 3) * 52), new Vector3(4.6f, 2.4f, 1.4f));
                sk.Nesne("kızaklar", g, Malzeme.Boya(Malzeme.Hex("#e8a33a"), 0.3f));
                var dz = new MeshYapici(); dz.Kure(new Vector3(0, -3.6f, -L / 2 - 30), new Vector3(9, 0.25f, 40), 10, 4); dz.Nesne("dümen suyu", g, Malzeme.Boya(new Color(0.92f, 0.96f, 0.98f), 0.8f));
            }
            kok.SetActive(false);
        }

        static float Genis(float z, float L, float B)
        {
            float u = (z + L / 2) / L;
            if (u > 0.78f) return B * Mathf.Sqrt(Mathf.Max(0.02f, 1 - Mathf.Pow((u - 0.78f) / 0.22f, 2)));
            if (u < 0.05f) return B * (0.85f + u * 3f);
            return B;
        }

        public void Baslat() { t = 0; ilk = true; Aktif = true; kok.SetActive(true); }
        public void Bitir() { Aktif = false; kok.SetActive(false); }

        /// <summary>sahneyi ilerletir ve kamerayı yerleştirir; bitince false döner</summary>
        public bool Adim(float dt, Camera kam)
        {
            if (!Aktif) return false;
            t += dt;
            float u = Mathf.Clamp01(t / Sure);
            // gemi güneyden kuzeye: Kilitbahir önünden geçip köprünün altına yaklaşır
            float gz = Mathf.Lerp(-900, 1050, u);
            gemi.localPosition = new Vector3(-40 + 30 * Mathf.Sin(u * 2.1f), 0.2f * Mathf.Sin(t * 1.3f), gz);
            gemi.localRotation = Quaternion.Euler(0.4f * Mathf.Sin(t * 0.9f), -4 + 5 * Mathf.Cos(u * 2.1f), 0.8f * Mathf.Sin(t * 1.1f));
            Vector3 gp = O + gemi.localPosition;
            Vector3 kp, bak;
            if (u < 0.35f)
            {
                // abide ve kaleler arka planda, gemiyi yandan izle
                float a = u / 0.35f;
                kp = gp + new Vector3(Mathf.Lerp(190, 120, a), Mathf.Lerp(40, 28, a), Mathf.Lerp(-140, 30, a));
                bak = gp + new Vector3(-30, 8, 20);
            }
            else if (u < 0.7f)
            {
                // dar geçit: Kilitbahir ve Çimenlik iki yanda, kamera geminin arkasında yükselir
                float a = (u - 0.35f) / 0.35f;
                kp = gp + new Vector3(Mathf.Lerp(120, 20, a), Mathf.Lerp(28, 60, a), Mathf.Lerp(30, -180, a));
                bak = gp + new Vector3(0, 10, 160);
            }
            else
            {
                // köprü: alçaktan kuleleri ve kabloyu göster
                float a = (u - 0.7f) / 0.3f;
                kp = gp + new Vector3(Mathf.Lerp(20, -60, a), Mathf.Lerp(60, 22, a), Mathf.Lerp(-180, -120, a));
                bak = O + new Vector3(0, Mathf.Lerp(60, 110, a), 1300);
            }
            // dik ekranda yatay görüş dar: kamera gemiye yaklaşır
            if (kam.aspect < 1f) kp = gp + (kp - gp) * Mathf.Lerp(0.62f, 1f, kam.aspect);
            kam.transform.position = ilk ? kp : Vector3.Lerp(kam.transform.position, kp, 1 - Mathf.Exp(-dt * 3f));
            var hedef = Quaternion.LookRotation(bak - kam.transform.position);
            kam.transform.rotation = ilk ? hedef : Quaternion.Slerp(kam.transform.rotation, hedef, 1 - Mathf.Exp(-dt * 3f));
            ilk = false;
            if (t >= Sure) { Bitir(); return false; }
            return true;
        }
    }
}
