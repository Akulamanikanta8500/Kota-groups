import React, { useState } from 'react';
import { SubCompanyConfig } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { INDIAN_STATES } from '../../../data/indianStates';
import {
  ShoppingBag,
  Store,
  CheckCircle,
  Upload,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  GraduationCap,
  Briefcase,
  DollarSign,
  FileText,
  AlertCircle,
  ArrowLeft,
  RotateCcw,
  Send,
  Copy,
  Printer,
  ShieldCheck,
  Building
} from 'lucide-react';

interface MiniDepartmentalStoreFormProps {
  company: SubCompanyConfig;
  onBack?: () => void;
}

export const MiniDepartmentalStoreForm: React.FC<MiniDepartmentalStoreFormProps> = ({
  company,
  onBack
}) => {
  const { submitMiniStoreApplication } = useApp();

  // 18 Form Fields
  // 1. Applicant Full Name
  const [applicantName, setApplicantName] = useState('');
  // 2. Father's / Husband's Name
  const [guardianName, setGuardianName] = useState('');
  // 3. Date of Birth
  const [dateOfBirth, setDateOfBirth] = useState('');
  // 4. Mobile Number
  const [mobileNumber, setMobileNumber] = useState('');
  // 5. WhatsApp Number
  const [whatsappNumber, setWhatsappNumber] = useState('');
  // 6. Email Address
  const [emailAddress, setEmailAddress] = useState('');
  // 7. State
  const [stateName, setStateName] = useState('Karnataka');
  // 8. District
  const [district, setDistrict] = useState('');
  // 9. Mandal / Taluk / Block
  const [mandalBlock, setMandalBlock] = useState('');
  // 10. Village / Town
  const [villageTown, setVillageTown] = useState('');
  // 11. Complete Residential Address
  const [residentialAddress, setResidentialAddress] = useState('');
  // 12. Educational Qualification
  const [educationalQualification, setEducationalQualification] = useState('');
  // 13. Current Occupation
  const [currentOccupation, setCurrentOccupation] = useState('');
  // 14. Preferred Store Location
  const [preferredStoreLocation, setPreferredStoreLocation] = useState('');
  // 15. Available Investment Capacity
  const [investmentCapacity, setInvestmentCapacity] = useState('₹2,50,000 - ₹5,00,000');
  // 16. Applicant Photograph Upload
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoName, setPhotoName] = useState('');
  // 17. Address Proof Upload
  const [addressProofUrl, setAddressProofUrl] = useState('');
  const [addressProofName, setAddressProofName] = useState('');
  // 18. Additional Documents Upload
  const [additionalDocsUrl, setAdditionalDocsUrl] = useState('');
  const [additionalDocsName, setAdditionalDocsName] = useState('');

  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRefNo, setSubmittedRefNo] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Auto-fill districts for selected state
  const currentStateObj = INDIAN_STATES.find((s) => s.name === stateName) || INDIAN_STATES[0];
  const districtsInState = Array.from(
    new Set(currentStateObj.parliamentaryConstituencies.flatMap((p) => p.districts))
  );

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

  const handleAddressProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAddressProofName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAddressProofUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalDocsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAdditionalDocsName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAdditionalDocsUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
    setApplicantName('');
    setGuardianName('');
    setDateOfBirth('');
    setMobileNumber('');
    setWhatsappNumber('');
    setEmailAddress('');
    setStateName('Karnataka');
    setDistrict('');
    setMandalBlock('');
    setVillageTown('');
    setResidentialAddress('');
    setEducationalQualification('');
    setCurrentOccupation('');
    setPreferredStoreLocation('');
    setInvestmentCapacity('₹2,50,000 - ₹5,00,000');
    setPhotoUrl('');
    setPhotoName('');
    setAddressProofUrl('');
    setAddressProofName('');
    setAdditionalDocsUrl('');
    setAdditionalDocsName('');
    setErrorMsg('');
    setSubmittedRefNo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Field Validations
    if (!applicantName.trim()) {
      setErrorMsg('Please enter Applicant Full Name.');
      return;
    }
    if (!guardianName.trim()) {
      setErrorMsg("Please enter Father's / Husband's Name.");
      return;
    }
    if (!mobileNumber.trim() || mobileNumber.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!stateName.trim()) {
      setErrorMsg('Please select State.');
      return;
    }
    if (!district.trim()) {
      setErrorMsg('Please enter or select District.');
      return;
    }
    if (!mandalBlock.trim()) {
      setErrorMsg('Please enter Mandal / Taluk / Block.');
      return;
    }
    if (!villageTown.trim()) {
      setErrorMsg('Please enter Village / Town.');
      return;
    }
    if (!residentialAddress.trim()) {
      setErrorMsg('Please enter Complete Residential Address.');
      return;
    }
    if (!educationalQualification.trim()) {
      setErrorMsg('Please enter Educational Qualification.');
      return;
    }
    if (!preferredStoreLocation.trim()) {
      setErrorMsg('Please specify Preferred Store Location.');
      return;
    }

    setIsSubmitting(true);

    try {
      const generatedRef = submitMiniStoreApplication({
        companyId: company.id,
        companyName: company.name,
        applicantName,
        guardianName,
        dateOfBirth,
        mobileNumber,
        whatsappNumber: whatsappNumber || mobileNumber,
        emailAddress,
        state: stateName,
        district,
        mandalBlock,
        villageTown,
        residentialAddress,
        educationalQualification,
        currentOccupation: currentOccupation || 'Self-Employment Aspirant',
        preferredStoreLocation,
        investmentCapacity,
        photoUrl,
        photoName,
        addressProofUrl,
        addressProofName,
        additionalDocsUrl,
        additionalDocsName
      });

      setSubmittedRefNo(generatedRef);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg('An unexpected error occurred while saving your application. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyRefToClipboard = () => {
    if (submittedRefNo) {
      navigator.clipboard.writeText(submittedRefNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // SUCCESS CONFIRMATION VIEW
  if (submittedRefNo) {
    return (
      <div className="bg-white rounded-3xl border-2 border-emerald-500 p-6 sm:p-12 text-center shadow-2xl max-w-3xl mx-auto my-8">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
          <CheckCircle className="w-12 h-12" />
        </div>

        <span className="inline-block px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest bg-emerald-100 text-emerald-800 mb-4">
          APPLICATION REGISTERED · KOTA GROUP INDIA
        </span>

        {/* Section 5 exact message */}
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif-title leading-tight">
          THANK YOU FOR APPLYING FOR THE KOTA MINI DEPARTMENTAL STORE PROJECT!
        </h2>

        <p className="text-sm sm:text-base text-slate-700 mt-4 max-w-xl mx-auto leading-relaxed">
          Your application has been successfully submitted.
        </p>

        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Your unique application reference number is displayed below.
        </p>

        {/* Reference Number Box */}
        <div className="my-6 p-6 bg-slate-50 border-2 border-blue-200 rounded-2xl max-w-md mx-auto shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Unique Application Reference Number
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-blue-700 tracking-wide mt-1">
            {submittedRefNo}
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={copyRefToClipboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
            >
              <Copy className="w-3.5 h-3.5 text-blue-600" />
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Reference No.'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print Slip</span>
            </button>
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-emerald-800 max-w-xl mx-auto">
          Our authorized team will contact you after reviewing your application.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:p-5 text-xs text-blue-900 text-left max-w-xl mx-auto mt-6 space-y-2">
          <div className="font-bold flex items-center gap-2 text-blue-950">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Next Steps in Your Store Allocation:</span>
          </div>
          <p>
            • Your profile and preferred store location (<strong>{preferredStoreLocation || villageTown}</strong>) have been securely recorded under <strong>{company.name}</strong>&apos;s independent entity records.
          </p>
          <p>
            • Our field verification officer for <strong>{district}, {stateName}</strong> will coordinate with you via phone ({mobileNumber}) or WhatsApp ({whatsappNumber || mobileNumber}).
          </p>
          <p>
            • Please keep your identity documents and shop lease/ownership records ready for verification.
          </p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Submit Another Application
          </button>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Back to Store Information
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden max-w-4xl mx-auto my-6">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black uppercase tracking-wider mb-2 border border-amber-400/30">
              <Store className="w-3.5 h-3.5" />
              <span>OFFICIAL REGISTRATION MODULE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif-title text-white">
              MINI DEPARTMENTAL STORE APPLICATION
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Under Arian Trade Agency · In partnership with Kota Education and Charitable Trust (KECT) & Kota Group India.
            </p>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 transition self-start sm:self-auto cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}
        </div>
      </div>

      {/* FORM BODY */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
        {errorMsg && (
          <div className="p-4 bg-red-50 border-l-4 border-red-600 rounded-r-xl text-xs sm:text-sm text-red-700 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* SECTION 1: APPLICANT PERSONAL DETAILS */}
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>1. Applicant Personal Details</span>
            </h3>
            <p className="text-xs text-slate-500">Provide legal identification details as per official ID cards.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Applicant Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                1. Applicant Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Full name as in Aadhaar card"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 2. Father's / Husband's Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                2. Father's / Husband's Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Father's or spouse's full name"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 3. Date of Birth */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                3. Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 4. Mobile Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                4. Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="10-digit primary mobile number"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 5. WhatsApp Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                5. WhatsApp Number (for Official Updates)
              </label>
              <input
                type="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="WhatsApp number (if different from mobile)"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 6. Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                6. Email Address
              </label>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="applicant@gmail.com"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: RESIDENTIAL & GEOGRAPHICAL LOCATION */}
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>2. Residential Location & Full Address</span>
            </h3>
            <p className="text-xs text-slate-500">Provide complete address details for postal correspondence and background verification.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 7. State */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                7. State <span className="text-red-500">*</span>
              </label>
              <select
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value);
                  setDistrict('');
                }}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 8. District */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                8. District <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                list="district-list"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District name"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
              <datalist id="district-list">
                {districtsInState.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            {/* 9. Mandal / Taluk / Block */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                9. Mandal / Taluk / Block <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={mandalBlock}
                onChange={(e) => setMandalBlock(e.target.value)}
                placeholder="Mandal or Taluk"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 10. Village / Town */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                10. Village / Town <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={villageTown}
                onChange={(e) => setVillageTown(e.target.value)}
                placeholder="Village or Town"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* 11. Complete Residential Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              11. Complete Residential Address <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={residentialAddress}
              onChange={(e) => setResidentialAddress(e.target.value)}
              placeholder="Door No, Street Name, Landmark, PIN Code"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            />
          </div>
        </div>

        {/* SECTION 3: QUALIFICATION & STORE PROPOSAL */}
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span>3. Store Proposal, Qualification & Investment Capacity</span>
            </h3>
            <p className="text-xs text-slate-500">Provide details on educational background, current profession, and desired store capacity.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 12. Educational Qualification */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                12. Educational Qualification <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={educationalQualification}
                onChange={(e) => setEducationalQualification(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="">-- Select Qualification --</option>
                <option value="10th Class (SSC)">10th Class (SSC)</option>
                <option value="Intermediate / 12th Pass">Intermediate / 12th Pass</option>
                <option value="ITI / Diploma">ITI / Polytechnic Diploma</option>
                <option value="Graduate (B.A / B.Com / B.Sc / B.Tech)">Graduate (B.A / B.Com / B.Sc / B.Tech)</option>
                <option value="Post Graduate (M.A / M.Com / M.Sc / MBA)">Post Graduate (M.A / M.Com / M.Sc / MBA)</option>
                <option value="Other Certification">Other Educational Background</option>
              </select>
            </div>

            {/* 13. Current Occupation */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                13. Current Occupation
              </label>
              <input
                type="text"
                value={currentOccupation}
                onChange={(e) => setCurrentOccupation(e.target.value)}
                placeholder="e.g. Unemployed Youth, Small Retailer, Housewife / SHG"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* 14. Preferred Store Location */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                14. Preferred Store Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={preferredStoreLocation}
                onChange={(e) => setPreferredStoreLocation(e.target.value)}
                placeholder="Exact market, junction, street, bus stand, or commercial address proposed for the store"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Indicate if you already own/rent a shop (with approximate sq.ft) or seek guidance in finding a suitable commercial location.
              </span>
            </div>

            {/* 15. Available Investment Capacity */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                15. Available Investment Capacity <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { value: '₹1,00,000 - ₹2,50,000', label: 'Model A · ₹1.0L to ₹2.5L', desc: 'Rural / Village Mini Store' },
                  { value: '₹2,50,000 - ₹5,00,000', label: 'Model B · ₹2.5L to ₹5.0L', desc: 'Mandal / Standard Store' },
                  { value: '₹5,00,000 - ₹10,00,000+', label: 'Model C · ₹5.0L to ₹10.0L+', desc: 'District Super Mini Mart' }
                ].map((tier) => (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() => setInvestmentCapacity(tier.value)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      investmentCapacity === tier.value
                        ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="font-bold text-xs text-slate-900">{tier.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{tier.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: DOCUMENT & PHOTO UPLOADS */}
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>4. Document Uploads</span>
            </h3>
            <p className="text-xs text-slate-500">Upload passport photograph, address proof, and optional shop agreement or bank records.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* 16. Applicant Photograph */}
            <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center bg-slate-50/60 hover:bg-slate-50 transition relative">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-2">
                <User className="w-5 h-5" />
              </div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                16. Applicant Photograph
              </label>
              <p className="text-[11px] text-slate-500 mb-3">Passport size photo (JPG/PNG)</p>

              {photoUrl ? (
                <div className="space-y-2">
                  <div className="w-20 h-20 rounded-xl overflow-hidden mx-auto border border-blue-400 shadow-xs">
                    <img src={photoUrl} alt="Applicant" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700 truncate px-2">{photoName || 'Uploaded'}</div>
                </div>
              ) : (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer transition shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* 17. Address Proof Upload */}
            <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center bg-slate-50/60 hover:bg-slate-50 transition relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                17. Address Proof Upload
              </label>
              <p className="text-[11px] text-slate-500 mb-3">Aadhaar Card, Voter ID, or Electricity Bill</p>

              {addressProofName ? (
                <div className="space-y-1">
                  <span className="inline-block p-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold">
                    ✓ {addressProofName}
                  </span>
                </div>
              ) : (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer transition shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Proof</span>
                  <input type="file" accept=".pdf,image/*" onChange={handleAddressProofUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* 18. Additional Documents Upload */}
            <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center bg-slate-50/60 hover:bg-slate-50 transition relative">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                18. Additional Documents
              </label>
              <p className="text-[11px] text-slate-500 mb-3">Shop rental agreement, bank NOC, or trade license (optional)</p>

              {additionalDocsName ? (
                <div className="space-y-1">
                  <span className="inline-block p-2 bg-purple-50 text-purple-700 rounded-lg text-xs font-semibold">
                    ✓ {additionalDocsName}
                  </span>
                </div>
              ) : (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold cursor-pointer transition shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Document</span>
                  <input type="file" accept=".pdf,image/*" onChange={handleAdditionalDocsUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* THREE REQUIRED BUTTONS: SUBMIT APPLICATION, RESET, BACK */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer border border-slate-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RESET</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 hover:from-blue-600 hover:to-indigo-800 text-white text-xs font-black rounded-xl shadow-lg transition transform hover:scale-102 cursor-pointer uppercase tracking-wider disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
