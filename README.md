# Quickgram 2.0 — Android-first social app starter

## Included now
- Firebase Email/Password authentication (after config)
- Firestore-backed posts, likes, comments
- Image upload to Firebase Storage (max 5 MB)
- User discovery and follow requests
- Private-by-default profile creation
- Report submission
- Dark purple responsive UI
- GitHub Actions debug APK build

## Important: this is an MVP starter, not a production-ready social network
The app is not yet fully complete. In this version, follows are requests with basic accept flow; feed query currently displays public profiles and own posts; chat screen is a placeholder and mutual-connection messaging is NOT implemented. Blocking, notification delivery, moderation/admin tools, and privacy-filtered server queries need further work. Do not launch publicly or collect sensitive information until rules, privacy behavior, and moderation are reviewed and tested.

## Step A — Create Firebase project on Android phone
1. Open https://console.firebase.google.com in Chrome; use Desktop site if needed.
2. Create project `quickgram-app` (or another unique project ID).
3. Add a Web App (</>) named Quickgram.
4. Copy the Firebase config object shown.
5. Authentication > Sign-in method > enable Email/Password.
6. Firestore Database > Create database. Start in production mode.
7. Storage > Get started.
8. Firestore > Rules: paste `firebase/firestore.rules`, Publish.
9. Storage > Rules: paste `firebase/storage.rules`, Publish.
10. In this ZIP, open `www/app.js` and replace all `PASTE_...` values in `firebaseConfig` with the Web App config values. Keep the quotes and commas.
11. Save `app.js`.

## Step B — Upload to GitHub from phone
1. Extract this ZIP.
2. Open your existing GitHub Quickgram repository.
3. Upload/replace the files from this project: `index.html`, `app.js`, `package.json`, `capacitor.config.json`, `README.md`, `firebase/firestore.rules`, `firebase/storage.rules`, and `.github/workflows/build-apk.yml`.
4. Ensure `.github/workflows/build-apk.yml` is at that exact path.
5. Commit to `main`.

## Step C — Build APK
1. GitHub repository > Actions.
2. Select `Build Quickgram 2.0 Android APK`.
3. Press Run workflow.
4. Wait for green Success.
5. Open the run > Artifacts > `Quickgram-2.0-debug-apk`.
6. Download ZIP, extract, install `app-debug.apk`.

## Safety / security notes
- Firebase Web API keys are client identifiers, not secrets. Never put service-account JSON, private keys, or admin credentials in the app/repository.
- Firestore and Storage rules are essential. Test them using Firebase Rules Playground before public use.
- The included Firestore rules restrict post reads to the author and accepted followers. The app feed queries your own posts and posts from accounts you follow. Review and test the rules before any public release.
- This project does not include production-grade moderation, age assurance, abuse prevention, or secure direct messaging. Keep accounts private, avoid location collection, and do not enable open DMs.
- For a public app, add server-side moderation, rate limits/App Check, deletion/export workflows, privacy policy, and adult/admin review before release.
