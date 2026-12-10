import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LandProposalType, LandApplication } from '../../types';
import {
  LAND_LANGUAGES,
  SUPPORTED_LANG_KEYS,
  LandLanguageContent
} from '../../data/landContent';
import { INDIAN_STATES_DATA } from '../../data/indianStates';
import {
  X,
  CheckCircle2,
  FileText,
  HeartHandshake,
  MapPin,
  User,
  DollarSign,
  ShieldAlert,
  Printer,
  Share2,
  ArrowLeft,
  ArrowRight,
  Upload,
  Globe
} from 'lucide-react';

interface LandRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProposalType?: LandProposalType;
  initialLanguage?: string;
}

const STORAGE_LANG_KEY = 'kota_group_land_selected_lang_v1';

export const LandRegistrationModal: React.FC<LandRegistrationModalProps> = ({
  isOpen,
  onClose,
  defaultProposalType = 'sale',
  initialLanguage = 'te'
}) => {
  const { submitLandApplication, isAdminLoggedIn } = useApp();

  const [proposalType, setProposalType] = useState<LandProposalType>(defaultProposalType);
  const [selectedLang, setSelectedLang] = useState<string>(() => {
    return localStorage.getItem(STORAGE_LANG_KEY) || initialLanguage || 'te';
  });

  const [step, setStep] = useState<number>(1);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Form State
  const [applicantName, setApplicantName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [residentialAddress, setResidentialAddress] = useState('');

  // Land Location State
  const [selectedState, setSelectedState] = useState('Telangana');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [village, setVillage] = useState('');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [landArea, setLandArea] = useState('');
  const [landType, setLandType] = useState('Agricultural');
  const [roadAccess, setRoadAccess] = useState('Main Tar / BT Road (40-60 ft)');
  const [waterSource, setWaterSource] = useState('Borewell with water yield');
  const [electricity, setElectricity] = useState('Yes - 3-Phase Agricultural Power');
  const [clearTitle, setClearTitle] = useState(true);

  // Financial & JV terms
  const [expectedPricePerAcre, setExpectedPricePerAcre] = useState('');
  const [totalExpectedPrice, setTotalExpectedPrice] = useState('');
  const [jvRatioTerms, setJvRatioTerms] = useState('50:50 Standard Development Share');
  const [otherTermsNotes, setOtherTermsNotes] = useState('');

  // Documents checklist
  const [selectedDocs, setSelectedDocs] = useState<string[]>([
    'Pattadar Passbook / 1-B Record',
    'Encumbrance Certificate (EC)'
  ]);

  // Digital signature
  const [digitalSign, setDigitalSign] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (defaultProposalType) {
      setProposalType(defaultProposalType);
    }
  }, [defaultProposalType]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, selectedLang);
  }, [selectedLang]);

  if (!isOpen) return null;

  const content: LandLanguageContent = LAND_LANGUAGES[selectedLang] || LAND_LANGUAGES['te'] || LAND_LANGUAGES['en'];

  const availableDistricts =
    INDIAN_STATES_DATA.find((s) => s.name.toLowerCase() === selectedState.toLowerCase())
      ?.parliamentaryConstituencies.flatMap((pc) => pc.districts)
      .filter((v, i, a) => a.indexOf(v) === i) || [];

  const toggleDoc = (doc: string) => {
    if (selectedDocs.includes(doc)) {
      setSelectedDocs(selectedDocs.filter((d) => d !== doc));
    } else {
      setSelectedDocs([...selectedDocs, doc]);
    }
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!applicantName.trim()) errs.applicantName = 'Applicant name is required';
    if (!guardianName.trim()) errs.guardianName = 'Father / Husband name is required';
    if (!mobile.trim() || mobile.length < 10) errs.mobile = 'Valid 10-digit mobile number required';
    if (!whatsapp.trim()) errs.whatsapp = 'WhatsApp number is required';
    if (!residentialAddress.trim()) errs.residentialAddress = 'Address is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!selectedState) errs.selectedState = 'State is required';
    if (!district.trim()) errs.district = 'District is required';
    if (!mandal.trim()) errs.mandal = 'Mandal / Taluka is required';
    if (!village.trim()) errs.village = 'Village is required';
    if (!surveyNumber.trim()) errs.surveyNumber = 'Survey number(s) is required';
    if (!landArea.trim()) errs.landArea = 'Total land area is required';
    if (!clearTitle) errs.clearTitle = 'Clear title confirmation is mandatory';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (proposalType === 'sale') {
      if (!totalExpectedPrice.trim()) errs.totalExpectedPrice = 'Expected price is required';
    } else {
      if (!jvRatioTerms.trim()) errs.jvRatioTerms = 'Joint venture sharing terms required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setErrors({});
    setStep((s) => s + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!digitalSign.trim()) {
      setErrors({ digitalSign: 'Please enter your name as digital affirmation' });
      return;
    }

    const ref = submitLandApplication({
      proposalType,
      applicantName,
      guardianName,
      mobile,
      whatsapp: whatsapp || mobile,
      email: email || undefined,
      residentialAddress,
      state: selectedState,
      district: district || 'Not Specified',
      mandal,
      village,
      surveyNumber,
      landArea,
      landType,
      roadAccess,
      hasWaterSource: waterSource,
      hasElectricity: electricity,
      clearTitleConfirmation: clearTitle,
      expectedPricePerAcre: expectedPricePerAcre || undefined,
      totalExpectedPrice: totalExpectedPrice || (proposalType === 'joint_venture' ? 'Joint Venture Terms' : ''),
      jvRatioTerms: proposalType === 'joint_venture' ? jvRatioTerms : undefined,
      otherTermsNotes: otherTermsNotes || undefined,
      documentsUploaded: selectedDocs,
      languageUsed: content.name
    });

    setSubmittedRef(ref);
  };

  const handlePrint = () => {
    if (!isAdminLoggedIn) return;
    window.print();
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `*KOTA GROUP INDIA - LAND REGISTRATION ACKNOWLEDGMENT*\n` +
      `Ref No: ${submittedRef}\n` +
      `Farmer Name: ${applicantName}\n` +
      `Proposal: ${proposalType.toUpperCase()}\n` +
      `Location: ${village}, ${mandal}, ${district}, ${selectedState}\n` +
      `Survey No: ${surveyNumber} (${landArea})\n` +
      `Status: Submitted Directly to Head Office`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">

        {/* MODAL HEADER */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 shrink-0 border-b border-amber-500/30">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block">
                {content.orgName} · {content.deptTitle}
              </span>
              <h2 className="text-lg sm:text-2xl font-bold font-serif-title text-white">
                {proposalType === 'sale' ? content.formTitleSale : content.formTitleJV}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {content.formSubTitle}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* LANGUAGE SWITCHER INSIDE MODAL */}
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-xs text-amber-300">
              <Globe className="w-3.5 h-3.5" />
              <span>Language:</span>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
              {SUPPORTED_LANG_KEYS.slice(0, 7).map((lk) => (
                <button
                  key={lk}
                  type="button"
                  onClick={() => setSelectedLang(lk)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                    selectedLang === lk
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {LAND_LANGUAGES[lk].nativeName}
                </button>
              ))}
            </div>
          </div>

          {/* TWO MAIN OPTIONS TOGGLE: LAND FOR SALE vs JOINT VENTURE */}
          {!submittedRef && (
            <div className="mt-4 grid grid-cols-2 gap-2 bg-black/40 p-1.5 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setProposalType('sale')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  proposalType === 'sale'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>{content.btnSale}</span>
              </button>
              <button
                type="button"
                onClick={() => setProposalType('joint_venture')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  proposalType === 'joint_venture'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <HeartHandshake className="w-4 h-4" />
                <span>{content.btnJV}</span>
              </button>
            </div>
          )}
        </div>

        {/* MODAL BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 text-slate-800">
          {submittedRef ? (
            /* SUBMISSION RECEIPT */
            <div className="text-center py-6 sm:py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block">
                  Application Successfully Registered
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold font-serif-title text-slate-900 mt-1">
                  KOTA GROUP INDIA HEAD OFFICE
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Your confidential direct land proposal has been safely logged in our central registry.
                </p>
              </div>

              {/* Reference Box */}
              <div className="max-w-md mx-auto bg-slate-50 border-2 border-dashed border-amber-500/60 rounded-2xl p-5 text-left space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">Official Reference No:</span>
                  <span className="text-sm font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {submittedRef}
                  </span>
                </div>
                <div className="text-xs space-y-1.5 text-slate-700">
                  <p><strong className="text-slate-900">Farmer Name:</strong> {applicantName}</p>
                  <p><strong className="text-slate-900">Proposal Option:</strong> {proposalType === 'sale' ? 'Outright Sale' : 'Joint Venture'}</p>
                  <p><strong className="text-slate-900">Location:</strong> {village}, {mandal}, {district}, {selectedState}</p>
                  <p><strong className="text-slate-900">Survey No(s):</strong> {surveyNumber} ({landArea})</p>
                  <p><strong className="text-slate-900">Status:</strong> <span className="text-amber-600 font-bold">Pending Central Inspection & Concurrence</span></p>
                </div>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl text-xs text-amber-900 max-w-md mx-auto border border-amber-200 leading-relaxed text-left">
                <strong>Zero-Commission Protection Notice:</strong> No committee member is authorized to negotiate price. The Head Office leadership will directly coordinate with you at <strong>{mobile}</strong>.
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {isAdminLoggedIn && (
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Acknowledgment</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* STEPPED APPLICATION FORM */
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Progress Stepper */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`pb-1 border-b-2 transition ${step === 1 ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
                >
                  {content.tabApplicant}
                </button>
                <button
                  type="button"
                  onClick={() => step >= 2 && setStep(2)}
                  className={`pb-1 border-b-2 transition ${step === 2 ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
                >
                  {content.tabLandLocation}
                </button>
                <button
                  type="button"
                  onClick={() => step >= 3 && setStep(3)}
                  className={`pb-1 border-b-2 transition ${step === 3 ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
                >
                  {content.tabValuation}
                </button>
                <button
                  type="button"
                  onClick={() => step >= 4 && setStep(4)}
                  className={`pb-1 border-b-2 transition ${step === 4 ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
                >
                  {content.tabDeclaration}
                </button>
              </div>

              {/* STEP 1: APPLICANT DETAILS */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblName} *
                      </label>
                      <input
                        type="text"
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g. Rameshwar Rao Patnam"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.applicantName && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.applicantName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblGuardian} *
                      </label>
                      <input
                        type="text"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="e.g. Venkataiah Patnam"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.guardianName && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.guardianName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblMobile} *
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.mobile && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.mobile}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblWhatsapp} *
                      </label>
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.whatsapp && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.whatsapp}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblEmail}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="farmer@email.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {content.lblAddress} *
                    </label>
                    <textarea
                      rows={2}
                      value={residentialAddress}
                      onChange={(e) => setResidentialAddress(e.target.value)}
                      placeholder="Door No, Street, Village, Mandal, District, Pincode"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {errors.residentialAddress && (
                      <p className="text-red-500 text-[11px] mt-0.5">{errors.residentialAddress}</p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: LAND LOCATION & DETAILS */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblState} *
                      </label>
                      <select
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden bg-white"
                      >
                        {INDIAN_STATES_DATA.map((st) => (
                          <option key={st.name} value={st.name}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblDistrict} *
                      </label>
                      {availableDistricts.length > 0 ? (
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden bg-white"
                        >
                          <option value="">Select District</option>
                          {availableDistricts.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          placeholder="District Name"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                        />
                      )}
                      {errors.district && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.district}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblMandal} *
                      </label>
                      <input
                        type="text"
                        value={mandal}
                        onChange={(e) => setMandal(e.target.value)}
                        placeholder="Mandal / Taluka"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.mandal && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.mandal}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblVillage} *
                      </label>
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Village / Gram Panchayat"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.village && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.village}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblSurveyNo} *
                      </label>
                      <input
                        type="text"
                        value={surveyNumber}
                        onChange={(e) => setSurveyNumber(e.target.value)}
                        placeholder="e.g. 142/A, 143/1"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.surveyNumber && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.surveyNumber}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblArea} *
                      </label>
                      <input
                        type="text"
                        value={landArea}
                        onChange={(e) => setLandArea(e.target.value)}
                        placeholder="e.g. 5 Acres 20 Guntas"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                      {errors.landArea && (
                        <p className="text-red-500 text-[11px] mt-0.5">{errors.landArea}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblLandType}
                      </label>
                      <select
                        value={landType}
                        onChange={(e) => setLandType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden bg-white"
                      >
                        <option value="Agricultural">Agricultural Land (వ్యవసాయ భూమి)</option>
                        <option value="Commercial">Commercial / Highway Facing (వాణిజ్య భూమి)</option>
                        <option value="Residential Layout">Residential Layout Suitable</option>
                        <option value="Industrial Zone">Industrial / Warehouse Zone</option>
                        <option value="Hilltop / Special Project">Special Landscape / Eco Tourism</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblRoadAccess}
                      </label>
                      <select
                        value={roadAccess}
                        onChange={(e) => setRoadAccess(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden bg-white"
                      >
                        <option value="4-Lane National Highway Facing">4-Lane / 6-Lane National Highway Facing</option>
                        <option value="State Highway Frontage (80-100 ft)">State Highway Frontage (80-100 ft)</option>
                        <option value="Main Tar / BT Road (40-60 ft)">Main Tar / BT Road (40-60 ft)</option>
                        <option value="Panchayat CC Road (30-33 ft)">Panchayat CC Road (30-33 ft)</option>
                        <option value="Mud Road / Cart Track with right of way">Mud Road / Cart Track with registered right of way</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={clearTitle}
                        onChange={(e) => setClearTitle(e.target.checked)}
                        className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500 border-slate-300"
                      />
                      <span className="text-xs font-semibold text-slate-800">
                        {content.lblClearTitle} (I declare the land has clear title with no ongoing court disputes).
                      </span>
                    </label>
                    {errors.clearTitle && (
                      <p className="text-red-500 text-[11px] mt-1">{errors.clearTitle}</p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: VALUATION & PROPOSAL TERMS */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">
                      {proposalType === 'sale' ? 'Direct Sale Terms' : 'Joint Venture Proposal Terms'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {content.directSubmissionBody}
                    </p>

                    {proposalType === 'sale' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {content.lblExpectedPricePerAcre}
                          </label>
                          <input
                            type="text"
                            value={expectedPricePerAcre}
                            onChange={(e) => setExpectedPricePerAcre(e.target.value)}
                            placeholder="e.g. ₹50,00,000 per Acre"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {content.lblTotalExpectedPrice} *
                          </label>
                          <input
                            type="text"
                            value={totalExpectedPrice}
                            onChange={(e) => setTotalExpectedPrice(e.target.value)}
                            placeholder="e.g. ₹2,50,00,000"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                          />
                          {errors.totalExpectedPrice && (
                            <p className="text-red-500 text-[11px] mt-0.5">{errors.totalExpectedPrice}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {content.lblJVTerms} *
                          </label>
                          <input
                            type="text"
                            value={jvRatioTerms}
                            onChange={(e) => setJvRatioTerms(e.target.value)}
                            placeholder="e.g. 50:50 Sharing / 60:40 or Custom"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                          />
                          {errors.jvRatioTerms && (
                            <p className="text-red-500 text-[11px] mt-0.5">{errors.jvRatioTerms}</p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {content.lblOtherNotes}
                      </label>
                      <textarea
                        rows={2}
                        value={otherTermsNotes}
                        onChange={(e) => setOtherTermsNotes(e.target.value)}
                        placeholder="Any token expectations, boundary details, crop status, or special family terms."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Documents Checklist */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      Available Documents Checklist (చెక్ చేయండి):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        'Pattadar Passbook / 1-B Record',
                        'Registered Title Deed / Sale Deed',
                        'Encumbrance Certificate (EC - Nil)',
                        'Village Map / Survey Sketch (Tippon)',
                        'Link Documents (Last 30 years)',
                        'Land Conversion / Zonal Certificate'
                      ].map((doc) => (
                        <label
                          key={doc}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100"
                        >
                          <input
                            type="checkbox"
                            checked={selectedDocs.includes(doc)}
                            onChange={() => toggleDoc(doc)}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-slate-700">{doc}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: DECLARATION & DIGITAL SIGNATURE */}
              {step === 4 && (
                <div className="space-y-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-300 text-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                      <ShieldAlert className="w-4 h-4" />
                      <span>{content.tabDeclaration}</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-700 font-medium">
                      "{content.lblDeclarationText}"
                    </p>
                    <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs text-slate-600">
                      <strong>Confidentiality Assurance:</strong> Your phone number and survey details will not be published publicly. Only the Head Office and regional engineering team will inspect the coordinates.
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {content.lblDigitalSign} (Type Full Name as Signature) *
                    </label>
                    <input
                      type="text"
                      value={digitalSign}
                      onChange={(e) => setDigitalSign(e.target.value)}
                      placeholder="e.g. Rameshwar Rao Patnam"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-serif focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                    {errors.digitalSign && (
                      <p className="text-red-500 text-[11px] mt-0.5">{errors.digitalSign}</p>
                    )}
                  </div>

                  <div className="p-3 bg-slate-900 text-amber-300 rounded-xl text-center text-xs font-bold uppercase tracking-widest">
                    {content.slogan}
                  </div>
                </div>
              )}

              {/* FORM FOOTER CONTROLS */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{content.btnBack}</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{content.btnNext}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer transform hover:scale-105"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{content.btnSubmitApplication}</span>
                  </button>
                )}
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
