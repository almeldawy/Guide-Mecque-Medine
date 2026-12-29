package fr.almeldawy.guidemecquemedine;

import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Pont avec la page : window.AndroidGuide.ecran(true) garde l'écran allumé (réglage « Garder l'écran allumé »). */
@CapacitorPlugin(name = "GuideNatif")
public class GuidePlugin extends Plugin {
    @Override
    public void load() {
        getBridge().getWebView().addJavascriptInterface(new Api(), "AndroidGuide");
    }

    class Api {
        @JavascriptInterface
        public void ecran(final boolean allume) {
            getActivity().runOnUiThread(() -> {
                if (allume) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
