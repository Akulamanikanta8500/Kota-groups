import React, { useState } from 'react';
import {
  Mail,
  Phone,
  Bell,
  Download,
  Lock,
  Smartphone,
  X,
  Headset
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { LanguageSelector } from '../accessibility/LanguageSelector';
import { SpeakButton } from '../accessibility/SpeakButton';

interface MainHeaderProps {
  onOpenMobileMenu: () => void;
  mobileMenuOpen: boolean;
  onOpenAdmin: () => void;
  onOpenApkDiagnostics: () => void;
  onOpenTechnicalWing: () => void;
  onOpenWhatsAppSettings: () => void;
}

export const MainHeader: React.FC<MainHeaderProps> = ({
  onOpenMobileMenu,
  mobileMenuOpen,
  onOpenAdmin,
  onOpenApkDiagnostics,
  onOpenTechnicalWing,
  onOpenWhatsAppSettings
}) => {
  const { notifications } = useApp();
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();

  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleInstallClick = async () => {
    if (isInstallable) {
      await promptInstall();
    } else {
      setShowInstallHelp(true);
    }
  };

  return (
    <>
      <header className="w-full bg-[#022c22] text-[#ecfdf5] border-b-2 border-[#fbbf24]/50 select-none">
        {/* Top Multilingual & Voice Accessibility Utility Strip (Desktop + Mobile) */}
        <div className="bg-[#011e17] border-b border-emerald-900/80 px-3 sm:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="hidden sm:inline text-[11px] font-semibold text-emerald-200">
              Select Indian Language &amp; Voice Assistance
            </span>
            <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
              <LanguageSelector variant="emerald" compact />
              <SpeakButton variant="gold" compact />
            </div>
          </div>
        </div>

        {/* Desktop Header: 100px Height */}
        <div className="hidden md:flex h-[100px] max-w-7xl mx-auto px-6 items-center justify-between gap-4">
          {/* Left: Official Original Winged Crest Logo & Brand Title */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-[75px] h-[75px] rounded-xl overflow-hidden bg-[#064e3b] border-2 border-[#fbbf24] shadow-lg flex items-center justify-center shrink-0">
              <img
                src="./assets/aistudio/kg_log_5b02f426.jpeg"
                alt="KOTA GROUP INDIA Official Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-white font-display">
                  KOTA GROUP INDIA
                </h1>
                <span className="text-[11px] font-bold text-[#022c22] bg-[#fbbf24] px-2 py-0.5 rounded tracking-wide">
                  Partnership Firm Registration No. 29/2017
                </span>
              </div>
              <p className="text-xs text-[#fde68a] font-semibold tracking-wide truncate">
                Together for a Better Tomorrow · A System for the People &amp; Future Generations
              </p>
              <p className="text-[11px] text-[#a7f3d0] truncate">
                Founder &amp; Chairman: <strong className="text-white">Sri Kota Narasimha Murthy</strong> · Arilova, Visakhapatnam
              </p>
            </div>
          </div>

          {/* Right: Contact, Notifications, Install App, APK Info */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex flex-col items-end gap-1 text-xs pr-2 border-r border-emerald-800">
              <a
                href="mailto:kotagroup2017@gmail.com"
                className="flex items-center gap-1.5 text-[#a7f3d0] hover:text-[#fbbf24] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span className="font-medium">kotagroup2017@gmail.com</span>
              </a>
              <a
                href="tel:8247214979"
                className="flex items-center gap-1.5 text-[#a7f3d0] hover:text-[#fbbf24] transition-colors font-mono"
              >
                <Phone className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span className="font-bold tracking-wider">8247214979</span>
              </a>
            </div>

            {/* Notification Bell -> WhatsApp Notification Settings Page */}
            <button
              type="button"
              onClick={onOpenWhatsAppSettings}
              aria-label="WhatsApp Notification Settings"
              title="Open WhatsApp Notification Settings"
              className="relative w-11 h-11 rounded-xl bg-[#064e3b] hover:bg-[#047857] border border-[#fbbf24]/40 flex items-center justify-center text-[#fbbf24] transition cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#fbbf24] text-[#022c22] text-[10px] font-black flex items-center justify-center shadow">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Install App / Android Info */}
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="h-11 px-3.5 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 text-[#022c22] font-black text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{isInstallable ? 'Install App' : 'Mobile App'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenTechnicalWing}
              className="h-11 px-3 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/70 text-xs font-black flex items-center gap-1.5 shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
              title="Open KOTA GROUP INDIA Technical Wing Support"
            >
              <Headset className="w-4 h-4 shrink-0" />
              <span>TECHNICAL WING</span>
            </button>

            <button
              type="button"
              onClick={onOpenApkDiagnostics}
              className="h-11 px-3 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-[#fde68a] border border-emerald-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              title="Android APK Diagnostics & Readiness"
            >
              <Smartphone className="w-4 h-4 text-[#fbbf24]" />
              <span className="hidden xl:inline">APK Guide</span>
            </button>
          </div>
        </div>

        {/* Mobile Header: 70px Height */}
        <div className="flex md:hidden h-[70px] px-2.5 items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-[42px] h-[42px] rounded-xl overflow-hidden bg-[#064e3b] border-2 border-[#fbbf24] shadow flex items-center justify-center shrink-0">
              <img
                src="./assets/aistudio/kg_log_5b02f426.jpeg"
                alt="Kota Group Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-[13px] sm:text-base font-black tracking-tight text-white font-display leading-tight truncate">
                KOTA GROUP INDIA
              </h1>
              <p className="text-[9px] text-[#fde68a] font-semibold leading-tight truncate">
                Partnership Firm Registration No. 29/2017
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenTechnicalWing}
              className="h-10 px-2 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/80 text-[10px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title="Open Technical Wing"
            >
              <Headset className="w-3.5 h-3.5 shrink-0" />
              <span>TECHNICAL WING</span>
            </button>

            {/* Notifications Bell -> WhatsApp Notification Settings Page */}
            <button
              type="button"
              onClick={onOpenWhatsAppSettings}
              aria-label="WhatsApp Notification Settings"
              title="Open WhatsApp Notification Settings"
              className="relative w-10 h-10 rounded-xl bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]/40 flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-3.5 px-1 rounded-full bg-[#fbbf24] text-[#022c22] text-[8px] font-black flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Mobile Admin Shortcut */}
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Main Admin"
              className="w-10 h-10 rounded-xl bg-[#064e3b] text-[#fde68a] border border-emerald-700 flex items-center justify-center cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#fbbf24]" />
            </button>

            {/* Menu Trigger */}
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Toggle navigation menu"
              className="w-10 h-10 rounded-xl bg-[#fbbf24] text-[#022c22] font-black flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <div className="w-4 h-3 flex flex-col justify-between">
                  <span className="w-full h-0.5 bg-[#022c22] rounded-full" />
                  <span className="w-full h-0.5 bg-[#022c22] rounded-full" />
                  <span className="w-full h-0.5 bg-[#022c22] rounded-full" />
                </div>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Install / Android App Instructions Modal */}
      {showInstallHelp && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#022c22] text-white border-2 border-[#fbbf24] rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#fbbf24] flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                <span>Install KOTA GROUP INDIA App</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallHelp(false)}
                className="w-8 h-8 rounded-lg bg-[#064e3b] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#ecfdf5] leading-relaxed">
              This mobile application runs smoothly offline-capable on Android &amp; iOS as an installable Progressive Web App AND ships with a full Capacitor Android Studio native wrapper project in <code className="text-[#fbbf24]">/android</code>.
            </p>
            {isIOS ? (
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs space-y-1">
                <p className="font-bold text-[#fde68a]">iPhone / Safari Installation:</p>
                <p>1. Tap the <strong>Share</strong> icon in Safari toolbar.</p>
                <p>2. Select <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs space-y-1">
                <p className="font-bold text-[#fde68a]">Android Chrome Installation:</p>
                <p>1. Open Chrome menu (⋮) and tap <strong>Add to Home screen</strong> / <strong>Install app</strong>.</p>
                <p>2. Or build the native signed APK using Android Studio via the included APK Build Guide.</p>
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowInstallHelp(false);
                  onOpenApkDiagnostics();
                }}
                className="px-4 py-2 rounded-xl bg-[#064e3b] border border-[#fbbf24]/50 text-[#fde68a] text-xs font-bold cursor-pointer"
              >
                View APK Report
              </button>
              <button
                type="button"
                onClick={() => setShowInstallHelp(false)}
                className="px-4 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
