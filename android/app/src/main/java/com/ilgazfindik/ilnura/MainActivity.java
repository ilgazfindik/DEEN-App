package com.ilgazfindik.ilnura;

import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.BridgeActivity;
import java.util.Collections;

/** Hosts the web app and registers the app's own native plugins. */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AuthPlugin.class);
        registerPlugin(FilesPlugin.class);
        super.onCreate(savedInstanceState);
        turn(getResources().getConfiguration());
        final WebView web = getBridge().getWebView();
        // Text keeps the size the pages were designed for; Android would otherwise enlarge it a second time.
        web.getSettings().setTextZoom(100);
        // A debug build gets the developer tools, like a TestFlight build on iPhone. A release build never does.
        if (BuildConfig.DEBUG && WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(web, "window.__ILNURA_TESTFLIGHT__=true;", Collections.singleton("https://localhost"));
        }
        // The back button or gesture closes what is open in the app (window.DEEN_BACK in assets/design/home.js). When
        // nothing is left to close, the app goes to the background instead of ending.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("(function(){try{return window.DEEN_BACK?window.DEEN_BACK()===true:false}catch(e){return false}})()", used -> {
                    if (!"true".equals(used)) moveTaskToBack(true);
                });
            }
        });
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        turn(newConfig);
    }

    /** Phones stay upright; tablets and unfolded phones turn freely (a fixed direction would leave them black bars). */
    private void turn(Configuration screen) {
        int wanted = screen.smallestScreenWidthDp < 600
            ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
            : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        if (getRequestedOrientation() != wanted) setRequestedOrientation(wanted);
    }
}
