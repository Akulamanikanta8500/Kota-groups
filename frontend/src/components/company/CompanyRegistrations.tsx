import React, { useState, useEffect } from 'react';
import { SubCompanyConfig, PartnerCategory, ExtendedRegistrationCategory, PartnerApplication } from '../../types';
import { INDIAN_STATES } from '../../data/indianStates';
import { useApp } from '../../context/AppContext';
import { MiniDepartmentalStoreForm } from './views/MiniDepartmentalStoreForm';
import { GeographicalDropdownBar } from '../common/GeographicalDropdownBar';
import { Shield, CheckCircle, FileText, Upload, User, Phone, MapPin, AlertCircle, ShoppingBag, Search, Clock, Award, Eye } from 'lucide-react';

interface CompanyRegistrationsProps {
  company: SubCompanyConfig;
  initialCategory?: ExtendedRegistrationCategory;
  onBackToInfo?: () => void;
}

export const CompanyRegistrations: React.FC<CompanyRegistrationsProps> = ({
  company,
  initialCategory,
  onBackToInfo
}) => {
  const {
    submitApplication,
    selectedRegistrationCategory,
    setSelectedRegistrationCategory,
    selectedGeography,
    applications,
    agreements,
    setViewAgreement
  } = useApp();

  const [viewMode, setViewMode] = useState<'apply' | 'track'>('apply');
  const [trackQuery, setTrackQuery] = useState('');
  const [trackedApp, setTrackedApp] = useState<PartnerApplication | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [activeCategory, setActiveCategory] = useState<ExtendedRegistrationCategory>(() => {
    if (initialCategory) return initialCategory;
    if (selectedRegistrationCategory === 'mini_departmental_store') return 'mini_departmental_store';
    if (company.id === 'arian_trade_agency') return 'mini_departmental_store';
    return 'parliamentary';
  });

  useEffect(() => {
    if (selectedRegistrationCategory === 'mini_departmental_store') {
      setActiveCategory('mini_departmental_store');
      setSelectedRegistrationCategory(null);
    }
  }, [selectedRegistrationCategory, setSelectedRegistrationCategory]);

  // Form Fields
  const [applicantName, setApplicantName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');

  // Geo Fields
  const [selectedStateName, setSelectedStateName] = useState('Karnataka');
  const [selectedPC, setSelectedPC] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedAssembly, setSelectedAssembly] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  // Sync with global geographical system
  useEffect(() => {
    if (selectedGeography.state) {
      setSelectedStateName(selectedGeography.state);
      if (selectedGeography.parliamentaryConstituency) {
        setSelectedPC(selectedGeography.parliamentaryConstituency);
      }
      if (selectedGeography.assemblyConstituency) {
        setSelectedAssembly(selectedGeography.assemblyConstituency);
      }
      if (selectedGeography.taluka) {
        setSelectedTaluka(selectedGeography.taluka);
      }
    }
  }, [selectedGeography]);

  // Uploaded assets
  const [photoUrl, setPhotoUrl] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [documentData, setDocumentData] = useState('');

  // State
  const [submittedRefNo, setSubmittedRefNo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const currentStateObj = INDIAN_STATES.find((s) => s.name === selectedStateName) || INDIAN_STATES[0];
  const pcsInState = currentStateObj.parliamentaryConstituencies;

  const currentPCObj = pcsInState.find((p) => p.name === selectedPC);
  const districtsInPC = currentPCObj
    ? currentPCObj.districts
    : Array.from(new Set(pcsInState.flatMap((p) => p.districts)));
  const assembliesInPC = currentPCObj
    ? currentPCObj.assemblyConstituencies
    : Array.from(new Set(pcsInState.flatMap((p) => p.assemblyConstituencies)));
  const talukasInPC = currentPCObj && currentPCObj.talukas
    ? currentPCObj.talukas
    : Array.from(new Set(pcsInState.flatMap((p) => p.talukas || [])));

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDocumentName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setDocumentData(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const getCategoryLabel = (cat: ExtendedRegistrationCategory) => {
    switch (cat) {
      case 'mini_departmental_store':
        return 'Mini Departmental Store Application';
      case 'state':
        return 'State-Level Partner';
      case 'parliamentary':
        return 'Parliamentary Constituency-Level Partner';
      case 'assembly':
        return 'Assembly Constituency-Level Partner';
      case 'taluka':
        return 'Taluka / Mandal-Level Partner';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!applicantName.trim()) {
      setErrorMsg('Please enter applicant full name.');
      return;
    }
    if (!mobile.trim() || mobile.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!fullAddress.trim()) {
      setErrorMsg('Please provide full residential address.');
      return;
    }

    setIsSubmitting(true);

    try {
      const partnerCat = (activeCategory === 'mini_departmental_store' ? 'taluka' : activeCategory) as PartnerCategory;
      const refNo = submitApplication({
        companyId: company.id,
        companyName: company.name,
        category: partnerCat,
        categoryLabel: getCategoryLabel(activeCategory),
        applicantName,
        guardianName,
        mobile,
        whatsapp: whatsapp || mobile,
        email,
        state: selectedStateName,
        district: activeCategory !== 'state' ? selectedDistrict : undefined,
        parliamentaryConstituency: activeCategory !== 'state' ? selectedPC : undefined,
        assemblyConstituency: activeCategory === 'assembly' || activeCategory === 'taluka' ? selectedAssembly : undefined,
        taluka: activeCategory === 'taluka' ? selectedTaluka : undefined,
        fullAddress,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
        documentName: documentName || 'Identity_Proof_Doc.pdf'
      });

      setSubmittedRefNo(refNo);
      setIsSubmitting(false);
    } catch (err) {
      setErrorMsg('Error submitting application. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRefNo(null);
    setApplicantName('');
    setGuardianName('');
    setMobile('');
    setWhatsapp('');
    setEmail('');
    setFullAddress('');
    setPhotoUrl('');
    setDocumentName('');
    setDocumentData('');
  };

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const q = trackQuery.trim().toLowerCase();
    if (!q) {
      setTrackedApp(null);
      return;
    }
    const found = applications.find(
      (a) =>
        (a.companyId === company.id || a.companyName === company.name) &&
        (a.refNo.toLowerCase() === q || a.id.toLowerCase() === q || a.mobile.includes(q))
    );
    setTrackedApp(found || null);
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white p-1 flex items-center justify-center">
          <img
            src={company.logoImage || (company.id === 'kota_construction_and_infra' ? '/assets/aistudio/logo__constraction_81dd36b5.jpeg' : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')}
            alt={`${company.name} Logo`}
            className="w-full h-full object-contain"
          />
        </div>
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${company.themeColor.badge}`}>
          Official Application Portal
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title">
          Partner Registration System
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl mx-auto">
          Apply to register or partner with {company.name}. Applications are maintained under {company.name}&apos;s independent administration and isolated records ({company.id}.db).
        </p>
      </div>

      {/* Mode Switcher: Apply Form vs Track Status */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <button
          onClick={() => setViewMode('apply')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            viewMode === 'apply'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Apply Now (Registration)</span>
        </button>
        <button
          onClick={() => setViewMode('track')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            viewMode === 'track'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Check Application Status</span>
        </button>
      </div>

      {/* APPLICATION TRACKER VIEW */}
      {viewMode === 'track' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-serif-title">
              <Search className="w-5 h-5 text-blue-600" />
              <span>Track Your {company.name} Application Status</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your unique Application Reference Number (e.g., APP-2026-...) or registered 10-digit mobile number.
            </p>
          </div>

          <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder="Enter Application Ref No or Mobile Number..."
              className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search Status</span>
            </button>
          </form>

          {hasSearched && (
            <div>
              {trackedApp ? (
                <div className="mt-4 p-5 rounded-2xl border-2 border-slate-200 bg-slate-50 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <span className="text-[11px] text-slate-500 font-mono">Reference: {trackedApp.refNo}</span>
                      <h4 className="text-base font-bold text-slate-900">{trackedApp.applicantName}</h4>
                      <p className="text-xs font-semibold text-blue-700">{trackedApp.categoryLabel}</p>
                    </div>
                    <div className="shrink-0">
                      {trackedApp.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full border border-emerald-300">
                          <CheckCircle className="w-3.5 h-3.5" /> APPROVED
                        </span>
                      ) : trackedApp.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 text-xs font-black rounded-full border border-red-300">
                          <AlertCircle className="w-3.5 h-3.5" /> REJECTED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-black rounded-full border border-amber-300">
                          <Clock className="w-3.5 h-3.5" /> UNDER REVIEW / PENDING
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">State</span>
                      <span className="font-bold text-slate-800">{trackedApp.state}</span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">Constituency</span>
                      <span className="font-bold text-slate-800">{trackedApp.parliamentaryConstituency || trackedApp.district || 'Assigned'}</span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">Applied Date</span>
                      <span className="font-bold text-slate-800">{trackedApp.appliedAt}</span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">Partner ID</span>
                      <span className="font-bold text-blue-700 font-mono">{trackedApp.partnerId || 'Pending Approval'}</span>
                    </div>
                  </div>

                  {trackedApp.status === 'approved' && trackedApp.partnerId && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-emerald-900">Congratulations! Your Accreditation Is Official.</p>
                        <p className="text-emerald-700 text-[11px]">
                          Your profile is active in the Our Team directory. Your legal Partner Agreement is available.
                        </p>
                      </div>
                      {(() => {
                        const agr = agreements.find((a) => a.partnerId === trackedApp.partnerId || a.applicationId === trackedApp.id);
                        if (agr) {
                          return (
                            <button
                              type="button"
                              onClick={() => setViewAgreement(agr)}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-xs transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Legal Agreement</span>
                            </button>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}

                  {trackedApp.status === 'rejected' && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800">
                      <span className="font-bold">Administrative Note: </span>
                      {trackedApp.reviewNotes || 'Verification requirements could not be validated. You may contact Main Admin.'}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  No application record found matching <span className="font-bold text-slate-800">"{trackQuery}"</span> under {company.name}.
                  <br />Please check your spelling or submit a fresh application.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* REGISTRATION FORM VIEW */}
      {viewMode === 'apply' && (
        <>
          {submittedRefNo ? (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 sm:p-12 text-center shadow-lg">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10" />
          </div>
          <span className="text-xs uppercase tracking-widest font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            Application Submitted Successfully
          </span>
          <h3 className="text-2xl font-bold text-slate-900 mt-3 font-serif-title">
            Thank You, {applicantName}!
          </h3>
          <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
            Your application for <strong>{getCategoryLabel(activeCategory)}</strong> has been securely recorded in {company.name}&apos;s independent, isolated database ({company.id}.db).
          </p>

          <div className="my-6 p-4 bg-slate-50 border border-slate-200 rounded-xl inline-block text-left">
            <div className="text-xs text-slate-500">Unique Application Reference Number:</div>
            <div className="text-xl font-mono font-bold text-blue-700 mt-0.5">{submittedRefNo}</div>
            <div className="text-[11px] text-slate-400 mt-1">Please quote this reference number in all future communications.</div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-800 text-left max-w-lg mx-auto space-y-2">
            <p className="font-semibold flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-blue-600" /> What Happens Next?
            </p>
            <p>1. The Main Admin will verify your personal details, geographical preferences, and submitted documents.</p>
            <p>2. Upon approval, your profile will be added to the official Our Team directory with a unique Partner ID.</p>
            <p>3. Your legal Partner Agreement will be automatically generated and dispatched to your WhatsApp ({whatsapp || mobile}) and Email ({email || 'N/A'}).</p>
          </div>

          <div className="mt-8">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Partner Category Selector Tabs */}
          <div className="bg-slate-900 p-4 sm:p-6 text-white">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">
              Select Registration Category:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {/* Prominent Dedicated Mini Departmental Store Application Category Button */}
              {(company.id === 'arian_trade_agency' ||
                activeCategory === 'mini_departmental_store' ||
                selectedRegistrationCategory === 'mini_departmental_store') && (
                <button
                  type="button"
                  onClick={() => setActiveCategory('mini_departmental_store')}
                  className={`p-3.5 rounded-xl text-left border transition sm:col-span-2 lg:col-span-4 cursor-pointer ${
                    activeCategory === 'mini_departmental_store'
                      ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 border-amber-300 text-slate-950 font-black shadow-md'
                      : 'bg-slate-800/90 border-slate-700 text-amber-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🛒</span>
                      <span className="font-black text-xs sm:text-sm uppercase tracking-wider">
                        MINI DEPARTMENTAL STORE APPLICATION
                      </span>
                    </div>
                    <span
                      className={`text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full ${
                        activeCategory === 'mini_departmental_store'
                          ? 'bg-slate-950 text-amber-300'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      Featured Registration Category
                    </span>
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      activeCategory === 'mini_departmental_store'
                        ? 'text-slate-900 font-semibold'
                        : 'text-slate-300'
                    }`}
                  >
                    18-point retail franchise application · Direct Head Office review & Store Allocation
                  </div>
                </button>
              )}

              {(
                [
                  { id: 'state', label: '1. State-Level Partner', desc: 'State-wide administrative mandate' },
                  { id: 'parliamentary', label: '2. Parliamentary Constituency', desc: 'Constituency operations' },
                  { id: 'assembly', label: '3. Assembly Constituency', desc: 'Local unit supervision' },
                  { id: 'taluka', label: '4. Taluka / Mandal Level', desc: 'Grassroots implementation' }
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`p-3 rounded-xl text-left border transition cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-blue-600 border-blue-400 text-white shadow-xs'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-bold text-xs">{cat.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{cat.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Rendering: If Mini Departmental Store is selected, render dedicated form */}
          {activeCategory === 'mini_departmental_store' ? (
            <div className="p-4 sm:p-6 bg-slate-50">
              <MiniDepartmentalStoreForm company={company} onBack={onBackToInfo} />
            </div>
          ) : (
            /* Standard Partner Form */
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

            {/* Category Banner notice */}
            <div className="p-3 bg-slate-50 border-l-4 border-blue-600 rounded-r-lg text-xs text-slate-700 flex items-center justify-between">
              <div>
                Applying for: <strong className="text-slate-900">{getCategoryLabel(activeCategory)}</strong>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Form Ref: {company.shortName}-REG</span>
            </div>

            {/* Applicant Basic Information */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b pb-2">
                1. Personal Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Applicant Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Enter full legal name"
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Father's / Husband's / Guardian's Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="Enter guardian name"
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="For instant agreement delivery"
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Geographical Jurisdiction Selection (Filtered by category!) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Geographical Assignment (Specific to {getCategoryLabel(activeCategory)})
                </h4>
                <span className="text-[11px] text-blue-600 font-medium">India-Wide Dropdown System (28 States + 8 UTs)</span>
              </div>

              {/* Embedded Geographical Cascading Bar */}
              <GeographicalDropdownBar variant="embedded" />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* State is always visible */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    State / Union Territory *
                  </label>
                  <select
                    value={selectedStateName}
                    onChange={(e) => {
                      setSelectedStateName(e.target.value);
                      setSelectedPC('');
                      setSelectedDistrict('');
                      setSelectedAssembly('');
                      setSelectedTaluka('');
                    }}
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st.code} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Parliamentary Constituency: visible for PC, Assembly, Taluka */}
                {activeCategory !== 'state' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Parliamentary Constituency *
                    </label>
                    <select
                      value={selectedPC}
                      onChange={(e) => {
                        setSelectedPC(e.target.value);
                        setSelectedDistrict('');
                        setSelectedAssembly('');
                        setSelectedTaluka('');
                      }}
                      className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value="">-- Select Constituency --</option>
                      {pcsInState.map((pc) => (
                        <option key={pc.id} value={pc.name}>
                          {pc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* District: visible for PC, Assembly, Taluka */}
                {activeCategory !== 'state' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      District *
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value="">-- Select District --</option>
                      {districtsInPC.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Assembly Constituency: visible for Assembly & Taluka */}
                {(activeCategory === 'assembly' || activeCategory === 'taluka') && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Assembly Constituency *
                    </label>
                    <select
                      value={selectedAssembly}
                      onChange={(e) => setSelectedAssembly(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value="">-- Select Assembly --</option>
                      {assembliesInPC.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Taluka / Mandal: visible ONLY for Taluka */}
                {activeCategory === 'taluka' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Taluka / Mandal *
                    </label>
                    <select
                      value={selectedTaluka}
                      onChange={(e) => setSelectedTaluka(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value="">-- Select Taluka --</option>
                      {talukasInPC.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complete Residential / Office Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="Door number, street, landmark, city/town, pincode"
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Document and Photo Uploads */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b pb-2">
                3. KYC Documents & Photograph
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Photo Upload */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-300 bg-white flex items-center justify-center shrink-0">
                    {photoUrl ? (
                      <img src={photoUrl} alt="Applicant" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Applicant Photograph *
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>{photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1">Clear passport-size image (JPG/PNG)</p>
                  </div>
                </div>

                {/* Supporting Docs Upload */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl border border-slate-300 bg-white flex items-center justify-center shrink-0">
                    <FileText className="w-8 h-8 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Supporting KYC Documents *
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>{documentName ? 'Replace Document' : 'Upload Documents'}</span>
                      <input type="file" accept=".pdf,.doc,.docx,.jpg,.png" onChange={handleDocUpload} className="hidden" />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1 truncate">
                      {documentName || 'Aadhaar / Voter ID / PAN (PDF or Image)'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Declaration and Submit button */}
            <div className="border-t pt-4">
              <p className="text-[11px] text-slate-500 mb-4 leading-normal">
                By submitting this application, I confirm that all submitted details and uploaded documents are accurate and genuine. I understand that appointment is subject to Main Admin verification and execution of the official Partner Agreement.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting to Central Database...' : 'Submit Partner Application & Generate Reference ID'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    )}
    </>
  )}
  </div>
);
};
