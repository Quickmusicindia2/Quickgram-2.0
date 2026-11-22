package com.quickmusicindia.quickgram;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Back button ko hum JS se handle karenge - yahan koi onBackPressed override NAHI karna
        // Isse Capacitor ka default back + JS ka App.addListener('backButton') sahi se chalega
        // Google Sign-In ki sheet bhi cancel nahi hogi
    }
}
