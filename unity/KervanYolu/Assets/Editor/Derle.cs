// Kervan Yolu Unity prototipi: sahneyi ve ayarları koddan kurar, WebGL derler.
// Editor açmadan: Unity -batchmode -nographics -quit -projectPath unity/KervanYolu -buildTarget WebGL
//                 -executeMethod KervanYolu.Editor.Derle.WebGL -logFile -
using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace KervanYolu.EditorAraclari
{
    public static class Derle
    {
        const string Ayar = "Assets/Ayarlar";
        const string Malzeme = "Assets/Resources/KY";
        const string Sahne = "Assets/Sahneler/Oyun.unity";

        [MenuItem("Kervan Yolu/Sahneyi kur")]
        public static void Kur()
        {
            Klasor(Ayar); Klasor(Malzeme); Klasor("Assets/Sahneler");
            OyuncuAyarlari();
            Boru();
            Malzemeler();
            SahneKur();
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[KY] Kurulum bitti");
        }

        [MenuItem("Kervan Yolu/WebGL derle")]
        public static void WebGL()
        {
            int kod = 0;
            try
            {
                Kur();
                string cikti = Environment.GetEnvironmentVariable("KY_CIKTI");
                if (string.IsNullOrEmpty(cikti)) cikti = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "Derleme", "WebGL"));
                var secenek = new BuildPlayerOptions
                {
                    scenes = new[] { Sahne },
                    locationPathName = cikti,
                    target = BuildTarget.WebGL,
                    targetGroup = BuildTargetGroup.WebGL,
                    options = BuildOptions.None
                };
                BuildReport rapor = BuildPipeline.BuildPlayer(secenek);
                var oz = rapor.summary;
                Debug.Log($"[KY] Derleme sonucu: {oz.result}, hata {oz.totalErrors}, uyarı {oz.totalWarnings}, boyut {oz.totalSize / (1024 * 1024)} MB, süre {oz.totalTime}");
                if (oz.result != BuildResult.Succeeded) kod = 1;
            }
            catch (Exception e)
            {
                Debug.LogException(e);
                kod = 1;
            }
            EditorApplication.Exit(kod);
        }

        static void Klasor(string yol)
        {
            if (AssetDatabase.IsValidFolder(yol)) return;
            string ust = Path.GetDirectoryName(yol).Replace('\\', '/');
            Klasor(ust);
            AssetDatabase.CreateFolder(ust, Path.GetFileName(yol));
        }

        static void OyuncuAyarlari()
        {
            PlayerSettings.companyName = "Mr. Anduv!";
            PlayerSettings.productName = "Kervan Yolu";
            PlayerSettings.bundleVersion = "0.1.0";
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.runInBackground = false;
            // GitHub Pages Content-Encoding başlığı koyamaz: gzip + tarayıcıda açma (decompression fallback)
            PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
            PlayerSettings.WebGL.decompressionFallback = true;
            PlayerSettings.stripEngineCode = true;
            PlayerSettings.SetManagedStrippingLevel(UnityEditor.Build.NamedBuildTarget.WebGL, ManagedStrippingLevel.Medium);
            PlayerSettings.SetIl2CppCodeGeneration(UnityEditor.Build.NamedBuildTarget.WebGL, UnityEditor.Build.Il2CppCodeGeneration.OptimizeSize);
            PlayerSettings.WebGL.dataCaching = true;
            PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;
            PlayerSettings.WebGL.template = "PROJECT:KervanYolu";
            PlayerSettings.WebGL.nameFilesAsHashes = false;
            PlayerSettings.SplashScreen.show = false;
            // Girdi: Input System + eski girdi (ikisi birden; uGUI dokunmatik ve klavye fiziksel tuş)
            var ps = AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset");
            if (ps != null && ps.Length > 0)
            {
                var so = new SerializedObject(ps[0]);
                var p = so.FindProperty("activeInputHandler");
                if (p != null) { Debug.Log("[KY] activeInputHandler " + p.intValue + " -> 2"); p.intValue = 2; so.ApplyModifiedPropertiesWithoutUndo(); }
                else Debug.LogWarning("[KY] activeInputHandler bulunamadı");
            }
        }

        static void Ozellik(SerializedObject so, string ad, Action<SerializedProperty> f)
        {
            var p = so.FindProperty(ad);
            if (p == null) { Debug.LogWarning("[KY] URP ayarı yok: " + ad); return; }
            f(p);
        }

        static void Boru()
        {
            string rdYol = Ayar + "/KY_Renderer.asset", urpYol = Ayar + "/KY_URP.asset";
            var rd = AssetDatabase.LoadAssetAtPath<UniversalRendererData>(rdYol);
            if (rd == null)
            {
                rd = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(rd, rdYol);
            }
            var urp = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(urpYol);
            if (urp == null)
            {
                urp = UniversalRenderPipelineAsset.Create(rd);
                AssetDatabase.CreateAsset(urp, urpYol);
            }
            var so = new SerializedObject(urp);
            Ozellik(so, "m_ShadowDistance", p => p.floatValue = 260f);
            Ozellik(so, "m_ShadowCascadeCount", p => p.intValue = 2);
            Ozellik(so, "m_MainLightShadowmapResolution", p => p.intValue = 2048);
            Ozellik(so, "m_MainLightShadowsSupported", p => p.boolValue = true);
            Ozellik(so, "m_SoftShadowsSupported", p => p.boolValue = true);
            Ozellik(so, "m_SupportsHDR", p => p.boolValue = true);
            Ozellik(so, "m_MSAA", p => p.intValue = 2);
            Ozellik(so, "m_RenderScale", p => p.floatValue = 1f);
            Ozellik(so, "m_AdditionalLightsRenderingMode", p => p.intValue = 0);
            so.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(urp);

            GraphicsSettings.defaultRenderPipeline = urp;
            string[] adlar = QualitySettings.names;
            int eski = QualitySettings.GetQualityLevel();
            for (int i = 0; i < adlar.Length; i++)
            {
                QualitySettings.SetQualityLevel(i, false);
                QualitySettings.renderPipeline = urp;
            }
            QualitySettings.SetQualityLevel(Math.Max(0, adlar.Length - 1), false);
            Debug.Log($"[KY] URP hazır ({adlar.Length} kalite düzeyi, önceki {eski})");
        }

        static Material Mat(string ad, string golgelendirici, Action<Material> f = null)
        {
            string yol = Malzeme + "/" + ad + ".mat";
            var sh = Shader.Find(golgelendirici);
            if (sh == null) throw new Exception("Gölgelendirici bulunamadı: " + golgelendirici);
            var m = AssetDatabase.LoadAssetAtPath<Material>(yol);
            if (m == null) { m = new Material(sh); AssetDatabase.CreateAsset(m, yol); }
            m.shader = sh;
            f?.Invoke(m);
            EditorUtility.SetDirty(m);
            return m;
        }

        static void Malzemeler()
        {
            Mat("Lit", "Universal Render Pipeline/Lit", m => { m.SetFloat("_Smoothness", 0.45f); });
            Mat("LitIsik", "Universal Render Pipeline/Lit", m =>
            {
                m.EnableKeyword("_EMISSION");
                m.SetColor("_EmissionColor", Color.white * 2f);
                m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.None;
            });
            Mat("Su", "Universal Render Pipeline/Lit", m =>
            {
                m.SetColor("_BaseColor", new Color(0.13f, 0.36f, 0.47f));
                m.SetFloat("_Smoothness", 0.88f);
            });
            Mat("Zemin", "KY/Zemin");
            Mat("Gok", "Skybox/Procedural", m =>
            {
                m.SetFloat("_SunSize", 0.04f);
                m.SetFloat("_SunSizeConvergence", 6f);
                m.SetFloat("_AtmosphereThickness", 0.85f);
                m.SetColor("_SkyTint", new Color(0.52f, 0.62f, 0.78f));
                m.SetColor("_GroundColor", new Color(0.46f, 0.50f, 0.46f));
                m.SetFloat("_Exposure", 1.25f);
            });
            Mat("Isik", "Universal Render Pipeline/Unlit", m => m.SetColor("_BaseColor", new Color(1f, 0.85f, 0.4f)));
            // hedef ışık sütunu: toplamalı (additive), çift yüz, derinlik yazmaz
            Mat("Sutun", "Universal Render Pipeline/Unlit", m =>
            {
                m.SetFloat("_Surface", 1f);
                m.SetFloat("_Blend", 2f);
                m.SetFloat("_SrcBlend", (float)BlendMode.One);
                m.SetFloat("_DstBlend", (float)BlendMode.One);
                m.SetFloat("_SrcBlendAlpha", (float)BlendMode.One);
                m.SetFloat("_DstBlendAlpha", (float)BlendMode.One);
                m.SetFloat("_ZWrite", 0f);
                m.SetFloat("_Cull", 0f);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
                m.SetOverrideTag("RenderType", "Transparent");
                m.renderQueue = 3000;
            });
        }

        static void SahneKur()
        {
            var sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var go = new GameObject("Kervan Yolu");
            go.AddComponent<KervanYolu.Oyun>();
            RenderSettings.skybox = AssetDatabase.LoadAssetAtPath<Material>(Malzeme + "/Gok.mat");
            EditorSceneManager.SaveScene(sahne, Sahne);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Sahne, true) };
            Debug.Log("[KY] Sahne kuruldu: " + Sahne);
        }
    }
}
