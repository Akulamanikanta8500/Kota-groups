import React, { useState } from 'react';
import {
  SubCompanyConfig,
  VGSSchoolStaffPosition,
  VGSApplicationStatus
} from '../../../types';
import { useApp } from '../../../context/AppContext';
import { maskPhoneDisplay } from '../../../utils/privacyMask';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';
import {
  GraduationCap,
  BookOpen,
  HeartHandshake,
  HeartPulse,
  Brain,
  ShieldCheck,
  CheckCircle,
  Search,
  Sparkles,
  MapPin,
  Calendar,
  Phone,
  Mail,
  UserCheck,
  Award,
  Users,
  Compass,
  ArrowRight,
  School,
  FileText,
  AlertCircle
} from 'lucide-react';

interface Props {
  company: SubCompanyConfig;
}

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' }
];

const STAFF_POSITIONS: VGSSchoolStaffPosition[] = [
  'School Principal',
  'Vice Principal',
  'Academic Coordinator',
  'School Administrator',
  'Accountant',
  'Office Assistant',
  'Receptionist',
  'Computer Operator',
  'Librarian',
  'Laboratory Assistant',
  'School Counsellor',
  'Nurse / Healthcare Staff',
  'Transport Coordinator',
  'Driver',
  'Security Staff',
  'Housekeeping Staff',
  'Other School Support Staff'
];

export const VictoriaGlobalSchoolFullSection: React.FC<Props> = ({ company }) => {
  const {
    vgsTeacherApplications,
    vgsStaffApplications,
    vgsSchoolProposals,
    submitVGSTeacherApplication,
    submitVGSStaffApplication,
    selectedGeography
  } = useApp();

  React.useEffect(() => {
    if (selectedGeography.state) {
      setTPrefState(selectedGeography.state);
      setSState(selectedGeography.state);
      if (selectedGeography.parliamentaryConstituency) {
        setTPrefDistrict(selectedGeography.parliamentaryConstituency);
        setSDistrict(selectedGeography.parliamentaryConstituency);
      }
      if (selectedGeography.taluka || selectedGeography.assemblyConstituency) {
        setTPrefMandal(selectedGeography.taluka || selectedGeography.assemblyConstituency);
        setSMandal(selectedGeography.taluka || selectedGeography.assemblyConstituency);
      }
    }
  }, [selectedGeography]);

  const [selectedLang, setSelectedLang] = useState('en');
  const [activeTab, setActiveTab] = useState<'about' | 'teacher_form' | 'staff_form' | 'tracker' | 'plan' | 'philosophy' | 'wellness' | 'grow'>('about');

  React.useEffect(() => {
    const handler = (e: any) => {
      if (e.detail) {
        if (e.detail === 'registrations' || e.detail === 'register' || e.detail === 'apply' || e.detail === 'teacher_form') {
          setActiveTab('teacher_form');
        } else if (e.detail === 'staff_form') {
          setActiveTab('staff_form');
        } else if (['about', 'tracker', 'plan', 'philosophy', 'wellness', 'grow'].includes(e.detail)) {
          setActiveTab(e.detail);
        }
      }
    };
    window.addEventListener('SWITCH_PORTAL_TAB', handler);
    return () => window.removeEventListener('SWITCH_PORTAL_TAB', handler);
  }, []);

  // Teacher Form State
  const [tFullName, setTFullName] = useState('');
  const [tGuardianName, setTGuardianName] = useState('');
  const [tMobile, setTMobile] = useState('');
  const [tWhatsapp, setTWhatsapp] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tDob, setTDob] = useState('');
  const [tGender, setTGender] = useState('Female');
  const [tAddress, setTAddress] = useState('');
  const [tState, setTState] = useState('Andhra Pradesh');
  const [tDistrict, setTDistrict] = useState('Prakasam');
  const [tMandal, setTMandal] = useState('');
  const [tGramPanchayat, setTGramPanchayat] = useState('');
  const [tVillage, setTVillage] = useState('');
  const [tHighestQual, setTHighestQual] = useState('B.Sc, B.Ed');
  const [tDegreeDetails, setTDegreeDetails] = useState('');
  const [tTeacherTraining, setTTeacherTraining] = useState('B.Ed');
  const [tCertificates, setTCertificates] = useState('');
  const [tYearCompletion, setTYearCompletion] = useState('2022');
  const [tInstitution, setTInstitution] = useState('');
  const [tTotalExp, setTTotalExp] = useState('3 Years');
  const [tPrevSchool, setTPrevSchool] = useState('');
  const [tSubjectsHandled, setTSubjectsHandled] = useState('Primary English, Mathematics & Environmental Science');
  const [tEnglishSkills, setTEnglishSkills] = useState<'Basic' | 'Good' | 'Fluent' | 'Expert'>('Fluent');
  const [tNurseryExp, setTNurseryExp] = useState<'Yes' | 'No'>('Yes');
  const [tPrimaryExp, setTPrimaryExp] = useState<'Yes' | 'No'>('Yes');
  const [tPrefState, setTPrefState] = useState('Andhra Pradesh');
  const [tPrefDistrict, setTPrefDistrict] = useState('Prakasam');
  const [tPrefMandal, setTPrefMandal] = useState('');
  const [tPrefGP, setTPrefGP] = useState('');
  const [tPrefLocation, setTPrefLocation] = useState('Native Mandal Gram Panchayat');
  const [tPrefClasses, setTPrefClasses] = useState('Nursery to Class 1');
  const [tExpectedSalary] = useState('');
  const [tAvailability, setTAvailability] = useState('Academic Year 2027 Planning');
  const [tResumeNote, setTResumeNote] = useState('Uploaded Credentials Verified');
  const [tManagementInterest, setTManagementInterest] = useState<'Yes' | 'No'>('Yes');
  const [tDeclaration, setTDeclaration] = useState(true);

  // Staff Form State
  const [sPosition, setSPosition] = useState<VGSSchoolStaffPosition>('School Administrator');
  const [sFullName, setSFullName] = useState('');
  const [sGuardianName, setSGuardianName] = useState('');
  const [sMobile, setSMobile] = useState('');
  const [sWhatsapp, setSWhatsapp] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sDob, setSDob] = useState('');
  const [sGender, setSGender] = useState('Male');
  const [sAddress, setSAddress] = useState('');
  const [sState, setSState] = useState('Andhra Pradesh');
  const [sDistrict, setSDistrict] = useState('');
  const [sMandal, setSMandal] = useState('');
  const [sGP, setSGP] = useState('');
  const [sHighestQual, setSHighestQual] = useState('Any Graduate / Post Graduate');
  const [sExperience, setSExperience] = useState('3 Years in Rural Institutions');
  const [sPrevOrg, setSPrevOrg] = useState('');
  const [sPrefLocation, setSPrefLocation] = useState('Local Gram Panchayat School');
  const [sExpectedSalary] = useState('');
  const [sAvailability, setSAvailability] = useState('Immediate / Academic Year 2027');
  const [sDeclaration, setSDeclaration] = useState(true);

  // Submission Confirmations
  const [generatedTeacherAppId, setGeneratedTeacherAppId] = useState<string | null>(null);
  const [generatedStaffAppId, setGeneratedStaffAppId] = useState<string | null>(null);

  // Tracker State
  const [trackQuery, setTrackQuery] = useState('');
  const [searchedRecord, setSearchedRecord] = useState<any | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tDeclaration) {
      alert('Please accept the applicant declaration.');
      return;
    }

    const appId = submitVGSTeacherApplication({
      fullName: tFullName,
      guardianName: tGuardianName,
      mobileNumber: tMobile,
      whatsappNumber: tWhatsapp,
      emailAddress: tEmail,
      dateOfBirth: tDob,
      gender: tGender,
      fullAddress: tAddress,
      state: tState,
      district: tDistrict,
      mandalTaluk: tMandal || tDistrict,
      gramPanchayat: tGramPanchayat,
      village: tVillage,
      highestQualification: tHighestQual,
      degreeDetails: tDegreeDetails,
      teacherTrainingQualification: tTeacherTraining,
      relevantCertificates: tCertificates || undefined,
      yearOfCompletion: tYearCompletion,
      institutionName: tInstitution,
      totalExperience: tTotalExp,
      previousSchoolName: tPrevSchool,
      subjectsClassesHandled: tSubjectsHandled,
      englishCommunicationSkills: tEnglishSkills,
      nurseryTeachingExperience: tNurseryExp,
      primaryTeachingExperience: tPrimaryExp,
      preferredState: tPrefState,
      preferredDistrict: tPrefDistrict,
      preferredMandal: tPrefMandal || tPrefDistrict,
      preferredGramPanchayat: tPrefGP,
      preferredSchoolLocation: tPrefLocation,
      preferredTeachingClasses: tPrefClasses,
      expectedSalary: tExpectedSalary,
      availabilityToJoin: tAvailability,
      resumeUrl: tResumeNote,
      managementParticipationInterest: tManagementInterest,
      declarationAccepted: tDeclaration
    });

    setGeneratedTeacherAppId(appId);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sDeclaration) {
      alert('Please accept the applicant declaration.');
      return;
    }

    const appId = submitVGSStaffApplication({
      position: sPosition,
      fullName: sFullName,
      guardianName: sGuardianName,
      mobileNumber: sMobile,
      whatsappNumber: sWhatsapp,
      emailAddress: sEmail,
      dateOfBirth: sDob,
      gender: sGender,
      fullAddress: sAddress,
      state: sState,
      district: sDistrict,
      mandalTaluk: sMandal || sDistrict,
      gramPanchayat: sGP,
      highestQualification: sHighestQual,
      relevantExperience: sExperience,
      previousOrganization: sPrevOrg || undefined,
      preferredLocation: sPrefLocation,
      expectedSalary: sExpectedSalary,
      availabilityToJoin: sAvailability,
      declarationAccepted: sDeclaration
    });

    setGeneratedStaffAppId(appId);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const q = trackQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    if (!q) {
      setSearchedRecord(null);
      return;
    }

    const tFound = vgsTeacherApplications.find(
      (a) =>
        a.applicationId.toLowerCase() === q ||
        (qDigits.length >= 10 && a.mobileNumber.replace(/\D/g, '') === qDigits)
    );
    if (tFound) {
      setSearchedRecord({ ...tFound, roleCategory: 'Teaching Position' });
      return;
    }

    const sFound = vgsStaffApplications.find(
      (a) =>
        a.applicationId.toLowerCase() === q ||
        (qDigits.length >= 10 && a.mobileNumber.replace(/\D/g, '') === qDigits)
    );
    if (sFound) {
      setSearchedRecord({ ...sFound, roleCategory: `Staff Position (${sFound.position})` });
      return;
    }

    setSearchedRecord(null);
  };

  const statusProgressSteps: VGSApplicationStatus[] = [
    'New Application',
    'Under Verification',
    'Qualification Verified',
    'Interview Scheduled',
    'Selected',
    'Training Scheduled',
    'Training Completed',
    'Appointment Approved',
    'School Allocation',
    'Joined'
  ];

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen">
      {/* Top Bar with Language Selector */}
      <div className="bg-slate-950 border-b border-emerald-900/40 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold">
          <School className="w-4 h-4 text-emerald-400" />
          <span>VICTORIA GLOBAL SCHOOL · RURAL EDUCATION & EMPLOYMENT PROJECT</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">Select Language:</span>
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-md"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Project Advertisement & Hero Banner */}
      <div className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 border-b border-emerald-800/30 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-600/50 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Academic Year 2027–2028: Commencing Nursery to Class 1 at Gram Panchayat Level</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white font-serif-title">
              VICTORIA GLOBAL SCHOOL
            </h1>
            <p className="text-base sm:text-lg font-bold text-emerald-400">
              QUALITY ENGLISH-MEDIUM EDUCATION FOR EVERY RURAL CHILD
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              An initiative of Kota Education and Charitable Trust (KECT) guided by the vision of Founder Smt. Victoria Rani and Sri Kota Narasimha Murthy. Establishing English-medium schools in Gram Panchayats across India, saving rural children from traveling long distances to towns, while creating teaching and school support careers for educated youth.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('teacher_form')}
              className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-900/40 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>APPLY FOR TEACHING POSITION</span>
            </button>
            <button
              onClick={() => setActiveTab('staff_form')}
              className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl border border-emerald-800/40 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span>APPLY FOR SCHOOL STAFF POSITION</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto mt-8 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          <GeographicalDropdownBar variant="navbar" />
          <button
            onClick={() => setActiveTab('about')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'about'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🏫 School Vision & Highlights
          </button>
          <button
            onClick={() => setActiveTab('teacher_form')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'teacher_form'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            👩‍🏫 Apply: Teaching Position
          </button>
          <button
            onClick={() => setActiveTab('staff_form')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'staff_form'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            💼 Apply: School Staff Position
          </button>
          <button
            onClick={() => setActiveTab('tracker')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'tracker'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🔍 Live Application Tracker ({vgsTeacherApplications.length + vgsStaffApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('grow')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'grow'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🤝 Grow With Victoria Global School
          </button>
          <button
            onClick={() => setActiveTab('plan')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'plan'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            🗺️ Gram Panchayat Rollout Plan ({vgsSchoolProposals.length} GP Campuses)
          </button>
          <button
            onClick={() => setActiveTab('wellness')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              activeTab === 'wellness'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            ❤️ Health & Psychological Support
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* TAB 1: ABOUT & VISION */}
        {activeTab === 'about' && (
          <div className="space-y-10">
            {/* 2 Big Action Application Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-b from-emerald-950/70 via-slate-800 to-slate-800 border-2 border-emerald-500 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                <div className="space-y-4">
                  <div className="w-14 h-14 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                    <GraduationCap className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                      Teacher Recruitment · Academic Year 2027–2028
                    </span>
                    <h3 className="text-2xl font-black text-white mt-1">APPLY FOR TEACHING POSITION</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      Inviting energetic, passionate female and male educators with B.Ed, D.El.Ed, Montessori, or graduation in English, Mathematics, and Sciences to teach Nursery, LKG, UKG and Class 1 to 5 at Gram Panchayat level schools.
                    </p>
                  </div>
                  <ul className="text-xs text-emerald-200/90 space-y-1.5 pt-2">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Work in your native Mandal or Gram Panchayat</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Professional training &amp; support by KECT</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Opportunity to become School Management Partner</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setActiveTab('teacher_form')}
                  className="mt-6 w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>SUBMIT TEACHER REGISTRATION</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-gradient-to-b from-blue-950/70 via-slate-800 to-slate-800 border-2 border-blue-500 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                <div className="space-y-4">
                  <div className="w-14 h-14 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                      17 Positions · Non-Teaching & Administrative Staff
                    </span>
                    <h3 className="text-2xl font-black text-white mt-1">APPLY FOR SCHOOL STAFF POSITION</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      Recruiting Principals, Vice Principals, Administrators, Accountants, Librarians, Computer Operators, School Counsellors, Healthcare Nurses, Drivers, Security, and Support Staff for rural English-medium campuses.
                    </p>
                  </div>
                  <ul className="text-xs text-blue-200/90 space-y-1.5 pt-2">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>17 distinct professional and support designations</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>Dignified rural employment with health insurance</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                      <span>Transparent selection and structured onboarding</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setActiveTab('staff_form')}
                  className="mt-6 w-full py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>SUBMIT STAFF REGISTRATION</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Teaching Philosophy & Child-Centred Policy */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-700 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Pedagogical Constitution
                </span>
                <h3 className="text-2xl font-bold text-white mt-1 font-serif-title">
                  Child-Centred Education & Absolute Non-Violence
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Victoria Global School strictly enforces an atmosphere of love, encouragement, and scientific exploration.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-700/60 space-y-2">
                  <div className="text-amber-400 font-bold text-sm flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>Zero Tolerance: Corporal Punishment</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Physical punishment or verbal harassment of any student is strictly forbidden and leads to immediate disciplinary action in accordance with applicable school policy.
                  </p>
                </div>
                <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-700/60 space-y-2">
                  <div className="text-emerald-400 font-bold text-sm flex items-center gap-1.5">
                    <Brain className="w-4 h-4" />
                    <span>Experiential & Play-Way Pedagogy</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Learning is driven by storytelling, interactive models, science experiment kits, phonics labs, and rural outdoor botanical explorations rather than rote cramming.
                  </p>
                </div>
                <div className="bg-slate-900/90 p-5 rounded-xl border border-slate-700/60 space-y-2">
                  <div className="text-blue-400 font-bold text-sm flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>NEP 2020 & Global Standards</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Foundational Literacy and Numeracy (FLN) alignment, digital smart displays in every classroom, and bilingual mother-tongue bridge into fluent conversational English.
                  </p>
                </div>
              </div>
            </div>

            {/* Founder's Vision */}
            <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-800/40 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-950 border border-emerald-700 text-emerald-400 rounded-xl">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">Founder's Vision for Rural Bharat</h4>
                  <p className="text-xs text-emerald-400 font-semibold">
                    Smt. Victoria Rani & Sri Kota Narasimha Murthy · Kota Education and Charitable Trust
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                "Every child in our villages possesses boundless intelligence and potential. Yet thousands of young children are forced to travel 15 to 30 kilometers on crowded roads every morning just to reach private English-medium schools in towns. Victoria Global School brings the best world-class campus, dedicated teachers, digital tools, and comprehensive wellness right to their doorstep in their own Gram Panchayat."
              </p>
              <LeadershipVoicePlayer
                id="victoria-full-founders-vision"
                speakerName="Smt. Victoria Rani & Sri Kota Narasimha Murthy"
                speakerRole="Kota Education and Charitable Trust"
                roleTone="founder"
                variant="emerald"
                messageText="Every child in our villages possesses boundless intelligence and potential. Yet thousands of young children are forced to travel 15 to 30 kilometers on crowded roads every morning just to reach private English-medium schools in towns. Victoria Global School brings the best world-class campus, dedicated teachers, digital tools, and comprehensive wellness right to their doorstep in their own Gram Panchayat."
              />
            </div>
          </div>
        )}

        {/* TAB 2: TEACHER APPLICATION FORM */}
        {activeTab === 'teacher_form' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
                Teacher Recruitment Drive
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Apply for Teaching Position
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                Join Victoria Global School for the 2027–2028 Academic Session. Teach in your local Gram Panchayat with competitive pay, leadership mentorship, and school management participation options.
              </p>
            </div>

            {generatedTeacherAppId ? (
              <div className="bg-slate-800 border-2 border-emerald-500 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
                <div className="w-16 h-16 bg-emerald-950 border-2 border-emerald-400 rounded-full flex items-center justify-center text-emerald-300 mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white font-serif-title">
                  Teacher Application Successfully Submitted!
                </h3>
                <p className="text-xs text-slate-300">
                  Your official teacher registration application ID is:
                </p>
                <div className="bg-slate-900 py-3 px-6 rounded-xl border border-emerald-700 inline-block font-mono text-2xl font-black text-emerald-300 tracking-wider">
                  {generatedTeacherAppId}
                </div>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  The VGS Academic Committee will verify your degree credentials and reach out for interview scheduling and pedagogy demo sessions.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setTrackQuery(generatedTeacherAppId);
                      setActiveTab('tracker');
                      setGeneratedTeacherAppId(null);
                    }}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Track Teacher Application
                  </button>
                  <button
                    onClick={() => setGeneratedTeacherAppId(null)}
                    className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTeacherSubmit} className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
                {/* 1. Personal Details */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    <span>1. Personal & Contact Details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Full Name (As per Certificates) *</label>
                      <input
                        type="text"
                        required
                        value={tFullName}
                        onChange={(e) => setTFullName(e.target.value)}
                        placeholder="Applicant Full Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Father / Husband / Guardian Name *</label>
                      <input
                        type="text"
                        required
                        value={tGuardianName}
                        onChange={(e) => setTGuardianName(e.target.value)}
                        placeholder="Guardian Full Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Mobile Number (Calling) *</label>
                      <input
                        type="tel"
                        required
                        value={tMobile}
                        onChange={(e) => setTMobile(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        value={tWhatsapp}
                        onChange={(e) => setTWhatsapp(e.target.value)}
                        placeholder="WhatsApp number"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={tDob}
                        onChange={(e) => setTDob(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Gender *</label>
                      <select
                        value={tGender}
                        onChange={(e) => setTGender(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={tEmail}
                        onChange={(e) => setTEmail(e.target.value)}
                        placeholder="teacher.name@gmail.com"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Full Residential Address *</label>
                      <input
                        type="text"
                        required
                        value={tAddress}
                        onChange={(e) => setTAddress(e.target.value)}
                        placeholder="Door number, street, landmark and pincode"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">State *</label>
                      <input
                        type="text"
                        required
                        value={tState}
                        onChange={(e) => setTState(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">District *</label>
                      <input
                        type="text"
                        required
                        value={tDistrict}
                        onChange={(e) => setTDistrict(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Mandal / Taluka *</label>
                      <input
                        type="text"
                        required
                        value={tMandal}
                        onChange={(e) => setTMandal(e.target.value)}
                        placeholder="Mandal"
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Gram Panchayat *</label>
                      <input
                        type="text"
                        required
                        value={tGramPanchayat}
                        onChange={(e) => setTGramPanchayat(e.target.value)}
                        placeholder="Gram Panchayat"
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Village *</label>
                      <input
                        type="text"
                        required
                        value={tVillage}
                        onChange={(e) => setTVillage(e.target.value)}
                        placeholder="Village"
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Educational Qualifications */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>2. Educational & Pedagogical Qualifications</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Highest Degree Qualification *</label>
                      <input
                        type="text"
                        required
                        value={tHighestQual}
                        onChange={(e) => setTHighestQual(e.target.value)}
                        placeholder="e.g. M.Sc / B.Sc / B.A / M.A"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Teacher Training Qualification *</label>
                      <select
                        value={tTeacherTraining}
                        onChange={(e) => setTTeacherTraining(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      >
                        <option value="B.Ed (Bachelor of Education)">B.Ed (Bachelor of Education)</option>
                        <option value="D.El.Ed (Diploma in Elementary Ed)">D.El.Ed (Diploma in Elementary Ed)</option>
                        <option value="Montessori / Early Childhood Diploma">Montessori / Early Childhood Diploma</option>
                        <option value="TTC (Teachers Training Certificate)">TTC (Teachers Training Certificate)</option>
                        <option value="Pursuing Teacher Education">Pursuing Teacher Education</option>
                        <option value="Other Recognized Degree">Other Recognized Degree</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Year of Completion</label>
                      <input
                        type="text"
                        value={tYearCompletion}
                        onChange={(e) => setTYearCompletion(e.target.value)}
                        placeholder="e.g. 2021"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Institution & University Name *</label>
                      <input
                        type="text"
                        required
                        value={tInstitution}
                        onChange={(e) => setTInstitution(e.target.value)}
                        placeholder="Name of College / University"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Specialization / Major Subjects</label>
                      <input
                        type="text"
                        value={tDegreeDetails}
                        onChange={(e) => setTDegreeDetails(e.target.value)}
                        placeholder="e.g. Mathematics, English, Botany, Physics"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Teaching Experience */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    <span>3. Teaching Experience & Skills</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Total Teaching Experience *</label>
                      <input
                        type="text"
                        required
                        value={tTotalExp}
                        onChange={(e) => setTTotalExp(e.target.value)}
                        placeholder="e.g. 3 Years or Fresher"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">English Communication Skills *</label>
                      <select
                        value={tEnglishSkills}
                        onChange={(e) => setTEnglishSkills(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      >
                        <option value="Basic">Basic</option>
                        <option value="Good">Good</option>
                        <option value="Fluent">Fluent</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Nursery / KG Experience *</label>
                      <select
                        value={tNurseryExp}
                        onChange={(e) => setTNurseryExp(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Primary Classes Experience *</label>
                      <select
                        value={tPrimaryExp}
                        onChange={(e) => setTPrimaryExp(e.target.value as any)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Previous School / Institution Name</label>
                      <input
                        type="text"
                        value={tPrevSchool}
                        onChange={(e) => setTPrevSchool(e.target.value)}
                        placeholder="Previous School Name (If any)"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Subjects & Classes Handled</label>
                      <input
                        type="text"
                        value={tSubjectsHandled}
                        onChange={(e) => setTSubjectsHandled(e.target.value)}
                        placeholder="e.g. English, Math, EVS (Classes Nursery to 3)"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Preferred Location & Availability */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>4. Preferred Employment Location &amp; Availability</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Preferred District *</label>
                      <input
                        type="text"
                        required
                        value={tPrefDistrict}
                        onChange={(e) => setTPrefDistrict(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Preferred Mandal *</label>
                      <input
                        type="text"
                        required
                        value={tPrefMandal}
                        onChange={(e) => setTPrefMandal(e.target.value)}
                        placeholder="Mandal Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Preferred Gram Panchayat</label>
                      <input
                        type="text"
                        value={tPrefGP}
                        onChange={(e) => setTPrefGP(e.target.value)}
                        placeholder="GP Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Preferred Classes to Teach</label>
                      <input
                        type="text"
                        value={tPrefClasses}
                        onChange={(e) => setTPrefClasses(e.target.value)}
                        placeholder="Nursery, LKG, UKG or Class 1 to 5"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Availability to Join *</label>
                      <input
                        type="text"
                        required
                        value={tAvailability}
                        onChange={(e) => setTAvailability(e.target.value)}
                        placeholder="Immediate or June 2027"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Grow With Victoria Global School: Management Participation */}
                <div className="bg-slate-900/90 p-5 rounded-xl border border-emerald-700/60 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <HeartHandshake className="w-4 h-4" />
                    <span>GROW WITH VICTORIA GLOBAL SCHOOL – LEADERSHIP INITIATIVE</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Victoria Global School believes in empowering exemplary teachers as future institutional leaders. Are you interested in participating in School Management and profit-sharing agreements with Kota Education and Charitable Trust after successful performance?
                  </p>
                  <div className="flex items-center gap-6 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="managementInterest"
                        value="Yes"
                        checked={tManagementInterest === 'Yes'}
                        onChange={() => setTManagementInterest('Yes')}
                        className="text-emerald-500 focus:ring-emerald-400"
                      />
                      <span>Yes, I am interested in School Management Participation</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="radio"
                        name="managementInterest"
                        value="No"
                        checked={tManagementInterest === 'No'}
                        onChange={() => setTManagementInterest('No')}
                        className="text-emerald-500 focus:ring-emerald-400"
                      />
                      <span>No, Only Salaried Teaching Role</span>
                    </label>
                  </div>
                </div>

                {/* Declaration */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 text-xs space-y-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="teacherDecl"
                      checked={tDeclaration}
                      onChange={(e) => setTDeclaration(e.target.checked)}
                      className="mt-1 rounded text-emerald-500 focus:ring-emerald-400"
                    />
                    <label htmlFor="teacherDecl" className="text-slate-300 leading-relaxed">
                      I solemnly affirm that the information provided above is true and accurate. I pledge to abide by the non-violence and child-centred educational policy of Victoria Global School, and to nurture rural students with love, dignity, and academic excellence.
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-500 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm uppercase tracking-wider rounded-xl shadow-xl transition cursor-pointer"
                >
                  SUBMIT TEACHING POSITION REGISTRATION
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: STAFF APPLICATION FORM (17 ROLES) */}
        {activeTab === 'staff_form' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-950/80 px-3 py-1 rounded-full border border-blue-800">
                Staff & Administration Drive
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Apply for School Staff Position
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                Select your specialized role from 17 administrative, technical, healthcare, and operational positions across our Gram Panchayat school network.
              </p>
            </div>

            {generatedStaffAppId ? (
              <div className="bg-slate-800 border-2 border-blue-500 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
                <div className="w-16 h-16 bg-blue-950 border-2 border-blue-400 rounded-full flex items-center justify-center text-blue-300 mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white font-serif-title">
                  School Staff Application Successfully Registered!
                </h3>
                <p className="text-xs text-slate-300">
                  Your official staff registration application ID is:
                </p>
                <div className="bg-slate-900 py-3 px-6 rounded-xl border border-blue-700 inline-block font-mono text-2xl font-black text-blue-300 tracking-wider">
                  {generatedStaffAppId}
                </div>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  The Victoria Global School administrative board will review your application and notify you for interview and campus allocation.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setTrackQuery(generatedStaffAppId);
                      setActiveTab('tracker');
                      setGeneratedStaffAppId(null);
                    }}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Track Staff Application
                  </button>
                  <button
                    onClick={() => setGeneratedStaffAppId(null)}
                    className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStaffSubmit} className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
                {/* Role Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider">
                    Select School Staff Position * (17 Designations)
                  </label>
                  <select
                    value={sPosition}
                    onChange={(e) => setSPosition(e.target.value as VGSSchoolStaffPosition)}
                    className="w-full text-xs p-3.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold focus:border-blue-400"
                  >
                    {STAFF_POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Personal Information */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">
                    Applicant Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={sFullName}
                        onChange={(e) => setSFullName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Father / Husband / Guardian Name *</label>
                      <input
                        type="text"
                        required
                        value={sGuardianName}
                        onChange={(e) => setSGuardianName(e.target.value)}
                        placeholder="Guardian Name"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={sMobile}
                        onChange={(e) => setSMobile(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        value={sWhatsapp}
                        onChange={(e) => setSWhatsapp(e.target.value)}
                        placeholder="WhatsApp number"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={sDob}
                        onChange={(e) => setSDob(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Gender *</label>
                      <select
                        value={sGender}
                        onChange={(e) => setSGender(e.target.value)}
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={sEmail}
                        onChange={(e) => setSEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Full Address *</label>
                      <input
                        type="text"
                        required
                        value={sAddress}
                        onChange={(e) => setSAddress(e.target.value)}
                        placeholder="Door number, village, mandal, district"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Qualifications & Experience */}
                <div className="space-y-4 pt-2 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">
                    Qualifications & Relevant Experience
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Highest Qualification *</label>
                      <input
                        type="text"
                        required
                        value={sHighestQual}
                        onChange={(e) => setSHighestQual(e.target.value)}
                        placeholder="e.g. MBA / B.Com / B.Sc Nursing / ITI / 10th"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Relevant Experience *</label>
                      <input
                        type="text"
                        required
                        value={sExperience}
                        onChange={(e) => setSExperience(e.target.value)}
                        placeholder="e.g. 5 Years in Administration / Hospital / Security"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Previous Organization</label>
                      <input
                        type="text"
                        value={sPrevOrg}
                        onChange={(e) => setSPrevOrg(e.target.value)}
                        placeholder="Previous Employer / School / Hospital"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Preferred Work Location *</label>
                      <input
                        type="text"
                        required
                        value={sPrefLocation}
                        onChange={(e) => setSPrefLocation(e.target.value)}
                        placeholder="Preferred Mandal / Gram Panchayat"
                        className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-blue-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Declaration */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 text-xs space-y-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="staffDecl"
                      checked={sDeclaration}
                      onChange={(e) => setSDeclaration(e.target.checked)}
                      className="mt-1 rounded text-blue-500 focus:ring-blue-400"
                    />
                    <label htmlFor="staffDecl" className="text-slate-300 leading-relaxed">
                      I certify that the information given above is correct. I am committed to supporting the child-safe environment of Victoria Global School with discipline and utmost integrity.
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-blue-500 via-indigo-600 to-blue-500 hover:from-blue-400 hover:to-indigo-500 text-white font-black text-sm uppercase tracking-wider rounded-xl shadow-xl transition cursor-pointer"
                >
                  SUBMIT SCHOOL STAFF REGISTRATION
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 4: LIVE APPLICATION TRACKER */}
        {activeTab === 'tracker' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
                Transparent Verification
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Live VGS Application Tracker
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                Track your Teacher or Staff application status across the 13 recruitment and verification stages.
              </p>
            </div>

            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  placeholder="Enter Application ID (e.g. VGS-TCH-2026-101) or Mobile Number"
                  className="w-full text-xs sm:text-sm pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-emerald-400"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
              >
                Track Status
              </button>
            </form>

            {hasSearched && !searchedRecord && (
              <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-2xl text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Application Not Found</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  No record was found matching "{trackQuery}". Please verify your Application ID or mobile number.
                </p>
              </div>
            )}

            {searchedRecord && (
              <div className="bg-slate-800 border border-emerald-700/60 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700 pb-4">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                      {searchedRecord.roleCategory}
                    </span>
                    <h3 className="text-2xl font-black text-white font-mono">{searchedRecord.applicationId}</h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {searchedRecord.fullName} · {maskPhoneDisplay(searchedRecord.mobileNumber)} ({searchedRecord.district}, {searchedRecord.state})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Application Stage</span>
                    <span className="inline-block mt-1 px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-500 rounded-full font-bold text-xs">
                      {searchedRecord.status}
                    </span>
                  </div>
                </div>

                {/* Progress Visualizer */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">13-Stage Recruitment Workflow</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[10px]">
                    {statusProgressSteps.map((st, idx) => {
                      const isPastOrCurrent =
                        statusProgressSteps.indexOf(searchedRecord.status) >= idx ||
                        searchedRecord.status === st;
                      return (
                        <div
                          key={st}
                          className={`p-2 rounded-lg border font-semibold ${
                            searchedRecord.status === st
                              ? 'bg-emerald-600 border-emerald-400 text-white shadow-md'
                              : isPastOrCurrent
                              ? 'bg-slate-900 border-emerald-800 text-emerald-300'
                              : 'bg-slate-900/40 border-slate-800 text-slate-500'
                          }`}
                        >
                          <div className="text-[9px] text-slate-400">{idx + 1}</div>
                          <div className="truncate">{st}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                      <span>Academic & Allocation</span>
                    </h5>
                    <div>
                      <span className="text-slate-400 block">Highest Qualification:</span>
                      <span className="font-semibold text-slate-200">{searchedRecord.highestQualification}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Preferred Location:</span>
                      <span className="font-semibold text-slate-200">
                        {searchedRecord.preferredSchoolLocation || searchedRecord.preferredLocation}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Assigned School:</span>
                      <span className="font-semibold text-emerald-400">
                        {searchedRecord.assignedSchoolId || 'Under Cluster Evaluation'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-cyan-400" />
                      <span>Verification & Interview</span>
                    </h5>
                    <div>
                      <span className="text-slate-400 block">Interview Schedule:</span>
                      <span className="font-bold text-cyan-300">
                        {searchedRecord.interviewDate ? `${searchedRecord.interviewDate}` : 'Under Review'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Admin / Interview Notes:</span>
                      <span className="text-slate-300 italic">
                        {searchedRecord.interviewNotes || searchedRecord.adminNotes || 'Verification in progress.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Registrations List */}
            <div className="space-y-4 pt-6">
              <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                Recent Teacher & Staff Applications ({vgsTeacherApplications.length + vgsStaffApplications.length})
              </h4>
              <div className="space-y-3">
                {vgsTeacherApplications.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSearchedRecord({ ...t, roleCategory: 'Teaching Position' });
                      setTrackQuery(t.applicationId);
                    }}
                    className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-400 text-xs">{t.applicationId}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                          Teacher
                        </span>
                      </div>
                      <div className="text-xs text-white font-semibold mt-1">
                        {t.fullName} · {t.highestQualification} ({t.teacherTrainingQualification})
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {t.preferredMandal}, {t.preferredDistrict} · Exp: {t.totalExperience}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-[11px] font-bold text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800">
                        {t.status}
                      </span>
                      <span className="text-[10px] text-slate-400">Click to inspect</span>
                    </div>
                  </div>
                ))}

                {vgsStaffApplications.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSearchedRecord({ ...s, roleCategory: `Staff Position (${s.position})` });
                      setTrackQuery(s.applicationId);
                    }}
                    className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-400 text-xs">{s.applicationId}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                          {s.position}
                        </span>
                      </div>
                      <div className="text-xs text-white font-semibold mt-1">
                        {s.fullName} · {s.highestQualification}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {s.district}, {s.state} · Exp: {s.relevantExperience}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-[11px] font-bold text-blue-400 px-2.5 py-0.5 rounded-full bg-blue-950/80 border border-blue-800">
                        {s.status}
                      </span>
                      <span className="text-[10px] text-slate-400">Click to inspect</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GROW WITH VICTORIA GLOBAL SCHOOL */}
        {activeTab === 'grow' && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
                Institutional Partnership Model
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                GROW WITH VICTORIA GLOBAL SCHOOL
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                A pioneering model turning dedicated rural teachers into proud institutional stakeholders and school leaders through formal legal written agreements.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-400 font-bold">
                  1
                </div>
                <h4 className="font-bold text-white text-base">Teacher to Management Lead</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Teachers demonstrating extraordinary dedication, pedagogy mastery, and community respect are inducted into the local School Management Committee.
                </p>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-400 font-bold">
                  2
                </div>
                <h4 className="font-bold text-white text-base">Formal Legal Agreements</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Partnership agreements signed directly with Kota Education and Charitable Trust, guaranteeing tenure security, performance-based honorariums, and school operational authority.
                </p>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-400 font-bold">
                  3
                </div>
                <h4 className="font-bold text-white text-base">Permanent Village Asset</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Every GP school becomes a self-sustaining beacon of excellence owned by the rural community and governed with transparency.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: ROLLOUT PLAN & GP CAMPUSES */}
        {activeTab === 'plan' && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
                Nationwide Architecture
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Gram Panchayat Level Rollout Plan
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                Geographical Hierarchy: Country ➔ State ➔ District ➔ Mandal ➔ Gram Panchayat ➔ Village.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {vgsSchoolProposals.map((s) => (
                <div key={s.id} className="bg-slate-800 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400">{s.schoolId}</span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700">
                      {s.approvalStatus}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{s.schoolName}</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {s.gramPanchayat}, {s.mandal} Mandal, {s.district}, {s.state}
                    </p>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-700">
                    <div>Classes: <span className="text-emerald-400 font-semibold">{s.proposedClasses}</span></div>
                    <div>Status: <span className="text-slate-300">{s.infrastructureStatus}</span></div>
                    <div>Faculty Registered: <span className="text-white font-bold">{s.registeredTeachersCount} Teachers</span></div>
                    <div>Session Launch: <span className="text-cyan-400 font-semibold">{s.operationalYear}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: HEALTH & WELLNESS */}
        {activeTab === 'wellness' && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 bg-rose-950/80 px-3 py-1 rounded-full border border-rose-800">
                Holistic Child Development
              </span>
              <h2 className="text-3xl font-black text-white font-serif-title">
                Health, Nutrition & Psychological Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                Every child in our rural schools is protected by professional healthcare and empathetic emotional guidance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-rose-950 text-rose-400 rounded-xl border border-rose-800">
                    <HeartPulse className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Student Health & Nutrition</h4>
                    <p className="text-xs text-slate-400">Monthly pediatric and dietary screenings</p>
                  </div>
                </div>
                <ul className="text-xs text-slate-300 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>Quarterly comprehensive pediatric growth & dental checkups by qualified doctors.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>Nutritional micro-nutrient supplements (Iron, Folic Acid, Vitamin A) coordinated with local PHCs.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>RO purified drinking water stations and sanitized, separate hygiene facilities for girls and boys.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-950 text-indigo-400 rounded-xl border border-indigo-800">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Psychological & Emotional Support</h4>
                    <p className="text-xs text-slate-400">Child guidance and parental counselling</p>
                  </div>
                </div>
                <ul className="text-xs text-slate-300 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Trained school counsellors addressing exam anxiety, stage fear, and self-confidence building.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Early identification of dyslexia, ADHD, or speech delays with individualized remedial attention.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Parent-teacher dialogue sessions fostering positive parenting practices at home without physical pressure.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
