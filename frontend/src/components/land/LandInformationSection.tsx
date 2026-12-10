import React, { useState, useEffect } from 'react';
import {
  LAND_LANGUAGES,
  SUPPORTED_LANG_KEYS,
  LandLanguageContent
} from '../../data/landContent';
import { LandProposalType } from '../../types';
import {
  Globe,
  ShieldCheck,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Building,
  HeartHandshake,
  ArrowRight,
  Send,
  Eye,
  Award,
  Lock,
  PhoneCall
} from 'lucide-react';

interface LandInformationSectionProps {
  onOpenApplyModal: (proposalType: LandProposalType) => void;
  onOpenComplaintModal: () => void;
  initialLanguage?: string;
}

const STORAGE_LANG_KEY = 'kota_group_land_selected_lang_v1';

export const LandInformationSection: React.FC<LandInformationSectionProps> = ({
  onOpenApplyModal,
  onOpenComplaintModal,
  initialLanguage = 'te'
}) => {
  // Remember farmer's selected language
  const [selectedLang, setSelectedLang] = useState<string>(() => {
    return localStorage.getItem(STORAGE_LANG_KEY) || initialLanguage || 'te';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, selectedLang);
  }, [selectedLang]);

  const content: LandLanguageContent = LAND_LANGUAGES[selectedLang] || LAND_LANGUAGES['te'] || LAND_LANGUAGES['en'];

  return (
    <div className="bg-slate-50 min-h-screen pb-20 font-sans selection:bg-amber-500 selection:text-white">
      {/* LANGUAGE SELECTOR STRIP (Top of Land page) */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white sticky top-16 sm:top-20 z-30 shadow-md border-b border-amber-500/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Globe className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Select Your Language / మీ భాషను ఎంచుకోండి:</span>
          </div>

          {/* Horizontally scrollable pill buttons for 13+ languages */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 scrollbar-thin">
            {SUPPORTED_LANG_KEYS.map((langKey) => {
              const lang = LAND_LANGUAGES[langKey];
              const isSelected = selectedLang === langKey;
              return (
                <button
                  key={langKey}
                  onClick={() => setSelectedLang(langKey)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md ring-2 ring-amber-300 font-bold scale-105'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white border border-white/10'
                  }`}
                  title={`${lang.name} (${lang.nativeName})`}
                >
                  <span>{lang.nativeName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* HERO BANNER SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b-4 border-amber-500">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="max-w-5xl mx-auto relative z-10 text-center">
          {/* Official Seal / Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold mb-4 tracking-wide shadow-inner">
            <Award className="w-4 h-4 text-amber-400" />
            <span>{content.badgeText}</span>
          </div>

          {/* Mandatory Department Title */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-serif-title tracking-tight text-white mb-2 leading-tight uppercase">
            {content.deptTitle}
          </h1>

          {/* Mandatory Subtitle */}
          <h2 className="text-lg sm:text-2xl font-bold text-amber-400 mb-4 font-serif">
            {content.subTitle}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto mb-8 font-medium">
            {content.orgName} · Official Land Acquisition & Joint Venture Direct Portal
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => onOpenApplyModal('sale')}
              className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>{content.btnSale}</span>
            </button>
            <button
              onClick={() => onOpenApplyModal('joint_venture')}
              className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            >
              <HeartHandshake className="w-4 h-4 text-white" />
              <span>{content.btnJV}</span>
            </button>
            <button
              onClick={onOpenComplaintModal}
              className="px-5 py-3.5 bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-amber-500/40 font-semibold text-xs rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>{content.misconductBtnText}</span>
            </button>
          </div>
        </div>
      </section>

      {/* MAIN APPROVED MESSAGE BODY */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8 relative z-20">

        {/* 1. INVITATION CARD */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8 relative overflow-hidden">
          <div className="w-2.5 h-full bg-amber-500 absolute left-0 top-0" />
          <div className="pl-3 sm:pl-4">
            <div className="flex items-center gap-2.5 text-amber-600 font-bold text-xs uppercase tracking-widest mb-2">
              <Building className="w-4 h-4" />
              <span>Official Invitation</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-4">
              {content.invitationTitle}
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
              {content.invitationBody}
            </p>
          </div>
        </div>

        {/* 2. INSPECTION PROCESS */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-blue-600 font-bold text-xs uppercase tracking-widest mb-2">
            <Eye className="w-4 h-4" />
            <span>Field Transparency</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-4">
            {content.inspectionTitle}
          </h3>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-100">
            {content.inspectionBody}
          </p>
        </div>

        {/* 3. 4-STEP VALUATION PROCEDURE */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-emerald-600 font-bold text-xs uppercase tracking-widest mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Scientific & Just Valuation</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-6">
            {content.valuationTitle}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.valuationSteps.map((step) => (
              <div
                key={step.step}
                className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-xl p-5 border border-slate-200 hover:border-blue-400 transition flex items-start gap-3.5 shadow-xs"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                  {step.step}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base mb-1">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. FARMER'S DIRECT PRICE SUBMISSION RULE */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-2xl shadow-md border-2 border-amber-300 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-widest mb-2">
            <Lock className="w-4 h-4" />
            <span>Direct Head Office Protocol</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-4">
            {content.directSubmissionTitle}
          </h3>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
            {content.directSubmissionBody}
          </p>
        </div>

        {/* 5. COMMITTEE CONFIDENTIALITY AND TRANSPARENCY RULES */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-indigo-600 font-bold text-xs uppercase tracking-widest mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Ethics & Integrity Code</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-4">
            {content.committeeRulesTitle}
          </h3>

          <ul className="space-y-3">
            {content.committeeRules.map((rule, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 text-xs sm:text-sm leading-relaxed"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 6. REPORTING COMMITTEE MISCONDUCT DIRECTLY TO HEAD OFFICE */}
        <div className="bg-gradient-to-r from-red-50 via-rose-50/60 to-red-50 rounded-2xl shadow-md border border-red-200 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-red-600 font-bold text-xs uppercase tracking-widest mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Vigilance & Whistleblower Protection</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-red-950 font-serif-title mb-3">
            {content.misconductReportingTitle}
          </h3>
          <p className="text-xs sm:text-sm text-red-900/90 leading-relaxed mb-6 font-medium">
            {content.misconductReportingBody}
          </p>
          <button
            onClick={onOpenComplaintModal}
            className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition cursor-pointer inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{content.misconductBtnText}</span>
          </button>
        </div>

        {/* 7. SPECIAL APPEAL TO FARMERS */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-widest mb-2">
            <HeartHandshake className="w-4 h-4" />
            <span>Farmer Welfare Core Mission</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mb-4">
            {content.specialAppealTitle}
          </h3>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
            {content.specialAppealBody}
          </p>
        </div>

        {/* 8. KECT CHARITABLE TRUST OBJECTIVES */}
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-blue-950 text-white rounded-2xl shadow-xl p-6 sm:p-8 border border-indigo-700/50">
          <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-widest mb-2">
            <Award className="w-4 h-4" />
            <span>Social Welfare & Philanthropy</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-amber-300 font-serif-title mb-4">
            {content.kectTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-4">
            {content.kectBody}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs pt-2">
            <div className="p-2.5 rounded-lg bg-white/10 border border-white/10 font-semibold">Free Rural Schools</div>
            <div className="p-2.5 rounded-lg bg-white/10 border border-white/10 font-semibold">Diagnostic Clinics</div>
            <div className="p-2.5 rounded-lg bg-white/10 border border-white/10 font-semibold">Women Empowerment</div>
            <div className="p-2.5 rounded-lg bg-white/10 border border-white/10 font-semibold">Skill Training</div>
          </div>
        </div>

        {/* 9. THE FINAL SLOGAN - PROMINENT EMBOSSED BANNER */}
        <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 p-6 sm:p-10 rounded-2xl shadow-2xl border-4 border-amber-300 text-center relative overflow-hidden">
          <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-slate-900/80 mb-2">
            Our Solemn Guiding Motto
          </div>
          <h2 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-serif-title leading-snug drop-shadow-xs">
            {content.slogan}
          </h2>
          {selectedLang !== 'te' && (
            <div className="mt-3 text-sm sm:text-base font-bold text-slate-900 font-serif">
              మీ నిజాయితీ - మా పారదర్శకత - పేద ప్రజల అభివృద్ధికి మూలస్తంభం
            </div>
          )}
        </div>

        {/* 10. PROMINENT REGISTER YOUR LAND NOW & APPLY NOW SECTION */}
        <div className="bg-slate-900 text-white rounded-3xl shadow-2xl border-2 border-amber-500 p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-block px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-amber-500 text-slate-950">
              {content.ctaRegisterTitle}
            </span>

            <h3 className="text-3xl sm:text-5xl font-black font-serif-title tracking-tight text-white uppercase">
              {content.ctaOrgName}
            </h3>

            <p className="text-base sm:text-xl font-bold text-amber-400 font-serif">
              {content.ctaSubTitle}
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-2">
              {content.ctaDescription}
            </p>

            {/* Clearly visible APPLY NOW button immediately below */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => onOpenApplyModal('sale')}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-base sm:text-lg rounded-2xl shadow-xl transition transform hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{content.btnApplyNow}</span>
                <ArrowRight className="w-5 h-5 text-slate-950" />
              </button>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Middlemen Commission</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Direct Head Office Deal</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Confidential</span>
              </span>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};
