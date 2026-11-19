# Quickgram v4.4.28 — Permissions + Audio/Video Call + Chat Update

## ZIP Contents
1. `index.html` — Updated UI (Bottom bar hidden inside chats, App Permissions button in Settings, Call UI with Flip Camera).
2. `app.js` — Runtime permission requester (Camera, Mic, Location, Notifications, Media) + WebRTC Audio/Video Calls + Single-Message Hold Menu (Unsend / Delete for everyone / Delete for me).
3. `firestore.rules` — Updated rules including `/calls/{callId}/candidates/{candidateId}`.
4. `android/app/src/main/AndroidManifest.xml` — All Instagram-style Android permissions (`CAMERA`, `RECORD_AUDIO`, `READ_MEDIA_IMAGES`, `READ_MEDIA_VIDEO`, `ACCESS_FINE_LOCATION`, `POST_NOTIFICATIONS`, `READ_CONTACTS`, `BLUETOOTH_CONNECT`) + `windowSoftInputMode="adjustResize"`.
5. `android/app/src/main/java/com/quickgram/app/MainActivity.java` — Native Android runtime permission dialog trigger + WebView `onPermissionRequest` & `onGeolocationPermissionsShowPrompt` auto-grant handler.

## How to Apply in Your GitHub / Capacitor Project
1. Replace `index.html`, `app.js`, and `firestore.rules` in your web folder (and run `npx cap copy android` if using a `www/` or `dist/` build folder).
2. Replace `android/app/src/main/AndroidManifest.xml` with the provided `AndroidManifest.xml`.
3. Update your `MainActivity.java` (keep your exact `package ...;` line at the top if your package ID differs from `com.quickgram.app`).
4. Rebuild your APK (`./gradlew assembleDebug` or Android Studio Build APK).
