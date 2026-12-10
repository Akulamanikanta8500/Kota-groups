import React from 'react';
import { useApp } from '../context/AppContext';
import { CompanyTile } from '../types';
import { GeographicalDropdownBar } from './common/GeographicalDropdownBar';
import { LanguageSelector } from './accessibility/LanguageSelector';
import { SpeakButton } from './accessibility/SpeakButton';
import {
  ExternalLink,
  Lock,
  Building2,
  Pill,
  HeartPulse,
  FileText,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  School,
  Car,
  Truck,
  Navigation
} from 'lucide-react';

interface HomeLauncherProps {
  onOpenAdmin: () => void;
}

export const HomeLauncher: React.FC<HomeLauncherProps> = ({ onOpenAdmin }) => {
  const { tiles, bannerImage, bannerLink, bannerActive, openPortal } = useApp();

  const handleBannerClick = () => {
    if (bannerLink) {
      window.open(bannerLink, '_blank', 'noopener,noreferrer');
    } else {
      const el = document.getElementById('circle-menu-bar');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleTileClick = (tile: CompanyTile) => {
    if (!tile.isActive) return;

    if (tile.id === 'kota_education_and_charitable_trust') {
      openPortal('kota_education_and_charitable_trust');
      return;
    }

    if (tile.actionType === 'link' && tile.targetUrl) {
      // Direct opening without intermediate screen
      window.open(tile.targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (tile.actionType === 'youtube' && tile.targetUrl) {
      // YouTube / external news link
      window.open(tile.targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (tile.actionType === 'subportal' && tile.subPortalId) {
      // Open dedicated sub-company portal layout
      openPortal(tile.subPortalId);
      return;
    }
  };

  const handleOpenVictoriaRegistration = () => {
    openPortal('victoria_global_educational_society');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'teacher_form' }));
    }, 60);
  };

  const handleOpenHealthRegistration = () => {
    openPortal('kota_institute_of_health_and_medical_sciences');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'registrations' }));
    }, 60);
  };

  const handleOpenTravelRegistration = () => {
    openPortal('kota_travel_agency');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'book' }));
    }, 60);
  };

  const activeTiles = tiles.filter((t) => t.isActive).sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans selection:bg-emerald-600 selection:text-white">
      {/* Top Utility Bar - Deep Emerald & Gold Accents from Reference App */}
      <div className="bg-[#022c22] text-emerald-100/90 px-4 py-2.5 text-xs flex items-center justify-between border-b border-[#064e3b]/80 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24] shadow-xs shadow-amber-400/50 animate-pulse" />
          <span className="font-extrabold text-white tracking-wider font-display">KOTA GROUP INDIA</span>
          <span className="hidden sm:inline text-emerald-300/80 font-medium text-[11px]">· Partnership Firm Registration No. 29/2017</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <LanguageSelector variant="emerald" compact />
          <SpeakButton variant="gold" compact />
          <a
            href="mailto:kotagroup2017@gmail.com"
            className="hidden md:inline-flex items-center gap-1 text-[11px] text-[#fde68a] hover:text-white transition"
          >
            <span>✉ kotagroup2017@gmail.com</span>
          </a>
          <span className="hidden lg:inline text-emerald-600">|</span>
          <a
            href="tel:+918247214979"
            className="hidden lg:inline-flex items-center gap-1 text-[11px] text-emerald-200 hover:text-white transition font-mono"
          >
            <span>📞 +91 82472 14979</span>
          </a>
          <button
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#064e3b] hover:bg-emerald-800 text-[#fde68a] text-xs font-bold rounded-lg border border-[#fbbf24]/40 shadow-xs transition cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Admin Control</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          HOME PAGE NAVIGATION MENU BAR – PUBLICITY & DIRECT REGISTRATIONS
          ===================================================================== */}
      <nav className="bg-gradient-to-r from-[#022c22] via-[#064e3b] to-[#022c22] border-b-2 border-[#fbbf24]/50 px-3 py-2 sm:px-4 shadow-lg sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar text-xs">
          <div className="flex items-center gap-2 shrink-0 pr-2 border-r border-emerald-800/60 hidden lg:flex">
            <span className="w-2 h-2 rounded-full bg-[#fbbf24] animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-wider text-[#fde68a]">
              Direct Services:
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 py-0.5">
            {/* India-Wide Geographical Dropdown [STATE] Button */}
            <GeographicalDropdownBar variant="navbar" />

            {/* LINK 1: Victoria Global Educational Society – Register */}
            <button
              onClick={handleOpenVictoriaRegistration}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-900/30 transition transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-2 border border-emerald-400/40 whitespace-nowrap group"
              title="Click to open Victoria Global Educational Society Registration Application Form"
            >
              <div className="p-1 bg-emerald-950/80 rounded-md text-emerald-300 group-hover:text-white transition">
                <School className="w-3.5 h-3.5" />
              </div>
              <span className="font-extrabold tracking-tight">
                Victoria Global Educational Society – Register
              </span>
              <span className="bg-amber-400 text-slate-950 text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs">
                Apply
              </span>
            </button>

            {/* LINK 2: kota institute of health and medial research for society – Register */}
            <button
              onClick={handleOpenHealthRegistration}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/30 transition transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-2 border border-yellow-300/40 whitespace-nowrap group"
              title="Click to open Kota Institute of Health and Medical Research for Society Registration Application Form"
            >
              <div className="p-1 bg-slate-950 rounded-md text-amber-300 group-hover:text-yellow-200 transition">
                <HeartPulse className="w-3.5 h-3.5" />
              </div>
              <span className="font-extrabold tracking-tight text-white">
                kota institute of health and medial research for society – Register
              </span>
              <span className="bg-slate-950 text-amber-300 text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-xs">
                Apply
              </span>
            </button>

            {/* LINK 3: Kota Travels – Book Transport & Register */}
            <button
              onClick={handleOpenTravelRegistration}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white font-bold text-xs border border-cyan-800/60 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              title="Open Kota Travels Transport Requirement Registration"
            >
              <Car className="w-3.5 h-3.5 text-cyan-400" />
              <span>Kota Travels – Register Transport</span>
            </button>

            {/* LINK 4: Siona Pharmacy */}
            <button
              onClick={() => openPortal('siona_pharmacy')}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-white font-bold text-xs border border-teal-800/60 transition cursor-pointer items-center gap-1.5 whitespace-nowrap"
            >
              <Pill className="w-3.5 h-3.5 text-teal-400" />
              <span>Siona Pharmacy</span>
            </button>

            {/* LINK 5: Kota Food Court */}
            <button
              onClick={() => openPortal('kota_food_court')}
              className="hidden md:inline-flex px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-orange-300 hover:text-white font-bold text-xs border border-orange-800/60 transition cursor-pointer items-center gap-1.5 whitespace-nowrap"
            >
              <span>🍲 Food Court</span>
            </button>

            {/* LINK 6: Brick Industry */}
            <button
              onClick={() => openPortal('brick_industries')}
              className="hidden xl:inline-flex px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-300 hover:text-white font-bold text-xs border border-red-800/60 transition cursor-pointer items-center gap-1.5 whitespace-nowrap"
            >
              <span>🧱 Brick Industry</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-5 lg:p-6 space-y-4">
        {/* PROMINENT TOP BANNER: KOTA GROUP */}
        {bannerActive && (
          <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group">
            <button
              onClick={handleBannerClick}
              className="w-full text-left relative block focus:outline-hidden cursor-pointer"
              title="KOTA GROUP INDIA - Main Project Portal"
            >
              <div className="w-full overflow-hidden bg-slate-50 relative">
                <img
                  src={bannerImage || '/assets/aistudio/kota_group-home_9da87e40.jpeg'}
                  alt="KOTA GROUP - A better life with kota"
                  className="w-full h-auto object-cover block transition duration-300 group-hover:opacity-95"
                  referrerPolicy="no-referrer"
                />
                {/* Subtle verified badge on banner */}
                <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md border border-slate-700/60">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-amber-300">KOTA GROUP INDIA</span>
                  <span className="text-slate-300 hidden sm:inline">· Official Design</span>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* =====================================================================
            CIRCLE MENU BAR – QUICK ACCESS PROJECT LAUNCHER
            ===================================================================== */}
        <div id="circle-menu-bar" className="w-full bg-white rounded-2xl p-3 sm:p-4 shadow-sm border border-slate-200 scroll-mt-20">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                Key Initiatives · Circle Menu Bar
              </span>
            </div>
            <span className="text-[11px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
              💊 Siona Pharmacy Open
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-1 no-scrollbar text-center">
            {/* 1. SIONA PHARMACY CIRCLE BUTTON */}
            <button
              onClick={() => openPortal('siona_pharmacy')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Siona Pharmacy - Medical Stores Project"
            >
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 p-0.5 shadow-md group-hover:scale-105 transition transform ring-2 ring-emerald-400/60">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src="/assets/tiles/siona_pharmacy.jpg"
                    alt="Siona Pharmacy"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black flex items-center justify-center shadow-xs">
                  ✓
                </span>
              </div>
              <span className="text-[11px] font-bold text-teal-900 group-hover:text-teal-700 tracking-tight leading-tight w-20">
                Siona Pharmacy
              </span>
              <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full">
                Medical Stores
              </span>
            </button>

            {/* 2. KOTA MANPOWER */}
            <button
              onClick={() => openPortal('kota_manpower_and_security')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Manpower & Security Services"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src="/assets/aistudio/man_powar_cfbaf194.jpeg"
                    alt="Kota Manpower"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-blue-700 tracking-tight leading-tight w-20">
                Kota Manpower
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Jobs & Security
              </span>
            </button>

            {/* 3. KOTA MANUFACTURING */}
            <button
              onClick={() => openPortal('kota_manufacturing_units')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Manufacturing Units"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src="/assets/aistudio/kota-5_79651f4c.jpeg"
                    alt="Kota Manufacturing"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-amber-700 tracking-tight leading-tight w-20">
                Manufacturing
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                10 Divisions
              </span>
            </button>

            {/* 4. KOTA FASHION */}
            <button
              onClick={() => openPortal('kota_fashion_design')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Fashion Designing"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src="/assets/aistudio/kota10_78e25dbd.jpeg"
                    alt="Kota Fashion"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-rose-700 tracking-tight leading-tight w-20">
                Fashion Design
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Self-Emp Units
              </span>
            </button>

            {/* 5. MINI DEPARTMENTAL STORE */}
            <button
              onClick={() => openPortal('arian_trade_agency')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Mini Departmental Store Project"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center p-1.5 overflow-hidden">
                  <img
                    src="/assets/aistudio/arian__2__2c1c8765.jpeg"
                    alt="Arian Trade Agency"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-orange-700 tracking-tight leading-tight w-20">
                Mini Dept Store
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Retail Franchise
              </span>
            </button>

            {/* 6. LAND & JOINT VENTURE */}
            <button
              onClick={() => openPortal('nava_nidhi_multipurpose_ltd')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Land & Joint Venture System"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-amber-300 font-black text-xs">
                  🌾 LAND
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-emerald-700 tracking-tight leading-tight w-20">
                Land & JV
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Sale & Projects
              </span>
            </button>

            {/* 7. HEALTH RESEARCH */}
            <button
              onClick={() => openPortal('kota_institute_of_health_and_medical_sciences')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Institute of Health & Medical Research"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src="/assets/aistudio/kota-8_0066320f.jpeg"
                    alt="Medical Institute"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-amber-700 tracking-tight leading-tight w-20">
                Health Society
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Research & Clinic
              </span>
            </button>

            {/* 8. KOTA LEATHER & FOOTWEAR */}
            <button
              onClick={() => openPortal('kota_leather_and_footwear')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Leather & Footwear Self-Employment Project"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-amber-300 font-black text-xs">
                  👞 LEATHER
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-amber-700 tracking-tight leading-tight w-20">
                Leather & Shoes
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Units & Shops
              </span>
            </button>

            {/* 9. KOTA GEMS & JEWELLERY */}
            <button
              onClick={() => openPortal('kota_gems_and_jewellery')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Gems & Jewellery Project"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-amber-300 font-black text-xs">
                  💎 GEMS
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-amber-700 tracking-tight leading-tight w-20">
                Gems & Jewelry
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Mandal Outlets
              </span>
            </button>

            {/* 10. KOTA FOOD COURT */}
            <button
              onClick={() => openPortal('kota_food_court')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Food Court - Mandal Headquarters Self-Employment Project"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-orange-400 font-black text-xs">
                  🍲 FOOD
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-orange-700 tracking-tight leading-tight w-20">
                Kota Food Court
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Mandal Outlets
              </span>
            </button>

            {/* 11. KOTA BRICK INDUSTRY */}
            <button
              onClick={() => openPortal('brick_industries')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Brick Industry - Industrial Manufacturing Units"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-red-600 to-amber-700 p-0.5 shadow-sm group-hover:scale-105 transition transform">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-red-400 font-black text-xs">
                  🧱 BRICKS
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-red-700 tracking-tight leading-tight w-20">
                Brick Industry
              </span>
              <span className="text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full">
                Units & Plants
              </span>
            </button>

            {/* 12. VICTORIA GLOBAL SCHOOL */}
            <button
              onClick={() => openPortal('victoria_global_educational_society')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Victoria Global School - Rural Education Project"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 p-0.5 shadow-md group-hover:scale-105 transition transform ring-2 ring-emerald-400/60">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-emerald-300 font-black text-xs">
                  🏫 VGS
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-emerald-700 tracking-tight leading-tight w-20">
                Victoria School
              </span>
              <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full">
                Nursery to Class 5
              </span>
            </button>

            {/* 13. KOTA TRAVELS */}
            <button
              onClick={() => openPortal('kota_travel_agency')}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden cursor-pointer"
              title="Launch Kota Travels - Fleet & Transport Requirements"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-cyan-500 via-blue-600 to-cyan-700 p-0.5 shadow-md group-hover:scale-105 transition transform ring-2 ring-cyan-400/60">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center p-2 overflow-hidden text-cyan-300 font-black text-xs">
                  🚗 TRAVELS
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700 group-hover:text-cyan-700 tracking-tight leading-tight w-20">
                Kota Travels
              </span>
              <span className="text-[9px] font-semibold text-cyan-700 bg-cyan-50 px-1.5 py-0.2 rounded-full">
                Book Transport
              </span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: SIONA PHARMACY
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 border-2 border-teal-500/40 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <img
                src="/assets/aistudio/siona_logo_7312c0b3.jpeg"
                alt="Siona Pharmacy Logo"
                className="w-36 sm:w-48 h-auto object-contain rounded-xl shadow-md border border-teal-400/50 shrink-0 bg-[#072013] block"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    National Self-Employment Project
                  </span>
                  <span className="text-[11px] text-amber-300 font-semibold hidden sm:inline">
                    Kota Group India Enterprise Network
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  SIONA PHARMACY
                </h3>
                <p className="text-xs font-bold text-teal-300">
                  Quality Medicines – Affordable Prices – Self-Employment Opportunities
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Inviting applications from qualified and unemployed pharmacy professionals (D.Pharm, B.Pharm, M.Pharm, Pharm.D) to establish and operate verified community medical stores across India.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => openPortal('siona_pharmacy')}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Apply for Pharmacy Store</span>
              </button>
              <button
                onClick={() => openPortal('siona_pharmacy')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-teal-300 hover:text-white font-bold text-xs rounded-xl border border-teal-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Explore Siona Portal</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: KOTA LEATHER & FOOTWEAR
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 border-2 border-amber-500/40 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-amber-400/50 shrink-0 bg-slate-950 shadow-md">
                <img
                  src="/assets/tiles/kota_leather_and_footwear.jpg"
                  alt="Kota Leather and Footwear Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-500/40">
                    National Self-Employment Project
                  </span>
                  <span className="text-[11px] text-yellow-300 font-semibold hidden sm:inline">
                    Kota Group India Commercial Consortium
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  KOTA LEATHER & FOOTWEAR
                </h3>
                <p className="text-xs font-bold text-amber-400">
                  MANUFACTURING UNITS – FOOTWEAR SHOPS – SELF-EMPLOYMENT OPPORTUNITIES
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Turn your skills into a successful business! Encouraging eligible entrepreneurs and unemployed individuals across India to establish leather manufacturing centres (shoes, bags, belts, goods) and footwear retail shops in suitable locations.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => openPortal('kota_leather_and_footwear')}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Apply for Manufacturing / Retail Shop</span>
              </button>
              <button
                onClick={() => openPortal('kota_leather_and_footwear')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-amber-300 hover:text-white font-bold text-xs rounded-xl border border-amber-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Explore Leather Project</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: KOTA GEMS & JEWELLERY
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-yellow-950 via-slate-900 to-amber-950 border-2 border-yellow-500/40 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-yellow-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-yellow-400/50 shrink-0 bg-slate-950 shadow-md">
                <img
                  src="/assets/tiles/kota_gems_and_jewellery.jpg"
                  alt="Kota Gems and Jewellery"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-yellow-300 bg-yellow-950 px-2 py-0.5 rounded-full border border-yellow-500/40">
                    Mandal Headquarters Project · 90% Net Profit Allocation
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  KOTA GEMS & JEWELLERY
                </h3>
                <p className="text-xs font-bold text-yellow-400">
                  BUSINESS OPPORTUNITIES – INVESTMENT – SELF-EMPLOYMENT
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Establishing Gems & Jewellery shops at Mandal Headquarters across India. 90% of net profits generated are utilized towards supporting unemployed youth and creating self-employment opportunities.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => openPortal('kota_gems_and_jewellery')}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Apply for Jewellery Shop</span>
              </button>
              <button
                onClick={() => openPortal('kota_gems_and_jewellery')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-yellow-300 hover:text-white font-bold text-xs rounded-xl border border-yellow-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-yellow-400" />
                <span>Explore Gems & Jewellery</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: KOTA FOOD COURT
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-orange-950 via-slate-900 to-amber-950 border-2 border-orange-500/40 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-orange-400/50 shrink-0 bg-slate-950 shadow-md">
                <img
                  src="/assets/tiles/kota_food_court.jpg"
                  alt="Kota Food Court"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-orange-300 bg-orange-950 px-2 py-0.5 rounded-full border border-orange-500/40">
                    National Self-Employment Project · Mandal Headquarters
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  KOTA FOOD COURT
                </h3>
                <p className="text-xs font-bold text-orange-400">
                  A SELF-EMPLOYMENT OPPORTUNITY FOR UNEMPLOYED PEOPLE
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Start your own food court at your Mandal Headquarters! Standardized South & North Indian recipes, hygiene training, and common operating standards supported by Kota Group India.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => openPortal('kota_food_court')}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Apply for Food Court</span>
              </button>
              <button
                onClick={() => openPortal('kota_food_court')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-orange-300 hover:text-white font-bold text-xs rounded-xl border border-orange-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-orange-400" />
                <span>Explore Food Court</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: KOTA BRICK INDUSTRY
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-red-950 via-stone-900 to-amber-950 border-2 border-red-500/40 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-red-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-red-400/50 shrink-0 bg-stone-950 shadow-md">
                <img
                  src="/assets/aistudio/brick-1__2__0d493900.jpeg"
                  alt="Kota Brick Industry"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-red-300 bg-red-950 px-2 py-0.5 rounded-full border border-red-500/40">
                    Taluk, Block & Mandal Industrial Units
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  KOTA BRICK INDUSTRY
                </h3>
                <p className="text-xs font-bold text-red-400">
                  BUILD YOUR BUSINESS, BUILD THE NATION! – SELF-EMPLOYMENT FOR UNEMPLOYED
                </p>
                <p className="text-[11px] sm:text-xs text-stone-300 leading-relaxed max-w-2xl pt-0.5">
                  Encouraging eco-friendly fly-ash and building material plants across India. Investor facilitation, 8 employment categories per unit, and potential bulk supply opportunities for Kota Township.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => openPortal('brick_industries')}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-red-600 via-amber-600 to-red-700 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Apply for Brick Unit</span>
              </button>
              <button
                onClick={() => openPortal('brick_industries')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-stone-800/90 hover:bg-stone-700 text-red-300 hover:text-white font-bold text-xs rounded-xl border border-red-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-red-400" />
                <span>Explore Brick Industry</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: VICTORIA GLOBAL SCHOOL
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-2 border-emerald-500/50 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-emerald-400/50 shrink-0 bg-slate-950 shadow-md flex items-center justify-center p-2 text-emerald-300">
                <div className="text-center">
                  <School className="w-10 h-10 mx-auto text-emerald-400 mb-1" />
                  <span className="font-serif-title font-black text-xs block text-white tracking-wider">VGS</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/40">
                    Rural Education & Employment Project
                  </span>
                  <span className="text-[11px] text-teal-300 font-semibold hidden sm:inline">
                    Academic Year: 2027–2028 · Nursery to Class 5
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  VICTORIA GLOBAL SCHOOL
                </h3>
                <p className="text-xs font-bold text-emerald-400">
                  QUALITY ENGLISH-MEDIUM EDUCATION FOR EVERY RURAL CHILD – APPLICATIONS INVITED!
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Establishing English-medium schools at Gram Panchayat locations across India. Inviting qualified and interested teachers (B.Ed / D.El.Ed / Early Childhood) and non-teaching staff (17 positions) to register immediately. Initiative of Victoria Global Educational Society guided by Smt. Victoria Rani & Sri Kota Narasimha Murthy.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={handleOpenVictoriaRegistration}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Apply for Teaching Position</span>
              </button>
              <button
                onClick={() => {
                  openPortal('victoria_global_educational_society');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('SWITCH_PORTAL_TAB', { detail: 'staff_form' }));
                  }, 60);
                }}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-emerald-300 hover:text-white font-bold text-xs rounded-xl border border-emerald-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <School className="w-3.5 h-3.5 text-emerald-400" />
                <span>Apply for Staff Position</span>
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            HOME PAGE PUBLICITY SECTION: KOTA TRAVELS & TRANSPORTATION
            ===================================================================== */}
        <div className="w-full rounded-2xl bg-gradient-to-r from-cyan-950 via-slate-900 to-blue-950 border-2 border-cyan-500/50 p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-32 h-24 sm:h-28 rounded-xl overflow-hidden border border-cyan-400/50 shrink-0 bg-slate-950 shadow-md flex items-center justify-center p-2 text-cyan-300">
                <div className="text-center">
                  <Car className="w-10 h-10 mx-auto text-cyan-400 mb-1" />
                  <span className="font-serif-title font-black text-xs block text-white tracking-wider">TRAVELS</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded-full border border-cyan-500/40">
                    Public & Corporate Transport Service
                  </span>
                  <span className="text-[11px] text-blue-300 font-semibold hidden sm:inline">
                    Kota Travels Fleet Matching Network
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  KOTA TRAVELS & TRANSPORTATION
                </h3>
                <p className="text-xs font-bold text-cyan-400">
                  BOOK TRANSPORT – FOR EVERYONE (PASSENGER & FREIGHT)
                </p>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-2xl pt-0.5">
                  Inviting Kota Group companies, private companies, business organizations, institutions and individual passengers to register transportation requirements. Cars, tourist vans, LCVs and heavy goods trucks with verified operators, prompt quotations, and 11-stage tracking.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={handleOpenTravelRegistration}
                className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Car className="w-3.5 h-3.5" />
                <span>Register Transport Requirement</span>
              </button>
              <button
                onClick={() => openPortal('kota_travel_agency')}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-cyan-300 hover:text-white font-bold text-xs rounded-xl border border-cyan-700/60 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                <span>Explore Kota Travels</span>
              </button>
            </div>
          </div>
        </div>

        {/* INSTRUCTION / INTRO STRIP */}
        <div className="text-center py-1">
          <h2 className="text-sm sm:text-base font-bold text-slate-800 uppercase tracking-wider font-serif-title">
            Enterprise & Trust Applications Directory
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Select any organization below to launch its verified portal or application
          </p>
        </div>

        {/* 2-COLUMN RESPONSIVE TILES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {activeTiles.map((tile) => {
            const isBottomTile = tile.id === 'nava_nidhi_multipurpose_ltd';

            return (
              <div
                key={tile.id}
                className={`bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 active:scale-[0.99] group ${
                  isBottomTile ? 'sm:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleTileClick(tile)}
                  className="w-full h-full text-left block focus:outline-hidden cursor-pointer relative"
                  title={`Open ${tile.name}`}
                >
                  {/* Exact High-Fidelity Company Image Tile */}
                  <div className="w-full bg-slate-900 overflow-hidden relative aspect-16/7 sm:aspect-16/7.5">
                    <img
                      src={tile.image}
                      alt={tile.name}
                      className="w-full h-full object-cover block transition duration-300 group-hover:scale-[1.01]"
                      referrerPolicy="no-referrer"
                    />

                    {/* Optional company logo watermark/badge on tile */}
                    {tile.id === 'kota_construction_and_infra' && (
                      <div className="absolute top-2 left-2 w-9 h-9 rounded-lg overflow-hidden bg-white/95 p-0.5 shadow-sm border border-white/40 backdrop-blur-xs">
                        <img
                          src="/assets/aistudio/logo__constraction_81dd36b5.jpeg"
                          alt="Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    {tile.id === 'siona_pharmacy' && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-emerald-400">
                        <span>💊 Verified Medical Stores · Self-Employment</span>
                      </div>
                    )}
                    {tile.id === 'arian_trade_agency' && (
                      <>
                        <div className="absolute top-2 left-2 w-9 h-9 rounded-lg overflow-hidden bg-white/95 p-0.5 shadow-sm border border-white/40 backdrop-blur-xs">
                          <img
                            src="/assets/aistudio/arian__2__2c1c8765.jpeg"
                            alt="Logo"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-amber-300">
                          <span>🛒 Mini Departmental Store</span>
                        </div>
                      </>
                    )}
                    {tile.id === 'kota_manpower_and_security' && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-blue-400">
                        <span>🛡️ 100% Free Job Registrations</span>
                      </div>
                    )}
                    {tile.id === 'kota_institute_of_health_and_medical_sciences' && (
                      <div className="absolute top-2 left-2 w-9 h-9 rounded-lg overflow-hidden bg-black/95 p-0.5 shadow-sm border border-amber-400/50 backdrop-blur-xs">
                        <img
                          src="/assets/aistudio/kota-8_0066320f.jpeg"
                          alt="Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    {tile.id === 'kota_manufacturing_units' && (
                      <>
                        <div className="absolute top-2 left-2 w-9 h-9 rounded-lg overflow-hidden bg-black/95 p-0.5 shadow-sm border border-amber-400/50 backdrop-blur-xs">
                          <img
                            src="/assets/aistudio/kota-5_79651f4c.jpeg"
                            alt="Kota Manufacturing Units Logo"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-amber-300">
                          <span>🏭 Local Production Units</span>
                        </div>
                      </>
                    )}
                    {tile.id === 'kota_fashion_design' && (
                      <>
                        <div className="absolute top-2 left-2 w-9 h-9 rounded-lg overflow-hidden bg-black/95 p-0.5 shadow-sm border border-amber-400/50 backdrop-blur-xs">
                          <img
                            src="/assets/aistudio/kota10_78e25dbd.jpeg"
                            alt="Kota Fashion Designing Logo"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-rose-400">
                          <span>👗 Self-Employment Units</span>
                        </div>
                      </>
                    )}

                    {/* Action pill indicator overlay */}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/75 backdrop-blur-xs text-white text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/20 shadow-xs">
                      {tile.actionType === 'link' ? (
                        <>
                          <ExternalLink className="w-3 h-3 text-emerald-400" />
                          <span>Launch Direct App</span>
                        </>
                      ) : tile.actionType === 'youtube' ? (
                        <>
                          <ExternalLink className="w-3 h-3 text-red-400" />
                          <span>Open News / Video</span>
                        </>
                      ) : tile.actionType === 'subportal' ? (
                        <>
                          <Building2 className="w-3 h-3 text-blue-400" />
                          <span>Open Website Portal</span>
                        </>
                      ) : (
                        <span>Separate Circle App</span>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer - Reference Application Corporate Identity */}
      <footer className="mt-10 bg-[#022c22] text-emerald-100/90 text-xs py-8 px-4 border-t-2 border-[#fbbf24]/40 text-center">
        <div className="max-w-4xl mx-auto space-y-3 flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/95 p-1.5 border-2 border-[#fbbf24] shadow-lg shadow-black/40 flex items-center justify-center">
            <img
              src="/assets/aistudio/kota_logo_ef0d095a.jpeg"
              alt="Kota Group Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-black text-white text-base tracking-wide font-display">
              KOTA GROUP INDIA
            </p>
            <p className="text-xs text-[#fde68a] font-medium mt-1">
              Kota Group India · Partnership Firm Registration No. 29/2017
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-emerald-200/90 mt-2">
              <a
                href="mailto:kotagroup2017@gmail.com"
                className="hover:text-white underline decoration-[#fbbf24] decoration-2 underline-offset-4"
              >
                ✉ kotagroup2017@gmail.com
              </a>
              <span className="text-[#fbbf24]">|</span>
              <a
                href="tel:+918247214979"
                className="hover:text-white font-mono"
              >
                📞 +91 82472 14979
              </a>
            </div>
            <p className="text-[10px] text-emerald-400/70 pt-3">
              © 2026 KOTA GROUP INDIA. Nationwide Self-Employment & Socioeconomic Empowerment. All 28 States & 8 Union Territories.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
