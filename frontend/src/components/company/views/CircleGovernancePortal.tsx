import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  Clock,
  UserCheck,
  Database,
  FilePlus2,
  History,
  Users,
  Search,
  LogOut,
  RefreshCw,
  AlertCircle,
  PlayCircle
} from 'lucide-react';
import { SubCompanyConfig } from '../../../types';
import {
  CircleActorRole,
  CircleAuditRecord,
  CircleAuthSession,
  CircleGovernanceEntry,
  CircleOfficerInfo,
  EXCLUDED_GOVERNANCE_CIRCLES,
  formatGovernanceTimestamp,
  getStatusButtonClasses,
  getStatusSurfaceClasses
} from './circleGovernanceTypes';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';

interface CircleGovernancePortalProps {
  company: SubCompanyConfig;
  initialMainAdminToken?: string | null;
  initialMainAdminName?: string | null;
}

interface CircleStatusPayload {
  circleId: string;
  circleName: string;
  shortTag: string;
  dbIsolated: boolean;
  dbFile: string;
  hasCeo: boolean;
  hasManagingPartner: boolean;
  mainAdminInitialized?: boolean;
  bootstrapSecretRequired?: boolean;
  redacted?: boolean;
  counts: {
    pending: number;
    ceoApproved: number;
    mpApproved: number;
    finalApproved: number;
    total: number;
  };
}

export const CircleGovernancePortal: React.FC<CircleGovernancePortalProps> = ({
  company,
  initialMainAdminToken,
  initialMainAdminName
}) => {
  const isExcluded = EXCLUDED_GOVERNANCE_CIRCLES.has(company.id);

  const [statusInfo, setStatusInfo] = useState<CircleStatusPayload | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  const [session, setSession] = useState<CircleAuthSession | null>(() =>
    initialMainAdminToken
      ? {
          token: initialMainAdminToken,
          circleId: company.id,
          circleName: company.name,
          role: 'main_admin',
          actorId: 'MAIN-ADMIN-HO',
          actorName: initialMainAdminName || 'Main Admin – Sri Kota Narasimha Murthy',
          designation: 'Main Admin (Level 3 Final Approval)',
          authenticatedAt: new Date().toISOString()
        }
      : null
  );

  // Auth form state
  const [loginRole, setLoginRole] = useState<CircleActorRole>('ceo');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // First-run Officer Bootstrap (CEO / Managing Partner)
  const [bootFullName, setBootFullName] = useState('');
  const [bootDesignation, setBootDesignation] = useState('');
  const [bootUsername, setBootUsername] = useState('');
  const [bootPassword, setBootPassword] = useState('');
  const [bootKey, setBootKey] = useState('');

  // Workspace data
  const [activeSubTab, setActiveSubTab] = useState<'workflow' | 'submit' | 'audit' | 'officers'>('workflow');
  const [entries, setEntries] = useState<CircleGovernanceEntry[]>([]);
  const [auditFeed, setAuditFeed] = useState<CircleAuditRecord[]>([]);
  const [officers, setOfficers] = useState<CircleOfficerInfo[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionBanner, setActionBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [remarksByEntry, setRemarksByEntry] = useState<Record<string, string>>({});
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);

  // New Entry Form (CEO Level 1 only)
  const [entryTitle, setEntryTitle] = useState('');
  const [entryType, setEntryType] = useState('Operational Proposal');
  const [applicantName, setApplicantName] = useState('');
  const [applicantMobile, setApplicantMobile] = useState('');
  const [locationSummary, setLocationSummary] = useState('');
  const [amountOrScope, setAmountOrScope] = useState('');
  const [description, setDescription] = useState('');
  const [submittingEntry, setSubmittingEntry] = useState(false);

  // Main Admin new officer provisioning form
  const [newOffRole, setNewOffRole] = useState<'ceo' | 'managing_partner'>('ceo');
  const [newOffName, setNewOffName] = useState('');
  const [newOffDesig, setNewOffDesig] = useState('');
  const [newOffUser, setNewOffUser] = useState('');
  const [newOffPass, setNewOffPass] = useState('');
  const [creatingOfficer, setCreatingOfficer] = useState(false);

  const loadCircleStatus = useCallback(async () => {
    if (isExcluded) return;
    setStatusLoading(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/status`)
      );
      if (resp.ok) {
        const body = await tryReadJsonResponse<CircleStatusPayload>(resp);
        if (body) setStatusInfo(body);
      }
    } catch {
      // ignore network error until user retries
    } finally {
      setStatusLoading(false);
    }
  }, [company.id, isExcluded]);

  const loadCircleWorkspace = useCallback(
    async (activeSess: CircleAuthSession) => {
      if (isExcluded) return;
      setDataLoading(true);
      try {
        const headers = { Authorization: `Bearer ${activeSess.token}` };
        const [entriesResp, officersResp] = await Promise.all([
          fetch(apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/entries`), {
            headers
          }),
          fetch(apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/officers`), {
            headers
          })
        ]);
        if (!entriesResp.ok) {
          const entriesErrBody = await tryReadJsonResponse<any>(entriesResp);
          if (
            entriesResp.status === 401 ||
            entriesResp.status === 403 ||
            (entriesResp.status === 422 && entriesErrBody?.httpStatus === 403)
          ) {
            setSession(null);
            setAuthError(
              entriesErrBody?.error ||
                'Session expired or invalid for this circle database. Please sign in again.'
            );
            return;
          }
          setAuthError(entriesErrBody?.error || 'Failed to load circle entries.');
          return;
        }
        if (entriesResp.ok) {
          const body = await tryReadJsonResponse<any>(entriesResp);
          if (body) {
            setEntries(body.entries || []);
            setAuditFeed(body.auditFeed || []);
            setStatusInfo((prev) =>
              prev
                ? {
                    ...prev,
                    hasCeo: body.hasCeo,
                    hasManagingPartner: body.hasManagingPartner,
                    counts: body.counts
                  }
                : null
            );
          }
        }
        if (officersResp.ok) {
          const oBody = await tryReadJsonResponse<{ officers?: CircleOfficerInfo[] }>(officersResp);
          if (oBody) setOfficers(oBody.officers || []);
        }
      } finally {
        setDataLoading(false);
      }
    },
    [company.id, isExcluded]
  );

  // Reset session when circle changes (unless Main Admin token was injected)
  useEffect(() => {
    setAuthError(null);
    setActionBanner(null);
    setEntries([]);
    setAuditFeed([]);
    setOfficers([]);
    if (initialMainAdminToken) {
      setSession({
        token: initialMainAdminToken,
        circleId: company.id,
        circleName: company.name,
        role: 'main_admin',
        actorId: 'MAIN-ADMIN-HO',
        actorName: initialMainAdminName || 'Main Admin – Sri Kota Narasimha Murthy',
        designation: 'Main Admin (Level 3 Final Approval)',
        authenticatedAt: new Date().toISOString()
      });
    } else {
      setSession(null);
    }
    loadCircleStatus();
  }, [company.id, company.name, initialMainAdminToken, initialMainAdminName, loadCircleStatus]);

  useEffect(() => {
    if (session && session.circleId === company.id) {
      loadCircleWorkspace(session);
    }
  }, [session, company.id, loadCircleWorkspace]);

  const needsOfficerBootstrap =
    (loginRole === 'ceo' && statusInfo && !statusInfo.hasCeo) ||
    (loginRole === 'managing_partner' && statusInfo && !statusInfo.hasManagingPartner);

  const handleRoleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const payload =
        loginRole === 'main_admin'
          ? { role: 'main_admin', email: usernameOrEmail.trim(), password }
          : { role: loginRole, username: usernameOrEmail.trim(), password };
      const resp = await fetch(
        apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/auth/login`),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );
      const body = await readJsonResponse(resp, 'Authentication failed.');
      if (!resp.ok) throw new Error(body.error || 'Authentication failed.');
      setSession(body as CircleAuthSession);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOfficerBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginRole !== 'ceo' && loginRole !== 'managing_partner') return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/officers/bootstrap`),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: loginRole,
            fullName: bootFullName.trim(),
            designation: bootDesignation.trim(),
            username: bootUsername.trim(),
            password: bootPassword,
            bootstrapKey: bootKey.trim() || undefined
          })
        }
      );
      const body = await readJsonResponse(resp, 'First-run officer setup failed.');
      if (!resp.ok) throw new Error(body.error || 'First-run officer setup failed.');
      setBootPassword('');
      setBootKey('');
      setSession(body as CircleAuthSession);
      await loadCircleStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Officer setup failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (session) {
      try {
        await fetch(`/api/circle-governance/${encodeURIComponent(company.id)}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.token}` }
        });
      } catch {
        // ignore
      }
    }
    setSession(null);
    setEntries([]);
    setAuditFeed([]);
    setOfficers([]);
    setActionBanner(null);
  };

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || session.role !== 'ceo') return;
    setSubmittingEntry(true);
    setActionBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/entries`),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            title: entryTitle.trim(),
            entryType,
            applicantName: applicantName.trim(),
            applicantMobile: applicantMobile.trim(),
            locationSummary: locationSummary.trim(),
            amountOrScope: amountOrScope.trim(),
            description: description.trim()
          })
        }
      );
      const body = await readJsonResponse(resp, 'Entry submission failed.');
      if (!resp.ok) throw new Error(body.error || 'Entry submission failed.');
      setEntryTitle('');
      setApplicantName('');
      setApplicantMobile('');
      setLocationSummary('');
      setAmountOrScope('');
      setDescription('');
      setActionBanner({
        type: 'ok',
        text: `Entry ${body.entry.entryId} submitted to ${company.name} database with status Pending (Orange).`
      });
      setActiveSubTab('workflow');
      await loadCircleWorkspace(session);
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Submission error.'
      });
    } finally {
      setSubmittingEntry(false);
    }
  };

  const handleApproveStage = async (
    entryId: string,
    stageEndpoint: 'approve-ceo' | 'approve-managing-partner' | 'approve-main-admin'
  ) => {
    if (!session) return;
    setBusyEntryId(entryId);
    setActionBanner(null);
    try {
      const remarks = (remarksByEntry[entryId] || '').trim();
      const resp = await fetch(
        apiUrl(
          `/api/circle-governance/${encodeURIComponent(company.id)}/entries/${encodeURIComponent(entryId)}/${stageEndpoint}`
        ),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ remarks })
        }
      );
      const body = await readJsonResponse(resp, 'Approval action failed.');
      if (!resp.ok) throw new Error(body.error || 'Approval action failed.');
      setRemarksByEntry((prev) => ({ ...prev, [entryId]: '' }));
      setActionBanner({
        type: 'ok',
        text: `Entry ${entryId} updated to "${body.entry.overallStatus}".`
      });
      await loadCircleWorkspace(session);
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Approval action failed.'
      });
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleVerifyExecution = async (entryId: string) => {
    if (!session) return;
    setBusyEntryId(entryId);
    setActionBanner(null);
    try {
      const resp = await fetch(
        apiUrl(
          `/api/circle-governance/${encodeURIComponent(company.id)}/entries/${encodeURIComponent(entryId)}/execute`
        ),
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.token}` }
        }
      );
      const body = await readJsonResponse(resp, 'Operational execution blocked.');
      if (!resp.ok) throw new Error(body.error || 'Operational execution blocked.');
      setActionBanner({
        type: 'ok',
        text: `Operational execution verified active for ${entryId} after Main Admin Final Approval.`
      });
      await loadCircleWorkspace(session);
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Execution check failed.'
      });
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleProvisionOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || session.role !== 'main_admin') return;
    setCreatingOfficer(true);
    setActionBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/circle-governance/${encodeURIComponent(company.id)}/officers`),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            role: newOffRole,
            fullName: newOffName.trim(),
            designation: newOffDesig.trim(),
            username: newOffUser.trim(),
            password: newOffPass
          })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to provision officer.');
      if (!resp.ok) throw new Error(body.error || 'Failed to provision officer.');
      setNewOffName('');
      setNewOffDesig('');
      setNewOffUser('');
      setNewOffPass('');
      setActionBanner({
        type: 'ok',
        text: `Provisioned ${body.officer.role.toUpperCase()} account "${body.officer.username}" inside ${company.name} database.`
      });
      await loadCircleWorkspace(session);
      await loadCircleStatus();
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Officer provisioning failed.'
      });
    } finally {
      setCreatingOfficer(false);
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      if (statusFilter !== 'all' && item.overallStatus !== statusFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const hay = `${item.entryId} ${item.title} ${item.applicantName} ${item.entryType} ${item.locationSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, statusFilter, searchTerm]);

  if (isExcluded) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-800 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Scope Exclusion Notice</h2>
          <p className="text-sm text-slate-600">
            KECT INDIA and Indians Power are excluded from the Circle Governance approval system and preserve their original dedicated modules.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 text-slate-900 min-h-[75vh] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Context Header (Workspace Top Bar Contract) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <Database className="w-3.5 h-3.5 text-slate-500" />
                Isolated Circle Database: <span className="font-mono">{statusInfo?.dbFile || `${company.id}.db`}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Three-Level Governance Workflow</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {company.name} — Approval &amp; Governance Portal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Strict 3-stage sign-off: Level 1 CEO → Level 2 Managing Partner → Level 3 Main Admin Final Approval. Records are permanent and isolated to this circle.
            </p>
          </div>

          {session && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-right">
                <div className="text-xs font-semibold text-slate-900">{session.actorName}</div>
                <div className="text-[11px] text-slate-500">
                  {session.role === 'ceo'
                    ? 'Level 1 · CEO'
                    : session.role === 'managing_partner'
                    ? 'Level 2 · Managing Partner'
                    : 'Level 3 · Main Admin'}
                  {' · '}
                  <span className="font-mono">{session.actorId}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadCircleWorkspace(session)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Status KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Pending (Level 1 CEO)</span>
              <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded bg-orange-500 text-white">
                Pending
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {statusLoading ? '—' : statusInfo?.counts.pending ?? 0}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>CEO Approved (At MP)</span>
              <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-600 text-white">
                CEO Approved
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {statusLoading ? '—' : statusInfo?.counts.ceoApproved ?? 0}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>MP Approved (At Main Admin)</span>
              <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-600 text-white">
                MP Approved
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {statusLoading ? '—' : statusInfo?.counts.mpApproved ?? 0}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Main Admin Final Approved</span>
              <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded bg-blue-600 text-white">
                Final Approved
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {statusLoading ? '—' : statusInfo?.counts.finalApproved ?? 0}
            </div>
          </div>
        </div>

        {/* Unauthenticated Sign-In / First-Run Officer Setup */}
        {!session ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl mx-auto space-y-5">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-700" />
                <span>Sign In to {company.name} Isolated Database</span>
              </h3>
              <p className="text-xs text-slate-600">
                Select your governance authority level. Credentials are verified strictly against this circle’s independent database (Main Admin verifies against Head Office).
              </p>
            </div>

            {/* Role Segmented Control */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setLoginRole('ceo');
                  setAuthError(null);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                  loginRole === 'ceo'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Level 1 · CEO
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginRole('managing_partner');
                  setAuthError(null);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                  loginRole === 'managing_partner'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Level 2 · Managing Partner
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginRole('main_admin');
                  setAuthError(null);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                  loginRole === 'main_admin'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Level 3 · Main Admin
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            {needsOfficerBootstrap ? (
              <form onSubmit={handleOfficerBootstrap} className="space-y-4">
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                  <strong>First-Run Setup:</strong> No {loginRole === 'ceo' ? 'CEO' : 'Managing Partner'} account exists yet in <strong>{company.name}</strong>. Register the initial officer below (this setup locks automatically once claimed; Main Admin manages additional accounts).
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={bootFullName}
                      onChange={(e) => setBootFullName(e.target.value)}
                      placeholder="Officer full name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={bootDesignation}
                      onChange={(e) => setBootDesignation(e.target.value)}
                      placeholder={loginRole === 'ceo' ? `CEO – ${company.shortName}` : `Managing Partner – ${company.shortName}`}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Username (lowercase)</label>
                    <input
                      type="text"
                      required
                      pattern="[a-z0-9._-]{3,36}"
                      value={bootUsername}
                      onChange={(e) => setBootUsername(e.target.value.toLowerCase())}
                      placeholder="e.g. arian_ceo"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password (min 8 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={bootPassword}
                      onChange={(e) => setBootPassword(e.target.value)}
                      placeholder="Choose strong password"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Bootstrap Setup Key (if required by organization policy)
                  </label>
                  <input
                    type="password"
                    value={bootKey}
                    onChange={(e) => setBootKey(e.target.value)}
                    placeholder="Enter organization setup key (optional if Main Admin signed in)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {authBusy
                    ? 'Creating Officer Account...'
                    : `Create ${loginRole === 'ceo' ? 'Level 1 CEO' : 'Level 2 Managing Partner'} & Sign In`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRoleSignIn} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      {loginRole === 'main_admin' ? 'Main Admin Email' : 'Officer Username'}
                    </label>
                    <input
                      type={loginRole === 'main_admin' ? 'email' : 'text'}
                      required
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      placeholder={loginRole === 'main_admin' ? 'Enter authorized Main Admin email' : 'Enter circle username'}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {authBusy
                    ? 'Verifying Credentials...'
                    : `Sign In as ${
                        loginRole === 'ceo'
                          ? 'Level 1 CEO'
                          : loginRole === 'managing_partner'
                          ? 'Level 2 Managing Partner'
                          : 'Level 3 Main Admin'
                      }`}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Authenticated Governance Workspace */
          <div className="space-y-5">
            {/* Role Permissions Banner + Navigation Tabs */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('workflow')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activeSubTab === 'workflow'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Approval Queue ({entries.length})</span>
                </button>

                {session.role === 'ceo' && (
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('submit')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                      activeSubTab === 'submit'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>New CEO Entry</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveSubTab('audit')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activeSubTab === 'audit'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Immutable Audit History ({auditFeed.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('officers')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activeSubTab === 'officers'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Circle Officers ({officers.length})</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-600">
                {session.role === 'ceo' && 'Authority: Submit entries & grant Level 1 CEO approval · Deletion blocked'}
                {session.role === 'managing_partner' &&
                  'Authority: Review CEO-approved entries & grant Level 2 approval only · Final approval & deletion blocked'}
                {session.role === 'main_admin' &&
                  'Authority: Exclusive Level 3 Final Approval · Provisions circle officers'}
              </div>
            </div>

            {actionBanner && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 ${
                  actionBanner.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                <span>{actionBanner.text}</span>
                <button
                  type="button"
                  onClick={() => setActionBanner(null)}
                  className="text-xs font-bold px-2 py-0.5 rounded hover:bg-black/5 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* TAB 1: WORKFLOW QUEUE */}
            {activeSubTab === 'workflow' && (
              <div className="space-y-4">
                {/* Filter & Search Bar */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', label: 'All Entries' },
                      { id: 'Pending', label: 'Pending' },
                      { id: 'CEO Approved', label: 'CEO Approved' },
                      { id: 'Managing Partner Approved', label: 'Managing Partner Approved' },
                      { id: 'Main Admin Final Approved', label: 'Main Admin Final Approved' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer whitespace-nowrap ${
                          statusFilter === tab.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full lg:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search Entry ID, title, or applicant..."
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Entries List */}
                {filteredEntries.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                    <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                      <Database className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      No entries found in {company.name} database
                    </h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Each circle maintains its own independent ledger. Entries submitted by this circle’s Level 1 CEO appear here for sequential 3-level approval.
                    </p>
                    {session.role === 'ceo' && (
                      <button
                        type="button"
                        onClick={() => setActiveSubTab('submit')}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <FilePlus2 className="w-4 h-4" />
                        <span>Create First Entry</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredEntries.map((entry) => {
                      const canCeoApprove = session.role === 'ceo' && entry.overallStatus === 'Pending' && !entry.ceoApproval;
                      const canMpApprove =
                        session.role === 'managing_partner' &&
                        entry.overallStatus === 'CEO Approved' &&
                        Boolean(entry.ceoApproval) &&
                        !entry.managingPartnerApproval;
                      const canMaApprove =
                        session.role === 'main_admin' &&
                        entry.overallStatus === 'Managing Partner Approved' &&
                        Boolean(entry.ceoApproval) &&
                        Boolean(entry.managingPartnerApproval) &&
                        !entry.mainAdminApproval;

                      const isBusy = busyEntryId === entry.entryId;

                      return (
                        <article
                          key={entry.entryId}
                          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                        >
                          {/* Top Row: ID, Metadata, Live Color-Coded Overall Status */}
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                                  {entry.entryId}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{entry.entryType}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  Submitted {formatGovernanceTimestamp(entry.createdAt)}
                                </span>
                              </div>
                              <h4 className="text-base font-bold text-slate-900">{entry.title}</h4>
                              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                                <span>
                                  Party: <strong className="text-slate-800">{entry.applicantName}</strong>
                                </span>
                                {entry.applicantMobile && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono tabular-nums">{entry.applicantMobile}</span>
                                  </>
                                )}
                                {entry.locationSummary && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{entry.locationSummary}</span>
                                  </>
                                )}
                                {entry.amountOrScope && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-slate-800">{entry.amountOrScope}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <span
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${getStatusSurfaceClasses(
                                  entry.overallStatus
                                )}`}
                              >
                                {entry.overallStatus === 'Main Admin Final Approved' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : entry.overallStatus === 'Pending' ? (
                                  <Clock className="w-3.5 h-3.5" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5" />
                                )}
                                <span>{entry.overallStatus}</span>
                              </span>
                            </div>
                          </div>

                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {entry.description}
                          </p>

                          {/* Optional Remarks Input when user has an available approval action */}
                          {(canCeoApprove || canMpApprove || canMaApprove) && (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                              <input
                                type="text"
                                value={remarksByEntry[entry.entryId] || ''}
                                onChange={(e) =>
                                  setRemarksByEntry((prev) => ({
                                    ...prev,
                                    [entry.entryId]: e.target.value
                                  }))
                                }
                                placeholder={`Add official ${
                                  canCeoApprove
                                    ? 'Level 1 CEO'
                                    : canMpApprove
                                    ? 'Level 2 Managing Partner'
                                    : 'Level 3 Main Admin Final'
                                } approval remarks (optional)...`}
                                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          )}

                          {/* Three-Level Automatic Stage Matrix */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {/* LEVEL 1: CEO */}
                            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 flex flex-col justify-between gap-3">
                              <div className="space-y-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Level 1 · CEO Review
                                </div>
                                {entry.ceoApproval ? (
                                  <div className="text-xs text-slate-700 space-y-0.5">
                                    <div className="font-semibold text-emerald-800">
                                      Approved by {entry.ceoApproval.approverName}
                                    </div>
                                    <div className="text-[11px] text-slate-500 tabular-nums">
                                      ID: {entry.ceoApproval.approverId} ·{' '}
                                      {formatGovernanceTimestamp(entry.ceoApproval.approvedAt)}
                                    </div>
                                    {entry.ceoApproval.remarks && (
                                      <div className="text-[11px] text-slate-600">
                                        Note: {entry.ceoApproval.remarks}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-xs text-slate-600">
                                    Awaiting Level 1 review &amp; forwarding to Managing Partner.
                                  </div>
                                )}
                              </div>

                              {entry.ceoApproval ? (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${getStatusButtonClasses(
                                    'CEO Approved'
                                  )} opacity-95 cursor-not-allowed`}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>CEO Approved</span>
                                </button>
                              ) : canCeoApprove ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleApproveStage(entry.entryId, 'approve-ceo')}
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${getStatusButtonClasses(
                                    'Pending'
                                  )}`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{isBusy ? 'Approving...' : 'Pending · Approve (CEO)'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${getStatusButtonClasses(
                                    'Pending'
                                  )} opacity-85 cursor-not-allowed`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>Pending CEO Approval</span>
                                </button>
                              )}
                            </div>

                            {/* LEVEL 2: MANAGING PARTNER */}
                            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 flex flex-col justify-between gap-3">
                              <div className="space-y-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Level 2 · Managing Partner
                                </div>
                                {entry.managingPartnerApproval ? (
                                  <div className="text-xs text-slate-700 space-y-0.5">
                                    <div className="font-semibold text-emerald-800">
                                      Approved by {entry.managingPartnerApproval.approverName}
                                    </div>
                                    <div className="text-[11px] text-slate-500 tabular-nums">
                                      ID: {entry.managingPartnerApproval.approverId} ·{' '}
                                      {formatGovernanceTimestamp(entry.managingPartnerApproval.approvedAt)}
                                    </div>
                                    {entry.managingPartnerApproval.remarks && (
                                      <div className="text-[11px] text-slate-600">
                                        Note: {entry.managingPartnerApproval.remarks}
                                      </div>
                                    )}
                                  </div>
                                ) : entry.ceoApproval ? (
                                  <div className="text-xs text-slate-600">
                                    Forwarded from CEO. Second-level approval only (forwards to Main Admin).
                                  </div>
                                ) : (
                                  <div className="text-xs text-slate-500">
                                    Locked until Level 1 CEO completes approval.
                                  </div>
                                )}
                              </div>

                              {entry.managingPartnerApproval ? (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${getStatusButtonClasses(
                                    'Managing Partner Approved'
                                  )} opacity-95 cursor-not-allowed`}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Managing Partner Approved</span>
                                </button>
                              ) : canMpApprove ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleApproveStage(entry.entryId, 'approve-managing-partner')}
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${getStatusButtonClasses(
                                    'Pending'
                                  )}`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{isBusy ? 'Approving...' : 'Pending · Approve (MP)'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                                    entry.ceoApproval
                                      ? `${getStatusButtonClasses('Pending')} opacity-85`
                                      : 'bg-slate-200 text-slate-600 border border-slate-300'
                                  } cursor-not-allowed`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>
                                    {entry.ceoApproval ? 'Pending Managing Partner' : 'Awaiting Level 1'}
                                  </span>
                                </button>
                              )}
                            </div>

                            {/* LEVEL 3: MAIN ADMIN FINAL APPROVAL */}
                            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 flex flex-col justify-between gap-3">
                              <div className="space-y-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Level 3 · Main Admin Final Authority
                                </div>
                                {entry.mainAdminApproval ? (
                                  <div className="text-xs text-slate-700 space-y-0.5">
                                    <div className="font-semibold text-blue-800">
                                      Final Approved by {entry.mainAdminApproval.approverName}
                                    </div>
                                    <div className="text-[11px] text-slate-500 tabular-nums">
                                      ID: {entry.mainAdminApproval.approverId} ·{' '}
                                      {formatGovernanceTimestamp(entry.mainAdminApproval.approvedAt)}
                                    </div>
                                    {entry.mainAdminApproval.remarks && (
                                      <div className="text-[11px] text-slate-600">
                                        Note: {entry.mainAdminApproval.remarks}
                                      </div>
                                    )}
                                  </div>
                                ) : entry.managingPartnerApproval ? (
                                  <div className="text-xs text-slate-600">
                                    CEO &amp; Managing Partner stages verified. Exclusive Main Admin Final Approval required to unlock execution.
                                  </div>
                                ) : (
                                  <div className="text-xs text-slate-500">
                                    Locked until Level 1 CEO and Level 2 Managing Partner approve.
                                  </div>
                                )}
                              </div>

                              {entry.mainAdminApproval ? (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${getStatusButtonClasses(
                                    'Main Admin Final Approved'
                                  )} cursor-not-allowed`}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Main Admin Final Approved</span>
                                </button>
                              ) : canMaApprove ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleApproveStage(entry.entryId, 'approve-main-admin')}
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${getStatusButtonClasses(
                                    'Pending'
                                  )}`}
                                >
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{isBusy ? 'Finalizing...' : 'Pending · Grant Final Approval'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                                    entry.managingPartnerApproval
                                      ? `${getStatusButtonClasses('Pending')} opacity-85`
                                      : 'bg-slate-200 text-slate-600 border border-slate-300'
                                  } cursor-not-allowed`}
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>
                                    {entry.managingPartnerApproval ? 'Pending Main Admin' : 'Awaiting Level 1 & 2'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Operational Execution Gate Footer */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                            <div className="text-slate-600">
                              Operational Status:{' '}
                              {entry.operationalActive && entry.overallStatus === 'Main Admin Final Approved' ? (
                                <strong className="text-blue-700">
                                  Active &amp; Authorized (Level 3 Main Admin Final Approval Verified)
                                </strong>
                              ) : (
                                <strong className="text-orange-700">
                                  Locked — Publication, Activation &amp; Execution blocked until Main Admin Final Approval
                                </strong>
                              )}
                            </div>

                            {entry.overallStatus === 'Main Admin Final Approved' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleVerifyExecution(entry.entryId)}
                                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>Verify Operational Execution</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: LEVEL 1 CEO ENTRY CREATION */}
            {activeSubTab === 'submit' && session.role === 'ceo' && (
              <form
                onSubmit={handleCreateEntry}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-3xl"
              >
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    Submit New Entry to {company.name} Database (Level 1 CEO)
                  </h3>
                  <p className="text-xs text-slate-600">
                    New records are saved exclusively inside <span className="font-mono">{company.id}.db</span> with initial status{' '}
                    <strong className="text-orange-700">Pending (Orange)</strong>. Execution remains locked until all 3 approval stages complete.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Entry Title</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={160}
                      value={entryTitle}
                      onChange={(e) => setEntryTitle(e.target.value)}
                      placeholder="e.g. District Unit Franchise Onboarding Proposal"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Entry Category</label>
                    <select
                      value={entryType}
                      onChange={(e) => setEntryType(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Operational Proposal">Operational Proposal</option>
                      <option value="Partner Onboarding">Partner Onboarding</option>
                      <option value="Unit Launch Request">Unit Launch Request</option>
                      <option value="Vendor / Supply Allocation">Vendor / Supply Allocation</option>
                      <option value="Financial / Budget Approval">Financial / Budget Approval</option>
                      <option value="Special Project Request">Special Project Request</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Applicant / Partner / Party Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Full legal name or unit name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Mobile (Optional, 10 digits)
                    </label>
                    <input
                      type="tel"
                      pattern="[6-9][0-9]{9}"
                      value={applicantMobile}
                      onChange={(e) => setApplicantMobile(e.target.value)}
                      placeholder="10-digit Indian mobile"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Location / Constituency</label>
                    <input
                      type="text"
                      value={locationSummary}
                      onChange={(e) => setLocationSummary(e.target.value)}
                      placeholder="e.g. Visakhapatnam, Andhra Pradesh"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Scope / Valuation Summary</label>
                    <input
                      type="text"
                      value={amountOrScope}
                      onChange={(e) => setAmountOrScope(e.target.value)}
                      placeholder="e.g. Rs. 4,50,000 Initial Unit Allocation / 1 Mandal Center"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Detailed Justification &amp; Notes</label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={3000}
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter complete verification details for Level 1 CEO, Level 2 Managing Partner, and Level 3 Main Admin review..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submittingEntry}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {submittingEntry ? 'Submitting Entry...' : 'Submit Entry (Pending Status)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('workflow')}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: IMMUTABLE AUDIT HISTORY */}
            {activeSubTab === 'audit' && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Immutable Approval Audit Ledger ({company.name})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Append-only database log recording every submission, approval stage, security block, and timestamp.
                    </p>
                  </div>
                </div>

                {auditFeed.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">No audit records logged yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                          <th className="py-2.5 px-4 font-semibold">Entry ID</th>
                          <th className="py-2.5 px-4 font-semibold">Stage &amp; Action</th>
                          <th className="py-2.5 px-4 font-semibold">Transition</th>
                          <th className="py-2.5 px-4 font-semibold">Actor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {auditFeed.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap tabular-nums">
                              {formatGovernanceTimestamp(log.timestamp)}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                              {log.entryId || 'SYSTEM'}
                            </td>
                            <td className="py-2.5 px-4 text-slate-900">
                              <div className="font-medium">{log.action}</div>
                              {log.remarks && <div className="text-[11px] text-slate-500">{log.remarks}</div>}
                            </td>
                            <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                              {log.fromStatus || log.toStatus
                                ? `${log.fromStatus || '—'} → ${log.toStatus || '—'}`
                                : log.stage}
                            </td>
                            <td className="py-2.5 px-4 text-slate-700">
                              <div className="font-medium">{log.actorName}</div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                {log.actorRole} · {log.actorId}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: CIRCLE OFFICERS & MAIN ADMIN PROVISIONING */}
            {activeSubTab === 'officers' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Authorized Officers in {company.name}
                  </h3>
                  {officers.length === 0 ? (
                    <p className="text-xs text-slate-500">No circle officers provisioned yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {officers.map((off) => (
                        <div key={off.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <div className="font-semibold text-slate-900">{off.fullName}</div>
                            <div className="text-slate-600">
                              {off.role === 'ceo' ? 'Level 1 · CEO' : 'Level 2 · Managing Partner'} ·{' '}
                              {off.designation}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              ID: {off.id}
                              {off.username ? ` · Username: ${off.username}` : ''}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              off.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {off.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {session.role === 'main_admin' && (
                  <form
                    onSubmit={handleProvisionOfficer}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                  >
                    <h3 className="text-sm font-bold text-slate-900">
                      Provision Circle Officer (Main Admin Only)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                        <select
                          value={newOffRole}
                          onChange={(e) => setNewOffRole(e.target.value as 'ceo' | 'managing_partner')}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="ceo">Level 1 · CEO</option>
                          <option value="managing_partner">Level 2 · Managing Partner</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={newOffName}
                          onChange={(e) => setNewOffName(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
                        <input
                          type="text"
                          value={newOffDesig}
                          onChange={(e) => setNewOffDesig(e.target.value)}
                          placeholder="e.g. Circle CEO"
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                        <input
                          type="text"
                          required
                          pattern="[a-z0-9._-]{3,36}"
                          value={newOffUser}
                          onChange={(e) => setNewOffUser(e.target.value.toLowerCase())}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Password (min 8 chars)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={newOffPass}
                          onChange={(e) => setNewOffPass(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={creatingOfficer}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {creatingOfficer ? 'Saving Officer...' : 'Create Officer Inside Circle DB'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
