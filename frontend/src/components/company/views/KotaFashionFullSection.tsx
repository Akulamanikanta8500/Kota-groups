import React, { useState } from 'react';
import { SubCompanyConfig, FashionApplication, FashionBeneficiaryUnit } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { INDIAN_STATES } from '../../../data/indianStates';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  Sparkles,
  Scissors,
  CheckCircle,
  FileText,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Search,
  Upload,
  Globe,
  Award,
  Users,
  Building2,
  TrendingUp,
  HeartHandshake,
  Check,
  AlertCircle,
  ChevronDown,
  Printer,
  Copy,
  ExternalLink,
  MessageCircle,
  X,
  BadgeCheck,
  ShoppingBag,
  Zap,
  HelpCircle,
  Clock,
  Layers
} from 'lucide-react';

interface KotaFashionFullSectionProps {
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
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' }
];

const SKILL_OPTIONS = [
  'Pattern Making & Grading',
  'Stitching & Garment Construction',
  'Hand Embroidery & Zardozi',
  'Aari & Maggam Work',
  'Saree Blouse Designing & Fitting',
  'Western Wear (Dresses, Gowns, Tops)',
  'Kids Garments & Frocks',
  'Men’s Wear (Shirts, Kurtas, Suits)',
  'Boutique Styling & Fashion Consulting',
  'Overlock & Industrial Finishing'
];

export const KotaFashionFullSection: React.FC<KotaFashionFullSectionProps> = ({ company }) => {
  const {
    fashionApplications,
    fashionBeneficiaries,
    fashionAnnouncements,
    submitFashionApplication
  } = useApp();

  // Multi-language state
  const [selectedLang, setSelectedLang] = useState('en');

  // Active sub-navigation tab
  const [activeTab, setActiveTab] = useState<
    'home' | 'vision' | 'scheme' | 'beneficiaries' | 'apply' | 'track' | 'founder' | 'contact'
  >('home');

  // Application tracker state
  const [trackerQuery, setTrackerQuery] = useState('');
  const [trackedApp, setTrackedApp] = useState<FashionApplication | null>(null);
  const [trackerSearched, setTrackerSearched] = useState(false);

  // Beneficiary filter state
  const [benStateFilter, setBenStateFilter] = useState('all');
  const [benSearch, setBenSearch] = useState('');

  // 26-Field Registration Form State
  const initialFormState = {
    fullName: '',
    mobile: '',
    whatsapp: '',
    email: '',
    gender: 'Female',
    age: '25',
    state: 'Andhra Pradesh',
    district: '',
    mandalTaluk: '',
    villageTown: '',
    qualification: 'Diploma in Fashion Designing',
    courseCompleted: 'Diploma in Fashion Designing & Garment Making',
    instituteName: '',
    certificateNumber: '',
    completionYear: '2024',
    previousExperience: '',
    skills: ['Pattern Making & Grading', 'Stitching & Garment Construction', 'Saree Blouse Designing & Fitting'],
    businessExperience: 'Home-based tailoring',
    financialBackground: '',
    preferredLocation: '',
    hasWorkspace: true,
    hasSewingMachines: true,
    certificateUrl: '',
    idProofUrl: '',
    photoUrl: '',
    additionalInfo: '',
    declarationAccepted: false
  };

  const [formState, setFormState] = useState(initialFormState);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Flash message
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Handle skill toggle
  const toggleSkill = (skill: string) => {
    setFormState((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill]
      };
    });
  };

  // Handle file uploads (converts to base64 for reliable display)
  const handleFileUpload = (field: 'certificateUrl' | 'idProofUrl' | 'photoUrl', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormState((prev) => ({ ...prev, [field]: reader.result as string }));
          showFlash(`Uploaded ${file.name} successfully.`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit form
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formState.fullName.trim() || !formState.mobile.trim() || !formState.district.trim()) {
      alert('Please fill all mandatory fields: Full Name, Mobile Number, State and District.');
      return;
    }

    if (!formState.declarationAccepted) {
      alert('Please accept the declaration checkbox before submitting your application.');
      return;
    }

    const generatedId = submitFashionApplication({
      fullName: formState.fullName,
      mobile: formState.mobile,
      whatsapp: formState.whatsapp || formState.mobile,
      email: formState.email || `${formState.mobile}@fashion.kota`,
      gender: formState.gender,
      age: formState.age,
      state: formState.state,
      district: formState.district,
      mandalTaluk: formState.mandalTaluk,
      villageTown: formState.villageTown,
      qualification: formState.qualification,
      courseCompleted: formState.courseCompleted,
      instituteName: formState.instituteName || 'Vocational Training Institute',
      certificateNumber: formState.certificateNumber || 'N/A',
      completionYear: formState.completionYear,
      previousExperience: formState.previousExperience || 'Home tailoring and custom garment stitching',
      skills: formState.skills.length > 0 ? formState.skills : ['Stitching & Tailoring'],
      businessExperience: formState.businessExperience,
      financialBackground: formState.financialBackground || 'Eligible under self-employment criteria',
      preferredLocation: formState.preferredLocation || `${formState.district}, ${formState.state}`,
      hasWorkspace: formState.hasWorkspace,
      hasSewingMachines: formState.hasSewingMachines,
      certificateUrl: formState.certificateUrl || '/assets/aistudio/kota10_78e25dbd.jpeg',
      idProofUrl: formState.idProofUrl || '/assets/aistudio/kota10_78e25dbd.jpeg',
      photoUrl: formState.photoUrl || '/assets/aistudio/kota10_78e25dbd.jpeg',
      additionalInfo: formState.additionalInfo,
      declarationAccepted: formState.declarationAccepted
    });

    setSubmittedAppId(generatedId);
    setIsSuccessModalOpen(true);
    showFlash(`Application submitted! Application ID: ${generatedId}`);
  };

  // Handle Application Tracker Search
  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = trackerQuery.trim().toLowerCase();
    if (!query) return;

    const found = fashionApplications.find(
      (app) =>
        app.applicationId.toLowerCase() === query ||
        app.mobile.replace(/\D/g, '') === query.replace(/\D/g, '')
    );

    setTrackedApp(found || null);
    setTrackerSearched(true);
  };

  // Filter beneficiaries
  const filteredBeneficiaries = fashionBeneficiaries.filter((ben) => {
    const matchState = benStateFilter === 'all' || ben.state === benStateFilter;
    const matchSearch =
      benSearch.trim() === '' ||
      ben.beneficiaryName.toLowerCase().includes(benSearch.toLowerCase()) ||
      ben.businessName.toLowerCase().includes(benSearch.toLowerCase()) ||
      ben.district.toLowerCase().includes(benSearch.toLowerCase());
    return matchState && matchSearch;
  });

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen font-sans selection:bg-rose-500 selection:text-white">
      {/* Toast Notification */}
      {flashMsg && (
        <div className="fixed top-20 right-4 z-50 bg-gradient-to-r from-rose-600 to-pink-600 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold flex items-center gap-2 border border-rose-300 animate-bounce">
          <BadgeCheck className="w-4 h-4 text-white" />
          <span>{flashMsg}</span>
        </div>
      )}

      {/* TOP NOTIFICATION & MULTILINGUAL BAR */}
      <div className="bg-slate-900 border-b border-rose-900/40 px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            <span className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
              KOTA EDUCATION AND CHARITABLE TRUST
            </span>
            <span className="hidden md:inline text-slate-400">
              · National Self-Employment & Women Empowerment Initiative 2026
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* 11-Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 px-2.5 py-1 rounded-lg">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <label htmlFor="fashion-lang-select" className="text-[11px] font-semibold text-slate-300">
                Language:
              </label>
              <select
                id="fashion-lang-select"
                value={selectedLang}
                onChange={(e) => {
                  setSelectedLang(e.target.value);
                  const selected = INDIAN_LANGUAGES.find((l) => l.code === e.target.value);
                  showFlash(`Language switched to ${selected?.name} (${selected?.native})`);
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
                setActiveTab('apply');
                document.getElementById('fashion-apply-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3 py-1 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-black text-[11px] rounded-lg shadow-sm transition uppercase tracking-wider"
            >
              Apply Online
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          STICKY MENU BAR (KOTA FASHION DESIGNING)
          ========================================================================= */}
      <nav className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-rose-900/50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 overflow-x-auto scrollbar-none gap-2">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden bg-black p-0.5 border border-amber-400/50 shadow-md flex items-center justify-center">
                <img
                  src="/assets/aistudio/kota10_78e25dbd.jpeg"
                  alt="Kota Fashion Designing Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xs sm:text-sm font-black tracking-tight text-white font-serif-title uppercase">
                  KOTA FASHION DESIGNING
                </h1>
                <p className="text-[10px] text-amber-400 font-bold hidden sm:block">
                  Self-Employment Project · KECT
                </p>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {[
                { id: 'home', label: 'Home' },
                { id: 'vision', label: 'Vision & Mission' },
                { id: 'scheme', label: 'Support Scheme' },
                { id: 'beneficiaries', label: 'Beneficiary Units' },
                { id: 'apply', label: 'Apply Now' },
                { id: 'track', label: 'Check Status' },
                { id: 'founder', label: "Founder's Vision" },
                { id: 'contact', label: 'Contact' }
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => {
                    setActiveTab(btn.id as any);
                    if (btn.id === 'apply') {
                      setTimeout(() => {
                        document.getElementById('fashion-apply-form')?.scrollIntoView({ behavior: 'smooth' });
                      }, 50);
                    }
                  }}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
                    activeTab === btn.id
                      ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg scale-105'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {btn.id === 'apply' ? '⭐ ' + btn.label : btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* =========================================================================
          HERO & OFFICIAL SECTION IMAGE
          ========================================================================= */}
      <section className="relative overflow-hidden bg-slate-950 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-rose-950">
        <div className="max-w-6xl mx-auto">
          {/* Main Hero Banner with Uploaded Section Image */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-amber-400/40 shadow-2xl bg-black group mb-10">
            <div className="w-full max-h-[640px] overflow-hidden flex items-center justify-center bg-black relative">
              <img
                src="/assets/aistudio/fashion_1542059d.jpeg"
                alt="Kota Fashion Design - Turning Creativity into Careers"
                className="w-full h-auto max-h-[640px] object-contain transition duration-500 group-hover:scale-[1.01]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none"></div>

              {/* Top Watermark Badge */}
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-amber-400/40">
                <div className="w-6 h-6 rounded-full overflow-hidden bg-black p-0.5">
                  <img src="/assets/aistudio/kota10_78e25dbd.jpeg" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <span className="text-[11px] font-black text-amber-300 uppercase tracking-widest">
                  KOTA FASHION DESIGNING
                </span>
              </div>
            </div>

            {/* Floating Action Strip */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-950 via-rose-950/80 to-slate-950 border-t border-rose-900/50 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  <Sparkles className="w-3 h-3 text-rose-400" />
                  <span>KOTA EDUCATION AND CHARITABLE TRUST INITIATIVE</span>
                </div>
                <h2 className="text-xl sm:text-3xl font-black font-serif-title text-white tracking-tight">
                  TURN YOUR FASHION DESIGNING SKILLS INTO YOUR OWN BUSINESS!
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium">
                  An Opportunity for Trained Unemployed Fashion Designers – Apply Now to Establish Your Own Boutique or Garment Unit!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  onClick={() => {
                    setActiveTab('apply');
                    document.getElementById('fashion-apply-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-rose-500 via-pink-600 to-rose-600 hover:from-rose-400 hover:to-pink-500 text-white text-xs sm:text-sm font-black rounded-2xl shadow-xl transition transform hover:scale-105 flex items-center gap-2 cursor-pointer ring-2 ring-rose-400"
                >
                  <Scissors className="w-4 h-4 text-amber-300" />
                  <span>APPLY NOW – START YOUR JOURNEY!</span>
                </button>
                <button
                  onClick={() => setActiveTab('track')}
                  className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-2xl border border-slate-700 transition"
                >
                  Check Application Status
                </button>
              </div>
            </div>
          </div>

          {/* MAIN INVITATION MESSAGE CARD */}
          <div className="bg-slate-900/90 rounded-3xl p-6 sm:p-10 border border-rose-900/40 shadow-xl space-y-4">
            <h3 className="text-lg sm:text-2xl font-black text-amber-300 font-serif-title text-center sm:text-left">
              An Opportunity for Trained Unemployed Fashion Designers – Apply Now!
            </h3>
            <div className="text-slate-300 text-sm leading-relaxed space-y-3 font-normal">
              <p className="text-base text-white font-medium">
                Have you completed fashion designing training but are unable to establish your own business because of financial difficulties, lack of resources, or other obstacles?
              </p>
              <p>
                <strong className="text-rose-400">Kota Education and Charitable Trust</strong> invites applications from trained and qualified unemployed fashion designers who wish to establish their own self-employment opportunities.
              </p>
              <p>
                Our objective is to support eligible candidates in starting their own fashion designing businesses and becoming financially independent.
              </p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center justify-between border-t border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>100% Free Application & Transparent Merit-Based Selection</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Self-Employment Assistance Initiative</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. OUR PROJECT VISION SECTION
          ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-900/50 border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-rose-400 text-xs font-black uppercase tracking-widest">
              MISSION, FOUNDATION & PURPOSE
            </span>
            <h2 className="text-2xl sm:text-4xl font-black font-serif-title text-white">
              OUR VISION – SELF-EMPLOYMENT FOR EVERYONE
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-rose-500 to-amber-400 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-rose-900/40 shadow-xl space-y-4">
              <p className="text-white text-base font-semibold leading-relaxed">
                Every citizen deserves an opportunity to earn a livelihood and live with dignity.
              </p>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Although employment generation is an important responsibility of governments, millions of unemployed people continue to face difficulties in finding suitable employment.
              </p>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Recognizing this situation, <strong className="text-amber-300">Kota Education and Charitable Trust initiated its self-employment vision in 2015</strong>.
              </p>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                After facing several challenges and obstacles, the Trust is bringing this initiative into operational implementation in <strong>2026</strong>.
              </p>
            </div>

            <div className="bg-gradient-to-br from-rose-950/60 to-slate-950 p-6 sm:p-8 rounded-3xl border border-amber-400/30 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-rose-900/40">
                <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/40 flex items-center justify-center p-1.5">
                  <img src="/assets/aistudio/kota10_78e25dbd.jpeg" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Sri Kota Narasimha Murthy</h4>
                  <p className="text-[11px] text-amber-300">Founder & Visionary Leader, KECT & Kota Group</p>
                </div>
              </div>

              <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                This project is being launched in accordance with the vision and objectives of the Trust's Founder, <strong className="text-white">Sri Kota Narasimha Murthy</strong>.
              </p>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Our mission is to support trained unemployed fashion designers by providing opportunities to establish independent businesses and develop their professional skills.
              </p>

              <div className="pt-2 space-y-3">
                <div className="bg-black/60 p-3.5 rounded-2xl border border-amber-400/20 text-xs text-amber-200 italic font-medium">
                  "Your skill is your strength. Your business is your future. We invite trained unemployed fashion designers to take advantage of this self-employment initiative."
                </div>
                <LeadershipVoicePlayer
                  id="fashion-full-narasimha-vision"
                  speakerName="Sri Kota Narasimha Murthy"
                  speakerRole="Founder & Visionary Leader, KECT & Kota Group"
                  roleTone="founder"
                  variant="dark"
                  messageText="This project is being launched in accordance with the vision and objectives of the Trust's Founder, Sri Kota Narasimha Murthy. Our mission is to support trained unemployed fashion designers by providing opportunities to establish independent businesses and develop their professional skills. Your skill is your strength. Your business is your future."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. SELF-EMPLOYMENT SUPPORT PROGRAMME SECTION
          ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-950 border-b border-slate-800">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-amber-400 text-xs font-black uppercase tracking-widest">
              COMPREHENSIVE BACKING & ASSISTANCE
            </span>
            <h2 className="text-2xl sm:text-4xl font-black font-serif-title text-white">
              SELF-EMPLOYMENT SUPPORT PROGRAMME
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
              Structured assistance designed to remove startup obstacles and help candidates launch viable tailoring & boutique ventures.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: '🏭',
                title: 'Individual Fashion Designing Units',
                desc: 'Support for establishing individual tailoring workshops, home studios, and boutique units.'
              },
              {
                icon: '✂️',
                title: 'Tailoring & Boutique Business Guidance',
                desc: 'Step-by-step guidance on customer management, pricing, bridal work, and boutique management.'
              },
              {
                icon: '⚙️',
                title: 'Sewing Machines & Equipment',
                desc: 'Guidance and assistance in procuring motorized industrial machines, overlock machines, and cutting tables.'
              },
              {
                icon: '👗',
                title: 'Garment Designing & Stitching',
                desc: 'Assistance for high-value designer blouse stitching, festive wear, and customized ethnic apparel.'
              },
              {
                icon: '🧵',
                title: 'Embroidery & Decorative Work',
                desc: 'Opportunities for Maggam work, Aari needle craftsmanship, zardozi, and hand embellishments.'
              },
              {
                icon: '📈',
                title: 'Business Development & Planning',
                desc: 'Financial planning, accounting basics, and legal self-employment licensing guidance.'
              },
              {
                icon: '🛍️',
                title: 'Customer & Market Linkage',
                desc: 'Connections with regional markets, bulk institutional uniform contracts, and Kota Group stores.'
              },
              {
                icon: '👩‍💼',
                title: 'Women & Youth Entrepreneurship',
                desc: 'Prioritized quotas and handholding for rural and urban women seeking independent family livelihoods.'
              },
              {
                icon: '💰',
                title: 'Independent Income Opportunities',
                desc: 'Sustainable commercial independence through self-employment without exploitation.'
              }
            ].map((card, idx) => (
              <div
                key={idx}
                className="bg-slate-900/80 p-5 rounded-2xl border border-rose-900/30 hover:border-amber-400/50 shadow-md transition-all duration-200 hover:-translate-y-1 space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-rose-900/40 flex items-center justify-center text-xl">
                  {card.icon}
                </div>
                <h4 className="text-sm font-bold text-white font-serif-title">{card.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>

          {/* Regulatory Disclaimer */}
          <div className="bg-amber-950/40 border border-amber-500/40 p-4 rounded-2xl text-xs text-amber-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Official Notice:</strong> Any financial assistance, equipment, workspace, or investment support must be subject to the Trust's approved programme, eligibility conditions, and administrative approval. Applications are verified individually by authorized administrators.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. BENEFICIARY UNITS DIRECTORY
          ========================================================================= */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-rose-400 text-xs font-black uppercase tracking-wider">
                ESTABLISHED SELF-EMPLOYMENT UNITS
              </span>
              <h3 className="text-xl sm:text-3xl font-black font-serif-title text-white">
                Fashion Designing Beneficiary Directory
              </h3>
              <p className="text-xs text-slate-400">
                Units established and operating under the mentorship and support of the Trust.
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={benSearch}
                onChange={(e) => setBenSearch(e.target.value)}
                placeholder="Search beneficiary, boutique, city..."
                className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500"
              />
              <select
                value={benStateFilter}
                onChange={(e) => setBenStateFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white"
              >
                <option value="all">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBeneficiaries.map((ben) => (
              <div
                key={ben.id}
                className="bg-slate-950 p-5 rounded-2xl border border-rose-900/40 shadow-lg flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-bold text-amber-400">{ben.beneficiaryId}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {ben.businessStatus}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{ben.businessName}</h4>
                  <p className="text-xs text-rose-300 font-semibold">{ben.beneficiaryName}</p>

                  <div className="mt-3 bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-[11px] space-y-1 text-slate-300">
                    <p><span className="text-slate-500">Category:</span> {ben.businessCategory}</p>
                    <p><span className="text-slate-500">Address:</span> {ben.businessAddress}</p>
                    <p><span className="text-slate-500">Equipment:</span> {ben.equipmentDetails}</p>
                    <p><span className="text-slate-500">Established:</span> {ben.establishmentDate}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>📍 {ben.district}, {ben.state}</span>
                  <span className="text-emerald-400 font-semibold">Active Unit</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. 26-FIELD APPLICATION REGISTRATION FORM
          ========================================================================= */}
      <section id="fashion-apply-form" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-950 border-b border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-900 rounded-3xl border-2 border-amber-400/40 shadow-2xl p-6 sm:p-10 space-y-8">
            <div className="text-center space-y-2 border-b border-slate-800 pb-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-black border border-amber-400/50 p-1 flex items-center justify-center shadow-lg">
                <img src="/assets/aistudio/kota10_78e25dbd.jpeg" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-rose-400 bg-rose-950/60 px-3 py-1 rounded-full border border-rose-800/60">
                OFFICIAL ONLINE REGISTRATION PORTAL
              </span>
              <h2 className="text-xl sm:text-3xl font-black font-serif-title text-white">
                KOTA FASHION DESIGNING – APPLICATION FORM
              </h2>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">
                Trained unemployed fashion designers are invited to submit their verified details for self-employment establishment support.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6 text-xs">
              {/* SECTION 1: PERSONAL & CONTACT CREDENTIALS */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                  <span>1. Personal & Contact Details</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 1: Full Name */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">1. Applicant Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                      placeholder="As per certificates / Aadhaar"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-bold"
                    />
                  </div>

                  {/* Field 2: Mobile Number */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">2. Mobile Number (Calling) *</label>
                    <input
                      type="tel"
                      required
                      value={formState.mobile}
                      onChange={(e) => setFormState({ ...formState, mobile: e.target.value })}
                      placeholder="10-digit Mobile Number"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-mono"
                    />
                  </div>

                  {/* Field 3: WhatsApp Number */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">3. WhatsApp Number *</label>
                    <input
                      type="tel"
                      required
                      value={formState.whatsapp}
                      onChange={(e) => setFormState({ ...formState, whatsapp: e.target.value })}
                      placeholder="For official notifications & updates"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-mono"
                    />
                  </div>

                  {/* Field 4: Email Address */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">4. Email Address</label>
                    <input
                      type="email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Field 5: Gender */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">5. Gender *</label>
                    <select
                      value={formState.gender}
                      onChange={(e) => setFormState({ ...formState, gender: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Field 6: Age */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">6. Age (in years) *</label>
                    <input
                      type="number"
                      required
                      min="18"
                      max="65"
                      value={formState.age}
                      onChange={(e) => setFormState({ ...formState, age: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: RESIDENTIAL LOCATION HIERARCHY */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                  <span>2. Location & Address Details</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 7: State */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">7. State *</label>
                    <select
                      value={formState.state}
                      onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Field 8: District */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">8. District *</label>
                    <input
                      type="text"
                      required
                      value={formState.district}
                      onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                      placeholder="e.g. Visakhapatnam / Hyderabad"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-bold"
                    />
                  </div>

                  {/* Field 9: Mandal / Taluk */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">9. Mandal / Taluk / Tehsil *</label>
                    <input
                      type="text"
                      required
                      value={formState.mandalTaluk}
                      onChange={(e) => setFormState({ ...formState, mandalTaluk: e.target.value })}
                      placeholder="Mandal / Block"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Field 10: Village / Town */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">10. Village / Town / Locality *</label>
                    <input
                      type="text"
                      required
                      value={formState.villageTown}
                      onChange={(e) => setFormState({ ...formState, villageTown: e.target.value })}
                      placeholder="Village or Town Name"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: TRAINING & FASHION DESIGNING QUALIFICATIONS */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                  <span>3. Fashion Designing Training & Credentials</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 11: Educational Qualification */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">11. General Educational Qualification *</label>
                    <select
                      value={formState.qualification}
                      onChange={(e) => setFormState({ ...formState, qualification: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    >
                      <option value="10th Class (SSC)">10th Class (SSC)</option>
                      <option value="Intermediate (10+2)">Intermediate (10+2)</option>
                      <option value="Diploma Holder">Diploma Holder</option>
                      <option value="Graduate (Degree)">Graduate (Degree)</option>
                      <option value="Post Graduate (PG)">Post Graduate (PG)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Field 12: Fashion Designing Course Completed */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">12. Fashion Designing Course Completed *</label>
                    <input
                      type="text"
                      required
                      value={formState.courseCompleted}
                      onChange={(e) => setFormState({ ...formState, courseCompleted: e.target.value })}
                      placeholder="e.g. Diploma in Fashion Designing / Garment Construction"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-bold"
                    />
                  </div>

                  {/* Field 13: Training Institute Name */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">13. Training Institute Name *</label>
                    <input
                      type="text"
                      required
                      value={formState.instituteName}
                      onChange={(e) => setFormState({ ...formState, instituteName: e.target.value })}
                      placeholder="Name of Academy / Govt / Private Institute"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Field 14: Training Certificate Number */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">14. Training Certificate Number *</label>
                    <input
                      type="text"
                      required
                      value={formState.certificateNumber}
                      onChange={(e) => setFormState({ ...formState, certificateNumber: e.target.value })}
                      placeholder="Certificate Roll / Serial Number"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-mono"
                    />
                  </div>

                  {/* Field 15: Training Completion Year */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">15. Training Completion Year *</label>
                    <input
                      type="text"
                      required
                      value={formState.completionYear}
                      onChange={(e) => setFormState({ ...formState, completionYear: e.target.value })}
                      placeholder="e.g. 2024, 2025"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 font-mono"
                    />
                  </div>

                  {/* Field 16: Previous Work Experience */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">16. Previous Work Experience</label>
                    <input
                      type="text"
                      value={formState.previousExperience}
                      onChange={(e) => setFormState({ ...formState, previousExperience: e.target.value })}
                      placeholder="e.g. 1 year home tailoring / boutique assistant"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                {/* Field 17: Fashion Designing Skills (Checkboxes) */}
                <div className="pt-2">
                  <label className="block text-slate-300 font-bold mb-2">
                    17. Fashion Designing Skills Mastered (Select all that apply) *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                    {SKILL_OPTIONS.map((skill) => {
                      const checked = formState.skills.includes(skill);
                      return (
                        <label
                          key={skill}
                          className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-xs transition ${
                            checked ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60' : 'text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSkill(skill)}
                            className="rounded text-rose-500 focus:ring-rose-400"
                          />
                          <span>{skill}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 4: BUSINESS INTENT & RESOURCE ASSESSMENT */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                  <span>4. Business Background & Resource Availability</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 18: Business Experience */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">18. Business Experience Level *</label>
                    <select
                      value={formState.businessExperience}
                      onChange={(e) => setFormState({ ...formState, businessExperience: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    >
                      <option value="None / Complete Beginner">None / Complete Beginner</option>
                      <option value="Home-based tailoring">Home-based custom tailoring</option>
                      <option value="Worked as assistant in boutique">Worked as assistant in boutique</option>
                      <option value="Ran small tailoring shop earlier">Ran small tailoring shop earlier</option>
                      <option value="Freelance designer">Freelance designer</option>
                    </select>
                  </div>

                  {/* Field 19: Financial Background */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">19. Financial Background / Constraint *</label>
                    <input
                      type="text"
                      required
                      value={formState.financialBackground}
                      onChange={(e) => setFormState({ ...formState, financialBackground: e.target.value })}
                      placeholder="e.g. BPL Family, unable to afford industrial machine"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Field 20: Preferred Business Location */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">20. Preferred Business Location *</label>
                    <input
                      type="text"
                      required
                      value={formState.preferredLocation}
                      onChange={(e) => setFormState({ ...formState, preferredLocation: e.target.value })}
                      placeholder="e.g. Village main center / Rented shop / Own home"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Field 21: Workspace Availability */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">21. Do you have a workspace? *</label>
                    <div className="flex items-center gap-4 pt-1">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="hasWorkspace"
                          checked={formState.hasWorkspace === true}
                          onChange={() => setFormState({ ...formState, hasWorkspace: true })}
                          className="text-rose-500"
                        />
                        <span>Yes, I have space</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="hasWorkspace"
                          checked={formState.hasWorkspace === false}
                          onChange={() => setFormState({ ...formState, hasWorkspace: false })}
                          className="text-rose-500"
                        />
                        <span>No, need guidance</span>
                      </label>
                    </div>
                  </div>

                  {/* Field 22: Sewing Machines Availability */}
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 font-bold mb-1">22. Do you have sewing machines? *</label>
                    <div className="flex items-center gap-4 pt-1">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="hasSewingMachines"
                          checked={formState.hasSewingMachines === true}
                          onChange={() => setFormState({ ...formState, hasSewingMachines: true })}
                          className="text-rose-500"
                        />
                        <span>Yes, I have machine(s)</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                        <input
                          type="radio"
                          name="hasSewingMachines"
                          checked={formState.hasSewingMachines === false}
                          onChange={() => setFormState({ ...formState, hasSewingMachines: false })}
                          className="text-rose-500"
                        />
                        <span>No, need equipment assistance</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 5: DOCUMENT UPLOADS */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                  <span>5. Document Uploads & Additional Info</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Field 23: Certificate */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-bold">23. Training Certificate</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileUpload('certificateUrl', e)}
                      className="w-full text-[11px] text-slate-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-slate-800 file:text-white"
                    />
                  </div>

                  {/* Field 24: Identity Proof */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-bold">24. Identity Proof (Aadhaar)</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileUpload('idProofUrl', e)}
                      className="w-full text-[11px] text-slate-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-slate-800 file:text-white"
                    />
                  </div>

                  {/* Field 25: Photograph */}
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 font-bold">25. Applicant Photograph</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('photoUrl', e)}
                      className="w-full text-[11px] text-slate-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-slate-800 file:text-white"
                    />
                  </div>
                </div>

                {/* Field 26: Additional Information */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">26. Additional Information / Vision for Your Business</label>
                  <textarea
                    rows={3}
                    value={formState.additionalInfo}
                    onChange={(e) => setFormState({ ...formState, additionalInfo: e.target.value })}
                    placeholder="Describe what kind of boutique, tailoring studio, or garment unit you wish to set up..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              {/* DECLARATION CHECKBOX */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-rose-900/40">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={formState.declarationAccepted}
                    onChange={(e) => setFormState({ ...formState, declarationAccepted: e.target.checked })}
                    className="mt-1 rounded text-rose-500 focus:ring-rose-400 shrink-0"
                  />
                  <span className="text-slate-300 leading-relaxed text-[11px]">
                    I hereby solemnly declare and affirm that all the information and certificates submitted by me in this application are true, authentic, and accurate to the best of my knowledge. I understand that assistance under this project is an initiative of Kota Education and Charitable Trust subject to official eligibility verification and Trust administrative approvals.
                  </span>
                </label>
              </div>

              {/* ACTION BUTTONS */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setFormState(initialFormState)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition"
                >
                  Reset Form
                </button>

                <button
                  type="submit"
                  className="px-8 py-3.5 bg-gradient-to-r from-rose-500 via-pink-600 to-rose-600 hover:from-rose-400 hover:to-pink-500 text-white font-black text-sm rounded-2xl shadow-xl transition transform hover:scale-105 cursor-pointer ring-2 ring-rose-400 flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-white" />
                  <span>SUBMIT APPLICATION</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =========================================================================
          APPLICATION STATUS TRACKER SECTION
          ========================================================================= */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-900 border-b border-slate-800">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-amber-400 text-xs font-black uppercase tracking-wider">
              ONLINE VERIFICATION SYSTEM
            </span>
            <h3 className="text-xl sm:text-3xl font-black font-serif-title text-white">
              Track Your Fashion Designing Application
            </h3>
            <p className="text-xs text-slate-400">
              Enter your Application ID (e.g. KOTA-FD-2026-0101) or registered Mobile Number.
            </p>
          </div>

          <form onSubmit={handleTrackSearch} className="max-w-xl mx-auto flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={trackerQuery}
                onChange={(e) => setTrackerQuery(e.target.value)}
                placeholder="Enter Application ID or 10-digit Mobile..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Results Box */}
          {trackerSearched && trackedApp && (
            <div className="bg-slate-950 p-6 rounded-2xl border border-rose-900/50 shadow-xl space-y-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-amber-400">{trackedApp.applicationId}</span>
                  <h4 className="text-base font-bold text-white mt-0.5">{trackedApp.fullName}</h4>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {trackedApp.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                <div><span className="text-slate-500">Course:</span> {trackedApp.courseCompleted}</div>
                <div><span className="text-slate-500">Institute:</span> {trackedApp.instituteName}</div>
                <div><span className="text-slate-500">District:</span> {trackedApp.district}, {trackedApp.state}</div>
                <div><span className="text-slate-500">Applied Date:</span> {new Date(trackedApp.appliedAt).toLocaleDateString()}</div>
              </div>

              {trackedApp.supportProvided && (
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
                  <span className="font-bold text-amber-300 block mb-0.5">Assigned Assistance:</span>
                  <p className="text-slate-300">{trackedApp.supportProvided}</p>
                </div>
              )}

              {trackedApp.adminNotes && (
                <div className="bg-slate-900/60 p-3 rounded-xl text-xs text-slate-400">
                  <span className="font-bold text-slate-300 block mb-0.5">Administrative Note:</span>
                  <p>{trackedApp.adminNotes}</p>
                </div>
              )}
            </div>
          )}

          {trackerSearched && !trackedApp && (
            <div className="bg-slate-950 p-6 rounded-2xl border border-rose-900/40 text-center max-w-md mx-auto text-xs text-slate-400 space-y-2">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="font-bold text-white">No Application Record Found</p>
              <p>Please double-check the entered Application ID or Mobile Number.</p>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          8. FOUNDER & MANAGING PARTNER SECTION
          ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-slate-950 border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-amber-400 text-xs font-black uppercase tracking-wider">
              LEADERSHIP &amp; PUBLIC DECLARATION
            </span>
            <h3 className="text-xl sm:text-3xl font-black font-serif-title text-white">
              KOTA FASHION DESIGNING — FOUNDER &amp; MANAGING PARTNER
            </h3>
            <div className="w-16 h-1 bg-amber-400 mx-auto rounded-full"></div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-black p-6 sm:p-10 rounded-3xl border border-amber-400/40 shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-400/50 text-center space-y-3">
                <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 border-b border-slate-700 pb-2">
                  FOUNDER
                </div>
                <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-amber-400 flex items-center justify-center p-1">
                  <img
                    src="/assets/aistudio/Asapu_Naga_Jagadeeswari_378c4f35.jpeg"
                    alt="Mrs. Asapu Naga Jagadeeswari — Founder, KOTA FASHION DESIGNING"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain bg-white rounded-lg"
                  />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">
                    Mrs. Asapu Naga Jagadeeswari
                  </span>
                  <span className="text-[10px] font-semibold uppercase text-amber-300 tracking-wider block mt-0.5">
                    Founder · KOTA FASHION DESIGNING
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-400/50 text-center space-y-3">
                <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 border-b border-slate-700 pb-2">
                  MANAGING PARTNER
                </div>
                <div className="w-40 h-48 mx-auto rounded-xl overflow-hidden bg-white border-2 border-amber-400 flex items-center justify-center p-1">
                  <img
                    src="/assets/aistudio/photo-3_536a281c.jpeg"
                    alt="Mr. Kota Narasimha Murthy — Managing Partner, KOTA GROUP INDIA"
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

            <div className="lg:col-span-7 space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              <p className="text-white font-semibold text-base">
                Founded by <strong className="text-amber-300">Mrs. Asapu Naga Jagadeeswari</strong> with the guidance, encouragement, and support of Managing Partner <strong className="text-amber-300">Mr. Kota Narasimha Murthy</strong> (Founder of Kota Educational and Charitable Trust &amp; Kota Group).
              </p>
              <p>
                KOTA FASHION DESIGNING operates as an independently managed business entity dedicated to fashion designing, tailoring, garment production, and skill development opportunities alongside social responsibility and public welfare.
              </p>
              <p>
                Under her public declaration, Mrs. Asapu Naga Jagadeeswari has committed to donating 50% of the income generated through KOTA FASHION DESIGNING to Kota Educational and Charitable Trust while maintaining complete independent management authority.
              </p>

              <div className="pt-2">
                <span className="font-bold text-amber-300 block font-serif-title text-base">
                  Mrs. Asapu Naga Jagadeeswari
                </span>
                <span className="text-xs text-slate-400">
                  Founder, KOTA FASHION DESIGNING · Business Development – Social Responsibility – Independent Management
                </span>
              </div>

              <LeadershipVoicePlayer
                id="fashion-full-leadership-statement"
                speakerName="Mrs. Asapu Naga Jagadeeswari & Mr. Kota Narasimha Murthy"
                speakerRole="Founder & Managing Partner · KOTA FASHION DESIGNING"
                roleTone="partner"
                variant="dark"
                messageText="Founded by Mrs. Asapu Naga Jagadeeswari with the guidance, encouragement, and support of Managing Partner Mr. Kota Narasimha Murthy. KOTA FASHION DESIGNING operates as an independently managed business entity dedicated to fashion designing, tailoring, garment production, and skill development opportunities alongside social responsibility and public welfare. Under her public declaration, Mrs. Asapu Naga Jagadeeswari has committed to donating 50 percent of the income generated through KOTA FASHION DESIGNING to Kota Educational and Charitable Trust."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. PUBLIC APPEAL SECTION
          ========================================================================= */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-rose-950 via-pink-950 to-slate-950 text-center border-b border-rose-900/50">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-amber-400 text-xs font-black uppercase tracking-widest">
            OFFICIAL PUBLIC APPEAL
          </span>
          <h2 className="text-2xl sm:text-4xl font-black font-serif-title text-white tracking-tight">
            YOUR SKILL IS YOUR STRENGTH. YOUR BUSINESS IS YOUR FUTURE.
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl mx-auto leading-relaxed">
            We invite trained unemployed fashion designers to take advantage of this self-employment initiative. Let us build a system where trained individuals can use their skills to establish their own businesses, earn an independent income, and support their families.
          </p>
          <div className="pt-2">
            <span className="inline-block px-4 py-1.5 rounded-full bg-black/60 border border-amber-400 text-amber-300 text-xs font-black tracking-widest uppercase shadow-lg">
              KOTA FASHION DESIGNING – SKILLS TO SELF-EMPLOYMENT
            </span>
          </div>
        </div>
      </section>

      {/* SUCCESS MODAL */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center mx-auto text-2xl">
              ✓
            </div>
            <h3 className="text-xl font-black font-serif-title text-white">
              Application Submitted Successfully!
            </h3>
            <p className="text-xs text-slate-300">
              Your application has been securely recorded in the official KOTA FASHION DESIGNING database.
            </p>
            <div className="bg-black/70 p-4 rounded-2xl border border-amber-400/50 space-y-1">
              <span className="text-[11px] text-slate-400 uppercase tracking-widest block font-bold">
                Application Reference ID:
              </span>
              <span className="text-lg sm:text-2xl font-mono font-black text-amber-300 tracking-wider block">
                {submittedAppId}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Please save this reference number. Our verification team will review your credentials and contact you via your registered Mobile / WhatsApp.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
