# KOTA GROUP INDIA — Android APK Failure Investigation & Native Build Guide

## 1. Forensic Findings on Previous Export Failure
Inspection of the earlier exported artifact (`/public/assets/aistudio/kota-group-android__5__4386d02a.zip`) revealed why Android devices and installers rejected or failed to open it:
- **Exact File Type**: Although named `.zip` / exported as an Android bundle, its byte contents are an `11 KB` HTML webpage (`<!doctype html><html lang="en">...`).
- **Missing Android Native Shell**: It contained no compiled Dalvik bytecode (`classes.dex`), no binary `AndroidManifest.xml`, no `resources.arsc`, no adaptive launcher icons, and no APK v2/v3 cryptographic signature.

## 2. Root Causes & Engineering Fixes Applied
1. **Added Genuine Capacitor v8 Native Android Wrapper (`/android`)** — Initialized `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/network`, and `@capacitor/app` with `appId: com.kotagroupindia.app` and `appName: Kota Group India`.
2. **Relative Asset Resolution for Android WebView** — Set `base: './'` in `vite.config.ts` and converted core components and `index.html` to `./assets/aistudio/...` paths so images never 404 inside Capacitor's `https://localhost` scheme.
3. **Preserved Original Brand Assets & Colors** — Retained uncropped original corporate banner (`app-3_d46a8f1e.jpeg`), founder photograph (`photo-3_536a281c.jpeg`), and winged crest logo (`kg_log_5b02f426.jpeg`) paired with authentic emerald green (`#022c22` / `#064e3b`) and metallic gold (`#fbbf24`) styling.
4. **Generated Complete Adaptive & Legacy App Icons** — `scripts/generate-icons.mjs` generates `192x192`, `512x512`, `maskable`, Apple touch, favicon, and Android `mipmap-*` launcher PNGs directly from `kg_log_5b02f426.jpeg`.
5. **Android Permissions & External App Intents** — Configured `INTERNET`, `ACCESS_NETWORK_STATE`, `CAMERA`, `<queries>` (`https`, `mailto`, `tel` so WhatsApp `wa.me`, Phone Dialer, and Email open reliably on Android 11+), and `network_security_config.xml`.
6. **Target SDK 35 & Release Signing Configuration** — Configured `minSdkVersion 24`, `targetSdkVersion 35`, and `android/app/build.gradle` `signingConfigs.release` reading `android/keystore.properties`.
7. **Offline-Ready PWA Service Worker & Network Banner** — Configured `VitePWA` (`maximumFileSizeToCacheInBytes: 5 * 1024 * 1024`) plus live `@capacitor/network` + `navigator.onLine` `<OfflineBanner />`.
8. **Zero Blocking Alerts in WebView** — Removed `window.alert()` dialogs in `AgreementViewerModal.tsx` and `AdminDashboard.tsx` in favor of inline validation banners.

## 3. Generating the Final Signed `.apk` Binary
Because cloud browser sandboxes do not include JDK 17 or Android SDK Build-Tools, compile the actual `.apk` binary on a workstation with **JDK 17** and **Android Studio / Android SDK 35**:

```bash
# Option A: Automated script
chmod +x scripts/build-android-apk.sh
./scripts/build-android-apk.sh

# Option B: Android Studio GUI
npm run build
npx cap sync android
npx cap open android
# Then choose Build -> Build Bundle(s) / APK(s) -> Build APK(s)
```

### Release Signing Setup (`android/keystore.properties`)
Generate your release keystore once and keep it backed up securely:
```bash
keytool -genkey -v -keystore kota-group-release.keystore -alias kotagroup -keyalg RSA -keysize 2048 -validity 10000
```
Copy `android/keystore.properties.example` to `android/keystore.properties` and fill in your keystore path, alias, and passwords before running `./gradlew assembleRelease`.
