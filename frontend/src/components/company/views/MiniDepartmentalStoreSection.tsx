import React, { useState } from 'react';
import { SubCompanyConfig } from '../../../types';
import { useApp } from '../../../context/AppContext';
import {
  ShoppingBag,
  Store,
  CheckCircle,
  Truck,
  Users,
  ShieldCheck,
  Award,
  Globe,
  ArrowRight,
  TrendingUp,
  HelpCircle,
  FileText,
  BadgeCheck,
  Building,
  PhoneCall,
  Sparkles
} from 'lucide-react';

interface MiniDepartmentalStoreSectionProps {
  company: SubCompanyConfig;
  onNavigateToRegistration?: () => void;
}

export const MiniDepartmentalStoreSection: React.FC<MiniDepartmentalStoreSectionProps> = ({
  company,
  onNavigateToRegistration
}) => {
  const { openMiniStoreRegistration } = useApp();
  const [lang, setLang] = useState<'en' | 'te'>('en');

  const handleApplyClick = () => {
    if (onNavigateToRegistration) {
      onNavigateToRegistration();
    } else {
      openMiniStoreRegistration();
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-6 sm:py-10">
      {/* Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        
        {/* Top Control Bar: Language Switcher & Quick Apply */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                Arian Trade Agency · Kota Group India
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-serif-title">
                Mini Departmental Store Project Portal
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {/* Language Selector */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('te')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  lang === 'te'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                తెలుగు (Telugu)
              </button>
            </div>

            {/* Quick Apply Button */}
            <button
              type="button"
              onClick={handleApplyClick}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black rounded-xl shadow-md transition transform hover:scale-105 cursor-pointer uppercase tracking-wider"
            >
              <ShoppingBag className="w-4 h-4 text-slate-950" />
              <span>APPLY NOW – MINI DEPARTMENTAL STORE</span>
            </button>
          </div>
        </div>

        {/* HERO BANNER SECTION */}
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-2xl border border-slate-800">
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/aistudio/arian_836a0715.jpeg"
              alt="Mini Departmental Store Supermarket Aisle"
              className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity filter blur-[1px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-blue-950/80" />
          </div>

          <div className="relative z-10 px-6 sm:px-12 py-12 sm:py-16 max-w-4xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {lang === 'en'
                  ? 'ARIAN TRADE AGENCY · INDEPENDENT COMMERCIAL RETAIL & SELF-EMPLOYMENT PROJECT'
                  : 'ఏరియన్ ట్రేడ్ ఏజెన్సీ · స్వతంత్ర రిటైల్ & స్వయం ఉపాధి ప్రాజెక్ట్'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight font-serif-title">
              {lang === 'en' ? (
                <>
                  MINI DEPARTMENTAL STORES <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200">
                    Self-Employment & Turnkey Retail Project
                  </span>
                </>
              ) : (
                <>
                  మినీ డిపార్ట్‌మెంటల్ స్టోర్స్ ప్రాజెక్ట్ <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200">
                    నిరుద్యోగులకు స్వయం ఉపాధి మరియు రిటైల్ వ్యాపార అవకాశం
                  </span>
                </>
              )}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
              {lang === 'en' ? (
                <>
                  Kota Group India, in collaboration with Kota Education and Charitable Trust (KECT),
                  has authorized <strong>ARIAN TRADE AGENCY</strong> to implement and manage the nationwide
                  Mini Departmental Stores Project. We empower unemployed citizens, youth, women entrepreneurs,
                  and rural self-help groups to establish modern, fully equipped grocery and departmental stores
                  with guaranteed inventory supply, billing POS software, and continuous operational guidance.
                </>
              ) : (
                <>
                  కోట గ్రూప్ ఇండియా మరియు కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT) సంయుక్త ఆధ్వర్యంలో,
                  <strong>ఏరియన్ ట్రేడ్ ఏజెన్సీ (ARIAN TRADE AGENCY)</strong> ద్వారా దేశవ్యాప్తంగా మినీ డిపార్ట్‌మెంటల్
                  స్టోర్స్ ప్రాజెక్ట్ నిర్వహించబడుతోంది. నిరుద్యోగ యువత, మహిళలు మరియు గ్రామీణ ఔత్సాహిక వ్యాపారులకు
                  పూర్తి రిటైల్ సెటప్, ఇన్వెంటరీ సరఫరా, డిజిటల్ బిల్లింగ్ సాఫ్ట్‌వేర్ మరియు పూర్తి మార్గదర్శకత్వంతో
                  గౌరవప్రదమైన స్వయం ఉపాధి కల్పించడమే ఈ ప్రాజెక్ట్ ముఖ్య లక్ష్యం.
                </>
              )}
            </p>

            {/* Quick Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 text-center">
                <div className="text-xl sm:text-2xl font-black text-amber-400">100%</div>
                <div className="text-[11px] text-slate-300 font-medium">
                  {lang === 'en' ? 'Turnkey Store Setup' : 'పూర్తి స్టోర్ సెటప్'}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 text-center">
                <div className="text-xl sm:text-2xl font-black text-emerald-400">FMCG</div>
                <div className="text-[11px] text-slate-300 font-medium">
                  {lang === 'en' ? 'Direct Supply Chain' : 'నేరుగా కంపెనీ సరుకులు'}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 text-center">
                <div className="text-xl sm:text-2xl font-black text-blue-400">POS</div>
                <div className="text-[11px] text-slate-300 font-medium">
                  {lang === 'en' ? 'Billing & Barcode Ready' : 'డిజిటల్ బిల్లింగ్ & సాఫ్ట్‌వేర్'}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 text-center">
                <div className="text-xl sm:text-2xl font-black text-purple-400">Pan-India</div>
                <div className="text-[11px] text-slate-300 font-medium">
                  {lang === 'en' ? 'State & Mandal Levels' : 'రాష్ట్ర, మండల స్థాయిల్లో'}
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={handleApplyClick}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-xl transition transform hover:scale-105 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>APPLY NOW – MINI DEPARTMENTAL STORE</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              <span className="text-xs text-slate-400">
                {lang === 'en'
                  ? '⚡ Applications open for all districts & rural blocks'
                  : '⚡ అన్ని జిల్లాలు మరియు మండలాల్లో దరఖాస్తులు స్వీకరించబడుతున్నాయి'}
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 1: DETAILED PROJECT BACKGROUND & MANDATE */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-5">
            <span className="text-xs font-black uppercase tracking-wider text-blue-600">
              {lang === 'en' ? 'Project Mandate & Institutional Framework' : 'ప్రాజెక్ట్ లక్ష్యం & సంస్థాగత నిర్మాణం'}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title mt-1">
              {lang === 'en'
                ? 'About the Mini Departmental Stores Initiative'
                : 'మినీ డిపార్ట్‌మెంటల్ స్టోర్స్ సమగ్ర ప్రాజెక్ట్ వివరాలు'}
            </h3>
          </div>

          <div className="prose prose-slate max-w-none text-sm sm:text-base leading-relaxed text-slate-700 space-y-4">
            {lang === 'en' ? (
              <>
                <p>
                  <strong>Kota Group India</strong> has entered into an institutional contract with{' '}
                  <strong>Kota Education and Charitable Trust (KECT)</strong> for the overall administration,
                  expansion, and management of Mini Departmental Stores across urban, semi-urban, and rural areas of India.
                </p>
                <p>
                  <strong>Arian Trade Agency</strong> has entered into a specialized sub-contract agreement with Kota Group
                  for executing and operating this Mini Departmental Stores Project on the ground. Kota Education and Charitable Trust
                  has designated this retail initiative as one of its flagship social-welfare and self-employment programs to empower
                  unemployed citizens, women heads of families, and aspiring rural entrepreneurs.
                </p>
                <p>
                  Arian Trade Agency is firmly committed to implementing this project with complete sincerity, dedication,
                  transparency, and ethical governance, aligned with the founding humanitarian vision of the Trust. Our primary goal
                  is to transform individuals from job seekers into prosperous retail business owners by providing them with
                  full operational infrastructure, branded inventory, continuous stock replenishment, and modern computerized systems.
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>కోట గ్రూప్ ఇండియా (KOTA GROUP INDIA)</strong>, దేశవ్యాప్తంగా మినీ డిపార్ట్‌మెంటల్ స్టోర్ల ఏర్పాటు,
                  నిర్వహణ మరియు పర్యవేక్షణ కొరకు <strong>కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ (KECT)</strong> నుండి అధికారం పొందింది.
                </p>
                <p>
                  ఈ ప్రతిష్టాత్మక ప్రాజెక్ట్‌ను క్షేత్రస్థాయిలో విజయవంతంగా అమలు చేయడానికి కోట గ్రూప్ ఇండియా వారి అనుబంధ సంస్థ అయిన{' '}
                  <strong>ఏరియన్ ట్రేడ్ ఏజెన్సీ (ARIAN TRADE AGENCY)</strong> సబ్-కాంట్రాక్ట్ ఒప్పందం చేసుకుంది.
                  నిరుద్యోగులు, మహిళా సాధికారత సంఘాలు మరియు చిన్న వర్తకులకు స్థిరమైన ఉపాధి మరియు వ్యాపార ఆదాయం కల్పించడమే
                  ట్రస్ట్ యొక్క ప్రధాన సంకల్పం.
                </p>
                <p>
                  సంపూర్ణ నిజాయితీ, పారదర్శకత మరియు జవాబుదారీతనంతో ప్రతి మండలంలో, ప్రతి గ్రామంలో ఈ మినీ డిపార్ట్‌మెంటల్
                  స్టోర్లను నెలకొల్పడానికి ఏరియన్ ట్రేడ్ ఏజెన్సీ కట్టుబడి ఉంది. స్టోర్ ఇంటీరియర్స్, డిజిటల్ పాయింట్-ఆఫ్-సేల్ (POS)
                  బిల్లింగ్ మిషన్లు, నిత్యావసర సరుకులు మరియు నిరంతర సప్లై చైన్ సహాయాన్ని హెడ్ ఆఫీస్ నేరుగా అందిస్తుంది.
                </p>
              </>
            )}
          </div>

          {/* Key Advantages 3-Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-6 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                <Store className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">
                {lang === 'en' ? '1. Turnkey Infrastructure' : '1. సంపూర్ణ స్టోర్ రూపకల్పన'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Complete modern shop racks, shelves, Kota branded signage, computerized billing terminal, barcode scanner, and software.'
                  : 'ఆధునిక ర్యాక్లు, షెల్ఫ్‌లు, బోర్డులు, కంప్యూటరైజ్డ్ బిల్లింగ్ సిస్టమ్, బార్‌కోడ్ స్కానర్ మరియు సాఫ్ట్‌వేర్ సమకూర్చబడును.'}
              </p>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                <Truck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">
                {lang === 'en' ? '2. Direct Supply Chain' : '2. నాణ్యమైన సరుకుల సరఫరా'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Direct supply of groceries, staples, packaged foods, personal care, and household items at subsidized wholesale rates.'
                  : 'రోజువారీ నిత్యావసర సరుకులు, కిరాణా, బ్రాండెడ్ ఉత్పత్తులు నేరుగా హోల్‌సేల్ రేట్లకు హెడ్ ఆఫీస్ ద్వారా డోర్‌స్టెప్ డెలివరీ.'}
              </p>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">
                {lang === 'en' ? '3. Training & Profit Margins' : '3. శిక్షణ & ఆకర్షణీయ లాభాలు'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Professional retail management training, regular profit margins on all goods, marketing materials, and ongoing mentor support.'
                  : 'స్టోర్ నిర్వహణపై ప్రత్యేక శిక్షణ, ప్రతి ఉత్పత్తిపై నిర్దిష్ట లాభ మార్జిన్లు మరియు వ్యాపార అభివృద్ధి సహాయం.'}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: STORE MODELS & INVESTMENT OPTIONS */}
        <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400">
              {lang === 'en' ? 'Tailored Store Formats' : 'వివిధ స్టోర్ నమూనాలు & పెట్టుబడి వివరాలు'}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
              {lang === 'en'
                ? 'Store Models Available for Allocation'
                : 'మీ అనుకూలత ప్రకారం ఎంపిక చేసుకోగల స్టోర్ రకాలు'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              {lang === 'en'
                ? 'Choose the model that best matches your commercial location and investment capability.'
                : 'మీ ఊరు, ప్రాంతం మరియు పెట్టుబడి సామర్థ్యానికి అనువైన మోడల్ ఎంచుకోండి.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Model A */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-amber-400/50 transition">
              <div className="space-y-4">
                <div className="inline-block px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold rounded-lg">
                  {lang === 'en' ? 'Model A · Rural / Village' : 'మోడల్ A · గ్రామీణ / పంచాయతీ స్థాయి'}
                </div>
                <h4 className="text-xl font-bold text-white">
                  {lang === 'en' ? 'Village Mini Store' : 'గ్రామీణ మినీ డిపార్ట్‌మెంటల్ స్టోర్'}
                </h4>
                <div className="text-2xl font-black text-amber-400">₹1,00,000 – ₹2,50,000</div>
                <ul className="text-xs text-slate-300 space-y-2.5">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Space required: 150 – 250 sq.ft</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Essential groceries, staples & daily staples</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Standard display racks & Kota sign board</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Mobile POS Billing setup included</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={handleApplyClick}
                className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                {lang === 'en' ? 'Select Model A & Apply' : 'మోడల్ A ఎంచుకోండి'}
              </button>
            </div>

            {/* Model B */}
            <div className="bg-gradient-to-b from-blue-900/60 to-slate-800/90 border-2 border-blue-500 rounded-2xl p-6 flex flex-col justify-between space-y-6 relative shadow-lg">
              <div className="absolute -top-3 right-6 bg-blue-500 text-white text-[10px] font-black uppercase px-3 py-0.5 rounded-full shadow-xs">
                {lang === 'en' ? 'Most Popular' : 'అత్యధిక ప్రాధాన్యత'}
              </div>
              <div className="space-y-4">
                <div className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold rounded-lg">
                  {lang === 'en' ? 'Model B · Mandal / Semi-Urban' : 'మోడల్ B · మండల / పట్టణ కేంద్రం'}
                </div>
                <h4 className="text-xl font-bold text-white">
                  {lang === 'en' ? 'Standard Departmental Store' : 'స్టాండర్డ్ డిపార్ట్‌మెంటల్ స్టోర్'}
                </h4>
                <div className="text-2xl font-black text-amber-400">₹2,50,000 – ₹5,00,000</div>
                <ul className="text-xs text-slate-300 space-y-2.5">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Space required: 250 – 500 sq.ft</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Full FMCG, personal care, packaged beverages & snacks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Wall and island shelving + LED lighted glow board</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Desktop POS computer, printer & barcode scanner</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={handleApplyClick}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                {lang === 'en' ? 'Select Model B & Apply' : 'మోడల్ B ఎంచుకోండి'}
              </button>
            </div>

            {/* Model C */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-amber-400/50 transition">
              <div className="space-y-4">
                <div className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold rounded-lg">
                  {lang === 'en' ? 'Model C · District Hub / Super Mini' : 'మోడల్ C · జిల్లా / సూపర్ మినీ హబ్'}
                </div>
                <h4 className="text-xl font-bold text-white">
                  {lang === 'en' ? 'Super Mini Departmental Store' : 'సూపర్ మినీ డిపార్ట్‌మెంటల్ మార్ట్'}
                </h4>
                <div className="text-2xl font-black text-amber-400">₹5,00,000 – ₹10,00,000+</div>
                <ul className="text-xs text-slate-300 space-y-2.5">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Space required: 500 – 1200+ sq.ft</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Comprehensive supermarket range + dairy & organics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Dual billing checkout counters, refrigeration display</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Priority direct wholesale supply & distribution rights</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={handleApplyClick}
                className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                {lang === 'en' ? 'Select Model C & Apply' : 'మోడల్ C ఎంచుకోండి'}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 3: STEP-BY-STEP APPLICATION & ALLOCATION PROCEDURE */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-blue-600">
              {lang === 'en' ? 'Transparent Selection Process' : 'దరఖాస్తు & స్టోర్ కేటాయింపు విధానం'}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title mt-1">
              {lang === 'en' ? 'How to Apply & Get Authorized' : 'మీ స్టోర్ కేటాయింపు ఎలా జరుగుతుంది?'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                {lang === 'en' ? 'Submit Application' : 'దరఖాస్తు సమర్పణ'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Fill the dedicated 18-point application form with personal, educational, location, and investment details.'
                  : 'ఆన్‌లైన్ ఫారమ్‌లో మీ వ్యక్తిగత వివరాలు, విద్యార్హత, మీరు ఎంచుకున్న షాప్ ప్రదేశం మరియు పెట్టుబడి వివరాలు నమోదు చేయండి.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                {lang === 'en' ? 'Site Verification' : 'ప్రదేశ పరిశీలన'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Our field coordinator reviews commercial viability, customer footfall, road accessibility, and shop lease terms.'
                  : 'మా ఫీల్డ్ అధికారులు మీ ప్రతిపాదిత దుకాణం లేదా స్థలాన్ని పరిశీలించి, వ్యాపార అనుకూలతను నిర్ధారిస్తారు.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                {lang === 'en' ? 'Legal Authorization' : 'అధికారిక అనుమతి & ఒప్పందం'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Formal appointment letter and franchise/sub-contract agreement issued directly by Kota Group Head Office.'
                  : 'కోట గ్రూప్ హెడ్ ఆఫీస్ నుండి అధికారిక నియామక పత్రం మరియు నిబంధనల ఒప్పందం నేరుగా జారీ చేయబడుతుంది.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                4
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                {lang === 'en' ? 'Stocking & Inauguration' : 'సరుకుల సరఫరా & ప్రారంభోత్సవం'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Store racking erected, computerized POS installed, opening inventory delivered, and store grand opening conducted.'
                  : 'షెల్ఫ్‌లు అమర్చబడి, బిల్లింగ్ మిషన్ అమర్చి, మొదటి బ్యాచ్ సరుకులు డెలివరీ చేసి శుభారంభం చేయడం జరుగుతుంది.'}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 4: ETHICAL INTEGRITY & SLOGAN */}
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white border border-blue-900 shadow-xl text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-400/30">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>{lang === 'en' ? 'Our Governing Principles' : 'మా ఆదర్శ సూత్రాలు'}</span>
          </div>

          <h3 className="text-xl sm:text-3xl font-black font-serif-title max-w-3xl mx-auto leading-relaxed text-amber-300">
            {lang === 'en' ? (
              <>“YOUR HONESTY – OUR TRANSPARENCY – THE FOUNDATION FOR THE DEVELOPMENT OF COMMON PEOPLE.”</>
            ) : (
              <>“మీ నిజాయితీ – మా పారదర్శకత – సామాన్య ప్రజల ఆర్థిక వికాసానికి పునాది.”</>
            )}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {lang === 'en'
              ? 'No middlemen, no unauthorized commissions. Every applicant submits their proposal directly to the centralized Head Office database. All communications are monitored by Kota Group India governance.'
              : 'ఎలాంటి దళారులు, మధ్యవర్తులు లేదా అనధికారిక కమీషన్లు ఉండవు. ప్రతి దరఖాస్తు నేరుగా హెడ్ ఆఫీస్ పరిశీలనకు చేరుతుంది.'}
          </p>
        </div>

        {/* SECTION 5: FINAL PROMINENT APPLY NOW ACTION CALLOUT */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 rounded-3xl p-8 sm:p-12 text-slate-950 shadow-2xl border-2 border-amber-300 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="text-xs font-black uppercase tracking-wider text-slate-900/80">
              REGISTER YOUR STORE APPLICATION TODAY
            </div>
            <h3 className="text-2xl sm:text-3xl font-black font-serif-title">
              {lang === 'en'
                ? 'Ready to Start Your Mini Departmental Store?'
                : 'మీ సొంత మినీ డిపార్ట్‌మెంటల్ స్టోర్ ప్రారంభించడానికి సిద్ధంగా ఉన్నారా?'}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-900 max-w-xl">
              {lang === 'en'
                ? 'Join thousands of self-reliant entrepreneurs supported by Kota Group India and Kota Education and Charitable Trust (KECT).'
                : 'కోట గ్రూప్ ఇండియా మరియు కోట ఎడ్యుకేషన్ అండ్ ఛారిటబుల్ ట్రస్ట్ ప్రోత్సాహంతో ఆర్థిక స్వయం సమృద్ధిని సాధించండి.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleApplyClick}
            className="shrink-0 px-8 py-4 bg-slate-950 hover:bg-slate-900 text-amber-300 hover:text-white font-black text-sm rounded-2xl shadow-xl transition transform hover:scale-105 cursor-pointer uppercase tracking-wider flex items-center gap-3 border border-slate-900"
          >
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <span>APPLY NOW – MINI DEPARTMENTAL STORE</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
};
