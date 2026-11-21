package com.quickmusicindia.quickgram;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final int REQ_CODE_PERMISSIONS = 1001;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // QG FIX: Android ka Back button - NAYA tareeka (OnBackPressedDispatcher)
        // Purana onBackPressed() naye Android pe call hi nahi hota tha, isliye system seedha app band kar deta tha.
        // Ye callback HAR back press ko pakdega, JS ko dega, aur KHUD kabhi app band nahi karega.
        // Exit sirf tab hoga jab JS me Home pe double-tap hoga -> Capacitor App.exitApp()
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null) {
                    runOnUiThread(() -> webView.evaluateJavascript(
                        "if (typeof window.handleQuickgramBackButton === 'function') { window.handleQuickgramBackButton(); }",
                        null
                    ));
                }
                // Yahan super / finish() KABHI mat bulao - Back ka faisla sirf JS karega
            }
        });
        requestRuntimePermissions();
        setupWebViewPermissions();
    }

    public void requestRuntimePermissions() {
        List<String> needed = new ArrayList<>();
        String[] basePerms = new String[]{
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.READ_CONTACTS
        };
        for (String p : basePerms) {
            if (ContextCompat.checkSelfPermission(this, p) != PackageManager.PERMISSION_GRANTED) {
                needed.add(p);
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            String[] android13Perms = new String[]{
                Manifest.permission.POST_NOTIFICATIONS,
                Manifest.permission.READ_MEDIA_IMAGES,
                Manifest.permission.READ_MEDIA_VIDEO,
                Manifest.permission.READ_MEDIA_AUDIO
            };
            for (String p : android13Perms) {
                if (ContextCompat.checkSelfPermission(this, p) != PackageManager.PERMISSION_GRANTED) {
                    needed.add(p);
                }
            }
        } else {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.BLUETOOTH_CONNECT);
            }
        }
        if (!needed.isEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toArray(new String[0]), REQ_CODE_PERMISSIONS);
        }
    }

    private void setupWebViewPermissions() {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView == null) return;

        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        webView.getSettings().setGeolocationEnabled(true);

        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void requestAll() {
                runOnUiThread(() -> requestRuntimePermissions());
            }
        }, "QuickgramPermissions");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    requestRuntimePermissions();
                    request.grant(request.getResources());
                });
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                requestRuntimePermissions();
                callback.invoke(origin, true, false);
            }
        });
    }

    // QG FIX: Purana onBackPressed() HATA DIYA - naye Android pe ye call hi nahi hota tha,
    // isliye system Back dabate hi app ko Launcher pe phenk deta tha. Ab sirf upar wala Dispatcher chalega.
