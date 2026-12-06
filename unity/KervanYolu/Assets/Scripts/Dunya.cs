using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Akan dünya: 320 m'lik arazi karoları tırın çevresinde kurulur (karede en çok 2), uzaktakiler silinir.
    /// Her karo kendi ağaçlarını ve gerçek bina dokusunu (OSM) taşır. Yol, liman ve saha baştan kurulur.</summary>
    public class Dunya
    {
        public const float TS = 320f, SG = 10f;
        const int NQ = (int)(TS / SG) + 1;
        public readonly BolgeVeri V;
        public readonly Yol Yol;
        public readonly Arazi Arazi;
        public readonly Engeller Engel = new Engeller();
        public readonly Transform Kok;
        readonly Dictionary<long, GameObject> karolar = new Dictionary<long, GameObject>();
        readonly Dictionary<long, List<int>> karoBina = new Dictionary<long, List<int>>();
        readonly HashSet<long> dolu = new HashSet<long>();
        readonly List<(GameObject go, Vector3 m)> yolParca = new List<(GameObject, Vector3)>();
        Material zeminMat, bitkiMat, cepheMat, duzMat, suMat, yolMat;
        readonly Color g1, g2, kuru, kaya, kum, toprak, beton, cakil, sualti, yuksek;
        public float Yaricap = 1500f;
        public readonly List<Transform> Rotorlar = new List<Transform>();
        readonly List<float> rotorHiz = new List<float>();
        static readonly string[] RENK = { "#f1e6cf", "#efe2c8", "#f4efe6", "#e9d3b5", "#f0d9c4", "#e7e0d2", "#ddd3c0", "#f2e0cf", "#e8d9b8" };

        static long K(int a, int b) => ((long)a << 32) ^ (uint)b;
        static long DK(float x, float z) => K(Mathf.FloorToInt(x / 20f), Mathf.FloorToInt(z / 20f));

        public Dunya(BolgeVeri v, Transform kok)
        {
            V = v; Kok = kok;
            Yol = new Yol(v.yol);
            Arazi = new Arazi(v, Yol);
            g1 = Malzeme.Hex("#8fa04c"); g2 = Malzeme.Hex("#6c8838"); kuru = Malzeme.Hex("#c9b46a"); kaya = Malzeme.Hex("#8a8070");
            kum = Malzeme.Hex("#d6c597"); toprak = Malzeme.Hex("#97805c"); beton = Malzeme.Hex("#9a9890"); cakil = Malzeme.Hex("#a39883");
            sualti = Malzeme.Hex("#5d6b5a"); yuksek = Malzeme.Hex("#8a8a6a");
            zeminMat = Malzeme.Zemin(Malzeme.Cimen(), 0.03f);
            zeminMat.SetTextureScale("_BaseMap", Vector2.one);
            bitkiMat = Malzeme.Zemin(Malzeme.Beyaz(), 0.02f);
            cepheMat = Malzeme.Zemin(Malzeme.Cephe(), 0.08f);
            duzMat = Malzeme.Zemin(Malzeme.Beyaz(), 0.08f);
            yolMat = Malzeme.Zemin(Malzeme.Asfalt(), 0.18f);
            suMat = Malzeme.Su();
            BinalariDagit();
            YolKur();
            TurbinleriKur();
            CamileriKur();
        }

        // ---------------- yol ----------------
        void YolKur()
        {
            var kok = new GameObject("Yol").transform; kok.SetParent(Kok, false);
            int PARCA = 60;
            for (int i0 = 0; i0 < Yol.N - 1; i0 += PARCA)
            {
                int i1 = Mathf.Min(Yol.N - 1, i0 + PARCA);
                var my = new MeshYapici();
                int onceki = -1;
                for (int i = i0; i <= i1; i++)
                {
                    Vector3 p = Yol.P[i];
                    Vector3 f = Yol.Duz(Yol.P[Mathf.Min(Yol.N - 1, i + 1)] - Yol.P[Mathf.Max(0, i - 1)]).normalized;
                    Vector3 r = Yol.Sag(f);
                    float v = Yol.S[i] / 12f;
                    Vector3 y = Vector3.up * 0.06f;
                    // etek (kenardan aşağı), asfalt, etek
                    int a = my.Nokta(p - r * (Yol.YolYari + 0.7f) + Vector3.down * 1.4f, Vector3.up, new Vector2(0.0f, v));
                    int b = my.Nokta(p - r * Yol.YolYari + y, Vector3.up, new Vector2(0.0f, v));
                    int c = my.Nokta(p + r * Yol.YolYari + y, Vector3.up, new Vector2(1f, v));
                    int d = my.Nokta(p + r * (Yol.YolYari + 0.7f) + Vector3.down * 1.4f, Vector3.up, new Vector2(1f, v));
                    if (onceki >= 0)
                    {
                        int pa = onceki, pb = onceki + 1, pc = onceki + 2, pd = onceki + 3;
                        // ileri +z, sağ +x: üstten bakınca saat yönü (pb, b, c, pc)
                        my.Ucgen(pb, b, c); my.Ucgen(pb, c, pc);
                        my.Ucgen(pa, a, b); my.Ucgen(pa, b, pb);
                        my.Ucgen(pc, c, d); my.Ucgen(pc, d, pd);
                    }
                    onceki = a;
                }
                var go = my.Nesne("yol" + i0, kok, yolMat);
                go.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                // yol kenarı: reflektörlü direkler (her 50 m, iki yan)
                var dir = new MeshYapici(2);
                float sa = Mathf.Ceil(Mathf.Max(30, Yol.S[i0]) / 50f) * 50f;
                for (float s = sa; s < Yol.S[i1] && s < Yol.L - 60; s += 50f)
                {
                    int i = Yol.Parca(s, out _);
                    if (Arazi.AvluMaske(Yol.P[i].x, Yol.P[i].z) > 0.01f) continue;
                    Vector3 p = Yol.Nokta(s), f = Yol.Yon(s), r = Yol.Sag(f);
                    foreach (int yan in new[] { -1, 1 })
                    {
                        Vector3 q = p + r * yan * (Yol.YolYari + 0.9f);
                        q.y = Arazi.H(q.x, q.z);
                        dir.Alt = 0; dir.Renk = Color.white;
                        dir.M = Matrix4x4.TRS(q, Quaternion.LookRotation(f), Vector3.one);
                        dir.Kutu(new Vector3(0, 0.55f, 0), new Vector3(0.12f, 1.1f, 0.12f));
                        dir.Renk = new Color(0.1f, 0.1f, 0.1f);
                        dir.Kutu(new Vector3(0, 0.9f, 0), new Vector3(0.125f, 0.18f, 0.125f));
                        dir.Alt = 1; dir.Renk = yan > 0 ? new Color(1f, 0.45f, 0.1f) : Color.white;
                        dir.Kutu(new Vector3(0, 0.9f, -0.065f), new Vector3(0.06f, 0.1f, 0.01f));
                    }
                }
                if (dir.Sayi > 0)
                {
                    var dg = dir.Nesne("direkler", go.transform, duzMat, Malzeme.Isik(new Color(1f, 0.6f, 0.25f), 1.2f));
                    dg.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                }
                yolParca.Add((go, Yol.P[(i0 + i1) / 2]));
            }
        }

        public int HizSiniri(int i)
        {
            float s = Yol.S[Mathf.Clamp(i, 0, Yol.N - 1)];
            if (s < 260) return 20;
            if (s > Yol.L - 320) return 30;
            return V.kent[Mathf.Clamp(i, 0, V.kent.Length - 1)] == 1 ? 50 : 70;
        }

        // ---------------- binalar (gerçek OSM dokusu) ----------------
        void BinalariDagit()
        {
            int n = V.bina.Length / 8;
            for (int q = 0; q < n; q++)
            {
                float x = V.bina[q * 8], z = V.bina[q * 8 + 1];
                long k = K(Mathf.FloorToInt(x / TS), Mathf.FloorToInt(z / TS));
                if (!karoBina.TryGetValue(k, out var l)) karoBina[k] = l = new List<int>();
                l.Add(q);
                dolu.Add(DK(x, z));
                float w = V.bina[q * 8 + 2], d = V.bina[q * 8 + 3], h = V.bina[q * 8 + 4], a = V.bina[q * 8 + 5];
                float y = Arazi.H(x, z);
                Engel.Ekle(x, z, w, d, a, y - 2f, y + h + 3f, "bina");
            }
        }

        float[] Taban(float x, float z, float w, float d, float aci)
        {
            float r = aci * Mathf.Deg2Rad, c = Mathf.Cos(r), s = Mathf.Sin(r);
            float lo = 1e9f, hi = -1e9f;
            for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++)
                {
                    float lx = a * w * 0.5f, lz = b * d * 0.5f;
                    float h = Arazi.H(x + lx * c + lz * s, z - lx * s + lz * c);
                    lo = Mathf.Min(lo, h); hi = Mathf.Max(hi, h);
                }
            return new[] { lo, hi };
        }

        void BinaKur(MeshYapici my, int q)
        {
            float x = V.bina[q * 8], z = V.bina[q * 8 + 1], w = V.bina[q * 8 + 2], d = V.bina[q * 8 + 3], h = V.bina[q * 8 + 4], a = V.bina[q * 8 + 5];
            int kat = (int)V.bina[q * 8 + 6], ri = (int)V.bina[q * 8 + 7];
            var t = Taban(x, z, w, d, a);
            float y0 = t[1] + 0.02f;
            my.M = Matrix4x4.TRS(new Vector3(x, 0, z), Quaternion.Euler(0, a, 0), Vector3.one);
            bool sanayi = kat == 0;
            Color renk = sanayi ? Malzeme.Hex("#c9ccc8") : Malzeme.Hex(RENK[Mathf.Clamp(ri, 0, RENK.Length - 1)]);
            // kaide (temel): en alçak köşenin 0,8 m altından
            my.Alt = 1; my.Renk = Malzeme.Hex("#8d857a");
            float k0 = t[0] - 0.8f, k1 = y0 + 0.14f;
            my.Kutu(new Vector3(0, (k0 + k1) / 2, 0), new Vector3(w * 1.01f, k1 - k0, d * 1.01f));
            // duvarlar: cephe dokusu (kat başına 3 m, pencere aralığı 4 m)
            my.Alt = 0; my.Renk = renk;
            float hw = w / 2, hd = d / 2, top = y0 + h;
            float katlar = sanayi ? 1 : Mathf.Max(1, kat);
            Vector2 U(float u, float v) => sanayi ? new Vector2(0.06f + u * 0.0001f, 0.9f) : new Vector2(u, v);
            void Duvar(Vector3 p0, Vector3 p1)
            {
                float L = (p1 - p0).magnitude; float u = Mathf.Max(1, Mathf.Round(L / 4f));
                my.Dortgen(p0 + Vector3.up * y0, p0 + Vector3.up * top, p1 + Vector3.up * top, p1 + Vector3.up * y0,
                    U(0, 0), U(0, katlar), U(u, katlar), U(u, 0));
            }
            Vector3 c00 = new Vector3(-hw, 0, -hd), c10 = new Vector3(hw, 0, -hd), c11 = new Vector3(hw, 0, hd), c01 = new Vector3(-hw, 0, hd);
            Duvar(c00, c10); Duvar(c10, c11); Duvar(c11, c01); Duvar(c01, c00);
            // dam
            my.Alt = 1;
            if (kat == 1 || kat == 2)
            {
                my.Renk = Color.Lerp(Malzeme.Hex("#a4492f"), Malzeme.Hex("#c0623d"), (q * 37 % 10) / 10f);
                my.Piramit(new Vector3(0, top, 0), w * 1.08f, d * 1.08f, 1.6f + Mathf.Min(w, d) * 0.12f);
            }
            else
            {
                my.Renk = sanayi ? Malzeme.Hex("#8f9497") : Malzeme.Hex("#b9b2a6");
                my.Dortgen(new Vector3(-hw, top, -hd), new Vector3(-hw, top, hd), new Vector3(hw, top, hd), new Vector3(hw, top, -hd));
                if (!sanayi)
                {
                    my.Renk = Color.Lerp(renk, Color.gray, 0.25f);
                    my.Kutu(new Vector3(0, top + 0.4f, -hd + 0.1f), new Vector3(w, 0.8f, 0.2f));
                    my.Kutu(new Vector3(0, top + 0.4f, hd - 0.1f), new Vector3(w, 0.8f, 0.2f));
                    my.Kutu(new Vector3(-hw + 0.1f, top + 0.4f, 0), new Vector3(0.2f, 0.8f, d));
                    my.Kutu(new Vector3(hw - 0.1f, top + 0.4f, 0), new Vector3(0.2f, 0.8f, d));
                }
            }
            my.M = Matrix4x4.identity;
        }

        void CamileriKur()
        {
            int n = V.cami.Length / 4;
            var tas = Malzeme.Boya(Malzeme.Hex("#ebe6dc"), 0.2f); var kur = Malzeme.Boya(Malzeme.Hex("#8d969c"), 0.55f, 0.3f);
            for (int q = 0; q < n; q++)
            {
                float x = V.cami[q * 4], z = V.cami[q * 4 + 1], r = V.cami[q * 4 + 2], a = V.cami[q * 4 + 3];
                float y = Arazi.H(x, z) - 0.4f;
                var g = new GameObject("cami").transform; g.SetParent(Kok, false);
                g.SetPositionAndRotation(new Vector3(x, y, z), Quaternion.Euler(0, a, 0));
                var m1 = new MeshYapici(); m1.Kutu(new Vector3(0, r * 0.55f, 0), new Vector3(r * 2, r * 1.1f, r * 2));
                var m2 = new MeshYapici(); m2.Kure(new Vector3(0, r * 1.1f, 0), Vector3.one * r * 0.78f, 18, 8, 1f);
                // minare: yoldan en uzak köşede
                Vector3 en = Vector3.zero; float ed = -1;
                foreach (var k in new[] { new Vector3(1, 0, 1), new Vector3(1, 0, -1), new Vector3(-1, 0, 1), new Vector3(-1, 0, -1) })
                {
                    Vector3 w = g.TransformPoint(k * r * 1.25f);
                    float dd = Yol.EnYakin(w.x, w.z, 120).d;
                    if (dd > ed) { ed = dd; en = k * r * 1.25f; }
                }
                if (ed >= 14)
                {
                    float mh = r * 3.2f;
                    m1.Silindir(en, 1.1f, 0.9f, mh, 10);
                    m1.Silindir(en + Vector3.up * mh * 0.78f, 1.5f, 1.5f, 0.6f, 10);
                    m2.Silindir(en + Vector3.up * mh, 0.95f, 0f, 3.5f, 10, false);
                }
                m1.Nesne("govde", g, tas).GetComponent<MeshRenderer>();
                m2.Nesne("kubbe", g, kur);
                Engel.Ekle(x, z, r * 2, r * 2, a, y - 2, y + r * 4, "cami");
            }
        }

        // ---------------- rüzgâr türbinleri ----------------
        public static GameObject Turbin(Transform ust, Vector3 p, float yon, float kule = 90f, float kanat = 56f, bool rotorlu = true)
        {
            var g = new GameObject("turbin").transform; g.SetParent(ust, false);
            g.SetPositionAndRotation(p, Quaternion.Euler(0, yon, 0));
            var beyaz = Malzeme.Boya(new Color(0.93f, 0.94f, 0.95f), 0.55f);
            var m = new MeshYapici();
            m.Silindir(Vector3.zero, 2.4f, 1.5f, kule, 20, false);
            m.Silindir(new Vector3(0, -2, 0), 9f, 9f, 2.3f, 20);           // temel
            m.Kutu(new Vector3(0, kule + 1.9f, -2.6f), new Vector3(3.8f, 3.8f, 11f));
            m.Nesne("kule", g, beyaz).GetComponent<MeshRenderer>();
            if (!rotorlu) return g.gameObject;
            var rot = new GameObject("rotor").transform; rot.SetParent(g, false); rot.localPosition = new Vector3(0, kule + 1.9f, 3.4f);
            var r = new MeshYapici();
            r.Kure(Vector3.zero, new Vector3(1.9f, 1.9f, 2.6f), 14, 8);
            for (int k = 0; k < 3; k++)
            {
                r.M = Matrix4x4.Rotate(Quaternion.Euler(0, 0, k * 120f));
                KanatAgi(r, kanat, 0.3f);
            }
            r.Nesne("kanatlar", rot, beyaz);
            return g.gameObject;
        }

        /// <summary>kanat: kökte silindir, sonra kanat profili, uca doğru incelir (y ekseni boyunca). kalin = kesit katsayısı</summary>
        public static void KanatAgi(MeshYapici m, float L, float bukum)
        {
            int n = 14, c = 10; int ilk = m.Sayi;
            for (int i = 0; i <= n; i++)
            {
                float t = i / (float)n;
                float y = 1.6f + t * L;
                float kok = Mathf.Lerp(2.6f, 0.15f, Mathf.Pow(t, 0.8f));
                float kord = t < 0.12f ? Mathf.Lerp(2.6f, 3.7f, t / 0.12f) : Mathf.Lerp(3.7f, 0.4f, Mathf.Pow((t - 0.12f) / 0.88f, 0.85f));
                float kal = t < 0.12f ? Mathf.Lerp(2.6f, 1.25f, t / 0.12f) : Mathf.Lerp(1.25f, 0.1f, Mathf.Pow((t - 0.12f) / 0.88f, 0.8f));
                if (t < 0.03f) { kord = kok; kal = kok; }
                float bk = bukum * (1 - t);
                for (int j = 0; j <= c; j++)
                {
                    float a = j / (float)c * Mathf.PI * 2;
                    float px = Mathf.Cos(a) * kord * 0.5f, pz = Mathf.Sin(a) * kal * 0.5f * (Mathf.Cos(a) > 0 ? 0.7f : 1f);
                    float rx = px * Mathf.Cos(bk) - pz * Mathf.Sin(bk), rz = px * Mathf.Sin(bk) + pz * Mathf.Cos(bk);
                    m.Nokta(new Vector3(rx + kord * 0.15f * (1 - t), y, rz), new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)), new Vector2(j / (float)c, t));
                }
            }
            for (int i = 0; i < n; i++)
                for (int j = 0; j < c; j++)
                {
                    int a = ilk + i * (c + 1) + j, b = a + c + 1;
                    m.Ucgen(a, b, a + 1); m.Ucgen(a + 1, b, b + 1);
                }
        }

        void TurbinleriKur()
        {
            var kok = new GameObject("Turbinler").transform; kok.SetParent(Kok, false);
            int n = V.turbin.Length / 2;
            var r = new System.Random(5);
            for (int q = 0; q < n; q++)
            {
                float x = V.turbin[q * 2], z = V.turbin[q * 2 + 1];
                float y = Arazi.H(x, z) - 0.5f;
                var g = Turbin(kok, new Vector3(x, y, z), 250f + (float)r.NextDouble() * 10f);
                Rotorlar.Add(g.transform.Find("rotor")); rotorHiz.Add(16f + (float)r.NextDouble() * 6f);
                Engel.Daire(x, z, 3f, y - 2, y + 200, "türbin");
            }
        }

        public void Dondur(float dt)
        {
            for (int i = 0; i < Rotorlar.Count; i++) if (Rotorlar[i]) Rotorlar[i].Rotate(0, 0, -(i < rotorHiz.Count ? rotorHiz[i] : 17f) * dt, Space.Self);
        }

        // ---------------- arazi karoları ----------------
        public void Adim(Vector3 p, int butce, float yaricap = 0)
        {
            float Yaricap = yaricap > 0 ? yaricap : this.Yaricap;
            int ci = Mathf.FloorToInt(p.x / TS), cj = Mathf.FloorToInt(p.z / TS);
            int n = Mathf.CeilToInt(Yaricap / TS) + 1;
            var aday = new List<(float, int, int)>();
            for (int a = ci - n; a <= ci + n; a++)
                for (int b = cj - n; b <= cj + n; b++)
                {
                    if (karolar.ContainsKey(K(a, b))) continue;
                    float d = Vector2.Distance(new Vector2((a + 0.5f) * TS, (b + 0.5f) * TS), new Vector2(p.x, p.z));
                    if (d < Yaricap) aday.Add((d, a, b));
                }
            aday.Sort((x, y) => x.Item1.CompareTo(y.Item1));
            // uzak yol parçaları gizlenir (sisin ötesinde gökyüzüne karışan şerit görünmesin)
            foreach (var yp in yolParca)
            {
                bool gor = Vector2.Distance(new Vector2(yp.m.x, yp.m.z), new Vector2(p.x, p.z)) < Yaricap + 200f;
                if (yp.go.activeSelf != gor) yp.go.SetActive(gor);
            }
            for (int q = 0; q < aday.Count && q < butce; q++) KaroKur(aday[q].Item2, aday[q].Item3);
            var sil = new List<long>();
            foreach (var kv in karolar)
            {
                int a = (int)(kv.Key >> 32), b = (int)(uint)kv.Key;
                float d = Vector2.Distance(new Vector2((a + 0.5f) * TS, (b + 0.5f) * TS), new Vector2(p.x, p.z));
                if (d > Yaricap + 500f) sil.Add(kv.Key);
            }
            foreach (var k in sil)
            {
                var go = karolar[k];
                foreach (var mf in go.GetComponentsInChildren<MeshFilter>()) Object.Destroy(mf.sharedMesh);
                Object.Destroy(go); karolar.Remove(k);
            }
        }

        public int KaroSayisi => karolar.Count;

        static float Hash(int x, int y)
        {
            unchecked
            {
                uint h = (uint)(x * 374761393 + y * 668265263);
                h = (h ^ (h >> 13)) * 1274126177u;
                return ((h ^ (h >> 16)) & 0xffffff) / 16777216f;
            }
        }

        void KaroKur(int ti, int tj)
        {
            var go = new GameObject($"karo {ti},{tj}");
            go.transform.SetParent(Kok, false);
            karolar[K(ti, tj)] = go;
            int E = NQ + 2;
            var H = new float[E * E]; var RD = new float[E * E];
            float x0 = ti * TS - SG, z0 = tj * TS - SG;
            for (int j = 0; j < E; j++)
                for (int i = 0; i < E; i++)
                {
                    H[j * E + i] = Arazi.H(x0 + i * SG, z0 + j * SG, out float rd);
                    RD[j * E + i] = rd;
                }
            var my = new MeshYapici();
            float lo = 1e9f;
            for (int j = 1; j <= NQ; j++)
                for (int i = 1; i <= NQ; i++)
                {
                    float x = x0 + i * SG, z = z0 + j * SG, h = H[j * E + i], rd = RD[j * E + i];
                    lo = Mathf.Min(lo, h);
                    float hx = H[j * E + i + 1] - H[j * E + i - 1], hz = H[(j + 1) * E + i] - H[(j - 1) * E + i];
                    Vector3 n = new Vector3(-hx, 2 * SG, -hz).normalized;
                    float egim = Mathf.Sqrt(hx * hx + hz * hz) / (2 * SG);
                    Color c = Color.Lerp(g1, g2, Mathf.PerlinNoise(x * 0.02f, z * 0.02f));
                    c = Color.Lerp(c, kuru, Mathf.Clamp(Mathf.PerlinNoise(x * 0.006f + 40, z * 0.006f) * 1.2f - 0.35f, 0, 0.7f));
                    c = Color.Lerp(c, yuksek, Arazi.SS(420, 760, h) * 0.35f);
                    c = Color.Lerp(c, kaya, Arazi.SS(0.45f, 0.85f, egim));
                    if (h < 2.8f) c = Color.Lerp(c, kum, Arazi.SS(2.8f, 0.6f, h));
                    if (h < -1.5f) c = sualti;
                    c = Color.Lerp(c, toprak, (1 - Arazi.SS(Yol.YolYari + 1.5f, 12f, rd)) * 0.75f);
                    c = Color.Lerp(c, beton, Arazi.SS(0.4f, 0.7f, Arazi.AvluMaske(x, z)));
                    c = Color.Lerp(c, cakil, Arazi.SS(0.3f, 0.8f, Arazi.SahaMaske(x, z)));
                    float vv = 0.92f + Hash(Mathf.RoundToInt(x / SG) * 7, Mathf.RoundToInt(z / SG) * 13) * 0.16f;
                    my.Renk = c * vv; my.Renk.a = 1;
                    my.Nokta(new Vector3(x, h, z), n, new Vector2(x / 7f, z / 7f));
                }
            for (int j = 0; j < NQ - 1; j++)
                for (int i = 0; i < NQ - 1; i++)
                {
                    int a = j * NQ + i, b = a + 1, c = a + NQ, d = c + 1;
                    // +z yukarı, +x sağ: üstten saat yönü a,c,d / a,d,b
                    my.Ucgen(a, c, d); my.Ucgen(a, d, b);
                }
            var zg = my.Nesne("zemin", go.transform, zeminMat);
            zg.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            if (lo < 0.6f)
            {
                var su = new MeshYapici();
                float X0 = ti * TS, Z0 = tj * TS;
                su.Dortgen(new Vector3(X0, 0, Z0), new Vector3(X0, 0, Z0 + TS), new Vector3(X0 + TS, 0, Z0 + TS), new Vector3(X0 + TS, 0, Z0),
                    new Vector2(0, 0), new Vector2(0, 1), new Vector2(1, 1), new Vector2(1, 0));
                var sg = su.Nesne("su", go.transform, suMat);
                sg.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            }
            // yapılar
            if (karoBina.TryGetValue(K(ti, tj), out var liste))
            {
                var by = new MeshYapici(2);
                foreach (int q in liste) BinaKur(by, q);
                by.Nesne("yapilar", go.transform, cepheMat, duzMat);
            }
            AgaclariKur(go.transform, ti, tj);
        }

        void AgaclariKur(Transform ust, int ti, int tj)
        {
            var my = new MeshYapici();
            int N = 70;
            for (int q = 0; q < N * 3 && my.Sayi < 60000; q++)
            {
                float x = ti * TS + Hash(ti * 131 + q, tj * 71) * TS, z = tj * TS + Hash(tj * 97 + q * 3, ti * 53 + q) * TS;
                float yog = Mathf.PerlinNoise(x * 0.004f + 11, z * 0.004f + 3);
                if (yog < 0.42f) continue;
                if (Hash(q * 7 + ti, q * 11 + tj) > (yog - 0.35f) * 1.6f) continue;
                float h = Arazi.H(x, z, out float rd);
                if (h < 3.5f || rd < 13f) continue;
                if (Arazi.AvluMaske(x, z) > 0.01f || Arazi.SahaMaske(x, z) > 0.01f) continue;
                if (Vector2.Distance(new Vector2(x, z), new Vector2(Arazi.Saha.x, Arazi.Saha.z)) < 160) continue;
                if (dolu.Contains(DK(x, z)) || dolu.Contains(DK(x + 12, z)) || dolu.Contains(DK(x - 12, z)) || dolu.Contains(DK(x, z + 12)) || dolu.Contains(DK(x, z - 12))) continue;
                if (Arazi.Dogal(x, z) < 2f) continue;
                float s = 0.75f + Hash(q, ti + tj) * 0.7f;
                bool cam = h > 280 ? Hash(q, 3) < 0.8f : Hash(q, 5) < 0.35f;
                my.M = Matrix4x4.TRS(new Vector3(x, h - 0.2f, z), Quaternion.Euler(0, Hash(q, 9) * 360, 0), Vector3.one * s);
                my.Renk = Malzeme.Hex("#5a4128");
                my.Silindir(Vector3.zero, 0.3f, 0.2f, cam ? 3.2f : 2.6f, 6, false);
                if (cam)
                {
                    my.Renk = Color.HSVToRGB(0.30f + Hash(q, 1) * 0.05f, 0.55f, 0.28f + Hash(q, 2) * 0.08f);
                    my.Silindir(new Vector3(0, 2.2f, 0), 2.6f, 0f, 4.2f, 8, false);
                    my.Renk *= 1.15f; my.Renk.a = 1;
                    my.Silindir(new Vector3(0, 4.6f, 0), 2.0f, 0f, 3.6f, 8, false);
                }
                else
                {
                    my.Renk = Color.HSVToRGB(0.21f + Hash(q, 1) * 0.07f, 0.55f, 0.3f + Hash(q, 2) * 0.1f);
                    my.Kure(new Vector3(0, 4.2f, 0), new Vector3(2.6f, 2.3f, 2.6f), 9, 6);
                    my.Kure(new Vector3(0.9f, 3.6f, 0.5f), new Vector3(1.7f, 1.5f, 1.7f), 7, 5);
                }
            }
            if (my.Sayi == 0) return;
            my.Nesne("agaclar", ust, bitkiMat);
        }

        public bool BinaHucresi(float x, float z) => dolu.Contains(DK(x, z));
    }
}
