using System.Collections.Generic;
using UnityEngine;

namespace KervanYolu
{
    /// <summary>Malzeme ve kodla üretilen dokular. Şablonlar Resources/KY altında (derleme betiği kurar), böylece gölgelendiriciler derlemeye girer.</summary>
    public static class Malzeme
    {
        static Material lit, litIsik, zemin, su, unlit;
        static readonly Dictionary<string, Material> onbellek = new Dictionary<string, Material>();
        static bool zeminVar;

        public static void Hazirla()
        {
            lit = Resources.Load<Material>("KY/Lit");
            litIsik = Resources.Load<Material>("KY/LitIsik");
            zemin = Resources.Load<Material>("KY/Zemin");
            su = Resources.Load<Material>("KY/Su");
            unlit = Resources.Load<Material>("KY/Isik");
            if (lit == null) lit = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            zeminVar = zemin != null && zemin.shader != null && zemin.shader.isSupported;
            if (!zeminVar) Debug.LogWarning("[KY] KY/Zemin gölgelendiricisi yok, Lit kullanılıyor");
        }

        public static Color Hex(string h) { ColorUtility.TryParseHtmlString(h, out var c); return c; }

        /// <summary>parlak/mat boyalı yüzey (araçlar, türbin)</summary>
        public static Material Boya(Color c, float parlak = 0.45f, float metal = 0f)
        {
            string k = "b" + c + parlak + metal;
            if (onbellek.TryGetValue(k, out var m)) return m;
            m = new Material(lit);
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Smoothness", parlak);
            m.SetFloat("_Metallic", metal);
            onbellek[k] = m; return m;
        }

        public static Material Dokulu(Texture2D t, Color c, float parlak = 0.2f, Vector2? tekrar = null)
        {
            var m = new Material(lit);
            m.SetTexture("_BaseMap", t);
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Smoothness", parlak);
            if (tekrar.HasValue) m.SetTextureScale("_BaseMap", tekrar.Value);
            return m;
        }

        /// <summary>kendinden ışıklı (far, stop, işaret)</summary>
        public static Material Isik(Color c, float guc = 2f)
        {
            string k = "i" + c + guc;
            if (onbellek.TryGetValue(k, out var m)) return m;
            if (litIsik != null)
            {
                m = new Material(litIsik);
                m.SetColor("_BaseColor", c);
                m.SetColor("_EmissionColor", c * guc);
            }
            else m = Boya(c, 0.8f);
            onbellek[k] = m; return m;
        }

        public static Material Parlayan(Color c)
        {
            var m = new Material(unlit != null ? unlit : lit);
            m.SetColor("_BaseColor", c);
            return m;
        }

        /// <summary>tepe rengi x doku (arazi, yapı, bitki)</summary>
        public static Material Zemin(Texture2D t, float parlak = 0.05f)
        {
            Material m;
            if (zeminVar)
            {
                m = new Material(zemin);
                m.SetTexture("_BaseMap", t);
                m.SetFloat("_Parlak", parlak);
            }
            else m = Dokulu(t, Color.white, 0.1f);
            return m;
        }

        public static Material Su()
        {
            return su != null ? new Material(su) : Boya(Hex("#225c78"), 0.9f);
        }

        // ---------------- dokular ----------------
        static float Gurultu(float x, float y, int kat)
        {
            float t = 0, a = 0.5f, f = 1, top = 0;
            for (int i = 0; i < kat; i++) { t += a * Mathf.PerlinNoise(x * f + 13.1f * i, y * f + 7.7f * i); top += a; a *= 0.5f; f *= 2; }
            return t / top;
        }

        static Texture2D Yeni(int n, bool tekrar = true)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, true);
            t.wrapMode = tekrar ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;
            t.filterMode = FilterMode.Trilinear;
            t.anisoLevel = 4;
            return t;
        }

        static Texture2D cimen, asfalt, cephe, beyaz, beton;

        /// <summary>arazi ayrıntısı: açık-koyu ot lekesi (renk tepe renginden gelir)</summary>
        public static Texture2D Cimen()
        {
            if (cimen) return cimen;
            int n = 256; var t = Yeni(n); var px = new Color[n * n];
            var r = new System.Random(19);
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    // dikişsiz: dört köşeden karışım
                    float u = x / (float)n, v = y / (float)n;
                    float g = 0;
                    for (int k = 0; k < 4; k++)
                    {
                        float ox = (k & 1) * 1f, oy = (k >> 1) * 1f;
                        float w = (k & 1) == 1 ? u : 1 - u; w *= (k >> 1) == 1 ? v : 1 - v;
                        g += w * Gurultu((u - ox) * 6 + 50, (v - oy) * 6 + 50, 4);
                    }
                    float tane = (float)r.NextDouble();
                    float val = 0.82f + (g - 0.5f) * 0.45f + (tane - 0.5f) * 0.12f;
                    px[y * n + x] = new Color(val, val * 1.01f, val * 0.97f, 1);
                }
            t.SetPixels(px); t.Apply(true); return cimen = t;
        }

        /// <summary>asfalt şeridi: u yol enine (0..1), v yol boyunca (1 = 12 m). Kenar çizgileri ve kesik orta çizgi</summary>
        public static Texture2D Asfalt()
        {
            if (asfalt) return asfalt;
            int w = 256, h = 256; var t = new Texture2D(w, h, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Trilinear, anisoLevel = 8 };
            var px = new Color[w * h]; var r = new System.Random(7);
            float yol = 2 * Yol.YolYari; // 9.2 m
            for (int y = 0; y < h; y++)
                for (int x = 0; x < w; x++)
                {
                    float m = (x + 0.5f) / w * yol - yol / 2; // eksenden metre
                    float bm = (y + 0.5f) / h * 12f;
                    float g = 0.24f + ((float)r.NextDouble() - 0.5f) * 0.06f + (Gurultu(x * 0.05f, y * 0.05f, 3) - 0.5f) * 0.06f;
                    Color c = new Color(g, g, g * 1.02f, 1);
                    float am = Mathf.Abs(m);
                    if (am > 3.55f && am < 3.72f) c = new Color(0.9f, 0.9f, 0.86f);            // kenar çizgisi
                    if (am < 0.08f && bm % 12f < 4.5f) c = new Color(0.92f, 0.92f, 0.88f);     // kesik orta çizgi
                    if (am > 3.9f) { float s = 0.42f + ((float)r.NextDouble() - 0.5f) * 0.1f; c = new Color(s * 1.05f, s * 0.95f, s * 0.8f); } // banket
                    px[y * w + x] = c;
                }
            t.SetPixels(px); t.Apply(true); return asfalt = t;
        }

        /// <summary>cephe: bir kat (3 m) x bir pencere aralığı (4 m)</summary>
        public static Texture2D Cephe()
        {
            if (cephe) return cephe;
            int n = 64; var t = Yeni(n); var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    Color c = new Color(1, 1, 1);
                    if (y < 5) c = new Color(0.86f, 0.84f, 0.8f);
                    bool pen = x > 18 && x < 46 && y > 18 && y < 50;
                    if (pen)
                    {
                        float yan = (x - 18) / 28f;
                        c = Color.Lerp(new Color(0.22f, 0.29f, 0.36f), new Color(0.52f, 0.62f, 0.7f), (y - 18) / 32f * 0.7f + yan * 0.2f);
                        if (x == 32) c = new Color(0.85f, 0.85f, 0.82f);
                    }
                    if (x > 15 && x < 49 && y > 14 && y <= 18) c = new Color(0.78f, 0.76f, 0.72f); // denizlik
                    px[y * n + x] = c;
                }
            t.SetPixels(px); t.Apply(true); return cephe = t;
        }

        static Texture2D oluklu;
        /// <summary>oluklu konteyner sacı (u: 0,5 birim/m)</summary>
        public static Texture2D Oluklu()
        {
            if (oluklu) return oluklu;
            int n = 64; var t = Yeni(n); var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float g = 0.82f + 0.18f * Mathf.Sin(x / (float)n * Mathf.PI * 2 * 8);
                    if (y < 3 || y > n - 4) g = 0.7f;
                    px[y * n + x] = new Color(g, g, g);
                }
            t.SetPixels(px); t.Apply(true); return oluklu = t;
        }

        public static Texture2D Beton()
        {
            if (beton) return beton;
            int n = 256; var t = Yeni(n); var px = new Color[n * n]; var r = new System.Random(3);
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float g = 0.62f + (Gurultu(x * 0.04f, y * 0.04f, 3) - 0.5f) * 0.12f + ((float)r.NextDouble() - 0.5f) * 0.05f;
                    if (x % 128 < 2 || y % 128 < 2) g *= 0.75f; // derz
                    px[y * n + x] = new Color(g, g * 0.99f, g * 0.96f);
                }
            t.SetPixels(px); t.Apply(true); return beton = t;
        }

        public static Texture2D Beyaz()
        {
            if (beyaz) return beyaz;
            beyaz = new Texture2D(4, 4, TextureFormat.RGBA32, false);
            var px = new Color[16]; for (int i = 0; i < 16; i++) px[i] = Color.white;
            beyaz.SetPixels(px); beyaz.Apply(); return beyaz;
        }

        /// <summary>yazı dokusu (tabela): basit büyük harfler yerine düz renkli levha + kenar</summary>
        public static Texture2D Levha(Color zemin, Color kenar)
        {
            int n = 64; var t = Yeni(n, false); var px = new Color[n * n];
            for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
                    px[y * n + x] = (x < 4 || y < 4 || x > n - 5 || y > n - 5) ? kenar : zemin;
            t.SetPixels(px); t.Apply(true); return t;
        }
    }
}
