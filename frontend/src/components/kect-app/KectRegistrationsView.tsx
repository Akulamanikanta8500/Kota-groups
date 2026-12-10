import React, { useState, useEffect } from 'react';
import {
  FileCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Award,
  CreditCard,
  Users,
  Briefcase,
  RefreshCw,
  ExternalLink,
  Copy,
  FileText,
  Clock,
  Edit3
} from 'lucide-react';
import { useKect } from './KectContext';
import { KECT_SKILL_CATEGORIES } from '../../data/kectSkillDevelopmentData';
import { KECT_COMMITTEE_LEVELS, KectCommitteeLevelId, KECT_COMMITTEE_ROLES_BY_LEVEL } from '../../data/kectCommitteesData';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';
import { KectApplicationType, KectNotificationLog, KectUnifiedApplication } from '../../types/kectTypes';
import { KectGeographySelector, KectGeoValue } from './KectGeographySelector';
import { KectDocumentUploader, PendingUploadDoc } from './KectDocumentUploader';
import { KectPrivacyPolicyModal } from './KectPrivacyPolicyModal';
import { KectCardPreview } from './KectCardPreview';
import { downloadKectReceiptPdf } from '../../utils/kectCardPdf';

type PortalSubTab = 'skill_development' | 'welfare_card' | 'committee' | 'dashboard';

export interface KectRegistrationScope {
  state: string;
  district?: string;
  mandal?: string;
  village?: string;
  committeeLevel?: KectCommitteeLevelId;
  locationLabel?: string;
}

interface KectRegistrationsViewProps {
  initialScope?: KectRegistrationScope;
}

function makeDefaultGeo(scope?: KectRegistrationScope): KectGeoValue {
  const targetStateName = scope?.state || 'Andhra Pradesh';
  const st =
    KECT_ALL_36_STATES_UT.find((s) => s.name.toLowerCase() === targetStateName.toLowerCase()) ||
    KECT_ALL_36_STATES_UT[0];
  const matchedPc =
    (scope?.district
      ? st.parliamentaryConstituencies.find((p) =>
          p.districts.some((d) => d.toLowerCase() === scope.district!.toLowerCase())
        )
      : undefined) ||
    st.parliamentaryConstituencies.find((p) => p.name === 'Visakhapatnam') ||
    st.parliamentaryConstituencies[0];
  return {
    state: st.name,
    parliamentaryConstituency: matchedPc?.name || '',
    district: scope?.district || matchedPc?.districts[0] || '',
    assemblyConstituency: matchedPc?.assemblyConstituencies[0] || '',
    mandal: scope?.mandal || matchedPc?.talukas[0] || '',
    village: scope?.village || matchedPc?.villages[0] || ''
  };
}

export const KectRegistrationsView: React.FC<KectRegistrationsViewProps> = ({ initialScope }) => {
  const {
    submitUnifiedApplication,
    lookupApplicantApplications,
    requestApplicantOtp,
    verifyApplicantOtp,
    applicantVerifyTokens,
    updateApplicantContact,
    retryNotification,
    verifyQrRecord,
    notificationLogs
  } = useKect();

  const [activePortalTab, setActivePortalTab] = useState<PortalSubTab>('skill_development');
  const [publicVerifyResult, setPublicVerifyResult] = useState<Record<string, unknown> | null>(null);

  // Skill Development Selection State
  const [selectedSkillCatId, setSelectedSkillCatId] = useState<string>(KECT_SKILL_CATEGORIES[0].id);
  const selectedSkillCat =
    KECT_SKILL_CATEGORIES.find((c) => c.id === selectedSkillCatId) || KECT_SKILL_CATEGORIES[0];
  const [selectedSkillId, setSelectedSkillId] = useState<string>(KECT_SKILL_CATEGORIES[0].skills[0].id);
  const selectedSkillObj =
    selectedSkillCat.skills.find((s) => s.id === selectedSkillId) || selectedSkillCat.skills[0];

  // Committee Selection State
  const [selectedCommLevel, setSelectedCommLevel] = useState<KectCommitteeLevelId>(
    initialScope?.committeeLevel || 'national'
  );
  const currentLevelConfig =
    KECT_COMMITTEE_LEVELS.find((l) => l.id === selectedCommLevel) || KECT_COMMITTEE_LEVELS[0];
  const [selectedCommOptionId, setSelectedCommOptionId] = useState<string>(
    currentLevelConfig.options[0].id
  );
  const currentCommOption =
    currentLevelConfig.options.find((o) => o.id === selectedCommOptionId) || currentLevelConfig.options[0];

  // Sync skillId when category changes
  useEffect(() => {
    if (!selectedSkillCat.skills.some((s) => s.id === selectedSkillId)) {
      setSelectedSkillId(selectedSkillCat.skills[0].id);
    }
  }, [selectedSkillCat, selectedSkillId]);

  // Sync committeeOptionId when level changes
  useEffect(() => {
    if (!currentLevelConfig.options.some((o) => o.id === selectedCommOptionId)) {
      setSelectedCommOptionId(currentLevelConfig.options[0].id);
    }
  }, [currentLevelConfig, selectedCommOptionId]);

  // Shared Form Inputs
  const [geo, setGeo] = useState<KectGeoValue>(() => makeDefaultGeo(initialScope));

  useEffect(() => {
    if (initialScope?.state) {
      setGeo(makeDefaultGeo(initialScope));
      if (initialScope.committeeLevel) {
        setSelectedCommLevel(initialScope.committeeLevel);
      }
    }
  }, [initialScope?.state, initialScope?.district, initialScope?.mandal, initialScope?.village, initialScope?.committeeLevel]);
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [residentialAddress, setResidentialAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [pendingDocs, setPendingDocs] = useState<PendingUploadDoc[]>([]);

  // Skill Specific
  const [educationalQualification, setEducationalQualification] = useState('Intermediate / 12th');
  const [previousExperience, setPreviousExperience] = useState('');
  const [trainingRequired, setTrainingRequired] = useState('Full Practical + Entrepreneurship Kit Training');
  const [preferredTrainingCentre, setPreferredTrainingCentre] = useState(
    selectedSkillObj.defaultCentres[0]
  );
  const [employmentInterest, setEmploymentInterest] = useState<
    'Employment' | 'Self-Employment' | 'Business' | 'SHG Cooperative'
  >('Self-Employment');

  // Welfare Card Specific
  const [occupation, setOccupation] = useState('');
  const [familyDetails, setFamilyDetails] = useState('');
  const [annualFamilyIncome, setAnnualFamilyIncome] = useState('Below Rs. 1,20,000 / Year');
  const [aadhaarNumber, setAadhaarNumber] = useState('');

  // Committee Specific
  const [committeeDesignation, setCommitteeDesignation] = useState(
    KECT_COMMITTEE_ROLES_BY_LEVEL.national[0]
  );

  // Privacy Policy & Declaration
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  // Submission / Errors
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<KectUnifiedApplication | null>(null);
  const [submittedNotifs, setSubmittedNotifs] = useState<KectNotificationLog[]>([]);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  // Applicant Dashboard & Tracking
  const [trackQuery, setTrackQuery] = useState('');
  const [trackDob, setTrackDob] = useState('');
  const [trackedApps, setTrackedApps] = useState<KectUnifiedApplication[]>([]);
  const [trackedNotifs, setTrackedNotifs] = useState<KectNotificationLog[]>([]);
  const [activeDashboardApp, setActiveDashboardApp] = useState<KectUnifiedApplication | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Contact edit modal/panel inside applicant dashboard (requires OTP verification)
  const [editContactMode, setEditContactMode] = useState(false);
  const [editVerifyMobile, setEditVerifyMobile] = useState('');
  const [editOtpChallengeId, setEditOtpChallengeId] = useState<string | null>(null);
  const [editOtpCode, setEditOtpCode] = useState('');
  const [editOtpStagingHint, setEditOtpStagingHint] = useState<string | null>(null);
  const [editOtpBusy, setEditOtpBusy] = useState(false);
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [contactMsg, setContactMsg] = useState<string | null>(null);

  useEffect(() => {
    if (selectedSkillObj.defaultCentres[0]) {
      setPreferredTrainingCentre(selectedSkillObj.defaultCentres[0]);
    }
  }, [selectedSkillObj]);

  useEffect(() => {
    const roles = KECT_COMMITTEE_ROLES_BY_LEVEL[selectedCommLevel];
    if (roles && roles.length > 0) {
      setCommitteeDesignation(roles[0]);
    }
  }, [selectedCommLevel]);

  // Handle #kect-track-, #kect-card-, or #kect-verify- deep links
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash;
      const match = h.match(/^#kect-(track|card|verify)-(.+)$/);
      if (match && match[2]) {
        const mode = match[1];
        const id = decodeURIComponent(match[2]).trim();
        setTrackQuery(id);
        setActivePortalTab('dashboard');
        if (mode === 'verify') {
          verifyQrRecord(id).then((res) => {
            if (res) setPublicVerifyResult(res);
          });
        }
        lookupApplicantApplications(id)
          .then((res) => {
            setTrackedApps(res.applications);
            setTrackedNotifs(res.notifications);
            if (res.applications[0]) setActiveDashboardApp(res.applications[0]);
          })
          .catch(() => {});
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [lookupApplicantApplications, verifyQrRecord]);

  const handlePhotoChange = (dataUrl: string, fileName?: string) => {
    setPhotoUrl(dataUrl);
    if (fileName) {
      setPendingDocs((prev) => [
        ...prev.filter((d) => d.docType !== 'photo'),
        {
          docType: 'photo',
          label: 'Applicant Photograph',
          fileName,
          mimeType: 'image/jpeg',
          sizeBytes: dataUrl.length,
          dataUrl
        }
      ]);
    }
  };

  const resetFormFields = () => {
    setFullName('');
    setFatherOrHusbandName('');
    setDob('');
    setGender('');
    setBloodGroup('');
    setMobile('');
    setWhatsapp('');
    setEmail('');
    setResidentialAddress('');
    setPincode('');
    setPhotoUrl('');
    setPendingDocs([]);
    setPreviousExperience('');
    setOccupation('');
    setFamilyDetails('');
    setAadhaarNumber('');
    setPrivacyAccepted(false);
    setDeclarationAccepted(false);
  };

  const handleSubmitForm = async (e: React.FormEvent, trackType: KectApplicationType) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !fatherOrHusbandName.trim() || !mobile.trim() || !residentialAddress.trim()) {
      setFormError('Please complete all required applicant fields (Name, Father/Husband Name, 10-digit Mobile, Address).');
      return;
    }
    if (!/^[0-9]{10}$/.test(mobile.trim())) {
      setFormError('Please enter a valid 10-digit Indian Mobile Number.');
      return;
    }
    if (!privacyAccepted) {
      setFormError('You must read and accept the mandatory KECT INDIA Privacy Policy consent checkbox.');
      return;
    }
    if (!declarationAccepted) {
      setFormError('Please confirm the Applicant Declaration before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const basePayload = {
        type: trackType,
        privacyConsentAccepted: privacyAccepted,
        privacyConsentTimestamp: now,
        declarationAccepted,
        fullName: fullName.trim(),
        fatherOrHusbandName: fatherOrHusbandName.trim(),
        dob,
        gender: gender || undefined,
        bloodGroup: bloodGroup || undefined,
        mobile: mobile.trim(),
        whatsapp: (whatsapp || mobile).trim(),
        email: email.trim(),
        residentialAddress: residentialAddress.trim(),
        pincode: pincode.trim(),
        photoUrl: photoUrl || '/assets/tiles/founder_kota_narasimha_murthy.jpg',
        state: geo.state,
        district: geo.district,
        parliamentaryConstituency: geo.parliamentaryConstituency,
        assemblyConstituency: geo.assemblyConstituency,
        mandal: geo.mandal,
        village: geo.village,
        educationalQualification,
        previousExperience
      };

      const specializedPayload =
        trackType === 'skill_development'
          ? {
              ...basePayload,
              skillCategoryId: selectedSkillCat.id,
              skillCategoryName: selectedSkillCat.name,
              skillId: selectedSkillObj.id,
              skillCode: selectedSkillObj.code,
              skillName: selectedSkillObj.name,
              trainingRequired,
              preferredTrainingCentre,
              employmentInterest
            }
          : trackType === 'welfare_card'
          ? {
              ...basePayload,
              occupation,
              familyDetails,
              annualFamilyIncome,
              aadhaarNumber
            }
          : {
              ...basePayload,
              occupation,
              committeeLevel: selectedCommLevel,
              committeeLevelLabel: currentLevelConfig.label,
              committeeOptionId: currentCommOption.id,
              committeeOptionCode: currentCommOption.code,
              committeeCategoryName: currentCommOption.name,
              committeeDesignation:
                selectedCommLevel === 'village' ? currentCommOption.name : committeeDesignation,
              seatSlot: currentCommOption.seatSlot
            };

      const res = await submitUnifiedApplication(specializedPayload, pendingDocs);
      setSubmittedApp(res.application);
      setSubmittedNotifs(res.notifications);
      setActiveDashboardApp(res.application);
      setTrackedApps([res.application]);
      setTrackedNotifs(res.notifications);
      setActivePortalTab('dashboard');
      resetFormFields();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setTrackError(null);
    if (!trackQuery.trim()) {
      setTrackError('Please enter your Application ID or 10-digit Registered Mobile Number.');
      return;
    }
    try {
      const res = await lookupApplicantApplications(trackQuery.trim(), trackDob || undefined);
      setTrackedApps(res.applications);
      setTrackedNotifs(res.notifications);
      setActiveDashboardApp(res.applications[0] || null);
      setSubmittedApp(null);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Record not found.');
    }
  };

  const handleRetryNotif = async (notifId: string) => {
    setRetryingId(notifId);
    try {
      const updated = await retryNotification(notifId);
      setTrackedNotifs((prev) => prev.map((n) => (n.id === notifId ? updated : n)));
      setSubmittedNotifs((prev) => prev.map((n) => (n.id === notifId ? updated : n)));
    } finally {
      setRetryingId(null);
    }
  };

  const handleRequestEditOtp = async () => {
    if (!activeDashboardApp) return;
    setContactMsg(null);
    const isMasked = /[X*]/i.test(activeDashboardApp.mobile || '');
    const verificationMobile = (isMasked ? editVerifyMobile : activeDashboardApp.mobile).replace(/\D/g, '').slice(-10);
    if (verificationMobile.length < 10) {
      setContactMsg('Please enter your 10-digit registered mobile number first.');
      return;
    }
    setEditOtpBusy(true);
    try {
      const res = await requestApplicantOtp(activeDashboardApp.applicationId, verificationMobile);
      setEditOtpChallengeId(res.challengeId);
      setEditOtpStagingHint(res.stagingOtp ? `Staging OTP: ${res.stagingOtp}` : res.gatewayMessage);
      setContactMsg(res.gatewayMessage);
    } catch (err) {
      setContactMsg(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setEditOtpBusy(false);
    }
  };

  const handleVerifyEditOtp = async () => {
    if (!activeDashboardApp || !editOtpChallengeId) return;
    setContactMsg(null);
    const isMasked = /[X*]/i.test(activeDashboardApp.mobile || '');
    const verificationMobile = (isMasked ? editVerifyMobile : activeDashboardApp.mobile).replace(/\D/g, '').slice(-10);
    setEditOtpBusy(true);
    try {
      await verifyApplicantOtp(
        activeDashboardApp.applicationId,
        editOtpChallengeId,
        verificationMobile,
        editOtpCode
      );
      setContactMsg('Mobile OTP verified. You may now save permitted contact updates.');
    } catch (err) {
      setContactMsg(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setEditOtpBusy(false);
    }
  };

  const handleSaveContact = async () => {
    if (!activeDashboardApp) return;
    setContactMsg(null);
    const isMasked = /[X*]/i.test(activeDashboardApp.mobile || '');
    const verificationMobile = (isMasked ? editVerifyMobile : activeDashboardApp.mobile).replace(/\D/g, '').slice(-10);
    if (verificationMobile.length < 10) {
      setContactMsg('Please enter your 10-digit registered mobile number to verify this update.');
      return;
    }
    const existingToken = applicantVerifyTokens[activeDashboardApp.applicationId];
    if (!existingToken) {
      setContactMsg('Please complete 6-digit SMS OTP verification first.');
      return;
    }
    try {
      const updated = await updateApplicantContact(
        activeDashboardApp.applicationId,
        verificationMobile,
        {
          whatsapp: editWhatsapp.trim() || undefined,
          email: editEmail.trim() || undefined,
          residentialAddress: editAddress.trim() || undefined
        },
        existingToken
      );
      setActiveDashboardApp(updated);
      setEditContactMode(false);
      setEditVerifyMobile('');
      setEditOtpChallengeId(null);
      setEditOtpCode('');
      setEditOtpStagingHint(null);
      setContactMsg('Contact details updated in database.');
    } catch (err) {
      setContactMsg(err instanceof Error ? err.message : 'Failed to update contact details.');
    }
  };

  const activeNotifsForView = activeDashboardApp
    ? [...trackedNotifs, ...submittedNotifs, ...notificationLogs]
        .filter((n) => n.applicationId === activeDashboardApp.applicationId)
        .filter((n, idx, arr) => arr.findIndex((x) => x.id === n.id) === idx)
    : [];

  return (
    <div className="space-y-6 pb-16">
      {/* Registration Portal Header */}
      <div className="bg-gradient-to-r from-[#241208] via-[#33170b] to-[#241208] p-5 rounded-2xl border border-amber-900/50 text-amber-50 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-amber-300">
                KECT INDIA Registration Portal · {initialScope?.locationLabel ? `${initialScope.locationLabel} Scope` : 'Main Admin Verified Workflow'}
              </span>
              <h2 className="text-lg sm:text-xl font-black text-amber-100 mt-0.5">
                Skill Development, Welfare Cards & Committee Registrations
              </h2>
            </div>
          </div>

          <div className="text-xs text-amber-200/80 bg-black/35 px-3 py-2 rounded-xl border border-amber-900/40 flex items-center gap-2 shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>ID Cards Issued Strictly After Main Admin Approval</span>
          </div>
        </div>

        {/* 4 Clean Single-Line Registration Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-5 bg-black/40 p-1.5 rounded-xl border border-amber-900/40">
          <button
            type="button"
            onClick={() => {
              setActivePortalTab('skill_development');
              setFormError(null);
            }}
            className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activePortalTab === 'skill_development'
                ? 'bg-amber-500 text-stone-950 shadow'
                : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            <span>Skill Development</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActivePortalTab('welfare_card');
              setFormError(null);
            }}
            className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activePortalTab === 'welfare_card'
                ? 'bg-amber-500 text-stone-950 shadow'
                : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>Welfare Card Application</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActivePortalTab('committee');
              setFormError(null);
            }}
            className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activePortalTab === 'committee'
                ? 'bg-amber-500 text-stone-950 shadow'
                : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Committee Registration</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('dashboard')}
            className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activePortalTab === 'dashboard'
                ? 'bg-amber-500 text-stone-950 shadow'
                : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Status & ID Card Portal</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: SKILL DEVELOPMENT APPLICATION SYSTEM (7 CATEGORIES, 61 SKILLS) */}
      {/* =================================================================== */}
      {activePortalTab === 'skill_development' && (
        <form onSubmit={(e) => handleSubmitForm(e, 'skill_development')} className="space-y-5">
          {/* Step 1: Category & Individual Skill Dropdowns */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-3">
              <div>
                <h3 className="text-base font-bold text-amber-100">
                  Step 1 · Select Skill Development Category & Individual Skill
                </h3>
                <p className="text-xs text-amber-300/80">
                  Every selected skill opens a dedicated application form routed to your State, District, Mandal & Village.
                </p>
              </div>
              <span className="font-mono text-xs text-amber-300 bg-black/40 px-3 py-1 rounded-lg border border-amber-800/50 shrink-0">
                Code: {selectedSkillObj.code}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-amber-300 font-semibold mb-1.5">
                  Select Skill Development Category (7 Dropdowns) *
                </label>
                <select
                  value={selectedSkillCatId}
                  onChange={(e) => setSelectedSkillCatId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-black/50 border border-amber-700/60 rounded-xl text-amber-100 font-semibold focus:outline-none focus:border-amber-400"
                >
                  {KECT_SKILL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.order}. {cat.name} ({cat.skills.length} Skills)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-amber-200/75 mt-1.5">{selectedSkillCat.description}</p>
              </div>

              <div>
                <label className="block text-amber-300 font-semibold mb-1.5">
                  Select Individual Skill in {selectedSkillCat.name} *
                </label>
                <select
                  value={selectedSkillId}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-black/50 border border-amber-700/60 rounded-xl text-amber-100 font-semibold focus:outline-none focus:border-amber-400"
                >
                  {selectedSkillCat.skills.map((skill, idx) => (
                    <option key={skill.id} value={skill.id}>
                      {idx + 1}. {skill.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-emerald-300 mt-1.5">
                  Duration: {selectedSkillObj.duration} · Livelihood Scope: {selectedSkillObj.selfEmploymentScope}
                </p>
              </div>
            </div>

            {/* Individual Application Banner */}
            <div className="bg-[#241208] p-3.5 rounded-xl border border-amber-600/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-amber-400 font-semibold">Dedicated Individual Form Active:</span>{' '}
                <strong className="text-white">{selectedSkillObj.name}</strong> ({selectedSkillCat.name})
              </div>
              <span className="text-[11px] text-amber-200/80">
                Required Supporting Docs: {selectedSkillObj.requiredDocuments.join(', ')}
              </span>
            </div>
          </div>

          {/* Step 2: Applicant Details */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              Step 2 · Applicant Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-amber-300 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter Applicant Full Name"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Father's / Husband's Name *</label>
                <input
                  type="text"
                  required
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  placeholder="Father's or Husband's Name"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Gender (Optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Prefer not to specify / Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Blood Group (Optional)</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Select Blood Group</option>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Mobile Number (10 Digits) *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                  placeholder="WhatsApp 10-digit number"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="applicant@example.com"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-amber-300 font-medium mb-1">Complete Address *</label>
                <input
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  placeholder="Door No, Street, Landmark, Pincode"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
            </div>
          </div>

          {/* Step 3: 6-Level Location Details */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              Step 3 · Location Details (State → District → PC → Assembly → Mandal → Village)
            </h3>
            <KectGeographySelector value={geo} onChange={setGeo} />
          </div>

          {/* Step 4: Skill Training Specific Details */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              Step 4 · Skill Development & Training Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-amber-300 font-medium mb-1">Educational Qualification *</label>
                <select
                  value={educationalQualification}
                  onChange={(e) => setEducationalQualification(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="Primary / Below 10th">Primary / Below 10th</option>
                  <option value="10th / SSC">10th / SSC</option>
                  <option value="Intermediate / 12th">Intermediate / 12th</option>
                  <option value="ITI / Polytechnic Diploma">ITI / Polytechnic Diploma</option>
                  <option value="Graduation (B.A / B.Com / B.Sc / B.Tech)">Graduation</option>
                  <option value="Post Graduation">Post Graduation</option>
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Previous Skill / Experience</label>
                <input
                  type="text"
                  value={previousExperience}
                  onChange={(e) => setPreviousExperience(e.target.value)}
                  placeholder="e.g. Beginner / 2 yrs SHG experience"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Training Required</label>
                <select
                  value={trainingRequired}
                  onChange={(e) => setTrainingRequired(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="Full Practical + Entrepreneurship Kit Training">
                    Full Practical + Entrepreneurship Kit Training
                  </option>
                  <option value="Hands-On Machinery Operation & Packaging">
                    Hands-On Machinery Operation & Packaging
                  </option>
                  <option value="Refresher Certification & Market Linkage">
                    Refresher Certification & Market Linkage
                  </option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-amber-300 font-medium mb-1">Preferred Training Centre</label>
                <select
                  value={preferredTrainingCentre}
                  onChange={(e) => setPreferredTrainingCentre(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  {selectedSkillObj.defaultCentres.map((centre) => (
                    <option key={centre} value={centre}>
                      {centre}
                    </option>
                  ))}
                  <option value={`${geo.mandal} KECT Training Unit (${geo.district})`}>
                    {geo.mandal} KECT Training Unit ({geo.district})
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Career / Enterprise Goal *</label>
                <select
                  value={employmentInterest}
                  onChange={(e) =>
                    setEmploymentInterest(
                      e.target.value as 'Employment' | 'Self-Employment' | 'Business' | 'SHG Cooperative'
                    )
                  }
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="Self-Employment">Self-Employment Unit</option>
                  <option value="Employment">Employment at KECT Manufacturing Centre</option>
                  <option value="Business">Small Business / Supply Partner</option>
                  <option value="SHG Cooperative">Women SHG Cooperative Unit</option>
                </select>
              </div>
            </div>
          </div>

          {/* Step 5: Upload & Live Camera */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-base font-bold text-amber-100">
              Step 5 · Photo Capture & Protected Document Uploads
            </h3>
            <KectDocumentUploader
              photoDataUrl={photoUrl}
              onPhotoChange={handlePhotoChange}
              documents={pendingDocs}
              onDocumentsChange={setPendingDocs}
              includeEducation={true}
            />
          </div>

          {/* Step 6: Privacy Policy & Declaration */}
          {renderPrivacyAndSubmitBlock(
            `Skill Development – ${selectedSkillObj.name}`,
            `Submit ${selectedSkillObj.name} Application`
          )}
        </form>
      )}

      {/* =================================================================== */}
      {/* TAB 2: WELFARE CARD APPLICATION SYSTEM (21 SPECIFIED FIELDS)        */}
      {/* =================================================================== */}
      {activePortalTab === 'welfare_card' && (
        <form onSubmit={(e) => handleSubmitForm(e, 'welfare_card')} className="space-y-5">
          <div className="bg-[#351e13] p-5 rounded-2xl border border-emerald-700/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-3">
              <div>
                <h3 className="text-base font-bold text-amber-100">
                  KECT INDIA National Health & Social Welfare Card Application Form
                </h3>
                <p className="text-xs text-amber-300/80">
                  Complete all 21 statutory fields. Welfare Card PDF (Front & Back) unlocks strictly after Main Admin verification & approval.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-lg shrink-0">
                Registration → Applications → Welfare Card
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-amber-300 font-medium mb-1">1. Applicant Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name as per Aadhaar"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">2. Father's / Husband's Name *</label>
                <input
                  type="text"
                  required
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  placeholder="Father / Husband Name"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">3. Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">4. Gender *</label>
                <select
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Select Gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Blood Group (Optional)</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Select Blood Group</option>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">5. Mobile Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Mobile"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">6. WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit WhatsApp"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">7. Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="applicant@example.com"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">15. Occupation *</label>
                <input
                  type="text"
                  required
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Agricultural Labour / Artisan / Homemaker"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">17. Annual Family Income *</label>
                <select
                  value={annualFamilyIncome}
                  onChange={(e) => setAnnualFamilyIncome(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="Below Rs. 60,000 / Year">Below Rs. 60,000 / Year</option>
                  <option value="Below Rs. 1,20,000 / Year">Below Rs. 1,20,000 / Year</option>
                  <option value="Rs. 1,20,000 – Rs. 2,50,000 / Year">Rs. 1,20,000 – Rs. 2,50,000 / Year</option>
                  <option value="Above Rs. 2,50,000 / Year">Above Rs. 2,50,000 / Year</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-amber-300 font-medium mb-1">14. Full Residential Address *</label>
                <input
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  placeholder="House No, Colony/Street, Landmark, Pincode"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Aadhaar Reference (Masked / Last 4 digits)</label>
                <input
                  type="text"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  placeholder="XXXX-XXXX-1234"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-amber-300 font-medium mb-1">16. Family Details (Members / Dependents) *</label>
                <textarea
                  rows={2}
                  required
                  value={familyDetails}
                  onChange={(e) => setFamilyDetails(e.target.value)}
                  placeholder="List spouse, children, elderly parents or dependents residing in the household"
                  className="w-full px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              8–13. Geographical Constituency & Panchayat Mapping
            </h3>
            <KectGeographySelector value={geo} onChange={setGeo} />
          </div>

          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-base font-bold text-amber-100">
              18–21. Photograph, Aadhaar / Identity Proof, Address Proof & Other Documents
            </h3>
            <KectDocumentUploader
              photoDataUrl={photoUrl}
              onPhotoChange={handlePhotoChange}
              documents={pendingDocs}
              onDocumentsChange={setPendingDocs}
              includeEducation={false}
            />
          </div>

          {renderPrivacyAndSubmitBlock('Welfare Card Application', 'Submit Welfare Card Application')}
        </form>
      )}

      {/* =================================================================== */}
      {/* TAB 3: COMMITTEE REGISTRATION (ALL 5 LEVELS & POSITIONS)            */}
      {/* =================================================================== */}
      {activePortalTab === 'committee' && (
        <form onSubmit={(e) => handleSubmitForm(e, 'committee')} className="space-y-5">
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-3">
              <div>
                <h3 className="text-base font-bold text-amber-100">
                  Step 1 · Select Committee Level & Individual Committee Category
                </h3>
                <p className="text-xs text-amber-300/80">
                  Approved members automatically join the Our Team geographical directory and receive a dedicated Committee ID Card.
                </p>
              </div>
              <span className="font-mono text-xs text-amber-300 bg-black/40 px-3 py-1 rounded-lg border border-amber-800/50 shrink-0">
                {currentCommOption.code}
              </span>
            </div>

            {/* 5 Level Toggle Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {KECT_COMMITTEE_LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSelectedCommLevel(lvl.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    selectedCommLevel === lvl.id
                      ? 'bg-amber-500 text-stone-950 border-amber-400 shadow'
                      : 'bg-black/40 text-amber-200 border-amber-900/50 hover:bg-white/5'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-amber-300 font-semibold mb-1.5">
                  {currentLevelConfig.dropdownTitle} Dropdown *
                </label>
                <select
                  value={selectedCommOptionId}
                  onChange={(e) => setSelectedCommOptionId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-black/50 border border-amber-700/60 rounded-xl text-amber-100 font-semibold focus:outline-none focus:border-amber-400"
                >
                  {currentLevelConfig.options.map((opt, idx) => (
                    <option key={opt.id} value={opt.id}>
                      {idx + 1}. {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-amber-300 font-semibold mb-1.5">
                  Preferred Committee Designation *
                </label>
                {selectedCommLevel === 'village' ? (
                  <input
                    type="text"
                    readOnly
                    value={currentCommOption.name}
                    className="w-full min-h-[44px] px-3 py-2 bg-black/40 border border-amber-900/60 rounded-xl text-emerald-300 font-bold"
                  />
                ) : (
                  <select
                    value={committeeDesignation}
                    onChange={(e) => setCommitteeDesignation(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 bg-black/50 border border-amber-700/60 rounded-xl text-amber-100 font-semibold"
                  >
                    {KECT_COMMITTEE_ROLES_BY_LEVEL[selectedCommLevel].map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-4">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              Step 2 · Applicant Personal & Additional Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-amber-300 font-medium mb-1">Applicant Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Father's / Husband's Name *</label>
                <input
                  type="text"
                  required
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Blood Group (Optional)</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Select Blood Group</option>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Educational Qualification</label>
                <input
                  type="text"
                  value={educationalQualification}
                  onChange={(e) => setEducationalQualification(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Occupation</label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-medium mb-1">Previous Social / Committee Experience</label>
                <input
                  type="text"
                  value={previousExperience}
                  onChange={(e) => setPreviousExperience(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-amber-300 font-medium mb-1">Residential Address *</label>
                <input
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Relevant Geographical Fields */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-base font-bold text-amber-100 border-b border-amber-900/40 pb-2">
              Step 3 · Relevant Geographical Jurisdiction ({currentLevelConfig.label})
            </h3>
            <KectGeographySelector
              value={geo}
              onChange={setGeo}
              visibleFields={currentLevelConfig.requiredGeoFields}
            />
          </div>

          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-base font-bold text-amber-100">
              Step 4 · Photo Capture & Verification Documents
            </h3>
            <KectDocumentUploader
              photoDataUrl={photoUrl}
              onPhotoChange={handlePhotoChange}
              documents={pendingDocs}
              onDocumentsChange={setPendingDocs}
              includeEducation={true}
            />
          </div>

          {renderPrivacyAndSubmitBlock(
            `${currentLevelConfig.label} – ${currentCommOption.name}`,
            `Submit ${currentCommOption.name} Application`
          )}
        </form>
      )}

      {/* =================================================================== */}
      {/* TAB 4: APPLICANT DASHBOARD, RECEIPT, NOTIFICATIONS & ID CARD        */}
      {/* =================================================================== */}
      {activePortalTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Submission Confirmation Banner */}
          {submittedApp && (
            <div className="bg-emerald-950/60 border-2 border-emerald-500/60 rounded-2xl p-5 text-amber-50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-emerald-200">
                      Application Submitted Successfully! (Pending Main Admin Approval)
                    </h3>
                    <p className="text-xs text-emerald-100/90 mt-0.5">
                      Application ID: <span className="font-mono font-bold text-amber-300">{submittedApp.applicationId}</span> ·
                      Routed to: {submittedApp.state} → {submittedApp.district} → {submittedApp.mandal}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadKectReceiptPdf(submittedApp)}
                  className="min-h-[42px] px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Download Acknowledgement Receipt (PDF)</span>
                </button>
              </div>

              <div className="bg-black/40 p-3 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="truncate">
                  <span className="text-amber-300 font-semibold">Unique Confirmation & Tracking Link: </span>
                  <span className="font-mono text-amber-100">{submittedApp.trackingLink}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(submittedApp.trackingLink);
                    setCopyToast('Tracking link copied!');
                    setTimeout(() => setCopyToast(null), 2500);
                  }}
                  className="px-3 py-1.5 bg-black/50 border border-amber-500/40 rounded-lg text-amber-200 font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copyToast || 'Copy Link'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Applicant Status Search Box */}
          <form onSubmit={handleLookup} className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-amber-100">
              Applicant Personal Dashboard · Track Status, Download ID / Welfare Card & View Notifications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                placeholder="Application ID (e.g. KECT-SD-2026-...) or Registered Mobile"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                className="sm:col-span-2 min-h-[44px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 placeholder-amber-400/50"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  value={trackDob}
                  onChange={(e) => setTrackDob(e.target.value)}
                  title="Optional DOB verification when searching by mobile"
                  className="flex-1 min-h-[44px] px-2.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs cursor-pointer shrink-0"
                >
                  Search Record
                </button>
              </div>
            </div>
            {trackError && (
              <div className="text-xs text-red-300 bg-red-950/50 border border-red-500/40 p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{trackError}</span>
              </div>
            )}
          </form>

          {trackedApps.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {trackedApps.map((app) => (
                <button
                  key={app.applicationId}
                  type="button"
                  onClick={() => setActiveDashboardApp(app)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    activeDashboardApp?.applicationId === app.applicationId
                      ? 'bg-amber-500 text-stone-950 border-amber-400'
                      : 'bg-black/40 text-amber-200 border-amber-900/40'
                  }`}
                >
                  {app.applicationId} ({app.status})
                </button>
              ))}
            </div>
          )}

          {publicVerifyResult && (
            <div className="bg-emerald-950/60 border-2 border-emerald-500/60 rounded-2xl p-5 text-xs space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-500/30 pb-2">
                <span className="font-black text-emerald-300 text-sm">
                  Public Official COD & QR Verification Result
                </span>
                <button
                  type="button"
                  onClick={() => setPublicVerifyResult(null)}
                  className="text-amber-300 hover:text-white font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <span className="text-amber-300 block">COD Number</span>
                  <strong className="font-mono text-white">{String(publicVerifyResult.codNumber || publicVerifyResult.cardNumber)}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Card Type</span>
                  <strong className="text-white">{String(publicVerifyResult.cardType || publicVerifyResult.category)}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Candidate Name</span>
                  <strong className="text-white">{String(publicVerifyResult.fullName)}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Committee Level / Welfare Category</span>
                  <strong className="text-amber-100">{String(publicVerifyResult.committeeLevel || publicVerifyResult.category)}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Issuing Authority</span>
                  <strong className="text-emerald-300">{String(publicVerifyResult.issuingAuthority || 'KECTINDIA')}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Trust Registration No.</span>
                  <strong className="font-mono text-emerald-300">{String(publicVerifyResult.trustRegistrationNumber || '176/2008')}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Issue Date</span>
                  <strong className="text-white">{String(publicVerifyResult.issueDate || '—')}</strong>
                </div>
                <div>
                  <span className="text-amber-300 block">Card Status</span>
                  <strong className={publicVerifyResult.cardStatus === 'Active' ? 'text-emerald-300' : 'text-red-300'}>
                    {String(publicVerifyResult.cardStatus || publicVerifyResult.status)}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {activeDashboardApp && (
            <div className="space-y-6">
              {/* Progress Bar & Summary */}
              <div className="bg-[#331c12] p-5 rounded-2xl border border-amber-700/50 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-amber-300 font-bold">{activeDashboardApp.applicationId}</span>
                      {activeDashboardApp.codNumber && (
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                          COD: {activeDashboardApp.codNumber}
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-black text-amber-100">{activeDashboardApp.fullName}</h4>
                    <p className="text-xs text-amber-300/80">
                      {activeDashboardApp.skillName || activeDashboardApp.committeeCategoryName || 'Welfare Card Application'} ·{' '}
                      {activeDashboardApp.village}, {activeDashboardApp.mandal}, {activeDashboardApp.district}, {activeDashboardApp.state}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                        activeDashboardApp.status === 'Approved'
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50'
                          : activeDashboardApp.status === 'Rejected'
                          ? 'bg-red-950/60 text-red-300 border-red-500/50'
                          : 'bg-amber-950/60 text-amber-300 border-amber-500/50'
                      }`}
                    >
                      {activeDashboardApp.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const hasMasked = /[X*]/i.test(activeDashboardApp.mobile || '');
                        setEditVerifyMobile(hasMasked ? '' : activeDashboardApp.mobile);
                        setEditWhatsapp(hasMasked ? '' : activeDashboardApp.whatsapp);
                        setEditEmail(hasMasked ? '' : activeDashboardApp.email);
                        setEditAddress(hasMasked ? '' : activeDashboardApp.residentialAddress);
                        setEditContactMode(!editContactMode);
                      }}
                      className="px-3 py-1.5 bg-black/50 border border-amber-500/40 rounded-lg text-xs text-amber-200 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Update Contact Info</span>
                    </button>
                  </div>
                </div>

                {activeDashboardApp.allocatedTrainingCentre && (
                  <div className="text-xs bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl text-emerald-200">
                    <strong>Allocated Training Centre:</strong> {activeDashboardApp.allocatedTrainingCentre}
                  </div>
                )}

                {activeDashboardApp.rejectionReason && (
                  <div className="text-xs bg-red-950/50 border border-red-500/40 p-3 rounded-xl text-red-200">
                    <strong>Rejection Reason:</strong> {activeDashboardApp.rejectionReason}
                  </div>
                )}

                {activeDashboardApp.requestedDocsNote && activeDashboardApp.status === 'Additional Documents Requested' && (
                  <div className="text-xs bg-amber-950/60 border border-amber-500/40 p-3 rounded-xl text-amber-200">
                    <strong>Admin Note (Additional Docs Needed):</strong> {activeDashboardApp.requestedDocsNote}
                  </div>
                )}

                {editContactMode && (
                  <div className="bg-black/40 p-4 rounded-xl border border-amber-700/50 space-y-3 text-xs">
                    {/[X*]/i.test(activeDashboardApp.mobile || '') && (
                      <div>
                        <label className="block text-amber-300 font-semibold mb-1">
                          Confirm Registered 10-Digit Mobile ({activeDashboardApp.mobile}) *
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          value={editVerifyMobile}
                          onChange={(e) => setEditVerifyMobile(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter 10-digit registered mobile"
                          className="w-full sm:w-72 px-3 py-2 bg-black/50 border border-amber-700/70 rounded-lg text-amber-100"
                        />
                      </div>
                    )}

                    {/* Step 1: Mandatory OTP Verification */}
                    <div className="p-3 bg-black/30 border border-amber-800/40 rounded-lg space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-amber-300 font-bold">
                          OTP Identity Verification{' '}
                          {applicantVerifyTokens[activeDashboardApp.applicationId]
                            ? '· Verified'
                            : '· Required'}
                        </span>
                        <button
                          type="button"
                          disabled={editOtpBusy}
                          onClick={handleRequestEditOtp}
                          className="px-3 py-1.5 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/50 text-amber-200 font-bold rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          {editOtpBusy ? 'Sending...' : editOtpChallengeId ? 'Resend OTP' : 'Send 6-Digit OTP'}
                        </button>
                      </div>
                      {editOtpStagingHint && (
                        <div className="text-[11px] text-amber-200/90 font-mono">{editOtpStagingHint}</div>
                      )}
                      {editOtpChallengeId && !applicantVerifyTokens[activeDashboardApp.applicationId] && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={editOtpCode}
                            onChange={(e) => setEditOtpCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter 6-digit OTP"
                            className="w-40 px-3 py-1.5 bg-black/50 border border-amber-700/70 rounded-lg text-amber-100 font-mono"
                          />
                          <button
                            type="button"
                            disabled={editOtpBusy || editOtpCode.length !== 6}
                            onClick={handleVerifyEditOtp}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer disabled:opacity-50"
                          >
                            Verify OTP
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="tel"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                        placeholder="New WhatsApp Number (optional)"
                        className="px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                      />
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="New Email Address (optional)"
                        className="px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                      />
                      <input
                        type="text"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="New Residential Address (optional)"
                        className="px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleSaveContact}
                        className="px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-lg cursor-pointer"
                      >
                        Save Permitted Contact Update
                      </button>
                      {contactMsg && <span className="text-emerald-300">{contactMsg}</span>}
                    </div>
                  </div>
                )}

                {/* History Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-black/35 p-3 rounded-xl border border-emerald-500/30">
                    <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Stage 1 · Submitted & Routed</span>
                    </div>
                    <p className="text-amber-200/80 mt-1">
                      Saved in {activeDashboardApp.state} / {activeDashboardApp.district}
                    </p>
                  </div>
                  <div className="bg-black/35 p-3 rounded-xl border border-amber-700/40">
                    <div className="font-bold text-amber-300 flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>Stage 2 · Jurisdiction Verification</span>
                    </div>
                    <p className="text-amber-200/80 mt-1">
                      {activeDashboardApp.verifiedByJurisdiction || 'Awaiting State/District/Mandal scrutiny'}
                    </p>
                  </div>
                  <div className="bg-black/35 p-3 rounded-xl border border-amber-700/40">
                    <div
                      className={`font-bold flex items-center gap-1.5 ${
                        activeDashboardApp.status === 'Approved' ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      <span>Stage 3 · Main Admin Seal & Card</span>
                    </div>
                    <p className="text-amber-200/80 mt-1">
                      {activeDashboardApp.status === 'Approved'
                        ? `Approved (COD: ${activeDashboardApp.codNumber || activeDashboardApp.issuedCardNumber}) · ${activeDashboardApp.cardStatus || 'Active'}`
                        : 'Pending Main Admin Final Approval'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Renderer (Receipt always enabled, Official Card unlocked ONLY if Approved) */}
              <KectCardPreview application={activeDashboardApp} />

              {/* WhatsApp / Email / SMS Notification Delivery Status & Retry */}
              <div className="bg-[#331c12] p-5 rounded-2xl border border-amber-900/50 space-y-3">
                <h4 className="text-sm font-bold text-amber-100">
                  Notification Delivery Logs (WhatsApp · Email · SMS) & Retry Controls
                </h4>
                {activeNotifsForView.length === 0 ? (
                  <p className="text-xs text-amber-300/70">No notifications recorded yet for this application.</p>
                ) : (
                  <div className="space-y-2">
                    {activeNotifsForView.map((ntf) => (
                      <div
                        key={ntf.id}
                        className="p-3 bg-black/40 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-amber-300">{ntf.channel}</span>
                            <span className="text-amber-100 font-semibold">{ntf.stage}</span>
                            <span className="font-mono text-[11px] text-amber-200/80">{ntf.recipient}</span>
                          </div>
                          <p className="text-[11px] text-amber-200/75 truncate">{ntf.providerResponse}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              ntf.status === 'Dispatched'
                                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                                : 'bg-amber-950/60 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            {ntf.status} (Try #{ntf.attempts})
                          </span>
                          <button
                            type="button"
                            disabled={retryingId === ntf.id}
                            onClick={() => handleRetryNotif(ntf.id)}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className={`w-3 h-3 ${retryingId === ntf.id ? 'animate-spin' : ''}`} />
                            <span>Retry</span>
                          </button>
                          {ntf.channel === 'WhatsApp' &&
                            ntf.recipient &&
                            !/[X*]/i.test(ntf.recipient) &&
                            ntf.recipient.replace(/\D/g, '').length >= 10 && (
                            <a
                              href={`https://wa.me/91${ntf.recipient.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                                `${ntf.subject} - Track: ${ntf.trackingLink}`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg text-[11px] flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Privacy Policy Modal */}
      <KectPrivacyPolicyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        contextTitle={
          activePortalTab === 'skill_development'
            ? `Skill Development (${selectedSkillObj.name})`
            : activePortalTab === 'welfare_card'
            ? 'Welfare Card Application'
            : `${currentLevelConfig.label} Registration`
        }
      />
    </div>
  );

  function renderPrivacyAndSubmitBlock(policyContext: string, submitLabel: string) {
    return (
      <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-700/50 space-y-4">
        <div className="space-y-2.5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-black/35 p-3 rounded-xl border border-amber-900/40">
            <label className="flex items-start gap-2.5 cursor-pointer text-amber-100">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0"
              />
              <span>
                I have read and agree to the{' '}
                <strong className="text-amber-300">KECT INDIA Privacy Policy ({policyContext})</strong>, permitting secure
                collection, protected admin-only storage, and status notifications via WhatsApp, Email, and SMS. *
              </span>
            </label>
            <button
              type="button"
              onClick={() => setPrivacyModalOpen(true)}
              className="px-3 py-1.5 bg-black/60 border border-amber-500/50 hover:bg-white/5 text-amber-300 font-bold rounded-lg text-xs shrink-0 cursor-pointer"
            >
              Read Privacy Policy
            </button>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer bg-black/35 p-3 rounded-xl border border-amber-900/40 text-amber-100">
            <input
              type="checkbox"
              checked={declarationAccepted}
              onChange={(e) => setDeclarationAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0"
            />
            <span>
              <strong>Applicant Declaration:</strong> I hereby declare that all details, photographs, and uploaded
              supporting documents submitted to KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA) are true and accurate to
              the best of my knowledge. *
            </span>
          </label>
        </div>

        {formError && (
          <div className="flex items-center gap-2 text-xs text-red-200 bg-red-950/60 p-3 rounded-xl border border-red-500/40">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-amber-300/80">
            Immediate Application ID, Confirmation Link, and Receipt generated on submit. Official Card unlocks after Main Admin approval.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[46px] px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black rounded-xl text-sm shadow-lg disabled:opacity-50 cursor-pointer shrink-0"
          >
            {submitting ? 'Submitting Securely...' : submitLabel}
          </button>
        </div>
      </div>
    );
  }
};
