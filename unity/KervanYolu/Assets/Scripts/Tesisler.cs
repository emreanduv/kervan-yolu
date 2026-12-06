using UnityEngine;
using UnityEngine.UI;

namespace KervanYolu
{
    /// <summary>Tekirdağ Limanı (rıhtım, gemi, mobil liman vinci, istifler, kapı) ve Ganos rüzgâr sahası (istif alanı, montaj vinci, hedef ışık sütunu).
    /// Her yapı katıdır (Engeller); liman kapısı yolun üstüne bilerek kurulan yapıdır (yolYapisi): ayakları yolun dışında, kirişi yükün üstünde.</summary>
    public class Tesisler
    {
        readonly Dunya d;
        readonly Transform kok;
        public Vector3 Hedef; public Vector3 HedefYon;
        public Transform Sutun;
        /// <summary>kamera örtüsü: kamerayla tır arasına giren yapı o an gizlenir (tır hiçbir an görünmez kalmaz)</summary>
        public readonly System.Collections.Generic.List<GameObject> Ortuler = new System.Collections.Generic.List<GameObject>();
        void Ortu(GameObject g) { if (g) Ortuler.Add(g); }
        public void OrtuGuncelle(Vector3 kam, Vector3 hedef)
        {
            Vector3 yon = hedef - kam; float L = yon.magnitude; if (L < 0.1f) return;
            var ray = new Ray(kam, yon / L);
            foreach (var g in Ortuler)
            {
                if (!g) continue;
                Bounds b = new Bounds(g.transform.position, Vector3.zero); bool ilk = true;
                foreach (var r in g.GetComponentsInChildren<Renderer>(true)) { if (ilk) { b = r.bounds; ilk = false; } else b.Encapsulate(r.bounds); }
                var rt = g.GetComponent<RectTransform>();
                if (ilk && rt != null) { var c = new Vector3[4]; rt.GetWorldCorners(c); b = new Bounds(c[0], Vector3.zero); foreach (var q in c) b.Encapsulate(q); b.Expand(0.5f); }
                b.Expand(1.0f);
                bool ort = (b.IntersectRay(ray, out float t) && t < L) || b.Contains(kam);
                if (g.activeSelf == ort) g.SetActive(!ort);
            }
        }
        readonly Material beton, sari, beyaz, koyu, kirmizi, lacivert, gri, turuncu;

        public Tesisler(Dunya d, Transform ust)
        {
            this.d = d;
            kok = new GameObject("Tesisler").transform; kok.SetParent(ust, false);
            beton = Malzeme.Dokulu(Malzeme.Beton(), new Color(0.85f, 0.85f, 0.82f), 0.15f, new Vector2(0.2f, 0.2f));
            sari = Malzeme.Boya(Malzeme.Hex("#f2b632"), 0.5f);
            beyaz = Malzeme.Boya(Malzeme.Hex("#eef0f1"), 0.6f);
            koyu = Malzeme.Boya(Malzeme.Hex("#2a2e31"), 0.35f);
            kirmizi = Malzeme.Boya(Malzeme.Hex("#9b2a22"), 0.4f);
            lacivert = Malzeme.Boya(Malzeme.Hex("#1e3550"), 0.55f);
            gri = Malzeme.Boya(Malzeme.Hex("#7a8085"), 0.4f, 0.3f);
            turuncu = Malzeme.Boya(Malzeme.Hex("#d9681e"), 0.5f);
            Liman();
            Saha();
        }

        GameObject Parca(MeshYapici m, string ad, Material mat, bool golge = true)
        {
            var go = m.Nesne(ad, kok, mat);
            if (!golge) go.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            return go;
        }

        void Katı(Vector3 m, Vector3 b, float aci = 0, string ad = "tesis") => d.Engel.Ekle(m.x, m.z, b.x, b.z, aci, m.y - b.y / 2 - 1, m.y + b.y / 2 + 0.5f, ad);

        Text Levha(string yazi, Vector3 p, Quaternion r, Vector2 boyut, Color zemin, Color renk, int punto = 64)
        {
            var go = new GameObject("levha " + yazi);
            go.transform.SetParent(kok, false);
            go.transform.SetPositionAndRotation(p, r);
            var c = go.AddComponent<Canvas>(); c.renderMode = RenderMode.WorldSpace;
            var rt = (RectTransform)go.transform; rt.sizeDelta = boyut * 100f; rt.localScale = Vector3.one * 0.01f;
            var bg = UI.Kutu(go.transform, "zemin", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero).gameObject.AddComponent<Image>();
            bg.color = zemin;
            var t = UI.Metn(go.transform, "yazi", yazi, punto, renk, TextAnchor.MiddleCenter, true);
            t.resizeTextForBestFit = true; t.resizeTextMaxSize = punto; t.resizeTextMinSize = 10;
            return t;
        }

        // ---------------- liman ----------------
        void Liman()
        {
            float Y = d.Arazi.LimanY;
            float X = Arazi.RihtimX;
            // rıhtım duvarı ve usturmaçalar
            var r = new MeshYapici();
            r.Kutu(new Vector3(X - 1.5f, Y - 6, -5), new Vector3(3, 12.1f, 120), 0.1f);
            Parca(r, "rıhtım", beton);
            var u = new MeshYapici();
            for (float z = -60; z <= 50; z += 10) { u.Kutu(new Vector3(X - 3.1f, Y - 1.5f, z), new Vector3(0.4f, 2.4f, 1.2f)); }
            Parca(u, "usturmaça", koyu);
            var bb = new MeshYapici();
            for (float z = -58; z <= 50; z += 12) bb.Silindir(new Vector3(X - 1.0f, Y, z), 0.35f, 0.3f, 0.8f, 10);
            Parca(bb, "baba", sari);
            d.Engel.Ekle(X - 1.2f, -5, 2.4f, 122, 0, Y - 1, Y + 9f, "deniz");

            // gemi (rıhtıma yanaşık): 150 m, 23 m en
            float gx = X - 3.6f - 11.8f;
            var g = new GameObject("gemi").transform; g.SetParent(kok, false); g.position = new Vector3(gx, 0, -5);
            var hl = new MeshYapici();
            int bol = 16; float L = 150, B = 23, H = 13, alt = -6;
            for (int i = 0; i < bol; i++)
            {
                float z0 = -L / 2 + i * L / bol, z1 = z0 + L / bol;
                float w0 = Genis(z0, L, B), w1 = Genis(z1, L, B);
                // iki yan ve güverte
                hl.Dortgen(new Vector3(w0 / 2, alt, z0), new Vector3(w0 / 2, alt + H, z0), new Vector3(w1 / 2, alt + H, z1), new Vector3(w1 / 2, alt, z1));
                hl.Dortgen(new Vector3(-w1 / 2, alt, z1), new Vector3(-w1 / 2, alt + H, z1), new Vector3(-w0 / 2, alt + H, z0), new Vector3(-w0 / 2, alt, z0));
            }
            hl.Dortgen(new Vector3(-B / 2, alt, -L / 2), new Vector3(-B / 2, alt + H, -L / 2), new Vector3(B / 2, alt + H, -L / 2), new Vector3(B / 2, alt, -L / 2));
            float wE = Genis(L / 2, L, B) / 2;
            hl.Dortgen(new Vector3(wE, alt, L / 2), new Vector3(wE, alt + H, L / 2), new Vector3(-wE, alt + H, L / 2), new Vector3(-wE, alt, L / 2));
            var go = hl.Nesne("tekne", g, lacivert);
            var dk = new MeshYapici();
            for (int i = 0; i < bol; i++)
            {
                float z0 = -L / 2 + i * L / bol, z1 = z0 + L / bol; float w0 = Genis(z0, L, B), w1 = Genis(z1, L, B);
                dk.Dortgen(new Vector3(-w0 / 2, alt + H, z0), new Vector3(-w1 / 2, alt + H, z1), new Vector3(w1 / 2, alt + H, z1), new Vector3(w0 / 2, alt + H, z0));
                // su hattı şeridi
                dk.Renk = Color.white;
            }
            dk.Nesne("güverte", g, Malzeme.Boya(Malzeme.Hex("#6b4a3a"), 0.3f));
            var su = new MeshYapici();
            for (int i = 0; i < bol; i++)
            {
                float z0 = -L / 2 + i * L / bol, z1 = z0 + L / bol; float w0 = Genis(z0, L, B) + 0.05f, w1 = Genis(z1, L, B) + 0.05f;
                su.Dortgen(new Vector3(w0 / 2, -0.2f, z0), new Vector3(w0 / 2, 1.0f, z0), new Vector3(w1 / 2, 1.0f, z1), new Vector3(w1 / 2, -0.2f, z1));
                su.Dortgen(new Vector3(-w1 / 2, -0.2f, z1), new Vector3(-w1 / 2, 1.0f, z1), new Vector3(-w0 / 2, 1.0f, z0), new Vector3(-w0 / 2, -0.2f, z0));
            }
            su.Nesne("su hattı", g, kirmizi);
            // köprüüstü (kıçta)
            var kb = new MeshYapici();
            kb.Kutu(new Vector3(0, alt + H + 7, -L / 2 + 14), new Vector3(B - 2, 14, 16));
            kb.Kutu(new Vector3(0, alt + H + 15, -L / 2 + 15), new Vector3(B + 4, 2.5f, 7));
            kb.Nesne("köprüüstü", g, beyaz);
            var bc = new MeshYapici(); bc.Kutu(new Vector3(0, alt + H + 15.2f, -L / 2 + 18.6f), new Vector3(B + 3.8f, 1.2f, 0.1f)); bc.Nesne("pencere", g, Malzeme.Boya(Malzeme.Hex("#1b2a36"), 0.95f));
            var bac = new MeshYapici(); bac.Kutu(new Vector3(0, alt + H + 18, -L / 2 + 8), new Vector3(4, 8, 5)); bac.Nesne("baca", g, kirmizi);
            // güvertede kanatlar (gemide bekleyen yük)
            for (int k = 0; k < 3; k++)
            {
                var kn = new MeshYapici();
                kn.M = Matrix4x4.TRS(new Vector3(-6 + k * 6, alt + H + 2.2f + (k % 2) * 3.2f, 60), Quaternion.Euler(-90, 0, 0), Vector3.one);
                Dunya.KanatAgi(kn, 62, 0.2f);
                kn.Nesne("kanat", g, beyaz);
                var rf = new MeshYapici();
                foreach (float z in new[] { 55f, 20f, -10f }) rf.Kutu(new Vector3(-6 + k * 6, alt + H + 0.8f + (k % 2) * 1.6f, z), new Vector3(3.6f, 1.6f + (k % 2) * 3.2f, 1.2f));
                rf.Nesne("beşik", g, sari);
            }
            d.Engel.Ekle(gx, -5, B, L, 0, -10, 40, "deniz");

            // mobil liman vinci (portal değil: ayaklarının arasından yük geçmez)
            Vector3 vp = new Vector3(X + 14, Y, 10);
            var vn = new MeshYapici();
            vn.Kutu(vp + new Vector3(0, 2.2f, 0), new Vector3(11, 4.4f, 11));
            foreach (var o in new[] { new Vector3(7, 0, 7), new Vector3(-7, 0, 7), new Vector3(7, 0, -7), new Vector3(-7, 0, -7) })
            { vn.Kutu(vp + o * 0.7f + Vector3.up * 1.2f, new Vector3(1.2f, 1.2f, 1.2f)); vn.Kutu(vp + o + Vector3.up * 0.4f, new Vector3(2.6f, 0.8f, 2.6f)); }
            vn.Kutu(vp + new Vector3(0, 9, 0), new Vector3(8, 9, 9));
            vn.Silindir(vp + new Vector3(0, 13.5f, 0), 2.2f, 1.8f, 22, 12);
            Ortu(Parca(vn, "liman vinci", sari));
            var bom = new MeshYapici();
            bom.M = Matrix4x4.TRS(vp + new Vector3(-1.5f, 15, 0), Quaternion.Euler(0, -90, 0) * Quaternion.Euler(-38, 0, 0), Vector3.one);
            bom.Kutu(new Vector3(0, 0, 26), new Vector3(2.2f, 2.6f, 52));
            bom.M = Matrix4x4.identity;
            Ortu(Parca(bom, "bom", sari));
            Vector3 uc = vp + new Vector3(-1.5f, 15, 0) + Quaternion.Euler(0, -90, 0) * (Quaternion.Euler(-38, 0, 0) * new Vector3(0, 0, 52));
            var hal = new MeshYapici(); hal.Kutu(new Vector3(uc.x, (uc.y + Y + 12) / 2, uc.z), new Vector3(0.12f, uc.y - Y - 12, 0.12f));
            hal.Kutu(new Vector3(uc.x, Y + 12, uc.z), new Vector3(1.2f, 1.4f, 1.2f));
            Parca(hal, "halat", koyu);
            var kab = new MeshYapici(); kab.Kutu(vp + new Vector3(4.2f, 12, 3.5f), new Vector3(2.4f, 2.6f, 2.6f)); Ortu(Parca(kab, "kabin", beyaz));
            Katı(vp + Vector3.up * 8, new Vector3(16, 16, 16), 0, "liman vinci");

            // kanat istifi (avlu, rıhtıma yakın)
            for (int k = 0; k < 4; k++)
            {
                float x = -52 + (k % 2) * 7, yk = Y + 2.6f + (k / 2) * 3.6f;
                var kn = new MeshYapici();
                kn.M = Matrix4x4.TRS(new Vector3(x, yk, 30), Quaternion.Euler(-90, 0, 0), Vector3.one);
                Dunya.KanatAgi(kn, 64, 0.25f);
                Parca(kn, "istif kanat", beyaz);
            }
            var rk = new MeshYapici();
            foreach (float z in new[] { 26f, -4f, -26f }) { rk.Kutu(new Vector3(-48.5f, Y + 0.8f, z), new Vector3(14, 1.6f, 1.6f)); rk.Kutu(new Vector3(-48.5f, Y + 4.4f, z), new Vector3(14, 0.8f, 1.6f)); rk.Kutu(new Vector3(-55.5f, Y + 2.6f, z), new Vector3(0.6f, 5.2f, 1.6f)); rk.Kutu(new Vector3(-41.5f, Y + 2.6f, z), new Vector3(0.6f, 5.2f, 1.6f)); }
            Parca(rk, "istif beşiği", sari);
            Katı(new Vector3(-48.5f, Y + 4, -5), new Vector3(15, 8, 72), 0, "istif");

            // konteyner istifleri ve nasel kasaları
            var cr = new System.Random(23);
            string[] renk = { "#b8452c", "#1f5fa8", "#3b7a3a", "#d4a12a", "#7d2d6b", "#8c8f92", "#0b6f78" };
            var ko = new MeshYapici();
            for (int sira = 0; sira < 3; sira++)
                for (int k = 0; k < 6; k++)
                {
                    int kat = 1 + cr.Next(3);
                    for (int q = 0; q < kat; q++)
                    {
                        ko.Renk = Malzeme.Hex(renk[cr.Next(renk.Length)]);
                        ko.Kutu(new Vector3(24 + sira * 3.1f, Y + 1.3f + q * 2.6f, -48 + k * 6.3f), new Vector3(2.44f, 2.59f, 6.06f), 0.5f);
                    }
                }
            Ortu(ko.Nesne("konteynerler", kok, Malzeme.Zemin(Malzeme.Oluklu(), 0.12f)));
            Katı(new Vector3(27.1f, Y + 4, -32.3f), new Vector3(9, 8, 38), 0, "konteyner");
            var ns = new MeshYapici();
            for (int k = 0; k < 3; k++) { ns.Kutu(new Vector3(42, Y + 2.6f, -40 + k * 14), new Vector3(4.4f, 4.2f, 11)); }
            Parca(ns, "nasel", beyaz);
            Katı(new Vector3(42, Y + 2.6f, -26), new Vector3(5, 5.2f, 40), 0, "nasel");

            // aydınlatma direkleri
            var dr = new MeshYapici(); var lam = new MeshYapici();
            foreach (var p in new[] { new Vector3(-30, Y, -50), new Vector3(15, Y, -50), new Vector3(-30, Y, 40), new Vector3(30, Y, 40), new Vector3(50, Y, 0) })
            {
                dr.Silindir(p, 0.3f, 0.18f, 22, 8, false); dr.Kutu(p + new Vector3(0, 22, 0), new Vector3(3, 0.3f, 1.2f));
                lam.Kutu(p + new Vector3(0, 21.8f, 0), new Vector3(2.6f, 0.15f, 0.9f));
                Katı(p + Vector3.up * 4, new Vector3(0.8f, 8, 0.8f), 0, "direk");
            }
            Parca(dr, "direk", gri); Parca(lam, "lamba", Malzeme.Isik(new Color(1f, 0.92f, 0.75f), 1.5f), false);

            // çit: avlunun kuzey (kapı hariç) ve doğu kenarı
            var ct = new MeshYapici();
            void Cit(Vector3 a, Vector3 b)
            {
                float L2 = Vector3.Distance(a, b); Vector3 m = (a + b) / 2; float an = Mathf.Atan2(b.x - a.x, b.z - a.z) * Mathf.Rad2Deg;
                ct.M = Matrix4x4.TRS(m, Quaternion.Euler(0, an, 0), Vector3.one);
                ct.Kutu(new Vector3(0, 1.1f, 0), new Vector3(0.06f, 2.2f, L2));
                for (float z = -L2 / 2; z <= L2 / 2; z += 3) ct.Kutu(new Vector3(0, 1.2f, z), new Vector3(0.12f, 2.4f, 0.12f));
                ct.M = Matrix4x4.identity;
                d.Engel.Ekle(m.x, m.z, 0.4f, L2, an, Y - 1, Y + 3, "çit");
            }
            Cit(new Vector3(X, Y, Arazi.AvluZ1), new Vector3(-12, Y, Arazi.AvluZ1));
            Cit(new Vector3(14, Y, Arazi.AvluZ1), new Vector3(Arazi.AvluX1, Y, Arazi.AvluZ1));
            Cit(new Vector3(Arazi.AvluX1, Y, Arazi.AvluZ1), new Vector3(Arazi.AvluX1, Y, Arazi.AvluZ0));
            Cit(new Vector3(Arazi.AvluX1, Y, Arazi.AvluZ0), new Vector3(X, Y, Arazi.AvluZ0));
            Parca(ct, "çit", gri);

            // liman çıkış kapısı (yolun üstüne bilerek kurulan yapı): kiriş 9,4 m, ayaklar yol zarfının dışında
            float kz = Arazi.AvluZ1;
            Vector3 yc = d.Yol.Nokta(d.Yol.EnYakin(0, kz, 80).s);
            var kp = new MeshYapici();
            foreach (float sx in new[] { -9f, 9f }) { kp.Kutu(new Vector3(yc.x + sx, Y + 4.7f, kz), new Vector3(1.0f, 9.4f, 1.0f)); Katı(new Vector3(yc.x + sx, Y + 4.7f, kz), new Vector3(1.2f, 9.4f, 1.2f), 0, "tesis"); }
            kp.Kutu(new Vector3(yc.x, Y + 9.9f, kz), new Vector3(19, 1.2f, 1.2f));
            Ortu(Parca(kp, "kapı", gri));
            Ortu(Levha("TEKİRDAĞ LİMANI", new Vector3(yc.x, Y + 11.6f, kz - 0.7f), Quaternion.identity, new Vector2(14, 2.2f), Malzeme.Hex("#1f4e8c"), Color.white, 90).canvas.gameObject);
            // bekçi kulübesi ve kalkık bariyer kolu (geçirgen)
            var kl = new MeshYapici(); kl.Kutu(new Vector3(yc.x + 13, Y + 1.5f, kz - 4), new Vector3(3, 3, 4)); Ortu(Parca(kl, "kulübe", beyaz));
            Katı(new Vector3(yc.x + 13, Y + 1.5f, kz - 4), new Vector3(3, 3, 4), 0, "tesis");
            var br = new MeshYapici(); br.Kutu(new Vector3(yc.x + 6.2f, Y + 0.6f, kz - 1.5f), new Vector3(0.5f, 1.2f, 0.5f));
            br.Renk = Color.white; br.Kutu(new Vector3(yc.x + 6.2f, Y + 4.5f, kz - 1.5f), new Vector3(0.14f, 7f, 0.14f));
            Parca(br, "bariyer", kirmizi);
        }

        static float Genis(float z, float L, float B)
        {
            float t = (z + L / 2) / L;   // 0 kıç, 1 baş
            if (t < 0.85f) return B;
            float u = (t - 0.85f) / 0.15f;
            return Mathf.Lerp(B, 1.5f, u * u);
        }

        // ---------------- rüzgâr sahası ----------------
        void Saha()
        {
            Vector3 S = d.Arazi.Saha;
            Vector3 f = d.Yol.Yon(d.Yol.L - 1), r = Yol.Sag(f);
            Hedef = S; HedefYon = f;
            float Y = S.y;
            Vector3 P(float ileri, float sag) { var p = S + f * ileri + r * sag; p.y = d.Arazi.H(p.x, p.z); return p; }
            // montajı süren türbin: temel, üç kule bölümü; yanında paletli vinç
            Vector3 tp = P(20, 38);
            var t = Dunya.Turbin(kok, tp - Vector3.up * 0.4f, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, 48f, 50f, false);
            d.Engel.Daire(tp.x, tp.z, 3, tp.y - 2, tp.y + 60, "türbin");
            Vector3 vp = P(20, 18);
            var pv = new MeshYapici();
            pv.M = Matrix4x4.TRS(vp, Quaternion.LookRotation(f), Vector3.one);
            pv.Kutu(new Vector3(3.2f, 0.8f, 0), new Vector3(1.8f, 1.6f, 11));
            pv.Kutu(new Vector3(-3.2f, 0.8f, 0), new Vector3(1.8f, 1.6f, 11));
            pv.Kutu(new Vector3(0, 2.6f, 0), new Vector3(6, 2, 7));
            pv.Kutu(new Vector3(0, 4.5f, -2), new Vector3(5, 2.4f, 5));
            pv.M = Matrix4x4.identity;
            Parca(pv, "paletli vinç", turuncu);
            // kafes bom: dört kiriş, aralıklı çaprazlar (yükseklik 110 m)
            var kf = new MeshYapici();
            Vector3 b0 = vp + Vector3.up * 5;
            Vector3 yonB = (Vector3.up * 0.97f + r * 0.24f).normalized;
            Quaternion q = Quaternion.FromToRotation(Vector3.up, yonB);
            kf.M = Matrix4x4.TRS(b0, q, Vector3.one);
            float BL = 108;
            foreach (var o in new[] { new Vector2(0.9f, 0.9f), new Vector2(-0.9f, 0.9f), new Vector2(0.9f, -0.9f), new Vector2(-0.9f, -0.9f) })
                kf.Kutu(new Vector3(o.x, BL / 2, o.y), new Vector3(0.18f, BL, 0.18f));
            for (float y = 3; y < BL; y += 3) { kf.Kutu(new Vector3(0, y, 0.9f), new Vector3(1.8f, 0.1f, 0.1f)); kf.Kutu(new Vector3(0, y, -0.9f), new Vector3(1.8f, 0.1f, 0.1f)); kf.Kutu(new Vector3(0.9f, y, 0), new Vector3(0.1f, 0.1f, 1.8f)); kf.Kutu(new Vector3(-0.9f, y, 0), new Vector3(0.1f, 0.1f, 1.8f)); }
            kf.M = Matrix4x4.identity;
            Ortu(Parca(kf, "kafes bom", turuncu));
            Katı(vp + Vector3.up * 3, new Vector3(9, 6, 12), Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, "vinç");
            // tamamlanmış komşu türbin (sahanın kendi türbini)
            Vector3 kp2 = P(60, -70);
            var t2 = Dunya.Turbin(kok, kp2 - Vector3.up * 0.4f, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg + 180, 90, 56, true);
            d.Rotorlar.Add(t2.transform.Find("rotor"));
            d.Engel.Daire(kp2.x, kp2.z, 3, kp2.y - 2, kp2.y + 200, "türbin");
            // istif alanında daha önce gelen iki kanat
            for (int k = 0; k < 2; k++)
            {
                Vector3 a = P(-10, -22 - k * 7);
                var kn = new MeshYapici();
                kn.M = Matrix4x4.TRS(a + Vector3.up * 2.4f, Quaternion.LookRotation(f) * Quaternion.Euler(90, 0, 0), Vector3.one);
                Dunya.KanatAgi(kn, 62, 0.25f);
                Parca(kn, "istif kanat", beyaz);
                var rk = new MeshYapici();
                foreach (float z in new[] { 4f, 30f, 52f }) { Vector3 c = P(-10 + z, -22 - k * 7); rk.M = Matrix4x4.TRS(c, Quaternion.LookRotation(f), Vector3.one); rk.Kutu(new Vector3(0, 0.8f, 0), new Vector3(3.4f, 1.6f, 1.4f)); }
                Parca(rk, "beşik", sari);
                Vector3 m = P(16, -22 - k * 7);
                d.Engel.Ekle(m.x, m.z, 4, 64, Mathf.Atan2(f.x, f.z) * Mathf.Rad2Deg, m.y - 1, m.y + 5, "istif");
            }
            // şantiye konteynerleri
            var sk = new MeshYapici();
            foreach (float ii in new[] { -32f, -18f }) { Vector3 c = P(ii, 30); sk.M = Matrix4x4.TRS(c, Quaternion.LookRotation(r), Vector3.one); sk.Kutu(new Vector3(0, 1.4f, 0), new Vector3(2.5f, 2.8f, 6.1f)); d.Engel.Ekle(c.x, c.z, 6.1f, 2.5f, Mathf.Atan2(r.x, r.z) * Mathf.Rad2Deg + 90, c.y - 1, c.y + 3, "tesis"); }
            sk.M = Matrix4x4.identity;
            Parca(sk, "şantiye", beyaz);
            // saha tabelası: yatırımcı + santral (isim bozma: gerçek ad yazmaz)
            Vector3 tb = P(-60, 9);
            var dk = new MeshYapici(); dk.Kutu(tb + new Vector3(0, 1.6f, 0), new Vector3(0.2f, 3.2f, 0.2f)); Parca(dk, "tabela direği", gri);
            Levha("GANOS RES\n" + d.V.yatirimci, tb + Vector3.up * 3.9f, Quaternion.LookRotation(f), new Vector2(4.2f, 1.8f), Malzeme.Hex("#1e7a3c"), Color.white, 60);
            // hedef: yerde halka ve yukarı doğru silinen ışık sütunu (yapı değil, katı değil)
            Sutun = IsikSutunu(S + Vector3.up * 0.15f);
        }

        Transform IsikSutunu(Vector3 p)
        {
            var g = new GameObject("hedef ışığı").transform; g.SetParent(kok, false); g.position = p;
            var tex = new Texture2D(4, 64, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
            for (int y = 0; y < 64; y++) { float a = Mathf.Pow(1 - y / 63f, 1.6f); for (int x = 0; x < 4; x++) tex.SetPixel(x, y, new Color(a, a * 0.8f, a * 0.25f, a)); }
            tex.Apply();
            var mat = Resources.Load<Material>("KY/Sutun");
            mat = mat != null ? new Material(mat) : Malzeme.Parlayan(new Color(1f, 0.8f, 0.3f));
            mat.SetTexture("_BaseMap", tex); mat.SetColor("_BaseColor", new Color(1f, 0.85f, 0.4f) * 0.9f);
            var m = new MeshYapici();
            m.Silindir(Vector3.zero, 6f, 4.5f, 70, 24, false);
            m.Nesne("sütun", g, mat).GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var h = new MeshYapici();
            for (int i = 0; i < 32; i++)
            {
                float a0 = i / 32f * Mathf.PI * 2, a1 = (i + 1) / 32f * Mathf.PI * 2;
                Vector3 A = new Vector3(Mathf.Cos(a0), 0, Mathf.Sin(a0)), B = new Vector3(Mathf.Cos(a1), 0, Mathf.Sin(a1));
                h.Dortgen(A * 9f, B * 9f, B * 10.5f, A * 10.5f);
            }
            h.Nesne("halka", g, Malzeme.Isik(new Color(1f, 0.75f, 0.2f), 2f)).GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            return g;
        }
    }
}
