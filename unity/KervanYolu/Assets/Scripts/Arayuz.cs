using System;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace KervanYolu
{
    /// <summary>Basılı tutulan düğme (GAZ, FREN, direksiyon)</summary>
    public class Basili : MonoBehaviour, IPointerDownHandler, IPointerUpHandler
    {
        public bool Bas;
        int say;
        Image img; Color c0;
        void Awake() { img = GetComponent<Image>(); if (img) c0 = img.color; }
        public void OnPointerDown(PointerEventData e) { say++; Bas = true; if (img) img.color = c0 * 1.35f; }
        public void OnPointerUp(PointerEventData e) { say = Mathf.Max(0, say - 1); Bas = say > 0; if (!Bas && img) img.color = c0; }
        void OnDisable() { say = 0; Bas = false; if (img) img.color = c0; }
    }

    /// <summary>Kodla kurulan arayüz: oyunun yeşil panel görünüşü (#22382a → #152219, kenar #3c5c45, vurgu #f2b632).</summary>
    public static class UI
    {
        public static Font Yazi, Kalin;
        public static Sprite Yuvarlak, Ucgen;
        public static readonly Color G1 = Malzeme.Hex("#22382a"), G2 = Malzeme.Hex("#152219"), Kenar = Malzeme.Hex("#3c5c45"),
            Vurgu = Malzeme.Hex("#f2b632"), Metin = Malzeme.Hex("#e8efe6"), Soluk = Malzeme.Hex("#9fb3a3"), Baslik = Malzeme.Hex("#4b7a57");

        public static void Hazirla()
        {
            Yazi = Resources.Load<Font>("Fontlar/BarlowCondensed-Bold");
            Kalin = Resources.Load<Font>("Fontlar/BarlowCondensed-ExtraBold");
            if (Yazi == null) Yazi = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (Kalin == null) Kalin = Yazi;
            Yuvarlak = YuvarlakSprite(64, 14);
            Ucgen = UcgenSprite(64);
        }

        static Sprite YuvarlakSprite(int n, int r)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear };
            var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float dx = Mathf.Max(0, Mathf.Max(r - x - 0.5f, x + 0.5f - (n - r))), dy = Mathf.Max(0, Mathf.Max(r - y - 0.5f, y + 0.5f - (n - r)));
                    float d = Mathf.Sqrt(dx * dx + dy * dy);
                    px[y * n + x] = new Color(1, 1, 1, Mathf.Clamp01(r - d + 0.5f));
                }
            t.SetPixels(px); t.Apply();
            return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(0.5f, 0.5f), 100, 0, SpriteMeshType.FullRect, new Vector4(r + 2, r + 2, r + 2, r + 2));
        }

        static Sprite UcgenSprite(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear };
            var px = new Color[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    // sağa bakan üçgen (0.18,0.12)-(0.18,0.88)-(0.88,0.5), 4x4 örnekle yumuşak kenar
                    int ic = 0;
                    for (int sy = 0; sy < 4; sy++) for (int sx = 0; sx < 4; sx++)
                        {
                            float u = (x + (sx + 0.5f) / 4f) / n, v = (y + (sy + 0.5f) / 4f) / n;
                            if (u < 0.18f || u > 0.88f) continue;
                            float yari = 0.38f * (0.88f - u) / 0.7f;
                            if (Mathf.Abs(v - 0.5f) <= yari) ic++;
                        }
                    float a = ic / 16f;
                    px[y * n + x] = new Color(1, 1, 1, a);
                }
            t.SetPixels(px); t.Apply();
            return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(0.5f, 0.5f), 100);
        }

        public static RectTransform Kutu(Transform ust, string ad, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
        {
            var go = new GameObject(ad, typeof(RectTransform));
            var rt = (RectTransform)go.transform; rt.SetParent(ust, false);
            rt.anchorMin = aMin; rt.anchorMax = aMax; rt.offsetMin = oMin; rt.offsetMax = oMax;
            return rt;
        }

        public static Image Panel(Transform ust, string ad, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax, Color c, bool kenar = true)
        {
            var rt = Kutu(ust, ad, aMin, aMax, oMin, oMax);
            if (kenar)
            {
                var k = rt.gameObject.AddComponent<Image>(); k.sprite = Yuvarlak; k.type = Image.Type.Sliced; k.color = Kenar;
                var ic = Kutu(rt, "ic", Vector2.zero, Vector2.one, new Vector2(1.5f, 1.5f), new Vector2(-1.5f, -1.5f));
                var im = ic.gameObject.AddComponent<Image>(); im.sprite = Yuvarlak; im.type = Image.Type.Sliced; im.color = c; im.raycastTarget = false;
                return k;
            }
            var i = rt.gameObject.AddComponent<Image>(); i.sprite = Yuvarlak; i.type = Image.Type.Sliced; i.color = c;
            return i;
        }

        public static Text Metn(Transform ust, string ad, string s, int boy, Color c, TextAnchor hiza, bool kalin = false)
        {
            var rt = Kutu(ust, ad, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            var t = rt.gameObject.AddComponent<Text>();
            t.font = kalin ? Kalin : Yazi; t.fontSize = boy; t.color = c; t.alignment = hiza; t.text = s;
            t.horizontalOverflow = HorizontalWrapMode.Wrap; t.verticalOverflow = VerticalWrapMode.Overflow;
            t.raycastTarget = false;
            t.supportRichText = true;
            var g = rt.gameObject.AddComponent<Shadow>(); g.effectColor = new Color(0, 0, 0, 0.6f); g.effectDistance = new Vector2(1, -1.5f);
            return t;
        }

        public static Button Dugme(Transform ust, string ad, string s, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax, Action tik, Color? renk = null, int boy = 30)
        {
            var rt = Kutu(ust, ad, aMin, aMax, oMin, oMax);
            var im = rt.gameObject.AddComponent<Image>(); im.sprite = Yuvarlak; im.type = Image.Type.Sliced;
            im.color = renk ?? Malzeme.Hex("#2f523a");
            var b = rt.gameObject.AddComponent<Button>();
            var cb = b.colors; cb.highlightedColor = new Color(1.15f, 1.15f, 1.15f); cb.pressedColor = new Color(0.8f, 0.8f, 0.8f); cb.fadeDuration = 0.06f; b.colors = cb;
            b.onClick.AddListener(() => tik?.Invoke());
            var t = Metn(rt, "yazi", s, boy, Metin, TextAnchor.MiddleCenter, true);
            t.rectTransform.offsetMin = new Vector2(8, 2); t.rectTransform.offsetMax = new Vector2(-8, -2);
            return b;
        }

        public static Basili Pedal(Transform ust, string ad, string s, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax, Color renk, Sprite ikon = null, float ikonAci = 0)
        {
            var rt = Kutu(ust, ad, aMin, aMax, oMin, oMax);
            var im = rt.gameObject.AddComponent<Image>(); im.sprite = Yuvarlak; im.type = Image.Type.Sliced; im.color = renk;
            var k = Kutu(rt, "kenar", Vector2.zero, Vector2.one, new Vector2(3, 3), new Vector2(-3, -3));
            var ki = k.gameObject.AddComponent<Image>(); ki.sprite = Yuvarlak; ki.type = Image.Type.Sliced; ki.color = new Color(1, 1, 1, 0.08f); ki.raycastTarget = false;
            if (ikon != null)
            {
                var ir = Kutu(rt, "ikon", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-26, -26), new Vector2(26, 26));
                var ii = ir.gameObject.AddComponent<Image>(); ii.sprite = ikon; ii.color = Metin; ii.raycastTarget = false;
                ir.localRotation = Quaternion.Euler(0, 0, ikonAci);
            }
            if (!string.IsNullOrEmpty(s)) Metn(rt, "yazi", s, 30, Metin, TextAnchor.MiddleCenter, true);
            return rt.gameObject.AddComponent<Basili>();
        }
    }
}
