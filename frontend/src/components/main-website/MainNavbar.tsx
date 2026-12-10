import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Info,
  Briefcase,
  MapPin,
  Users,
  Image as ImageIcon,
  Video,
  FileCheck,
  Video as LiveCam,
  PhoneCall,
  Lock,
  ChevronDown,
  ChevronRight,
  Building2,
  UserCheck,
  Smartphone,
  Shield,
  Headset,
  Bell,
  FileText
} from 'lucide-react';
import { GeographicalDropdownBar } from '../common/GeographicalDropdownBar';
import { LanguageSelector } from '../accessibility/LanguageSelector';
import { SpeakButton } from '../accessibility/SpeakButton';

export type MainNavTab =
  | 'home'
  | 'about'
  | 'projects'
  | 'states'
  | 'team'
  | 'gallery_photos'
  | 'gallery_videos'
  | 'gallery_documents'
  | 'gallery_kect_photos'
  | 'gallery_kect_videos'
  | 'gallery_kect_documents'
  | 'gallery_business_circles'
  | 'registrations'
  | 'office_live'
  | 'contact'
  | 'technical_wing'
  | 'privacy'
  | 'apk_report'
  | 'whatsapp_settings';

export type TeamSubSection = 'ngos' | 'partners';

interface MainNavbarProps {
  activeTab: MainNavTab;
  teamSubSection: TeamSubSection;
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
  onOpenAdmin: () => void;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
}

export const MainNavbar: React.FC<MainNavbarProps> = ({
  activeTab,
  teamSubSection,
  onSelectTab,
  onOpenAdmin,
  mobileMenuOpen,
  onCloseMobileMenu
}) => {
  const [galleryDropdownOpen, setGalleryDropdownOpen] = useState(false);
  const [teamDropdownOpen, setTeamDropdownOpen] = useState(false);
  const galleryDropdownRef = useRef<HTMLDivElement>(null);
  const teamDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (galleryDropdownRef.current && !galleryDropdownRef.current.contains(event.target as Node)) {
        setGalleryDropdownOpen(false);
      }
      if (teamDropdownRef.current && !teamDropdownRef.current.contains(event.target as Node)) {
        setTeamDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isGalleryActive =
    activeTab === 'gallery_photos' ||
    activeTab === 'gallery_videos' ||
    activeTab === 'gallery_documents' ||
    activeTab === 'gallery_kect_photos' ||
    activeTab === 'gallery_kect_videos' ||
    activeTab === 'gallery_kect_documents' ||
    activeTab === 'gallery_business_circles';

  const handleTabClick = (tab: MainNavTab, teamSub?: TeamSubSection) => {
    onSelectTab(tab, teamSub ? { teamSub } : undefined);
    setGalleryDropdownOpen(false);
    setTeamDropdownOpen(false);
    onCloseMobileMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Desktop Top Navigation Bar: 55px Height */}
      <nav className="hidden md:block w-full bg-[#064e3b] border-b border-[#fbbf24]/40 sticky top-0 z-40 shadow-lg">
        <div className="h-[55px] max-w-7xl mx-auto px-4 lg:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 lg:gap-1.5 overflow-visible">
            {/* 1. Home */}
            <button
              type="button"
              onClick={() => handleTabClick('home')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>

            {/* 2. About Us */}
            <button
              type="button"
              onClick={() => handleTabClick('about')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'about'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>About Us</span>
            </button>

            {/* 3. Projects */}
            <button
              type="button"
              onClick={() => handleTabClick('projects')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Projects</span>
            </button>

            {/* 4. States */}
            <button
              type="button"
              onClick={() => handleTabClick('states')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'states'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>States</span>
            </button>

            {/* 5. OUR TEAM DROPDOWN: 1. NGOs | 2. Partners */}
            <div className="relative" ref={teamDropdownRef}>
              <button
                type="button"
                onClick={() => setTeamDropdownOpen(!teamDropdownOpen)}
                aria-expanded={teamDropdownOpen}
                className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  activeTab === 'team'
                    ? 'bg-[#fbbf24] text-[#022c22] shadow'
                    : 'text-[#ecfdf5] hover:bg-[#047857]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Our Team</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    teamDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {teamDropdownOpen && (
                <div className="absolute left-0 top-[46px] w-60 bg-[#022c22] border-2 border-[#fbbf24] rounded-xl shadow-2xl py-2 z-50">
                  <button
                    type="button"
                    onClick={() => handleTabClick('team', 'ngos')}
                    className={`w-full px-4 py-2.5 flex items-center gap-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      activeTab === 'team' && teamSubSection === 'ngos'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'text-[#ecfdf5] hover:bg-[#064e3b]'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0" />
                    <div>
                      <span className="block">1. NGOs</span>
                      <span className="text-[10px] opacity-80 font-normal">
                        Approved Associated NGOs
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('team', 'partners')}
                    className={`w-full px-4 py-2.5 flex items-center gap-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      activeTab === 'team' && teamSubSection === 'partners'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'text-[#ecfdf5] hover:bg-[#064e3b]'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <div>
                      <span className="block">2. Partners</span>
                      <span className="text-[10px] opacity-80 font-normal">
                        State, PC, AC &amp; Mandal Circles
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* 6. Gallery Dropdown */}
            <div className="relative" ref={galleryDropdownRef}>
              <button
                type="button"
                onClick={() => setGalleryDropdownOpen(!galleryDropdownOpen)}
                aria-expanded={galleryDropdownOpen}
                className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  isGalleryActive
                    ? 'bg-[#fbbf24] text-[#022c22] shadow'
                    : 'text-[#ecfdf5] hover:bg-[#047857]'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Gallery</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    galleryDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {galleryDropdownOpen && (
                <div className="absolute left-0 top-[46px] w-68 bg-[#022c22] border-2 border-[#fbbf24] rounded-xl shadow-2xl py-2 z-50">
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_photos')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#ecfdf5] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KOTA GROUP Photo Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_videos')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#ecfdf5] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KOTA GROUP Video Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_documents')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#ecfdf5] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KOTA GROUP Documents Gallery</span>
                  </button>
                  <div className="my-1.5 border-t border-emerald-800" />
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_photos')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#fde68a] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KECTINDIA Photo Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_videos')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#fde68a] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KECTINDIA Video Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_documents')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-[#fde68a] hover:bg-[#064e3b] cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>KECTINDIA Documents Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_business_circles')}
                    className="w-full px-4 py-2 flex items-center gap-2 text-left text-xs font-bold text-emerald-200 hover:bg-[#064e3b] cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>Business Circles Gallery</span>
                  </button>
                </div>
              )}
            </div>

            {/* 7. Registrations */}
            <button
              type="button"
              onClick={() => handleTabClick('registrations')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'registrations'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>Registrations</span>
            </button>

            {/* 8. Contact Us */}
            <button
              type="button"
              onClick={() => handleTabClick('contact')}
              className={`h-[40px] px-3 flex items-center gap-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                activeTab === 'contact'
                  ? 'bg-[#fbbf24] text-[#022c22] shadow'
                  : 'text-[#ecfdf5] hover:bg-[#047857]'
              }`}
            >
              <PhoneCall className="w-4 h-4" />
              <span>Contact Us</span>
            </button>
          </div>

          {/* Right: Geographical State dropdown + Super Main Admin */}
          <div className="flex items-center gap-2 shrink-0">
            <GeographicalDropdownBar variant="navbar" />

            <button
              type="button"
              onClick={onOpenAdmin}
              className="h-[38px] px-3.5 bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 text-[#022c22] font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Super Main Admin</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation, 44px+ hit targets) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#022c22]/95 backdrop-blur-md border-t-2 border-[#fbbf24]/50 shadow-2xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {[
            { id: 'home' as MainNavTab, label: 'Home', icon: Home },
            { id: 'about' as MainNavTab, label: 'About', icon: Info },
            { id: 'projects' as MainNavTab, label: 'Projects', icon: Briefcase },
            { id: 'team' as MainNavTab, label: 'Our Team', icon: Users },
            { id: 'registrations' as MainNavTab, label: 'Register', icon: FileCheck }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabClick(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl transition cursor-pointer ${
                  isActive ? 'text-[#fbbf24] font-black' : 'text-emerald-200/80 font-semibold'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#fbbf24]' : ''}`} />
                <span className="text-[10px] leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Full Slide-Down Menu Drawer (accessible from Header Hamburger) */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex flex-col justify-start">
          <div className="bg-[#022c22] border-b-2 border-[#fbbf24] p-4 text-[#ecfdf5] max-h-[90vh] overflow-y-auto space-y-3 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-[#064e3b] border border-[#fbbf24] overflow-hidden shrink-0">
                  <img
                    src="./assets/aistudio/kg_log_5b02f426.jpeg"
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">KOTA GROUP INDIA</h3>
                  <p className="text-[10px] text-[#fde68a]">Mobile Application Menu</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobileMenu}
                className="w-10 h-10 rounded-xl bg-[#064e3b] text-[#fbbf24] font-black border border-[#fbbf24]/50 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="py-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <LanguageSelector variant="emerald" compact />
                <SpeakButton variant="gold" compact />
              </div>
              <GeographicalDropdownBar variant="compact" />
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleTabClick('home')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'home' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Home className="w-4 h-4" /> Home
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('about')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'about' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Info className="w-4 h-4" /> About Us
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('projects')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'projects' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Briefcase className="w-4 h-4" /> Projects
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Our Team Mobile Submenu */}
              <div className="p-2.5 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-1.5">
                <span className="block text-[11px] font-black text-[#fbbf24] uppercase tracking-wider px-1">
                  Our Team
                </span>
                <button
                  type="button"
                  onClick={() => handleTabClick('team', 'ngos')}
                  className={`w-full min-h-[42px] px-3 rounded-lg flex items-center gap-2 text-xs font-bold ${
                    activeTab === 'team' && teamSubSection === 'ngos'
                      ? 'bg-[#fbbf24] text-[#022c22]'
                      : 'bg-[#022c22]/80 text-[#ecfdf5]'
                  }`}
                >
                  <Building2 className="w-4 h-4" /> 1. Associated NGOs
                </button>
                <button
                  type="button"
                  onClick={() => handleTabClick('team', 'partners')}
                  className={`w-full min-h-[42px] px-3 rounded-lg flex items-center gap-2 text-xs font-bold ${
                    activeTab === 'team' && teamSubSection === 'partners'
                      ? 'bg-[#fbbf24] text-[#022c22]'
                      : 'bg-[#022c22]/80 text-[#ecfdf5]'
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> 2. Partners (State / PC / AC / Mandal)
                </button>
              </div>

              {/* Gallery & Public Documents Mobile Submenu (7 Sections) */}
              <div className="p-2.5 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-1.5">
                <span className="block text-[11px] font-black text-[#fbbf24] uppercase tracking-wider px-1">
                  Public Galleries &amp; Brochures (7 Sections)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_photos')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_photos'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" /> KOTA Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_videos')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_videos'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5 shrink-0" /> KOTA Videos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_documents')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_documents'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" /> KOTA Docs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_photos')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_kect_photos'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" /> KECT Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_videos')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_kect_videos'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5 shrink-0" /> KECT Videos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_kect_documents')}
                    className={`min-h-[42px] px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_kect_documents'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" /> KECT Docs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabClick('gallery_business_circles')}
                    className={`col-span-2 min-h-[42px] px-2.5 rounded-lg flex items-center justify-center gap-1.5 text-[11px] font-bold ${
                      activeTab === 'gallery_business_circles'
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#022c22]/80 text-[#ecfdf5]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0" /> Business Circles Gallery
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTabClick('registrations')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'registrations' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileCheck className="w-4 h-4" /> Registrations &amp; Agreements
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('states')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'states' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4" /> States &amp; UTs (36 Circles)
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('office_live')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'office_live' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LiveCam className="w-4 h-4 text-[#fbbf24]" /> Office &amp; Projects Live
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('contact')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold ${
                  activeTab === 'contact' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b]/60 text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4" /> Contact Us
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('whatsapp_settings')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold border border-[#fbbf24]/40 ${
                  activeTab === 'whatsapp_settings'
                    ? 'bg-[#fbbf24] text-[#022c22]'
                    : 'bg-[#064e3b] text-[#ecfdf5]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-[#fbbf24]" /> WhatsApp Notification Settings
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('technical_wing')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-xs font-bold border border-[#fbbf24]/50 ${
                  activeTab === 'technical_wing' ? 'bg-[#fbbf24] text-[#022c22]' : 'bg-[#064e3b] text-[#fbbf24]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Headset className="w-4 h-4" /> TECHNICAL WING (Support Desk)
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleTabClick('privacy')}
                  className="min-h-[42px] px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Privacy Policy</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabClick('apk_report')}
                  className="min-h-[42px] px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>APK Report</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onCloseMobileMenu();
                onOpenAdmin();
              }}
              className="w-full min-h-[46px] bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] font-black text-xs rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Super Main Admin Dashboard Access</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
