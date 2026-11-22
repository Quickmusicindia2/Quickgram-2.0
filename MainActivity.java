package com.quickmusicindia.quickgram;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Google Login ko BridgeActivity khud handle karta hai.
        // Yahan onBackPressed override NAHI hai, isliye Google sheet cancel nahi hogi.
    }
}
