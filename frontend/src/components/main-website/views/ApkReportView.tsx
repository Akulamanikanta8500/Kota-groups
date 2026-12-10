import React from 'react';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import {
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';

interface ApkReportViewProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
}

const DIAGNOSTICS_ITEMS = [
  {
    issue: '1. Previous AI Studio Export (kota-group-android__5__.zip) Was Not a Binary APK',
    cause:
      'Forensic inspection showed the uploaded 11KB file actually contained raw <!doctype html> rather than an Android APK archive, DEX bytecode, AndroidManifest.xml, or Capacitor wrapper.',
    solution:
      'Replaced fake export artifacts with a genuine Capacitor Android Studio native project (/android) + VitePWA offline web bundle synced to assets/public.'
  },
  {
    issue: '2. Missing Native Capacitor Android Project Structure',
    cause:
      'Previous codebase had only React Vite web files without @capacitor/android, Gradle wrapper, or AndroidManifest.xml.',
    solution:
      'Installed @capacitor/core, @capacitor/cli, @capacitor/android, @capacitor/network, and @capacitor/app; initialized /capacitor.config.ts and /android native wrapper.'
  },
  {
    issue: '3. Absolute Asset Paths (/assets/...) Breaking Inside Android WebView',
    cause:
      'Hardcoded leading slashes fail or resolve inconsistently when loaded under WebView custom schemes or subpaths.',
    solution:
      'Configured base: "./" in vite.config.ts and updated core mobile components and index.html to use relative ./assets/aistudio/... paths.'
  },
  {
    issue: '4. Missing Adaptive Launcher Icons & PWA Icons From Original Logo',
    cause:
      'Default placeholder launcher icons caused generic icons or build resource failures.',
    solution:
      'Built scripts/generate-icons.mjs using sharp against original kg_log_5b02f426.jpeg to generate all PWA icons and Android mipmap-* density launcher icons.'
  },
  {
    issue: '5. Unconfigured Android Permissions & External App Intents',
    cause:
      'WhatsApp sharing (wa.me), Phone dialer (tel:), Email (mailto:), Live Camera capture, and Network detection fail on Android 11+ without <uses-permission> and <queries>.',
    solution:
      'Added INTERNET, ACCESS_NETWORK_STATE, CAMERA permissions, network_security_config.xml, and explicit <queries> intents in AndroidManifest.xml.'
  },
  {
    issue: '6. Outdated Target SDK & Signing Configuration',
    cause:
      'Release APKs without targetSdk 35, release signingConfigs, and ProGuard keep rules fail installation or Play Store checks.',
    solution:
      'Configured minSdkVersion 24, targetSdkVersion 35, keystore.properties loader, and reproducible scripts/build-android-apk.sh.'
  },
  {
    issue: '7. Offline Startup / Service Worker Missing',
    cause:
      'WebView or PWA without Workbox precaching displays white/error screens when offline.',
    solution:
      'Integrated VitePWA with Workbox precache (5MB file cap covering all original brand JPEG assets) plus live OfflineBanner.'
  },
  {
    issue: '8. Unhandled window.alert Dialogs Blocking WebView',
    cause:
      'Browser window.alert() calls cause frozen modals or suppressed dialogs inside Android WebView.',
    solution:
      'Replaced all window.alert calls with non-blocking inline UI error banners.'
  }
];

export const ApkReportView: React.FC<ApkReportViewProps> = ({ onSelectTab }) => {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-6">
      <button
        type="button"
        onClick={() => onSelectTab('home')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fbbf24] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-[#064e3b] border-2 border-[#fbbf24] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-800 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#022c22] border border-[#fbbf24] flex items-center justify-center shrink-0">
              <Smartphone className="w-6 h-6 text-[#fbbf24]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-display">
                Android APK Investigation &amp; Build Guide
              </h1>
              <p className="text-xs text-[#fde68a] mt-1">
                Root-Cause Audit of Previous APK Failure · Native Capacitor Android Wrapper Readiness
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto px-3 py-1.5 rounded-full bg-emerald-950 border border-[#fbbf24]/50 text-[#fbbf24] text-xs font-black">
            Package: com.kotagroupindia.app
          </span>
        </div>

        {/* Sandbox Environment Transparency Banner */}
        <div className="p-4 rounded-xl bg-amber-950/90 border border-[#fbbf24] text-xs text-amber-100 space-y-2">
          <p className="font-black text-[#fbbf24] flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Environment Verification Notice (Cloud Linux Container vs. Android SDK)</span>
          </p>
          <p className="leading-relaxed">
            This cloud sandbox runs Node.js &amp; Capacitor CLI to bundle and sync the full native <code className="text-white">/android</code> project, icons, and web assets. Because JDK 17 and Android SDK (Gradle / <code className="text-white">sdkmanager</code>) are not installed inside the web preview container, compiling the final binary <code className="text-white">.apk</code> file is executed locally or in Android Studio using the single command below.
          </p>
        </div>

        {/* Root Causes & Solutions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DIAGNOSTICS_ITEMS.map((item) => (
            <div
              key={item.issue}
              className="p-4 rounded-xl bg-[#022c22] border border-emerald-800 space-y-2 text-xs"
            >
              <h3 className="font-black text-[#fbbf24] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item.issue}</span>
              </h3>
              <p className="text-[#a7f3d0] leading-relaxed">
                <strong className="text-white">Root Cause:</strong> {item.cause}
              </p>
              <p className="text-[#ecfdf5] leading-relaxed">
                <strong className="text-emerald-400">Solution Implemented:</strong> {item.solution}
              </p>
            </div>
          ))}
        </div>

        {/* Build & Install Instructions */}
        <div className="p-5 rounded-xl bg-[#011c16] border border-[#fbbf24]/40 space-y-3">
          <h3 className="text-sm font-black text-[#fbbf24] flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            <span>One-Command Signed APK Compilation (Requires JDK 17 + Android SDK 35)</span>
          </h3>
          <pre className="p-3.5 rounded-lg bg-black/60 text-emerald-200 font-mono text-xs overflow-x-auto">
{`# 1. Build PWA bundle & sync into /android native wrapper
npm run build && npx cap sync android

# 2. Generate Debug & Release APKs via Gradle
./scripts/build-android-apk.sh`}
          </pre>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a7f3d0] pt-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#fbbf24]" />
              <span>Full documentation saved in <strong className="text-white">/APK_INVESTIGATION_AND_BUILD_GUIDE.md</strong></span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
