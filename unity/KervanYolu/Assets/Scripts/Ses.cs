using UnityEngine;

namespace KervanYolu
{
    /// <summary>Dizel motor sesi: kodla üretilen döngü (alt harmonikler + yanma darbesi + hafif gürültü); devir hızla ve gazla yükselir.</summary>
    public class Ses
    {
        readonly AudioSource motor, ruzgar;

        public Ses(GameObject go)
        {
            motor = go.AddComponent<AudioSource>();
            motor.clip = MotorKlip(); motor.loop = true; motor.volume = 0f; motor.spatialBlend = 0; motor.playOnAwake = false;
            ruzgar = go.AddComponent<AudioSource>();
            ruzgar.clip = GurultuKlip(); ruzgar.loop = true; ruzgar.volume = 0f; ruzgar.playOnAwake = false;
            motor.Play(); ruzgar.Play();
        }

        static AudioClip MotorKlip()
        {
            int hz = 22050; int n = hz; // 1 sn
            var d = new float[n];
            var r = new System.Random(4);
            float f0 = 40f; // rölanti ateşleme sıklığı (6 silindir, ~800 dev/dk)
            for (int i = 0; i < n; i++)
            {
                float t = i / (float)hz;
                float faz = (t * f0) % 1f;
                float darbe = Mathf.Exp(-faz * 9f);
                float s = 0.55f * darbe * Mathf.Sin(2 * Mathf.PI * f0 * 2 * t)
                        + 0.25f * Mathf.Sin(2 * Mathf.PI * f0 * t)
                        + 0.12f * Mathf.Sin(2 * Mathf.PI * f0 * 3 * t + 0.7f)
                        + 0.08f * ((float)r.NextDouble() - 0.5f) * darbe;
                d[i] = s * 0.6f;
            }
            var c = AudioClip.Create("motor", n, 1, hz, false);
            c.SetData(d, 0);
            return c;
        }

        static AudioClip GurultuKlip()
        {
            int hz = 22050; int n = hz * 2; var d = new float[n]; var r = new System.Random(9); float y = 0;
            for (int i = 0; i < n; i++) { y = y * 0.97f + ((float)r.NextDouble() - 0.5f) * 0.03f; d[i] = y * 4f; }
            var c = AudioClip.Create("rüzgâr", n, 1, hz, false); c.SetData(d, 0); return c;
        }

        public void Guncelle(float hiz, float vmax, float gaz, bool surus)
        {
            float oran = Mathf.Clamp01(Mathf.Abs(hiz) / vmax);
            float hedefP = 0.8f + oran * 1.1f + gaz * 0.18f;
            motor.pitch = Mathf.Lerp(motor.pitch, hedefP, 0.08f);
            motor.volume = Mathf.Lerp(motor.volume, surus ? 0.28f + gaz * 0.18f : 0.08f, 0.1f);
            ruzgar.volume = Mathf.Lerp(ruzgar.volume, surus ? oran * 0.25f : 0f, 0.1f);
        }
    }
}
