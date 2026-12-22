# Sunni's Tea Party: Android app (branch android-app)

Wraps the unchanged v1.0.0 game build (dist/app.js is byte-identical) in Capacitor 8.

- Package: app.sunnisteaparty.game, versionName 1.0.0, versionCode 1. minSdk 24 (Android 7.0), targetSdk 36.
- Fully offline. The INTERNET and ACCESS_NETWORK_STATE permissions are removed from the merged manifest.
- Fullscreen/immersive, padded for display cutouts, rotates freely (portrait and landscape).
- Android back button: goes to the game's home screen (presses the game's own home button); on the home screen it leaves the app.
- Icon and splash are drawn from the game's own teapot artwork (src/app.tsx Teapot).

## Build

    npm ci
    node scripts/prepare-android-web.mjs   # builds dist/ and writes www/ with the wrapper CSS + back-button hook
    npx cap sync android
    cd android && ./gradlew assembleRelease   # app/build/outputs/apk/release/app-release-unsigned.apk

Then zipalign and sign with apksigner using the release keystore kept outside the repo
(store: sunnis-tea-party-android-signing/, alias sunnis-tea-party). Future updates must use the same key
and a higher versionCode.

Icon/splash sources: android-assets/*.svg, rendered by android-assets/render-icons.cjs.
