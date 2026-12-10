import React, { useState, useEffect } from 'react';
import { MainHeader } from './MainHeader';
import { MainNavbar, MainNavTab, TeamSubSection } from './MainNavbar';
import { MainFooter } from './MainFooter';
import { OfflineBanner } from '../common/OfflineBanner';
import { HomeView } from './views/HomeView';
import { AboutUsView } from './views/AboutUsView';
import { ProjectsView } from './views/ProjectsView';
import { StatesView } from './views/StatesView';
import { OurTeamView } from './views/OurTeamView';
import { GalleryView } from './views/GalleryView';
import { RegistrationsView } from './views/RegistrationsView';
import { OfficeLiveView } from './views/OfficeLiveView';
import { ContactUsView } from './views/ContactUsView';
import { PrivacyPolicyView } from './views/PrivacyPolicyView';
import { ApkReportView } from './views/ApkReportView';
import { TechnicalWingView } from './views/TechnicalWingView';
import { WhatsAppNotificationSettingsView } from './views/WhatsAppNotificationSettingsView';
import { WhatsAppChatWidget } from '../common/WhatsAppChatWidget';
import { useLanguageVoice } from '../../context/LanguageVoiceContext';

interface KotaMainWebsiteProps {
  onOpenAdmin: () => void;
}

export const KotaMainWebsite: React.FC<KotaMainWebsiteProps> = ({ onOpenAdmin }) => {
  const { registerNavigateHandler } = useLanguageVoice();
  const [activeTab, setActiveTab] = useState<MainNavTab>('home');
  const [teamSubSection, setTeamSubSection] = useState<TeamSubSection>('ngos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectTab = (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => {
    setActiveTab(tab);
    if (options?.teamSub) {
      setTeamSubSection(options.teamSub);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const validTabs = new Set<string>([
      'home',
      'about',
      'projects',
      'states',
      'team',
      'gallery_photos',
      'gallery_videos',
      'gallery_documents',
      'gallery_kect_photos',
      'gallery_kect_videos',
      'gallery_kect_documents',
      'gallery_business_circles',
      'registrations',
      'office_live',
      'contact',
      'technical_wing',
      'privacy',
      'apk_report',
      'whatsapp_settings'
    ]);
    return registerNavigateHandler('main', (target) => {
      if (validTabs.has(target)) {
        setActiveTab(target as MainNavTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, [registerNavigateHandler]);

  // Listen for global tab switch events
  useEffect(() => {
    const handleSwitch = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        if (typeof detail === 'string') {
          setActiveTab(detail as MainNavTab);
        } else if (detail.tab) {
          setActiveTab(detail.tab);
          if (detail.teamSub) setTeamSubSection(detail.teamSub);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('SWITCH_MAIN_TAB', handleSwitch);
    return () => window.removeEventListener('SWITCH_MAIN_TAB', handleSwitch);
  }, []);

  return (
    <div className="min-h-screen bg-[#022c22] text-[#ecfdf5] flex flex-col font-sans selection:bg-[#fbbf24] selection:text-[#022c22]">
      <OfflineBanner />

      {/* 1. Main Header: Desktop 100px / Mobile 70px */}
      <MainHeader
        onOpenMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        mobileMenuOpen={mobileMenuOpen}
        onOpenAdmin={onOpenAdmin}
        onOpenApkDiagnostics={() => handleSelectTab('apk_report')}
        onOpenTechnicalWing={() => handleSelectTab('technical_wing')}
        onOpenWhatsAppSettings={() => handleSelectTab('whatsapp_settings')}
      />

      {/* 2. Main Navigation Bar + Mobile Bottom Navigation */}
      <MainNavbar
        activeTab={activeTab}
        teamSubSection={teamSubSection}
        onSelectTab={handleSelectTab}
        onOpenAdmin={onOpenAdmin}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
      />

      {/* 3. Main Dynamic Content View */}
      <main className="flex-1 w-full bg-[#022c22]">
        {activeTab === 'home' && (
          <HomeView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'about' && (
          <AboutUsView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'projects' && (
          <ProjectsView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'states' && (
          <StatesView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'team' && (
          <OurTeamView
            subSection={teamSubSection}
            onSelectTab={handleSelectTab}
            onOpenAdmin={onOpenAdmin}
          />
        )}
        {activeTab === 'gallery_photos' && (
          <GalleryView initialSubTab="photos" initialSectionKey="kota_photos" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_videos' && (
          <GalleryView initialSubTab="videos" initialSectionKey="kota_videos" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_documents' && (
          <GalleryView initialSubTab="documents" initialSectionKey="kota_documents" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_kect_photos' && (
          <GalleryView initialSubTab="photos" initialSectionKey="kect_photos" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_kect_videos' && (
          <GalleryView initialSubTab="videos" initialSectionKey="kect_videos" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_kect_documents' && (
          <GalleryView initialSubTab="documents" initialSectionKey="kect_documents" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'gallery_business_circles' && (
          <GalleryView initialSubTab="photos" initialSectionKey="business_circles" onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'registrations' && (
          <RegistrationsView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'office_live' && (
          <OfficeLiveView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'contact' && (
          <ContactUsView onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />
        )}
        {activeTab === 'technical_wing' && (
          <TechnicalWingView onSelectTab={handleSelectTab} />
        )}
        {activeTab === 'privacy' && <PrivacyPolicyView onSelectTab={handleSelectTab} />}
        {activeTab === 'apk_report' && <ApkReportView onSelectTab={handleSelectTab} />}
        {activeTab === 'whatsapp_settings' && (
          <WhatsAppNotificationSettingsView
            onSelectTab={handleSelectTab}
            onOpenAdmin={onOpenAdmin}
          />
        )}
      </main>

      {/* 4. Main Footer */}
      <MainFooter onSelectTab={handleSelectTab} onOpenAdmin={onOpenAdmin} />

      {/* 5. Official WhatsApp Chat & Privacy Controls (+91 8247214979) */}
      <WhatsAppChatWidget />
    </div>
  );
};
