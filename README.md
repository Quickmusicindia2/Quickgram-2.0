# Quickgram - Full Instagram App

## Kya hai isme?
Instagram ke saare features - Feed, Stories, Reels, Highlights, DMs, Group Chat,
Video/Voice Call, Live, Notes, Archive, Close Friends, Collections, Broadcast Channel,
Insights, Scheduled Posts, Shop, Guides, Collab, Remix, Poll/Quiz/Music Stickers,
Threads Share, QR/Nametag, Vanish Mode, Translate, Carousel, Restrict

## Files
- www/index.html = Full UI + Full Features (single file, addon already inside)
- www/app.js = Original Firebase logic (matlab tumhara purana code)
- www/instagram-features.js = Naye features ka addon (alag se bhi use kar sakte ho)
- android/.../MainActivity.java = Android permissions + WebView
- .github/workflows/build.yml = GitHub se APK banane wala workflow

## Kaise chalaye?
1. ZIP ko extract karo
2. Apne Capacitor project me www/ folder ko replace karo
3. Firebase config already app.js me hai (quickgram-28049)
4. Build:
   npx cap sync android
   npx cap open android
   ya GitHub Actions se APK banao - Actions > Build Quickgram Android APK > Run

## All Features button
App kholte hi neeche right me "All Features" button milega - wahan se saare naye features khulenge.
