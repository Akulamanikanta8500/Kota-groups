import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { CompanyTile } from '../../../types';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  FileCheck,
  HeartHandshake,
  Home as HomeIcon,
  Landmark,
  ShieldCheck,
  ShoppingBag,
  Factory,
  Users
} from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import { OfficialPublicNoticeSection } from './OfficialPublicNoticeSection';
import { NavaNidhiAnnouncementModal } from './NavaNidhiAnnouncementModal';

interface HomeViewProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
  onOpenAdmin: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onSelectTab }) => {
  const { tiles, openPortal, approvedNgos, approvedPartners } = useApp();
  const [showNavaNidhiNotice, setShowNavaNidhiNotice] = useState(false);

  const handleTileClick = (tile: CompanyTile) => {
    if (!tile.isActive) return;

    if (tile.id === 'kota_education_and_charitable_trust') {
      openPortal('kota_education_and_charitable_trust');
      return;
    }

    if (tile.actionType === 'link' && tile.targetUrl) {
      window.open(tile.targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (tile.actionType === 'youtube' && tile.targetUrl) {
      window.open(tile.targetUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (tile.actionType === 'subportal' && tile.subPortalId) {
      openPortal(tile.subPortalId);
      return;
    }
  };

  const activeTiles = tiles.filter((t) => t.isActive).sort((a, b) => a.order - b.order);

  const pillars = [
    {
      num: '1',
      title: 'A System Without Personal or Family Control',
      text: 'This is not a private family business. It is a Democratic Management System where no individual or family member has special control. Every member can participate, contribute, and rise to leadership based on ability and service.'
    },
    {
      num: '2',
      title: '50% Net Profits Allocated to Charitable Trust (KECT)',
      text: '50% of the organization’s net profits are transferred directly to Kota Education and Charitable Trust (KECT) to uplift poor families, educate children, support healthcare, and strengthen rural and urban livelihoods.'
    },
    {
      num: '3',
      title: 'A Transparent System — Formal Royalty Income',
      text: 'No hidden benefits or illegal practices are accepted. Only the formal royalty income established under the system is taken, ensuring full transparency, integrity, and accountability.'
    },
    {
      num: '4',
      title: 'Personal Life as an Open Book',
      text: 'Every personal decision, responsibility, and action must remain transparent to society. Accountability, honesty, and service over corruption or nepotism define KOTA GROUP INDIA.'
    },
    {
      num: '5',
      title: 'Economic Development Objectives',
      bullets: [
        '1. Industrial development & modern production technologies',
        '2. Agricultural development & farmer income enhancement',
        '3. Trade & commercial expansion for small and medium businesses',
        '4. Employment generation for educated and uneducated youth',
        '5. Self-employment & local micro-enterprise creation',
        '6. Financial empowerment reducing inequality across all communities'
      ]
    },
    {
      num: '6',
      title: 'Collective Management System (All 5 Tiers)',
      text: 'Managed democratically through Collective Management Committees at National, State, District, Taluka/Block/Mandal, and Village levels where members participate actively in decisions and project implementation.'
    }
  ];

  return (
    <div className="w-full space-y-8 pb-24 md:pb-14">
      {/* 1. OFFICIAL UPLOADED CORPORATE HEADER BANNER (Uncropped / Original Asset) */}
      <section className="w-full bg-[#022c22] border-b-2 border-[#fbbf24]/50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-6 space-y-5">
          <div className="rounded-2xl overflow-hidden border-2 border-[#fbbf24] shadow-2xl bg-[#064e3b]">
            <img
              src="./assets/aistudio/new.kg_76838336.jpg"
              alt="KOTA GROUP Official Corporate Header Banner"
              className="w-full h-auto max-h-[520px] object-contain mx-auto block"
            />
          </div>

          {/* Primary Action Strip */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl bg-[#022c22] border-2 border-[#fbbf24] overflow-hidden shrink-0">
                <img
                  src="./assets/aistudio/kg_log_5b02f426.jpeg"
                  alt="Kota Groups Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white font-display">
                  A System for the People &amp; Future Generations
                </h2>
                <p className="text-xs text-[#fde68a]">
                  Partnership Firm Registration No. 29/2017 · Affiliated with KECT · {approvedNgos.length} NGOs &amp; {approvedPartners.length} Circle Partners Active
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                type="button"
                onClick={() => onSelectTab('registrations')}
                className="flex-1 md:flex-none min-h-[44px] px-5 py-2.5 bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 text-[#022c22] font-black text-xs sm:text-sm rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>Apply: NGO / Partner</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('team', { teamSub: 'partners' })}
                className="flex-1 md:flex-none min-h-[44px] px-4 py-2.5 bg-[#022c22] hover:bg-[#047857] text-[#fde68a] font-bold text-xs sm:text-sm rounded-xl border border-[#fbbf24]/40 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Our Team</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-10">
        {/* 2. HOME – FOUNDER'S MESSAGE (Original Unedited Founder Photograph) */}
        <section className="bg-[#064e3b] rounded-3xl border-2 border-[#fbbf24]/60 p-5 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 sm:gap-8">
            {/* Founder Official Photo (Unmodified Original) */}
            <div className="shrink-0 flex flex-col items-center">
              <div className="frame-3d w-[220px] sm:w-[240px]">
                <div className="frame-3d-inner w-full h-[260px] sm:h-[280px] bg-white">
                  <img
                    src="./assets/aistudio/photo-3_536a281c.jpeg"
                    alt="Sri Kota Narasimha Murthy - Founder of KOTA GROUP INDIA"
                    className="w-full h-full object-contain object-center"
                  />
                </div>
              </div>
              <div className="mt-3 text-center">
                <h3 className="text-base font-black text-white">Sri Kota Narasimha Murthy</h3>
                <p className="text-xs font-bold text-[#fbbf24]">Founder &amp; Managing Chairman</p>
                <p className="text-[11px] text-[#a7f3d0]">KOTA GROUP INDIA · Partnership Firm Registration No. 29/2017</p>
              </div>
            </div>

            {/* Message Overview */}
            <div className="flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#022c22] border border-[#fbbf24]/50 rounded-lg text-xs font-bold text-[#fde68a]">
                <Award className="w-4 h-4 text-[#fbbf24]" />
                <span>Founder&apos;s Message</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight font-display">
                A System Established for the People and for the Future Generations
              </h2>

              <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">
                <strong>KOTA GROUP INDIA</strong> (Partnership Firm Registration No. <strong>29/2017</strong>) is affiliated with the <strong>Kota Education and Charitable Trust (KECT)</strong>. This institution was not founded for personal profit or personal authority; its primary aim is to create an equal, fair, and democratic economic system where every citizen receives the opportunity to participate in economic development.
              </p>

              <p className="text-xs sm:text-sm text-[#d1fae5] leading-relaxed">
                Inspired by the ideals of Dr. B.R. Ambedkar and the Indian Constitution, KOTA GROUP INDIA strives to ensure that ordinary citizens, rural families, youth, farmers, and small entrepreneurs share in the wealth and growth of the nation rather than seeing resources concentrated in only a few hands.
              </p>

              <blockquote className="bg-[#022c22] border-l-4 border-[#fbbf24] p-4 rounded-r-xl text-xs sm:text-sm text-[#fde68a] italic font-medium leading-relaxed">
                “KOTA GROUP INDIA is not the property of any single individual. It is a system created for the people, for society, and for future generations. Through unity, collective management, and honest service, we can build an economically strong society.”
              </blockquote>

              <LeadershipVoicePlayer
                id="main-home-founder-message"
                speakerName="Sri Kota Narasimha Murthy"
                speakerRole="Founder & Managing Chairman"
                roleTone="founder"
                variant="dark"
                messageText="Founder's Message by Sri Kota Narasimha Murthy. KOTA GROUP INDIA holds Partnership Firm Registration No. 29/2017 and is affiliated with the Kota Education and Charitable Trust. This institution was not founded for personal profit or personal authority; its primary aim is to create an equal, fair, and democratic economic system where every citizen receives the opportunity to participate in economic development. Inspired by the ideals of Dr. B.R. Ambedkar and the Indian Constitution, KOTA GROUP INDIA strives to ensure that ordinary citizens, rural families, youth, farmers, and small entrepreneurs share in the wealth and growth of the nation. KOTA GROUP INDIA is not the property of any single individual. It is a system created for the people, for society, and for future generations. Through unity, collective management, and honest service, we can build an economically strong society."
              />

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="min-h-[44px] px-5 py-2.5 bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer"
                >
                  <span>Read Founder Profile &amp; 2026–2027 Vision</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 6 Founding System Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-emerald-700/70">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-[#022c22] border border-[#fbbf24]/30 rounded-2xl p-4 sm:p-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#fbbf24] text-[#022c22] font-black text-xs flex items-center justify-center shrink-0">
                      {pillar.num}
                    </span>
                    <h4 className="font-extrabold text-sm text-[#fde68a] leading-snug">
                      {pillar.title}
                    </h4>
                  </div>
                  {pillar.text && (
                    <p className="text-xs text-[#d1fae5] leading-relaxed">{pillar.text}</p>
                  )}
                  {pillar.bullets && (
                    <ul className="space-y-1 text-xs text-[#d1fae5]">
                      {pillar.bullets.map((b) => (
                        <li key={b} className="leading-snug">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* One Common Founder & Independent Entities Architecture Disclosure */}
          <div className="bg-[#022c22] border border-[#fbbf24]/50 rounded-2xl p-4 sm:p-5 space-y-2">
            <h4 className="text-xs sm:text-sm font-black text-[#fbbf24] uppercase tracking-wider">
              Common Founder &amp; Independent Entity Governance Architecture
            </h4>
            <p className="text-xs text-[#ecfdf5] leading-relaxed">
              <strong>Sri Kota Narasimha Murthy</strong> serves as the <strong>One Common Founder</strong> across <strong>KOTA GROUP INDIA</strong> (Reg. No. 29/2017), <strong>KECTINDIA Trust</strong> (Reg. No. 176/2008), and all Business Circles presented in this unified application. Having a common Founder does <strong>not</strong> mean common legal registration, merged ownership records, or identical management: every entity retains its own independent legal registration, internal administration, authorized leadership, projects, operations, and isolated database.
            </p>
          </div>
        </section>

        {/* 3. CORE FLAGSHIP PROJECTS OVERVIEW */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-emerald-800 pb-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#fbbf24]">
                National Initiatives
              </span>
              <h2 className="text-2xl font-black text-white font-display">
                Core KOTA GROUP INDIA Business Circle Projects
              </h2>
              <p className="text-xs text-[#d1fae5] mt-1">
                Commercial divisions operated independently by their respective Business Circles, kept separate from KECTINDIA Trust&apos;s 15 charitable projects.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('projects')}
              className="text-xs font-bold text-[#fbbf24] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-5 space-y-3 shadow-lg">
              <div className="w-11 h-11 rounded-xl bg-[#022c22] border border-[#fbbf24]/50 text-[#fbbf24] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-white">1. Departmental Stores</h3>
              <p className="text-xs text-[#d1fae5] leading-relaxed">
                Mini departmental stores at village, mandal, and district levels providing daily essential groceries at fair, transparent prices while building local entrepreneurship.
              </p>
              <button
                type="button"
                onClick={() => openPortal('arian_trade_agency')}
                className="text-xs font-black text-[#fbbf24] flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>Open Retail Store Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-5 space-y-3 shadow-lg">
              <div className="w-11 h-11 rounded-xl bg-[#022c22] border border-[#fbbf24]/50 text-[#fbbf24] flex items-center justify-center">
                <HomeIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-white">2. Housing Projects</h3>
              <p className="text-xs text-[#d1fae5] leading-relaxed">
                Planned residential housing developments and safe home upgradation across rural and urban communities with durable infrastructure standards.
              </p>
              <button
                type="button"
                onClick={() => openPortal('kota_construction_and_infra')}
                className="text-xs font-black text-[#fbbf24] flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>Open Construction &amp; Infra Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-5 space-y-3 shadow-lg">
              <div className="w-11 h-11 rounded-xl bg-[#022c22] border border-[#fbbf24]/50 text-[#fbbf24] flex items-center justify-center">
                <Factory className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-white">3. Manufacturing Centres</h3>
              <p className="text-xs text-[#d1fae5] leading-relaxed">
                Regional production clusters across 10 industrial divisions creating direct employment, skill advancement, and local economic sustainability.
              </p>
              <button
                type="button"
                onClick={() => openPortal('kota_manufacturing_units')}
                className="text-xs font-black text-[#fbbf24] flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>Open Manufacturing Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 4. GROUP ENTERPRISE CIRCLES DIRECTORY (Preserved 18/19 portals + KECT isolated) */}
        <section id="circle-menu-bar" className="bg-[#064e3b] rounded-2xl border border-[#fbbf24]/40 p-5 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#fbbf24]" />
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">
                Group Enterprise Circles ({activeTiles.length} Portals)
              </h2>
            </div>
            <span className="text-[11px] font-bold text-[#fde68a]">
              Each circle retains independent registration, leadership, management, projects &amp; isolated DB
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {activeTiles.map((tile) =>
              tile.id === 'nava_nidhi_multipurpose_ltd' ? (
                <div
                  key={tile.id}
                  className="bg-[#022c22] hover:bg-[#033d2e] border border-emerald-700/80 hover:border-[#fbbf24] rounded-xl overflow-hidden text-left transition flex items-center gap-3 p-2.5 group"
                >
                  <button
                    type="button"
                    onClick={() => setShowNavaNidhiNotice(true)}
                    aria-label="View Nava Nidhi Multipurpose Limited Launch Announcement"
                    title="Tap image for official launch announcement"
                    className="w-16 h-14 rounded-lg overflow-hidden bg-[#064e3b] border border-[#fbbf24]/30 shrink-0 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#fbbf24]"
                  >
                    <img
                      src={tile.image.startsWith('/') ? `.${tile.image}` : tile.image}
                      alt={tile.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTileClick(tile)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <h4 className="font-extrabold text-xs text-white truncate group-hover:text-[#fbbf24]">
                      {tile.name}
                    </h4>
                    <p className="text-[11px] text-[#a7f3d0] truncate">{tile.subtitle}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold text-[#fbbf24]">
                      Open Portal →
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTileClick(tile)}
                  className="bg-[#022c22] hover:bg-[#033d2e] border border-emerald-700/80 hover:border-[#fbbf24] rounded-xl overflow-hidden text-left transition flex items-center gap-3 p-2.5 cursor-pointer group"
                >
                  <div
                    className={`w-16 h-14 rounded-lg overflow-hidden border border-[#fbbf24]/30 shrink-0 ${
                      tile.id === 'kota_import_export_company' ? 'bg-slate-100' : 'bg-[#064e3b]'
                    }`}
                  >
                    <img
                      src={tile.image.startsWith('/') ? `.${tile.image}` : tile.image}
                      alt={tile.name}
                      className={`w-full h-full ${
                        tile.id === 'kota_import_export_company' ? 'object-contain' : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-xs text-white truncate group-hover:text-[#fbbf24]">
                      {tile.name}
                    </h4>
                    <p className="text-[11px] text-[#a7f3d0] truncate">{tile.subtitle}</p>
                    {tile.id !== 'indians_power' && (
                      <span className="inline-block mt-1 text-[10px] font-bold text-[#fbbf24]">
                        {tile.id === 'kota_education_and_charitable_trust' ? 'KECT Dedicated App →' : 'Open Portal →'}
                      </span>
                    )}
                  </div>
                </button>
              )
            )}
          </div>
        </section>

        {/* 5. IMPORTANT PUBLIC NOTICE (ENGLISH & TELUGU) */}
        <OfficialPublicNoticeSection />

        {/* 5. QUICK REGISTRATION & TEAM SHORTCUTS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs uppercase tracking-wider">
              <Building2 className="w-4 h-4" />
              <span>Registrations Open</span>
            </div>
            <h3 className="text-xl font-black text-white">
              Apply as an NGO or Geographical Circle Partner
            </h3>
            <p className="text-xs text-[#d1fae5] leading-relaxed">
              Submit applications for Associated NGOs or State, Parliamentary Constituency, Assembly Constituency, and Taluka / Block / Mandal Partner circles with automated Application ID and Two-Stage verified digital agreement.
            </p>
            <button
              type="button"
              onClick={() => onSelectTab('registrations')}
              className="min-h-[44px] px-5 py-2.5 bg-[#fbbf24] text-[#022c22] font-black text-xs rounded-xl cursor-pointer inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Go to Registrations</span>
            </button>
          </div>

          <div className="bg-[#064e3b] border-2 border-emerald-600/60 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#fbbf24] font-black text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Network</span>
            </div>
            <h3 className="text-xl font-black text-white">
              Explore Our Team — NGOs &amp; Circle Partners
            </h3>
            <p className="text-xs text-[#d1fae5] leading-relaxed">
              Browse verified associated NGOs and geographical circle partners across India’s States, Parliamentary Constituencies, Assembly Constituencies, and Talukas/Mandals.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTab('team', { teamSub: 'ngos' })}
                className="min-h-[44px] px-4 py-2 bg-[#022c22] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/40 font-bold text-xs rounded-xl cursor-pointer"
              >
                View Approved NGOs
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('team', { teamSub: 'partners' })}
                className="min-h-[44px] px-4 py-2 bg-[#022c22] hover:bg-[#047857] text-white border border-emerald-500/40 font-bold text-xs rounded-xl cursor-pointer"
              >
                View Circle Partners
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Nava Nidhi Launch Announcement Modal */}
      <NavaNidhiAnnouncementModal
        isOpen={showNavaNidhiNotice}
        onClose={() => setShowNavaNidhiNotice(false)}
      />
    </div>
  );
};
