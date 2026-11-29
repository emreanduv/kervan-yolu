using System;
using UnityEngine;

namespace KervanYolu
{
    [Serializable] public class Metin { public string tr; public string en; public string Al() => Dil.Tr ? tr : en; }
    [Serializable] public class DemVeri { public float x0, z0, c; public int nx, nz; public float[] h; }

    /// <summary>tools: unity/araclar/veri_aktar.py çıktısı (Resources/Bolge/&lt;bölge&gt;.json)</summary>
    [Serializable]
    public class BolgeVeri
    {
        public string bolge, kasaba, kaynak, yatirimci, uretici;
        public Metin ad, nereden, nereye;
        public float uzunluk, adim, limanY;
        public float[] yol;   // x,y,z üçlüleri (Unity koordinatı, ~10 m aralık)
        public int[] kent;    // her yol noktası: 1 = yerleşim içi (hız sınırı 50)
        public DemVeri dem;
        public float[] bina;  // x,z,w,d,h,açı,kat,renk
        public float[] cami;  // x,z,r,açı
        public float[] turbin;// x,z

        public static BolgeVeri Yukle(string ad)
        {
            var ta = Resources.Load<TextAsset>("Bolge/" + ad);
            if (ta == null) throw new Exception("Bölge verisi yok: " + ad);
            return JsonUtility.FromJson<BolgeVeri>(ta.text);
        }
    }
}
