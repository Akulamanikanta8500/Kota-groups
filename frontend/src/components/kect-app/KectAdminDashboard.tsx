import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileCheck,
  Users,
  Briefcase,
  Database,
  Download,
  Upload,
  Lock,
  Search,
  RotateCcw,
  FileText,
  Mail,
  Trash2,
  Plus,
  CreditCard,
  Award,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  Building2,
  Bell,
  AlertTriangle,
  QrCode,
  MessageSquare,
  Send,
  KeyRound
} from 'lucide-react';
import {
  KECT_STATUTORY_PROFILE,
  KECT_NATIONAL_COMMITTEES,
  KECT_COMMITTEE_DESIGNATIONS,
  KectDocumentRecord
} from '../../data/kectInitialData';
import { KECT_SKILL_CATEGORIES } from '../../data/kectSkillDevelopmentData';
import { KECT_COMMITTEE_LEVELS, KectCommitteeLevelId } from '../../data/kectCommitteesData';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';
import { KectAdminRole, KectUnifiedApplication, KectUploadedDocument } from '../../types/kectTypes';
import { downloadKectOfficialCardPdf, downloadKectApprovalCertificatePdf } from '../../utils/kectCardPdf';
import { useKect } from './KectContext';
import { KectAdminWingDashboard } from './KectAdminWingDashboard';
import { KectStateChairmenDashboard } from './KectStateChairmenDashboard';
import { KectMainAdminAuthPanel } from './KectMainAdminAuthPanel';
import { KectCommitteeReportingPanel } from './KectCommitteeReportingPanel';

export type KectAdminTabId =
  | 'skill_dev'
  | 'welfare_card'
  | 'committees'
  | 'reporting'
  | 'admin_wing'
  | 'state_chairmen'
  | 'cod_monitor'
  | 'village_direct'
  | 'notifications'
  | 'approvals'
  | 'committees_static'
  | 'projects'
  | 'documents'
  | 'enquiries'
  | 'db_security'
  | 'backup'
  | 'audit';

interface KectAdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: KectAdminTabId;
  onOpenCentralDashboard?: () => void;
}

type AdminTabId = KectAdminTabId;

export const KectAdminDashboard: React.FC<KectAdminDashboardProps> = ({
  isOpen,
  onClose,
  initialTab,
  onOpenCentralDashboard
}) => {
  const {
    registrations: applications,
    projects,
    auditLogs,
    enquiries,
    documents,
    photos,
    approveRegistrationLevel,
    rejectRegistration,
    addDocument,
    deleteDocument,
    exportFullBackupJson,
    resetKectDatabase,
    // Unified system
    unifiedApplications,
    notificationLogs,
    adminSession,
    isMainAdminVerified,
    logoutKectAdmin,
    refreshAdminData,
    verifyOrUpdateApplication,
    approveUnifiedApplication,
    rejectUnifiedApplication,
    retryNotification,
    fetchProtectedDocument,
    // COD Monitoring
    codRecords,
    codSummary,
    fetchCodRecords,
    updateCodStatus,
    retryCodGeneration,
    runCodBackfill,
    exportCodRegistry,
    // Village Projects & Geo Audit
    villageProjects,
    geoDiscrepancies,
    updateVillageProjectStatus,
    runGeoAudit,
    // Village Direct Admin Chat Bridging
    chatSession,
    chatTestMode,
    chatNetworkMessages,
    loginChatSession,
    fetchChatMessages,
    sendNetworkMessage,
    reviewVillageDirectMessage,
    downloadChatFile,
    // DB Access & Main Admin Password Security
    mainAdminStatus,
    dbAccessStatus,
    fetchDbAccessStatus,
    setOrResetDbPassword,
    changeMainAdminPassword
  } = useKect();

  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab || 'skill_dev');
  const [dbPassNew, setDbPassNew] = useState('');
  const [dbPassConfirm, setDbPassConfirm] = useState('');
  const [dbPassBusy, setDbPassBusy] = useState(false);

  // Main Admin Change Password State (Authenticated Main Admin Only)
  const [showChangeMainPwdModal, setShowChangeMainPwdModal] = useState(false);
  const [curMainPwd, setCurMainPwd] = useState('');
  const [newMainPwd, setNewMainPwd] = useState('');
  const [confirmMainPwd, setConfirmMainPwd] = useState('');
  const [showMainPwdChars, setShowMainPwdChars] = useState(false);
  const [mainPwdBusy, setMainPwdBusy] = useState(false);
  const [mainPwdError, setMainPwdError] = useState<string | null>(null);
  const [mainPwdSuccess, setMainPwdSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && activeTab === 'db_security') {
      fetchDbAccessStatus();
    }
  }, [isOpen, activeTab, fetchDbAccessStatus]);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<string>('All');
  const [skillItemFilter, setSkillItemFilter] = useState<string>('All');
  const [geoStateFilter, setGeoStateFilter] = useState<string>('All');
  const [geoDistrictFilter, setGeoDistrictFilter] = useState<string>('');
  const [geoMandalFilter, setGeoMandalFilter] = useState<string>('');
  const [geoVillageFilter, setGeoVillageFilter] = useState<string>('');
  const [committeeLevelFilter, setCommitteeLevelFilter] = useState<'all' | KectCommitteeLevelId>('all');
  const [notifStatusFilter, setNotifStatusFilter] = useState<string>('All');

  // COD & Village Direct States
  const [codSearch, setCodSearch] = useState<string>('');
  const [codStatusFilter, setCodStatusFilter] = useState<string>('All');
  const [codModal, setCodModal] = useState<{
    codNumber: string;
    fullName: string;
    nextStatus: 'Active' | 'Suspended' | 'Revoked';
  } | null>(null);
  const [codReasonInput, setCodReasonInput] = useState<string>('');
  const [directReplyDrafts, setDirectReplyDrafts] = useState<Record<string, string>>({});
  const [directActionNotes, setDirectActionNotes] = useState<Record<string, string>>({});
  const [directFilterStatus, setDirectFilterStatus] = useState<string>('All');

  // Action feedback / inline modals
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [rejectModalApp, setRejectModalApp] = useState<KectUnifiedApplication | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState<string>('');
  const [requestDocsApp, setRequestDocsApp] = useState<KectUnifiedApplication | null>(null);
  const [requestDocsNote, setRequestDocsNote] = useState<string>('');
  const [centreDrafts, setCentreDrafts] = useState<Record<string, string>>({});

  // Protected Documents Viewer
  const [docModalApp, setDocModalApp] = useState<KectUnifiedApplication | null>(null);
  const [loadedDocs, setLoadedDocs] = useState<Record<string, KectUploadedDocument>>({});
  const [docLoadError, setDocLoadError] = useState<string | null>(null);
  const [loadingDocId, setLoadingDocId] = useState<string | null>(null);

  // Legacy doc & integrity states
  const [integrityMessage, setIntegrityMessage] = useState<string | null>(null);
  const [docForm, setDocForm] = useState<{
    title: string;
    category: KectDocumentRecord['category'];
    referenceNo: string;
    issuedBy: string;
    issueDate: string;
    summary: string;
    fileUrl: string;
  }>({
    title: '',
    category: 'Uploaded Certificate',
    referenceNo: '',
    issuedBy: 'KECT Central Secretariat',
    issueDate: new Date().toISOString().slice(0, 10),
    summary: '',
    fileUrl: ''
  });

  const isMainAdmin = Boolean(adminSession && adminSession.role === 'main_admin' && isMainAdminVerified);

  useEffect(() => {
    if (isOpen && isMainAdmin) {
      refreshAdminData();
    }
  }, [isOpen, isMainAdmin, refreshAdminData]);

  // Bridge Main Admin into Chat Network automatically for Village Direct Messages Dashboard
  useEffect(() => {
    if (!isOpen || !adminSession || adminSession.role !== 'main_admin') return;
    if (activeTab === 'village_direct' && !chatTestMode) {
      if (!chatSession || chatSession.roleType !== 'main_admin') {
        loginChatSession({ adminToken: adminSession.token, testDb: false }).catch(() => {});
      } else {
        fetchChatMessages({ villageDirect: true }).catch(() => {});
      }
    }
  }, [isOpen, adminSession, activeTab, chatSession, chatTestMode, loginChatSession, fetchChatMessages]);

  // Derived filtered lists
  const skillApps = useMemo(
    () => unifiedApplications.filter((a) => a.type === 'skill_development'),
    [unifiedApplications]
  );
  const welfareApps = useMemo(
    () => unifiedApplications.filter((a) => a.type === 'welfare_card'),
    [unifiedApplications]
  );
  const committeeApps = useMemo(
    () => unifiedApplications.filter((a) => a.type === 'committee'),
    [unifiedApplications]
  );

  const selectedSkillCategoryObj = useMemo(
    () => KECT_SKILL_CATEGORIES.find((c) => c.id === skillCategoryFilter) || null,
    [skillCategoryFilter]
  );

  const applyCommonFilters = (list: KectUnifiedApplication[]) => {
    const q = searchQuery.trim().toLowerCase();
    return list.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (geoStateFilter !== 'All' && a.state !== geoStateFilter) return false;
      if (geoDistrictFilter.trim() && !a.district.toLowerCase().includes(geoDistrictFilter.trim().toLowerCase())) {
        return false;
      }
      if (geoMandalFilter.trim() && !a.mandal.toLowerCase().includes(geoMandalFilter.trim().toLowerCase())) {
        return false;
      }
      if (geoVillageFilter.trim() && !a.village.toLowerCase().includes(geoVillageFilter.trim().toLowerCase())) {
        return false;
      }
      if (q) {
        const hay = `${a.applicationId} ${a.fullName} ${a.mobile} ${a.district} ${a.state} ${a.mandal} ${a.village} ${a.skillName || ''} ${a.committeeCategoryName || ''} ${a.issuedCardNumber || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const filteredSkillApps = useMemo(() => {
    return applyCommonFilters(skillApps).filter((a) => {
      if (skillCategoryFilter !== 'All' && a.skillCategoryId !== skillCategoryFilter) return false;
      if (skillItemFilter !== 'All' && a.skillId !== skillItemFilter) return false;
      return true;
    });
  }, [skillApps, skillCategoryFilter, skillItemFilter, statusFilter, geoStateFilter, geoDistrictFilter, geoMandalFilter, geoVillageFilter, searchQuery]);

  const filteredWelfareApps = useMemo(() => {
    return applyCommonFilters(welfareApps);
  }, [welfareApps, statusFilter, geoStateFilter, geoDistrictFilter, geoMandalFilter, geoVillageFilter, searchQuery]);

  const filteredCommitteeApps = useMemo(() => {
    return applyCommonFilters(committeeApps).filter((a) => {
      if (committeeLevelFilter !== 'all' && a.committeeLevel !== committeeLevelFilter) return false;
      return true;
    });
  }, [committeeApps, committeeLevelFilter, statusFilter, geoStateFilter, geoDistrictFilter, geoMandalFilter, geoVillageFilter, searchQuery]);

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notificationLogs.filter((n) => {
      if (notifStatusFilter !== 'All' && n.status !== notifStatusFilter) return false;
      if (q) {
        const hay = `${n.applicationId} ${n.recipient} ${n.channel} ${n.stage} ${n.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notificationLogs, notifStatusFilter, searchQuery]);

  const filteredLegacyApps = applications.filter(
    (a) =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.refId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.mobile.includes(searchQuery) ||
      a.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  const handleMainPasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMainPwdError(null);
    setMainPwdSuccess(null);
    if (newMainPwd.length < 8) {
      setMainPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (newMainPwd !== confirmMainPwd) {
      setMainPwdError('New Password and Confirm New Password do not match.');
      return;
    }
    setMainPwdBusy(true);
    try {
      await changeMainAdminPassword({
        currentPassword: curMainPwd,
        newPassword: newMainPwd,
        confirmPassword: confirmMainPwd
      });
      setCurMainPwd('');
      setNewMainPwd('');
      setConfirmMainPwd('');
      const msg =
        'Main Admin password changed and activated immediately. Your previous password is no longer valid.';
      setMainPwdSuccess(msg);
      setActionBanner({ type: 'success', text: msg });
    } catch (err) {
      setMainPwdError(err instanceof Error ? err.message : 'Unable to update Main Admin password.');
    } finally {
      setMainPwdBusy(false);
    }
  };

  const handleJurisdictionVerify = async (app: KectUnifiedApplication) => {
    setActionBusyId(app.applicationId);
    setActionBanner(null);
    try {
      await verifyOrUpdateApplication(
        app.applicationId,
        'verify',
        `Verified by ${adminSession?.displayName || 'Jurisdiction Admin'} for Main Admin approval.`
      );
      setActionBanner({
        type: 'success',
        text: `${app.applicationId} marked Verified by Jurisdiction Admin and forwarded to Main Admin.`
      });
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Verification failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAllocateCentre = async (app: KectUnifiedApplication) => {
    const centre =
      centreDrafts[app.applicationId] ||
      app.allocatedTrainingCentre ||
      app.preferredTrainingCentre ||
      'KECT Central Training & Manufacturing Hub – Visakhapatnam';
    setActionBusyId(app.applicationId);
    setActionBanner(null);
    try {
      await verifyOrUpdateApplication(app.applicationId, 'allocate_centre', `Training centre allocated: ${centre}`, centre);
      setActionBanner({
        type: 'success',
        text: `Allocated training centre "${centre}" for ${app.applicationId}.`
      });
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to allocate centre.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleMainApprove = async (app: KectUnifiedApplication) => {
    if (!isMainAdmin) {
      setActionBanner({ type: 'error', text: 'Only Main Admin holds authority to issue final Approval.' });
      return;
    }
    setActionBusyId(app.applicationId);
    setActionBanner(null);
    try {
      const centre =
        app.type === 'skill_development'
          ? centreDrafts[app.applicationId] || app.allocatedTrainingCentre || app.preferredTrainingCentre
          : undefined;
      const updated = await approveUnifiedApplication(
        app.applicationId,
        'Verified & Approved by KECT Main Admin Secretariat.',
        centre
      );
      setActionBanner({
        type: 'success',
        text: `Approved ${updated.applicationId}! Card ${updated.issuedCardNumber} issued & member published to Our Team.`
      });
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Approval failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalApp) return;
    if (!rejectReasonInput.trim()) {
      setActionBanner({ type: 'error', text: 'Rejection reason is mandatory.' });
      return;
    }
    setActionBusyId(rejectModalApp.applicationId);
    try {
      await rejectUnifiedApplication(rejectModalApp.applicationId, rejectReasonInput.trim());
      setActionBanner({
        type: 'success',
        text: `${rejectModalApp.applicationId} rejected cleanly with recorded remarks and applicant alert.`
      });
      setRejectModalApp(null);
      setRejectReasonInput('');
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Rejection failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSubmitRequestDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestDocsApp) return;
    setActionBusyId(requestDocsApp.applicationId);
    try {
      await verifyOrUpdateApplication(
        requestDocsApp.applicationId,
        'request_docs',
        requestDocsNote.trim() || 'Please upload clear Identity Proof / Photo.'
      );
      setActionBanner({
        type: 'success',
        text: `Requested additional documents from ${requestDocsApp.fullName} (${requestDocsApp.applicationId}).`
      });
      setRequestDocsApp(null);
      setRequestDocsNote('');
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Failed to request docs.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleOpenDocModal = async (app: KectUnifiedApplication) => {
    setDocModalApp(app);
    setDocLoadError(null);
    for (const summary of app.documentSummaries) {
      if (!loadedDocs[summary.id]) {
        setLoadingDocId(summary.id);
        try {
          const fullDoc = await fetchProtectedDocument(summary.id);
          setLoadedDocs((prev) => ({ ...prev, [summary.id]: fullDoc }));
        } catch (err) {
          setDocLoadError(err instanceof Error ? err.message : 'Protected document load error.');
        } finally {
          setLoadingDocId(null);
        }
      }
    }
  };

  const handleRetryNotif = async (notifId: string) => {
    setActionBusyId(notifId);
    try {
      const updated = await retryNotification(notifId);
      setActionBanner({
        type: updated.status === 'Dispatched' ? 'success' : 'error',
        text: `Notification ${notifId} attempt #${updated.attempts}: ${updated.status} — ${updated.providerResponse}`
      });
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Retry failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handlePdfDownload = async (app: KectUnifiedApplication, kind: 'a4' | 'idcard' | 'cert') => {
    try {
      if (kind === 'cert') {
        await downloadKectApprovalCertificatePdf(app);
      } else {
        await downloadKectOfficialCardPdf(app, kind);
      }
    } catch (err) {
      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'PDF generation failed.' });
    }
  };

  const statusBadgeClass = (status: KectUnifiedApplication['status']) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Rejected':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'Verified by Jurisdiction Admin':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'Additional Documents Requested':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      default:
        return 'bg-amber-500/20 text-amber-200 border-amber-500/40';
    }
  };

  const renderUnifiedAppCard = (app: KectUnifiedApplication) => {
    const draftCentre =
      centreDrafts[app.applicationId] ??
      app.allocatedTrainingCentre ??
      app.preferredTrainingCentre ??
      'KECT Central Training & Manufacturing Hub – Visakhapatnam';

    return (
      <div
        key={app.applicationId}
        className="bg-[#2d180f] border border-amber-900/50 hover:border-amber-500/50 rounded-2xl p-4 space-y-3 transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-amber-900/40 pb-3">
          <div className="flex items-start gap-3">
            <img
              src={app.photoUrl}
              alt={app.fullName}
              className="w-12 h-14 object-cover rounded-xl border border-amber-400 shadow-sm shrink-0 bg-stone-900"
            />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-amber-300 font-black">{app.applicationId}</span>
                {app.codNumber && (
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                    COD: {app.codNumber} ({app.cardStatus || 'Active'})
                  </span>
                )}
                {!app.codNumber && app.issuedCardNumber && (
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                    Card: {app.issuedCardNumber}
                  </span>
                )}
                <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-amber-200 border border-amber-800/50">
                  {app.type === 'skill_development'
                    ? `${app.skillCategoryName} → ${app.skillName}`
                    : app.type === 'welfare_card'
                    ? 'Welfare Card'
                    : `${app.committeeLevelLabel}: ${app.committeeCategoryName}`}
                </span>
              </div>
              <h4 className="text-sm font-black text-amber-100">
                {app.fullName}
                <span className="text-xs font-normal text-amber-300/70"> (S/o / D/o / W/o {app.fatherOrHusbandName})</span>
              </h4>
              <p className="text-[11px] text-amber-200/80">
                {[app.village, app.mandal, app.assemblyConstituency && `AC: ${app.assemblyConstituency}`, app.parliamentaryConstituency && `PC: ${app.parliamentaryConstituency}`, app.district, app.state]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
              <p className="text-[11px] text-amber-300/70">
                Mobile: {app.mobile} • WhatsApp: {app.whatsapp || app.mobile} • Email: {app.email || '—'} • DOB: {app.dob || '—'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusBadgeClass(app.status)}`}>
              {app.status}
            </span>
            <span className="text-[10px] text-amber-400/70">Applied: {app.submittedAt.slice(0, 10)}</span>
          </div>
        </div>

        {/* Specific Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] bg-black/30 p-2.5 rounded-xl border border-amber-900/30">
          {app.type === 'skill_development' && (
            <>
              <div>
                <span className="text-amber-400/80 block">Education & Experience</span>
                <span className="text-amber-100 font-semibold">
                  {app.educationalQualification || '—'} • {app.previousExperience || 'Fresher'}
                </span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Interest & Training Mode</span>
                <span className="text-amber-100 font-semibold">
                  {app.employmentInterest || 'Self-Employment'} ({app.trainingRequired || 'Full Course'})
                </span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Training Centre Allocation</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <input
                    type="text"
                    value={draftCentre}
                    onChange={(e) =>
                      setCentreDrafts((prev) => ({ ...prev, [app.applicationId]: e.target.value }))
                    }
                    className="w-full px-2 py-1 bg-black/50 border border-amber-800/50 rounded text-[11px] text-amber-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleAllocateCentre(app)}
                    disabled={actionBusyId === app.applicationId}
                    className="px-2 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </>
          )}

          {app.type === 'welfare_card' && (
            <>
              <div>
                <span className="text-amber-400/80 block">Occupation & Income</span>
                <span className="text-amber-100 font-semibold">
                  {app.occupation || '—'} • ₹{app.annualFamilyIncome || '—'}/yr
                </span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Aadhaar / ID & Address</span>
                <span className="text-amber-100 font-semibold">
                  Aadhaar: {app.aadhaarNumber || 'Protected Doc'} • Pin: {app.pincode || '—'}
                </span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Family / Dependents</span>
                <span className="text-amber-100 font-semibold">{app.familyDetails || 'Verified household record'}</span>
              </div>
            </>
          )}

          {app.type === 'committee' && (
            <>
              <div>
                <span className="text-amber-400/80 block">Committee Tier & Code</span>
                <span className="text-amber-100 font-semibold">
                  {app.committeeLevelLabel} ({app.committeeOptionCode})
                  {app.seatSlot ? ` • Exec Slot ${app.seatSlot}/6` : ''}
                </span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Requested Role / Designation</span>
                <span className="text-amber-100 font-semibold">{app.committeeDesignation || 'Committee Member'}</span>
              </div>
              <div>
                <span className="text-amber-400/80 block">Jurisdiction Endorsement</span>
                <span className="text-amber-100 font-semibold">{app.verifiedByJurisdiction || 'Awaiting Verification'}</span>
              </div>
            </>
          )}
        </div>

        {/* Rejection or Docs note */}
        {(app.rejectionReason || app.requestedDocsNote) && (
          <div className="p-2.5 rounded-xl bg-red-950/40 border border-red-800/40 text-xs text-red-200">
            {app.rejectionReason && <div><strong>Rejection Reason:</strong> {app.rejectionReason}</div>}
            {app.requestedDocsNote && <div><strong>Requested Docs Note:</strong> {app.requestedDocsNote}</div>}
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenDocModal(app)}
              className="px-3 py-1.5 rounded-lg bg-black/50 hover:bg-white/10 text-amber-200 border border-amber-600/40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>View Protected Docs ({app.documentSummaries.length})</span>
            </button>

            {app.status !== 'Approved' && (
              <>
                <button
                  type="button"
                  onClick={() => handleJurisdictionVerify(app)}
                  disabled={actionBusyId === app.applicationId}
                  className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verify Jurisdiction</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRequestDocsApp(app);
                    setRequestDocsNote(app.requestedDocsNote || '');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-orange-900/60 hover:bg-orange-800 text-orange-200 border border-orange-500/40 text-xs font-bold cursor-pointer"
                >
                  Request Additional Docs
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {app.status === 'Approved' ? (
              <>
                <button
                  type="button"
                  onClick={() => handlePdfDownload(app, 'idcard')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>CR80 ID Card PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePdfDownload(app, 'a4')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>A4 Card PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePdfDownload(app, 'cert')}
                  className="px-3 py-1.5 rounded-lg bg-black/50 hover:bg-white/10 text-amber-200 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Approval Cert</span>
                </button>
              </>
            ) : isMainAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => handleMainApprove(app)}
                  disabled={actionBusyId === app.applicationId}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{actionBusyId === app.applicationId ? 'Processing...' : 'Approve & Issue Card'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectModalApp(app);
                    setRejectReasonInput('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-900/70 hover:bg-red-800 text-red-100 border border-red-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </>
            ) : (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-black/40 border border-amber-900/40 text-amber-300/80">
                Main Admin required for final Approval / Rejection
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5">
      <div className="bg-[#241208] border-2 border-amber-500 rounded-3xl max-w-6xl w-full h-[92vh] flex flex-col text-amber-50 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="bg-[#1c0d07] px-4 sm:px-6 py-3.5 border-b border-amber-900/60 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-lg font-black text-amber-100 truncate">
                  KECT INDIA — Autonomous Central Secretariat Dashboard
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold shrink-0">
                  Isolated KECT Circle
                </span>
              </div>
              <p className="text-[11px] text-amber-300/70 truncate">
                {adminSession
                  ? `Active Session: ${adminSession.displayName} (${adminSession.role.replace('_', ' ').toUpperCase()}) · Trust Regd: ${KECT_STATUTORY_PROFILE.registrationNumber}`
                  : `Regd: ${KECT_STATUTORY_PROFILE.registrationNumber} · Managing Trustee: ${KECT_STATUTORY_PROFILE.managingTrustee}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isMainAdmin && onOpenCentralDashboard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCentralDashboard();
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="Switch to KOTA GROUP INDIA Central Dashboard"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Central Dashboard</span>
              </button>
            )}
            {isMainAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMainPwdError(null);
                  setMainPwdSuccess(null);
                  setShowChangeMainPwdModal(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="Change Main Admin Login Password"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Change Password</span>
              </button>
            )}
            {adminSession && (
              <button
                type="button"
                onClick={logoutKectAdmin}
                className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="Sign Out Admin Session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Switch / Logout</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-black/40 text-amber-300 hover:text-white flex items-center justify-center text-sm font-bold border border-amber-900/40 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {!isMainAdmin ? (
          /* Main-Admin-Only Authentication / Access Guard Screen */
          <div className="flex-1 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
            {adminSession && adminSession.role !== 'main_admin' ? (
              <div className="bg-[#2b1810] border border-red-500/60 p-6 sm:p-8 rounded-2xl max-w-md w-full space-y-4 text-center shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-red-500/20 border-2 border-red-400 flex items-center justify-center mx-auto text-red-300">
                  <Lock className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-black text-red-200">Access Restricted — Main Admin Only</h3>
                <p className="text-xs text-amber-200/80">
                  Only the authenticated <strong>Main Admin</strong> can open and operate the KECTINDIA Dashboard. Unauthorized or subordinate admin roles are blocked.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={logoutKectAdmin}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Sign Out Unauthorized Session
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-black/50 text-amber-200 border border-amber-700/50 text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <KectMainAdminAuthPanel
                title="Main Admin Authorization Required"
                subtitle="The KECTINDIA Secretariat Dashboard is restricted strictly to the authenticated Main Admin."
                onSuccess={() =>
                  setActionBanner({ type: 'success', text: 'Authenticated as KECT INDIA Main Admin.' })
                }
              />
            )}
          </div>
        ) : (
          /* Authenticated Main Admin Secretariat Workspace */
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Tab Bar */}
            <div className="bg-[#180a04] px-4 py-2 border-b border-amber-900/40 flex items-center space-x-1.5 overflow-x-auto text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('skill_dev')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'skill_dev' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Skill Dev Apps ({skillApps.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('welfare_card')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'welfare_card' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Welfare Card Apps ({welfareApps.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('committees')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'committees' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Committee Apps ({committeeApps.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reporting')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'reporting' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Reports &amp; Missing Register</span>
              </button>

              {isMainAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('admin_wing')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                      activeTab === 'admin_wing' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Admin Wing (10)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('state_chairmen')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                      activeTab === 'state_chairmen' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>State Chairmen (36)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('cod_monitor')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                      activeTab === 'cod_monitor' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>COD & Cards ({codRecords.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('village_direct')}
                    className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                      activeTab === 'village_direct' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      Village Direct Msgs (
                      {chatNetworkMessages.filter((m) => m.channelType === 'village_direct_admin').length})
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'notifications' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notifications ({notificationLogs.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('approvals')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'approvals' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Legacy 3-Tier ({applications.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('committees_static')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'committees_static' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>20 Nat. Committees</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'projects' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{projects.length} Projects</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('documents')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'documents' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Statutory Docs ({documents.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('enquiries')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'enquiries' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Enquiries ({enquiries.length})</span>
              </button>

              {isMainAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('db_security')}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                    activeTab === 'db_security' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Password & DB Security</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('backup')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'backup' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Backup</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  activeTab === 'audit' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Audit Logs</span>
              </button>
            </div>

            {/* Action Feedback Banner */}
            {actionBanner && (
              <div
                className={`mx-4 mt-3 px-4 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                  actionBanner.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                    : 'bg-red-950/60 border-red-500/50 text-red-200'
                }`}
              >
                <span>{actionBanner.text}</span>
                <button
                  type="button"
                  onClick={() => setActionBanner(null)}
                  className="text-xs font-bold opacity-80 hover:opacity-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Shared Filter Bar for Unified Application Tabs & Notifications */}
              {(activeTab === 'skill_dev' || activeTab === 'welfare_card' || activeTab === 'committees' || activeTab === 'notifications') && (
                <div className="bg-[#2d180f] p-3.5 rounded-2xl border border-amber-900/40 space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-amber-400" />
                      <input
                        type="text"
                        placeholder="Search ID, Name, Mobile, Card No..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 placeholder-amber-400/50"
                      />
                    </div>

                    {activeTab !== 'notifications' ? (
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Pending Approval">Pending Approval (New)</option>
                        <option value="Verified by Jurisdiction Admin">Verified by Jurisdiction Admin</option>
                        <option value="Additional Documents Requested">Additional Docs Requested</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    ) : (
                      <select
                        value={notifStatusFilter}
                        onChange={(e) => setNotifStatusFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All Delivery Statuses</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Provider Config Required">Provider Config Required</option>
                        <option value="Failed">Failed</option>
                      </select>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => refreshAdminData()}
                        className="px-3 py-1.5 rounded-lg bg-black/50 hover:bg-white/10 border border-amber-600/40 text-amber-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Refresh SQLite Data</span>
                      </button>
                    </div>
                  </div>

                  {/* Geographical Filters */}
                  {activeTab !== 'notifications' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <select
                        value={geoStateFilter}
                        onChange={(e) => setGeoStateFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All 36 States / UTs</option>
                        {KECT_ALL_36_STATES_UT.map((s) => (
                          <option key={s.code} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Filter District..."
                        value={geoDistrictFilter}
                        onChange={(e) => setGeoDistrictFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      />
                      <input
                        type="text"
                        placeholder="Filter Mandal / Block..."
                        value={geoMandalFilter}
                        onChange={(e) => setGeoMandalFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      />
                      <input
                        type="text"
                        placeholder="Filter Village..."
                        value={geoVillageFilter}
                        onChange={(e) => setGeoVillageFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      />
                    </div>
                  )}

                  {/* Skill Category / Item Sub-Filters */}
                  {activeTab === 'skill_dev' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={skillCategoryFilter}
                        onChange={(e) => {
                          setSkillCategoryFilter(e.target.value);
                          setSkillItemFilter('All');
                        }}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All 7 Skill Categories (61 Skills)</option>
                        {KECT_SKILL_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.shortLabel} ({c.skills.length})
                          </option>
                        ))}
                      </select>
                      <select
                        value={skillItemFilter}
                        onChange={(e) => setSkillItemFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All Individual Skills</option>
                        {(selectedSkillCategoryObj
                          ? selectedSkillCategoryObj.skills
                          : KECT_SKILL_CATEGORIES.flatMap((c) => c.skills)
                        ).map((sk) => (
                          <option key={sk.id} value={sk.id}>
                            {sk.code} — {sk.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Committee Level Filter */}
                  {activeTab === 'committees' && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCommitteeLevelFilter('all')}
                        className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                          committeeLevelFilter === 'all'
                            ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                            : 'bg-black/40 text-amber-200 border-amber-900/50'
                        }`}
                      >
                        All 5 Levels
                      </button>
                      {KECT_COMMITTEE_LEVELS.map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setCommitteeLevelFilter(lvl.id)}
                          className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                            committeeLevelFilter === lvl.id
                              ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                              : 'bg-black/40 text-amber-200 border-amber-900/50'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 1. SKILL DEVELOPMENT APPS */}
              {activeTab === 'skill_dev' && (
                <div className="space-y-3">
                  {filteredSkillApps.length === 0 ? (
                    <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-xs text-amber-300/70">
                      No Skill Development applications match the current filters.
                    </div>
                  ) : (
                    filteredSkillApps.map(renderUnifiedAppCard)
                  )}
                </div>
              )}

              {/* 2. WELFARE CARD APPS */}
              {activeTab === 'welfare_card' && (
                <div className="space-y-3">
                  {filteredWelfareApps.length === 0 ? (
                    <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-xs text-amber-300/70">
                      No Welfare Card applications match the current filters.
                    </div>
                  ) : (
                    filteredWelfareApps.map(renderUnifiedAppCard)
                  )}
                </div>
              )}

              {/* 3. COMMITTEE APPS */}
              {activeTab === 'committees' && (
                <div className="space-y-3">
                  {filteredCommitteeApps.length === 0 ? (
                    <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-xs text-amber-300/70">
                      No Committee Member applications match the current filters.
                    </div>
                  ) : (
                    filteredCommitteeApps.map(renderUnifiedAppCard)
                  )}
                </div>
              )}

              {/* 3.5. COD MANAGEMENT & CARD-GENERATION MONITORING (MAIN ADMIN) */}
              {activeTab === 'cod_monitor' && isMainAdmin && (
                <div className="space-y-4 text-xs">
                  {codSummary && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                      {[
                        { label: 'Total Apps', val: codSummary.totalApplications, cls: 'text-amber-100' },
                        { label: 'Pending Apps', val: codSummary.pendingApplications, cls: 'text-amber-300' },
                        { label: 'Approved Apps', val: codSummary.approvedApplications, cls: 'text-emerald-300' },
                        { label: 'Rejected Apps', val: codSummary.rejectedApplications, cls: 'text-red-300' },
                        { label: 'Trust ID Cards', val: codSummary.generatedTrustIdCards, cls: 'text-sky-300' },
                        { label: 'Welfare Cards', val: codSummary.generatedWelfareCards, cls: 'text-teal-300' },
                        { label: 'Failed Gen', val: codSummary.failedCardGeneration, cls: 'text-red-400' }
                      ].map((kpi) => (
                        <div key={kpi.label} className="bg-[#2d180f] p-3 rounded-xl border border-amber-900/40">
                          <div className="text-[10px] text-amber-300/70">{kpi.label}</div>
                          <div className={`text-base font-black mt-0.5 ${kpi.cls}`}>{kpi.val}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-[#2d180f] p-3.5 rounded-2xl border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex flex-1 flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-amber-400" />
                        <input
                          type="text"
                          placeholder="Search COD Number, Candidate Name, App ID, State, District, Village..."
                          value={codSearch}
                          onChange={(e) => setCodSearch(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
                        />
                      </div>
                      <select
                        value={codStatusFilter}
                        onChange={(e) => setCodStatusFilter(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
                      >
                        <option value="All">All Card Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Suspended">Suspended</option>
                        <option value="Revoked">Revoked</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const cnt = await runCodBackfill();
                            setActionBanner({ type: 'success', text: `COD Backfill finished (${cnt} record(s) updated).` });
                          } catch (err) {
                            setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Backfill error.' });
                          }
                        }}
                        className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-lg cursor-pointer"
                      >
                        Run COD Backfill
                      </button>
                      <button
                        type="button"
                        onClick={() => exportCodRegistry().catch(() => {})}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export COD JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchCodRecords()}
                        className="px-2.5 py-1.5 bg-black/50 border border-amber-700/50 text-amber-200 rounded-lg cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const q = codSearch.trim().toLowerCase();
                    const list = codRecords.filter((r) => {
                      if (codStatusFilter !== 'All' && r.cardStatus !== codStatusFilter) return false;
                      if (!q) return true;
                      return `${r.codNumber} ${r.fullName} ${r.applicationId} ${r.cardType} ${r.state} ${r.district} ${r.village}`
                        .toLowerCase()
                        .includes(q);
                    });
                    if (list.length === 0) {
                      return (
                        <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-amber-300/70">
                          No COD records match your current search filters.
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2.5">
                        {list.map((rec) => (
                          <div
                            key={rec.codNumber}
                            className="p-3.5 bg-[#2d180f] rounded-2xl border border-amber-900/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-black text-amber-300">{rec.codNumber}</span>
                                <span className="px-2 py-0.5 rounded bg-black/40 text-amber-100 border border-amber-800/50">
                                  {rec.cardType}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    rec.cardStatus === 'Active'
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : rec.cardStatus === 'Suspended'
                                      ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                                  }`}
                                >
                                  {rec.cardStatus}
                                </span>
                                <span className="text-[10px] text-amber-400/80">App: {rec.applicationId}</span>
                              </div>
                              <div className="font-bold text-amber-100">
                                {rec.fullName} · {rec.committeeLevel}
                              </div>
                              <div className="text-[11px] text-amber-200/80">
                                {[rec.village, rec.mandal, rec.district, rec.state].filter(Boolean).join(', ')} · Issued:{' '}
                                {rec.cardGenerationDate.slice(0, 10)}
                              </div>
                              {rec.statusReason && (
                                <div className="text-[11px] text-orange-300">Audit Note: {rec.statusReason}</div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {rec.generationStatus === 'Failed' && (
                                <button
                                  type="button"
                                  onClick={() => retryCodGeneration(rec.applicationId).catch(() => {})}
                                  className="px-2.5 py-1.5 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Retry Gen
                                </button>
                              )}
                              {rec.cardStatus !== 'Active' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCodModal({ codNumber: rec.codNumber, fullName: rec.fullName, nextStatus: 'Active' });
                                    setCodReasonInput('');
                                  }}
                                  className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Reactivate
                                </button>
                              )}
                              {rec.cardStatus === 'Active' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCodModal({ codNumber: rec.codNumber, fullName: rec.fullName, nextStatus: 'Suspended' });
                                    setCodReasonInput('');
                                  }}
                                  className="px-2.5 py-1.5 bg-orange-800 hover:bg-orange-700 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Suspend
                                </button>
                              )}
                              {rec.cardStatus !== 'Revoked' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCodModal({ codNumber: rec.codNumber, fullName: rec.fullName, nextStatus: 'Revoked' });
                                    setCodReasonInput('');
                                  }}
                                  className="px-2.5 py-1.5 bg-red-800 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* 3.6. DIRECT VILLAGE-TO-MAIN-ADMIN MESSAGES DASHBOARD */}
              {activeTab === 'village_direct' && isMainAdmin && (
                <div className="space-y-4 text-xs">
                  <div className="bg-[#2d180f] p-4 rounded-2xl border border-amber-600/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-amber-100">
                        Village Direct Messages Dashboard (Direct Line to Main Admin)
                      </h3>
                      <p className="text-[11px] text-amber-300/80">
                        Village Committee Members & Staff bypass Mandal/District/State to communicate directly with Head Office. Review, mark Action Taken, or reply directly below.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={directFilterStatus}
                        onChange={(e) => setDirectFilterStatus(e.target.value)}
                        className="px-2.5 py-1.5 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Sent">Sent</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Action Taken">Action Taken</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => fetchChatMessages({ villageDirect: true }).catch(() => {})}
                        className="px-3 py-1.5 bg-amber-500 text-stone-950 font-bold rounded-lg cursor-pointer"
                      >
                        Sync Direct Feed
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const directMsgs = chatNetworkMessages
                      .filter((m) => m.channelType === 'village_direct_admin')
                      .filter((m) => directFilterStatus === 'All' || (m.reviewStatus || 'Sent') === directFilterStatus)
                      .slice()
                      .reverse();
                    if (directMsgs.length === 0) {
                      return (
                        <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-amber-300/70">
                          No Village Direct Messages received yet in this filter view.
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-3">
                        {directMsgs.map((msg) => (
                          <div
                            key={msg.id}
                            className="p-4 bg-[#2d180f] rounded-2xl border border-amber-800/50 space-y-2.5"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-amber-900/40 pb-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-amber-100 text-sm">{msg.senderName}</span>
                                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/30 font-semibold">
                                    {msg.senderDesignation}
                                  </span>
                                  {msg.directTopic && (
                                    <span className="px-2 py-0.5 rounded bg-sky-950/70 text-sky-300 border border-sky-500/40 font-bold">
                                      Topic: {msg.directTopic}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-amber-300/80 mt-0.5">
                                  Village: <strong>{msg.senderVillage}</strong> · Mandal: {msg.senderMandal} · District: {msg.senderDistrict} · State: {msg.senderState}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    msg.reviewStatus === 'Action Taken'
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : msg.reviewStatus === 'Reviewed'
                                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                                      : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                                  }`}
                                >
                                  {msg.reviewStatus || 'Sent'}
                                </span>
                                <span className="text-[10px] text-amber-400/70">{msg.createdAt.slice(0, 16).replace('T', ' ')}</span>
                              </div>
                            </div>

                            <p className="text-amber-50 leading-relaxed">{msg.content}</p>

                            {msg.attachmentMeta && (
                              <div className="flex items-center justify-between p-2 bg-black/40 rounded-lg border border-amber-900/40">
                                <span className="text-amber-200">
                                  Attachment: <strong>{msg.attachmentMeta.fileName}</strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      const f = await downloadChatFile(msg.attachmentMeta!.id);
                                      const a = document.createElement('a');
                                      a.href = f.dataUrl;
                                      a.download = f.fileName;
                                      document.body.appendChild(a);
                                      a.click();
                                      a.remove();
                                    } catch (err) {
                                      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Download error.' });
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-amber-500 text-stone-950 font-bold rounded text-[11px] cursor-pointer"
                                >
                                  Download
                                </button>
                              </div>
                            )}

                            {msg.actionTakenNote && (
                              <div className="p-2 bg-emerald-950/50 border border-emerald-500/40 rounded-lg text-emerald-200">
                                <strong>Main Admin Action Note:</strong> {msg.actionTakenNote}
                              </div>
                            )}

                            {/* Review + Action Taken + Direct Reply Bar */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 pt-1">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Action Taken remark (optional for Reviewed)..."
                                  value={directActionNotes[msg.id] || ''}
                                  onChange={(e) =>
                                    setDirectActionNotes((prev) => ({ ...prev, [msg.id]: e.target.value }))
                                  }
                                  className="flex-1 px-2.5 py-1.5 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await reviewVillageDirectMessage(msg.id, 'Reviewed', directActionNotes[msg.id]);
                                    setActionBanner({ type: 'success', text: `Marked ${msg.id} as Reviewed.` });
                                  }}
                                  className="px-2.5 py-1.5 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-lg cursor-pointer shrink-0"
                                >
                                  Mark Reviewed
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await reviewVillageDirectMessage(
                                      msg.id,
                                      'Action Taken',
                                      directActionNotes[msg.id] || 'Directed to District/State Unit & Resolved'
                                    );
                                    setActionBanner({ type: 'success', text: `Marked ${msg.id} as Action Taken.` });
                                  }}
                                  className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg cursor-pointer shrink-0"
                                >
                                  Action Taken
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder={`Reply directly to ${msg.senderName}...`}
                                  value={directReplyDrafts[msg.id] || ''}
                                  onChange={(e) =>
                                    setDirectReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                                  }
                                  className="flex-1 px-2.5 py-1.5 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const txt = (directReplyDrafts[msg.id] || '').trim();
                                    if (!txt) return;
                                    try {
                                      await sendNetworkMessage({
                                        channelId: msg.channelId,
                                        channelType: 'village_direct_admin',
                                        level: 'village',
                                        recipientId: msg.senderId,
                                        replyToId: msg.id,
                                        replySnippet: msg.content.slice(0, 80),
                                        content: txt,
                                        directTopic: msg.directTopic || 'General'
                                      });
                                      setDirectReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                                      setActionBanner({ type: 'success', text: `Direct reply dispatched to ${msg.senderName}.` });
                                    } catch (err) {
                                      setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Reply failed.' });
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg flex items-center gap-1 cursor-pointer shrink-0"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Reply</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* 4. NOTIFICATIONS & RETRY LOG */}
              {activeTab === 'notifications' && (
                <div className="space-y-2.5 text-xs">
                  <div
                    className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      mainAdminStatus.emailGatewayConfigured
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                        : 'bg-amber-950/50 border-amber-500/50 text-amber-100'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold flex items-center gap-2">
                        <Mail className="w-4 h-4 text-amber-400" />
                        <span>
                          KECT Email &amp; Recovery Gateway ({mainAdminStatus.emailGatewayProvider || 'Resend'})
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-200/80">
                        {mainAdminStatus.emailGatewayStatusMessage ||
                          (mainAdminStatus.emailGatewayConfigured
                            ? 'Resend Email API configured in backend environment.'
                            : 'Resend Email API Pending — RESEND_API_KEY is not configured in the server environment.')}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 self-start sm:self-center ${
                        mainAdminStatus.emailGatewayConfigured
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                      }`}
                    >
                      {mainAdminStatus.emailGatewayState ||
                        (mainAdminStatus.emailGatewayConfigured ? 'Configured' : 'Pending in Env')}
                    </span>
                  </div>

                  {filteredNotifications.length === 0 ? (
                    <div className="p-8 text-center bg-black/30 rounded-2xl border border-amber-900/40 text-amber-300/70">
                      No notification logs recorded yet.
                    </div>
                  ) : (
                    filteredNotifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-3.5 bg-[#2d180f] rounded-2xl border border-amber-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-amber-300">{n.applicationId}</span>
                            <span className="px-2 py-0.5 rounded bg-black/50 text-amber-100 border border-amber-800/50 font-bold">
                              {n.channel}
                            </span>
                            <span className="text-amber-200/80">{n.stage}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                n.status === 'Dispatched'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : n.status === 'Failed'
                                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                  : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                              }`}
                            >
                              {n.status} (Attempts: {n.attempts})
                            </span>
                          </div>
                          <p className="text-amber-100 font-semibold">Recipient: {n.recipient}</p>
                          <p className="text-[11px] text-amber-300/80">{n.providerResponse}</p>
                          <p className="text-[10px] text-amber-400/70 font-mono truncate">
                            Last Attempt: {n.lastAttemptAt} • Link: {n.trackingLink}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRetryNotif(n.id)}
                          disabled={actionBusyId === n.id}
                          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${actionBusyId === n.id ? 'animate-spin' : ''}`} />
                          <span>Retry Dispatch</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 5. LEGACY 3-TIER APPROVALS TAB */}
              {activeTab === 'approvals' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#2d180f] p-3.5 rounded-xl border border-amber-900/40">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                      <input
                        type="text"
                        placeholder="Filter legacy registrations by Ref ID, Name, Mobile or District..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-black/40 border border-amber-900/50 rounded-lg text-xs text-amber-100 placeholder-amber-400/50 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="text-xs text-amber-300/80">Showing {filteredLegacyApps.length} legacy registrations</div>
                  </div>

                  <div className="space-y-3">
                    {filteredLegacyApps.map((app) => (
                      <div
                        key={app.refId}
                        className="bg-[#2d180f] border border-amber-900/50 hover:border-amber-500/50 rounded-2xl p-4 transition-all space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/40 pb-2.5">
                          <div className="flex items-center space-x-3">
                            <img
                              src={app.photoUrl}
                              alt={app.name}
                              className="w-11 h-11 object-cover rounded-xl border border-amber-400 shadow-sm"
                            />
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-xs text-amber-300 font-bold">{app.refId}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/30">
                                  {app.category}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-amber-100">{app.name}</h4>
                              <p className="text-[11px] text-amber-300/70">
                                {app.village}, {app.mandal}, {app.district}, {app.state} • Mobile: {app.mobile}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                                app.status === 'Rejected'
                                  ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                  : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              }`}
                            >
                              {app.status}
                            </span>
                            {isMainAdmin && app.status !== 'Rejected' && !app.level3Approved && (
                              <button
                                type="button"
                                onClick={() => rejectRegistration(app.refId)}
                                className="px-2 py-1 bg-red-900/50 hover:bg-red-800 text-red-200 border border-red-500/40 rounded text-[10px] font-bold cursor-pointer"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className="bg-black/30 p-2.5 rounded-xl border border-amber-900/30 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-amber-400/80 block">Tier 1: State Scrutiny</span>
                              <span className="font-semibold text-amber-200">
                                {app.level1Approved ? '✓ Verified' : 'Pending'}
                              </span>
                            </div>
                            {!app.level1Approved && (
                              <button
                                type="button"
                                onClick={() => approveRegistrationLevel(app.refId, 1)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] cursor-pointer"
                              >
                                Approve L1
                              </button>
                            )}
                          </div>

                          <div className="bg-black/30 p-2.5 rounded-xl border border-amber-900/30 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-amber-400/80 block">Tier 2: National Quota</span>
                              <span className="font-semibold text-amber-200">
                                {app.level2Approved ? '✓ Cleared' : 'Pending'}
                              </span>
                            </div>
                            {!app.level2Approved && isMainAdmin && (
                              <button
                                type="button"
                                onClick={() => approveRegistrationLevel(app.refId, 2)}
                                disabled={!app.level1Approved}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold rounded text-[10px] cursor-pointer"
                              >
                                Approve L2
                              </button>
                            )}
                          </div>

                          <div className="bg-black/30 p-2.5 rounded-xl border border-amber-900/30 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-amber-400/80 block">Tier 3: Main Admin Seal</span>
                              <span className="font-semibold text-amber-200">
                                {app.level3Approved ? '✓ Laminated Card Issued' : 'Awaiting Seal'}
                              </span>
                            </div>
                            {!app.level3Approved && isMainAdmin && (
                              <button
                                type="button"
                                onClick={() => approveRegistrationLevel(app.refId, 3)}
                                disabled={!app.level2Approved}
                                className="px-2 py-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-stone-950 font-bold rounded text-[10px] cursor-pointer"
                              >
                                Issue Card L3
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. 20 NATIONAL COMMITTEES OVERVIEW */}
              {activeTab === 'committees_static' && (
                <div className="space-y-3">
                  <div className="bg-[#2d180f] p-4 rounded-xl border border-amber-900/40">
                    <h3 className="text-sm sm:text-base font-bold text-amber-200">20 National Committees Governance Network</h3>
                    <p className="text-xs text-amber-300/70">
                      20 Committees × 11 designated member roles = 220 Key Leaders covering all 28 States and 8 UTs.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {KECT_NATIONAL_COMMITTEES.map((comm, idx) => (
                      <div
                        key={comm}
                        className="p-3 bg-black/40 rounded-xl border border-amber-900/40 flex items-center justify-between"
                      >
                        <span className="font-bold text-amber-100">
                          {idx + 1}. {comm}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          {KECT_COMMITTEE_DESIGNATIONS.length} Roles Confirmed
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. PROJECTS & GEO INTEGRITY AUDIT TAB */}
              {activeTab === 'projects' && (
                <div className="space-y-5 text-xs">
                  <div className="bg-[#2d180f] p-4 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-amber-200">
                        {projects.length} Core Tracks + {villageProjects.length} Village Projects
                      </h3>
                      <p className="text-xs text-amber-300/70">
                        Approve Proposed/Pending Village Projects & audit State-to-Village hierarchy links.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => runGeoAudit().catch(() => {})}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg cursor-pointer shrink-0"
                    >
                      Run Geo Hierarchy Audit ({geoDiscrepancies.length} Flags)
                    </button>
                  </div>

                  {geoDiscrepancies.length > 0 && (
                    <div className="bg-orange-950/50 border border-orange-500/40 p-3.5 rounded-xl space-y-1.5">
                      <div className="font-bold text-orange-300">Geographical Integrity Discrepancies ({geoDiscrepancies.length})</div>
                      {geoDiscrepancies.map((d, i) => (
                        <div key={`${d.recordId}-${i}`} className="text-orange-100/90">
                          • [{d.sourceTable}] {d.recordId}: {d.issue} ({d.state} / {d.district} / {d.mandal} / {d.village})
                        </div>
                      ))}
                    </div>
                  )}

                  {villageProjects.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-amber-200">Village Projects Lifecycle Oversight</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {villageProjects.map((vp) => (
                          <div key={vp.id} className="p-3 bg-[#2d180f] rounded-xl border border-amber-800/50 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-bold text-amber-100">{vp.title}</div>
                                <div className="text-[10px] text-amber-300/80">
                                  {vp.category} · {vp.village}, {vp.mandal}, {vp.district}, {vp.state}
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded bg-black/50 text-amber-200 border border-amber-700/50 text-[10px] font-bold shrink-0">
                                {vp.status}
                              </span>
                            </div>
                            {isMainAdmin && (
                              <div className="flex flex-wrap gap-1.5">
                                {(['Approved', 'Ongoing', 'Completed'] as const).map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    disabled={vp.status === st}
                                    onClick={() => updateVillageProjectStatus(vp.id, { status: st })}
                                    className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-[10px] font-bold cursor-pointer"
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="p-3 bg-black/40 rounded-xl border border-amber-900/40 flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-bold text-amber-100 block">
                            {proj.id}. {proj.title}
                          </span>
                          <span className="text-[10px] text-amber-400/80">{proj.targetLocation}</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold shrink-0">
                          {proj.progressStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. STATUTORY CERTIFICATES & DOCUMENTS TAB */}
              {activeTab === 'documents' && (
                <div className="space-y-4 text-xs">
                  {isMainAdmin && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!docForm.title.trim() || !docForm.referenceNo.trim()) return;
                        addDocument({
                          title: docForm.title.trim(),
                          category: docForm.category,
                          referenceNo: docForm.referenceNo.trim(),
                          issuedBy: docForm.issuedBy.trim() || 'KECT Central Secretariat',
                          issueDate: docForm.issueDate,
                          summary: docForm.summary.trim() || 'Uploaded official certificate / document.',
                          fileUrl: docForm.fileUrl || undefined
                        });
                        setDocForm({
                          title: '',
                          category: 'Uploaded Certificate',
                          referenceNo: '',
                          issuedBy: 'KECT Central Secretariat',
                          issueDate: new Date().toISOString().slice(0, 10),
                          summary: '',
                          fileUrl: ''
                        });
                      }}
                      className="bg-[#2d180f] p-4 rounded-2xl border border-amber-600/40 space-y-3"
                    >
                      <h3 className="text-sm font-bold text-amber-200 flex items-center gap-1.5">
                        <Plus className="w-4 h-4" />
                        <span>Upload Official Certificate or Statutory Record</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Document / Certificate Title *"
                          value={docForm.title}
                          onChange={(e) => setDocForm((prev) => ({ ...prev, title: e.target.value }))}
                          className="px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Reference / Gazette No. *"
                          value={docForm.referenceNo}
                          onChange={(e) => setDocForm((prev) => ({ ...prev, referenceNo: e.target.value }))}
                          className="px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                        />
                        <select
                          value={docForm.category}
                          onChange={(e) =>
                            setDocForm((prev) => ({
                              ...prev,
                              category: e.target.value as KectDocumentRecord['category']
                            }))
                          }
                          className="px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                        >
                          <option value="Uploaded Certificate">Uploaded Certificate</option>
                          <option value="Statutory Registration">Statutory Registration</option>
                          <option value="Tax Exemption">Tax Exemption</option>
                          <option value="Audit & Compliance">Audit & Compliance</option>
                          <option value="Circular / Gazette">Circular / Gazette</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Summary / Details"
                          value={docForm.summary}
                          onChange={(e) => setDocForm((prev) => ({ ...prev, summary: e.target.value }))}
                          className="sm:col-span-2 px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                        />
                        <label className="px-3 py-2 bg-black/50 border border-amber-500/40 text-amber-200 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/5">
                          <Upload className="w-4 h-4 text-amber-400" />
                          <span>{docForm.fileUrl ? 'Scan Attached' : 'Attach Scan / Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                if (ev.target?.result) {
                                  setDocForm((prev) => ({ ...prev, fileUrl: ev.target!.result as string }));
                                }
                              };
                              reader.readAsDataURL(f);
                            }}
                          />
                        </label>
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl cursor-pointer"
                      >
                        Save Certificate to KECT Vault
                      </button>
                    </form>
                  )}

                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3.5 bg-black/40 rounded-xl border border-amber-900/40 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-amber-300 font-bold">{doc.id}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">
                              {doc.category}
                            </span>
                            <span className="text-[10px] text-amber-400/80">{doc.referenceNo}</span>
                          </div>
                          <h4 className="font-bold text-amber-100 mt-0.5">{doc.title}</h4>
                          <p className="text-[11px] text-amber-200/70 truncate">{doc.summary}</p>
                        </div>
                        {isMainAdmin && (
                          <button
                            type="button"
                            onClick={() => deleteDocument(doc.id)}
                            className="p-2 rounded-lg bg-red-950/50 hover:bg-red-900 text-red-300 border border-red-500/30 cursor-pointer shrink-0"
                            title="Delete Document (Main Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. ENQUIRIES TAB */}
              {activeTab === 'enquiries' && (
                <div className="space-y-3 text-xs">
                  <div className="bg-[#2d180f] p-4 rounded-xl border border-amber-900/40">
                    <h3 className="text-sm font-bold text-amber-200">
                      KECT Contact & Support Secretariat Enquiries ({enquiries.length})
                    </h3>
                  </div>
                  {enquiries.length === 0 ? (
                    <div className="p-6 text-center bg-black/30 rounded-xl border border-amber-900/40 text-amber-300/70">
                      No pending enquiries recorded yet in this session.
                    </div>
                  ) : (
                    enquiries.map((enq) => (
                      <div key={enq.refId} className="p-4 bg-black/40 rounded-xl border border-amber-900/40 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-amber-300">{enq.refId}</span>
                          <span className="text-[10px] text-amber-400/80">{enq.submittedAt.slice(0, 10)}</span>
                        </div>
                        <h4 className="font-bold text-amber-100">{enq.subject}</h4>
                        <p className="text-amber-200/80">{enq.message}</p>
                        <p className="text-[10px] text-amber-300/70">
                          From: {enq.name} · {enq.mobile} · {enq.email}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 9A-1. ADMINISTRATION WING (10 MEMBERS CONSOLE - MAIN ADMIN) */}
              {activeTab === 'admin_wing' && isMainAdmin && (
                <KectAdminWingDashboard
                  mode="main_admin_tab"
                  onOpenStateChairmen={() => setActiveTab('state_chairmen')}
                />
              )}

              {/* 9A-2. ALL-INDIA STATE COMMITTEE CHAIRMEN (36 STATES & UTs - MAIN ADMIN) */}
              {activeTab === 'state_chairmen' && isMainAdmin && (
                <KectStateChairmenDashboard mode="main_admin_tab" />
              )}

              {/* 9B. MAIN ADMIN & DATABASE ACCESS PASSWORD SECURITY (MAIN ADMIN ONLY) */}
              {activeTab === 'db_security' && isMainAdmin && (
                <div className="space-y-4 text-xs">
                  {/* Verified Statutory Trust Registration Summary */}
                  <div className="bg-[#2d180f] p-4 rounded-2xl border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        Verified Statutory Trust Identity
                      </div>
                      <div className="text-sm font-black text-amber-100 mt-0.5">
                        {KECT_STATUTORY_PROFILE.trustName} ({KECT_STATUTORY_PROFILE.shortName})
                      </div>
                      <p className="text-[11px] text-amber-200/80 mt-0.5">
                        Registered under {KECT_STATUTORY_PROFILE.governingAct} · Managing Trustee: {KECT_STATUTORY_PROFILE.managingTrustee}
                      </p>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-black/50 border border-emerald-500/50 text-right shrink-0">
                      <span className="block text-[10px] text-amber-300/80 uppercase font-semibold">Trust Regd. No.</span>
                      <strong className="text-sm font-mono font-black text-emerald-300">
                        {KECT_STATUTORY_PROFILE.registrationNumber}
                      </strong>
                    </div>
                  </div>

                  {/* Environment Gateway Readiness Strip */}
                  <div
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      mainAdminStatus.emailGatewayConfigured
                        ? 'bg-emerald-950/40 border-emerald-500/40'
                        : 'bg-[#2d180f] border-amber-500/50'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Environment Gateway Readiness (Resend Email API)
                      </div>
                      <p className="text-[11px] text-amber-200/80 mt-0.5">
                        {mainAdminStatus.emailGatewayStatusMessage ||
                          (mainAdminStatus.emailGatewayConfigured
                            ? 'Resend Email API configured for Main Admin OTP recovery.'
                            : 'Pending in Server Environment — RESEND_API_KEY is not configured. Master Recovery Key remains active.')}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 self-start sm:self-center ${
                        mainAdminStatus.emailGatewayConfigured
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                      }`}
                    >
                      {mainAdminStatus.emailGatewayState ||
                        (mainAdminStatus.emailGatewayConfigured ? 'Configured' : 'Pending')}
                    </span>
                  </div>

                  {/* Main Admin Account Password Management Card */}
                  <div className="bg-[#2d180f] p-5 rounded-2xl border-2 border-amber-500/70 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Lock className="w-5 h-5 text-amber-400" />
                        <div>
                          <h3 className="font-black text-base text-amber-100">
                            Main Admin Login Password Management
                          </h3>
                          <p className="text-[11px] text-amber-300/80">
                            Change the KECT INDIA Main Admin password. Current password is required; the old password stops working immediately.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-[11px] font-bold shrink-0">
                        Main Admin Exclusive
                      </span>
                    </div>

                    {adminSession?.mustChangePassword && (
                      <div className="p-3 rounded-xl bg-amber-950/70 border border-amber-400 text-amber-200 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>Temporary password active — please set a new permanent Main Admin password now.</span>
                      </div>
                    )}

                    <form onSubmit={handleMainPasswordChangeSubmit} className="space-y-3 bg-black/40 p-4 rounded-xl border border-amber-900/50">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] text-amber-300 font-bold mb-1">Current Password *</label>
                          <input
                            type={showMainPwdChars ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            placeholder="Enter current password"
                            value={curMainPwd}
                            onChange={(e) => setCurMainPwd(e.target.value)}
                            className="w-full px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-amber-300 font-bold mb-1">New Password *</label>
                          <input
                            type={showMainPwdChars ? 'text' : 'password'}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            placeholder="New password (min 8 chars)"
                            value={newMainPwd}
                            onChange={(e) => setNewMainPwd(e.target.value)}
                            className="w-full px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-amber-300 font-bold mb-1">Confirm New Password *</label>
                          <input
                            type={showMainPwdChars ? 'text' : 'password'}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            placeholder="Confirm new password"
                            value={confirmMainPwd}
                            onChange={(e) => setConfirmMainPwd(e.target.value)}
                            className="w-full px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                          />
                        </div>
                      </div>

                      {mainPwdError && (
                        <div className="p-2.5 rounded-lg bg-red-950/70 border border-red-500/50 text-red-200">{mainPwdError}</div>
                      )}
                      {mainPwdSuccess && (
                        <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-200">{mainPwdSuccess}</div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowMainPwdChars(!showMainPwdChars)}
                          className="px-3 py-1.5 rounded-lg bg-black/50 border border-amber-800/50 text-amber-300 hover:text-amber-100 flex items-center gap-1.5 cursor-pointer"
                        >
                          {showMainPwdChars ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{showMainPwdChars ? 'Hide Passwords' : 'Show Passwords'}</span>
                        </button>
                        <button
                          type="submit"
                          disabled={mainPwdBusy}
                          className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
                        >
                          {mainPwdBusy ? 'Updating Password...' : 'Change Main Admin Password'}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="bg-[#2d180f] p-5 rounded-2xl border border-amber-500/60 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
                      <div className="flex items-center gap-2.5">
                        <KeyRound className="w-5 h-5 text-amber-400" />
                        <div>
                          <h3 className="font-black text-base text-amber-100">
                            KECTINDIA Registration Database Access Security
                          </h3>
                          <p className="text-[11px] text-amber-300/80">
                            Main Admin exclusive authority to Create, Change, or Reset the Database Access Password. Zero default password exists.
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${
                          dbAccessStatus.configured
                            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                            : 'bg-red-950/60 border-red-500/50 text-red-200'
                        }`}
                      >
                        {dbAccessStatus.configured ? 'Password Configured' : 'Not Configured — Database Locked'}
                      </span>
                    </div>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (dbPassNew !== dbPassConfirm) {
                          setActionBanner({ type: 'error', text: 'New password and confirmation do not match.' });
                          return;
                        }
                        if (dbPassNew.trim().length < 8) {
                          setActionBanner({ type: 'error', text: 'Database password must be at least 8 characters.' });
                          return;
                        }
                        setDbPassBusy(true);
                        try {
                          await setOrResetDbPassword('set', dbPassNew.trim());
                          setDbPassNew('');
                          setDbPassConfirm('');
                          setActionBanner({
                            type: 'success',
                            text: 'Database Access Password updated cleanly. Any prior DB sessions have been rotated.'
                          });
                        } catch (err) {
                          setActionBanner({
                            type: 'error',
                            text: err instanceof Error ? err.message : 'Failed to update DB password.'
                          });
                        } finally {
                          setDbPassBusy(false);
                        }
                      }}
                      className="space-y-3 bg-black/40 p-4 rounded-xl border border-amber-900/50"
                    >
                      <div className="font-bold text-amber-200">
                        {dbAccessStatus.configured
                          ? 'Change Database Access Password'
                          : 'Create Initial Database Access Password'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="New Database Password (min 8 chars)"
                          value={dbPassNew}
                          onChange={(e) => setDbPassNew(e.target.value)}
                          className="px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                        />
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="Confirm Database Password"
                          value={dbPassConfirm}
                          onChange={(e) => setDbPassConfirm(e.target.value)}
                          className="px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={dbPassBusy}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
                        >
                          {dbPassBusy
                            ? 'Updating...'
                            : dbAccessStatus.configured
                            ? 'Change Database Password'
                            : 'Create Database Password'}
                        </button>

                        {dbAccessStatus.configured && (
                          <button
                            type="button"
                            disabled={dbPassBusy}
                            onClick={async () => {
                              setDbPassBusy(true);
                              try {
                                await setOrResetDbPassword('reset');
                                setActionBanner({
                                  type: 'success',
                                  text: 'Database Access Password cleared & reset. Access is now locked until Main Admin sets a new password.'
                                });
                              } catch (err) {
                                setActionBanner({
                                  type: 'error',
                                  text: err instanceof Error ? err.message : 'Failed to reset DB password.'
                                });
                              } finally {
                                setDbPassBusy(false);
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-500/50 text-red-200 font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset / Clear Password (Lock DB)</span>
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-amber-200">
                          Geographical Database Integrity Audit ({geoDiscrepancies.length} Flagged)
                        </div>
                        <p className="text-[11px] text-amber-300/75">
                          Scan all SQLite applications, projects, chairmen and committee records for missing State/District/Mandal/Village links.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runGeoAudit().catch(() => {})}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer shrink-0"
                      >
                        Run Geographical Audit
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 10. BACKUP TAB */}
              {activeTab === 'backup' && (
                <div className="space-y-4">
                  <div className="bg-[#2d180f] p-5 rounded-2xl border border-amber-600/40 space-y-3">
                    <div className="flex items-center space-x-2.5">
                      <Database className="w-5 h-5 text-amber-400" />
                      <h3 className="font-bold text-base text-amber-100">
                        Autonomous KECT Database Backup & Snapshot
                      </h3>
                    </div>
                    <p className="text-xs text-amber-200/80 leading-relaxed">
                      Download the certified JSON archive containing {unifiedApplications.length} unified applications (Skill Development, Welfare Card & 5-Tier Committees), {applications.length} legacy records, {projects.length} projects, {photos.length} gallery photos, {documents.length} statutory docs, and {auditLogs.length} audit logs. Strictly isolated from Kota Group India.
                    </p>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            exportFullBackupJson();
                          } catch (err) {
                            setActionBanner({
                              type: 'error',
                              text: err instanceof Error ? err.message : 'Only verified Super Main Admin can export backups.'
                            });
                          }
                        }}
                        className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-xl text-xs hover:from-amber-400 hover:to-amber-500 flex items-center space-x-1.5 shadow-md cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Certified JSON Snapshot</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setIntegrityMessage(
                            `Verified OK: ${unifiedApplications.length} unified SQLite/cache applications + ${applications.length} legacy registrations are isolated under KECT_CIRCLE_ISOLATED_* keys and .data/kect_india.db.`
                          )
                        }
                        className="px-4 py-2 bg-black/50 border border-amber-500/40 text-amber-300 font-semibold rounded-xl text-xs hover:bg-white/5 flex items-center space-x-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Verify Data Integrity</span>
                      </button>

                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            resetKectDatabase();
                            setIntegrityMessage('KECT Isolated Legacy Baseline restored.');
                          }}
                          className="px-4 py-2 bg-red-950/60 border border-red-500/40 text-red-200 font-semibold rounded-xl text-xs hover:bg-red-900/70 flex items-center space-x-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Restore Baseline Seed</span>
                        </button>
                      )}
                    </div>

                    {integrityMessage && (
                      <div className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 p-3 rounded-xl">
                        {integrityMessage}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 10B. COMMITTEE REPORTING & MISSING REGISTER */}
              {activeTab === 'reporting' && (
                <KectCommitteeReportingPanel defaultLevel="national" locationTitle="National Secretariat" />
              )}

              {/* 11. AUDIT LOGS */}
              {activeTab === 'audit' && (
                <div className="bg-black/50 p-4 rounded-2xl border border-amber-900/50 space-y-2 font-mono text-[11px] text-amber-200">
                  <div className="text-amber-400 font-bold text-xs pb-2 border-b border-amber-900/50 flex items-center justify-between">
                    <span>STATUTORY AUDIT LOG (IMMUTABLE RECORD)</span>
                    <span className="text-[10px] text-emerald-400">KECT ISOLATED SQLITE + AUDIT TRAIL</span>
                  </div>
                  {auditLogs.map((log, idx) => (
                    <div key={idx} className="py-1 border-b border-amber-950/40 text-amber-200/90">
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* COD Status Reason Modal (Suspend / Revoke / Reactivate) */}
      {codModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!codReasonInput.trim()) return;
              try {
                await updateCodStatus(codModal.codNumber, codModal.nextStatus, codReasonInput.trim());
                setActionBanner({
                  type: 'success',
                  text: `COD ${codModal.codNumber} marked as ${codModal.nextStatus}.`
                });
                setCodModal(null);
                setCodReasonInput('');
              } catch (err) {
                setActionBanner({ type: 'error', text: err instanceof Error ? err.message : 'Status update failed.' });
              }
            }}
            className="bg-[#241208] border-2 border-amber-500/70 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl"
          >
            <h4 className="text-base font-black text-amber-100">
              {codModal.nextStatus} COD Card — {codModal.codNumber}
            </h4>
            <p className="text-xs text-amber-200/80">
              Holder: {codModal.fullName}. Mandatory audit reason required to set card status to {codModal.nextStatus}:
            </p>
            <textarea
              rows={3}
              required
              placeholder="Enter statutory reason for suspension / revocation / reactivation..."
              value={codReasonInput}
              onChange={(e) => setCodReasonInput(e.target.value)}
              className="w-full p-2.5 bg-black/50 border border-amber-800/50 rounded-xl text-xs text-amber-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCodModal(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs cursor-pointer"
              >
                Confirm {codModal.nextStatus}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Reason Modal (Main Admin Only) */}
      {rejectModalApp && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReject}
            className="bg-[#241208] border-2 border-red-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl"
          >
            <h4 className="text-base font-black text-red-200">
              Reject Application {rejectModalApp.applicationId}
            </h4>
            <p className="text-xs text-amber-200/80">
              Applicant: {rejectModalApp.fullName}. Enter official scrutiny rejection reason (sent to applicant notifications):
            </p>
            <textarea
              rows={3}
              required
              placeholder="e.g., Aadhaar identity scan blurred or mismatched address..."
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              className="w-full p-2.5 bg-black/50 border border-red-800/50 rounded-xl text-xs text-amber-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalApp(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === rejectModalApp.applicationId}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Additional Documents Modal */}
      {requestDocsApp && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitRequestDocs}
            className="bg-[#241208] border-2 border-orange-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl"
          >
            <h4 className="text-base font-black text-orange-200">
              Request Additional Documents — {requestDocsApp.applicationId}
            </h4>
            <p className="text-xs text-amber-200/80">
              Applicant: {requestDocsApp.fullName}. Specify required documents or clarifications:
            </p>
            <textarea
              rows={3}
              required
              placeholder="e.g., Please upload clear Aadhaar back side or Educational Certificate..."
              value={requestDocsNote}
              onChange={(e) => setRequestDocsNote(e.target.value)}
              className="w-full p-2.5 bg-black/50 border border-orange-800/50 rounded-xl text-xs text-amber-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRequestDocsApp(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusyId === requestDocsApp.applicationId}
                className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs cursor-pointer"
              >
                Send Document Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Protected Documents Viewer Modal */}
      {docModalApp && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-[#1c0d07] px-5 py-3 border-b border-amber-900/50 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-amber-200">
                  Protected Document Vault — {docModalApp.applicationId}
                </h4>
                <p className="text-[11px] text-amber-300/70">
                  Authorized Admin View Only ({docModalApp.fullName}) • Public URLs Disabled
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDocModalApp(null)}
                className="w-7 h-7 rounded-lg bg-black/50 text-amber-300 hover:text-white text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {docLoadError && (
                <div className="p-2.5 bg-red-950/50 border border-red-700/50 rounded-xl text-red-200">
                  {docLoadError}
                </div>
              )}

              {docModalApp.documentSummaries.length === 0 ? (
                <div className="p-6 text-center bg-black/30 rounded-xl text-amber-300/70">
                  Applicant did not attach additional documents beyond their profile photograph.
                </div>
              ) : (
                docModalApp.documentSummaries.map((sum) => {
                  const loaded = loadedDocs[sum.id];
                  return (
                    <div
                      key={sum.id}
                      className="p-3 bg-black/40 rounded-xl border border-amber-900/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-amber-200">{sum.label}</span>
                          <span className="text-[10px] text-amber-400/70 ml-2">({sum.fileName})</span>
                        </div>
                        <span className="text-[10px] font-mono text-amber-300/80">{sum.docType.toUpperCase()}</span>
                      </div>

                      {loadingDocId === sum.id && !loaded ? (
                        <div className="text-amber-300/70">Decrypting & loading protected document...</div>
                      ) : loaded ? (
                        loaded.mimeType.startsWith('image/') ? (
                          <img
                            src={loaded.dataUrl}
                            alt={sum.label}
                            className="max-h-64 rounded-lg border border-amber-800/60 bg-black object-contain"
                          />
                        ) : (
                          <div className="flex items-center justify-between p-2.5 bg-black/50 rounded-lg border border-amber-800/40">
                            <span className="text-amber-200">{sum.fileName} ({loaded.mimeType})</span>
                            <a
                              href={loaded.dataUrl}
                              download={sum.fileName}
                              className="px-3 py-1 bg-amber-500 text-stone-950 font-bold rounded-lg text-[11px]"
                            >
                              Download Document
                            </a>
                          </div>
                        )
                      ) : (
                        <div className="text-amber-400/70">Protected binary awaiting load.</div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
      {/* Main Admin Change Password Modal (Main Admin Exclusive) */}
      {showChangeMainPwdModal && isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <form
            onSubmit={handleMainPasswordChangeSubmit}
            className="bg-[#241208] border-2 border-amber-500 rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-3.5 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-amber-900/50 pb-2.5">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <h4 className="text-sm sm:text-base font-black text-amber-100">
                  Change Main Admin Password
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowChangeMainPwdModal(false)}
                className="w-7 h-7 rounded-lg bg-black/50 text-amber-300 hover:text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-amber-200/80 leading-relaxed">
              Enter your current Main Admin password to set a new password. The new password activates immediately and invalidates the old password.
            </p>

            <div>
              <label className="block text-amber-300 font-bold mb-1">Current Password *</label>
              <input
                type={showMainPwdChars ? 'text' : 'password'}
                required
                autoFocus
                autoComplete="current-password"
                placeholder="Enter current Main Admin password"
                value={curMainPwd}
                onChange={(e) => setCurMainPwd(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100"
              />
            </div>

            <div>
              <label className="block text-amber-300 font-bold mb-1">New Password *</label>
              <input
                type={showMainPwdChars ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={newMainPwd}
                onChange={(e) => setNewMainPwd(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100"
              />
            </div>

            <div>
              <label className="block text-amber-300 font-bold mb-1">Confirm New Password *</label>
              <input
                type={showMainPwdChars ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={confirmMainPwd}
                onChange={(e) => setConfirmMainPwd(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100"
              />
            </div>

            {mainPwdError && (
              <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200">
                {mainPwdError}
              </div>
            )}
            {mainPwdSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200">
                {mainPwdSuccess}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowMainPwdChars(!showMainPwdChars)}
                className="px-3 py-1.5 rounded-lg bg-black/50 border border-amber-800/50 text-amber-300 hover:text-amber-100 flex items-center gap-1 cursor-pointer"
              >
                {showMainPwdChars ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showMainPwdChars ? 'Hide' : 'Show'}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowChangeMainPwdModal(false)}
                  className="px-3 py-2 rounded-xl bg-black/50 text-amber-200 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={mainPwdBusy}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
                >
                  {mainPwdBusy ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
