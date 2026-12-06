using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Karşı ve aynı yön trafiği. Akıcı: yol ekseni Catmull-Rom, yön teğetten, yükseklik ve dönüş birkaç karede yumuşar.
    /// Öndekine girmez (en az 4 m + hızla orantılı ara), tıra girmez (tır şeridi kapatıyorsa durup bekler).</summary>
    public class Trafik
    {
        public class Arac
        {
            public Transform T;
            public float S, Hiz, Hedef, Hedef0Deger, Uzun, Gen;
            public float Kenar, KenarV; public bool YolVer, Dur;  // karşıdan gelirken tıra yol verme (sağa çekilme, gerekirse durma)
            public int Yon;      // +1 liman→saha, -1 karşı
            public bool Aktif;
            public Vector3 Poz; public float Aci;
            public List<Transform> Tekerler = new List<Transform>();
            public bool Icinde(Vector3 p, float pay)
            {
                Vector3 d = p - Poz; d.y = 0;
                float c = Mathf.Cos(Aci), s = Mathf.Sin(Aci);
                // ileri (s,c), sağ (c,-s)
                float lz = d.x * s + d.z * c, lx = d.x * c - d.z * s;
                return Mathf.Abs(lz) < Uzun / 2 + pay && Mathf.Abs(lx) < Gen / 2 + pay && p.y < Poz.y + 3.5f;
            }
        }

        public readonly List<Arac> Araclar = new List<Arac>();
        readonly Dunya d;
        readonly System.Random r = new System.Random(1923);
        readonly Transform kok;

        public Trafik(Dunya d, Transform ust, int sayi)
        {
            this.d = d;
            kok = new GameObject("Trafik").transform; kok.SetParent(ust, false);
            for (int i = 0; i < sayi; i++) Araclar.Add(Yap(i));
        }

        float R() => (float)r.NextDouble();

        Arac Yap(int i)
        {
            var a = new Arac();
            int tur = i % 5;   // 0-2 binek, 3 hafif ticari, 4 kamyon
            Color[] renkler = { Malzeme.Hex("#e9ecef"), Malzeme.Hex("#2b2f33"), Malzeme.Hex("#8a1c1c"), Malzeme.Hex("#1f4e8c"), Malzeme.Hex("#a7adb3"), Malzeme.Hex("#d9d2c0"), Malzeme.Hex("#2f5d3a") };
            var boya = Malzeme.Boya(renkler[i % renkler.Length], 0.78f, 0.25f);
            var cam = Malzeme.Boya(Malzeme.Hex("#1a2530"), 0.95f, 0.2f);
            var koyu = Malzeme.Boya(Malzeme.Hex("#202325"), 0.3f);
            var lastik = Malzeme.Boya(Malzeme.Hex("#141516"), 0.12f);
            var far = Malzeme.Isik(new Color(1f, 0.96f, 0.86f), 2f);
            var stop = Malzeme.Isik(new Color(0.85f, 0.06f, 0.04f), 1.5f);
            a.T = new GameObject("araç" + i).transform; a.T.SetParent(kok, false);
            var g = new MeshYapici(); var c = new MeshYapici(); var k = new MeshYapici(); var f = new MeshYapici(); var st = new MeshYapici();
            float L, W, tz;
            if (tur <= 2)
            {
                L = 4.5f; W = 1.8f;
                g.Kutu(new Vector3(0, 0.62f, 0), new Vector3(W, 0.62f, L));
                g.Kutu(new Vector3(0, 1.18f, -0.25f), new Vector3(W - 0.12f, 0.5f, 2.3f));
                c.Kutu(new Vector3(0, 1.18f, -0.25f), new Vector3(W - 0.1f, 0.42f, 2.0f));
                c.Kutu(new Vector3(0, 1.15f, 0.95f), new Vector3(W - 0.2f, 0.35f, 0.08f));
                tz = 1.45f;
            }
            else if (tur == 3)
            {
                L = 5.2f; W = 2.0f;
                g.Kutu(new Vector3(0, 1.25f, -0.35f), new Vector3(W, 1.9f, 4.3f));
                g.Kutu(new Vector3(0, 0.75f, 2.1f), new Vector3(W, 0.8f, 1.0f));
                c.Kutu(new Vector3(0, 1.65f, 1.78f), new Vector3(W - 0.15f, 0.6f, 0.08f));
                c.Kutu(new Vector3(0, 1.65f, 1.1f), new Vector3(W + 0.01f, 0.5f, 0.9f));
                tz = 1.7f;
            }
            else
            {
                L = 9.5f; W = 2.45f;
                g.Kutu(new Vector3(0, 1.9f, 3.6f), new Vector3(W, 2.0f, 2.1f));
                k.Kutu(new Vector3(0, 2.0f, -1.2f), new Vector3(W, 2.6f, 7.0f));
                k.Kutu(new Vector3(0, 0.75f, 0), new Vector3(1.0f, 0.35f, 9f));
                c.Kutu(new Vector3(0, 2.35f, 4.66f), new Vector3(W - 0.2f, 0.85f, 0.06f));
                tz = 3.3f;
            }
            a.Uzun = L; a.Gen = W;
            f.Kutu(new Vector3(W * 0.33f, 0.68f, L / 2 + 0.01f), new Vector3(0.35f, 0.14f, 0.03f));
            f.Kutu(new Vector3(-W * 0.33f, 0.68f, L / 2 + 0.01f), new Vector3(0.35f, 0.14f, 0.03f));
            st.Kutu(new Vector3(W * 0.38f, 0.8f, -L / 2 - 0.01f), new Vector3(0.3f, 0.14f, 0.03f));
            st.Kutu(new Vector3(-W * 0.38f, 0.8f, -L / 2 - 0.01f), new Vector3(0.3f, 0.14f, 0.03f));
            k.Kutu(new Vector3(0, 0.45f, L / 2 + 0.05f), new Vector3(W, 0.22f, 0.1f));
            k.Kutu(new Vector3(0, 0.45f, -L / 2 - 0.05f), new Vector3(W, 0.22f, 0.1f));
            g.Nesne("gövde", a.T, boya); c.Nesne("cam", a.T, cam); k.Nesne("koyu", a.T, tur == 4 ? Malzeme.Boya(Malzeme.Hex("#d9dcdf"), 0.4f) : koyu);
            f.Nesne("far", a.T, far); st.Nesne("stop", a.T, stop);
            float tr = tur == 4 ? 0.5f : 0.34f;
            foreach (float z in new[] { tz, -tz })
                foreach (float x in new[] { W / 2 - 0.12f, -W / 2 + 0.12f })
                {
                    var t = new GameObject("teker").transform; t.SetParent(a.T, false); t.localPosition = new Vector3(x, tr, z);
                    var m = new MeshYapici(); m.Teker(Vector3.zero, tr, 0.24f, 14); m.Nesne("l", t, lastik);
                    a.Tekerler.Add(t);
                }
            a.T.gameObject.SetActive(false);
            return a;
        }

        /// <summary>tırın çevresinde araçları yerleştir/yürüt</summary>
        public void Adim(float dt, Tir tir, float tirS)
        {
            foreach (var a in Araclar)
            {
                if (!a.Aktif || Mathf.Abs(a.S - tirS) > 1700f) Dogur(a, tirS, tir);
                if (!a.Aktif) continue;
                int i = d.Yol.Parca(a.S, out _);
                float sinir = d.HizSiniri(i) / 3.6f;
                a.Hedef = Mathf.Min(a.Hedef0Deger, sinir * (a.Uzun > 8 ? 0.9f : 1.02f));
                // öndeki araç
                float bos = 1e9f;
                foreach (var b in Araclar)
                {
                    if (b == a || !b.Aktif || b.Yon != a.Yon) continue;
                    float ara = (b.S - a.S) * a.Yon;
                    if (ara > 0 && ara < bos) bos = ara - (a.Uzun + b.Uzun) / 2;
                }
                // tır: şeridi kapatıyorsa önündeki engel
                float tirAra = TirEngeli(a, tir);
                bos = Mathf.Min(bos, tirAra);
                float guvenli = 4f + a.Hiz * 1.6f;
                float hedef = a.Hedef;
                if (bos < guvenli + 25f) hedef = Mathf.Min(hedef, Mathf.Max(0, (bos - 4f) / 1.6f));
                if (bos < 4.5f) hedef = 0;
                /* karşıdan gelen araç tıra yol verir (web 1.3.1): 170 m'den sağa çekilir, yavaşlar; arada viraj varsa ya da 130 m'ye girince
                   bankete çekilip durur, tır geçince yoluna devam eder. Sağa çekilme ileri hızla sınırlı (durmuş araç yana kaymaz). */
                if (a.Yon < 0)
                {
                    float onde = a.S - tirS;
                    if (onde > 0 && onde < 170f)
                    {
                        if (!a.YolVer) { a.YolVer = true; a.Dur = Vector3.Angle(d.Yol.Yon(tirS), d.Yol.Yon(a.S)) > 18f || Vector3.Angle(d.Yol.Yon(tirS), d.Yol.Yon((tirS + a.S) * 0.5f)) > 12f; }
                        hedef = Mathf.Min(hedef, a.Hedef * 0.45f);
                        if (onde < 130f && (a.Dur || onde < 45f)) hedef = a.Kenar < 1.6f ? Mathf.Min(hedef, 2.5f) : 0;
                    }
                    else if (onde < -25f) { a.YolVer = false; a.Dur = false; }
                }
                {
                    float hedefKenar = a.YolVer ? 1.9f : 0f, sinirV = Mathf.Min(2.5f, 0.3f * a.Hiz);
                    float istek = Mathf.Clamp((hedefKenar - a.Kenar) * 0.8f, -sinirV, sinirV);
                    a.KenarV = Mathf.MoveTowards(a.KenarV, istek, 1.2f * dt);
                    a.KenarV = Mathf.Clamp(a.KenarV, -sinirV, sinirV);
                    a.Kenar = Mathf.Clamp(a.Kenar + a.KenarV * dt, 0, 1.9f);
                }
                float ivme = hedef > a.Hiz ? 1.6f : 6f;
                a.Hiz = Mathf.MoveTowards(a.Hiz, hedef, ivme * dt);
                a.S += a.Yon * a.Hiz * dt;
                if (a.S < 30 || a.S > d.Yol.L - 30) { a.Aktif = false; a.T.gameObject.SetActive(false); continue; }
                Koy(a, dt);
            }
        }

        float TirEngeli(Arac a, Tir tir)
        {
            // tırın gövdesindeki birkaç noktayı aracın şerit ekseninde sına
            float en = 1e9f;
            for (float ileri = 2f; ileri < 60f; ileri += 2f)
            {
                float s = a.S + a.Yon * (a.Uzun / 2 + ileri);
                Vector3 p = d.Yol.SeritNokta(s, a.Yon);
                Vector3 r = Yol.Sag(d.Yol.Yon(s));
                bool dolu = tir.Kaplar(p, 0.3f) || tir.Kaplar(p + r * 0.8f, 0.2f) || tir.Kaplar(p - r * 0.8f, 0.2f);
                if (dolu) { en = ileri; break; }
            }
            return en;
        }

        void Dogur(Arac a, float tirS, Tir tir)
        {
            for (int deneme = 0; deneme < 6; deneme++)
            {
                int yon = R() < 0.6f ? -1 : 1;
                float s;
                if (yon < 0) s = tirS + 500f + R() * 1100f;              // karşıdan gelir
                else s = tirS + (R() < 0.7f ? 250f + R() * 1200f : -(600f + R() * 600f));
                if (s < 120 || s > d.Yol.L - 150) continue;
                if (d.Yol.S.Length == 0) continue;
                bool yakin = false;
                foreach (var b in Araclar) if (b != a && b.Aktif && b.Yon == yon && Mathf.Abs(b.S - s) < 45f) yakin = true;
                if (yakin) continue;
                if (Mathf.Abs(s - tirS) < 150f) continue;
                a.S = s; a.Yon = yon; a.Aktif = true; a.Kenar = a.KenarV = 0; a.YolVer = a.Dur = false;
                int i = d.Yol.Parca(s, out _);
                a.Hiz = d.HizSiniri(i) / 3.6f * 0.9f;
                a.Hedef0Deger = (a.Uzun > 8 ? 62f : 68f + R() * 18f) / 3.6f;
                a.T.gameObject.SetActive(true);
                a.Poz = Vector3.zero;
                Koy(a, 0);
                return;
            }
            a.Aktif = false; a.T.gameObject.SetActive(false);
        }

        void Koy(Arac a, float dt)
        {
            Vector3 p = d.Yol.SeritNokta(a.S, a.Yon);
            Vector3 f = d.Yol.Yon(a.S) * a.Yon;
            if (a.Kenar > 0.01f) p += Yol.Sag(f) * a.Kenar;
            float aci = Mathf.Atan2(f.x, f.z);
            // eğim: önde ve arkada yol yüksekliği
            Vector3 on = d.Yol.Nokta(a.S + a.Yon * a.Uzun * 0.4f), ar = d.Yol.Nokta(a.S - a.Yon * a.Uzun * 0.4f);
            float y = (on.y + ar.y) * 0.5f + 0.06f;
            float egim = -Mathf.Atan2(on.y - ar.y, a.Uzun * 0.8f) * Mathf.Rad2Deg;
            if (dt > 0 && a.Poz != Vector3.zero)
            {
                float k = Mathf.Min(1, dt * 10);
                p.y = Mathf.Lerp(a.Poz.y, y, k);
                aci = Mathf.LerpAngle(a.Aci * Mathf.Rad2Deg, aci * Mathf.Rad2Deg, Mathf.Min(1, dt * 14)) * Mathf.Deg2Rad;
            }
            else p.y = y;
            a.Poz = p; a.Aci = aci;
            a.T.SetPositionAndRotation(p, Quaternion.Euler(egim, aci * Mathf.Rad2Deg, 0));
            foreach (var t in a.Tekerler) t.Rotate(a.Hiz * dt / 0.34f * Mathf.Rad2Deg, 0, 0, Space.Self);
        }
    }

}
