import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CompanyAboutUs } from './company/CompanyAboutUs';
import { CompanyOurTeam } from './company/CompanyOurTeam';
import { CompanyStatesView } from './company/CompanyStatesView';
import { CompanyRegistrations } from './company/CompanyRegistrations';
import { CompanyContact } from './company/CompanyContact';
import {
  KotaMovieCreationsSection,
  KotaCourierSection,
  VictoriaGlobalEducationSection,
  KotaHealthMedicalSection
} from './company/views/SpecializedCompanySections';
import {
  KotaGemsJewellerySection,
  KotaFoodCourtSection,
  KotaManpowerSection,
  NavaNidhiNBFCSection
} from './company/views/MoreSpecializedSections';
import { LandInformationSection } from './land/LandInformationSection';
import { LandRegistrationModal } from './land/LandRegistrationModal';
import { LandComplaintModal } from './land/LandComplaintModal';
import { MiniDepartmentalStoreSection } from './company/views/MiniDepartmentalStoreSection';
import { ArianPublicDeclarationSection } from './company/views/ArianPublicDeclarationSection';
import { SionaPublicDeclarationSection } from './company/views/SionaPublicDeclarationSection';
import { ManufacturingPublicDeclarationSection } from './company/views/ManufacturingPublicDeclarationSection';
import { CourierPublicDeclarationSection } from './company/views/CourierPublicDeclarationSection';
import { FashionPublicDeclarationSection } from './company/views/FashionPublicDeclarationSection';
import { BrickPublicDeclarationSection } from './company/views/BrickPublicDeclarationSection';
import { TravelAgencyPublicDeclarationSection } from './company/views/TravelAgencyPublicDeclarationSection';
import { HealthMedicalPublicDeclarationSection } from './company/views/HealthMedicalPublicDeclarationSection';
import { GemsJewelleryPublicDeclarationSection } from './company/views/GemsJewelleryPublicDeclarationSection';
import { VictoriaPublicDeclarationSection } from './company/views/VictoriaPublicDeclarationSection';
import { ManpowerPublicDeclarationSection } from './company/views/ManpowerPublicDeclarationSection';
import { LeatherFootwearPublicDeclarationSection } from './company/views/LeatherFootwearPublicDeclarationSection';
import { ConstructionInfraPublicDeclarationSection } from './company/views/ConstructionInfraPublicDeclarationSection';
import { FoodCourtFounderMessageSection } from './company/views/FoodCourtFounderMessageSection';
import { KotaManpowerFullSection } from './company/views/KotaManpowerFullSection';
import { KotaManufacturingFullSection } from './company/views/KotaManufacturingFullSection';
import { KotaFashionFullSection } from './company/views/KotaFashionFullSection';
import { SionaPharmacyFullSection } from './company/views/SionaPharmacyFullSection';
import { KotaLeatherFootwearFullSection } from './company/views/KotaLeatherFootwearFullSection';
import { KotaGemsJewelleryFullSection } from './company/views/KotaGemsJewelleryFullSection';
import { KotaFoodCourtFullSection } from './company/views/KotaFoodCourtFullSection';
import { KotaBrickIndustryFullSection } from './company/views/KotaBrickIndustryFullSection';
import { KotaTravelAgencyFullSection } from './company/views/KotaTravelAgencyFullSection';
import { VictoriaGlobalSchoolFullSection } from './company/views/VictoriaGlobalSchoolFullSection';
import { CompanyProjects } from './company/CompanyProjects';
import { GeographicalDropdownBar } from './common/GeographicalDropdownBar';
import { LandProposalType } from '../types';
import { SUB_COMPANIES_DATA } from '../data/initialData';
import { IndiansPowerYouTubeSection } from './company/views/IndiansPowerYouTubeSection';
import { KotaImportExportCompanyPortal } from './company/views/KotaImportExportCompanyPortal';
import { CircleGovernancePortal } from './company/views/CircleGovernancePortal';
import { EXCLUDED_GOVERNANCE_CIRCLES } from './company/views/circleGovernanceTypes';
import { useLanguageVoice } from '../context/LanguageVoiceContext';
import { LanguageSelector } from './accessibility/LanguageSelector';
import { SpeakButton } from './accessibility/SpeakButton';
import { CircleIndependentGallery } from './gallery/CircleIndependentGallery';
import {
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
  Building2,
  Lock,
  ExternalLink,
  MapPin
} from 'lucide-react';

interface SubPortalLayoutProps {
  companyId: string;
}

export const SubPortalLayout: React.FC<SubPortalLayoutProps> = ({ companyId }) => {
  const { companyConfigs, closePortal, isAdminLoggedIn, openPortal, setSelectedRegistrationCategory } = useApp();
  const company =
    companyConfigs[companyId] ||
    SUB_COMPANIES_DATA[companyId] ||
    companyConfigs.arian_trade_agency ||
    SUB_COMPANIES_DATA.arian_trade_agency;

  // Determine available tabs: Ensure ALL 7 required items are 100% present in EACH of the 19 circles
  const getNavItems = () => {
    const governanceItem = !EXCLUDED_GOVERNANCE_CIRCLES.has(company.id)
      ? [{ id: 'governance', label: '3-LEVEL APPROVALS' }]
      : [];

    // Flagship extra highlights alongside the 7 required tabs
    if (company.id === 'arian_trade_agency') {
      return [
        { id: 'home', label: 'HOME' },
        { id: 'about', label: 'ABOUT US' },
        { id: 'projects', label: 'PROJECTS' },
        { id: 'mini_store', label: 'MINI STORE' },
        { id: 'team', label: 'OUR TEAM' },
        { id: 'gallery', label: 'GALLERY' },
        { id: 'registrations', label: 'REGISTRATIONS' },
        { id: 'states', label: 'STATES' },
        ...governanceItem,
        { id: 'contact', label: 'CONTACT' }
      ];
    }

    if (company.id === 'kota_construction_and_infra' || company.id === 'nava_nidhi_multipurpose_ltd') {
      return [
        { id: 'home', label: 'HOME' },
        { id: 'about', label: 'ABOUT US' },
        { id: 'projects', label: 'PROJECTS' },
        { id: 'land', label: 'LAND (SALE/JV)' },
        { id: 'team', label: 'OUR TEAM' },
        { id: 'gallery', label: 'GALLERY' },
        { id: 'registrations', label: 'REGISTRATIONS' },
        { id: 'states', label: 'STATES' },
        ...governanceItem,
        { id: 'contact', label: 'CONTACT' }
      ];
    }

    if (company.id === 'kota_manpower_and_security') {
      return [
        { id: 'home', label: 'HOME' },
        { id: 'about', label: 'ABOUT US' },
        { id: 'projects', label: 'PROJECTS' },
        { id: 'manpower', label: 'MANPOWER & JOBS' },
        { id: 'team', label: 'OUR TEAM' },
        { id: 'gallery', label: 'GALLERY' },
        { id: 'registrations', label: 'REGISTRATIONS' },
        { id: 'states', label: 'STATES' },
        ...governanceItem,
        { id: 'contact', label: 'CONTACT' }
      ];
    }

    if (company.id === 'victoria_global_educational_society') {
      return [
        { id: 'home', label: 'HOME' },
        { id: 'about', label: 'ABOUT US' },
        { id: 'projects', label: 'PROJECTS' },
        { id: 'vgs_school', label: 'GLOBAL SCHOOL' },
        { id: 'team', label: 'OUR TEAM' },
        { id: 'gallery', label: 'GALLERY' },
        { id: 'registrations', label: 'REGISTRATIONS' },
        { id: 'states', label: 'STATES' },
        ...governanceItem,
        { id: 'contact', label: 'CONTACT' }
      ];
    }

    // Standard complete menu items for all other companies
    return [
      { id: 'home', label: 'HOME' },
      { id: 'about', label: 'ABOUT US' },
      { id: 'projects', label: 'PROJECTS' },
      { id: 'team', label: 'OUR TEAM' },
      { id: 'gallery', label: 'GALLERY' },
      { id: 'registrations', label: 'REGISTRATIONS' },
      { id: 'states', label: 'STATES' },
      ...governanceItem,
      { id: 'contact', label: 'CONTACT' }
    ];
  };

  const navItems = getNavItems();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [indiansPowerTab, setIndiansPowerTab] = useState<'home' | 'gallery'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Land Modals State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyModalProposalType, setApplyModalProposalType] = useState<LandProposalType>('sale');
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);

  const { selectedLandProposalType, setSelectedLandProposalType } = useApp();
  const { registerNavigateHandler } = useLanguageVoice();

  React.useEffect(() => {
    if (companyId === 'indians_power' || company.id === 'indians_power') return;
    return registerNavigateHandler('circle', (target) => {
      if (target === 'technical_wing') {
        setActiveTab('contact');
      } else if (navItems.some((n) => n.id === target)) {
        setActiveTab(target);
      } else if (target === 'about' || target === 'projects' || target === 'gallery' || target === 'registrations' || target === 'states' || target === 'team' || target === 'contact' || target === 'home') {
        setActiveTab(target);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, [companyId, company.id, navItems, registerNavigateHandler]);

  // Listen for direct portal tab switch events (e.g. from Home Launcher or direct land links)
  React.useEffect(() => {
    const handler = (e: any) => {
      if (e.detail) {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener('SWITCH_PORTAL_TAB', handler);
    return () => window.removeEventListener('SWITCH_PORTAL_TAB', handler);
  }, []);

  React.useEffect(() => {
    if (selectedLandProposalType) {
      setActiveTab('land');
      setApplyModalProposalType(selectedLandProposalType);
      setIsApplyModalOpen(true);
      setSelectedLandProposalType(null);
    }
  }, [selectedLandProposalType, setSelectedLandProposalType]);





  if (companyId === 'kota_import_export_company' || company.id === 'kota_import_export_company') {
    return <KotaImportExportCompanyPortal onBack={closePortal} />;
  }

  if (companyId === 'indians_power' || company.id === 'indians_power') {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex flex-col font-sans">
        <div className="bg-[#1c0d07] text-amber-100 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/60">
          <button
            type="button"
            onClick={closePortal}
            className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-medium transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to KOTA GROUP INDIA Main Website</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIndiansPowerTab('home')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                indiansPowerTab === 'home'
                  ? 'bg-[#fbbf24] text-[#022c22]'
                  : 'bg-white/10 text-amber-200 hover:bg-white/20'
              }`}
            >
              Channel Home
            </button>
            <button
              type="button"
              onClick={() => setIndiansPowerTab('gallery')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                indiansPowerTab === 'gallery'
                  ? 'bg-[#fbbf24] text-[#022c22]'
                  : 'bg-white/10 text-amber-200 hover:bg-white/20'
              }`}
            >
              INDIANS POWER Gallery &amp; Docs
            </button>
          </div>
        </div>

        {indiansPowerTab === 'gallery' ? (
          <main className="flex-1 bg-[#f8fafc]">
            <CircleIndependentGallery
              circleId="indians_power"
              circleName="INDIANS POWER"
            />
          </main>
        ) : (
          <main className="flex-1 px-4 py-6 sm:p-6 lg:p-10 space-y-8">
            <button
              type="button"
              onClick={() => {
                document.getElementById('indians-power-channel-player')?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="INDIANS POWER Official Channel"
              className="block w-full max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-amber-400/30 hover:border-amber-400/70 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 cursor-pointer"
            >
              <img
                src="./assets/aistudio/indians_e095ca9e.jpeg"
                alt="INDIANS POWER"
                className="w-full h-auto max-h-[60vh] object-contain mx-auto block bg-slate-950"
              />
            </button>

            <IndiansPowerYouTubeSection />
          </main>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#2b1810] text-[#fdf6ec] flex flex-col font-sans">
      {/* Top Banner Notice: KOTA GROUP INDIA Back Link & Accessibility Strip */}
      <div className="bg-[#1c0d07] text-amber-100 px-3 sm:px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/60">
        <button
          onClick={closePortal}
          className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-medium transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to KOTA GROUP INDIA Main Website</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelector variant="dark" compact />
          <SpeakButton variant="gold" compact />
          <GeographicalDropdownBar variant="navbar" />
          <span className="hidden xl:inline text-amber-300/70 text-[11px]">
            Independent Business Circle Portal · Isolated Records
          </span>
        </div>
      </div>

      {/* Corporate Header */}
      <header className="sticky top-0 z-40 bg-[#fef9c3] border-b-2 border-amber-300 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-3 min-w-0 shrink-0 max-w-[240px] sm:max-w-[290px]">
              <div
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl overflow-hidden shadow-xs shrink-0 bg-white border border-amber-300 flex items-center justify-center p-1"
              >
                <img
                  src={
                    company.logoImage ||
                    (company.id === 'arian_trade_agency'
                      ? '/assets/aistudio/arian__2__2c1c8765.jpeg'
                      : company.id === 'kota_institute_of_health_and_medical_sciences'
                      ? '/assets/aistudio/kota-8_0066320f.jpeg'
                      : company.id === 'brick_industries'
                      ? '/assets/aistudio/brick-1__2__0d493900.jpeg'
                      : company.id === 'kota_fashion_design'
                      ? '/assets/aistudio/kota10_78e25dbd.jpeg'
                      : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')
                  }
                  alt={`${company.name} Logo`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight text-[#3b1e10] font-serif-title leading-tight truncate">
                  {company.name}
                </h1>
                <p className="text-[11px] text-[#78350f] hidden sm:block truncate">
                  Independent Business Circle · Common Founder
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-[#3b1e10] min-w-0 overflow-x-auto">
              {/* India-Wide Geographical Dropdown [STATE] Button */}
              <GeographicalDropdownBar variant="navbar" />

              {navItems.map((item) => {
                const isLand = item.id === 'land';
                const isMiniStore = item.id === 'mini_store';
                const isManpower = item.id === 'manpower';
                const isActive = activeTab === item.id;

                if (isManpower) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab('manpower')}
                      className={`px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 font-black shadow-xs ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white ring-2 ring-blue-400 scale-105'
                          : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white border border-blue-400'
                      }`}
                      title="Open Dedicated KOTA MANPOWER & SECURITY SERVICES Page"
                    >
                      <span className="text-sm">🛡️</span>
                      <span>KOTA MANPOWER & SECURITY SERVICES</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded-full font-black uppercase ${
                          isActive ? 'bg-amber-400 text-slate-950' : 'bg-amber-300 text-slate-950'
                        }`}
                      >
                        Special
                      </span>
                    </button>
                  );
                }

                if (isMiniStore) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab('mini_store')}
                      className={`px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 font-black shadow-xs ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white ring-2 ring-blue-400 scale-105'
                          : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 border border-amber-400'
                      }`}
                      title="Open Dedicated Mini Departmental Store Information Page"
                    >
                      <span className="text-sm">🛒</span>
                      <span>MINI DEPARTMENTAL STORE</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded-full font-black uppercase ${
                          isActive ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-amber-300'
                        }`}
                      >
                        Special
                      </span>
                    </button>
                  );
                }

                if (isLand) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab('land')}
                      className={`px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 font-bold shadow-xs ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 ring-2 ring-amber-300 scale-105'
                          : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-500 hover:text-slate-950'
                      }`}
                    >
                      <span>🌾 {item.label}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black uppercase">
                        New
                      </span>
                    </button>
                  );
                }

                if (item.id === 'governance') {
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab('governance')}
                      className={`px-3 py-2 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 font-bold ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs ring-2 ring-blue-500'
                          : 'bg-slate-900/10 text-[#3b1e10] border border-[#3b1e10]/20 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3 py-2 rounded-lg transition whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#3b1e10] text-[#fef9c3] shadow-xs font-bold'
                        : 'hover:bg-[#fde047] text-[#3b1e10] hover:text-[#1c0a04]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Controls */}
            <div className="lg:hidden flex items-center gap-1.5">
              <GeographicalDropdownBar variant="navbar" />

              {company.id === 'kota_manpower_and_security' ? (
                <button
                  onClick={() => setActiveTab('manpower')}
                  className={`px-2.5 py-1.5 text-xs font-black rounded-lg shadow-sm flex items-center gap-1 ${
                    activeTab === 'manpower'
                      ? 'bg-blue-800 text-white ring-1 ring-blue-300'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  }`}
                >
                  <span>🛡️ Manpower</span>
                </button>
              ) : company.id === 'arian_trade_agency' ? (
                <button
                  onClick={() => setActiveTab('mini_store')}
                  className={`px-2.5 py-1.5 text-xs font-black rounded-lg shadow-sm flex items-center gap-1 ${
                    activeTab === 'mini_store'
                      ? 'bg-blue-700 text-white'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950'
                  }`}
                >
                  <span>🛒 Mini Store</span>
                </button>
              ) : company.id === 'kota_travel_agency' ? (
                <button
                  onClick={() => setActiveTab('book')}
                  className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>🚗 Book Transport</span>
                </button>
              ) : company.id === 'victoria_global_educational_society' ? (
                <button
                  onClick={() => setActiveTab('vgs_school')}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>🎓 Victoria School</span>
                </button>
              ) : company.id === 'kota_institute_of_health_and_medical_sciences' ? (
                <button
                  onClick={() => setActiveTab('hospital_care')}
                  className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>🏥 Hospital Care</span>
                </button>
              ) : company.id === 'kota_courier_service' ? (
                <button
                  onClick={() => setActiveTab('track')}
                  className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>📦 Track Courier</span>
                </button>
              ) : (company.id === 'kota_construction_and_infra' || company.id === 'nava_nidhi_multipurpose_ltd') ? (
                <button
                  onClick={() => setActiveTab('land')}
                  className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-1"
                >
                  <span>🌾 LAND</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('registrations')}
                  className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>📝 Register</span>
                </button>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200"
                aria-label="Toggle Navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2">
            <div className="pb-2 border-b border-slate-100 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <LanguageSelector variant="light" compact />
                <SpeakButton variant="gold" compact />
              </div>
              <GeographicalDropdownBar variant="banner" />
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-between ${
                  item.id === 'manpower'
                    ? activeTab === 'manpower'
                      ? 'bg-blue-700 text-white font-black'
                      : 'bg-blue-50 text-blue-950 font-black border border-blue-300'
                    : item.id === 'mini_store'
                    ? activeTab === 'mini_store'
                      ? 'bg-blue-700 text-white font-black'
                      : 'bg-amber-100 text-amber-950 font-black border border-amber-300'
                    : item.id === 'land'
                    ? activeTab === 'land'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-amber-50 text-amber-900 border border-amber-300'
                    : activeTab === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>
                  {item.id === 'manpower'
                    ? '🛡️ KOTA MANPOWER & SECURITY SERVICES'
                    : item.id === 'mini_store'
                    ? '🛒 MINI DEPARTMENTAL STORE'
                    : item.id === 'land'
                    ? `🌾 ${item.label} (Sale & Joint Venture)`
                    : item.label}
                </span>
                {item.id === 'manpower' && (
                  <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                    Special Menu
                  </span>
                )}
                {item.id === 'mini_store' && (
                  <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                    Special Menu
                  </span>
                )}
                {item.id === 'land' && (
                  <span className="text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                    New
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Body */}
      <main className="flex-1">
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div>
            {/* Hero Section */}
            <section
              className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 text-white relative overflow-hidden bg-slate-950"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.96) 100%), url('${company.heroBackgroundImage || (company.id === 'kota_construction_and_infra' ? '/assets/aistudio/WhatsApp_Image_2026-11-02_at_5.30.27_PM_d0bca227.jpeg' : company.id === 'kota_manpower_and_security' ? '/assets/aistudio/man_powar_cfbaf194.jpeg' : company.id === 'kota_fashion_design' ? '/assets/aistudio/fashion_1542059d.jpeg' : '/assets/aistudio/arian_836a0715.jpeg')}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/20 uppercase tracking-widest mb-6">
                  {company.categoryTag}
                </span>

                {/* Company & Project Featured Image */}
                <div className="w-full max-w-xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-slate-900/60 backdrop-blur-xs mb-8">
                  <img
                    src={company.id === 'kota_construction_and_infra' ? './assets/aistudio/houseing_7dd5d622.jpeg' : company.id === 'kota_gems_and_jewellery' ? './assets/aistudio/J_85b3d24d.jpeg' : company.id === 'kota_leather_and_footwear' ? './assets/aistudio/l_23e0203a.jpeg' : company.id === 'kota_food_court' ? './assets/aistudio/F_83279ec7.jpeg' : company.id === 'kota_courier_service' ? './assets/aistudio/c_ee35e1d2.jpeg' : company.id === 'kota_travel_agency' ? './assets/aistudio/T_6e40e660.jpeg' : company.id === 'victoria_global_educational_society' ? './assets/aistudio/SCHOOLS_cd72c728.jpeg' : (company.heroBackgroundImage || (company.id === 'siona_pharmacy' ? './assets/aistudio/SN-_1_a33729c9.jpeg' : company.id === 'kota_technology' ? './assets/aistudio/teach_b727f451.jpeg' : company.id === 'kota_manpower_and_security' ? '/assets/aistudio/man_powar_cfbaf194.jpeg' : company.id === 'kota_fashion_design' ? '/assets/aistudio/fashion_1542059d.jpeg' : '/assets/aistudio/arian_836a0715.jpeg'))}
                    alt={company.name}
                    className="w-full h-auto max-h-[500px] object-contain mx-auto block"
                  />
                </div>

                {/* H2 Title moved directly under the image */}
                <h2 className="text-3xl sm:text-5xl font-bold tracking-tight font-serif-title mb-6 leading-tight">
                  {company.name}
                </h2>
                <div className="max-w-3xl mx-auto bg-black/40 backdrop-blur-xs p-6 sm:p-8 rounded-2xl border border-white/10 text-slate-100 text-sm sm:text-base leading-relaxed text-left whitespace-pre-line shadow-xl">
                  {company.projectBackground}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('about')}
                    className="px-6 py-2.5 bg-white text-slate-900 text-xs font-bold rounded-xl shadow-xs hover:bg-slate-100 transition"
                  >
                    Read About Us & Leadership
                  </button>
                  {company.id === 'kota_manpower_and_security' && (
                    <>
                      <button
                        onClick={() => setActiveTab('manpower')}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer ring-2 ring-blue-400"
                      >
                        <span>🛡️</span>
                        <span>KOTA MANPOWER & SECURITY SERVICES</span>
                      </button>
                      <button
                        onClick={() => {
                          document.getElementById('kota-manpower-declaration')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                      >
                        Founder Message &amp; Business Declaration
                      </button>
                    </>
                  )}
                  {company.id === 'arian_trade_agency' && (
                    <>
                      <button
                        onClick={() => setActiveTab('mini_store')}
                        className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-black rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>🛒</span>
                        <span>Mini Departmental Store Project</span>
                      </button>
                      <button
                        onClick={() => {
                          document.getElementById('arian-public-declaration')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                      >
                        Founder&apos;s Public Declaration
                      </button>
                    </>
                  )}
                  {company.id === 'siona_pharmacy' && (
                    <button
                      onClick={() => {
                        document.getElementById('siona-public-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder&apos;s Public Declaration
                    </button>
                  )}
                  {company.id === 'kota_manufacturing_units' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-manufacturing-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder &amp; Managing Partner Declaration
                    </button>
                  )}
                  {company.id === 'kota_courier_service' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-courier-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder &amp; Managing Partner Declaration
                    </button>
                  )}
                  {company.id === 'kota_fashion_design' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-fashion-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder &amp; Managing Partner Declaration
                    </button>
                  )}
                  {company.id === 'brick_industries' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-brick-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder &amp; Managing Partner Declaration
                    </button>
                  )}
                  {company.id === 'kota_travel_agency' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-travel-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder &amp; Managing Partner Declaration
                    </button>
                  )}
                  {company.id === 'kota_institute_of_health_and_medical_sciences' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-health-medical-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message &amp; Society Declaration
                    </button>
                  )}
                  {company.id === 'kota_gems_and_jewellery' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-gems-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message &amp; Business Declaration
                    </button>
                  )}
                  {company.id === 'victoria_global_educational_society' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-victoria-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message &amp; Society Declaration
                    </button>
                  )}
                  {company.id === 'kota_leather_and_footwear' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-leather-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message &amp; Business Declaration
                    </button>
                  )}
                  {company.id === 'kota_construction_and_infra' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-construction-declaration')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message &amp; Business Declaration
                    </button>
                  )}
                  {company.id === 'kota_food_court' && (
                    <button
                      onClick={() => {
                        document.getElementById('kota-food-court-founder-message')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-[#FBF9F5] hover:bg-[#EBE6DF] text-[#1C1917] text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                      Founder Message
                    </button>
                  )}
                  {navItems.some((n) => n.id === 'registrations') && (
                    <button
                      onClick={() => setActiveTab('registrations')}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                    >
                      Partner Registration Form
                    </button>
                  )}
                  {navItems.some((n) => n.id === 'team') && (
                    <button
                      onClick={() => setActiveTab('team')}
                      className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition cursor-pointer"
                    >
                      View Our Team
                    </button>
                  )}
                  {!EXCLUDED_GOVERNANCE_CIRCLES.has(company.id) && (
                    <button
                      onClick={() => {
                        setActiveTab('governance');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-6 py-2.5 bg-slate-900/90 hover:bg-slate-800 text-amber-300 text-xs font-bold rounded-xl border border-amber-400/40 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>3-Level Approval Portal</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* KOTA MANPOWER & SECURITY SERVICES: PROMINENT STRIP & FOUNDER MESSAGE */}
            {company.id === 'kota_manpower_and_security' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-blue-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        🛡️
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-blue-300">
                          RECRUITMENT CONSULTANCY INITIATIVE · 100% FREE EMPLOYMENT
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Kota Manpower and Security Services (ఉద్యోగ అవకాశాలు - అందరికీ ఉపాధి)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Employment Opportunities for Everyone – Your Employment Is Our Mission. Bridging eligible candidates with reputed companies across India.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('manpower')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Explore 15 Categories & Jobs
                      </button>
                      <button
                        onClick={() => setActiveTab('manpower')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Free Apply Now
                      </button>
                    </div>
                  </div>
                </div>

                <ManpowerPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  onExploreManpower={() => {
                    setActiveTab('manpower');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onFreeApply={() => {
                    setActiveTab('manpower');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* ARIAN TRADE AGENCY: PROMINENT MINI DEPARTMENTAL STORE STRIP */}
            {company.id === 'arian_trade_agency' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-blue-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        🛒
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                          ARIAN TRADE AGENCY · INDEPENDENT COMMERCIAL RETAIL PROJECT
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Mini Departmental Stores Project (మినీ డిపార్ట్‌మెంటల్ స్టోర్స్)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Turnkey self-employment stores for unemployed youth & entrepreneurs with full inventory & POS billing.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('mini_store')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        View Store Details
                      </button>
                      <button
                        onClick={() => {
                          setSelectedRegistrationCategory('mini_departmental_store');
                          setActiveTab('registrations');
                        }}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>

                <ArianPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  onExploreMiniStore={() => {
                    setActiveTab('mini_store');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* SIONA PHARMACY: FOUNDER PUBLIC DECLARATION & COMMITMENT */}
            {company.id === 'siona_pharmacy' && (
              <SionaPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA MANUFACTURING: FOUNDER & MANAGING PARTNER DECLARATION */}
            {company.id === 'kota_manufacturing_units' && (
              <ManufacturingPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA TRAVELS: PROMINENT STRIP & PUBLIC DECLARATION */}
            {company.id === 'kota_travel_agency' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-slate-950 via-cyan-950 to-blue-950 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-cyan-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-cyan-500 text-slate-950 flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        🚗
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                          PUBLIC & CORPORATE FLEET LOGISTICS · ALL INDIA COVERAGE
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Kota Travels & Transport (ప్రయాణ అవసరాలు - రవాణా నమోదు)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Book passenger vehicles, tourist cabs, innovas, tempo travelers, mini vans, and commercial freight carriers across India.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('book')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Book Transport
                      </button>
                      <button
                        onClick={() => setActiveTab('track')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-black rounded-xl border border-cyan-700/60 transition cursor-pointer uppercase tracking-wider"
                      >
                        Live Tracker
                      </button>
                    </div>
                  </div>
                </div>

                <TravelAgencyPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
                  onBookTransport={() => {
                    setActiveTab('book');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onTrackLive={() => {
                    setActiveTab('track');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* VICTORIA GLOBAL EDUCATIONAL SOCIETY: PROMINENT STRIP & FOUNDER MESSAGE */}
            {company.id === 'victoria_global_educational_society' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-teal-950 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-emerald-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        🎓
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300">
                          RURAL ENGLISH-MEDIUM EDUCATION & EMPLOYMENT INITIATIVE
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Victoria Global Educational Society (విద్య వికాసం - గ్రామీణ పాఠశాలలు)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Establishing English-medium schools at Gram Panchayat level, providing student scholarships, and recruiting qualified rural teaching staff.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('vgs_school')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Victoria School Project
                      </button>
                      <button
                        onClick={() => setActiveTab('student_assistance')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Scholarship Assistance
                      </button>
                    </div>
                  </div>
                </div>

                <VictoriaPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  onExploreSchoolProject={() => {
                    setActiveTab('vgs_school');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onExploreScholarships={() => {
                    setActiveTab('student_assistance');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* KOTA INSTITUTE OF HEALTH & MEDICAL SCIENCES: PROMINENT STRIP & FOUNDER MESSAGE */}
            {company.id === 'kota_institute_of_health_and_medical_sciences' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-slate-950 via-teal-950 to-emerald-950 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-teal-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-teal-500 text-slate-950 flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        🏥
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-teal-300">
                          PRESTIGIOUS HOSPITAL CARE & RURAL MEDICAL MISSION
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Kota Institute of Health and Medical Research Society (ఆరోగ్య రక్షణ - ఉచిత వైద్యం)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Multi-specialty OPD, IPD, diagnostic pathology labs, and free scheduled rural health check-up and eye screening camps.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('hospital_care')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Hospital Care & OPD
                      </button>
                      <button
                        onClick={() => setActiveTab('medical_research')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Free Medical Camps
                      </button>
                    </div>
                  </div>
                </div>

                <HealthMedicalPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  showPresidentCard={true}
                  onExploreHospitalCare={() => {
                    setActiveTab('hospital_care');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onExploreMedicalCamps={() => {
                    setActiveTab('medical_research');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* KOTA COURIER SERVICE: PROMINENT STRIP & PUBLIC DECLARATION */}
            {company.id === 'kota_courier_service' && (
              <>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20 mb-6">
                  <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white shadow-xl border border-blue-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                        📦
                      </div>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-blue-300">
                          EXPRESS LOGISTICS, PARCEL & CARGO DELIVERY
                        </div>
                        <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight text-white">
                          Kota Courier Service (సమయానికి డెలివరీ - నమ్మకమైన కొరియర్)
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-0.5">
                          Fast, safe document and parcel delivery across urban and rural pin codes with live transit milestones.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setActiveTab('track')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Track Shipment
                      </button>
                      <button
                        onClick={() => setActiveTab('book')}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl shadow-md transition cursor-pointer uppercase tracking-wider"
                      >
                        Book Courier
                      </button>
                    </div>
                  </div>
                </div>

                <CourierPublicDeclarationSection
                  founderPhotoUrl={company.founder.photoUrl}
                  managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
                  onBookCourier={() => {
                    setActiveTab('book');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onTrackShipment={() => {
                    setActiveTab('track');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNavigateAbout={() => {
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}

            {/* KOTA FASHION DESIGNING: FOUNDER & MANAGING PARTNER DECLARATION */}
            {company.id === 'kota_fashion_design' && (
              <FashionPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA BRICK INDUSTRIES: FOUNDER & MANAGING PARTNER DECLARATION */}
            {company.id === 'brick_industries' && (
              <BrickPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                managingPartnerPhotoUrl="/assets/aistudio/photo-3_536a281c.jpeg"
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA GEMS AND JEWELLERY: FOUNDER MESSAGE & PUBLIC DECLARATION */}
            {company.id === 'kota_gems_and_jewellery' && (
              <GemsJewelleryPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                onExploreCatalog={() => {
                  setActiveTab('jewellery_catalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onExploreOpportunities={() => {
                  setActiveTab('business_opp');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA LEATHER AND FOOTWEAR: FOUNDER MESSAGE & PUBLIC DECLARATION */}
            {company.id === 'kota_leather_and_footwear' && (
              <LeatherFootwearPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                onExploreProjects={() => {
                  setActiveTab('projects');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* PROMINENT MULTILINGUAL LAND STRIP (For Construction & Nava Nidhi) */}
            {(company.id === 'kota_construction_and_infra' || company.id === 'nava_nidhi_multipurpose_ltd') && (
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20">
                <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-slate-950 shadow-xl border border-amber-300 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 text-center sm:text-left">
                    <div className="w-12 h-12 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center font-bold text-2xl shrink-0 shadow-sm">
                      🌾
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-slate-900/80">
                        CONSTRUCTION & DEVELOPMENT INFRASTRUCTURE PROJECTS
                      </div>
                      <h3 className="text-base sm:text-lg font-black font-serif-title leading-tight">
                        Land for Sale and Joint Venture Proposals (భూమి విక్రయం / జాయింట్ వెంచర్)
                      </h3>
                      <p className="text-xs font-medium text-slate-900 mt-0.5">
                        Direct invitation to farmers & landowners across India. Transparent inspection and valuation directly with Head Office.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => {
                        setActiveTab('land');
                        setApplyModalProposalType('sale');
                        setIsApplyModalOpen(true);
                      }}
                      className="flex-1 md:flex-none px-4 py-2.5 bg-slate-950 hover:bg-slate-900 text-amber-300 text-xs font-black rounded-xl shadow-md transition cursor-pointer"
                    >
                      Land for Sale
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('land');
                        setApplyModalProposalType('joint_venture');
                        setIsApplyModalOpen(true);
                      }}
                      className="flex-1 md:flex-none px-4 py-2.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-black rounded-xl shadow-md transition cursor-pointer"
                    >
                      Joint Venture
                    </button>
                    <button
                      onClick={() => setActiveTab('land')}
                      className="px-3.5 py-2.5 bg-white/60 hover:bg-white/90 text-slate-950 text-xs font-black rounded-xl transition cursor-pointer"
                    >
                      Read Full Guidelines →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* KOTA CONSTRUCTION AND DEVELOPMENT INFRA PROJECTS: FOUNDER MESSAGE & PUBLIC DECLARATION */}
            {company.id === 'kota_construction_and_infra' && (
              <ConstructionInfraPublicDeclarationSection
                founderPhotoUrl={company.founder.photoUrl}
                onExploreProjects={() => {
                  setActiveTab('projects');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onExploreLand={() => {
                  setActiveTab('land');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* KOTA FOOD COURT: FOUNDER MESSAGE (Mrs. Satyavathi) */}
            {company.id === 'kota_food_court' && (
              <FoodCourtFounderMessageSection
                founderPhotoUrl={company.founder.photoUrl}
                onExploreMenu={() => {
                  setActiveTab('food_menu');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onExploreRegistrations={() => {
                  setActiveTab('registrations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateAbout={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* Core Objectives Section */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-slate-900 font-serif-title">
                  Strategic Scope & Project Mandate
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Empowering unemployed citizens through structured self-employment and training
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {company.objectives.map((obj, i) => (
                  <div key={i} className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">{obj}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB: MINI DEPARTMENTAL STORE */}
        {activeTab === 'mini_store' && (
          <MiniDepartmentalStoreSection
            company={company}
            onNavigateToRegistration={() => {
              setSelectedRegistrationCategory('mini_departmental_store');
              setActiveTab('registrations');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* TAB: LAND (Multilingual Land Information & Joint Venture) */}
        {activeTab === 'land' && (
          <LandInformationSection
            onOpenApplyModal={(type) => {
              setApplyModalProposalType(type);
              setIsApplyModalOpen(true);
            }}
            onOpenComplaintModal={() => setIsComplaintModalOpen(true)}
          />
        )}

        {/* TAB 2: ABOUT US */}
        {activeTab === 'about' && <CompanyAboutUs company={company} />}

        {/* TAB 3: PROJECTS */}
        {activeTab === 'projects' && (
          <CompanyProjects
            company={company}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* TAB 4: OUR TEAM */}
        {activeTab === 'team' && <CompanyOurTeam company={company} />}

        {/* TAB 4: STATES & CONSTITUENCIES */}
        {activeTab === 'states' && <CompanyStatesView company={company} />}

        {/* TAB 5: REGISTRATIONS */}
        {activeTab === 'registrations' && (
          <CompanyRegistrations
            company={company}
            onBackToInfo={() => {
              setActiveTab('mini_store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* TAB 6: CONTACT */}
        {activeTab === 'contact' && <CompanyContact company={company} />}

        {/* Specialized Views for Specific Companies */}
        {activeTab === 'tickets' && (
          <KotaMovieCreationsSection company={company} activeTab="tickets" />
        )}
        {activeTab === 'movies' && (
          <KotaMovieCreationsSection company={company} activeTab="movies" />
        )}
        {activeTab === 'track' && (
          <KotaCourierSection company={company} activeTab="track" />
        )}
        {activeTab === 'book' && (
          <KotaCourierSection company={company} activeTab="book" />
        )}
        {activeTab === 'student_assistance' && (
          <VictoriaGlobalEducationSection company={company} />
        )}
        {activeTab === 'jewellery_catalog' && (
          <KotaGemsJewellerySection company={company} activeTab="products" />
        )}
        {activeTab === 'business_opp' && (
          <KotaGemsJewellerySection company={company} activeTab="opportunities" />
        )}
        {activeTab === 'food_menu' && (
          <KotaFoodCourtSection company={company} activeTab="menu" />
        )}
        {/* TAB: KOTA MANPOWER & SECURITY SERVICES */}
        {activeTab === 'manpower' && (
          <KotaManpowerFullSection company={company} />
        )}
        {activeTab === 'careers' && (
          <KotaManpowerFullSection company={company} />
        )}
        {activeTab === 'client' && (
          <KotaManpowerSection company={company} activeTab="client" />
        )}
        {/* TAB: KOTA TRAVELS & TRANSPORTATION */}
        {(activeTab === 'services' || activeTab === 'book' || activeTab === 'track' || activeTab === 'fleet' || activeTab === 'partners') && company.id === 'kota_travel_agency' && (
          <KotaTravelAgencyFullSection company={company} initialTab={activeTab as any} />
        )}

        {/* TAB: VICTORIA GLOBAL SCHOOL */}
        {activeTab === 'vgs_school' && company.id === 'victoria_global_educational_society' && (
          <VictoriaGlobalSchoolFullSection company={company} />
        )}

        {/* TAB: KOTA INSTITUTE OF HEALTH & MEDICAL SCIENCES */}
        {(activeTab === 'hospital_care' || activeTab === 'medical_research') && company.id === 'kota_institute_of_health_and_medical_sciences' && (
          <KotaHealthMedicalSection
            company={company}
            activeTab={activeTab as any}
            onNavigateToRegistration={() => {
              setActiveTab('registrations');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'nbfc_services' && (
          <NavaNidhiNBFCSection company={company} />
        )}

        {/* TAB: INDEPENDENT CIRCLE GALLERY (Photos / Videos / Documents) */}
        {activeTab === 'gallery' && (
          <div className="bg-[#f8fafc] min-h-[65vh]">
            <CircleIndependentGallery
              circleId={company.id}
              circleName={company.name}
            />
          </div>
        )}

        {/* TAB: INDEPENDENT CIRCLE DATABASE & 3-LEVEL APPROVAL PORTAL */}
        {activeTab === 'governance' && !EXCLUDED_GOVERNANCE_CIRCLES.has(company.id) && (
          <CircleGovernancePortal company={company} />
        )}
      </main>

      {/* Sub-portal Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 px-4 border-t border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white p-1 border border-slate-700 shrink-0 flex items-center justify-center">
              <img
                src={
                  company.logoImage ||
                  (company.id === 'arian_trade_agency'
                    ? '/assets/aistudio/arian__2__2c1c8765.jpeg'
                    : company.id === 'kota_institute_of_health_and_medical_sciences'
                    ? '/assets/aistudio/kota-8_0066320f.jpeg'
                    : company.id === 'brick_industries'
                    ? '/assets/aistudio/brick-1__2__0d493900.jpeg'
                    : company.id === 'kota_fashion_design'
                    ? '/assets/aistudio/kota10_78e25dbd.jpeg'
                    : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')
                }
                alt={`${company.name} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-bold text-white text-sm block font-serif-title">{company.name}</span>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Common Founder: Sri Kota Narasimha Murthy · Presented within the unified KOTA GROUP INDIA portal.{' '}
                {company.name} retains independent legal registration, management, leadership, company projects, and isolated database ({company.id}.db).
              </p>
            </div>
          </div>
          <button
            onClick={closePortal}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
          >
            ← Back to KOTA GROUP INDIA
          </button>
        </div>
      </footer>

      {/* LAND REGISTRATION MODAL */}
      <LandRegistrationModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        defaultProposalType={applyModalProposalType}
      />

      {/* CONFIDENTIAL VIGILANCE MISCONDUCT MODAL */}
      <LandComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
      />
    </div>
  );
};
