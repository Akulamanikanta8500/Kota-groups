#!/usr/bin/env bash
set -euo pipefail

echo "=== KOTA GROUP INDIA — Android APK Build Pipeline ==="
echo "1. Building production Vite + PWA web bundle..."
npm run build

echo "2. Syncing web assets & plugins to /android..."
npx cap sync android

echo "3. Generating app launcher icons from original winged crest..."
node scripts/generate-icons.mjs

echo "4. Checking JDK 17 & Android SDK availability..."
if ! command -v java >/dev/null 2>&1; then
  echo "ERROR: java (JDK 17+) is not installed on this machine."
  echo "Install JDK 17 + Android Studio (SDK 35), or open the /android folder in Android Studio -> Build -> Build APK(s)."
  exit 1
fi

if [ ! -f "android/gradlew" ]; then
  echo "ERROR: android/gradlew not found."
  exit 1
fi

chmod +x android/gradlew
cd android

echo "5. Building Debug APK..."
./gradlew assembleDebug

if [ -f "keystore.properties" ]; then
  echo "6. keystore.properties found — Building Signed Release APK..."
  ./gradlew assembleRelease
  echo "Release APK: android/app/build/outputs/apk/release/app-release.apk"
else
  echo "6. No android/keystore.properties found — Building Unsigned Release APK..."
  echo "   Copy android/keystore.properties.example to android/keystore.properties with your keystore credentials for Play Store signing."
  ./gradlew assembleRelease
  echo "Unsigned Release APK: android/app/build/outputs/apk/release/app-release-unsigned.apk"
fi

echo "Debug APK: android/app/build/outputs/apk/debug/app-debug.apk"
echo "=== Build Complete ==="
