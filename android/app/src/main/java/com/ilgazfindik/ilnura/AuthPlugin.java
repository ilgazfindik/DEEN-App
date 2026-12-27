package com.ilgazfindik.ilnura;

import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import androidx.browser.customtabs.CustomTabsIntent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Sign-in with Google or Apple through Supabase, the Android side of ios/App/App/AuthSession.swift:
 *   webAuth({ url, scheme }) -> { url: "ilnura://auth-callback?code=..." }
 * The provider's page opens in a browser tab on top of the app; the ilnura:// link it ends with brings the app back.
 * Closing the tab rejects with code "cancelled". The links in the account e-mails arrive the same way and are passed on
 * as a "url" event (kept until the page listens) and through pendingURL() for a cold start.
 */
@CapacitorPlugin(name = "DeenAuth")
public class AuthPlugin extends Plugin {

    private PluginCall waiting;
    private boolean left;
    private String pending;
    private final Handler main = new Handler(Looper.getMainLooper());

    @Override
    public void load() {
        received(getActivity().getIntent());
    }

    @PluginMethod
    public void webAuth(PluginCall call) {
        Uri url = Uri.parse(call.getString("url", ""));
        if (!"https".equals(url.getScheme())) {
            call.reject("A https sign-in URL is required", "bad_url");
            return;
        }
        main.post(() -> {
            if (waiting != null) waiting.reject("Sign-in was cancelled", "cancelled");
            waiting = call;
            left = false;
            try {
                new CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(getActivity(), url);
            } catch (Exception e) {
                waiting = null;
                call.reject("No browser to sign in with", "failed");
            }
        });
    }

    /** The last ilnura:// link that opened the app, once (cleared when read). */
    @PluginMethod
    public void pendingURL(PluginCall call) {
        JSObject result = new JSObject();
        if (pending != null) result.put("url", pending);
        pending = null;
        call.resolve(result);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        received(intent);
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        if (waiting != null) left = true;
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        final PluginCall call = waiting;
        if (call == null || !left) return;
        // The link is delivered before this; without one the learner closed the tab.
        main.postDelayed(() -> {
            if (waiting != call) return;
            waiting = null;
            call.reject("Sign-in was cancelled", "cancelled");
        }, 700);
    }

    private void received(Intent intent) {
        Uri link = intent == null ? null : intent.getData();
        if (link == null || !"ilnura".equals(link.getScheme())) return;
        // Android hands the same intent over again when the activity is rebuilt.
        intent.setData(null);
        JSObject result = new JSObject();
        result.put("url", link.toString());
        if (waiting != null) {
            PluginCall call = waiting;
            waiting = null;
            call.resolve(result);
            return;
        }
        pending = link.toString();
        notifyListeners("url", result, true);
    }
}
