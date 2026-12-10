import React, { useState, useEffect, useMemo } from 'react';
import {
  Send,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Search,
  CheckCircle2,
  Clock,
  Paperclip,
  Download,
  Phone,
  MessageSquare,
  Mail,
  FileText,
  UserCheck,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useKect } from './KectContext';
import { KectMainAdminAuthPanel } from './KectMainAdminAuthPanel';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';
import {
  KectPublicPreferredMethod,
  KectPublicSubmission,
  KectPublicSubmissionCategory,
  KectPublicSubmissionStatus,
  KectPublicSubmissionType
} from '../../types/kectTypes';

interface PublicSuggestionsComplaintsPanelProps {
  initialTab?: 'suggestion' | 'complaint' | 'track' | 'admin';
}

const PREFERRED_METHODS: KectPublicPreferredMethod[] = ['Phone Call', 'SMS', 'WhatsApp', 'Email'];
const ADMIN_STATUSES: KectPublicSubmissionStatus[] = ['Submitted', 'Under Review', 'Assigned', 'Resolved', 'Closed'];

export const PublicSuggestionsComplaintsPanel: React.FC<PublicSuggestionsComplaintsPanelProps> = ({
  initialTab = 'suggestion'
}) => {
  const {
    adminSession,
    chatSession,
    chatTestMode,
    loginChatSession,
    publicAdminSubmissions,
    requestPublicOtp,
    verifyPublicOtp,
    uploadPublicFile,
    submitPublicCommunication,
    trackPublicCommunication,
    replyPublicTrackedSubmission,
    fetchPublicAdminSubmissions,
    updatePublicSubmissionAction,
    replyPublicSubmissionAsAdmin,
    downloadPublicSubmissionFile
  } = useKect();

  const [subTab, setSubTab] = useState<'suggestion' | 'complaint' | 'track' | 'admin'>(initialTab);

  // Submission Form State
  const [category, setCategory] = useState<KectPublicSubmissionCategory>('Suggestion');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [village, setVillage] = useState('');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<KectPublicPreferredMethod>('SMS');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false);

  // Submission OTP State
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpVerifiedToken, setOtpVerifiedToken] = useState('');
  const [verifiedMobileSnapshot, setVerifiedMobileSnapshot] = useState('');
  const [otpGatewayNotice, setOtpGatewayNotice] = useState<{ status: string; message: string; sandboxOtp?: string } | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);

  // Optional Attachment on Submission
  const [pendingFile, setPendingFile] = useState<{ id: string; fileName: string; sizeBytes: number } | null>(null);
  const [fileBusy, setFileBusy] = useState(false);

  // Form Submission Feedback & Receipt
  const [submitBusy, setSubmitBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    communicationId: string;
    submission: KectPublicSubmission;
    notificationResult: { channel: string; status: string; detail: string };
  } | null>(null);

  // Track Submission State
  const [trackId, setTrackId] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [trackChallengeId, setTrackChallengeId] = useState('');
  const [trackOtpInput, setTrackOtpInput] = useState('');
  const [trackVerifyToken, setTrackVerifyToken] = useState('');
  const [trackOtpNotice, setTrackOtpNotice] = useState<{ status: string; message: string; sandboxOtp?: string } | null>(null);
  const [trackedSubmission, setTrackedSubmission] = useState<KectPublicSubmission | null>(null);
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackReplyText, setTrackReplyText] = useState('');
  const [trackReplyBusy, setTrackReplyBusy] = useState(false);

  // Main Admin Desk State
  const isMainAdmin = adminSession?.role === 'main_admin' || chatSession?.roleType === 'main_admin';
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminFilterType, setAdminFilterType] = useState<'All' | KectPublicSubmissionType>('All');
  const [adminFilterStatus, setAdminFilterStatus] = useState<'All' | KectPublicSubmissionStatus>('All');
  const [adminSearch, setAdminSearch] = useState('');
  const [selectedAdminId, setSelectedAdminId] = useState<string>('');
  const [adminActionStatus, setAdminActionStatus] = useState<KectPublicSubmissionStatus>('Under Review');
  const [adminAssignedTo, setAdminAssignedTo] = useState('');
  const [adminRemarksInput, setAdminRemarksInput] = useState('');
  const [adminActionBusy, setAdminActionBusy] = useState(false);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [adminDispatchExternal, setAdminDispatchExternal] = useState(true);
  const [adminReplyBusy, setAdminReplyBusy] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);

  // Dynamic Geo Suggestions from existing KECT_ALL_36_STATES_UT
  const selectedStateRecord = useMemo(
    () => KECT_ALL_36_STATES_UT.find((s) => s.name === stateName) || KECT_ALL_36_STATES_UT[0],
    [stateName]
  );

  const geoDistrictOptions = useMemo(() => {
    const set = new Set<string>();
    selectedStateRecord?.parliamentaryConstituencies.forEach((pc) => pc.districts.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [selectedStateRecord]);

  const geoMandalOptions = useMemo(() => {
    const set = new Set<string>();
    selectedStateRecord?.parliamentaryConstituencies.forEach((pc) => pc.talukas.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [selectedStateRecord]);

  const geoVillageOptions = useMemo(() => {
    const set = new Set<string>();
    selectedStateRecord?.parliamentaryConstituencies.forEach((pc) => pc.villages.forEach((v) => set.add(v)));
    return Array.from(set).sort();
  }, [selectedStateRecord]);

  const submissionType: KectPublicSubmissionType = subTab === 'complaint' ? 'Complaint' : 'Suggestion';

  const handleSwitchFormTab = (tab: 'suggestion' | 'complaint') => {
    setSubTab(tab);
    setReceipt(null);
    setFormError(null);
    if (tab === 'complaint') {
      setCategory('Complaint');
    } else if (category === 'Complaint') {
      setCategory('Suggestion');
    }
  };

  // Reset verified token if mobile number changes after OTP verification
  useEffect(() => {
    if (verifiedMobileSnapshot && mobile.trim() !== verifiedMobileSnapshot) {
      setOtpVerifiedToken('');
      setOtpChallengeId('');
      setOtpCode('');
      setVerifiedMobileSnapshot('');
      setOtpGatewayNotice(null);
      setPendingFile(null);
    }
  }, [mobile, verifiedMobileSnapshot]);

  // Fetch Main Admin public queue whenever entering admin tab or toggling test mode while authorized
  useEffect(() => {
    if (subTab === 'admin' && isMainAdmin) {
      setAdminLoading(true);
      setAdminError(null);
      fetchPublicAdminSubmissions(chatTestMode)
        .then((list) => {
          if (list.length > 0 && !selectedAdminId) {
            setSelectedAdminId(list[0].communicationId);
          }
        })
        .catch((err) => setAdminError(err instanceof Error ? err.message : 'Unable to fetch submissions.'))
        .finally(() => setAdminLoading(false));
    }
  }, [subTab, isMainAdmin, chatTestMode, fetchPublicAdminSubmissions]);

  const selectedAdminSubmission = useMemo(
    () => publicAdminSubmissions.find((s) => s.communicationId === selectedAdminId) || null,
    [publicAdminSubmissions, selectedAdminId]
  );

  useEffect(() => {
    if (selectedAdminSubmission) {
      setAdminActionStatus(selectedAdminSubmission.status);
      setAdminAssignedTo(selectedAdminSubmission.assignedTo || '');
      setAdminRemarksInput(selectedAdminSubmission.adminRemarks || '');
    }
  }, [selectedAdminSubmission?.communicationId]);

  const filteredAdminSubmissions = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return publicAdminSubmissions.filter((s) => {
      if (adminFilterType !== 'All' && s.submissionType !== adminFilterType) return false;
      if (adminFilterStatus !== 'All' && s.status !== adminFilterStatus) return false;
      if (!q) return true;
      return (
        s.communicationId.toLowerCase().includes(q) ||
        s.fullName.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        s.subject.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.mandal.toLowerCase().includes(q) ||
        s.village.toLowerCase().includes(q)
      );
    });
  }, [publicAdminSubmissions, adminFilterType, adminFilterStatus, adminSearch]);

  // Handlers: Submission OTP
  const handleSendSubmitOtp = async () => {
    setFormError(null);
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setFormError('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9 before requesting OTP.');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await requestPublicOtp(mobile.trim(), 'submit', chatTestMode);
      setOtpChallengeId(res.challengeId);
      setOtpVerifiedToken('');
      setOtpGatewayNotice({
        status: res.smsStatus,
        message: res.gatewayMessage,
        sandboxOtp: res.sandboxOtp
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'OTP request failed.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifySubmitOtp = async () => {
    setFormError(null);
    if (!otpChallengeId || !/^\d{6}$/.test(otpCode.trim())) {
      setFormError('Enter the 6-digit OTP code to verify your mobile number.');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await verifyPublicOtp(otpChallengeId, mobile.trim(), otpCode.trim(), chatTestMode);
      setOtpVerifiedToken(res.verificationToken);
      setVerifiedMobileSnapshot(mobile.trim());
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleUploadPublicAttachment = async (file: File) => {
    if (!otpVerifiedToken) {
      setFormError('Complete mobile OTP verification first before attaching supporting files.');
      return;
    }
    setFormError(null);
    setFileBusy(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) {
        setFileBusy(false);
        return;
      }
      try {
        const saved = await uploadPublicFile(
          {
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            dataUrl,
            sizeBytes: file.size
          },
          otpVerifiedToken,
          chatTestMode
        );
        setPendingFile({ id: saved.id, fileName: saved.fileName, sizeBytes: saved.sizeBytes });
      } catch (err) {
        setFormError(err instanceof Error ? err.message : 'File upload failed.');
      } finally {
        setFileBusy(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPublicForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!otpVerifiedToken) {
      setFormError('Mobile number OTP verification is mandatory before submitting.');
      return;
    }
    if (!privacyAccepted) {
      setFormError('Please review and accept the KECTINDIA Public Privacy Policy & Consent checkbox.');
      return;
    }
    setSubmitBusy(true);
    try {
      const result = await submitPublicCommunication(
        {
          verificationToken: otpVerifiedToken,
          submissionType,
          category: subTab === 'complaint' ? 'Complaint' : category,
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          email: email.trim() || undefined,
          state: stateName.trim(),
          district: district.trim(),
          mandal: mandal.trim(),
          village: village.trim(),
          subject: subject.trim(),
          details: details.trim(),
          preferredMethod,
          privacyConsentAccepted: true,
          attachmentId: pendingFile?.id
        },
        chatTestMode
      );
      setReceipt(result);
      // Clear form inputs except keeping verification clean
      setSubject('');
      setDetails('');
      setPendingFile(null);
      setOtpChallengeId('');
      setOtpCode('');
      setOtpVerifiedToken('');
      setVerifiedMobileSnapshot('');
      setOtpGatewayNotice(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to register public submission.');
    } finally {
      setSubmitBusy(false);
    }
  };

  // Handlers: Tracking OTP & Lookup
  const handleSendTrackOtp = async () => {
    setTrackError(null);
    if (!/^[6-9]\d{9}$/.test(trackMobile.trim())) {
      setTrackError('Enter your registered 10-digit Indian mobile number.');
      return;
    }
    setTrackBusy(true);
    try {
      const res = await requestPublicOtp(trackMobile.trim(), 'track', chatTestMode);
      setTrackChallengeId(res.challengeId);
      setTrackVerifyToken('');
      setTrackOtpNotice({
        status: res.smsStatus,
        message: res.gatewayMessage,
        sandboxOtp: res.sandboxOtp
      });
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Failed to request tracking OTP.');
    } finally {
      setTrackBusy(false);
    }
  };

  const handleVerifyAndTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    if (!trackId.trim() || !trackMobile.trim()) {
      setTrackError('Communication ID and Mobile Number are required.');
      return;
    }
    setTrackBusy(true);
    try {
      let tokenToUse = trackVerifyToken;
      if (!tokenToUse) {
        if (!trackChallengeId || !/^\d{6}$/.test(trackOtpInput.trim())) {
          throw new Error('Request and verify the 6-digit OTP first.');
        }
        const vRes = await verifyPublicOtp(trackChallengeId, trackMobile.trim(), trackOtpInput.trim(), chatTestMode);
        tokenToUse = vRes.verificationToken;
        setTrackVerifyToken(tokenToUse);
      }
      const sub = await trackPublicCommunication(
        {
          communicationId: trackId.trim(),
          mobile: trackMobile.trim(),
          verificationToken: tokenToUse
        },
        chatTestMode
      );
      setTrackedSubmission(sub);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to retrieve submission.');
      setTrackedSubmission(null);
    } finally {
      setTrackBusy(false);
    }
  };

  const handleTrackReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedSubmission || !trackVerifyToken || !trackReplyText.trim()) return;
    setTrackReplyBusy(true);
    setTrackError(null);
    try {
      const newMsg = await replyPublicTrackedSubmission(
        {
          communicationId: trackedSubmission.communicationId,
          mobile: trackedSubmission.mobile,
          verificationToken: trackVerifyToken,
          messageText: trackReplyText.trim()
        },
        chatTestMode
      );
      setTrackedSubmission((prev) =>
        prev
          ? {
              ...prev,
              messages: [...(prev.messages || []), newMsg],
              updatedAt: newMsg.createdAt
            }
          : prev
      );
      setTrackReplyText('');
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Failed to send reply.');
    } finally {
      setTrackReplyBusy(false);
    }
  };

  const handleFileDownload = async (fileId: string, verifyToken?: string) => {
    try {
      const data = await downloadPublicSubmissionFile(fileId, verifyToken, chatTestMode);
      const a = document.createElement('a');
      a.href = data.dataUrl;
      a.download = data.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Download denied.';
      if (subTab === 'admin') setAdminError(msg);
      else setTrackError(msg);
    }
  };

  // Handlers: Main Admin Desk
  const handleAdminActionSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminSubmission) return;
    setAdminActionBusy(true);
    setAdminError(null);
    setAdminFeedback(null);
    try {
      const res = await updatePublicSubmissionAction(
        selectedAdminSubmission.communicationId,
        {
          status: adminActionStatus,
          assignedTo: adminAssignedTo.trim(),
          adminRemarks: adminRemarksInput.trim()
        },
        chatTestMode
      );
      setAdminFeedback(
        `Status updated to "${res.submission.status}". Notification: ${res.notificationResult.channel} (${res.notificationResult.status}).`
      );
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Action update failed.');
    } finally {
      setAdminActionBusy(false);
    }
  };

  const handleAdminSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminSubmission || !adminReplyText.trim()) return;
    setAdminReplyBusy(true);
    setAdminError(null);
    setAdminFeedback(null);
    try {
      const res = await replyPublicSubmissionAsAdmin(
        selectedAdminSubmission.communicationId,
        {
          messageText: adminReplyText.trim(),
          dispatchExternal: adminDispatchExternal
        },
        chatTestMode
      );
      setAdminReplyText('');
      setAdminFeedback(
        `Reply recorded (${res.deliveryResult.channel}: ${res.deliveryResult.status} — ${res.deliveryResult.detail})`
      );
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Reply send failed.');
    } finally {
      setAdminReplyBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Navigation Bar for Public Suggestions & Complaints */}
      <div className="bg-[#241208] p-4 rounded-2xl border border-emerald-500/40 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                OPEN PUBLIC ACCESS · NO KECT MEMBERSHIP REQUIRED
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                ROUTED DIRECTLY TO MAIN ADMIN (HEAD OFFICE)
              </span>
            </div>
            <h3 className="text-lg font-black text-amber-100 mt-1.5">
              PUBLIC SUGGESTIONS &amp; COMPLAINTS
            </h3>
            <p className="text-xs text-amber-200/80">
              Any citizen may submit a Suggestion, Feedback, General Enquiry, or Complaint directly to Main Admin. Verified via Mobile OTP with private Communication ID tracking.
            </p>
          </div>
        </div>

        {/* 4 Clean Sub-Tabs */}
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={() => handleSwitchFormTab('suggestion')}
            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold border transition-all cursor-pointer ${
              subTab === 'suggestion'
                ? 'bg-emerald-500 text-stone-950 border-emerald-400 shadow'
                : 'bg-black/40 text-amber-200 border-amber-800/50 hover:bg-white/5'
            }`}
          >
            Submit a Suggestion
          </button>
          <button
            type="button"
            onClick={() => handleSwitchFormTab('complaint')}
            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold border transition-all cursor-pointer ${
              subTab === 'complaint'
                ? 'bg-amber-500 text-stone-950 border-amber-400 shadow'
                : 'bg-black/40 text-amber-200 border-amber-800/50 hover:bg-white/5'
            }`}
          >
            Submit a Complaint
          </button>
          <button
            type="button"
            onClick={() => setSubTab('track')}
            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'track'
                ? 'bg-sky-500 text-stone-950 border-sky-400 shadow'
                : 'bg-black/40 text-amber-200 border-amber-800/50 hover:bg-white/5'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Track Status &amp; Replies</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('admin')}
            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold border transition-all cursor-pointer flex items-center gap-1.5 ml-auto ${
              subTab === 'admin'
                ? 'bg-purple-500 text-stone-950 border-purple-400 shadow'
                : 'bg-black/50 text-purple-300 border-purple-700/50 hover:bg-purple-950/40'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Main Admin Desk ({publicAdminSubmissions.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1 & TAB 2: SUBMIT A SUGGESTION OR COMPLAINT */}
      {(subTab === 'suggestion' || subTab === 'complaint') && (
        <div className="space-y-4">
          {receipt && (
            <div className="bg-emerald-950/60 border-2 border-emerald-400 rounded-2xl p-5 space-y-3 text-xs text-emerald-50">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
                  <div>
                    <h4 className="text-base font-black text-emerald-200">
                      {receipt.submission.submissionType} Registered &amp; Sent Directly to Main Admin
                    </h4>
                    <p className="text-emerald-200/80">
                      Registered at {receipt.submission.createdAt.replace('T', ' ').slice(0, 19)} UTC · Bypassed intermediate admin layers cleanly.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTrackId(receipt.communicationId);
                    setTrackMobile(receipt.submission.mobile);
                    setSubTab('track');
                  }}
                  className="px-3.5 py-2 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black rounded-xl cursor-pointer shrink-0"
                >
                  Track This ID
                </button>
              </div>

              <div className="p-3.5 bg-black/50 rounded-xl border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase text-emerald-300/80 font-bold">
                    Unique Public Communication ID (Save for Private Tracking)
                  </div>
                  <div className="text-lg font-mono font-black text-amber-300 select-all">
                    {receipt.communicationId}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase text-emerald-300/80 font-bold">Preferred Contact Notice</div>
                  <div className="text-xs font-semibold text-emerald-200">
                    {receipt.notificationResult.channel}: {receipt.notificationResult.status}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-emerald-200/75">{receipt.notificationResult.detail}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmitPublicForm}
            className="bg-[#331c12] p-5 rounded-2xl border border-amber-800/50 space-y-5 text-xs text-amber-50"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-3">
              <div>
                <h4 className="text-base font-black text-amber-100">
                  {subTab === 'complaint' ? 'Submit a Complaint to Main Admin' : 'Submit a Suggestion / Feedback / Enquiry'}
                </h4>
                <p className="text-amber-200/75">
                  Mandatory mobile OTP verification ensures genuine submissions and protects your private tracking thread.
                </p>
              </div>
              {subTab === 'suggestion' && (
                <div className="flex items-center gap-2">
                  <span className="text-amber-300 font-semibold">Topic Type:</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as KectPublicSubmissionCategory)}
                    className="px-3 py-1.5 bg-black/50 border border-amber-700/60 rounded-xl text-amber-100 font-bold"
                  >
                    <option value="Suggestion">Suggestion</option>
                    <option value="Feedback">Feedback</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>
              )}
            </div>

            {formError && (
              <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-200 font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{formError}</span>
              </div>
            )}

            {/* Step 1: Sender Details & Mandatory OTP Verification */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase text-amber-300 tracking-wide">
                1. Communication Details &amp; Mobile OTP Verification
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                    Mobile Number (10 Digits) *
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit Indian mobile"
                      className="flex-1 min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleSendSubmitOtp}
                      disabled={otpBusy}
                      className="min-h-[42px] px-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      {otpBusy ? 'Sending...' : otpChallengeId ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com (optional)"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                </div>
              </div>

              {/* Inline OTP Entry & Gateway Transparency Box */}
              {(otpGatewayNotice || otpVerifiedToken) && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 ${
                    otpVerifiedToken
                      ? 'bg-emerald-950/50 border-emerald-500/50'
                      : 'bg-black/45 border-amber-600/50'
                  }`}
                >
                  {otpVerifiedToken ? (
                    <div className="flex items-center gap-2 text-emerald-300 font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Mobile Number +91 {verifiedMobileSnapshot} Verified via OTP</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="font-bold text-amber-200">
                            Gateway Status: <span className="font-mono">{otpGatewayNotice?.status}</span>
                          </div>
                          <div className="text-[11px] text-amber-200/80">{otpGatewayNotice?.message}</div>
                          {chatTestMode && otpGatewayNotice?.sandboxOtp && (
                            <div className="text-xs font-mono font-black text-emerald-300 mt-1">
                              Test DB Sandbox OTP: {otpGatewayNotice.sandboxOtp}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="text"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="6-digit OTP"
                            className="w-32 min-h-[38px] px-3 py-1.5 bg-black/60 border border-amber-500/60 rounded-lg text-amber-100 font-mono text-center tracking-widest"
                          />
                          <button
                            type="button"
                            onClick={handleVerifySubmitOtp}
                            disabled={otpBusy}
                            className="min-h-[38px] px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-lg cursor-pointer"
                          >
                            Verify OTP
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: Location Hierarchy */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase text-amber-300 tracking-wide">
                2. Location Details
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">State / UT *</label>
                  <select
                    required
                    value={stateName}
                    onChange={(e) => {
                      setStateName(e.target.value);
                      setDistrict('');
                      setMandal('');
                      setVillage('');
                    }}
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  >
                    {KECT_ALL_36_STATES_UT.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">District *</label>
                  <input
                    type="text"
                    required
                    list="kect-pub-districts"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Select or type District"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <datalist id="kect-pub-districts">
                    {geoDistrictOptions.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                    Mandal / Block / Taluka *
                  </label>
                  <input
                    type="text"
                    required
                    list="kect-pub-mandals"
                    value={mandal}
                    onChange={(e) => setMandal(e.target.value)}
                    placeholder="Select or type Mandal / Block"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <datalist id="kect-pub-mandals">
                    {geoMandalOptions.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                    Village / Town / City *
                  </label>
                  <input
                    type="text"
                    required
                    list="kect-pub-villages"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Enter Village / Town / City"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <datalist id="kect-pub-villages">
                    {geoVillageOptions.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>

            {/* Step 3: Subject, Details, Preferred Contact & Optional Attachment */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase text-amber-300 tracking-wide">
                3. Message &amp; Preferred Communication Method
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={
                      subTab === 'complaint'
                        ? 'Brief summary of your complaint'
                        : 'Brief summary of your suggestion or enquiry'
                    }
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                    Preferred Communication Method *
                  </label>
                  <select
                    required
                    value={preferredMethod}
                    onChange={(e) => setPreferredMethod(e.target.value as KectPublicPreferredMethod)}
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-semibold"
                  >
                    {PREFERRED_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                  {subTab === 'complaint' ? 'Complaint Details *' : 'Suggestion / Feedback Details *'}
                </label>
                <textarea
                  required
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe clearly with dates, service/centre name, or actionable suggestions..."
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                />
              </div>

              {/* Optional Supporting Attachment */}
              <div className="p-3 bg-black/35 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-amber-200">
                    Supporting Document / Photo / Voice / Video (Optional, max 10MB)
                  </div>
                  <div className="text-[11px] text-amber-200/70">
                    Allowed formats: PDF, JPG, JPEG, PNG, DOC, DOCX, MP3, MP4. Verify Mobile OTP first to attach.
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {pendingFile ? (
                    <div className="flex items-center gap-2 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-emerald-200">
                      <FileText className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[160px]">{pendingFile.fileName}</span>
                      <button
                        type="button"
                        onClick={() => setPendingFile(null)}
                        className="text-red-300 font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <label
                      className={`px-3.5 py-2 rounded-xl border font-bold flex items-center gap-1.5 ${
                        otpVerifiedToken
                          ? 'bg-black/60 hover:bg-white/5 border-amber-600/60 text-amber-200 cursor-pointer'
                          : 'bg-black/30 border-stone-700 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{fileBusy ? 'Uploading...' : 'Attach File'}</span>
                      <input
                        type="file"
                        disabled={!otpVerifiedToken || fileBusy}
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.mp3,.mp4"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadPublicAttachment(f);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Step 4: Privacy Consent & Direct Routing Submit */}
            <div className="p-4 bg-black/45 rounded-xl border border-amber-700/40 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-emerald-400" />
                  <span>Privacy Policy &amp; Direct Main Admin Confidentiality</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPrivacyDetails(!showPrivacyDetails)}
                  className="text-amber-400 underline cursor-pointer font-semibold"
                >
                  {showPrivacyDetails ? 'Hide Policy' : 'Read Privacy Policy'}
                </button>
              </div>
              {showPrivacyDetails && (
                <div className="p-3 bg-[#241208] rounded-lg border border-amber-900/50 text-[11px] text-amber-100/85 space-y-1">
                  <p>
                    1. Your submission is transmitted strictly to <strong>KECTINDIA Main Admin (Head Office)</strong> and bypassed from Village, Mandal, District, and State administrators.
                  </p>
                  <p>
                    2. Other public users and lower-tier admins can never browse, search, or view your submission, contact number, or attachments.
                  </p>
                  <p>
                    3. Only minimal communication fields are stored to resolve your request via your preferred contact channel.
                  </p>
                </div>
              )}
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-500"
                />
                <span className="text-amber-100/90 leading-relaxed">
                  I agree to the KECTINDIA Public Communication Privacy Policy and consent to submitting my details directly to Main Admin for verification, tracking, and resolution via <strong>{preferredMethod}</strong>. *
                </span>
              </label>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-[11px] text-amber-300/80">
                  {otpVerifiedToken
                    ? '✓ Mobile verified. Ready for immediate submission to Main Admin.'
                    : 'Please verify your 10-digit Mobile OTP above to enable final submission.'}
                </span>
                <button
                  type="submit"
                  disabled={submitBusy || !otpVerifiedToken || !privacyAccepted}
                  className="min-h-[44px] px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitBusy
                      ? 'Submitting Directly to Main Admin...'
                      : `Submit ${subTab === 'complaint' ? 'Complaint' : 'Suggestion'} Directly to Main Admin`}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: PRIVATE TRACKING & REPLIES */}
      {subTab === 'track' && (
        <div className="space-y-4 text-xs text-amber-50">
          <form
            onSubmit={handleVerifyAndTrack}
            className="bg-[#331c12] p-5 rounded-2xl border border-sky-500/40 space-y-4"
          >
            <div>
              <h4 className="text-base font-black text-sky-200 flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>Private Submission Status &amp; Conversation Tracker</span>
              </h4>
              <p className="text-amber-200/80 mt-0.5">
                For privacy protection, enter your <strong>Public Communication ID</strong> and verify your registered <strong>Mobile Number</strong> via OTP to inspect your status and exchange messages with Main Admin.
              </p>
            </div>

            {trackError && (
              <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-200 font-semibold">
                {trackError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                  Public Communication ID *
                </label>
                <input
                  type="text"
                  required
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value.toUpperCase())}
                  placeholder="KECT-PUB-CMP-2026-000001"
                  className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                  Registered Mobile Number *
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={trackMobile}
                    onChange={(e) => {
                      setTrackMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setTrackVerifyToken('');
                      setTrackChallengeId('');
                    }}
                    placeholder="10-digit mobile"
                    className="flex-1 min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleSendTrackOtp}
                    disabled={trackBusy}
                    className="min-h-[42px] px-3 bg-sky-500 hover:bg-sky-400 text-stone-950 font-black rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    {trackChallengeId ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-amber-200/80 font-semibold mb-1">
                  6-Digit Tracking OTP *
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    maxLength={6}
                    disabled={Boolean(trackVerifyToken)}
                    value={trackOtpInput}
                    onChange={(e) => setTrackOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={trackVerifyToken ? 'VERIFIED' : 'Enter 6-digit OTP'}
                    className="flex-1 min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono text-center"
                  />
                  <button
                    type="submit"
                    disabled={trackBusy}
                    className="min-h-[42px] px-4 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    {trackBusy ? 'Checking...' : 'Check Status'}
                  </button>
                </div>
              </div>
            </div>

            {trackOtpNotice && !trackVerifyToken && (
              <div className="p-3 bg-black/45 border border-sky-500/40 rounded-xl space-y-1">
                <div className="font-bold text-sky-300">Gateway Status: {trackOtpNotice.status}</div>
                <div className="text-[11px] text-amber-200/85">{trackOtpNotice.message}</div>
                {chatTestMode && trackOtpNotice.sandboxOtp && (
                  <div className="font-mono font-black text-emerald-300">
                    Test DB Sandbox Tracking OTP: {trackOtpNotice.sandboxOtp}
                  </div>
                )}
              </div>
            )}
          </form>

          {trackedSubmission && (
            <div className="bg-[#241208] p-5 rounded-2xl border border-amber-700/50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-amber-300 text-sm">
                      {trackedSubmission.communicationId}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/40 font-bold">
                      {trackedSubmission.submissionType} · {trackedSubmission.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-black">
                      Status: {trackedSubmission.status}
                    </span>
                  </div>
                  <h5 className="text-base font-black text-amber-100 mt-1">{trackedSubmission.subject}</h5>
                  <p className="text-[11px] text-amber-300/75">
                    {trackedSubmission.village}, {trackedSubmission.mandal}, {trackedSubmission.district}, {trackedSubmission.state} · Preferred Contact: {trackedSubmission.preferredMethod}
                  </p>
                </div>
                {trackedSubmission.assignedTo && (
                  <div className="p-2.5 bg-black/45 rounded-xl border border-amber-800/50 text-right">
                    <div className="text-[10px] text-amber-300/75 uppercase">Assigned Main Admin Officer</div>
                    <div className="font-bold text-emerald-300">{trackedSubmission.assignedTo}</div>
                  </div>
                )}
              </div>

              {trackedSubmission.adminRemarks && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-100">
                  <strong>Main Admin Official Remarks:</strong> {trackedSubmission.adminRemarks}
                </div>
              )}

              {/* Status Timeline */}
              <div className="space-y-2">
                <div className="font-bold text-amber-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Action &amp; Audit History</span>
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {trackedSubmission.history.map((h, i) => (
                    <div key={i} className="p-2.5 bg-black/40 rounded-lg border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <span className="font-bold text-amber-200">{h.action}</span>
                        {h.note && <span className="text-amber-300/80"> — {h.note}</span>}
                      </div>
                      <span className="text-[10px] text-amber-400/70 font-mono shrink-0">
                        {h.actor} · {h.timestamp.slice(0, 19).replace('T', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="space-y-2 pt-2 border-t border-amber-900/40">
                <div className="font-bold text-amber-200 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Thread with Main Admin</span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {(trackedSubmission.messages || []).map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl border space-y-1.5 ${
                        m.senderRole === 'main_admin'
                          ? 'bg-emerald-950/35 border-emerald-500/40'
                          : 'bg-black/45 border-amber-900/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-amber-200">
                          {m.senderName} ({m.senderRole === 'main_admin' ? 'MAIN ADMIN HO' : 'You'})
                        </span>
                        <span className="text-amber-400/70 font-mono">
                          {m.createdAt.slice(0, 19).replace('T', ' ')}
                        </span>
                      </div>
                      <p className="text-amber-50 whitespace-pre-wrap leading-relaxed">{m.messageText}</p>
                      {m.attachmentMeta && (
                        <button
                          type="button"
                          onClick={() => handleFileDownload(m.attachmentMeta!.id, trackVerifyToken)}
                          className="px-2.5 py-1 bg-amber-500 text-stone-950 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download {m.attachmentMeta.fileName}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Follow-up Reply */}
                <form onSubmit={handleTrackReply} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={trackReplyText}
                    onChange={(e) => setTrackReplyText(e.target.value)}
                    placeholder="Send a follow-up clarification directly to Main Admin..."
                    className="flex-1 min-h-[40px] px-3 py-2 bg-black/50 border border-amber-800/50 rounded-xl text-amber-100"
                  />
                  <button
                    type="submit"
                    disabled={trackReplyBusy || !trackReplyText.trim()}
                    className="min-h-[40px] px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {trackReplyBusy ? 'Sending...' : 'Send Reply'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MAIN ADMIN DIRECT DESK (STRICTLY MAIN ADMIN ONLY) */}
      {subTab === 'admin' && (
        <div className="space-y-4 text-xs text-amber-50">
          {!isMainAdmin ? (
            <div className="bg-[#331c12] p-6 rounded-2xl border border-purple-500/40 max-w-xl mx-auto space-y-4">
              <div className="flex items-center gap-2.5">
                <Lock className="w-6 h-6 text-purple-400" />
                <div>
                  <h4 className="text-base font-black text-purple-200">
                    Main Admin Exclusive Desk (Restricted)
                  </h4>
                  <p className="text-amber-200/80">
                    Public Suggestions &amp; Complaints bypass Village, Mandal, District, and State admins and go directly to Main Admin. Sign in with Main Admin credentials to view and take action.
                  </p>
                </div>
              </div>

              {adminSession && adminSession.role !== 'main_admin' && (
                <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-200">
                  Access Notice: Currently logged in as <strong>{adminSession.displayName}</strong> ({adminSession.role}). Non-Main-Admin roles are blocked by security policy.
                </div>
              )}

              <div className="max-w-md mx-auto">
                <KectMainAdminAuthPanel
                  compact
                  title="Sign In as Main Admin"
                  subtitle="Enter your authorized Main Admin email and password to unlock the Public Desk."
                />
              </div>

              {chatTestMode && (
                <div className="pt-2 border-t border-amber-900/40 flex items-center justify-between gap-2">
                  <span className="text-amber-300/80">Isolated Test DB Mode active:</span>
                  <button
                    type="button"
                    onClick={() => loginChatSession({ testPersonaId: 'MAIN-ADMIN-HO', testDb: true }).catch(() => {})}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer"
                  >
                    Sign in as Test Main Admin (HO)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Admin Controls & Filters */}
              <div className="bg-[#331c12] p-4 rounded-2xl border border-purple-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-200 border border-purple-500/40 font-black flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Main Admin Direct Inbox ({filteredAdminSubmissions.length})</span>
                  </span>
                  <select
                    value={adminFilterType}
                    onChange={(e) => setAdminFilterType(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  >
                    <option value="All">All Types</option>
                    <option value="Suggestion">Suggestions Only</option>
                    <option value="Complaint">Complaints Only</option>
                  </select>
                  <select
                    value={adminFilterStatus}
                    onChange={(e) => setAdminFilterStatus(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  >
                    <option value="All">All Statuses</option>
                    {ADMIN_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Search ID, name, mobile, village..."
                    className="min-h-[36px] px-3 py-1 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 w-56"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAdminLoading(true);
                      fetchPublicAdminSubmissions(chatTestMode)
                        .catch((err) => setAdminError(err instanceof Error ? err.message : 'Refresh failed'))
                        .finally(() => setAdminLoading(false));
                    }}
                    className="px-3 py-1.5 bg-amber-500 text-stone-950 font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${adminLoading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {adminError && (
                <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-200">{adminError}</div>
              )}
              {adminFeedback && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-xl text-emerald-200">
                  {adminFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left Submission Queue */}
                <div className="lg:col-span-1 bg-[#331c12] p-3 rounded-2xl border border-amber-900/40 space-y-2 max-h-[640px] overflow-y-auto">
                  {filteredAdminSubmissions.length === 0 ? (
                    <div className="py-12 text-center text-amber-300/70">
                      No public submissions match the current filter in this database.
                    </div>
                  ) : (
                    filteredAdminSubmissions.map((item) => (
                      <button
                        key={item.communicationId}
                        type="button"
                        onClick={() => {
                          setSelectedAdminId(item.communicationId);
                          setAdminFeedback(null);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                          selectedAdminId === item.communicationId
                            ? 'bg-purple-500/20 border-purple-400'
                            : 'bg-black/35 border-amber-900/40 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono font-bold text-amber-300 text-[11px]">
                            {item.communicationId}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              item.submissionType === 'Complaint'
                                ? 'bg-red-950/70 text-red-300 border border-red-500/40'
                                : 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {item.submissionType}
                          </span>
                        </div>
                        <div className="font-bold text-amber-100 truncate">{item.subject}</div>
                        <div className="text-[11px] text-amber-200/80 truncate">
                          {item.fullName} · {item.mobile} · {item.district}, {item.state}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-amber-400/75 pt-0.5">
                          <span className="font-bold text-sky-300">{item.status}</span>
                          <span>{item.createdAt.slice(0, 16).replace('T', ' ')}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {/* Right Detail & Direct Response Workspace */}
                <div className="lg:col-span-2 bg-[#331c12] p-4 rounded-2xl border border-amber-800/50 space-y-4">
                  {!selectedAdminSubmission ? (
                    <div className="py-20 text-center text-amber-300/70">
                      Select a Public Suggestion or Complaint from the inbox to inspect details, update status, or reply directly.
                    </div>
                  ) : (
                    <>
                      {/* Sender Registered Communication Details */}
                      <div className="p-3.5 bg-black/45 rounded-xl border border-amber-900/50 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-black text-amber-300 text-sm">
                              {selectedAdminSubmission.communicationId}
                            </span>
                            <h5 className="text-base font-black text-amber-100">{selectedAdminSubmission.subject}</h5>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-sky-950/60 border border-sky-500/40 text-sky-200 font-bold">
                            {selectedAdminSubmission.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-amber-200/90 pt-1">
                          <div>
                            <strong>Citizen:</strong> {selectedAdminSubmission.fullName}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-emerald-400" />
                            <span>
                              <strong>Mobile:</strong> +91 {selectedAdminSubmission.mobile} (OTP Verified)
                            </span>
                          </div>
                          <div>
                            <strong>Location:</strong> {selectedAdminSubmission.village}, {selectedAdminSubmission.mandal},{' '}
                            {selectedAdminSubmission.district}, {selectedAdminSubmission.state}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-amber-400" />
                            <span>
                              <strong>Preferred Contact:</strong> {selectedAdminSubmission.preferredMethod}
                              {selectedAdminSubmission.email ? ` (${selectedAdminSubmission.email})` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 bg-[#241208] rounded-lg border border-amber-900/40 text-amber-50 whitespace-pre-wrap">
                          {selectedAdminSubmission.details}
                        </div>
                      </div>

                      {/* Assign / Status Action Controls */}
                      <form
                        onSubmit={handleAdminActionSave}
                        className="p-3.5 bg-black/40 rounded-xl border border-purple-500/35 space-y-2.5"
                      >
                        <div className="font-bold text-purple-200">Main Admin Triage &amp; Status Controls</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={adminActionStatus}
                            onChange={(e) => setAdminActionStatus(e.target.value as KectPublicSubmissionStatus)}
                            className="min-h-[38px] px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 font-semibold"
                          >
                            {ADMIN_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={adminAssignedTo}
                            onChange={(e) => setAdminAssignedTo(e.target.value)}
                            placeholder="Assign Officer / Desk (optional)"
                            className="min-h-[38px] px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100"
                          />
                          <input
                            type="text"
                            value={adminRemarksInput}
                            onChange={(e) => setAdminRemarksInput(e.target.value)}
                            placeholder="Official Action Note / Remarks"
                            className="min-h-[38px] px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={adminActionBusy}
                            className="px-4 py-1.5 bg-purple-500 hover:bg-purple-400 text-stone-950 font-black rounded-lg cursor-pointer"
                          >
                            {adminActionBusy ? 'Saving...' : 'Update Status / Assign'}
                          </button>
                        </div>
                      </form>

                      {/* Conversation Thread + Main Admin Direct Reply */}
                      <div className="space-y-2">
                        <div className="font-bold text-amber-200">
                          Communication Thread &amp; Action History ({selectedAdminSubmission.messages?.length || 0} msgs)
                        </div>
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {(selectedAdminSubmission.messages || []).map((m) => (
                            <div
                              key={m.id}
                              className={`p-2.5 rounded-xl border space-y-1 ${
                                m.senderRole === 'main_admin'
                                  ? 'bg-emerald-950/35 border-emerald-500/40'
                                  : 'bg-black/45 border-amber-900/50'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-amber-200">
                                  {m.senderName} ({m.senderRole === 'main_admin' ? 'Main Admin' : 'Public'})
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded bg-black/50 text-sky-300 font-mono">
                                  {m.deliveryChannel}: {m.deliveryStatus}
                                </span>
                              </div>
                              <p className="text-amber-50 whitespace-pre-wrap">{m.messageText}</p>
                              {m.attachmentMeta && (
                                <button
                                  type="button"
                                  onClick={() => handleFileDownload(m.attachmentMeta!.id)}
                                  className="px-2.5 py-1 bg-amber-500 text-stone-950 font-bold rounded inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Download {m.attachmentMeta.fileName}</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        <form onSubmit={handleAdminSendReply} className="space-y-2 pt-2 border-t border-amber-900/40">
                          <textarea
                            rows={2}
                            value={adminReplyText}
                            onChange={(e) => setAdminReplyText(e.target.value)}
                            placeholder={`Write direct Main Admin reply (Registered preferred contact: ${selectedAdminSubmission.preferredMethod})...`}
                            className="w-full px-3 py-2 bg-black/55 border border-amber-800/50 rounded-xl text-amber-100"
                          />
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <label className="flex items-center gap-2 text-[11px] text-amber-200/85 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={adminDispatchExternal}
                                onChange={(e) => setAdminDispatchExternal(e.target.checked)}
                                className="accent-emerald-500"
                              />
                              <span>
                                Attempt delivery via sender&apos;s preferred method (<strong>{selectedAdminSubmission.preferredMethod}</strong>)
                              </span>
                            </label>
                            <button
                              type="submit"
                              disabled={adminReplyBusy || !adminReplyText.trim()}
                              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{adminReplyBusy ? 'Sending...' : 'Send Main Admin Reply'}</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
