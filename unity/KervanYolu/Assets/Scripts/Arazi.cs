using UnityEngine;

namespace KervanYolu
{
    /// <summary>Gerçek arazi yüksekliği: DEM (Copernicus/SRTM) + küçük doğal ayrıntı; liman havzası, liman ve saha düzlükleri, yol şeridi.
    /// Zemin kuralı: tekerlek yolun kendisine oturur (yol şeridinde yükseklik = yol profili).</summary>
    public class Arazi
    {
        readonly BolgeVeri v;
        readonly Yol yol;
        public readonly float LimanY;
        public readonly Vector3 Saha;
        public const float SahaR0 = 52f, SahaR1 = 84f;
        // liman (Unity koordinatı): avlu x[-67,57], z[-55,45]; rıhtım batıda x=-67, havza batıya
        public const float RihtimX = -70f, AvluX1 = 57f, AvluZ0 = -55f, AvluZ1 = 45f;
        const float AvluCx = (RihtimX + AvluX1) / 2, AvluHx = (AvluX1 - RihtimX) / 2, AvluCz = (AvluZ0 + AvluZ1) / 2, AvluHz = (AvluZ1 - AvluZ0) / 2;

        public Arazi(BolgeVeri v, Yol yol)
        {
            this.v = v; this.yol = yol; LimanY = v.limanY;
            Saha = yol.P[yol.N - 1];
        }

        public static float SS(float a, float b, float x) { float t = Mathf.Clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }

        public float Dem(float x, float z)
        {
            var d = v.dem;
            float fx = (x - d.x0) / d.c, fz = (z - d.z0) / d.c;
            fx = Mathf.Clamp(fx, 0, d.nx - 1.001f); fz = Mathf.Clamp(fz, 0, d.nz - 1.001f);
            int i = (int)fx, j = (int)fz; fx -= i; fz -= j;
            float a = d.h[j * d.nx + i], b = d.h[j * d.nx + i + 1], c = d.h[(j + 1) * d.nx + i], e = d.h[(j + 1) * d.nx + i + 1];
            return Mathf.Lerp(Mathf.Lerp(a, b, fx), Mathf.Lerp(c, e, fx), fz);
        }

        static float Fbm(float x, float z)
        {
            return (Mathf.PerlinNoise(x, z) - 0.5f) + 0.5f * (Mathf.PerlinNoise(x * 2.1f + 5, z * 2.1f + 9) - 0.5f) + 0.25f * (Mathf.PerlinNoise(x * 4.3f + 1, z * 4.3f + 3) - 0.5f);
        }

        /// <summary>yol ve tesis düzlemesi olmadan doğal arazi</summary>
        public float Dogal(float x, float z)
        {
            float d = Dem(x, z);
            float h = d > 2.5f ? d + Fbm(x * 0.011f + 3, z * 0.011f - 7) * 6f * SS(4, 40, d) : Mathf.Lerp(-16f, 2.5f, SS(0, 2.5f, d));
            // liman havzası: rıhtımın batısı derin su, rıhtım kenarı dik
            float hz = Mathf.Abs(z - AvluCz);
            float havza = (1 - SS(240, 300, hz)) * SS(-340, -260, x);
            if (x < RihtimX - 1f) h = Mathf.Min(h, Mathf.Lerp(h, -9f, havza));
            // liman avlusu
            float ax = Mathf.Max(0, Mathf.Abs(x - AvluCx) - AvluHx), az = Mathf.Max(0, Mathf.Abs(z - AvluCz) - AvluHz);
            float avlu = (1 - SS(0, 26, ax)) * (1 - SS(0, 26, az));
            if (x >= RihtimX - 1f) h = Mathf.Lerp(h, LimanY, avlu);
            // saha düzlüğü
            float ds = Mathf.Sqrt((x - Saha.x) * (x - Saha.x) + (z - Saha.z) * (z - Saha.z));
            h = Mathf.Lerp(h, Saha.y, 1 - SS(SahaR0, SahaR1, ds));
            return h;
        }

        public float AvluMaske(float x, float z)
        {
            float ax = Mathf.Max(0, Mathf.Abs(x - AvluCx) - AvluHx), az = Mathf.Max(0, Mathf.Abs(z - AvluCz) - AvluHz);
            return x < RihtimX - 1f ? 0 : (1 - SS(0, 6, ax)) * (1 - SS(0, 6, az));
        }
        public float SahaMaske(float x, float z)
        {
            float ds = Mathf.Sqrt((x - Saha.x) * (x - Saha.x) + (z - Saha.z) * (z - Saha.z));
            return 1 - SS(SahaR0 - 6, SahaR0 + 4, ds);
        }

        /// <summary>arazi yüksekliği (yol şeridi dahil) ve yola uzaklık</summary>
        public float H(float x, float z, out float rd)
        {
            float h = Dogal(x, z);
            var r = yol.EnYakin(x, z, 45f);
            rd = r.d;
            if (r.d < 40f)
            {
                float yy = r.y - 0.12f;
                h = Mathf.Lerp(h, yy, 1 - SS(Yol.YolYari + 1.2f, 30f, r.d));
            }
            return h;
        }
        public float H(float x, float z) => H(x, z, out _);

        /// <summary>sürüş yüzeyi: yol şeridinde yolun kendi profili, dışında arazi</summary>
        public float Zemin(float x, float z)
        {
            var r = yol.EnYakin(x, z, 45f);
            float h = H(x, z, out _);
            if (r.d < Yol.YolYari + 0.3f) return r.y + 0.06f;
            if (r.d < Yol.YolYari + 1.2f) return Mathf.Lerp(r.y + 0.06f, h, (r.d - Yol.YolYari - 0.3f) / 0.9f);
            return h;
        }
    }
}
