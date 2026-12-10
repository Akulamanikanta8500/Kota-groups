import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  HeartHandshake,
  Lock,
  ArrowUp,
  Shield,
  Smartphone,
  MessageCircle,
  Bell
} from 'lucide-react';
import { MainNavTab, TeamSubSection } from './MainNavbar';
import { OFFICIAL_WHATSAPP_DISPLAY, buildOfficialWhatsAppChatUrl } from '../../utils/whatsappHelper';
import { WhatsAppPrivacyModal } from '../common/WhatsAppPrivacyModal';

interface MainFooterProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
  onOpenAdmin: () => void;
}

export const MainFooter: React.FC<MainFooterProps> = ({ onSelectTab, onOpenAdmin }) => {
  const [waPrivacyOpen, setWaPrivacyOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#011c16] text-[#d1fae5] min-h-[300px] border-t-4 border-[#fbbf24] pt-10 pb-24 md:pb-8 px-4 sm:px-6 lg:px-8 select-none">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-emerald-900">
          {/* Column 1: Organization */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-[#064e3b] border-2 border-[#fbbf24] shadow-md flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="./assets/aistudio/kg_log_5b02f426.jpeg"
                  alt="Kota Group Official Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white tracking-tight">KOTA GROUP INDIA</h4>
                <p className="text-[11px] text-[#fbbf24] font-bold">Together for a Better Tomorrow</p>
              </div>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              <strong>Partnership Firm Registration No. 29/2017</strong> · Common Founder: <strong>Sri Kota Narasimha Murthy</strong>. Unified portal presenting KOTA GROUP INDIA, KECTINDIA Trust (Reg. No. 176/2008), and independent Business Circles — each retaining its own legal registration, management, leadership, projects, and isolated database.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#fde68a]">
              <HeartHandshake className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <span>50% Net Profits Dedicated to KECT Welfare</span>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="space-y-3">
            <h5 className="text-xs font-black uppercase tracking-wider text-[#fbbf24] border-b border-emerald-800 pb-1">
              Core Sections
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • Home &amp; Founder&apos;s Message
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • About Founder (Kota Narasimha Murthy)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('projects')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • Departmental Stores, Housing &amp; Mfg
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('team', { teamSub: 'ngos' })}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • Our Team — Associated NGOs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('team', { teamSub: 'partners' })}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • Our Team — Geographical Partners
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('registrations')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • Registrations &amp; Agreements
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Mobile & Compliance */}
          <div className="space-y-3">
            <h5 className="text-xs font-black uppercase tracking-wider text-[#fbbf24] border-b border-emerald-800 pb-1">
              Mobile App &amp; Governance
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('states')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer"
                >
                  • 28 States &amp; 8 Union Territories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('privacy')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Privacy Policy &amp; Data Security</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('apk_report')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Android APK Investigation &amp; Build Guide</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('whatsapp_settings')}
                  className="hover:text-[#fbbf24] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>WhatsApp Notification Settings</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Contact */}
          <div className="space-y-3">
            <h5 className="text-xs font-black uppercase tracking-wider text-[#fbbf24] border-b border-emerald-800 pb-1">
              Contact Details
            </h5>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
                <span>Arilova, Visakhapatnam, Andhra Pradesh, India.</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#fbbf24] shrink-0" />
                <a
                  href="mailto:kotagroup2017@gmail.com"
                  className="hover:text-[#fbbf24] hover:underline font-medium"
                >
                  kotagroup2017@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <Phone className="w-4 h-4 text-[#fbbf24] shrink-0" />
                <a href="tel:8247214979" className="hover:text-[#fbbf24] font-bold">
                  +91 8247214979
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={buildOfficialWhatsAppChatUrl('Namaste KOTA GROUP INDIA, I need assistance.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-[#fbbf24] font-bold hover:underline"
                >
                  WhatsApp Chat ({OFFICIAL_WHATSAPP_DISPLAY})
                </a>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setWaPrivacyOpen(true)}
                  className="text-[11px] text-[#fde68a] hover:underline cursor-pointer"
                >
                  • WhatsApp Consent &amp; Opt-Out Controls
                </button>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="w-full py-2.5 bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/50 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Main Admin Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-emerald-200/70">
          <p>
            © 2017–2026 <strong className="text-white">KOTA GROUP INDIA</strong>. Democratic System for the People &amp; Future Generations.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="p-2.5 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] border border-[#fbbf24]/40 transition-colors cursor-pointer"
            title="Scroll to Top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      <WhatsAppPrivacyModal isOpen={waPrivacyOpen} onClose={() => setWaPrivacyOpen(false)} />
    </footer>
  );
};
