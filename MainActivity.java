package com.quickmusicindia.quickgram;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onBackPressed() {
        try {
            if (getBridge() != null && getBridge().getWebView() != null && getBridge().getWebView().canGoBack()) {
                getBridge().getWebView().goBack();
                return;
            }
        } catch (Exception e) {
            // fall through to default
        }
        super.onBackPressed();
    }
}
