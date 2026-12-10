import React from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Target,
  Users,
  ArrowRight
} from 'lucide-react';
import { MainNavTab } from '../MainNavbar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface AboutUsViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

export const AboutUsView: React.FC<AboutUsViewProps> = ({ onSelectTab }) => {
  const objectives = [
    'Providing educational opportunities and financial assistance to children from poor families.',
    'Expanding medical facilities and health awareness programs in rural areas.',
    'Creating financial empowerment opportunities for backward and disadvantaged communities.',
    'Promoting employment generation and skill training programs for unemployed youth.',
    'Encouraging self-employment initiatives and entrepreneurship.',
    'Implementing agricultural development and farmer welfare programs.',
    'Supporting comprehensive rural and urban community development.'
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-8 text-[#ecfdf5]">
      {/* Page Title */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#064e3b] text-[#fde68a] rounded-lg text-xs font-bold border border-[#fbbf24]/40">
          <Award className="w-4 h-4 text-[#fbbf24]" />
          <span>ABOUT US · FOUNDER PROFILE &amp; MISSION</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-display">
          Kota Narasimha Murthy
        </h1>
        <p className="text-xs sm:text-sm text-[#fde68a] font-semibold">
          Founder &amp; Managing Chairman · KOTA GROUP INDIA (Partnership Firm Registration No. 29/2017) · Associated with Kota Education and Charitable Trust (KECT)
        </p>
      </div>

      {/* Founder Profile Card with Unmodified Original Photograph */}
      <section className="bg-[#064e3b] rounded-3xl border-2 border-[#fbbf24]/60 p-6 sm:p-10 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="shrink-0 flex flex-col items-center">
            <div className="frame-3d w-[220px] sm:w-[240px]">
              <div className="frame-3d-inner w-full h-[260px] sm:h-[280px] bg-white">
                <img
                  src="./assets/aistudio/photo-3_536a281c.jpeg"
                  alt="Sri Kota Narasimha Murthy"
                  className="w-full h-full object-contain object-center"
                />
              </div>
            </div>
            <div className="mt-3 text-center space-y-0.5">
              <h3 className="text-base font-black text-white">Sri Kota Narasimha Murthy</h3>
              <p className="text-xs font-bold text-[#fbbf24]">Founder &amp; Chairman</p>
              <p className="text-[11px] text-[#a7f3d0]">Potavaram, Dr. B.R. Ambedkar Konaseema Dist., AP</p>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div className="border-b border-emerald-700/70 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#fbbf24]">
                Biography &amp; Roots
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                A Journey From Grassroots Struggle to Democratic Social &amp; Economic Reform
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#022c22] p-3.5 rounded-xl border border-emerald-700/70 space-y-1">
                <span className="text-[#fbbf24] font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Birthplace
                </span>
                <p className="text-[#ecfdf5] leading-relaxed">
                  <strong>Potavaram village</strong>, P. Gannavaram Mandal, Dr. B.R. Ambedkar Konaseema District, Andhra Pradesh.
                </p>
              </div>
              <div className="bg-[#022c22] p-3.5 rounded-xl border border-emerald-700/70 space-y-1">
                <span className="text-[#fbbf24] font-bold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Parents
                </span>
                <p className="text-[#ecfdf5] leading-relaxed">
                  Sri <strong>Kota Arjanna</strong> and Smt. <strong>Kota Adilakshmi</strong>.
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#d1fae5] leading-relaxed">
              Having closely observed financial struggles, inequality, lack of medical care, and the daily challenges faced by poor families, Sri Kota Narasimha Murthy realized from a young age that genuine progress must begin at the grassroots level. Even during his student days, his active commitment to social service led him to visit villages and witness firsthand how limited livelihood and healthcare opportunities kept hardworking families in distress.
            </p>

            <p className="text-xs sm:text-sm text-[#d1fae5] leading-relaxed">
              Deeply influenced by the egalitarian values of Dr. B.R. Ambedkar and the Indian Constitution, he resolved that the fruits of economic development should be accessible to every ordinary citizen — not restricted to a small circle. In 2017, he established <strong>KOTA GROUP INDIA</strong> (Partnership Firm Registration No. <strong>29/2017</strong>) alongside the charitable mandate of <strong>Kota Education and Charitable Trust (KECT)</strong> to connect economic enterprise directly with public welfare.
            </p>

            <LeadershipVoicePlayer
              id="main-about-founder-message"
              speakerName="Sri Kota Narasimha Murthy"
              speakerRole="Founder & Chairman"
              roleTone="founder"
              variant="dark"
              messageText="Biography and Vision of Sri Kota Narasimha Murthy, Founder and Managing Chairman of KOTA GROUP INDIA and KECT. Born in Potavaram village, Andhra Pradesh, to Sri Kota Arjanna and Smt. Kota Adilakshmi, he witnessed firsthand the financial struggles of poor families. Deeply influenced by Dr. B.R. Ambedkar and the Indian Constitution, he established KOTA GROUP INDIA (Partnership Firm Registration No. 29/2017) alongside Kota Education and Charitable Trust so that ordinary citizens, farmers, youth, and small entrepreneurs share in economic development. Fifty percent of net profits go directly to KECT charitable work for education, healthcare, employment generation, and self-reliance. Our Development, Our Collective Responsibility. For the People, Through People's Participation, For Future Generations."
            />
          </div>
        </div>
      </section>

      {/* Common Founder & Independent Entities Clarification */}
      <section className="bg-[#022c22] rounded-3xl border border-[#fbbf24]/50 p-6 sm:p-8 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-[#fbbf24] text-xs font-black uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Independent Legal Registrations, Leadership &amp; Records</span>
        </div>
        <h2 className="text-lg sm:text-xl font-black text-white font-display">
          One Common Founder — Independent Entities, Management &amp; Databases
        </h2>
        <p className="text-xs sm:text-sm text-[#d1fae5] leading-relaxed">
          While <strong>Sri Kota Narasimha Murthy</strong> is the <strong>One Common Founder</strong> connecting KOTA GROUP INDIA (Partnership Firm Reg. No. 29/2017), Kota Education and Charitable Trust / KECTINDIA (Reg. No. 176/2008), and the Business Circle framework inside this unified portal, a common Founder never implies common legal registration, merged ownership records, or identical management. KECTINDIA Trust and each Business Circle maintain their own independent registration details, authorized leadership, management, projects, and isolated databases.
        </p>
      </section>

      {/* 7 Primary Objectives */}
      <section className="bg-[#064e3b] rounded-3xl border border-[#fbbf24]/40 p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-emerald-700/70 pb-3">
          <div className="w-10 h-10 rounded-xl bg-[#022c22] border border-[#fbbf24]/50 text-[#fbbf24] flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-[#fbbf24]">
              Institutional Mandate
            </span>
            <h2 className="text-xl font-black text-white font-display">
              Primary Objectives of KOTA GROUP INDIA
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {objectives.map((obj, idx) => (
            <div
              key={idx}
              className="bg-[#022c22] border border-emerald-700/70 rounded-xl p-4 flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-lg bg-[#fbbf24] text-[#022c22] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">{obj}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Project 2026–2027 */}
      <section className="bg-gradient-to-br from-[#064e3b] to-[#022c22] rounded-3xl border-2 border-[#fbbf24]/60 p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-[#fbbf24]" />
          <h2 className="text-xl sm:text-2xl font-black text-white font-display">
            Vision &amp; Project 2026–2027
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">
          Under the <strong>Project 2026–2027</strong> national roadmap, KOTA GROUP INDIA is systematically expanding democratic district, constituency, and mandal partnerships alongside Departmental Stores, Housing Projects, Manufacturing Centres, Siona Pharmacy outlets, and rural educational initiatives.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#022c22]/80 border border-emerald-700 p-4 rounded-xl flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
            <span>Democratic State, PC, AC &amp; Mandal Partner Circles</span>
          </div>
          <div className="bg-[#022c22]/80 border border-emerald-700 p-4 rounded-xl flex items-start gap-2.5">
            <HeartHandshake className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
            <span>50% Net Profit Transfer to KECT Charitable Activities</span>
          </div>
          <div className="bg-[#022c22]/80 border border-emerald-700 p-4 rounded-xl flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
            <span>Two-Stage Verified Legal Partner &amp; NGO Agreements</span>
          </div>
        </div>

        <blockquote className="bg-[#022c22] border border-[#fbbf24] rounded-2xl p-5 text-center space-y-1">
          <BookOpen className="w-5 h-5 text-[#fbbf24] mx-auto mb-1" />
          <p className="text-sm sm:text-base font-black text-[#fde68a]">
            “Our Development – Our Collective Responsibility.”
          </p>
          <p className="text-xs sm:text-sm font-bold text-[#a7f3d0]">
            For the People – Through People&apos;s Participation – For Future Generations.
          </p>
        </blockquote>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('projects')}
          className="min-h-[44px] px-6 py-2.5 bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] font-bold text-xs rounded-xl border border-[#fbbf24]/40 flex items-center gap-2 cursor-pointer"
        >
          <span>Explore Projects</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('registrations')}
          className="min-h-[44px] px-6 py-2.5 bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer"
        >
          <span>Apply for Partnership / NGO</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
