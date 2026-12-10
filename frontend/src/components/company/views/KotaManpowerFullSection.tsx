import React, { useState } from 'react';
import { SubCompanyConfig, ManpowerApplication, ManpowerVacancy } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { INDIAN_STATES } from '../../../data/indianStates';
import {
  Shield,
  Briefcase,
  Users,
  Search,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  Phone,
  Mail,
  User,
  GraduationCap,
  Sparkles,
  Zap,
  Hammer,
  Building2,
  Droplet,
  Flame,
  Wind,
  Paintbrush,
  Tv,
  Layers,
  LayoutTemplate,
  Award,
  ArrowRight,
  Upload,
  Copy,
  Printer,
  X,
  FileText,
  AlertCircle,
  ExternalLink,
  MessageCircle,
  PhoneCall,
  Lock,
  ChevronDown,
  RotateCcw
} from 'lucide-react';

interface KotaManpowerFullSectionProps {
  company: SubCompanyConfig;
}

export const KotaManpowerFullSection: React.FC<KotaManpowerFullSectionProps> = ({ company }) => {
  const {
    manpowerApplications,
    manpowerVacancies,
    selectedManpowerCategory,
    setSelectedManpowerCategory,
    submitManpowerApplication
  } = useApp();

  // Multi-language state
  const [selectedLang, setSelectedLang] = useState<string>('en');

  // Registration Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isVacancyModalOpen, setIsVacancyModalOpen] = useState(false);
  const [selectedVacancyForApply, setSelectedVacancyForApply] = useState<ManpowerVacancy | null>(null);

  // Status Check State
  const [searchAppId, setSearchAppId] = useState('');
  const [searchMobile, setSearchMobile] = useState('');
  const [searchedApp, setSearchedApp] = useState<ManpowerApplication | null>(null);
  const [statusSearchError, setStatusSearchError] = useState('');

  // 18-Field Form State
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('');
  const [mandalTaluk, setMandalTaluk] = useState('');
  const [villageCity, setVillageCity] = useState('');
  const [educationalQualification, setEducationalQualification] = useState('');
  const [jobCategory, setJobCategory] = useState(selectedManpowerCategory || 'Security Guards');
  const [technicalSkills, setTechnicalSkills] = useState('');
  const [workExperience, setWorkExperience] = useState('1 - 2 Years');
  const [preferredJobLocation, setPreferredJobLocation] = useState('');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Form submission result
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  // Update category when prop changes
  React.useEffect(() => {
    if (selectedManpowerCategory) {
      setJobCategory(selectedManpowerCategory);
      setIsRegisterModalOpen(true);
      setSelectedManpowerCategory(null);
    }
  }, [selectedManpowerCategory, setSelectedManpowerCategory]);

  // 15 Job Categories with icons and descriptions
  const jobCategories = [
    { id: '1', title: 'Security Guards', icon: Shield, telugu: 'సెక్యూరిటీ గార్డులు', color: 'from-blue-600 to-indigo-700', desc: 'Armed & unarmed guards, shift supervisors, CCTV operators' },
    { id: '2', title: 'Housekeeping Staff', icon: Sparkles, telugu: 'హౌస్ కీపింగ్ సిబ్బంది', color: 'from-teal-600 to-emerald-700', desc: 'Commercial cleaning, hospitality, and office maintenance' },
    { id: '3', title: 'Carpenters', icon: Hammer, telugu: 'వడ్రంగులు (కార్పెంటర్లు)', color: 'from-amber-600 to-orange-700', desc: 'Furniture craftsmanship, wood framing, and interior woodwork' },
    { id: '4', title: 'Building Centering Workers', icon: Building2, telugu: 'భవన సెంటరింగ్ కార్మికులు', color: 'from-slate-700 to-slate-900', desc: 'Shuttering, centering steel framework, and slab casting' },
    { id: '5', title: 'Masons', icon: Building2, telugu: 'మేస్త్రీలు / తాపీ పనివారు', color: 'from-stone-600 to-stone-800', desc: 'Brickwork, plastering, stone laying, and civil construction' },
    { id: '6', title: 'Electricians', icon: Zap, telugu: 'ఎలక్ట్రీషియన్లు', color: 'from-yellow-500 to-amber-600', desc: 'Domestic, commercial, and industrial wiring & substations' },
    { id: '7', title: 'TV Mechanics', icon: Tv, telugu: 'టీవీ మెకానిక్స్', color: 'from-indigo-600 to-purple-700', desc: 'LED/LCD repair, circuit servicing, and display troubleshooting' },
    { id: '8', title: 'Plumbers', icon: Droplet, telugu: 'ప్లంబర్లు', color: 'from-cyan-600 to-blue-700', desc: 'Sanitary fitting, pipeline laying, motor pump installation' },
    { id: '9', title: 'Welders', icon: Flame, telugu: 'వెల్డర్లు', color: 'from-red-600 to-rose-700', desc: 'Arc, MIG, TIG welding, structural fabrication, and gas cutting' },
    { id: '10', title: 'AC Mechanics', icon: Wind, telugu: 'ఏసీ మెకానిక్స్', color: 'from-sky-600 to-cyan-700', desc: 'HVAC installation, gas charging, duct cleaning, and chillers' },
    { id: '11', title: 'Painters', icon: Paintbrush, telugu: 'పెయింటర్లు', color: 'from-pink-600 to-rose-700', desc: 'Interior emulsion, exterior weatherproof, and texture coating' },
    { id: '12', title: 'Ceiling Designers', icon: LayoutTemplate, telugu: 'సీలింగ్ డిజైనర్లు', color: 'from-violet-600 to-purple-800', desc: 'POP, Gypsum modern false ceiling architecture and LED coving' },
    { id: '13', title: 'Ceiling Workers', icon: Layers, telugu: 'సీలింగ్ వర్కర్లు', color: 'from-purple-600 to-indigo-800', desc: 'Grid board fixing, sheet screwing, joint taping, and finishing' },
    { id: '14', title: 'Other Skilled and Unskilled Workers', icon: Users, telugu: 'ఇతర నైపుణ్యం కలిగిన / నైపుణ్యం లేని కార్మికులు', color: 'from-emerald-600 to-teal-800', desc: 'Helpers, warehouse loaders, packaging staff, and factory labour' },
    { id: '15', title: 'Degree and Postgraduate Qualified Candidates', icon: GraduationCap, telugu: 'డిగ్రీ & పీజీ అర్హత గల అభ్యర్థులు', color: 'from-blue-700 to-blue-950', desc: 'Graduates, Postgraduates, MBA, B.Tech, Accountants, and HR Executives' }
  ];

  // Supported languages list
  const supportedLanguages = [
    { code: 'en', label: 'English' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml', label: 'മലയാളം (Malayalam)' },
    { code: 'mr', label: 'मराठी (Marathi)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
    { code: 'ur', label: 'اردو (Urdu)' },
    { code: 'as', label: 'অসমীয়া (Assamese)' }
  ];

  const handleOpenApplyModal = (catTitle?: string, vacancy?: ManpowerVacancy) => {
    if (catTitle) {
      setJobCategory(catTitle);
    }
    if (vacancy) {
      setSelectedVacancyForApply(vacancy);
      setJobCategory(vacancy.jobCategory);
      setPreferredJobLocation(`${vacancy.district}, ${vacancy.state}`);
    } else {
      setSelectedVacancyForApply(null);
    }
    setSubmittedAppId(null);
    setFormError('');
    setIsRegisterModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeName(file.name);
    }
  };

  const handleFormReset = () => {
    setFullName('');
    setMobileNumber('');
    setWhatsappNumber('');
    setEmailAddress('');
    setAge('');
    setGender('Male');
    setStateName('Andhra Pradesh');
    setDistrict('');
    setMandalTaluk('');
    setVillageCity('');
    setEducationalQualification('');
    setJobCategory('Security Guards');
    setTechnicalSkills('');
    setWorkExperience('1 - 2 Years');
    setPreferredJobLocation('');
    setExpectedSalary('');
    setResumeName('');
    setPhotoName('');
    setPhotoUrl('');
    setFormError('');
    setSubmittedAppId(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter candidate Full Name.');
      return;
    }
    if (!mobileNumber.trim() || mobileNumber.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!age || Number(age) < 18 || Number(age) > 65) {
      setFormError('Applicant must be between 18 and 65 years of age.');
      return;
    }
    if (!district.trim() || !villageCity.trim()) {
      setFormError('Please provide complete District and Village / City location.');
      return;
    }
    if (!educationalQualification.trim()) {
      setFormError('Please select or specify Educational Qualification.');
      return;
    }

    setIsSubmitting(true);

    try {
      const generatedId = submitManpowerApplication({
        fullName,
        mobileNumber,
        whatsappNumber: whatsappNumber || mobileNumber,
        emailAddress: emailAddress || '',
        age,
        gender,
        state: stateName,
        district,
        mandalTaluk: mandalTaluk || district,
        villageCity,
        educationalQualification,
        jobCategory,
        technicalSkills: technicalSkills || 'General Trade Competency',
        workExperience,
        preferredJobLocation: preferredJobLocation || `${district}, ${stateName}`,
        expectedSalary,
        resumeName,
        photoUrl,
        photoName,
        matchedVacancyId: selectedVacancyForApply?.id
      });

      setSubmittedAppId(generatedId);
    } catch (err) {
      setFormError('An error occurred while saving your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusSearchError('');
    setSearchedApp(null);

    const term = searchAppId.trim().toUpperCase();
    const mobile = searchMobile.trim().replace(/\D/g, '');

    const found = manpowerApplications.find((app) => {
      const matchesId = term ? app.applicationId.toUpperCase() === term || app.id === term : false;
      const matchesMob = mobile ? app.mobileNumber.replace(/\D/g, '').includes(mobile) : false;

      if (term && mobile) return matchesId && matchesMob;
      if (term) return matchesId;
      if (mobile) return matchesMob;
      return false;
    });

    if (found) {
      setSearchedApp(found);
    } else {
      setStatusSearchError('No matching application found. Please check your Application ID and registered mobile number.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* 1. TOP CONTROL BAR: Language Selection & Quick Actions */}
      <div className="bg-slate-900 text-white border-b border-slate-800 py-3 px-4 sm:px-6 sticky top-16 sm:top-20 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🛡️</span>
            <span className="font-bold text-xs sm:text-sm text-amber-300 uppercase tracking-wider">
              KOTA MANPOWER & SECURITY SERVICES
            </span>
            <span className="hidden md:inline text-slate-400 text-xs">· Pan-India Recruitment Initiative</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="text-slate-400">🌐</span>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-hidden cursor-pointer"
                title="Select Language"
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Status Button */}
            <button
              onClick={() => setIsStatusModalOpen(true)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center gap-1 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span>Track Application</span>
            </button>

            {/* Prominent Apply Now Button */}
            <button
              onClick={() => handleOpenApplyModal()}
              className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black rounded-xl shadow-md transition transform hover:scale-105 flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>APPLY NOW</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. HERO SECTION WITH HIGH-FIDELITY MANPOWER BACKGROUND */}
      <section className="relative text-white py-12 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-950">
        <div className="absolute inset-0 z-0 opacity-35 mix-blend-luminosity">
          <img
            src="/assets/aistudio/man_powar_cfbaf194.jpeg"
            alt="Kota Manpower & Security Services Workforce"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-blue-950/70" />
        </div>

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>KOTA GROUP INDIA · NATIONAL EMPLOYMENT CONSULTANCY INITIATIVE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight font-serif-title">
            KOTA MANPOWER AND SECURITY SERVICES
          </h1>

          <div className="text-lg sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200">
            Employment Opportunities for Everyone – Your Employment Is Our Mission.
          </div>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl mx-auto">
            We act as a bridge between job seekers and reputed companies. Our responsibility is to connect eligible candidates with suitable employment opportunities across all Indian states and industries.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <button
              onClick={() => handleOpenApplyModal()}
              className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-xl transition transform hover:scale-105 cursor-pointer uppercase tracking-wider flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>APPLY FOR EMPLOYMENT NOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsStatusModalOpen(true)}
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 backdrop-blur-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4 text-amber-300" />
              <span>Check Application Status</span>
            </button>

            <a
              href="#vacancies"
              className="px-6 py-3.5 bg-blue-600/80 hover:bg-blue-600 text-white font-bold text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>View Latest Vacancies ({manpowerVacancies.filter(v => v.isActive).length})</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. SECTION 7: 100% FREE SERVICES PROMINENT NOTICE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20">
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-2xl p-5 sm:p-6 text-white shadow-xl border border-emerald-400 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white text-emerald-700 flex items-center justify-center font-black text-2xl shrink-0 shadow-md">
              ✓
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest bg-emerald-800 text-emerald-200 px-2.5 py-0.5 rounded-full inline-block mb-1">
                IMPORTANT OFFICIAL MANDATE
              </span>
              <h3 className="text-lg sm:text-xl font-black font-serif-title leading-tight">
                100% FREE REGISTRATION AND JOB SEARCH SERVICES
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 leading-relaxed">
                Kota Manpower and Security Services provides free candidate registration and job-search assistance as part of the vision and mission of Kota Education and Charitable Trust. <strong>No registration fee or consultancy fee will be collected from candidates for these services.</strong>
              </p>
            </div>
          </div>
          <button
            onClick={() => handleOpenApplyModal()}
            className="shrink-0 px-6 py-3 bg-slate-950 hover:bg-slate-900 text-amber-300 text-xs font-black rounded-xl shadow-md uppercase tracking-wider transition cursor-pointer"
          >
            Register Free
          </button>
        </div>
      </div>

      {/* 4. MAIN INTRODUCTION & INCLUSIVE POLICY */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Recruitment Consultancy Initiative
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title mt-1">
              Connecting India's Workforce With Verified Employment
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="p-5 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-2">
              <div className="font-bold text-blue-900 text-base flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>Zero Discrimination Policy</span>
              </div>
              <p>
                People from all castes, religions, communities, and regions are welcome to apply without discrimination. We treat every job seeker with dignity and respect.
              </p>
            </div>

            <div className="p-5 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-2">
              <div className="font-bold text-purple-900 text-base flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-600" />
                <span>Degree & PG Candidates Welcome</span>
              </div>
              <p>
                Candidates from Degree to Postgraduate (PG) qualifications are welcome. We make active efforts to identify suitable employment opportunities according to educational qualifications, experience, and skills.
              </p>
            </div>

            <div className="p-5 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-2">
              <div className="font-bold text-amber-900 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <span>Daily Recruitment Updates</span>
              </div>
              <p>
                We strive to provide daily updates about available vacancies, interview schedules, and company recruitment drives across all states and districts of India.
              </p>
            </div>
          </div>
        </div>

        {/* 5. SECTION 3: 15 ATTRACTIVE JOB CATEGORY CARDS */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Diverse Employment Opportunities
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title mt-1">
                Explore Job Categories (15 Distinct Sectors)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Click Apply Now on your trade category to register directly with central recruitment.
              </p>
            </div>

            <button
              onClick={() => handleOpenApplyModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs transition self-start sm:self-auto cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              <span>General Job Registration</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:border-blue-400"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center font-bold shadow-sm`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        #{cat.id}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-700 transition">
                        {cat.title}
                      </h3>
                      <div className="text-xs font-medium text-amber-700 mt-0.5">
                        {cat.telugu}
                      </div>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        {cat.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active Openings
                    </span>
                    <button
                      onClick={() => handleOpenApplyModal(cat.title)}
                      className="px-3 py-1.5 bg-slate-900 group-hover:bg-blue-600 text-white text-xs font-bold rounded-lg transition shadow-xs flex items-center gap-1 cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. SECTION 6: LIVE VACANCIES LISTING */}
        <div id="vacancies" className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Corporate Hiring Desk
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title mt-1">
                Active Job Vacancies Across India
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Verified recruitment drives from partner corporations and industrial projects.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
                {manpowerVacancies.filter((v) => v.isActive).length} Open Drives
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {manpowerVacancies.filter(v => v.isActive).map((vac) => (
              <div
                key={vac.id}
                className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                      {vac.jobCategory}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      {vac.numberOfVacancies} Vacancies
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-500 font-medium">
                      Deadline: {vac.applicationDeadline}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{vac.jobPosition}</h3>
                  <div className="text-xs font-semibold text-slate-700">{vac.companyName}</div>

                  <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                    {vac.jobDescription}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {vac.district}, {vac.state}
                    </span>
                    <span className="flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                      {vac.requiredQualification}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 w-full md:w-auto">
                  <button
                    onClick={() => handleOpenApplyModal(vac.jobCategory, vac)}
                    className="w-full md:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
                  >
                    Apply for this Job →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. SECTION 8 & 9: FOUNDER'S VISION & MISSION STATEMENT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Founder's Vision */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black uppercase tracking-wider border border-amber-400/30">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>SECTION 8 · INSTITUTIONAL VISION</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-serif-title text-white">
              OUR FOUNDER'S VISION – EMPLOYMENT FOR EVERYONE
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Kota Education and Charitable Trust was established with the vision of improving the living conditions of economically disadvantaged people, supporting unemployed youth, and promoting rural development.
            </p>

            <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-amber-400 text-sm">Founder: Sri Kota Narasimha Murthy</div>
              <p>• The Trust has developed eight major rural development project initiatives.</p>
              <p>• In 2014, the Trust initiated a Mini Departmental Store self-employment programme with the objective of creating livelihood opportunities, expanding activities towards 18 states in India.</p>
              <p>• The Trust also developed plans for Skill Development Centres at Mandal and Taluk levels, providing vocational training and promoting self-employment and manufacturing opportunities.</p>
              <p>• Continuing this vision, <strong>Kota Manpower and Security Services</strong> has been initiated to connect unemployed candidates with employment opportunities in private companies, industries, and other sectors throughout India.</p>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-blue-900 shadow-md space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-400/20 text-blue-300 text-xs font-black uppercase tracking-wider border border-blue-400/30">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>SECTION 9 · CORE MISSION PILLARS</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black font-serif-title text-white">
                Guiding Mission Statement
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Employment opportunities for every eligible person.</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Equal opportunities without discrimination.</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Support for educated and uneducated job seekers.</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Connecting skilled workers with suitable employers.</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Supporting economically disadvantaged families.</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Promoting self-employment and financial independence.</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-400/30 rounded-2xl text-center">
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider block">OUR SOLEMN VISION</span>
              <p className="text-sm sm:text-base font-bold text-amber-200 mt-1 font-serif-title">
                “Every unemployed person deserves an opportunity. Every family deserves a dignified life.”
              </p>
            </div>
          </div>
        </div>

        {/* 8. BOTTOM PROMINENT APPLY NOW BAR */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 rounded-3xl p-6 sm:p-10 text-slate-950 shadow-xl border-2 border-amber-300 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs font-black uppercase tracking-wider text-slate-900/80">
              NATIONAL CANDIDATE ENROLMENT
            </span>
            <h3 className="text-2xl sm:text-3xl font-black font-serif-title">
              Ready to Secure Your Employment?
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-900">
              Free registration, transparent placement, and direct interview scheduling.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleOpenApplyModal()}
              className="px-8 py-4 bg-slate-950 hover:bg-slate-900 text-amber-300 font-black text-sm rounded-2xl shadow-xl transition transform hover:scale-105 cursor-pointer uppercase tracking-wider flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4 text-amber-400" />
              <span>APPLY NOW FOR EMPLOYMENT</span>
            </button>
            <button
              onClick={() => setIsStatusModalOpen(true)}
              className="px-6 py-4 bg-white/80 hover:bg-white text-slate-950 font-black text-xs rounded-2xl shadow-md transition cursor-pointer"
            >
              Track Status
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          REGISTRATION MODAL (SECTION 4: 18-FIELD APPLICATION FORM)
          ========================================================================= */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  KOTA MANPOWER & SECURITY SERVICES · JOB REGISTRATION
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-serif-title mt-1">
                  Candidate Employment Registration Form
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  100% Free Registration · Direct placement assistance across India
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRegisterModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* CONFIRMATION SCREEN (When Form is Submitted) */}
            {submittedAppId ? (
              <div className="p-6 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                  <span className="text-xs uppercase font-bold tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    REGISTRATION CONFIRMED
                  </span>
                  <h4 className="text-2xl font-bold text-slate-900 font-serif-title">
                    Thank You, {fullName}!
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Your job application for <strong>{jobCategory}</strong> has been registered in the Kota Manpower and Security Services central database.
                  </p>
                </div>

                {/* Unique Application ID Box */}
                <div className="p-5 bg-slate-50 border-2 border-blue-200 rounded-2xl max-w-sm mx-auto shadow-sm">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Your Unique Application ID
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-blue-700 mt-1">
                    {submittedAppId}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(submittedAppId);
                        setCopiedId(true);
                        setTimeout(() => setCopiedId(false), 2500);
                      }}
                      className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition flex items-center gap-1 shadow-2xs"
                    >
                      <Copy className="w-3.5 h-3.5 text-blue-600" />
                      <span>{copiedId ? 'Copied!' : 'Copy ID'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition flex items-center gap-1 shadow-2xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-600" />
                      <span>Print Slip</span>
                    </button>
                  </div>
                </div>

                {/* What Happens Next info */}
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900 text-left max-w-md mx-auto space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-blue-950">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Application Processing & Updates:</span>
                  </div>
                  <p>1. Our placement cell will verify your trade skills and qualification.</p>
                  <p>2. We will match your profile with companies hiring in {preferredJobLocation || district}.</p>
                  <p>3. Interview schedules will be notified to your WhatsApp ({whatsappNumber || mobileNumber}) and registered mobile number.</p>
                  <p>4. You can track real-time progress using your Application ID at any time.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleFormReset}
                    className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Submit Another Candidate
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegisterModalOpen(false)}
                    className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            ) : (
              /* FORM FIELDS */
              <form onSubmit={handleFormSubmit} className="space-y-6">
                {formError && (
                  <div className="p-3 bg-red-50 border-l-4 border-red-600 rounded-r-xl text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* SECTION 1: PERSONAL PARTICULARS */}
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
                    1. Candidate Personal Particulars
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        1. Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="As per Aadhaar or official records"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        2. Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        3. WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="For interview alerts & updates"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        4. Email Address
                      </label>
                      <input
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        placeholder="candidate@gmail.com"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        5. Age <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="18"
                        max="65"
                        required
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g. 25"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        6. Gender <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: GEOGRAPHIC RESIDENCE */}
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
                    2. Residential Location & Domicile
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        7. State <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        {INDIAN_STATES.map((s) => (
                          <option key={s.code} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        8. District <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="District name"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        9. Mandal / Taluk <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={mandalTaluk}
                        onChange={(e) => setMandalTaluk(e.target.value)}
                        placeholder="Mandal / Taluk"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        10. Village / City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={villageCity}
                        onChange={(e) => setVillageCity(e.target.value)}
                        placeholder="Village or Town"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 3: QUALIFICATION & TRADE SKILLS */}
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
                    3. Qualification, Trade & Work Experience
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        11. Educational Qualification <span className="text-red-500">*</span>
                      </label>
                      <select
                        required
                        value={educationalQualification}
                        onChange={(e) => setEducationalQualification(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">-- Select Qualification --</option>
                        <option value="No Formal Schooling / Literate">No Formal Schooling / Literate</option>
                        <option value="Below 10th Standard">Below 10th Standard</option>
                        <option value="10th Class (SSC)">10th Class (SSC)</option>
                        <option value="Intermediate / 12th Pass">Intermediate / 12th Pass</option>
                        <option value="ITI / Trade Certificate">ITI / Trade Certificate (2 Years)</option>
                        <option value="Polytechnic Diploma">Polytechnic Diploma (3 Years)</option>
                        <option value="Graduate (B.A / B.Com / B.Sc / B.Tech / BBA)">Graduate (B.A / B.Com / B.Sc / B.Tech / BBA)</option>
                        <option value="Postgraduate (M.A / M.Com / M.Sc / MBA / MCA)">Postgraduate (M.A / M.Com / M.Sc / MBA / MCA)</option>
                        <option value="Other Higher Technical Qualification">Other Higher Technical Qualification</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        12. Job Category (15 Categories) <span className="text-red-500">*</span>
                      </label>
                      <select
                        required
                        value={jobCategory}
                        onChange={(e) => setJobCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white font-semibold"
                      >
                        {jobCategories.map((c) => (
                          <option key={c.id} value={c.title}>
                            {c.id}. {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        13. Technical Skills
                      </label>
                      <input
                        type="text"
                        value={technicalSkills}
                        onChange={(e) => setTechnicalSkills(e.target.value)}
                        placeholder="e.g. CCTV monitoring, 3-Phase wiring, AutoCAD, Tally"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        14. Work Experience <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={workExperience}
                        onChange={(e) => setWorkExperience(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="Fresher (No Prior Experience)">Fresher (No Prior Experience)</option>
                        <option value="Less than 1 Year">Less than 1 Year</option>
                        <option value="1 - 2 Years">1 - 2 Years</option>
                        <option value="3 - 5 Years">3 - 5 Years</option>
                        <option value="5 - 10 Years">5 - 10 Years</option>
                        <option value="10+ Years Expert">10+ Years Senior Expert</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        15. Preferred Job Location <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={preferredJobLocation}
                        onChange={(e) => setPreferredJobLocation(e.target.value)}
                        placeholder="e.g. Home District, State Capital, Any Indian State"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 4: OPTIONAL UPLOADS */}
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
                    4. Photograph & Resume Uploads (Optional)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 border border-dashed rounded-xl bg-slate-50 text-center">
                      <span className="font-bold text-slate-700 block mb-1">17. Upload Resume (Optional)</span>
                      <p className="text-[11px] text-slate-400 mb-2">PDF, DOC, DOCX or image</p>
                      {resumeName ? (
                        <span className="text-emerald-700 font-semibold block text-xs">✓ {resumeName}</span>
                      ) : (
                        <label className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold cursor-pointer inline-block hover:bg-blue-500">
                          Choose Resume
                          <input type="file" accept=".pdf,.doc,.docx,image/*" onChange={handleResumeUpload} className="hidden" />
                        </label>
                      )}
                    </div>

                    <div className="p-3 border border-dashed rounded-xl bg-slate-50 text-center">
                      <span className="font-bold text-slate-700 block mb-1">18. Upload Photograph (Optional)</span>
                      <p className="text-[11px] text-slate-400 mb-2">Passport size photo</p>
                      {photoName ? (
                        <span className="text-emerald-700 font-semibold block text-xs">✓ {photoName}</span>
                      ) : (
                        <label className="px-3 py-1.5 bg-slate-800 text-white rounded-lg text-xs font-bold cursor-pointer inline-block hover:bg-slate-700">
                          Choose Photo
                          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* MODAL ACTION BUTTONS */}
                <div className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setIsRegisterModalOpen(false)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    BACK
                  </button>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={handleFormReset}
                      className="flex-1 sm:flex-none px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>RESET</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 sm:flex-none px-8 py-2.5 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 hover:from-blue-600 hover:to-indigo-800 text-white font-black text-xs rounded-xl shadow-lg transition transform hover:scale-102 cursor-pointer uppercase tracking-wider disabled:opacity-50"
                    >
                      {isSubmitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          APPLICATION STATUS CHECK MODAL (TRACK DESK)
          ========================================================================= */}
      {isStatusModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  APPLICANT SELF-SERVICE DESK
                </span>
                <h3 className="text-xl font-black text-slate-900 font-serif-title mt-1">
                  Check Job Application Status
                </h3>
              </div>
              <button onClick={() => setIsStatusModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Application ID (e.g. KOTA-JOB-2026-XXXX)
                </label>
                <input
                  type="text"
                  value={searchAppId}
                  onChange={(e) => setSearchAppId(e.target.value)}
                  placeholder="Enter Application ID"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Or Registered Mobile Number
                </label>
                <input
                  type="tel"
                  value={searchMobile}
                  onChange={(e) => setSearchMobile(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {statusSearchError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-medium border border-red-200">
                  {statusSearchError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Track Status Now
              </button>
            </form>

            {/* Result Display */}
            {searchedApp && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-mono font-bold text-blue-700">{searchedApp.applicationId}</span>
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {searchedApp.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <div>Candidate: <strong>{searchedApp.fullName}</strong></div>
                  <div>Trade: <strong>{searchedApp.jobCategory}</strong></div>
                  <div>Location: {searchedApp.district}, {searchedApp.state}</div>
                  <div>Applied on: {searchedApp.appliedAt}</div>
                  {searchedApp.interviewDate && (
                    <div className="p-2 bg-emerald-50 text-emerald-900 rounded-lg font-semibold mt-2">
                      🗓️ Interview Scheduled: {searchedApp.interviewDate}
                      {searchedApp.interviewVenue && <div className="text-[11px] font-normal">Venue: {searchedApp.interviewVenue}</div>}
                    </div>
                  )}
                  {searchedApp.adminNotes && (
                    <div className="p-2 bg-blue-50 text-blue-800 rounded-lg text-[11px] mt-1">
                      <strong>Status Update:</strong> {searchedApp.adminNotes}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
