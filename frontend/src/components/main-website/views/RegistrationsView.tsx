import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import { PartnerCategory, RegistrationWorkflowStatus, UploadedDocumentItem } from '../../../types';
import { getTalukasForAssembly } from '../../../data/indianStates';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse } from '../../../utils/safeJson';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  WhatsAppConsentPreferences,
  buildOfficialWhatsAppChatUrl
} from '../../../utils/whatsappHelper';
import { WhatsAppPrivacyModal } from '../../common/WhatsAppPrivacyModal';
import {
  FileCheck,
  Search,
  CheckCircle2,
  Copy,
  Camera,
  Upload,
  AlertTriangle,
  Building2,
  UserCheck,
  ShieldCheck,
  FileText,
  ArrowRight,
  MessageCircle,
  X
} from 'lucide-react';

interface RegistrationsViewProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
  onOpenAdmin: () => void;
}

const NINE_STAGES: RegistrationWorkflowStatus[] = [
  'Submitted',
  'Pending',
  'Approved',
  'Agreement Sent',
  'Awaiting Acceptance',
  'Second Party Completed',
  'Final Review',
  'Final Approved',
  'Completed'
];

export const RegistrationsView: React.FC<RegistrationsViewProps> = ({ onOpenAdmin }) => {
  const {
    allStatesData,
    applications,
    ngoApplications,
    agreements,
    isAdminLoggedIn,
    buildGeographicalCircleId,
    checkDuplicateCircle,
    submitApplication,
    submitNgoApplication,
    setViewAgreement
  } = useApp();

  const [mode, setMode] = useState<'partner' | 'ngo' | 'tracker'>('partner');

  // Partner Form State (4 levels + District & Village)
  const [partnerCategory, setPartnerCategory] = useState<PartnerCategory>('state');
  const [partnerGeo, setPartnerGeo] = useState({
    state: 'Andhra Pradesh',
    district: '',
    parliamentaryConstituency: '',
    assemblyConstituency: '',
    taluka: '',
    village: ''
  });
  const [adminOverrideDuplicate, setAdminOverrideDuplicate] = useState(false);

  const [partnerConsent, setPartnerConsent] = useState<WhatsAppConsentPreferences>({
    optedIn: true,
    allowRegistrationAlerts: true,
    allowIdAlerts: true,
    allowApprovalRejectionAlerts: true,
    allowStatusAlerts: true
  });

  const [partnerForm, setPartnerForm] = useState({
    applicantName: '',
    fatherOrMotherName: '',
    dob: '',
    mobile: '',
    whatsapp: '',
    email: '',
    orgName: '',
    fullAddress: '',
    qualification: '',
    experience: '',
    passportPhotoUrl: '',
    orgLogoUrl: '',
    idProofUrl: '',
    idProofName: '',
    addressProofUrl: '',
    addressProofName: '',
    regCertUrl: '',
    regCertName: '',
    supportingDocUrl: '',
    supportingDocName: ''
  });

  // NGO Form State
  const [ngoConsent, setNgoConsent] = useState<WhatsAppConsentPreferences>({
    optedIn: true,
    allowRegistrationAlerts: true,
    allowIdAlerts: true,
    allowApprovalRejectionAlerts: true,
    allowStatusAlerts: true
  });

  const [ngoForm, setNgoForm] = useState({
    ngoName: '',
    registrationType: 'Trust',
    registrationNumber: '',
    founderChairmanName: '',
    mobile: '',
    whatsapp: '',
    email: '',
    officeAddress: '',
    state: 'Andhra Pradesh',
    district: '',
    taluka: '',
    village: '',
    activitiesSummary: '',
    logoUrl: '',
    photoUrls: [] as string[],
    regCertName: '',
    regCertUrl: '',
    supportingDocs: [] as UploadedDocumentItem[]
  });

  // Submission confirmation state
  const [confirmation, setConfirmation] = useState<{
    type: 'partner' | 'ngo';
    refNo: string;
    circleId?: string;
    applicantName: string;
    submittedAt: string;
    whatsappOptedIn?: boolean;
    whatsappFeedback?: string;
  } | null>(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [privacyModalPhone, setPrivacyModalPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Tracker state
  const [trackerQuery, setTrackerQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Live Camera Modal state
  const [cameraTarget, setCameraTarget] = useState<'partner_photo' | 'ngo_photo' | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });

  // Cascading lists for Partner Form
  const stateObj = useMemo(
    () => allStatesData.find((s) => s.name === partnerGeo.state),
    [allStatesData, partnerGeo.state]
  );
  const availablePCs = stateObj?.parliamentaryConstituencies || [];
  const pcObj = useMemo(
    () => availablePCs.find((p) => p.name === partnerGeo.parliamentaryConstituency),
    [availablePCs, partnerGeo.parliamentaryConstituency]
  );
  const availableACs = pcObj?.assemblyConstituencies || [];
  const availableTalukas = useMemo(() => {
    if (!partnerGeo.state || !partnerGeo.parliamentaryConstituency || !partnerGeo.assemblyConstituency) {
      return [];
    }
    return getTalukasForAssembly(
      partnerGeo.state,
      partnerGeo.parliamentaryConstituency,
      partnerGeo.assemblyConstituency
    );
  }, [partnerGeo]);

  // Duplicate geographical circle detection
  const circleRequiredReady =
    partnerCategory === 'state'
      ? Boolean(partnerGeo.state)
      : partnerCategory === 'parliamentary'
      ? Boolean(partnerGeo.state && partnerGeo.parliamentaryConstituency)
      : partnerCategory === 'assembly'
      ? Boolean(partnerGeo.state && partnerGeo.parliamentaryConstituency && partnerGeo.assemblyConstituency)
      : Boolean(
          partnerGeo.state &&
            partnerGeo.parliamentaryConstituency &&
            partnerGeo.assemblyConstituency &&
            partnerGeo.taluka
        );

  const dupStatus = useMemo(() => {
    if (!circleRequiredReady) {
      return { isDuplicate: false, circleId: buildGeographicalCircleId(partnerCategory, partnerGeo) };
    }
    return checkDuplicateCircle(partnerCategory, partnerGeo);
  }, [circleRequiredReady, partnerCategory, partnerGeo, checkDuplicateCircle, buildGeographicalCircleId]);

  // Camera controls
  const openLiveCamera = async (target: 'partner_photo' | 'ngo_photo') => {
    setCameraTarget(target);
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Live browser camera is unavailable in this preview. Use the Device Camera Capture / Upload button below.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: target === 'partner_photo' ? 'user' : 'environment' }
      });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        'Camera permission denied or unavailable. Use the Device Camera Capture / File Upload button below.'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraTarget(null);
    setCameraError(null);
  };

  const captureFromVideo = () => {
    if (!videoRef.current || !cameraTarget) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 480;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      if (cameraTarget === 'partner_photo') {
        setPartnerForm((prev) => ({ ...prev, passportPhotoUrl: dataUrl }));
      } else {
        setNgoForm((prev) => ({ ...prev, photoUrls: [...prev.photoUrls, dataUrl] }));
      }
    }
    stopCamera();
  };

  const categoryLabels: Record<PartnerCategory, string> = {
    state: 'State Partner',
    parliamentary: 'Parliamentary Constituency Level Partner',
    assembly: 'Assembly Constituency Level Partner',
    taluka: 'Taluka / Block / Mandal Partner'
  };

  const triggerRegistrationWhatsAppNotify = async (payload: {
    applicationId: string;
    applicantName: string;
    whatsapp: string;
    mobile: string;
    categoryLabel: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    consent: WhatsAppConsentPreferences;
  }) => {
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/registrations/notify'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await readJsonResponse(resp, 'WhatsApp notification status will update once connected.');
      if (!resp.ok) {
        setConfirmation((prev) =>
          prev && prev.refNo === payload.applicationId
            ? {
                ...prev,
                whatsappFeedback: body.error || 'WhatsApp notification status will update once connected.'
              }
            : prev
        );
        return;
      }
      if (!body.optedIn) {
        setConfirmation((prev) =>
          prev && prev.refNo === payload.applicationId
            ? {
                ...prev,
                whatsappFeedback:
                  'Privacy preference saved: You opted out of automated WhatsApp alerts.'
              }
            : prev
        );
        return;
      }
      const resultsArr = Array.isArray(body.results) ? body.results : [];
      const pendingMeta = resultsArr.some(
        (r: any) =>
          r.deliveryStatus === 'Pending Meta Configuration' ||
          r.deliveryStatus === 'Provider Config Required'
      );
      const statuses = resultsArr
        .map(
          (r: any) =>
            `${r.eventType}: ${r.deliveryStatus}${r.duplicatePrevented ? ' (Deduplicated)' : ''}`
        )
        .join(' · ');
      setConfirmation((prev) =>
        prev && prev.refNo === payload.applicationId
          ? {
              ...prev,
              whatsappFeedback: pendingMeta
                ? `WhatsApp consent recorded for ${OFFICIAL_WHATSAPP_DISPLAY} (${statuses}). Live delivery is pending Meta Business API verification & server credentials.`
                : `WhatsApp Business Cloud API (${OFFICIAL_WHATSAPP_DISPLAY}): ${statuses || 'Processed'}`
            }
          : prev
      );
    } catch {
      setConfirmation((prev) =>
        prev && prev.refNo === payload.applicationId
          ? {
              ...prev,
              whatsappFeedback:
                'Application saved. Use the official WhatsApp Chat button below to message Kota Group India.'
            }
          : prev
      );
    }
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!circleRequiredReady) {
      setFormError('Please complete all geographical circle dropdown selections for your selected Partner level.');
      return;
    }
    if (dupStatus.isDuplicate && !(isAdminLoggedIn && adminOverrideDuplicate)) {
      setFormError(
        `Duplicate Circle Registration Blocked: Circle ${dupStatus.circleId} already has an existing ${dupStatus.existingRecordType} registration (${dupStatus.ownerName}).`
      );
      return;
    }
    if (
      !partnerForm.applicantName.trim() ||
      !partnerForm.fatherOrMotherName.trim() ||
      !partnerForm.mobile.trim() ||
      !partnerForm.email.trim()
    ) {
      setFormError('Please fill in Full Name, Father/Mother Name, Mobile Number, and Email.');
      return;
    }
    if (partnerForm.mobile.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const resolvedDistrict = partnerGeo.district.trim() || pcObj?.districts?.[0] || partnerGeo.state;
    const resolvedMandal = partnerGeo.taluka.trim();
    const resolvedVillage = partnerGeo.village.trim();
    const resolvedWhatsapp = partnerForm.whatsapp.trim() || partnerForm.mobile.trim();
    const consentedAt = new Date().toISOString();

    const refNo = submitApplication({
      companyId: 'kota_group_india',
      companyName: partnerForm.orgName.trim() || 'KOTA GROUP INDIA',
      category: partnerCategory,
      categoryLabel: categoryLabels[partnerCategory],
      applicantName: partnerForm.applicantName.trim(),
      guardianName: partnerForm.fatherOrMotherName.trim(),
      fatherOrMotherName: partnerForm.fatherOrMotherName.trim(),
      dob: partnerForm.dob,
      mobile: partnerForm.mobile.trim(),
      whatsapp: resolvedWhatsapp,
      email: partnerForm.email.trim(),
      state: partnerGeo.state,
      district: resolvedDistrict,
      parliamentaryConstituency: partnerGeo.parliamentaryConstituency || undefined,
      assemblyConstituency: partnerGeo.assemblyConstituency || undefined,
      taluka: resolvedMandal || undefined,
      mandal: resolvedMandal || undefined,
      village: resolvedVillage || undefined,
      circleId: dupStatus.circleId,
      fullAddress: partnerForm.fullAddress.trim(),
      qualification: partnerForm.qualification.trim(),
      experience: partnerForm.experience.trim(),
      orgName: partnerForm.orgName.trim(),
      orgLogoUrl: partnerForm.orgLogoUrl || undefined,
      photoUrl: partnerForm.passportPhotoUrl || './assets/aistudio/kg_log_5b02f426.jpeg',
      passportPhotoUrl: partnerForm.passportPhotoUrl || undefined,
      idProofUrl: partnerForm.idProofUrl || undefined,
      idProofName: partnerForm.idProofName || undefined,
      addressProofUrl: partnerForm.addressProofUrl || undefined,
      addressProofName: partnerForm.addressProofName || undefined,
      regCertUrl: partnerForm.regCertUrl || undefined,
      regCertName: partnerForm.regCertName || undefined,
      supportingDocUrl: partnerForm.supportingDocUrl || undefined,
      supportingDocName: partnerForm.supportingDocName || undefined,
      documentName: partnerForm.idProofName || 'Partner_KYC_Package',
      isDuplicateOverride: dupStatus.isDuplicate && isAdminLoggedIn && adminOverrideDuplicate,
      whatsappConsent: {
        ...partnerConsent,
        consentedAt
      }
    });

    setConfirmation({
      type: 'partner',
      refNo,
      circleId: dupStatus.circleId,
      applicantName: partnerForm.applicantName.trim(),
      submittedAt: new Date().toLocaleString(),
      whatsappOptedIn: partnerConsent.optedIn,
      whatsappFeedback: partnerConsent.optedIn
        ? 'Sending Registration Received & Application ID alerts via Official WhatsApp Business API...'
        : 'Automated WhatsApp alerts skipped per your privacy preference.'
    });
    setTrackerQuery(refNo);

    void triggerRegistrationWhatsAppNotify({
      applicationId: refNo,
      applicantName: partnerForm.applicantName.trim(),
      whatsapp: resolvedWhatsapp,
      mobile: partnerForm.mobile.trim(),
      categoryLabel: categoryLabels[partnerCategory],
      state: partnerGeo.state,
      district: resolvedDistrict,
      mandal: resolvedMandal,
      village: resolvedVillage,
      consent: partnerConsent
    });
  };

  const handleNgoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !ngoForm.ngoName.trim() ||
      !ngoForm.registrationNumber.trim() ||
      !ngoForm.founderChairmanName.trim() ||
      !ngoForm.mobile.trim() ||
      !ngoForm.email.trim()
    ) {
      setFormError(
        'Please complete NGO Name, Registration Number, Founder/Chairman Name, Mobile, and Email.'
      );
      return;
    }

    const resolvedWhatsapp = ngoForm.whatsapp.trim() || ngoForm.mobile.trim();
    const consentedAt = new Date().toISOString();

    const refNo = submitNgoApplication({
      ngoName: ngoForm.ngoName.trim(),
      registrationType: ngoForm.registrationType,
      registrationNumber: ngoForm.registrationNumber.trim(),
      founderChairmanName: ngoForm.founderChairmanName.trim(),
      mobile: ngoForm.mobile.trim(),
      whatsapp: resolvedWhatsapp,
      email: ngoForm.email.trim(),
      officeAddress: ngoForm.officeAddress.trim(),
      state: ngoForm.state,
      district: ngoForm.district.trim() || undefined,
      taluka: ngoForm.taluka.trim() || undefined,
      mandal: ngoForm.taluka.trim() || undefined,
      village: ngoForm.village.trim() || undefined,
      activitiesSummary: ngoForm.activitiesSummary.trim(),
      logoUrl: ngoForm.logoUrl || './assets/aistudio/kg_log_5b02f426.jpeg',
      photoUrls: ngoForm.photoUrls,
      regCertName: ngoForm.regCertName || undefined,
      regCertUrl: ngoForm.regCertUrl || undefined,
      supportingDocs: ngoForm.supportingDocs,
      whatsappConsent: {
        ...ngoConsent,
        consentedAt
      }
    });

    setConfirmation({
      type: 'ngo',
      refNo,
      applicantName: ngoForm.ngoName.trim(),
      submittedAt: new Date().toLocaleString(),
      whatsappOptedIn: ngoConsent.optedIn,
      whatsappFeedback: ngoConsent.optedIn
        ? 'Sending Registration Received & Application ID alerts via Official WhatsApp Business API...'
        : 'Automated WhatsApp alerts skipped per your privacy preference.'
    });
    setTrackerQuery(refNo);

    void triggerRegistrationWhatsAppNotify({
      applicationId: refNo,
      applicantName: ngoForm.founderChairmanName.trim(),
      whatsapp: resolvedWhatsapp,
      mobile: ngoForm.mobile.trim(),
      categoryLabel: 'Associated NGO',
      state: ngoForm.state,
      district: ngoForm.district.trim(),
      mandal: ngoForm.taluka.trim(),
      village: ngoForm.village.trim(),
      consent: ngoConsent
    });
  };

  // Search tracker across both Partner Applications and NGO Applications
  const trackedResults = useMemo(() => {
    const q = trackerQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    if (!q) return [];
    const partnerMatches = applications
      .filter(
        (a) =>
          a.refNo.toLowerCase() === q ||
          (qDigits.length >= 10 &&
            (a.mobile.replace(/\D/g, '') === qDigits || a.whatsapp.replace(/\D/g, '') === qDigits)) ||
          (a.partnerId && a.partnerId.toLowerCase() === q)
      )
      .map((a) => ({
        kind: 'partner' as const,
        id: a.id,
        refNo: a.refNo,
        title: `${a.applicantName} — ${a.categoryLabel}`,
        subtitle: `${a.orgName || a.companyName} · ${a.circleId || a.state}`,
        status: a.workflowStatus || (a.status === 'approved' ? 'Agreement Sent' : a.status === 'rejected' ? 'Rejected' : 'Pending'),
        appliedAt: a.appliedAt,
        partnerId: a.partnerId,
        agreementId: a.agreementId
      }));

    const ngoMatches = ngoApplications
      .filter(
        (n) =>
          n.refNo.toLowerCase() === q ||
          (qDigits.length >= 10 && n.mobile.replace(/\D/g, '') === qDigits) ||
          (n.approvedNgoId && n.approvedNgoId.toLowerCase() === q)
      )
      .map((n) => ({
        kind: 'ngo' as const,
        id: n.id,
        refNo: n.refNo,
        title: `${n.ngoName} (NGO)`,
        subtitle: `Founder: ${n.founderChairmanName} · ${n.state}`,
        status: n.status,
        appliedAt: n.appliedAt,
        partnerId: n.approvedNgoId,
        agreementId: n.agreementId
      }));

    return [...partnerMatches, ...ngoMatches];
  }, [trackerQuery, applications, ngoApplications]);

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12 space-y-8">
      {/* Page Title */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#064e3b] text-[#fbbf24] rounded-full text-xs font-bold border border-[#fbbf24]/50">
          <FileCheck className="w-4 h-4" />
          <span>Official Registration &amp; Verification Gateway</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-display">
          NGO &amp; Geographical Partner Registrations
        </h1>
        <p className="text-xs sm:text-sm text-[#a7f3d0] leading-relaxed">
          Apply for Associated NGO partnership or State, Parliamentary, Assembly &amp; Taluka/Block/Mandal Circle partnership. Track your 9-stage workflow and complete your Two-Stage Official Agreement.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setMode('partner');
            setFormError(null);
          }}
          className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer border-2 transition ${
            mode === 'partner'
              ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] shadow-lg'
              : 'bg-[#064e3b] text-[#ecfdf5] border-emerald-700 hover:border-[#fbbf24]/60'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>1. Partner Registration (4 Levels)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('ngo');
            setFormError(null);
          }}
          className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer border-2 transition ${
            mode === 'ngo'
              ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] shadow-lg'
              : 'bg-[#064e3b] text-[#ecfdf5] border-emerald-700 hover:border-[#fbbf24]/60'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>2. NGO Registration</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('tracker')}
          className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer border-2 transition ${
            mode === 'tracker'
              ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] shadow-lg'
              : 'bg-[#064e3b] text-[#ecfdf5] border-emerald-700 hover:border-[#fbbf24]/60'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>3. Status Tracker &amp; Agreements</span>
        </button>
      </div>

      {/* Confirmation Banner */}
      {confirmation && mode !== 'tracker' && (
        <div className="bg-emerald-950 border-2 border-[#fbbf24] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-[#fbbf24] text-[#022c22] flex items-center justify-center mx-auto shadow-lg">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-xl font-black text-[#fbbf24]">
              Application Submitted Successfully!
            </h2>
            <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">
              Thank you for registering with KOTA GROUP INDIA. Your application has been received and forwarded to the Main Admin for review.
            </p>
          </div>
          <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-[#022c22] px-5 py-3 rounded-xl border border-[#fbbf24]/50">
            <span className="text-xs text-[#a7f3d0]">Application ID:</span>
            <span className="font-mono text-base font-black text-white">{confirmation.refNo}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(confirmation.refNo);
                setCopiedRef(true);
                setTimeout(() => setCopiedRef(false), 2000);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#064e3b] text-[#fbbf24] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedRef ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
          <div className="text-xs text-[#a7f3d0] space-y-1">
            {confirmation.circleId && <p>Assigned Circle ID: <strong className="text-white font-mono">{confirmation.circleId}</strong></p>}
            <p>Submitted Date &amp; Time: <strong className="text-white">{confirmation.submittedAt}</strong></p>
            {confirmation.whatsappFeedback && (
              <p className="pt-1 text-[#fde68a] font-semibold">
                {confirmation.whatsappFeedback}
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setTrackerQuery(confirmation.refNo);
                setHasSearched(true);
                setMode('tracker');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#fbbf24] text-[#022c22] font-black text-xs cursor-pointer"
            >
              Track 9-Stage Status Now
            </button>
            <a
              href={buildOfficialWhatsAppChatUrl(
                `Namaste KOTA GROUP INDIA,\nI have submitted my application.\nName: ${confirmation.applicantName}\nApplication ID: ${confirmation.refNo}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#022c22] font-black text-xs inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp ({OFFICIAL_WHATSAPP_DISPLAY})</span>
            </a>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="px-5 py-2.5 rounded-xl bg-[#064e3b] text-white border border-emerald-700 font-bold text-xs cursor-pointer"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 1: PARTNER REGISTRATION FORM (4 GEOGRAPHICAL LEVELS)
          ===================================================================== */}
      {mode === 'partner' && !confirmation && (
        <form
          onSubmit={handlePartnerSubmit}
          className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-5 sm:p-8 shadow-xl space-y-6"
        >
          <div className="border-b border-emerald-800 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
              Step 1 · Select Geographical Partner Category
            </span>
            <h2 className="text-xl font-black text-white font-display mt-0.5">
              Official Partner Registration Form
            </h2>
          </div>

          {/* 4-Level Category Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                { id: 'state', title: 'State Partner', desc: 'State / UT Wide Operations' },
                { id: 'parliamentary', title: 'Parliamentary Constituency Partner', desc: 'Lok Sabha PC Circle' },
                { id: 'assembly', title: 'Assembly Constituency Partner', desc: 'Vidhan Sabha AC Circle' },
                { id: 'taluka', title: 'Taluka / Block / Mandal Partner', desc: 'Grassroots Mandal Circle' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPartnerCategory(opt.id);
                  setAdminOverrideDuplicate(false);
                }}
                className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                  partnerCategory === opt.id
                    ? 'bg-[#022c22] border-[#fbbf24] text-white shadow-lg'
                    : 'bg-[#022c22]/50 border-emerald-800 text-[#a7f3d0] hover:border-[#fbbf24]/50'
                }`}
              >
                <span className="block text-xs font-black text-[#fbbf24]">{opt.title}</span>
                <span className="block text-[11px] text-emerald-100/80 mt-0.5">{opt.desc}</span>
              </button>
            ))}
          </div>

          {/* Cascading Geographical Area Dropdowns */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-[#fbbf24] uppercase tracking-wider">
                Geographical Circle Selection (Cascading Reset Enabled)
              </span>
              {dupStatus.circleId && (
                <span className="text-[11px] font-mono bg-[#064e3b] text-[#fde68a] px-2.5 py-1 rounded border border-[#fbbf24]/30">
                  Circle ID: {dupStatus.circleId}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">1. State / UT *</label>
                <select
                  value={partnerGeo.state}
                  onChange={(e) =>
                    setPartnerGeo((prev) => ({
                      ...prev,
                      state: e.target.value,
                      district: '',
                      parliamentaryConstituency: '',
                      assemblyConstituency: '',
                      taluka: '',
                      village: ''
                    }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                >
                  <option value="">-- Select State --</option>
                  {allStatesData.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              {partnerCategory !== 'state' && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    2. Parliamentary Constituency *
                  </label>
                  <select
                    value={partnerGeo.parliamentaryConstituency}
                    onChange={(e) => {
                      const val = e.target.value;
                      const foundPc = availablePCs.find((p) => p.name === val);
                      setPartnerGeo((prev) => ({
                        ...prev,
                        parliamentaryConstituency: val,
                        district: foundPc?.districts?.[0] || prev.district,
                        assemblyConstituency: '',
                        taluka: ''
                      }));
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                  >
                    <option value="">-- Select Parliamentary --</option>
                    {availablePCs.map((pc) => (
                      <option key={pc.id || pc.name} value={pc.name}>
                        {pc.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(partnerCategory === 'assembly' || partnerCategory === 'taluka') && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    3. Assembly Constituency *
                  </label>
                  <select
                    value={partnerGeo.assemblyConstituency}
                    disabled={!partnerGeo.parliamentaryConstituency}
                    onChange={(e) =>
                      setPartnerGeo((prev) => ({
                        ...prev,
                        assemblyConstituency: e.target.value,
                        taluka: ''
                      }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white disabled:opacity-50"
                  >
                    <option value="">-- Select Assembly --</option>
                    {availableACs.map((ac) => (
                      <option key={ac} value={ac}>
                        {ac}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {partnerCategory === 'taluka' && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    4. Taluka / Block / Mandal *
                  </label>
                  <select
                    value={partnerGeo.taluka}
                    disabled={!partnerGeo.assemblyConstituency}
                    onChange={(e) =>
                      setPartnerGeo((prev) => ({ ...prev, taluka: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white disabled:opacity-50"
                  >
                    <option value="">-- Select Taluka / Mandal --</option>
                    {availableTalukas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* District & Village Fields (For All-India State / District / Mandal / Village Notification Routing) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-900">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">District</label>
                <input
                  type="text"
                  list="partner-district-suggestions"
                  value={partnerGeo.district}
                  onChange={(e) => setPartnerGeo((prev) => ({ ...prev, district: e.target.value }))}
                  placeholder="Enter District name"
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
                <datalist id="partner-district-suggestions">
                  {Array.from(
                    new Set(availablePCs.flatMap((p) => p.districts || []))
                  ).map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Village / Town / Ward</label>
                <input
                  type="text"
                  value={partnerGeo.village}
                  onChange={(e) => setPartnerGeo((prev) => ({ ...prev, village: e.target.value }))}
                  placeholder="Enter Village, Town, or Ward"
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
            </div>

            {dupStatus.isDuplicate && (
              <div className="p-3.5 rounded-xl bg-red-950/90 border border-red-400 text-xs text-red-100 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black text-amber-300">
                      Duplicate Geographical Circle Detected
                    </p>
                    <p>
                      Circle <span className="font-mono font-bold">{dupStatus.circleId}</span> already holds an existing <strong>{dupStatus.existingRecordType}</strong> partner application ({dupStatus.ownerName}). Duplicate submissions are blocked by policy.
                    </p>
                  </div>
                </div>
                {isAdminLoggedIn && (
                  <label className="flex items-center gap-2 text-amber-200 font-bold cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={adminOverrideDuplicate}
                      onChange={(e) => setAdminOverrideDuplicate(e.target.checked)}
                    />
                    <span>Main Admin Override: Permit second partner in this circle</span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Applicant & Organization Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={partnerForm.applicantName}
                onChange={(e) => setPartnerForm({ ...partnerForm, applicantName: e.target.value })}
                placeholder="Applicant full legal name"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Father&apos;s / Mother&apos;s Name *</label>
              <input
                type="text"
                required
                value={partnerForm.fatherOrMotherName}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, fatherOrMotherName: e.target.value })
                }
                placeholder="Guardian / Parent Name"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Date of Birth *</label>
              <input
                type="date"
                required
                value={partnerForm.dob}
                onChange={(e) => setPartnerForm({ ...partnerForm, dob: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={partnerForm.mobile}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, mobile: e.target.value.replace(/\D/g, '') })
                }
                placeholder="10-digit mobile number"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">WhatsApp Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={partnerForm.whatsapp}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, whatsapp: e.target.value.replace(/\D/g, '') })
                }
                placeholder="10-digit WhatsApp number"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={partnerForm.email}
                onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
                placeholder="applicant@email.com"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Organization / Entity Name *</label>
              <input
                type="text"
                required
                value={partnerForm.orgName}
                onChange={(e) => setPartnerForm({ ...partnerForm, orgName: e.target.value })}
                placeholder="Partner Firm / Trust / Individual Enterprise"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Educational Qualification *</label>
              <input
                type="text"
                required
                value={partnerForm.qualification}
                onChange={(e) => setPartnerForm({ ...partnerForm, qualification: e.target.value })}
                placeholder="e.g. B.Com / MBA / Graduate / Intermediate"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Experience Details *</label>
              <input
                type="text"
                required
                value={partnerForm.experience}
                onChange={(e) => setPartnerForm({ ...partnerForm, experience: e.target.value })}
                placeholder="Years in business / social service"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-[#fde68a] mb-1">Complete Residential Address *</label>
            <textarea
              rows={2}
              required
              value={partnerForm.fullAddress}
              onChange={(e) => setPartnerForm({ ...partnerForm, fullAddress: e.target.value })}
              placeholder="House/Door No., Street, Village/Town, District, PIN Code"
              className="w-full p-3 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
            />
          </div>

          {/* Photo & KYC Documents Upload + Camera Capture */}
          <div className="p-4 rounded-xl bg-[#022c22] border border-emerald-800 space-y-4">
            <h3 className="text-xs font-black text-[#fbbf24] uppercase tracking-wider">
              Passport Photo, Live Camera Capture &amp; Supporting KYC Documents
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {/* Passport Photo + Live Camera */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">Passport Photograph</span>
                {partnerForm.passportPhotoUrl && (
                  <img
                    src={partnerForm.passportPhotoUrl}
                    alt="Applicant Preview"
                    className="w-20 h-20 rounded-lg object-cover border border-[#fbbf24]"
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openLiveCamera('partner_photo')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] font-black text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Live Camera</span>
                  </button>
                  <label className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = await readFileAsDataUrl(file);
                          setPartnerForm((prev) => ({ ...prev, passportPhotoUrl: url }));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Organization Logo */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">Organization Logo</span>
                {partnerForm.orgLogoUrl && (
                  <img
                    src={partnerForm.orgLogoUrl}
                    alt="Org Logo Preview"
                    className="w-16 h-16 rounded-lg object-contain bg-white p-1"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>{partnerForm.orgLogoUrl ? 'Change Logo' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setPartnerForm((prev) => ({ ...prev, orgLogoUrl: url }));
                      }
                    }}
                  />
                </label>
              </div>

              {/* ID Proof */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">ID Proof (Aadhaar / PAN)</span>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>{partnerForm.idProofName || 'Upload ID Proof'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setPartnerForm((prev) => ({
                          ...prev,
                          idProofUrl: url,
                          idProofName: file.name
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              {/* Address Proof */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">Address Proof</span>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>{partnerForm.addressProofName || 'Upload Address Proof'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setPartnerForm((prev) => ({
                          ...prev,
                          addressProofUrl: url,
                          addressProofName: file.name
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              {/* Registration Certificate */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">Registration Certificate</span>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>{partnerForm.regCertName || 'Upload Certificate'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setPartnerForm((prev) => ({
                          ...prev,
                          regCertUrl: url,
                          regCertName: file.name
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              {/* Supporting Document */}
              <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
                <span className="font-bold text-[#fde68a] block">Supporting Document</span>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>{partnerForm.supportingDocName || 'Upload Document'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setPartnerForm((prev) => ({
                          ...prev,
                          supportingDocUrl: url,
                          supportingDocName: file.name
                        }));
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Partner WhatsApp Consent & Privacy Control */}
          <div className="p-4 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-black text-[#fbbf24] flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>Official WhatsApp Notifications &amp; Privacy Consent ({OFFICIAL_WHATSAPP_DISPLAY})</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPrivacyModalPhone(partnerForm.whatsapp || partnerForm.mobile);
                  setPrivacyModalOpen(true);
                }}
                className="text-[11px] font-bold text-[#fde68a] underline cursor-pointer"
              >
                Privacy Controls / Opt-Out Center
              </button>
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={partnerConsent.optedIn}
                onChange={(e) =>
                  setPartnerConsent((prev) => ({ ...prev, optedIn: e.target.checked }))
                }
                className="mt-0.5 accent-[#fbbf24]"
              />
              <span className="text-[#ecfdf5] leading-relaxed">
                I consent to receive automated WhatsApp Business notifications from KOTA GROUP INDIA ({OFFICIAL_WHATSAPP_DISPLAY}) for <strong>Registration Received</strong>, <strong>Application ID Generated</strong>, <strong>Approval</strong>, <strong>Rejection</strong>, and <strong>Application Status</strong> updates. You may opt out at any time.
              </span>
            </label>
            {partnerConsent.optedIn && (
              <div className="pl-6 flex flex-wrap gap-4 text-[11px] text-[#a7f3d0]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={partnerConsent.allowRegistrationAlerts && partnerConsent.allowIdAlerts}
                    onChange={(e) =>
                      setPartnerConsent((prev) => ({
                        ...prev,
                        allowRegistrationAlerts: e.target.checked,
                        allowIdAlerts: e.target.checked
                      }))
                    }
                    className="accent-[#fbbf24]"
                  />
                  <span>Registration &amp; Application ID</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={partnerConsent.allowApprovalRejectionAlerts && partnerConsent.allowStatusAlerts}
                    onChange={(e) =>
                      setPartnerConsent((prev) => ({
                        ...prev,
                        allowApprovalRejectionAlerts: e.target.checked,
                        allowStatusAlerts: e.target.checked
                      }))
                    }
                    className="accent-[#fbbf24]"
                  />
                  <span>Approval, Rejection &amp; Status Updates</span>
                </label>
              </div>
            )}
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-red-950 border border-red-400 text-xs font-bold text-red-100">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={dupStatus.isDuplicate && !(isAdminLoggedIn && adminOverrideDuplicate)}
            className="w-full min-h-[48px] bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 disabled:opacity-50 text-[#022c22] font-black text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Submit Partner Application</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* =====================================================================
          TAB 2: NGO REGISTRATION FORM
          ===================================================================== */}
      {mode === 'ngo' && !confirmation && (
        <form
          onSubmit={handleNgoSubmit}
          className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-5 sm:p-8 shadow-xl space-y-6"
        >
          <div className="border-b border-emerald-800 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
              Associated Organizations · Main Portal Registration
            </span>
            <h2 className="text-xl font-black text-white font-display mt-0.5">
              Official NGO Application Form
            </h2>
            <p className="text-xs text-[#a7f3d0] mt-1">
              Upon Main Admin approval, your NGO appears automatically under Our Team → 1. NGOs and receives a Two-Stage Collaboration Agreement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">NGO Full Name *</label>
              <input
                type="text"
                required
                value={ngoForm.ngoName}
                onChange={(e) => setNgoForm({ ...ngoForm, ngoName: e.target.value })}
                placeholder="Official registered NGO name"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Registration Type *</label>
              <select
                value={ngoForm.registrationType}
                onChange={(e) => setNgoForm({ ...ngoForm, registrationType: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              >
                <option value="Trust">Charitable Trust</option>
                <option value="Society">Society / Association</option>
                <option value="Non-Profit">Non-Profit Organization</option>
                <option value="Other">Other Organization</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Registration Number *</label>
              <input
                type="text"
                required
                value={ngoForm.registrationNumber}
                onChange={(e) => setNgoForm({ ...ngoForm, registrationNumber: e.target.value })}
                placeholder="Reg. No. & Year"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Founder / Chairman Name *</label>
              <input
                type="text"
                required
                value={ngoForm.founderChairmanName}
                onChange={(e) => setNgoForm({ ...ngoForm, founderChairmanName: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={ngoForm.mobile}
                onChange={(e) =>
                  setNgoForm({ ...ngoForm, mobile: e.target.value.replace(/\D/g, '') })
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">WhatsApp Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={ngoForm.whatsapp}
                onChange={(e) =>
                  setNgoForm({ ...ngoForm, whatsapp: e.target.value.replace(/\D/g, '') })
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={ngoForm.email}
                onChange={(e) => setNgoForm({ ...ngoForm, email: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">State / UT *</label>
              <select
                value={ngoForm.state}
                onChange={(e) => setNgoForm({ ...ngoForm, state: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              >
                {allStatesData.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">District</label>
              <input
                type="text"
                value={ngoForm.district}
                onChange={(e) => setNgoForm({ ...ngoForm, district: e.target.value })}
                placeholder="District name"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Mandal / Taluka</label>
              <input
                type="text"
                value={ngoForm.taluka}
                onChange={(e) => setNgoForm({ ...ngoForm, taluka: e.target.value })}
                placeholder="Mandal / Taluka"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Village / Town</label>
              <input
                type="text"
                value={ngoForm.village}
                onChange={(e) => setNgoForm({ ...ngoForm, village: e.target.value })}
                placeholder="Village / Town / Ward"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Registered Office Address *</label>
              <textarea
                rows={2}
                required
                value={ngoForm.officeAddress}
                onChange={(e) => setNgoForm({ ...ngoForm, officeAddress: e.target.value })}
                className="w-full p-3 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#fde68a] mb-1">Activities &amp; Welfare Programs *</label>
              <textarea
                rows={2}
                required
                value={ngoForm.activitiesSummary}
                onChange={(e) => setNgoForm({ ...ngoForm, activitiesSummary: e.target.value })}
                placeholder="Education, Healthcare, Livelihood, Rural Support..."
                className="w-full p-3 rounded-lg bg-[#022c22] border border-emerald-700 text-white"
              />
            </div>
          </div>

          {/* NGO Media & Documents */}
          <div className="p-4 rounded-xl bg-[#022c22] border border-emerald-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
              <span className="font-bold text-[#fde68a] block">NGO Logo</span>
              {ngoForm.logoUrl && (
                <img
                  src={ngoForm.logoUrl}
                  alt="NGO Logo"
                  className="w-16 h-16 rounded-lg object-contain bg-white p-1"
                />
              )}
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span>Upload NGO Logo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await readFileAsDataUrl(file);
                      setNgoForm((prev) => ({ ...prev, logoUrl: url }));
                    }
                  }}
                />
              </label>
            </div>

            <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
              <span className="font-bold text-[#fde68a] block">
                NGO Photographs ({ngoForm.photoUrls.length})
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openLiveCamera('ngo_photo')}
                  className="px-2.5 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] font-black text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Capture Photo</span>
                </button>
                <label className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Add Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      const urls = await Promise.all(files.map(readFileAsDataUrl));
                      setNgoForm((prev) => ({
                        ...prev,
                        photoUrls: [...prev.photoUrls, ...urls]
                      }));
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#064e3b] border border-emerald-700 space-y-2">
              <span className="font-bold text-[#fde68a] block">Registration Certificate</span>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span>{ngoForm.regCertName || 'Upload Certificate'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await readFileAsDataUrl(file);
                      setNgoForm((prev) => ({
                        ...prev,
                        regCertUrl: url,
                        regCertName: file.name
                      }));
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* NGO WhatsApp Consent & Privacy Control */}
          <div className="p-4 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-black text-[#fbbf24] flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                <span>Official WhatsApp Notifications &amp; Privacy Consent ({OFFICIAL_WHATSAPP_DISPLAY})</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPrivacyModalPhone(ngoForm.whatsapp || ngoForm.mobile);
                  setPrivacyModalOpen(true);
                }}
                className="text-[11px] font-bold text-[#fde68a] underline cursor-pointer"
              >
                Privacy Controls / Opt-Out Center
              </button>
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ngoConsent.optedIn}
                onChange={(e) =>
                  setNgoConsent((prev) => ({ ...prev, optedIn: e.target.checked }))
                }
                className="mt-0.5 accent-[#fbbf24]"
              />
              <span className="text-[#ecfdf5] leading-relaxed">
                I consent to receive automated WhatsApp Business notifications from KOTA GROUP INDIA ({OFFICIAL_WHATSAPP_DISPLAY}) for <strong>Registration Received</strong>, <strong>Application ID Generated</strong>, <strong>Approval</strong>, <strong>Rejection</strong>, and <strong>Application Status</strong> updates. You may opt out at any time.
              </span>
            </label>
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-red-950 border border-red-400 text-xs font-bold text-red-100">
              {formError}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 text-[#022c22] font-black text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Submit NGO Application</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* =====================================================================
          TAB 3: 9-STAGE APPLICATION TRACKER & SECOND-PARTY AGREEMENT ACCESS
          ===================================================================== */}
      {mode === 'tracker' && (
        <section className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-5 sm:p-8 shadow-xl space-y-6">
          <div className="max-w-2xl mx-auto text-center space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
              9-Stage Verification &amp; Two-Stage Agreement Portal
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display">
              Track Application &amp; Access Your Agreement
            </h2>
            <p className="text-xs text-[#a7f3d0]">
              Search by Application Reference ID (e.g. KOTA-NGO-2026-XXXX), Mobile Number, Email, or Applicant Name.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setHasSearched(true);
            }}
            className="max-w-xl mx-auto flex gap-2"
          >
            <input
              type="text"
              value={trackerQuery}
              onChange={(e) => {
                setTrackerQuery(e.target.value);
                setHasSearched(true);
              }}
              placeholder="Enter Reference ID, Mobile Number, or Name..."
              className="flex-1 min-h-[44px] px-4 py-2 text-xs sm:text-sm bg-[#022c22] border border-emerald-700 rounded-xl text-white placeholder-emerald-300/60 focus:outline-hidden focus:ring-2 focus:ring-[#fbbf24]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 bg-[#fbbf24] text-[#022c22] font-black text-xs sm:text-sm rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Track</span>
            </button>
          </form>

          {hasSearched && trackedResults.length === 0 ? (
            <div className="max-w-xl mx-auto p-6 rounded-xl bg-[#022c22] border border-emerald-800 text-center text-xs text-[#a7f3d0] space-y-2">
              <p>No application matched &ldquo;{trackerQuery}&rdquo;.</p>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[#fbbf24] font-bold underline cursor-pointer"
              >
                Are you Main Admin? Open Admin Dashboard to approve pending records
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {trackedResults.map((item) => {
                const isRejected = item.status === 'Rejected';
                const stageIndex = NINE_STAGES.indexOf(item.status as RegistrationWorkflowStatus);
                const linkedAgreement = agreements.find(
                  (a) =>
                    (item.agreementId && a.agreementNo === item.agreementId) ||
                    a.applicationId === item.id ||
                    (item.partnerId && a.partnerId === item.partnerId)
                );

                return (
                  <div
                    key={item.id}
                    className="bg-[#022c22] border border-[#fbbf24]/50 rounded-2xl p-5 space-y-4 shadow-lg"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-900 pb-3">
                      <div>
                        <span className="text-[11px] font-mono text-[#fbbf24] font-bold">
                          Ref ID: {item.refNo} {item.partnerId ? `· Assigned ID: ${item.partnerId}` : ''}
                        </span>
                        <h3 className="text-base font-black text-white">{item.title}</h3>
                        <p className="text-xs text-[#a7f3d0]">{item.subtitle}</p>
                      </div>
                      <span
                        className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black uppercase ${
                          isRejected
                            ? 'bg-red-950 text-red-300 border border-red-500'
                            : 'bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    {/* 9-Stage Horizontal Tracker */}
                    {!isRejected && (
                      <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 text-center">
                        {NINE_STAGES.map((stage, idx) => {
                          const completed = stageIndex >= idx;
                          return (
                            <div key={stage} className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  completed ? 'bg-[#fbbf24]' : 'bg-emerald-950 border border-emerald-800'
                                }`}
                              />
                              <span
                                className={`block text-[10px] leading-tight ${
                                  completed ? 'text-[#fde68a] font-bold' : 'text-emerald-400/50'
                                }`}
                              >
                                {idx + 1}. {stage}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-900 text-xs">
                      <span className="text-[#a7f3d0]">
                        Submitted: {new Date(item.appliedAt).toLocaleString()}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildOfficialWhatsAppChatUrl(
                            `Namaste KOTA GROUP INDIA,\nApplication Status Enquiry\nApplication ID: ${item.refNo}\nCurrent Stage: ${item.status}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Help ({OFFICIAL_WHATSAPP_DISPLAY})</span>
                        </a>
                        {linkedAgreement ? (
                          <button
                            type="button"
                            onClick={() => setViewAgreement(linkedAgreement)}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
                          >
                            <FileText className="w-4 h-4" />
                            <span>
                              {linkedAgreement.status === 'Final Approved' ||
                              linkedAgreement.status === 'Completed'
                                ? 'Open Final Approved Agreement & PDF'
                                : 'Open Agreement & Complete Second Party Section'}
                            </span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-300 flex items-center gap-1">
                            <ShieldCheck className="w-4 h-4 text-[#fbbf24]" />
                            <span>Awaiting Stage-1 Main Admin Approval to generate Agreement</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Live Camera Capture Modal */}
      {cameraTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl p-5 text-white space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#fbbf24] flex items-center gap-2">
                <Camera className="w-4 h-4" />
                <span>Live Camera Photo Capture</span>
              </h3>
              <button
                type="button"
                onClick={stopCamera}
                className="w-8 h-8 rounded-lg bg-[#064e3b] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cameraError ? (
              <div className="p-4 rounded-xl bg-amber-950 border border-amber-500 text-xs text-amber-100 space-y-3">
                <p>{cameraError}</p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] font-black cursor-pointer">
                  <Camera className="w-4 h-4" />
                  <span>Open Device Camera / Select Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        if (cameraTarget === 'partner_photo') {
                          setPartnerForm((prev) => ({ ...prev, passportPhotoUrl: url }));
                        } else {
                          setNgoForm((prev) => ({
                            ...prev,
                            photoUrls: [...prev.photoUrls, url]
                          }));
                        }
                        stopCamera();
                      }
                    }}
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full rounded-xl bg-black aspect-video object-cover border border-emerald-700"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-4 py-2 rounded-xl bg-[#064e3b] text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={captureFromVideo}
                    className="px-5 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
                  >
                    Capture Photograph
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <WhatsAppPrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        initialPhone={privacyModalPhone}
      />
    </div>
  );
};
