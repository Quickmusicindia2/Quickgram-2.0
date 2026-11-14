# Quickgram 2.0.1 — Android-first starter

## Included
- Firebase email/password authentication
- Google sign-in integration using Capgo Social Login (requires correct Google OAuth setup)
- Text-only posts, feed, likes, comments
- Basic user discovery and follow requests
- Basic report submission
- Android APK build through GitHub Actions

## No paid photo storage
This version intentionally removes Firebase Storage and photo uploads. Posts are text-only so you can continue without setting up a paid Storage billing account.

## Firebase setup
1. Create a Firebase project and register an Android app with package ID `com.quickmusicindia.quickgram`.
2. Download its `google-services.json` and replace the included file. Do not upload private service-account keys.
3. Enable Authentication providers: Email/Password and Google.
4. Create a Cloud Firestore database and publish `firebase/firestore.rules` in Firestore Rules.
5. Add your Android app SHA-1 and SHA-256 fingerprints in Firebase Project Settings. Google sign-in also requires a valid Web OAuth client ID in `app.js` (`WEB_CLIENT_ID`). Confirm that it belongs to this Firebase project.
6. Confirm Google sign-in on a real Android build. OAuth configuration can require additional setup; enabling the provider alone is not enough.

## Build APK
Upload the project files to the root of your GitHub repository, preserving `.github/workflows/build-apk.yml` and `firebase/`. Then open GitHub Actions and run **Build Quickgram Android APK**. Download the artifact `Quickgram-2.0.1-debug-apk` when the workflow succeeds.

## Important limitations
This is a starter MVP, not a finished public social network. Chat, block management, push notifications, profile editing, admin moderation, rate limits, and production privacy controls are not implemented. Firestore rules here are a basic authenticated prototype and should be reviewed and tested before real users or public launch. Avoid posting personal details. Do not use this starter with strangers or expose users' private information.
