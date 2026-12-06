using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Gerçek rota: Catmull-Rom eğrisi, yol boyu uzaklık (s), en yakın nokta aramaları.</summary>
    public class Yol
    {
        public readonly Vector3[] P;
        public readonly float[] S;
        public readonly int N;
        public readonly float L;
        public const float SeritGen = 3.5f;   // şerit genişliği
        public const float YolYari = 4.6f;    // asfalt + banket yarısı
        const float HC = 40f;
        readonly Dictionary<long, List<int>> izgara = new Dictionary<long, List<int>>();

        public Yol(float[] xyz)
        {
            N = xyz.Length / 3;
            P = new Vector3[N]; S = new float[N];
            for (int i = 0; i < N; i++)
            {
                P[i] = new Vector3(xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2]);
                if (i > 0) S[i] = S[i - 1] + Duz(P[i] - P[i - 1]).magnitude;
            }
            L = S[N - 1];
            for (int i = 0; i < N - 1; i++)
            {
                // her parçayı geçtiği bütün hücrelere koy
                Vector3 a = P[i], b = P[i + 1];
                int adim = Mathf.Max(1, Mathf.CeilToInt(Duz(b - a).magnitude / (HC * 0.5f)));
                for (int q = 0; q <= adim; q++)
                {
                    Vector3 c = Vector3.Lerp(a, b, q / (float)adim);
                    long k = Anahtar(Mathf.FloorToInt(c.x / HC), Mathf.FloorToInt(c.z / HC));
                    if (!izgara.TryGetValue(k, out var l)) izgara[k] = l = new List<int>();
                    if (l.Count == 0 || l[l.Count - 1] != i) l.Add(i);
                }
            }
        }

        static long Anahtar(int a, int b) => ((long)a << 32) ^ (uint)b;
        public static Vector3 Duz(Vector3 v) { v.y = 0; return v; }

        /// <summary>s uzaklığındaki parça indisi ve parça içi t</summary>
        public int Parca(float s, out float t)
        {
            s = Mathf.Clamp(s, 0, L);
            int lo = 0, hi = N - 1;
            while (hi - lo > 1) { int m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
            float d = S[lo + 1] - S[lo];
            t = d > 1e-4f ? (s - S[lo]) / d : 0;
            return lo;
        }

        static Vector3 CR(Vector3 p0, Vector3 p1, Vector3 p2, Vector3 p3, float t)
        {
            float t2 = t * t, t3 = t2 * t;
            return 0.5f * ((2f * p1) + (-p0 + p2) * t + (2f * p0 - 5f * p1 + 4f * p2 - p3) * t2 + (-p0 + 3f * p1 - 3f * p2 + p3) * t3);
        }
        static Vector3 CRd(Vector3 p0, Vector3 p1, Vector3 p2, Vector3 p3, float t)
        {
            float t2 = t * t;
            return 0.5f * ((-p0 + p2) + 2f * (2f * p0 - 5f * p1 + 4f * p2 - p3) * t + 3f * (-p0 + 3f * p1 - 3f * p2 + p3) * t2);
        }

        public Vector3 Nokta(float s)
        {
            int i = Parca(s, out float t);
            return CR(P[Mathf.Max(0, i - 1)], P[i], P[Mathf.Min(N - 1, i + 1)], P[Mathf.Min(N - 1, i + 2)], t);
        }

        /// <summary>yatay ileri yön (birim)</summary>
        public Vector3 Yon(float s)
        {
            int i = Parca(s, out float t);
            Vector3 d = CRd(P[Mathf.Max(0, i - 1)], P[i], P[Mathf.Min(N - 1, i + 1)], P[Mathf.Min(N - 1, i + 2)], t);
            d.y = 0;
            if (d.sqrMagnitude < 1e-6f) d = Duz(P[Mathf.Min(N - 1, i + 1)] - P[i]);
            return d.normalized;
        }

        public static Vector3 Sag(Vector3 ileri) => new Vector3(ileri.z, 0, -ileri.x);

        /// <summary>şerit: yon=+1 liman→saha (sağ şerit), -1 karşı şerit</summary>
        public Vector3 SeritNokta(float s, int yon, float yanEk = 0)
        {
            Vector3 f = Yon(s);
            return Nokta(s) + Sag(f) * (yon * (SeritGen * 0.5f) + yanEk);
        }

        public struct Yakinlik { public float d; public float s; public int i; public float yan; public float y; }

        /// <summary>en yakın yol noktası (40 m'lik ızgarada 3x3; uzaktaysa d=999)</summary>
        public Yakinlik EnYakin(float x, float z, float azami = 80f)
        {
            int cx = Mathf.FloorToInt(x / HC), cz = Mathf.FloorToInt(z / HC);
            var r = new Yakinlik { d = 999f, s = 0, i = 0, yan = 0, y = 0 };
            int hal = Mathf.Max(1, Mathf.CeilToInt(azami / HC));
            for (int a = cx - hal; a <= cx + hal; a++)
                for (int b = cz - hal; b <= cz + hal; b++)
                {
                    if (!izgara.TryGetValue(Anahtar(a, b), out var l)) continue;
                    foreach (int i in l) ParcaSina(i, x, z, ref r);
                }
            return r;
        }

        /// <summary>bilinen bir indisin çevresinde arama (araçlar için hızlı)</summary>
        public Yakinlik Yerel(float x, float z, int ipucu, int pencere = 30)
        {
            var r = new Yakinlik { d = 999f };
            int a = Mathf.Max(0, ipucu - pencere), b = Mathf.Min(N - 2, ipucu + pencere);
            for (int i = a; i <= b; i++) ParcaSina(i, x, z, ref r);
            if (r.d > 60f) return EnYakin(x, z, 200f);
            return r;
        }

        void ParcaSina(int i, float x, float z, ref Yakinlik r)
        {
            if (i < 0 || i >= N - 1) return;
            Vector3 p = P[i], q = P[i + 1];
            float ux = q.x - p.x, uz = q.z - p.z, L2 = ux * ux + uz * uz;
            if (L2 < 1e-6f) return;
            float t = Mathf.Clamp01(((x - p.x) * ux + (z - p.z) * uz) / L2);
            float dx = x - p.x - ux * t, dz = z - p.z - uz * t;
            float d = Mathf.Sqrt(dx * dx + dz * dz);
            if (d < r.d)
            {
                r.d = d; r.i = i; r.s = S[i] + (S[i + 1] - S[i]) * t;
                // sağ = (uz,-ux); yan > 0 sağda
                r.yan = (dx * uz - dz * ux) >= 0 ? d : -d;
                r.y = Mathf.Lerp(p.y, q.y, t);
            }
        }
    }
}
