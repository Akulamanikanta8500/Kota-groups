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

function MainApp() {
  const {
    activePortalId,
    openPortal,
    closePortal,
    isAdminLoggedIn,
    agreements,
    viewAgreement,
    setViewAgreement,
    updateAgreementStatus
  } = useApp();

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  const handleOpenAdmin = () => {
    if (isAdminLoggedIn) {
      setShowAdminDashboard(true);
    } else {
      setShowAdminLogin(true);
    }
  };

  const handleLoginSuccess = () => {
    setShowAdminLogin(false);
    setShowAdminDashboard(true);
  };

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
    <div className="min-h-screen bg-[#022c22] text-[#ecfdf5] font-sans">
      {/* Either display isolated KECT mobile app, company sub-portal, or KOTA GROUP INDIA main app */}
      {activePortalId === 'kota_education_and_charitable_trust' ? (
        <KectMobileApp onClose={closePortal} onOpenAdmin={handleOpenAdmin} />
      ) : activePortalId ? (
        <SubPortalLayout companyId={activePortalId} />
      ) : (
        <KotaMainWebsite onOpenAdmin={handleOpenAdmin} />
      )}

      {/* Admin Login Dialog */}
      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSuccess={handleLoginSuccess}
      />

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

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
