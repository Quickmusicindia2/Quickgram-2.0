Quickgram 2.0 — corrected build files
This ZIP contains replacement build files only:
package.json
.github/workflows/build-apk.yml
Apply on GitHub:
Replace the repository's package.json.
Ensure the workflow path is exactly .github/workflows/build-apk.yml.
Keep index.html, app.js, and capacitor.config.json in the repository root.
Add Firebase Android google-services.json to the repository root.
Open GitHub Actions and run Build Quickgram 2.0 Android APK.
The workflow no longer commits a debug keystore into the repository.
Security and feature notes:
Never upload Firebase Admin SDK private keys or service-account JSON files.
Keep Firestore and Storage security rules restrictive.
Chat and blocked-user management in the current app code are placeholders; this is not production-ready.
