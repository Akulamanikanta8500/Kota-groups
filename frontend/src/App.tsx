/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { KotaMainWebsite } from './components/main-website/KotaMainWebsite';
import { SubPortalLayout } from './components/SubPortalLayout';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AgreementViewerModal } from './components/AgreementViewerModal';
import { KectMobileApp } from './components/kect-app/KectMobileApp';
import { KectProvider } from './components/kect-app/KectContext';
import { LanguageVoiceProvider, useLanguageVoice } from './context/LanguageVoiceContext';
import { VoiceAssistantModal } from './components/accessibility/VoiceAssistantModal';
import { RegionalPortalView } from './components/regional/RegionalPortalView';
import { SecurityGuard } from './components/common/SecurityGuard';
import { Info, X } from 'lucide-react';

function TranslationNoticeBar() {
  const { translationNotice, isExcludedCircle, selectedLang } = useLanguageVoice();
  const [dismissedForLang, setDismissedForLang] = useState<string | null>(null);

  if (isExcludedCircle || !translationNotice || dismissedForLang === selectedLang) {
    return null;
  }

  return (
    <div
      data-no-translate="true"
      className="bg-[#064e3b] border-b border-amber-400/40 text-amber-100 text-xs px-4 py-1.5 flex items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2">
        <Info className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>{translationNotice}</span>
      </div>
      <button
        type="button"
        onClick={() => setDismissedForLang(selectedLang)}
        className="text-amber-300 hover:text-white font-bold px-2 cursor-pointer"
        aria-label="Dismiss language notice"
      >
        ✕
      </button>
    </div>
  );
}

function MainAppInner() {
  const {
    activePortalId,
    closePortal,
    isAdminLoggedIn,
    kectMainAdminActive,
    agreements,
    viewAgreement,
    setViewAgreement,
    updateAgreementStatus
  } = useApp();

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showRegionalWhatsApp, setShowRegionalWhatsApp] = useState(false);
  const [regionalClaimToken, setRegionalClaimToken] = useState<string | null>(null);

  useEffect(() => {
    const checkRegionalClaimHash = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#regional-claim=')) {
        const token = decodeURIComponent(hash.replace('#regional-claim=', '')).trim();
        if (token) {
          setRegionalClaimToken(token);
          setShowRegionalWhatsApp(true);
        }
      }
    };
    checkRegionalClaimHash();
    window.addEventListener('hashchange', checkRegionalClaimHash);
    return () => window.removeEventListener('hashchange', checkRegionalClaimHash);
  }, []);

  const handleOpenAdmin = () => {
    if (isAdminLoggedIn) {
      setShowAdminDashboard(true);
    } else {
      setShowAdminLogin(true);
    }
  };

  useEffect(() => {
    if (!isAdminLoggedIn && showAdminDashboard) {
      setShowAdminDashboard(false);
    }
  }, [isAdminLoggedIn, showAdminDashboard]);

  const handleLoginSuccess = () => {
    setShowAdminLogin(false);
    setShowAdminDashboard(true);
  };

  return (
    <div className="min-h-screen bg-[#022c22] text-[#ecfdf5] font-sans">
      <SecurityGuard isVerifiedMainAdmin={isAdminLoggedIn || kectMainAdminActive} />
      <TranslationNoticeBar />

      {/* Either display isolated KECT mobile app, company sub-portal, or KOTA GROUP INDIA main app */}
      {activePortalId === 'kota_education_and_charitable_trust' ? (
        <KectMobileApp onClose={closePortal} onOpenAdmin={handleOpenAdmin} />
      ) : activePortalId ? (
        <SubPortalLayout key={activePortalId} companyId={activePortalId} />
      ) : (
        <KotaMainWebsite onOpenAdmin={handleOpenAdmin} />
      )}

      {/* Voice Accessibility Assistant Modal (automatically suppressed for Indians Power) */}
      <VoiceAssistantModal />

      {/* Admin Login Dialog */}
      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSuccess={handleLoginSuccess}
        onOpenRegionalWhatsApp={() => setShowRegionalWhatsApp(true)}
      />

      {/* Dedicated Responsive Two-Panel Regional Portal */}
      {showRegionalWhatsApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/85 backdrop-blur-xs flex flex-col overflow-hidden">
          <div className="bg-slate-950 text-white px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-sm font-bold">
                KOTA GROUP INDIA — Responsive Regional WhatsApp &amp; Admin Portal
              </h2>
              <p className="text-[11px] text-slate-400">
                Strict Jurisdictional Two-Panel Access · WhatsApp Portal &amp; State / District Admin Portal
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRegionalWhatsApp(false)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label="Close Regional Portal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-slate-100 text-slate-900 p-3 sm:p-6">
            <div className="max-w-[1440px] w-full mx-auto">
              <RegionalPortalView
                initialClaimToken={regionalClaimToken}
                onClaimTokenConsumed={() => setRegionalClaimToken(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Admin Full Management Dashboard */}
      {showAdminDashboard && (
        <AdminDashboard onClose={() => setShowAdminDashboard(false)} />
      )}

      {/* Official Two-Stage Agreement Modal */}
      <AgreementViewerModal
        agreement={viewAgreement}
        onClose={() => setViewAgreement(null)}
        onUpdateStatus={updateAgreementStatus}
        onOpenAdmin={handleOpenAdmin}
      />
    </div>
  );
}

function MainApp() {
  const {
    activePortalId,
    openPortal,
    agreements,
    setViewAgreement
  } = useApp();

  // Handle #agreement-<agreementNo> and #kect-* deep links automatically
  useEffect(() => {
    const checkHashDeepLink = () => {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#kect-')) {
        openPortal('kota_education_and_charitable_trust');
        return;
      }
      if (hash && hash.startsWith('#agreement-')) {
        const agreementNo = decodeURIComponent(hash.replace('#agreement-', '')).trim();
        const found = agreements.find(
          (a) => a.agreementNo === agreementNo || a.id === agreementNo
        );
        if (found) {
          setViewAgreement(found);
        }
      }
    };
    checkHashDeepLink();
    window.addEventListener('hashchange', checkHashDeepLink);
    return () => window.removeEventListener('hashchange', checkHashDeepLink);
  }, [agreements, setViewAgreement, openPortal]);

  return (
    <LanguageVoiceProvider activePortalId={activePortalId} onOpenPortal={openPortal}>
      <KectProvider>
        <MainAppInner />
      </KectProvider>
    </LanguageVoiceProvider>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
