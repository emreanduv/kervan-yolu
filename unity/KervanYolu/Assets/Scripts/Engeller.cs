using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Katı cisimler: sahnedeki her yapı (bina, türbin, vinç, istif, kapı direği) yönlü kutu olarak ızgarada.
    /// Araç gövde noktaları buna sorulur; araç yalnız yeni bir cisme girerken durur, değdiğinden kurtulabilir (takılma yok).</summary>
    public class Engeller
    {
        public struct Kutu { public float x, z, hx, hz, c, s, y0, y1; public string ad; }
        readonly List<Kutu> kutular = new List<Kutu>();
        readonly Dictionary<long, List<int>> izgara = new Dictionary<long, List<int>>();
        const float HC = 25f;
        static long A(int a, int b) => ((long)a << 32) ^ (uint)b;

        /// <summary>açı derece (Unity y açısı)</summary>
        public void Ekle(float x, float z, float w, float d, float aci, float y0, float y1, string ad = "")
        {
            float r = aci * Mathf.Deg2Rad;
            var k = new Kutu { x = x, z = z, hx = w / 2, hz = d / 2, c = Mathf.Cos(r), s = Mathf.Sin(r), y0 = y0, y1 = y1, ad = ad };
            int id = kutular.Count; kutular.Add(k);
            float R = Mathf.Sqrt(k.hx * k.hx + k.hz * k.hz);
            for (int a = Mathf.FloorToInt((x - R) / HC); a <= Mathf.FloorToInt((x + R) / HC); a++)
                for (int b = Mathf.FloorToInt((z - R) / HC); b <= Mathf.FloorToInt((z + R) / HC); b++)
                {
                    long key = A(a, b);
                    if (!izgara.TryGetValue(key, out var l)) izgara[key] = l = new List<int>();
                    l.Add(id);
                }
        }

        public void Daire(float x, float z, float r, float y0, float y1, string ad = "") => Ekle(x, z, r * 1.8f, r * 1.8f, 0, y0, y1, ad);

        /// <summary>nokta (dünya) hangi kutunun içinde (-1 yok)</summary>
        public int Icinde(Vector3 p, float pay = 0f)
        {
            if (!izgara.TryGetValue(A(Mathf.FloorToInt(p.x / HC), Mathf.FloorToInt(p.z / HC)), out var l)) return -1;
            foreach (int i in l)
            {
                var k = kutular[i];
                if (p.y < k.y0 || p.y > k.y1) continue;
                float dx = p.x - k.x, dz = p.z - k.z;
                // Unity y açısı: yerel x = (c, -s) dünyada; yerel z = (s, c)
                float lx = dx * k.c - dz * k.s, lz = dx * k.s + dz * k.c;
                if (Mathf.Abs(lx) < k.hx + pay && Mathf.Abs(lz) < k.hz + pay) return i;
            }
            return -1;
        }

        public string Ad(int i) => i >= 0 && i < kutular.Count ? kutular[i].ad : "";
        public int Sayi => kutular.Count;
    }
}
