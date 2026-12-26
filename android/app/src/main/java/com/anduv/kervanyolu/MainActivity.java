package com.anduv.kervanyolu;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Ekran uyanık kalsın: oyun/uygulama açıkken dokunulmasa da kararmasın (sürüş sırasında)
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Geri tuşu: açık panel (Ayarlar, Nasıl Oynanır) ya da soru varsa yalnız bir adım geri gider (index.html panelGeri), yoksa eskisi gibi
        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null || getBridge().getWebView() == null) { olagan(); return; }
                getBridge().getWebView().evaluateJavascript("typeof panelGeri==='function'&&panelGeri(1)", v -> { if (!"true".equals(v)) olagan(); });
            }
            private void olagan() {
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
                setEnabled(true);
            }
        });
    }
    // SES KORUYUCU (Mr. Anduv! standardı, 22 Kas 2026): uygulamaya dönünce web sesini uyandır
    private int sesNesil = 0;
    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                final android.webkit.WebView w = getBridge().getWebView();
                final int n = ++sesNesil;   // yeni dönüş eskisinin gecikmiş çağrısını geçersiz kılar
                // Eski bir dönüşün gecikmiş çağrısı (n != sesNesil) yeni dönüşün sonucunu ezmesin diye atlanır.
                final String js = "window.sesKurtar&&window.sesKurtar()";
                final Runnable r = () -> { if (n == sesNesil) w.evaluateJavascript(js, null); };
                w.onResume();
                w.resumeTimers();
                w.postDelayed(r, 250);
                w.postDelayed(r, 1000);
            }
        } catch (Exception e) { }
    }
}
