import React, { useState } from 'react';
import { SubCompanyConfig, MfgRegistrationCategory, MfgApplication } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { APPROVED_PUBLIC_PHONE, maskPhoneDisplay } from '../../../utils/privacyMask';
import { INDIAN_STATES } from '../../../data/indianStates';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Factory,
  ChevronDown,
  Building2,
  Package,
  Users,
  MapPin,
  FileText,
  Phone,
  Mail,
  Search,
  Sparkles,
  CheckCircle,
  Clock,
  ArrowRight,
  Printer,
  Copy,
  ExternalLink,
  ShieldCheck,
  Send,
  User,
  Award,
  Globe,
  ShoppingBag,
  HelpCircle,
  Briefcase,
  Layers,
  Wrench,
  TrendingUp,
  X,
  PhoneCall,
  MessageCircle,
  BadgeCheck
} from 'lucide-react';

interface KotaManufacturingFullSectionProps {
  company: SubCompanyConfig;
}

const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া' }
];

export const KotaManufacturingFullSection: React.FC<KotaManufacturingFullSectionProps> = ({ company }) => {
  const {
    mfgCategories,
    mfgProducts,
    mfgMDProfile,
    mfgTeam,
    mfgLocations,
    mfgApplications,
    selectedMfgCategory,
    setSelectedMfgCategory,
    selectedMfgRegCategory,
    setSelectedMfgRegCategory,
    submitMfgApplication,
    submitMfgEnquiry
  } = useApp();

  // Internal tab state: 'home' | 'about' | 'products' | 'marketing' | 'team' | 'states' | 'registration' | 'contact'
  const [activeMenuTab, setActiveMenuTab] = useState<
    'home' | 'about' | 'products' | 'marketing' | 'team' | 'states' | 'registration' | 'contact'
  >('home');

  // Product Dropdown Menu Open/Close
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);

  // Multi-language selection
  const [selectedLang, setSelectedLang] = useState('en');

  // Product Filter State
  const [productSearch, setProductSearch] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');

  // State-wise Filter
  const [selectedStateFilter, setSelectedStateFilter] = useState('All');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('All');

  // Registration Modal / Form State
  const [regCategory, setRegCategory] = useState<MfgRegistrationCategory>(
    selectedMfgRegCategory || 'entrepreneur'
  );
  const [regForm, setRegForm] = useState({
    applicantName: '',
    guardianName: '',
    dateOfBirth: '',
    gender: 'Male',
    mobile: '',
    whatsapp: '',
    email: '',
    state: 'Andhra Pradesh',
    district: '',
    mandalBlock: '',
    villageTown: '',
    address: '',
    qualification: 'Intermediate / Graduate',
    experienceYears: '1 - 3 Years',
    preferredProductCategory: 'Food Products',
    investmentCapacity: '₹5,00,000 - ₹10,00,000',
    proposedLandBuilding: '',
    technicalSkills: ''
  });

  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [copiedAppId, setCopiedAppId] = useState(false);

  // Status Search State
  const [statusSearchQuery, setStatusSearchQuery] = useState('');
  const [searchedApp, setSearchedApp] = useState<MfgApplication | null>(null);
  const [statusSearched, setStatusSearched] = useState(false);

  // Marketing & Contact Enquiry Form State
  const [enquiryForm, setEnquiryForm] = useState({
    type: 'wholesale' as const,
    name: '',
    organization: '',
    mobile: '',
    email: '',
    state: 'Andhra Pradesh',
    district: '',
    productInterest: 'Food Products & Spices',
    message: ''
  });
  const [enquirySubmittedId, setEnquirySubmittedId] = useState<string | null>(null);

  // Toast / Flash Message
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Sync selectedMfgCategory if changed externally
  React.useEffect(() => {
    if (selectedMfgCategory) {
      setActiveMenuTab('products');
      setActiveCategoryFilter(selectedMfgCategory);
    }
  }, [selectedMfgCategory]);

  // Sync selectedMfgRegCategory if changed externally
  React.useEffect(() => {
    if (selectedMfgRegCategory) {
      setActiveMenuTab('registration');
      setRegCategory(selectedMfgRegCategory);
    }
  }, [selectedMfgRegCategory]);

  // Handle registration submit
  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.applicantName || !regForm.mobile || !regForm.state || !regForm.district) {
      alert('Please fill all mandatory fields (Name, Mobile, State, District).');
      return;
    }

    const generatedId = submitMfgApplication({
      category: regCategory,
      applicantName: regForm.applicantName,
      guardianName: regForm.guardianName || 'Guardian',
      dateOfBirth: regForm.dateOfBirth || '1995-01-01',
      gender: regForm.gender,
      mobile: regForm.mobile,
      whatsapp: regForm.whatsapp || regForm.mobile,
      email: regForm.email || `${regForm.mobile}@applicant.kota`,
      state: regForm.state,
      district: regForm.district,
      mandalBlock: regForm.mandalBlock || '',
      villageTown: regForm.villageTown || '',
      address: regForm.address || `${regForm.district}, ${regForm.state}`,
      qualification: regForm.qualification,
      experienceYears: regForm.experienceYears,
      preferredProductCategory: regForm.preferredProductCategory,
      investmentCapacity: regCategory === 'entrepreneur' ? regForm.investmentCapacity : undefined,
      proposedLandBuilding: regCategory === 'entrepreneur' ? regForm.proposedLandBuilding : undefined,
      technicalSkills: regCategory !== 'entrepreneur' ? regForm.technicalSkills : undefined
    });

    setSubmittedAppId(generatedId);
    showFlash(`Application submitted! ID: ${generatedId}`);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Handle Enquiry Submit
  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryForm.name || !enquiryForm.mobile) {
      alert('Please enter your Name and Mobile Number.');
      return;
    }

    const newId = submitMfgEnquiry({
      type: enquiryForm.type,
      name: enquiryForm.name,
      organization: enquiryForm.organization,
      mobile: enquiryForm.mobile,
      email: enquiryForm.email,
      state: enquiryForm.state,
      district: enquiryForm.district,
      productInterest: enquiryForm.productInterest,
      message: enquiryForm.message
    });

    setEnquirySubmittedId(newId);
    showFlash(`Enquiry submitted successfully! Reference: ${newId}`);
  };

  // Handle Status Check
  const handleStatusCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const query = statusSearchQuery.trim().toLowerCase();
    if (!query) return;

    const found = mfgApplications.find(
      (a) =>
        a.applicationId.toLowerCase() === query ||
        a.mobile.replace(/\D/g, '') === query.replace(/\D/g, '')
    );

    setSearchedApp(found || null);
    setStatusSearched(true);
  };

  // Filtered Products
  const filteredProducts = mfgProducts.filter((p) => {
    if (!p.isPublished) return false;
    const matchesCategory =
      activeCategoryFilter === 'all' || p.categoryId === activeCategoryFilter;
    const term = productSearch.toLowerCase();
    const matchesSearch =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.specifications.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  // Filtered Locations
  const locationStates = Array.from(new Set(mfgLocations.map((l) => l.state)));
  const filteredLocations = mfgLocations.filter((l) => {
    const matchState = selectedStateFilter === 'All' || l.state === selectedStateFilter;
    const matchDistrict = selectedDistrictFilter === 'All' || l.district === selectedDistrictFilter;
    return matchState && matchDistrict;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans pb-16 selection:bg-amber-400 selection:text-slate-950">
      {/* Toast Notification */}
      {flashMsg && (
        <div className="fixed top-20 right-6 z-50 bg-amber-400 text-slate-950 px-5 py-3 rounded-2xl shadow-2xl font-black text-xs flex items-center gap-2 border border-amber-300 animate-bounce">
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{flashMsg}</span>
        </div>
      )}

      {/* TOP NOTIFICATION & LANGUAGE SELECTOR BAR */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
              KOTA MANUFACTURING INITIATIVE
            </span>
            <span className="hidden md:inline text-slate-400">
              · Turnkey Essential Commodities Production & Self-Employment
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <label htmlFor="mfg-lang-select" className="text-[11px] font-semibold text-slate-300">
                Language:
              </label>
              <select
                id="mfg-lang-select"
                value={selectedLang}
                onChange={(e) => {
                  setSelectedLang(e.target.value);
                  showFlash(`Language switched to ${INDIAN_LANGUAGES.find((l) => l.code === e.target.value)?.name}`);
                }}
                className="bg-transparent text-amber-300 text-xs font-bold focus:outline-hidden cursor-pointer"
              >
                {INDIAN_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.native} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setActiveMenuTab('registration');
                window.scrollTo({ top: 400, behavior: 'smooth' });
              }}
              className="px-3 py-1 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-[11px] rounded-lg shadow-sm transition uppercase tracking-wider"
            >
              Apply Free
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          1. HOME PAGE MENU BAR (EXACT SPECIFICATION)
          1. HOME | 2. ABOUT US | 3. PRODUCT ▼ | 4. MARKETING | 5. OUR TEAM | 6. STATE'S | 7. REGISTRATION | 8. CONTACT
          ========================================================================= */}
      <nav className="sticky top-16 sm:top-20 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 overflow-x-auto scrollbar-none gap-1 sm:gap-2">
            
            {/* 1. HOME */}
            <button
              onClick={() => {
                setActiveMenuTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'home'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>1. HOME</span>
            </button>

            {/* 2. ABOUT US */}
            <button
              onClick={() => {
                setActiveMenuTab('about');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'about'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>2. ABOUT US</span>
            </button>

            {/* 3. PRODUCT ▼ (DROPDOWN) */}
            <div className="relative">
              <button
                onClick={() => {
                  setActiveMenuTab('products');
                  setIsProductDropdownOpen(!isProductDropdownOpen);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeMenuTab === 'products'
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <span>3. PRODUCT</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isProductDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* DROPDOWN MENU */}
              {isProductDropdownOpen && (
                <div
                  className="absolute left-0 mt-2 w-72 bg-slate-950 border border-amber-400/30 rounded-2xl shadow-2xl p-2 z-50 space-y-1 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setIsProductDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Product Categories ({mfgCategories.length})
                  </div>
                  <button
                    onClick={() => {
                      setActiveMenuTab('products');
                      setActiveCategoryFilter('all');
                      setIsProductDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-bold rounded-xl hover:bg-slate-800 text-slate-200 flex items-center justify-between"
                  >
                    <span>All Products</span>
                    <span className="text-[10px] text-amber-400 font-mono">({mfgProducts.length})</span>
                  </button>
                  {mfgCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setActiveMenuTab('products');
                        setActiveCategoryFilter(cat.id);
                        setIsProductDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-between transition"
                    >
                      <span className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {mfgProducts.filter((p) => p.categoryId === cat.id).length}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 4. MARKETING */}
            <button
              onClick={() => {
                setActiveMenuTab('marketing');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'marketing'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>4. MARKETING</span>
            </button>

            {/* 5. OUR TEAM */}
            <button
              onClick={() => {
                setActiveMenuTab('team');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'team'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>5. OUR TEAM</span>
            </button>

            {/* 6. STATE'S */}
            <button
              onClick={() => {
                setActiveMenuTab('states');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'states'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>6. STATE'S</span>
            </button>

            {/* 7. REGISTRATION */}
            <button
              onClick={() => {
                setActiveMenuTab('registration');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'registration'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>7. REGISTRATION</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-black">
                FREE
              </span>
            </button>

            {/* 8. CONTACT */}
            <button
              onClick={() => {
                setActiveMenuTab('contact');
                window.scrollTo({ top: 200, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeMenuTab === 'contact'
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <span>8. CONTACT</span>
            </button>
          </div>
        </div>
      </nav>

      {/* =========================================================================
          VIEW 1: HOME PAGE
          ========================================================================= */}
      {activeMenuTab === 'home' && (
        <div className="space-y-12">
          {/* HERO SECTION WITH INDUSTRIAL FACTORY IMAGE */}
          <section className="relative overflow-hidden bg-slate-950 border-b border-slate-800 py-10 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Main Factory Banner Container */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-700 bg-slate-950">
                <img
                  src="/assets/aistudio/kota-7_1259023a.jpeg"
                  alt="Kota Manufacturing Units Factory Floor & Assembly Line"
                  className="w-full h-auto max-h-[540px] object-cover object-center block brightness-95"
                />

                {/* Overlaid Brand Badge in upper corner */}
                <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-3 bg-slate-950/90 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-amber-400/40 shadow-xl">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-950 p-1 flex items-center justify-center border border-amber-400/50">
                    <img
                      src="/assets/aistudio/kota-5_79651f4c.jpeg"
                      alt="Kota Manufacturing Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-amber-400 block">
                      OFFICIAL ENTERPRISE
                    </span>
                    <h2 className="text-base sm:text-xl font-black text-white font-serif-title leading-tight">
                      KOTA MANUFACTURING UNITS
                    </h2>
                    <span className="text-[10px] text-slate-400 block">Precision · Quality · Innovation</span>
                  </div>
                </div>

                {/* Quick Action Floating Bar on Bottom */}
                <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 bg-slate-950/90 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-200">
                      National Skill & Production Mission:
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      10 Product Categories · 5 Registration Tracks
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setActiveMenuTab('products')}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl transition shadow-md cursor-pointer uppercase tracking-wider"
                    >
                      Explore Products
                    </button>
                    <button
                      onClick={() => setActiveMenuTab('registration')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl transition shadow-md cursor-pointer uppercase tracking-wider"
                    >
                      Register Now
                    </button>
                  </div>
                </div>
              </div>

              {/* FOUNDER & MANAGING PARTNER CARDS WITH ORIGINAL UPLOADED PHOTOS */}
              <div className="mt-12 bg-gradient-to-r from-slate-950 via-blue-950/80 to-slate-950 rounded-3xl p-6 sm:p-10 border border-slate-700 shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
                
                {/* FOUNDER & MANAGING PARTNER Portrait Cards */}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-300/60 text-center space-y-3">
                    <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 border-b border-slate-700 pb-2">
                      FOUNDER
                    </div>
                    <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-amber-300 flex items-center justify-center p-1">
                      <img
                        src="/assets/aistudio/BULASARA_CHARUMATHI_f3c1fb1f.jpeg"
                        alt="Mrs. BULASARA CHARUMATHI - Founder, KOTA MANUFACTURING"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain bg-white rounded-lg"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Mrs. BULASARA CHARUMATHI
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-amber-300 tracking-wider block mt-0.5">
                        Founder · KOTA MANUFACTURING
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-300/60 text-center space-y-3">
                    <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 border-b border-slate-700 pb-2">
                      MANAGING PARTNER
                    </div>
                    <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-amber-300 flex items-center justify-center p-1">
                      <img
                        src="/assets/aistudio/photo-3_536a281c.jpeg"
                        alt="Mr. Kota Narasimha Murthy - Managing Partner"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain bg-white rounded-lg"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Mr. Kota Narasimha Murthy
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-amber-300 tracking-wider block mt-0.5">
                        Managing Partner · Kota Group &amp; KECT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Founder Vision & Project Introduction */}
                <div className="lg:col-span-7 space-y-4 text-center md:text-left flex-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5" />
                    <span>FOUNDER &amp; MANAGING PARTNER DECLARATION</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black text-white font-serif-title leading-tight">
                    Business Development – Social Responsibility – Independent Management
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Founded by <strong>Mrs. BULASARA CHARUMATHI</strong> with the guidance, encouragement and support of Managing Partner <strong>Mr. Kota Narasimha Murthy</strong> (Kota Educational and Charitable Trust &amp; Kota Group), <strong>KOTA MANUFACTURING</strong> is dedicated to social responsibility alongside business development.
                  </p>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Under this public declaration, KOTA MANUFACTURING commits 50% of its income as a donation to Kota Educational and Charitable Trust while maintaining independent business management and legal governance.
                  </p>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                    <button
                      onClick={() => setActiveMenuTab('about')}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-600 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Read Full About Us</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                    <button
                      onClick={() => setActiveMenuTab('registration')}
                      className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition cursor-pointer uppercase tracking-wider"
                    >
                      Join As Manufacturing Entrepreneur
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. VERBATIM APPROVED PROJECT INTRODUCTION SECTION */}
              <div className="mt-12 bg-slate-950 rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl space-y-6">
                <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                      OFFICIAL PROJECT INVITATION & MANDATE
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white font-serif-title mt-1">
                      KOTA MANUFACTURING UNITS
                    </h3>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                    Kota Education & Charitable Trust
                  </span>
                </div>

                <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-300 leading-relaxed space-y-4">
                  <p>
                    Across India, many economically disadvantaged families are struggling to meet their daily essential needs because the prices of essential commodities continue to increase while the incomes of ordinary families often remain insufficient.
                  </p>
                  <p>
                    Kota Education and Charitable Trust has been promoting self-employment initiatives, including the establishment of Mini Departmental Stores, with the objective of making essential goods more accessible to ordinary families.
                  </p>
                  <p>
                    However, when these stores purchase products exclusively from large corporate wholesalers, smaller traders and local businesses may receive fewer opportunities to participate in the supply chain. This also limits our ability to directly support affordable pricing through local manufacturing.
                  </p>
                  <p>
                    Recognising this challenge, the founder of Kota Education and Charitable Trust, Sri Kota Narasimha Murthy, decided to create opportunities for unemployed people through skill development training and manufacturing units.
                  </p>
                  <p>
                    Under his guidance, eligible individuals who successfully complete appropriate skill development training can be considered for opportunities to establish and operate manufacturing centres.
                  </p>
                  <p className="font-semibold text-amber-300">
                    For implementing this initiative, KOTA MANUFACTURING has been established as a dedicated manufacturing programme.
                  </p>
                  <p>
                    The objective is to manufacture essential consumer products through suitable production centres, create self-employment opportunities, strengthen local manufacturing, and explore ways to supply quality products at affordable prices to economically disadvantaged families.
                  </p>
                  <p className="italic text-slate-200">
                    We request everyone to extend their valuable guidance, cooperation, and support to develop this initiative.
                  </p>
                  <div className="p-4 bg-amber-400/10 rounded-2xl border border-amber-400/30 text-amber-200 font-bold text-center">
                    “Let us work together to strengthen local manufacturing and create sustainable self-employment opportunities.”
                  </div>
                </div>
              </div>

              {/* 10 PRODUCT CATEGORY PREVIEW GRID */}
              <div className="mt-12 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                      10 Turnkey Manufacturing Sectors
                    </span>
                    <h3 className="text-2xl font-black text-white font-serif-title mt-1">
                      Explore Essential Production Categories
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveMenuTab('products')}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All Products & Specifications</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {mfgCategories.map((cat, idx) => (
                    <div
                      key={cat.id}
                      onClick={() => {
                        setActiveMenuTab('products');
                        setActiveCategoryFilter(cat.id);
                      }}
                      className="bg-slate-950 p-5 rounded-2xl border border-slate-800 hover:border-amber-400 transition cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl">{cat.icon}</span>
                          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-900 px-2 py-0.5 rounded">
                            0{idx + 1}
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-sm group-hover:text-amber-400 transition">
                          {cat.name}
                        </h4>
                        {cat.teluguName && (
                          <div className="text-[11px] text-amber-300/80 font-medium mt-0.5">
                            {cat.teluguName}
                          </div>
                        )}
                        <p className="text-[11px] text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                          {cat.description}
                        </p>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-amber-300">
                        <span>Open Category</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5 APPLICATION CATEGORIES BANNER */}
              <div className="mt-12 bg-gradient-to-r from-blue-950 via-slate-950 to-indigo-950 rounded-3xl p-6 sm:p-10 border-2 border-blue-500/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                    5 REGISTRATION PATHWAYS FOR CITIZENS
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white font-serif-title">
                    Start Your Manufacturing Journey
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                    Whether you are an aspiring factory entrepreneur, skilled artisan, technical machine operator, or marketing distributor — Kota Group provides training, machinery access, and guaranteed store supply channels.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      setActiveMenuTab('registration');
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className="px-6 py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-xl transition cursor-pointer uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Apply For Registration</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveMenuTab('registration');
                      window.scrollTo({ top: 900, behavior: 'smooth' });
                    }}
                    className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer"
                  >
                    Track Application ID
                  </button>
                </div>
              </div>

            </div>
          </section>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: ABOUT US (ORGANISATION & MANAGING DIRECTOR SECTION)
          ========================================================================= */}
      {activeMenuTab === 'about' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          
          {/* Header */}
          <div className="border-b border-slate-800 pb-6 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              LEADERSHIP & MISSION MANDATE
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white font-serif-title mt-2">
              About Kota Manufacturing Units
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Established under Kota Education and Charitable Trust (KECT) to bring industrial technology and affordable daily essentials to local communities.
            </p>
          </div>

          {/* DEDICATED MD PROFILE SECTION (MANAGED BY MAIN ADMIN) */}
          <div className="bg-slate-950 rounded-3xl p-6 sm:p-10 border-2 border-amber-400/30 shadow-2xl space-y-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-amber-400 text-slate-950 rounded-xl font-bold">
                  <User className="w-5 h-5" />
                </span>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                    MANAGING PARTNER
                  </span>
                  <h3 className="text-xl font-black text-white font-serif-title">
                    Managing Partner – Official Statement &amp; Bio
                  </h3>
                </div>
              </div>
              {mfgMDProfile.lastPublishedAt && (
                <span className="text-[10px] text-slate-400 font-mono">
                  Verified: {mfgMDProfile.lastPublishedAt}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              {/* Managing Partner Photograph & Credentials */}
              <div className="space-y-4 text-center">
                <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-400">
                  MANAGING PARTNER
                </div>
                <div className="w-56 h-64 sm:w-64 sm:h-72 mx-auto rounded-3xl overflow-hidden border-4 border-amber-400/50 shadow-2xl bg-white p-2 relative">
                  <img
                    src="/assets/aistudio/photo-3_536a281c.jpeg"
                    alt={mfgMDProfile.name || 'Mr. Kota Narasimha Murthy — Managing Partner'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain bg-white rounded-2xl"
                  />
                </div>
                <div>
                  <span className="text-sm font-black text-white block">
                    {mfgMDProfile.name}
                  </span>
                  <span className="text-[11px] text-amber-300 block">
                    {mfgMDProfile.designation || 'Managing Partner'}
                  </span>
                </div>

                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-left text-xs space-y-2">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-amber-400" />
                    <span>Official Executive Authority</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Responsible for plant allocations, quality standardization, machine delivery, and direct store procurement agreements across India.
                  </p>
                </div>
              </div>

              {/* MD Heading, Bio & Message */}
              <div className="md:col-span-2 space-y-5">
                <div>
                  <h4 className="text-xl sm:text-2xl font-black text-white font-serif-title leading-snug">
                    {mfgMDProfile.heading}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed font-medium">
                    {mfgMDProfile.introduction}
                  </p>
                </div>

                <div className="p-5 bg-gradient-to-br from-blue-950/70 to-slate-900 rounded-2xl border border-blue-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                  {mfgMDProfile.message}
                </div>

                <LeadershipVoicePlayer
                  id="manufacturing-managing-partner-statement"
                  speakerName={mfgMDProfile.name || 'Mr. Kota Narasimha Murthy'}
                  speakerRole={mfgMDProfile.designation || 'Managing Partner'}
                  roleTone="partner"
                  variant="dark"
                  messageText={[
                    mfgMDProfile.heading,
                    mfgMDProfile.introduction,
                    mfgMDProfile.message
                  ]
                    .filter(Boolean)
                    .join('. ')}
                />

                <div className="space-y-3">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 block">
                    Core Operational Responsibilities:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {mfgMDProfile.responsibilities.map((resp, i) => (
                      <div key={i} className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{resp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-800">
                  {mfgMDProfile.additionalInfo}
                </div>
              </div>
            </div>
          </div>

          {/* PROJECT MANDATE & DETAILED OBJECTIVES */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-lg">
                1
              </div>
              <h4 className="font-bold text-white text-base">Local Grassroots Production</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Decentralising manufacturing to mandals and rural blocks so economic opportunities remain within local families rather than flowing exclusively to multinational conglomerates.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold text-lg">
                2
              </div>
              <h4 className="font-bold text-white text-base">Direct Mini Store Integration</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every manufactured consumer item has an immediate distribution pipeline directly into the Kota Mini Departmental Stores network, guaranteeing demand for local producers.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-lg">
                3
              </div>
              <h4 className="font-bold text-white text-base">Affordable Fair Pricing</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                By removing multilayer corporate wholesale margins, marketing fees, and middleman commissions, high-grade essentials are supplied to poor families at genuinely affordable prices.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          VIEW 3: PRODUCT ▼ (ALL 10 CATEGORIES & CATALOG)
          ========================================================================= */}
      {activeMenuTab === 'products' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          
          <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                TURNKEY PRODUCTION CATALOG
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title mt-2">
                Essential Products & Consumer Goods
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Explore our 10 proposed manufacturing sectors. Product quality and regulatory approvals remain subject to verification.
              </p>
            </div>

            {/* Product Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search products, ingredients, packaging..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {/* 10 Category Quick Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setActiveCategoryFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeCategoryFilter === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              All Categories ({mfgProducts.length})
            </button>
            {mfgCategories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategoryFilter(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeCategoryFilter === c.id
                    ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                    : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <span>{c.icon}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>

          {/* Active Category Header Card */}
          {activeCategoryFilter !== 'all' && (
            <div className="bg-slate-950 p-6 rounded-3xl border border-amber-400/30 flex items-center justify-between gap-4">
              {(() => {
                const cur = mfgCategories.find((c) => c.id === activeCategoryFilter);
                if (!cur) return null;
                return (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-3xl">{cur.icon}</span>
                      <div>
                        <h3 className="text-lg font-black text-white font-serif-title">{cur.name}</h3>
                        {cur.teluguName && (
                          <span className="text-xs text-amber-300">{cur.teluguName}</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 max-w-2xl">{cur.description}</p>
                  </div>
                );
              })()}
              <button
                onClick={() => setActiveCategoryFilter('all')}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-900 rounded-lg border border-slate-800"
              >
                Clear Filter
              </button>
            </div>
          )}

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-slate-950 rounded-3xl border border-slate-800">
              <Package className="w-12 h-12 mx-auto text-slate-600 mb-3" />
              <p className="text-base font-bold text-slate-400">No products found matching query</p>
              <p className="text-xs text-slate-500 mt-1">Try another search keyword or switch categories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => {
                const cat = mfgCategories.find((c) => c.id === p.categoryId);
                return (
                  <div
                    key={p.id}
                    className="bg-slate-950 rounded-3xl border border-slate-800 hover:border-amber-400/60 p-6 shadow-xl transition flex flex-col justify-between group"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                          <span>{cat?.icon}</span>
                          <span>{cat?.name}</span>
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                          {p.estimatedCost}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-black text-white group-hover:text-amber-400 transition leading-snug">
                          {p.name}
                        </h4>
                        <div className="text-[11px] text-slate-400 mt-1 font-mono">
                          Pack: <strong className="text-slate-200">{p.packagingSize}</strong>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800/80 space-y-1 text-xs">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">
                          Formulation & Standards:
                        </span>
                        <p className="text-slate-300 text-[11px] leading-relaxed">
                          {p.specifications}
                        </p>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setEnquiryForm({
                            ...enquiryForm,
                            type: 'wholesale',
                            productInterest: `${p.name} (${cat?.name})`
                          });
                          setActiveMenuTab('marketing');
                          window.scrollTo({ top: 350, behavior: 'smooth' });
                        }}
                        className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Enquire Supply</span>
                      </button>
                      <button
                        onClick={() => {
                          setRegForm({
                            ...regForm,
                            preferredProductCategory: cat?.name || 'Food Products'
                          });
                          setActiveMenuTab('registration');
                          setRegCategory('entrepreneur');
                          window.scrollTo({ top: 350, behavior: 'smooth' });
                        }}
                        className="py-2 px-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer"
                        title="Establish unit for this product"
                      >
                        Manufacture This
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW 4: MARKETING (WHOLESALE, RETAIL, DISTRIBUTOR, MINI STORE SUPPLY)
          ========================================================================= */}
      {activeMenuTab === 'marketing' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          
          <div className="border-b border-slate-800 pb-6 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              COMMERCIAL DISTRIBUTION CHANNELS
            </span>
            <h2 className="text-3xl font-black text-white font-serif-title mt-2">
              Marketing & Supply Chain Partnerships
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Connecting local manufacturing centres with wholesale traders, regional distributors, retail supermarts, and 5,000+ Kota Mini Departmental Stores across India.
            </p>
          </div>

          {/* 4 Commercial Streams */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-2">
              <span className="text-2xl">🏪</span>
              <h4 className="font-bold text-white text-base">Kota Mini Stores Supply</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Guaranteed priority stock replenishment for all registered Kota Mini Departmental Store owners with direct factory-gate pricing.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-2">
              <span className="text-2xl">📦</span>
              <h4 className="font-bold text-white text-base">Wholesale Procurement</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bulk commodity purchasing for regional mandi traders, institutions, hostels, hospital kitchens, and cooperative societies.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-2">
              <span className="text-2xl">🚚</span>
              <h4 className="font-bold text-white text-base">District Distributorships</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Exclusive district and taluka distribution franchises for entrepreneurial teams with logistics and warehousing capacity.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-2">
              <span className="text-2xl">🤝</span>
              <h4 className="font-bold text-white text-base">Marketing Partners</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct commission-based sales and field marketing agents connecting kirana shops and rural families with Kota brand goods.
              </p>
            </div>
          </div>

          {/* Functional Marketing Enquiry Form */}
          <div className="bg-slate-950 rounded-3xl p-6 sm:p-10 border-2 border-slate-700 shadow-2xl max-w-3xl mx-auto">
            <div className="border-b border-slate-800 pb-4 mb-6">
              <h3 className="text-xl font-black text-white font-serif-title">
                Submit Marketing or Bulk Supply Enquiry
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Our commercial distribution desk will review your details and reach out within 24 working hours.
              </p>
            </div>

            {enquirySubmittedId ? (
              <div className="p-8 text-center bg-slate-900 rounded-2xl border border-emerald-500/40 space-y-4">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-xl font-bold text-white font-serif-title">Enquiry Registered!</h4>
                <p className="text-xs text-slate-300">
                  Thank you, <strong>{enquiryForm.name}</strong>. Your reference ID is:
                </p>
                <div className="text-2xl font-mono font-black text-amber-400">{enquirySubmittedId}</div>
                <button
                  onClick={() => setEnquirySubmittedId(null)}
                  className="px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Enquiry Type *</label>
                    <select
                      value={enquiryForm.type}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, type: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    >
                      <option value="mini_store_supply">Kota Mini Departmental Stores Supply</option>
                      <option value="wholesale">Wholesale Bulk Purchase</option>
                      <option value="distributor">District / Block Distributorship</option>
                      <option value="retail">Retail Shop Procurement</option>
                      <option value="general">Marketing Partner Registration</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Contact Person Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={enquiryForm.mobile}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, mobile: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Firm / Store Name</label>
                    <input
                      type="text"
                      placeholder="Optional organisation name"
                      value={enquiryForm.organization}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, organization: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">State *</label>
                    <select
                      value={enquiryForm.state}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, state: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">District / City *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Guntur, Warangal"
                      value={enquiryForm.district}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, district: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Products of Interest</label>
                  <input
                    type="text"
                    value={enquiryForm.productInterest}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, productInterest: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Enquiry Details / Order Quantity</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your distribution capacity, expected quantity, or store location..."
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Commercial Enquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 5: OUR TEAM
          ========================================================================= */}
      {activeMenuTab === 'team' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          
          <div className="border-b border-slate-800 pb-6 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              TECHNICAL EXPERTS & LEADERSHIP
            </span>
            <h2 className="text-3xl font-black text-white font-serif-title mt-2">
              Our Manufacturing Leadership Team
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Experienced production engineers, quality assurance scientists, vocational trainers, and logistics managers driving self-employment across Indian districts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mfgTeam.filter((m) => m.status === 'approved').map((member) => (
              <div
                key={member.id}
                className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl hover:border-amber-400/50 transition flex flex-col justify-between group"
              >
                <div className="space-y-4 text-center">
                  <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden border-2 border-amber-400/40 shadow-lg bg-slate-900 p-0.5">
                    <img
                      src={member.photoUrl || '/assets/tiles/founder_kota_narasimha_murthy.jpg'}
                      alt={member.fullName}
                      className="w-full h-full object-cover object-top rounded-xl"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base group-hover:text-amber-400 transition">
                      {member.fullName}
                    </h4>
                    <span className="text-xs text-amber-300 font-semibold block mt-0.5">
                      {member.designation}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium block mt-1 flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3 text-red-400" />
                      <span>{member.district}, {member.state}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed text-left">
                    {member.profileDescription}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    Official Kota Group Team
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 6: STATE'S (STATE-WISE MANUFACTURING CENTRES & HIERARCHY)
          ========================================================================= */}
      {activeMenuTab === 'states' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          
          <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                STATE-WISE MANUFACTURING CENTRES
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title mt-2">
                India → State → District → Mandal → Village
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Explore operational and upcoming production centres, approved product categories, and field contacts state by state.
              </p>
            </div>

            {/* State Filter Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="mfg-state-filter" className="text-xs font-bold text-slate-300">
                Filter State:
              </label>
              <select
                id="mfg-state-filter"
                value={selectedStateFilter}
                onChange={(e) => setSelectedStateFilter(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-amber-400 font-bold focus:ring-2 focus:ring-amber-400"
              >
                <option value="All">All States ({locationStates.length})</option>
                {locationStates.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Locations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredLocations.map((loc) => (
              <div
                key={loc.id}
                className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      INDIA → {loc.state.toUpperCase()} → {loc.district.toUpperCase()}
                    </span>
                    <h4 className="text-lg font-black text-white font-serif-title mt-1">
                      {loc.centerName}
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${
                      loc.operationalStatus === 'active'
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : loc.operationalStatus === 'under_construction'
                        ? 'bg-amber-950 text-amber-400 border-amber-800'
                        : 'bg-blue-950 text-blue-400 border-blue-800'
                    }`}
                  >
                    {loc.operationalStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-900 rounded-2xl border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Mandal / Block</span>
                    <span className="font-semibold text-slate-200">{loc.mandalBlock}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Village / Industrial Area</span>
                    <span className="font-semibold text-slate-200">{loc.village}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Capacity</span>
                    <span className="font-bold text-amber-400">{loc.capacity}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">In-Charge Desk</span>
                    <span className="font-semibold text-slate-200">{loc.inChargeName}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Approved Manufactured Products:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {loc.productsManufactured.map((prod, i) => (
                      <span key={i} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
                        ✓ {prod}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Helpline: <strong className="text-slate-200 font-mono">{loc.contactPhone === APPROVED_PUBLIC_PHONE ? APPROVED_PUBLIC_PHONE : maskPhoneDisplay(loc.contactPhone)}</strong></span>
                  <button
                    onClick={() => {
                      setRegForm({
                        ...regForm,
                        state: loc.state,
                        district: loc.district,
                        mandalBlock: loc.mandalBlock,
                        villageTown: loc.village
                      });
                      setActiveMenuTab('registration');
                      window.scrollTo({ top: 350, behavior: 'smooth' });
                    }}
                    className="text-amber-400 hover:text-amber-300 font-bold"
                  >
                    Register for This Centre →
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* =========================================================================
          VIEW 7: REGISTRATION (5 APPLICATION CATEGORIES & STATUS CHECK)
          ========================================================================= */}
      {activeMenuTab === 'registration' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          
          <div className="border-b border-slate-800 pb-6 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              NATIONAL CITIZEN ENROLMENT DESK
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white font-serif-title mt-2">
              Manufacturing Application Portal
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              100% Free Registration. Choose your preferred participation category below to apply for production centre establishment, employment, or technical roles.
            </p>
          </div>

          {/* 5 CATEGORY SELECTOR CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              {
                id: 'entrepreneur' as const,
                title: '1. Entrepreneur Registration',
                telugu: 'ఉత్పాదక పారిశ్రామికవేత్త',
                desc: 'Establish and operate a turnkey production unit with machinery allocation.'
              },
              {
                id: 'employment' as const,
                title: '2. Manufacturing Employment',
                telugu: 'తయారీ యూనిట్ ఉద్యోగం',
                desc: 'Full-time manufacturing centre staff, packaging, and dispatch roles.'
              },
              {
                id: 'skilled_worker' as const,
                title: '3. Skilled Worker Registration',
                telugu: 'నైపుణ్యం కలిగిన కార్మికులు',
                desc: 'Machine operators, fitters, tailors, batch mixers, and artisans.'
              },
              {
                id: 'technical_staff' as const,
                title: '4. Technical Staff Registration',
                telugu: 'సాంకేతిక సిబ్బంది',
                desc: 'Lab chemists, electrical engineers, QA inspectors, and maintenance leads.'
              },
              {
                id: 'marketing_partner' as const,
                title: '5. Marketing Partner',
                telugu: 'మార్కెటింగ్ భాగస్వామి',
                desc: 'Regional distribution, Mini Store supply coordination, and wholesale agents.'
              }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setRegCategory(cat.id);
                  setSubmittedAppId(null);
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  regCategory === cat.id
                    ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 border-amber-300 shadow-xl scale-[1.02]'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div>
                  <span className={`text-[10px] font-black uppercase tracking-wider block ${regCategory === cat.id ? 'text-slate-900' : 'text-amber-400'}`}>
                    Track #{cat.id}
                  </span>
                  <h4 className="font-bold text-sm mt-1">{cat.title}</h4>
                  <span className={`text-[11px] block mt-0.5 ${regCategory === cat.id ? 'text-slate-800 font-semibold' : 'text-amber-300/80'}`}>
                    {cat.telugu}
                  </span>
                  <p className={`text-[11px] mt-2 line-clamp-2 ${regCategory === cat.id ? 'text-slate-900' : 'text-slate-400'}`}>
                    {cat.desc}
                  </p>
                </div>
                <div className="pt-2 mt-2 border-t border-slate-800/20 text-[10px] font-bold uppercase">
                  {regCategory === cat.id ? '✓ Selected Form' : 'Select Track'}
                </div>
              </button>
            ))}
          </div>

          {/* APPLICATION SUBMISSION CONFIRMATION SLIP */}
          {submittedAppId ? (
            <div className="bg-slate-950 rounded-3xl p-8 border-2 border-amber-400/60 shadow-2xl max-w-2xl mx-auto text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-400/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-400/40">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-widest text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
                  REGISTRATION ACKNOWLEDGEMENT CONFIRMED
                </span>
                <h3 className="text-2xl font-black text-white font-serif-title mt-2">
                  Application Successfully Registered!
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                  Your application under <strong>{regCategory.replace('_', ' ').toUpperCase()}</strong> has been recorded in the central Kota Manufacturing Units system.
                </p>
              </div>

              <div className="p-6 bg-slate-900 rounded-2xl border-2 border-amber-400/40 max-w-md mx-auto space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Your Official Unique Application ID:
                </span>
                <div className="text-3xl font-mono font-black text-amber-400 tracking-wider">
                  {submittedAppId}
                </div>
                <p className="text-[11px] text-slate-400">
                  Save this number for interview calls, verification, and status tracking.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(submittedAppId);
                      setCopiedAppId(true);
                      setTimeout(() => setCopiedAppId(false), 2500);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 border border-slate-600 transition"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>{copiedAppId ? 'Copied!' : 'Copy ID'}</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-black flex items-center gap-1.5 transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Receipt Slip</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSubmittedAppId(null)}
                className="text-xs font-bold text-slate-400 hover:text-white"
              >
                ← Submit another application
              </button>
            </div>
          ) : (
            /* APPLICATION FORM */
            <div className="bg-slate-950 rounded-3xl p-6 sm:p-10 border-2 border-slate-700 shadow-2xl max-w-3xl mx-auto">
              <div className="border-b border-slate-800 pb-4 mb-6 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                    OFFICIAL FORM · TRACK {regCategory.toUpperCase()}
                  </span>
                  <h3 className="text-xl font-black text-white font-serif-title mt-0.5">
                    Fill Application Particulars
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-800/40">
                  Zero Processing Fees
                </span>
              </div>

              <form onSubmit={handleRegSubmit} className="space-y-4 text-xs">
                {/* 1 - Personal Details */}
                <div className="space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/80 block">
                    1. Applicant Identity & Guardian Details
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Applicant Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="As per Aadhaar Card"
                        value={regForm.applicantName}
                        onChange={(e) => setRegForm({ ...regForm, applicantName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Father's / Husband's Name</label>
                      <input
                        type="text"
                        placeholder="Guardian Full Name"
                        value={regForm.guardianName}
                        onChange={(e) => setRegForm({ ...regForm, guardianName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={regForm.dateOfBirth}
                        onChange={(e) => setRegForm({ ...regForm, dateOfBirth: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Gender</label>
                      <select
                        value={regForm.gender}
                        onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Educational Qualification</label>
                      <select
                        value={regForm.qualification}
                        onChange={(e) => setRegForm({ ...regForm, qualification: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      >
                        <option value="10th Pass / Secondary">10th Pass / Secondary</option>
                        <option value="Intermediate / 12th">Intermediate / 12th</option>
                        <option value="ITI / Diploma Technical">ITI / Technical Diploma</option>
                        <option value="Graduate (Degree)">Graduate (Degree)</option>
                        <option value="Postgraduate (PG)">Postgraduate (PG)</option>
                        <option value="B.Tech / Engineering">B.Tech / Engineering</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2 - Contact Details */}
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/80 block">
                    2. Contact Information
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile"
                        value={regForm.mobile}
                        onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">WhatsApp Number</label>
                      <input
                        type="tel"
                        placeholder="WhatsApp contact"
                        value={regForm.whatsapp}
                        onChange={(e) => setRegForm({ ...regForm, whatsapp: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Email Address</label>
                      <input
                        type="email"
                        placeholder="applicant@example.com"
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>
                </div>

                {/* 3 - Location Details */}
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/80 block">
                    3. Location & Residential Address
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">State *</label>
                      <select
                        value={regForm.state}
                        onChange={(e) => setRegForm({ ...regForm, state: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      >
                        {INDIAN_STATES.map((s) => (
                          <option key={s.code} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">District *</label>
                      <input
                        type="text"
                        required
                        placeholder="District Name"
                        value={regForm.district}
                        onChange={(e) => setRegForm({ ...regForm, district: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Mandal / Taluk / Block</label>
                      <input
                        type="text"
                        placeholder="Mandal or Tehsil"
                        value={regForm.mandalBlock}
                        onChange={(e) => setRegForm({ ...regForm, mandalBlock: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Village / Town</label>
                      <input
                        type="text"
                        placeholder="Village or Town Name"
                        value={regForm.villageTown}
                        onChange={(e) => setRegForm({ ...regForm, villageTown: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Complete Residential Address</label>
                    <textarea
                      rows={2}
                      placeholder="Door no, street, landmark, pincode..."
                      value={regForm.address}
                      onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                {/* 4 - Track Specific Details */}
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/80 block">
                    4. Professional Sector & Experience
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Preferred Manufacturing Category</label>
                      <select
                        value={regForm.preferredProductCategory}
                        onChange={(e) => setRegForm({ ...regForm, preferredProductCategory: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      >
                        {mfgCategories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Relevant Work Experience</label>
                      <select
                        value={regForm.experienceYears}
                        onChange={(e) => setRegForm({ ...regForm, experienceYears: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      >
                        <option value="Fresher (No Prior Experience)">Fresher (Free Training Desired)</option>
                        <option value="1 - 3 Years">1 - 3 Years</option>
                        <option value="3 - 5 Years">3 - 5 Years</option>
                        <option value="5+ Years Senior">5+ Years Senior</option>
                      </select>
                    </div>
                  </div>

                  {regCategory === 'entrepreneur' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-900 rounded-2xl border border-amber-400/20">
                      <div>
                        <label className="block text-amber-300 font-bold mb-1">Available Investment Capacity</label>
                        <select
                          value={regForm.investmentCapacity}
                          onChange={(e) => setRegForm({ ...regForm, investmentCapacity: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                        >
                          <option value="₹2,00,000 - ₹5,00,000">₹2,00,000 - ₹5,00,000</option>
                          <option value="₹5,00,000 - ₹10,00,000">₹5,00,000 - ₹10,00,000</option>
                          <option value="₹10,00,000 - ₹25,00,000">₹10,00,000 - ₹25,00,000</option>
                          <option value="Need Bank Loan / KECT Subsidy">Need Bank Loan / KECT Subsidy</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-amber-300 font-bold mb-1">Proposed Shed / Land Dimensions</label>
                        <input
                          type="text"
                          placeholder="e.g. 1,000 sq.ft Shed with Power"
                          value={regForm.proposedLandBuilding}
                          onChange={(e) => setRegForm({ ...regForm, proposedLandBuilding: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                    </div>
                  )}

                  {regCategory !== 'entrepreneur' && (
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Technical Skills & Machine Handling</label>
                      <input
                        type="text"
                        placeholder="e.g. Sealing machine, batch mixing, soldering, cutting..."
                        value={regForm.technicalSkills}
                        onChange={(e) => setRegForm({ ...regForm, technicalSkills: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-sm rounded-xl shadow-xl transition uppercase tracking-wider cursor-pointer"
                  >
                    Submit Manufacturing Application (Free)
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* APPLICATION STATUS TRACKER BOX */}
          <div className="bg-slate-950 rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl max-w-2xl mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="font-bold text-white text-base">Track Application Status</h4>
                <p className="text-xs text-slate-400">Enter your Application ID (e.g. KOTA-MFG-2026-1048) or registered Mobile Number.</p>
              </div>
            </div>

            <form onSubmit={handleStatusCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Application ID or Mobile"
                value={statusSearchQuery}
                onChange={(e) => setStatusSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-xl border border-slate-700 transition"
              >
                Track Now
              </button>
            </form>

            {statusSearched && (
              <div className="pt-3 border-t border-slate-800">
                {searchedApp ? (
                  <div className="p-4 bg-slate-900 rounded-2xl border border-amber-400/40 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{searchedApp.applicantName}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">
                        {searchedApp.status}
                      </span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      ID: <strong className="text-amber-400 font-mono">{searchedApp.applicationId}</strong> · Category: {searchedApp.category.toUpperCase()}
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Location: {searchedApp.district}, {searchedApp.state}
                    </div>
                    {searchedApp.adminNotes && (
                      <div className="p-2 bg-slate-950 rounded-lg text-emerald-300 text-[11px]">
                        Note: {searchedApp.adminNotes}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-rose-950/40 rounded-2xl border border-rose-800 text-rose-300 text-xs text-center">
                    No application found matching "{statusSearchQuery}". Please check your ID and try again.
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      )}

      {/* =========================================================================
          VIEW 8: CONTACT
          ========================================================================= */}
      {activeMenuTab === 'contact' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          
          <div className="border-b border-slate-800 pb-6 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              OFFICIAL CENTRAL DESK
            </span>
            <h2 className="text-3xl font-black text-white font-serif-title mt-2">
              Contact Kota Manufacturing Division
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Direct assistance for aspiring unit entrepreneurs, wholesale buyers, state coordinators, and machinery suppliers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Corporate Complex</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Central Manufacturing Secretariat, KOTA GROUP INDIA Complex, Andhra Pradesh, India.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold">
                <Phone className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Helpline & WhatsApp</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Phone: <strong className="text-white">{APPROVED_PUBLIC_PHONE}</strong><br />
                WhatsApp: <strong className="text-emerald-400">{APPROVED_PUBLIC_PHONE}</strong><br />
                Available 9:00 AM – 6:00 PM (Mon to Sat)
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                <Mail className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Official Email</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                manufacturing@kotagroupindia.com<br />
                contact@kotagroupindia.com
              </p>
            </div>
          </div>

          {/* Contact Enquiry Form */}
          <div className="bg-slate-950 rounded-3xl p-6 sm:p-10 border-2 border-slate-700 shadow-2xl max-w-2xl mx-auto">
            <h3 className="text-xl font-black text-white font-serif-title mb-4">
              Send an Official Enquiry
            </h3>
            <form onSubmit={handleEnquirySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={enquiryForm.mobile}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">District / State</label>
                  <input
                    type="text"
                    placeholder="Your location"
                    value={enquiryForm.district}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">Subject / Question</label>
                <textarea
                  rows={3}
                  placeholder="How can we assist your manufacturing, employment, or purchasing enquiry?"
                  value={enquiryForm.message}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition uppercase tracking-wider"
              >
                Send Message
              </button>
            </form>
          </div>

        </div>
      )}

      {/* FOOTER CALLOUT BAR */}
      <footer className="mt-16 border-t border-slate-800 pt-8 pb-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-950 p-1 border border-amber-400/40">
              <img src="/assets/aistudio/kota-5_79651f4c.jpeg" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-slate-300">KOTA MANUFACTURING UNITS</span>
            <span className="text-slate-500">· Independent Business Circle · Common Founder Ecosystem (kota_manufacturing_units.db)</span>
          </div>
          <p className="text-[11px] text-slate-400">
            “Your Honesty – Our Transparency – Foundation for the Development of Poor People”
          </p>
        </div>
      </footer>
    </div>
  );
};
