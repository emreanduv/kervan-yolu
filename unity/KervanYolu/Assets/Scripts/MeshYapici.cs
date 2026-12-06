using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace KervanYolu
{
    /// <summary>Kodla ağ (mesh) kurma: kutu, silindir, koni, küre, dört kenar; tepe rengi ve UV; birden çok alt ağ.</summary>
    public class MeshYapici
    {
        public readonly List<Vector3> V = new List<Vector3>(1024);
        public readonly List<Vector3> Nr = new List<Vector3>(1024);
        public readonly List<Color32> C = new List<Color32>(1024);
        public readonly List<Vector2> U = new List<Vector2>(1024);
        public readonly List<List<int>> T = new List<List<int>>();
        public Matrix4x4 M = Matrix4x4.identity;
        public int Alt = 0;
        public Color Renk = Color.white;

        public MeshYapici(int altAg = 1) { for (int i = 0; i < altAg; i++) T.Add(new List<int>()); }
        public int Sayi => V.Count;
        public void Temizle() { V.Clear(); Nr.Clear(); C.Clear(); U.Clear(); foreach (var t in T) t.Clear(); }

        public int Nokta(Vector3 p, Vector3 n, Vector2 uv)
        {
            V.Add(M.MultiplyPoint3x4(p));
            Nr.Add(M.MultiplyVector(n).normalized);
            C.Add(Renk); U.Add(uv);
            return V.Count - 1;
        }
        public void Ucgen(int a, int b, int c) { var t = T[Alt]; t.Add(a); t.Add(b); t.Add(c); }

        /// <summary>a,b,c,d saat yönünde (önden bakınca) dörtgen</summary>
        public void Dortgen(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector2 ua, Vector2 ub, Vector2 uc, Vector2 ud)
        {
            Vector3 n = Vector3.Cross(b - a, d - a).normalized;
            int i0 = Nokta(a, n, ua), i1 = Nokta(b, n, ub), i2 = Nokta(c, n, uc), i3 = Nokta(d, n, ud);
            Ucgen(i0, i1, i2); Ucgen(i0, i2, i3);
        }
        public void Dortgen(Vector3 a, Vector3 b, Vector3 c, Vector3 d)
            => Dortgen(a, b, c, d, new Vector2(0, 0), new Vector2(0, 1), new Vector2(1, 1), new Vector2(1, 0));

        /// <summary>merkez ve boyutlu kutu (yerel); uvOlcek: dünya metre başına UV (0 = 0..1)</summary>
        public void Kutu(Vector3 m, Vector3 b, float uvOlcek = 0f, bool alt = false)
        {
            Vector3 h = b * 0.5f;
            Vector3[] k = {
                m + new Vector3(-h.x,-h.y,-h.z), m + new Vector3(h.x,-h.y,-h.z), m + new Vector3(h.x,h.y,-h.z), m + new Vector3(-h.x,h.y,-h.z),
                m + new Vector3(-h.x,-h.y,h.z), m + new Vector3(h.x,-h.y,h.z), m + new Vector3(h.x,h.y,h.z), m + new Vector3(-h.x,h.y,h.z) };
            float ux = uvOlcek > 0 ? b.x * uvOlcek : 1, uy = uvOlcek > 0 ? b.y * uvOlcek : 1, uz = uvOlcek > 0 ? b.z * uvOlcek : 1;
            // ön (-z), arka (+z), sol (-x), sağ (+x), üst, alt
            Dortgen(k[0], k[3], k[2], k[1], new Vector2(0, 0), new Vector2(0, uy), new Vector2(ux, uy), new Vector2(ux, 0));
            Dortgen(k[5], k[6], k[7], k[4], new Vector2(0, 0), new Vector2(0, uy), new Vector2(ux, uy), new Vector2(ux, 0));
            Dortgen(k[4], k[7], k[3], k[0], new Vector2(0, 0), new Vector2(0, uy), new Vector2(uz, uy), new Vector2(uz, 0));
            Dortgen(k[1], k[2], k[6], k[5], new Vector2(0, 0), new Vector2(0, uy), new Vector2(uz, uy), new Vector2(uz, 0));
            Dortgen(k[3], k[7], k[6], k[2], new Vector2(0, 0), new Vector2(0, uz), new Vector2(ux, uz), new Vector2(ux, 0));
            if (alt) Dortgen(k[4], k[0], k[1], k[5]);
        }

        /// <summary>y ekseni boyunca silindir/koni gövdesi (r0 altta, r1 üstte)</summary>
        public void Silindir(Vector3 taban, float r0, float r1, float h, int n = 12, bool kapak = true, float uvU = 1f)
        {
            int ilk = V.Count;
            float egim = (r0 - r1) / Mathf.Max(h, 1e-4f);
            for (int i = 0; i <= n; i++)
            {
                float a = i / (float)n * Mathf.PI * 2; float c = Mathf.Cos(a), s = Mathf.Sin(a);
                Vector3 nn = new Vector3(c, egim, s).normalized;
                Nokta(taban + new Vector3(c * r0, 0, s * r0), nn, new Vector2(i / (float)n * uvU, 0));
                Nokta(taban + new Vector3(c * r1, h, s * r1), nn, new Vector2(i / (float)n * uvU, 1));
            }
            for (int i = 0; i < n; i++)
            {
                int a = ilk + i * 2;
                Ucgen(a, a + 1, a + 3); Ucgen(a, a + 3, a + 2);
            }
            if (kapak && r1 > 0.001f)
            {
                int m = Nokta(taban + Vector3.up * h, Vector3.up, new Vector2(0.5f, 0.5f));
                int b0 = V.Count;
                for (int i = 0; i <= n; i++) { float a = i / (float)n * Mathf.PI * 2; Nokta(taban + new Vector3(Mathf.Cos(a) * r1, h, Mathf.Sin(a) * r1), Vector3.up, new Vector2(0.5f, 0.5f)); }
                for (int i = 0; i < n; i++) Ucgen(m, b0 + i + 1, b0 + i);
            }
        }

        /// <summary>kenarları yuvarlatılmış kutu: x-y kesiti yuvarlak köşeli dikdörtgen, z boyunca uzatılır, iki ucu kapalı.
        /// egim: üst ön kenarın geri çekilmesi (kabin ön camı gibi), metre</summary>
        public void YuvarlakKutu(Vector3 m, Vector3 b, float r, int seg = 4, float egim = 0f)
        {
            r = Mathf.Min(r, Mathf.Min(b.x, b.y) * 0.49f);
            var kesit = new List<Vector2>(); var nk = new List<Vector2>();
            float hx = b.x / 2 - r, hy = b.y / 2 - r;
            Vector2[] mer = { new Vector2(hx, hy), new Vector2(-hx, hy), new Vector2(-hx, -hy), new Vector2(hx, -hy) };
            for (int c = 0; c < 4; c++)
                for (int i = 0; i <= seg; i++)
                {
                    float a = (c * 90f + i * 90f / seg) * Mathf.Deg2Rad;
                    var n = new Vector2(Mathf.Cos(a), Mathf.Sin(a));
                    kesit.Add(mer[c] + n * r); nk.Add(n);
                }
            int K = kesit.Count; float z0 = -b.z / 2, z1 = b.z / 2;
            Vector3 P(Vector2 k, float z) { float zz = z; if (z > 0 && egim != 0) zz -= egim * Mathf.Clamp01((k.y + b.y / 2) / b.y); return m + new Vector3(k.x, k.y, zz); }
            int ilk = V.Count;
            for (int i = 0; i < K; i++)
            {
                Vector3 n = new Vector3(nk[i].x, nk[i].y, 0);
                Nokta(P(kesit[i], z0), n, new Vector2(i / (float)K, 0));
                Nokta(P(kesit[i], z1), n, new Vector2(i / (float)K, 1));
            }
            for (int i = 0; i < K; i++)
            {
                int a = ilk + i * 2, c = ilk + ((i + 1) % K) * 2;
                // kesit saat yönünün tersine (a artar) dönüyor: dışarıdan bakınca a(z0), a+1(z1), c+1
                Ucgen(a, c + 1, a + 1); Ucgen(a, c, c + 1);
            }
            Vector3 on = new Vector3(0, egim != 0 ? egim / b.y : 0, 1).normalized;
            int m1 = Nokta(m + new Vector3(0, 0, z1 - egim * 0.5f), on, new Vector2(.5f, .5f)); int f1 = V.Count;
            for (int i = 0; i < K; i++) Nokta(P(kesit[i], z1), on, new Vector2(.5f, .5f));
            for (int i = 0; i < K; i++) Ucgen(m1, f1 + i, f1 + (i + 1) % K);
            int m0 = Nokta(m + new Vector3(0, 0, z0), Vector3.back, new Vector2(.5f, .5f)); int f0 = V.Count;
            for (int i = 0; i < K; i++) Nokta(P(kesit[i], z0), Vector3.back, new Vector2(.5f, .5f));
            for (int i = 0; i < K; i++) Ucgen(m0, f0 + (i + 1) % K, f0 + i);
        }

        /// <summary>x ekseni boyunca yatık silindir (tekerlek)</summary>
        public void Teker(Vector3 m, float r, float gen, int n = 16)
        {
            var eski = M;
            M = eski * Matrix4x4.TRS(m + new Vector3(-gen / 2, 0, 0), Quaternion.Euler(0, 0, -90), Vector3.one);
            Silindir(Vector3.zero, r, r, gen, n, true);
            // alt kapak
            int c0 = Nokta(Vector3.zero, Vector3.down, new Vector2(.5f, .5f)); int b0 = V.Count;
            for (int i = 0; i <= n; i++) { float a = i / (float)n * Mathf.PI * 2; Nokta(new Vector3(Mathf.Cos(a) * r, 0, Mathf.Sin(a) * r), Vector3.down, new Vector2(.5f, .5f)); }
            for (int i = 0; i < n; i++) Ucgen(c0, b0 + i, b0 + i + 1);
            M = eski;
        }

        public void Kure(Vector3 m, Vector3 r, int dilim = 10, int halka = 7, float ustKesim = 1f)
        {
            int ilk = V.Count;
            for (int j = 0; j <= halka; j++)
            {
                float v = j / (float)halka; float th = Mathf.Lerp(-Mathf.PI / 2, Mathf.PI / 2 * ustKesim, v);
                for (int i = 0; i <= dilim; i++)
                {
                    float a = i / (float)dilim * Mathf.PI * 2;
                    Vector3 n = new Vector3(Mathf.Cos(th) * Mathf.Cos(a), Mathf.Sin(th), Mathf.Cos(th) * Mathf.Sin(a));
                    Nokta(m + Vector3.Scale(n, r), new Vector3(n.x / r.x, n.y / r.y, n.z / r.z), new Vector2(i / (float)dilim, v));
                }
            }
            for (int j = 0; j < halka; j++)
                for (int i = 0; i < dilim; i++)
                {
                    int a = ilk + j * (dilim + 1) + i, b = a + dilim + 1;
                    Ucgen(a, b, a + 1); Ucgen(a + 1, b, b + 1);
                }
        }

        /// <summary>kare tabanlı piramit çatı</summary>
        public void Piramit(Vector3 taban, float w, float d, float h)
        {
            Vector3 a = taban + new Vector3(-w / 2, 0, -d / 2), b = taban + new Vector3(w / 2, 0, -d / 2), c = taban + new Vector3(w / 2, 0, d / 2), e = taban + new Vector3(-w / 2, 0, d / 2);
            Vector3 t = taban + Vector3.up * h;
            Ucgen3(a, t, b); Ucgen3(b, t, c); Ucgen3(c, t, e); Ucgen3(e, t, a);
        }
        void Ucgen3(Vector3 a, Vector3 b, Vector3 c)
        {
            Vector3 n = Vector3.Cross(b - a, c - a).normalized;
            Ucgen(Nokta(a, n, Vector2.zero), Nokta(b, n, new Vector2(.5f, 1)), Nokta(c, n, new Vector2(1, 0)));
        }

        public Mesh Ag(string ad = "ag")
        {
            var m = new Mesh { name = ad };
            if (V.Count > 65000) m.indexFormat = IndexFormat.UInt32;
            m.SetVertices(V); m.SetNormals(Nr); m.SetColors(C); m.SetUVs(0, U);
            m.subMeshCount = T.Count;
            for (int i = 0; i < T.Count; i++) m.SetTriangles(T[i], i, false);
            m.RecalculateBounds();
            return m;
        }

        public GameObject Nesne(string ad, Transform ust, params Material[] mats)
        {
            var go = new GameObject(ad);
            go.transform.SetParent(ust, false);
            go.AddComponent<MeshFilter>().sharedMesh = Ag(ad);
            var mr = go.AddComponent<MeshRenderer>();
            mr.sharedMaterials = mats;
            return go;
        }
    }
}
