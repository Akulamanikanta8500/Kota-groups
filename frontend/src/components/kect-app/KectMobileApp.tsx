import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Download,
  ArrowLeft,
  Shield,
  Bell,
  Home,
  Info,
  Briefcase,
  Image as ImageIcon,
  Users,
  FileCheck,
  MapPin,
  MessageSquare,
  Phone,
  LayoutDashboard,
  Lock,
  LogOut,
  AlertTriangle,
  Database
} from 'lucide-react';

import { KectHomeView } from './KectHomeView';
import { KectAboutUsView } from './KectAboutUsView';
import { KectProjectsView } from './KectProjectsView';
import { KectGalleryView } from './KectGalleryView';
import { KectTeamView } from './KectTeamView';
import { KectRegistrationsView } from './KectRegistrationsView';
import { KectStatesDirectoryView } from './KectStatesDirectoryView';
import { KectChatNetworkView } from './KectChatNetworkView';
import { KectContactView } from './KectContactView';
import { KectDatabaseAccessView } from './KectDatabaseAccessView';
import { KectAdminDashboard, KectAdminTabId } from './KectAdminDashboard';
import { KectMemberAuthPortal } from './KectMemberAuthPortal';
import { KectMainAdminAuthPanel } from './KectMainAdminAuthPanel';
import { useKect } from './KectContext';
import { useApp } from '../../context/AppContext';
import { useLanguageVoice } from '../../context/LanguageVoiceContext';
import { LanguageSelector } from '../accessibility/LanguageSelector';
import { SpeakButton } from '../accessibility/SpeakButton';

interface KectMobileAppProps {
  onClose: () => void;
  onOpenAdmin?: () => void;
}

export const KectMobileApp: React.FC<KectMobileAppProps> = (props) => {
  return <KectMobileAppContent {...props} />;
};

const KectMobileAppContent: React.FC<KectMobileAppProps> = ({ onClose, onOpenAdmin }) => {
  const { adminSession, isMainAdminVerified, logoutKectAdmin } = useKect();
  const { setKectMainAdminActive } = useApp();
  const { registerNavigateHandler } = useLanguageVoice();
  const isMainAdmin = Boolean(adminSession && adminSession.role === 'main_admin' && isMainAdminVerified);

  useEffect(() => {
    setKectMainAdminActive(isMainAdmin);
    return () => setKectMainAdminActive(false);
  }, [isMainAdmin, setKectMainAdminActive]);
  const isMemberOrChairman = Boolean(
    adminSession && (adminSession.role === 'admin_member' || adminSession.role === 'state_chairman')
  );

  const [activeTab, setActiveTab] = useState<string>(() => {
    const h = window.location.hash;
    if (h.startsWith('#kect-track-') || h.startsWith('#kect-card-') || h.startsWith('#kect-verify-')) {
      return 'registrations';
    }
    if (h === '#kect-states') return 'states';
    if (h === '#kect-database-access') return 'database_access';
    return 'home';
  });
  const [statesResetNonce, setStatesResetNonce] = useState<number>(0);
  const [directStateName, setDirectStateName] = useState<string>('');
  const [directStateNonce, setDirectStateNonce] = useState<number>(0);
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(false);
  const [showApkModal, setShowApkModal] = useState<boolean>(false);
  const [showKectAdmin, setShowKectAdmin] = useState<boolean>(false);
  const [adminInitialTab, setAdminInitialTab] = useState<KectAdminTabId>('skill_dev');
  const [showMainAdminLoginModal, setShowMainAdminLoginModal] = useState<boolean>(false);
  const [showMemberPortalModal, setShowMemberPortalModal] = useState<boolean>(false);
  const [accessDeniedNotice, setAccessDeniedNotice] = useState<string | null>(null);
  const [notificationsCount] = useState<number>(3);
  const [showNotificationToast, setShowNotificationToast] = useState<boolean>(false);

  // Close Dashboard immediately if session ceases to be verified Main Admin
  useEffect(() => {
    if (!isMainAdmin && showKectAdmin) {
      setShowKectAdmin(false);
    }
  }, [isMainAdmin, showKectAdmin]);

  // Guard hash deep-links so public or non-Main-Admin users can never open Dashboard via direct URL
  useEffect(() => {
    const applyHashRoute = () => {
      const h = window.location.hash;
      if (h.startsWith('#kect-track-') || h.startsWith('#kect-card-') || h.startsWith('#kect-verify-')) {
        setActiveTab('registrations');
      } else if (h === '#kect-states') {
        setDirectStateName('');
        setDirectStateNonce(0);
        setActiveTab('states');
        setStatesResetNonce((n) => n + 1);
      } else if (h === '#kect-database-access') {
        setActiveTab('database_access');
      } else if (h === '#kect-member-login') {
        setShowMemberPortalModal(true);
      } else if (h === '#kect-main-admin-login') {
        if (isMainAdmin) {
          setShowKectAdmin(true);
        } else {
          setShowMainAdminLoginModal(true);
        }
      } else if (h === '#kect-dashboard' || h === '#kect-admin') {
        if (isMainAdmin) {
          setAccessDeniedNotice(null);
          setShowKectAdmin(true);
        } else {
          setShowKectAdmin(false);
          setAccessDeniedNotice(
            'Access Denied: The KECTINDIA Dashboard is restricted strictly to the authenticated Main Admin.'
          );
          if (window.history.replaceState) {
            window.history.replaceState(null, '', '#kect-home');
          } else {
            window.location.hash = '#kect-home';
          }
        }
      }
    };

    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
    return () => window.removeEventListener('hashchange', applyHashRoute);
  }, [isMainAdmin]);

  useEffect(() => {
    const allowed = new Set(['home', 'about', 'projects', 'gallery', 'team', 'registrations', 'states', 'chat', 'contact']);
    return registerNavigateHandler('kect', (target) => {
      if (allowed.has(target)) {
        setActiveTab(target);
        if (target === 'states') {
          setStatesResetNonce((n) => n + 1);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, [registerNavigateHandler]);

  const baseNavTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'team', label: 'Our Team', icon: Users },
    { id: 'registrations', label: 'Register', icon: FileCheck },
    { id: 'states', label: 'STATE', icon: MapPin },
    { id: 'chat', label: 'Chat Net', icon: MessageSquare },
    { id: 'contact', label: 'Contact', icon: Phone }
  ];

  const navTabs = isMainAdmin
    ? [...baseNavTabs, { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard }]
    : baseNavTabs;

  const handleMenuTabClick = (tabId: string) => {
    setAccessDeniedNotice(null);
    if (tabId === 'dashboard') {
      if (isMainAdmin) {
        setShowKectAdmin(true);
      } else {
        setAccessDeniedNotice(
          'Access Denied: Only the authenticated Main Admin can open and operate the Dashboard.'
        );
      }
      return;
    }

    if (tabId === 'states') {
      setShowKectAdmin(false);
      setDirectStateName('');
      setDirectStateNonce(0);
      setActiveTab('states');
      setStatesResetNonce((n) => n + 1);
      return;
    }

    setActiveTab(tabId);
  };

  const handleDownloadApk = () => {
    setShowApkModal(true);
  };

  return (
    <div className="min-h-screen bg-[#2b1810] text-[#fdf6ec] flex flex-col items-center">
      {/* Top Application Bar */}
      <header className="w-full bg-[#1c0d07] border-b border-amber-900/60 sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between">
          {/* Back & Brand */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/60 text-amber-300 hover:text-amber-100 transition-colors border border-amber-900/40 flex items-center space-x-1 text-xs cursor-pointer"
              title="Return to Kota Group India"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline font-semibold">Kota Group India</span>
            </button>

            <div className="flex items-center space-x-2.5">
              <img
                src="/assets/aistudio/kect_logo_dcfa81a4.jpeg"
                alt="KECT India Logo"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-amber-400 bg-white object-cover shadow-md"
              />
              <div>
                <div className="flex items-center space-x-1.5">
                  <h1 className="text-sm sm:text-base font-black tracking-wide text-amber-200">
                    KECT INDIA
                  </h1>
                </div>
                <p className="text-[10px] text-amber-300/70 hidden sm:block truncate">
                  Kota Education & Charitable Trust • Regd: 176/2008
                </p>
              </div>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <LanguageSelector variant="kect" compact />
            <SpeakButton variant="kect" compact />
            {/* Mobile / Full Screen Mode Toggle */}
            <button
              onClick={() => setIsMobileFrame(!isMobileFrame)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all border cursor-pointer ${
                isMobileFrame
                  ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-md'
                  : 'bg-black/40 text-amber-200 hover:bg-white/5 border-amber-900/40'
              }`}
              title={isMobileFrame ? 'Switch to Full Screen Responsive Mode' : 'Switch to Android Pixel Frame'}
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden md:inline">
                {isMobileFrame ? 'Full-Screen Mode' : 'Android Frame'}
              </span>
            </button>

            {/* Unified Mobile App Package Info Button */}
            <button
              onClick={handleDownloadApk}
              className="px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 hover:from-amber-400 hover:to-amber-500 shadow-md cursor-pointer"
              title="Unified KOTA GROUP INDIA Mobile App Info"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unified App</span>
              <span className="sm:hidden">App</span>
            </button>

            {/* Notification bell */}
            <button
              onClick={() => setShowNotificationToast(!showNotificationToast)}
              className="p-2 rounded-xl bg-black/40 hover:bg-black/60 text-amber-300 hover:text-amber-100 border border-amber-900/40 relative cursor-pointer"
              title="Official Notifications"
            >
              <Bell className="w-4 h-4" />
              {notificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {notificationsCount}
                </span>
              )}
            </button>

            {/* Member / State Chairman Workspace Controls — Shown only to signed-in member/chairman */}
            {isMemberOrChairman && !isMainAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setShowMemberPortalModal(true)}
                  className="px-2.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Open Individual Account Portal"
                >
                  <Users className="w-4 h-4 text-emerald-300" />
                  <span className="hidden md:inline">
                    {adminSession?.role === 'state_chairman' ? 'Chairman Desk' : 'Member Portal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logoutKectAdmin}
                  className="p-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-500/40 cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Main Admin Controls — Hidden completely unless authenticated Main Admin */}
            {isMainAdmin && (
              <>
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="px-2.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    title="Open KOTA GROUP INDIA Central Super Admin Dashboard"
                  >
                    <LayoutDashboard className="w-4 h-4 text-emerald-300" />
                    <span className="hidden lg:inline">Central Admin</span>
                  </button>
                )}
                <button
                  onClick={() => setShowKectAdmin(true)}
                  className="px-2.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Open KECT Main Admin Dashboard"
                >
                  <Shield className="w-4 h-4 text-amber-300" />
                  <span className="hidden md:inline">Dashboard</span>
                </button>
                <button
                  onClick={logoutKectAdmin}
                  className="p-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-500/40 cursor-pointer"
                  title="Sign Out Main Admin"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Notifications Dropdown Toast */}
        {showNotificationToast && (
          <div className="absolute right-4 top-14 w-80 bg-[#241208] border-2 border-amber-500/60 rounded-2xl p-4 shadow-2xl z-50 text-xs text-amber-100 space-y-2">
            <div className="flex items-center justify-between border-b border-amber-900/40 pb-2">
              <span className="font-bold text-amber-300">Official Notifications</span>
              <button
                onClick={() => setShowNotificationToast(false)}
                className="text-amber-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2">
              <div className="p-2 bg-black/40 rounded-lg border border-amber-900/30">
                <p className="font-semibold text-amber-200">7-Sector Cottage Skill Batches Open</p>
                <p className="text-[10px] text-amber-300/70 mt-0.5">Enrolments active for Garments, Food & Daily Consumables.</p>
              </div>
              <div className="p-2 bg-black/40 rounded-lg border border-amber-900/30">
                <p className="font-semibold text-amber-200">District Committee Nominations</p>
                <p className="text-[10px] text-amber-300/70 mt-0.5">All 20 National Committees verifying state quota lists.</p>
              </div>
            </div>
          </div>
        )}

        {/* Primary Light Yellow Navigation Bar */}
        <div className="w-full bg-[#fef9c3] border-b border-amber-200 shadow-sm overflow-x-auto">
          <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center space-x-1 sm:space-x-2 py-1.5">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive =
                tab.id === 'dashboard' ? showKectAdmin : activeTab === tab.id;

              // Place Database Access button immediately below the Registration button
              if (tab.id === 'registrations') {
                const isDbActive = activeTab === 'database_access';
                return (
                  <div key={tab.id} className="flex flex-col items-stretch gap-0.5 shrink-0">
                    <button
                      onClick={() => handleMenuTabClick(tab.id)}
                      className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#3b1e10] text-[#fef9c3] shadow-md'
                          : 'text-[#3b1e10] hover:bg-[#fde047]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMenuTabClick('database_access')}
                      className={`px-2.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-black flex items-center justify-center space-x-1 transition-all whitespace-nowrap cursor-pointer border ${
                        isDbActive
                          ? 'bg-[#3b1e10] text-[#fde047] border-[#3b1e10] shadow-sm'
                          : 'bg-amber-200/80 text-[#3b1e10] border-amber-400/70 hover:bg-[#fde047]'
                      }`}
                      title="Open Secure Database Access Portal (Main Admin Only)"
                    >
                      <Database className="w-3 h-3" />
                      <span>Database Access</span>
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => handleMenuTabClick(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#3b1e10] text-[#fef9c3] shadow-md'
                      : 'text-[#3b1e10] hover:bg-[#fde047]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Unauthorized Direct-URL / Dashboard Access Denial Notice */}
      {accessDeniedNotice && (
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3">
          <div className="bg-red-950/80 border border-red-500/60 text-red-100 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
              <span>{accessDeniedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setAccessDeniedNotice(null)}
              className="text-red-200 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Responsive container OR Android Frame simulation */}
      <main className="w-full flex-1 flex justify-center py-4 sm:py-6 px-2 sm:px-4">
        {isMobileFrame ? (
          /* ANDROID PIXEL SMARTPHONE FRAME */
          <div className="relative w-full max-w-[420px] bg-black rounded-[48px] p-3 shadow-2xl border-[6px] border-stone-800 ring-2 ring-amber-500/40 my-4 flex flex-col h-[850px] overflow-hidden">
            {/* Phone Speaker & Camera Notch */}
            <div className="w-full flex items-center justify-between px-6 pt-2 pb-1 text-stone-400 text-[11px] font-mono select-none">
              <span>09:41</span>
              <div className="w-4 h-4 rounded-full bg-stone-900 border border-stone-700 mx-auto" />
              <span>5G • 100%</span>
            </div>

            {/* Phone Screen Area */}
            <div className="flex-1 bg-[#2b1810] rounded-[36px] overflow-y-auto p-3 text-amber-50 space-y-4">
              {renderActiveTabContent()}
            </div>

            {/* Bottom Android Home Indicator Pill */}
            <div className="w-full pt-2 pb-1 flex justify-center">
              <div className="w-32 h-1 bg-stone-600 rounded-full" />
            </div>
          </div>
        ) : (
          /* FULL SCREEN RESPONSIVE DESKTOP / TABLET MODE */
          <div className="w-full max-w-7xl mx-auto">
            {renderActiveTabContent()}
          </div>
        )}
      </main>

      {/* Footer bar */}
      <footer className="w-full bg-[#1c0d07] border-t border-amber-900/60 py-4 px-4 text-center text-xs text-amber-300/70 space-y-1.5">
        <p>© 2008–2026 KOTA EDUCATION AND CHARITABLE TRUST (KECT). All Rights Reserved.</p>
        <p className="text-[10px] text-amber-400/60">
          Registered under Indian Trusts Act, 1882 (Reg. No: 176/2008) • Central Headquarters: Arilova, Visakhapatnam - 530040.
        </p>
        <div className="pt-1 flex flex-wrap items-center justify-center gap-3 text-[11px]">
          {isMainAdmin ? (
            <>
              {onOpenAdmin && (
                <>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-emerald-300 hover:text-emerald-100 underline font-semibold cursor-pointer"
                  >
                    Open Central Dashboard
                  </button>
                  <span className="text-amber-700">•</span>
                </>
              )}
              <button
                type="button"
                onClick={() => setShowKectAdmin(true)}
                className="text-amber-300 hover:text-amber-100 underline font-semibold cursor-pointer"
              >
                Open KECT Secretariat Dashboard
              </button>
              <span className="text-amber-700">•</span>
              <button
                type="button"
                onClick={logoutKectAdmin}
                className="text-red-300 hover:text-red-200 underline cursor-pointer"
              >
                Sign Out Main Admin
              </button>
            </>
          ) : isMemberOrChairman ? (
            <>
              <button
                type="button"
                onClick={() => setShowMemberPortalModal(true)}
                className="text-emerald-300 hover:text-emerald-100 underline font-semibold cursor-pointer"
              >
                Open Account Portal ({adminSession?.displayName})
              </button>
              <span className="text-amber-700">•</span>
              <button
                type="button"
                onClick={logoutKectAdmin}
                className="text-red-300 hover:text-red-200 underline cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowMemberPortalModal(true)}
                className="text-amber-300/80 hover:text-amber-100 underline cursor-pointer"
              >
                Member / Chairman Login
              </button>
              <span className="text-amber-700">•</span>
              <button
                type="button"
                onClick={() => setShowMainAdminLoginModal(true)}
                className="text-amber-400/70 hover:text-amber-200 underline cursor-pointer"
              >
                Main Admin Sign In
              </button>
            </>
          )}
        </div>
      </footer>

      {/* Unified Application Package Status Modal */}
      {showApkModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500 rounded-3xl max-w-md w-full p-6 text-amber-50 shadow-2xl relative">
            <button
              onClick={() => setShowApkModal(false)}
              className="absolute top-4 right-4 text-amber-400 hover:text-white p-1 rounded-lg bg-black/40 cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-300 shadow-lg">
                <Smartphone className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-amber-100">
                KOTA GROUP INDIA — Unified Mobile App
              </h3>
              <p className="text-xs text-amber-200/80">
                KECTINDIA operates as an integrated section inside the single unified KOTA GROUP INDIA mobile application. No separate KECTINDIA APK is required.
              </p>

              <div className="bg-black/50 p-3.5 rounded-xl border border-amber-900/40 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-amber-400/80">Unified App Name:</span>
                  <span className="font-mono text-amber-200">KOTA GROUP INDIA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-400/80">Android Package ID:</span>
                  <span className="font-mono text-amber-200">com.kotagroupindia.app</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-400/80">KECTINDIA Database:</span>
                  <span className="font-mono text-emerald-300">Isolated (.data/kect_india.db)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-400/80">Release Status:</span>
                  <span className="text-amber-300 font-semibold">Staging / Awaiting Approval</span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="text-xs text-amber-200 bg-amber-950/60 border border-amber-500/40 p-2.5 rounded-xl">
                  APK generation &amp; distribution remain paused until explicit Super Main Admin production release authorization.
                </div>
                <button
                  type="button"
                  onClick={() => setShowApkModal(false)}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Standalone Main Admin Sign-In / Setup / Recovery Modal (Does not render Dashboard until verified) */}
      {showMainAdminLoginModal && !isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <KectMainAdminAuthPanel
            title="Main Admin Authentication"
            subtitle="Sign in with your authorized KECT INDIA Main Admin email and password to open the Secretariat Dashboard."
            onSuccess={() => {
              setShowMainAdminLoginModal(false);
              setAccessDeniedNotice(null);
              setShowKectAdmin(true);
            }}
            onCancel={() => setShowMainAdminLoginModal(false)}
          />
        </div>
      )}

      {/* Member / State Chairman Authentication & Self-Account Modal */}
      <KectMemberAuthPortal
        isOpen={showMemberPortalModal}
        onClose={() => setShowMemberPortalModal(false)}
        onNavigateState={(stateName) => {
          setDirectStateName(stateName);
          setDirectStateNonce((n) => n + 1);
          setActiveTab('states');
        }}
        onOpenTeamTab={() => setActiveTab('team')}
      />

      {/* Autonomous KECT Main Admin Dashboard Modal — Only rendered when verified as Main Admin */}
      {isMainAdmin && (
        <KectAdminDashboard
          isOpen={showKectAdmin}
          onClose={() => setShowKectAdmin(false)}
          initialTab={adminInitialTab}
          onOpenCentralDashboard={onOpenAdmin}
        />
      )}
    </div>
  );

  function renderActiveTabContent() {
    switch (activeTab) {
      case 'home':
        return <KectHomeView onNavigateTab={(tab) => handleMenuTabClick(tab)} />;
      case 'about':
        return <KectAboutUsView />;
      case 'projects':
        return <KectProjectsView />;
      case 'gallery':
        return <KectGalleryView />;
      case 'team':
        return (
          <KectTeamView
            onOpenStateLayout={(stateName) => {
              setDirectStateName(stateName);
              setDirectStateNonce((n) => n + 1);
              setActiveTab('states');
            }}
          />
        );
      case 'registrations':
        return <KectRegistrationsView />;
      case 'database_access':
        return (
          <KectDatabaseAccessView
            onOpenDashboardSecurity={() => {
              setAdminInitialTab('db_security');
              setShowKectAdmin(true);
            }}
          />
        );
      case 'states':
        return (
          <KectStatesDirectoryView
            resetTrigger={statesResetNonce}
            initialStateName={directStateName}
            initialStateNonce={directStateNonce}
            onNavigateHome={() => handleMenuTabClick('home')}
          />
        );
      case 'chat':
        return <KectChatNetworkView />;
      case 'contact':
        return <KectContactView />;
      default:
        return <KectHomeView onNavigateTab={(tab) => handleMenuTabClick(tab)} />;
    }
  }
};
