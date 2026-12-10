import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RegionalAdminPermissions, useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';
import {
  ShieldCheck,
  MessageCircle,
  MapPin,
  Lock,
  KeyRound,
  LogOut,
  RefreshCw,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  Building2,
  Users,
  Copy,
  Check,
  Eye,
  FileText,
  Ban,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { AdminGalleryManager } from '../admin/AdminGalleryManager';

interface RegionalPortalViewProps {
  initialClaimToken?: string | null;
  onClaimTokenConsumed?: () => void;
}

interface WhatsAppScopedDashboard {
  adminScope: {
    role: 'main_admin' | 'state_admin' | 'district_admin';
    displayName: string;
    assignedState: string | null;
    assignedDistrict: string | null;
    canEditGlobalSettings: boolean;
    permissions?: RegionalAdminPermissions;
  };
  apiStatus: {
    readyForLiveSend: boolean;
    verificationStatus: string;
    verificationNote: string;
  };
  consentStats: {
    total_records: number;
    opted_in_count: number;
    opted_out_count: number;
  };
  geoRules: Array<{
    geo_key: string;
    level: 'state' | 'district' | 'mandal' | 'village';
    state: string;
    district: string;
    mandal: string;
    village: string;
    notifications_enabled: number;
    custom_note: string;
    updated_by: string;
    updated_at: string;
  }>;
  geoBreakdown: Array<{
    state: string;
    district: string;
    mandal: string;
    village: string;
    total_count: number;
    dispatched_count: number;
    config_required_count: number;
    blocked_count: number;
    opted_out_count: number;
    failed_count: number;
  }>;
  logs: Array<{
    id: string;
    application_id: string;
    applicant_name: string;
    maskedPhone: string;
    event_type: string;
    status_label: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    delivery_status: string;
    provider_response: string;
    attempts: number;
    triggered_by: string;
    created_at: string;
  }>;
}

interface RegionalOverviewData {
  account: {
    role: 'main_admin' | 'state_admin' | 'district_admin';
    displayName: string;
    username: string | null;
    assignedState: string | null;
    assignedDistrict: string | null;
    linkedStateAdminName: string | null;
    expiresAt: string | null;
  };
  permissions: RegionalAdminPermissions;
  restrictedCapabilities: {
    canChangePassword: false;
    canUseForgotPassword: false;
    canCreateAccounts: false;
    canManageCredentials: false;
    canResetPasswords: false;
    canBlockOrRevokeSessions: false;
  };
  metrics: {
    totalApplications: number;
    approvedApplications: number;
    pendingApplications: number;
    linkedDistrictAdminsCount: number;
  };
  managedDistrictAdmins: Array<{
    id: string;
    username: string;
    displayName: string;
    assignedDistrict: string;
    status: string;
  }>;
  districtSummary: Array<{
    state: string;
    district: string;
    total_applications: number;
    approved_count: number;
    pending_count: number;
  }>;
  recentRegionalLogs: Array<{
    timestamp: string;
    actor: string;
    entry: string;
  }>;
}

interface ScopedApplicationItem {
  id: string;
  refNo: string;
  companyId: string;
  companyName: string;
  categoryLabel: string;
  applicantName: string;
  maskedMobile: string;
  maskedEmail: string;
  state: string;
  district: string;
  taluka: string;
  village: string;
  status: string;
  workflowStatus: string;
  submittedAt: string;
  regionalVerification: {
    status: string;
    note: string;
    verifiedBy: string;
    verifiedByRole: string;
    jurisdiction: string;
    verifiedAt: string;
  } | null;
}

function isForbiddenResponse(resp: Response, body: any): boolean {
  return resp.status === 403 || (resp.status === 422 && body?.httpStatus === 403);
}

const DEFAULT_PERMS: RegionalAdminPermissions = {
  canViewRegionalWhatsApp: true,
  canManageGeoRules: true,
  canSendRegionalBroadcast: true,
  canDispatchRegionalAlerts: true,
  canRetryWhatsAppLogs: true,
  canViewScopedApplications: true,
  canVerifyJurisdictionRecords: true,
  canViewJurisdictionReports: true
};

export const RegionalPortalView: React.FC<RegionalPortalViewProps> = ({
  initialClaimToken,
  onClaimTokenConsumed
}) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminUsername,
    adminServerRole,
    adminAssignedState,
    adminAssignedDistrict,
    adminSessionExpiresAt,
    adminPermissions,
    setMainAdminServerSession,
    logoutAdmin,
    allStatesData
  } = useApp();

  // Unauthenticated tabs: Sign-In OR One-Time Credential Claim
  const [gateTab, setGateTab] = useState<'login' | 'claim'>(
    initialClaimToken ? 'claim' : 'login'
  );
  const [loginRole, setLoginRole] = useState<'state_admin' | 'district_admin'>('state_admin');
  const [authState, setAuthState] = useState('Andhra Pradesh');
  const [authDistrict, setAuthDistrict] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // One-Time Credential Claim state (strictly React memory)
  const [claimTokenInput, setClaimTokenInput] = useState(initialClaimToken || '');
  const [claimUsernameCheck, setClaimUsernameCheck] = useState('');
  const [claimStatusInfo, setClaimStatusInfo] = useState<{
    valid: boolean;
    status: string;
    deliveryType?: string;
    role?: string;
    assignedState?: string;
    assignedDistrict?: string;
    expiresAt?: string;
    error?: string;
  } | null>(null);
  const [claimedCredentials, setClaimedCredentials] = useState<{
    username: string;
    password: string;
    role: string;
    displayName: string;
    assignedState: string;
    assignedDistrict: string;
  } | null>(null);
  const [claimBusy, setClaimBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Authenticated two-panel workspace state
  const [mobilePanelMode, setMobilePanelMode] = useState<'split' | 'whatsapp' | 'admin'>('split');
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);

  // LEFT Panel (WhatsApp)
  const [waDashboard, setWaDashboard] = useState<WhatsAppScopedDashboard | null>(null);
  const [waForbiddenMsg, setWaForbiddenMsg] = useState<string | null>(null);
  const [geoRuleLevel, setGeoRuleLevel] = useState<'state' | 'district' | 'mandal' | 'village'>(
    'district'
  );
  const [geoRuleDistrict, setGeoRuleDistrict] = useState('');
  const [geoRuleMandal, setGeoRuleMandal] = useState('');
  const [geoRuleVillage, setGeoRuleVillage] = useState('');
  const [geoRuleEnabled, setGeoRuleEnabled] = useState(true);
  const [geoRuleNote, setGeoRuleNote] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);
  const [broadcastLabel, setBroadcastLabel] = useState('Official Circle Status Update');
  const [broadcastNote, setBroadcastNote] = useState('');
  const [broadcastBusy, setBroadcastBusy] = useState(false);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  // RIGHT Panel (State / District Admin)
  const [overview, setOverview] = useState<RegionalOverviewData | null>(null);
  const [applications, setApplications] = useState<ScopedApplicationItem[]>([]);
  const [appsForbiddenMsg, setAppsForbiddenMsg] = useState<string | null>(null);
  const [verifyingAppId, setVerifyingAppId] = useState<string | null>(null);
  const [verifyStatusInput, setVerifyStatusInput] = useState<
    'Field Verified' | 'Needs Clarification' | 'Escalated to Super Main Admin'
  >('Field Verified');
  const [verifyNoteInput, setVerifyNoteInput] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);

  useEffect(() => {
    if (!showGalleryModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGalleryModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGalleryModal]);

  const authDistrictSuggestions = useMemo(() => {
    const st = allStatesData.find((s) => s.name === authState);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts?.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [allStatesData, authState]);

  const checkClaimTokenStatus = useCallback(async (tokenToCheck: string) => {
    const clean = tokenToCheck.trim();
    if (!clean) {
      setClaimStatusInfo(null);
      return;
    }
    setClaimBusy(true);
    setAuthError(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/regional-credentials/status/${encodeURIComponent(clean)}`)
      );
      const body = await readJsonResponse(resp, 'Unable to check credential token status.');
      setClaimStatusInfo(body);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not verify one-time token status.');
    } finally {
      setClaimBusy(false);
    }
  }, []);

  useEffect(() => {
    if (initialClaimToken) {
      setGateTab('claim');
      setClaimTokenInput(initialClaimToken);
      setClaimedCredentials(null);
      void checkClaimTokenStatus(initialClaimToken);
      onClaimTokenConsumed?.();
    }
  }, [initialClaimToken, checkClaimTokenStatus, onClaimTokenConsumed]);

  const effectiveRole = overview?.account.role || adminServerRole || 'state_admin';
  const effectiveState =
    overview?.account.assignedState || adminAssignedState || waDashboard?.adminScope.assignedState || '';
  const effectiveDistrict =
    overview?.account.assignedDistrict ||
    adminAssignedDistrict ||
    waDashboard?.adminScope.assignedDistrict ||
    '';
  const effectivePerms = overview?.permissions || adminPermissions || DEFAULT_PERMS;

  const districtSuggestionsInScope = useMemo(() => {
    const st = allStatesData.find((s) => s.name === effectiveState);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts?.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [allStatesData, effectiveState]);

  useEffect(() => {
    if (effectiveRole === 'district_admin' && effectiveDistrict) {
      setGeoRuleDistrict(effectiveDistrict);
      if (geoRuleLevel === 'state') {
        setGeoRuleLevel('district');
      }
    } else if (effectiveRole === 'state_admin' && geoRuleLevel === 'state') {
      setGeoRuleLevel('district');
    }
  }, [effectiveRole, effectiveDistrict, geoRuleLevel]);

  const handleSessionRevoked = useCallback(
    (reason?: string) => {
      setMainAdminServerSession(null);
      setWaDashboard(null);
      setOverview(null);
      setApplications([]);
      setAuthError(
        reason ||
          'Session revoked or expired. Access has been terminated immediately by the server.'
      );
    },
    [setMainAdminServerSession]
  );

  const loadPortalData = useCallback(async () => {
    if (!mainAdminServerToken) return;
    setLoadingPortal(true);
    setPortalError(null);
    setWaForbiddenMsg(null);
    setAppsForbiddenMsg(null);

    try {
      // 1. Load RIGHT panel overview
      const overviewResp = await fetch(apiUrl('/api/regional-portal/overview'), {
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const overviewBody = await readJsonResponse(
        overviewResp,
        'Failed to load Regional Admin overview.'
      );
      if (overviewResp.status === 401) {
        handleSessionRevoked(overviewBody.error);
        return;
      }
      if (!overviewResp.ok) {
        throw new Error(overviewBody.error || 'Failed to load Regional Admin overview.');
      }
      setOverview(overviewBody);

      // 2. Load RIGHT panel scoped applications (only if allowed; still verifies server enforcement)
      if (overviewBody.permissions?.canViewScopedApplications) {
        const appsResp = await fetch(apiUrl('/api/regional-portal/applications'), {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        });
        const appsBody = await readJsonResponse(
          appsResp,
          'Failed to load scoped partner applications.'
        );
        if (appsResp.status === 401) {
          handleSessionRevoked(appsBody.error);
          return;
        }
        if (isForbiddenResponse(appsResp, appsBody)) {
          setAppsForbiddenMsg(appsBody.error || 'Scoped application viewing is disabled.');
          setApplications([]);
        } else if (appsResp.ok) {
          setApplications(Array.isArray(appsBody.applications) ? appsBody.applications : []);
        }
      } else {
        setApplications([]);
        setAppsForbiddenMsg(
          'Your account does not currently have permission to view scoped applications (canViewScopedApplications disabled).'
        );
      }

      // 3. Load LEFT panel WhatsApp dashboard (server enforces jurisdiction + canViewRegionalWhatsApp)
      const waParams = new URLSearchParams();
      if (overviewBody.account?.assignedState) {
        waParams.set('state', overviewBody.account.assignedState);
      }
      if (
        overviewBody.account?.role === 'district_admin' &&
        overviewBody.account?.assignedDistrict
      ) {
        waParams.set('district', overviewBody.account.assignedDistrict);
      }

      const waResp = await fetch(
        apiUrl(`/api/whatsapp/admin/dashboard?${waParams.toString()}`),
        {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        }
      );
      const waBody = await readJsonResponse(
        waResp,
        'Failed to load Regional WhatsApp Notifications Portal.'
      );
      if (waResp.status === 401) {
        handleSessionRevoked(waBody.error);
        return;
      }
      if (isForbiddenResponse(waResp, waBody)) {
        setWaDashboard(null);
        setWaForbiddenMsg(
          waBody.error ||
            'Regional WhatsApp Notifications access is disabled for your account.'
        );
      } else if (!waResp.ok) {
        setWaDashboard(null);
        setWaForbiddenMsg(waBody.error || 'Unable to load Regional WhatsApp notifications.');
      } else {
        setWaDashboard(waBody);
      }
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Unable to load Regional Portal data.');
    } finally {
      setLoadingPortal(false);
    }
  }, [mainAdminServerToken, handleSessionRevoked]);

  useEffect(() => {
    if (mainAdminServerToken) {
      void loadPortalData();
    }
  }, [mainAdminServerToken, loadPortalData]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore clipboard errors cleanly
    }
  };

  const handleRegionalSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setAuthBusy(true);
    try {
      const payload = {
        role: loginRole,
        username: authUsername.trim().toLowerCase(),
        password: authPassword,
        assignedState: authState,
        assignedDistrict: loginRole === 'district_admin' ? authDistrict.trim() : ''
      };

      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await readJsonResponse(resp, 'Regional Admin authentication failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Regional Admin authentication failed.');
      }

      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName,
        username: body.username || authUsername.trim().toLowerCase(),
        role: body.role || loginRole,
        assignedState: body.assignedState || null,
        assignedDistrict: body.assignedDistrict || null,
        expiresAt: body.expiresAt || null,
        mfaEnabled: Boolean(body.mfaEnabled),
        permissions: body.permissions || null
      });
      setAuthPassword('');
      setClaimedCredentials(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleClaimOneTimeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setClaimBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/regional-credentials/claim'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimToken: claimTokenInput.trim(),
          username: claimUsernameCheck.trim().toLowerCase() || undefined
        })
      });
      const body = await readJsonResponse(resp, 'Unable to claim one-time credentials.');
      if (!resp.ok) {
        throw new Error(body.error || 'Unable to claim one-time credentials.');
      }
      setClaimedCredentials(body.credentials);
      setClaimStatusInfo({ valid: false, status: 'claimed' });
      setAuthNotice(
        body.securityNotice ||
          'Credentials revealed once and immediately wiped from the server.'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to claim credentials.');
    } finally {
      setClaimBusy(false);
    }
  };

  const handleSaveGeoRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken || !effectiveState) return;
    setGeoBusy(true);
    setPortalError(null);
    setPortalNotice(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/geo-rule'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          level: geoRuleLevel,
          state: effectiveState,
          district: effectiveRole === 'district_admin' ? effectiveDistrict : geoRuleDistrict.trim(),
          mandal: geoRuleMandal.trim(),
          village: geoRuleVillage.trim(),
          notificationsEnabled: geoRuleEnabled,
          customNote: geoRuleNote.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Failed to save regional WhatsApp rule.');
      if (resp.status === 401) {
        handleSessionRevoked(body.error);
        return;
      }
      if (!resp.ok) throw new Error(body.error || 'Failed to save regional WhatsApp rule.');
      setPortalNotice(
        `Saved geo rule (${body.geoKey}): ${body.notificationsEnabled ? 'Enabled' : 'Paused'}.`
      );
      setGeoRuleNote('');
      await loadPortalData();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Could not save geo rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleToggleRule = async (
    rule: WhatsAppScopedDashboard['geoRules'][number]
  ) => {
    if (!mainAdminServerToken) return;
    setGeoBusy(true);
    setPortalError(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/geo-rule'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          level: rule.level,
          state: rule.state,
          district: rule.district,
          mandal: rule.mandal,
          village: rule.village,
          notificationsEnabled: rule.notifications_enabled !== 1,
          customNote: rule.custom_note
        })
      });
      const body = await readJsonResponse(resp, 'Failed to toggle geo rule.');
      if (resp.status === 401) {
        handleSessionRevoked(body.error);
        return;
      }
      if (!resp.ok) throw new Error(body.error || 'Failed to toggle geo rule.');
      setPortalNotice(`Updated regional WhatsApp rule: ${rule.geo_key}.`);
      await loadPortalData();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Could not toggle rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleRegionalBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken || !effectiveState) return;
    setBroadcastBusy(true);
    setPortalError(null);
    setPortalNotice(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/broadcast-geo'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          state: effectiveState,
          district: effectiveRole === 'district_admin' ? effectiveDistrict : geoRuleDistrict.trim(),
          mandal: geoRuleMandal.trim(),
          village: geoRuleVillage.trim(),
          statusLabel: broadcastLabel.trim() || 'Official Circle Status Update',
          note: broadcastNote.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Regional broadcast failed.');
      if (resp.status === 401) {
        handleSessionRevoked(body.error);
        return;
      }
      if (!resp.ok) throw new Error(body.error || 'Regional broadcast failed.');
      setPortalNotice(
        `Broadcast dispatched for ${body.targetedCount} consented recipient(s) within ${effectiveState}${
          effectiveDistrict ? ` (${effectiveDistrict})` : ''
        }.`
      );
      setBroadcastNote('');
      await loadPortalData();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Broadcast failed.');
    } finally {
      setBroadcastBusy(false);
    }
  };

  const handleRetryLog = async (logId: string) => {
    if (!mainAdminServerToken) return;
    setRetryingLogId(logId);
    setPortalError(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/whatsapp/admin/retry/${encodeURIComponent(logId)}`),
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        }
      );
      const body = await readJsonResponse(resp, 'Retry failed.');
      if (resp.status === 401) {
        handleSessionRevoked(body.error);
        return;
      }
      if (!resp.ok) throw new Error(body.error || 'Retry failed.');
      setPortalNotice(`Retry processed (${logId}): ${body.deliveryStatus}.`);
      await loadPortalData();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Retry failed.');
    } finally {
      setRetryingLogId(null);
    }
  };

  const handleSubmitFieldVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken || !verifyingAppId) return;
    setVerifyBusy(true);
    setPortalError(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/regional-portal/applications/${encodeURIComponent(verifyingAppId)}/verify`),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({
            verificationStatus: verifyStatusInput,
            note: verifyNoteInput.trim()
          })
        }
      );
      const body = await readJsonResponse(resp, 'Could not record regional verification.');
      if (resp.status === 401) {
        handleSessionRevoked(body.error);
        return;
      }
      if (!resp.ok) throw new Error(body.error || 'Could not record regional verification.');
      setPortalNotice(
        `Recorded "${verifyStatusInput}" for application ${verifyingAppId}.`
      );
      setVerifyingAppId(null);
      setVerifyNoteInput('');
      await loadPortalData();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifyBusy(false);
    }
  };

  // ===========================================================================
  // UNAUTHENTICATED VIEW: LOGIN OR ONE-TIME CREDENTIAL CLAIM
  // ===========================================================================
  if (!mainAdminServerToken) {
    return (
      <div className="max-w-3xl mx-auto py-4 sm:py-6 space-y-5 text-slate-900">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-slate-950 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-700 rounded-xl shrink-0">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base">
                  State &amp; District Regional Portal Authentication
                </h3>
                <p className="text-[11px] text-slate-400">
                  Credentials provisioned strictly by Super Main Admin · Individual Username &amp;
                  Password required
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-5 text-xs">
            {/* Gate Tab Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setGateTab('login');
                  setAuthError(null);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-lg font-bold transition cursor-pointer ${
                  gateTab === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Regional Admin Sign-In
              </button>
              <button
                type="button"
                onClick={() => {
                  setGateTab('claim');
                  setAuthError(null);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-lg font-bold transition cursor-pointer ${
                  gateTab === 'claim'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Claim 1-Time Credentials
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{authNotice}</span>
              </div>
            )}

            {gateTab === 'login' ? (
              <form onSubmit={handleRegionalSignIn} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole('state_admin');
                      setAuthDistrict('');
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl font-bold border transition cursor-pointer ${
                      loginRole === 'state_admin'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    State / UT Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginRole('district_admin')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl font-bold border transition cursor-pointer ${
                      loginRole === 'district_admin'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    District Admin
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Assigned State / UT *
                    </label>
                    <select
                      value={authState}
                      onChange={(e) => {
                        setAuthState(e.target.value);
                        setAuthDistrict('');
                      }}
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                    >
                      {allStatesData.map((s) => (
                        <option key={s.code} value={s.name}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {loginRole === 'district_admin' && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Assigned District *
                      </label>
                      <input
                        type="text"
                        required
                        list="regional-portal-auth-districts"
                        value={authDistrict}
                        onChange={(e) => setAuthDistrict(e.target.value)}
                        placeholder="Select or type District"
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                      <datalist id="regional-portal-auth-districts">
                        {authDistrictSuggestions.map((d) => (
                          <option key={d} value={d} />
                        ))}
                      </datalist>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Assigned Username *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      placeholder="e.g. ap.state.admin"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Enter assigned password"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[44px] py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {authBusy
                    ? 'Verifying Credentials & Jurisdiction...'
                    : `Sign In to Two-Panel Regional Portal (${authState})`}
                </button>

                {/* Explicit non-self-service governance notice (No forgot-password or change-password) */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2 text-[11px] text-slate-600">
                  <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <strong>Credential Governance Notice:</strong> Password changes, forgot-password
                    recovery, account creation, and session unlocks are strictly restricted to the{' '}
                    <strong>Super Main Admin</strong>. If your password needs reset or your account
                    is blocked, contact Super Main Admin for a new one-time credential handoff link.
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <form onSubmit={handleClaimOneTimeCredentials} className="space-y-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      One-Time Credential Token *
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        required
                        value={claimTokenInput}
                        onChange={(e) => setClaimTokenInput(e.target.value)}
                        placeholder="Paste token (RCD-...)"
                        className="flex-1 min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                      <button
                        type="button"
                        disabled={claimBusy || !claimTokenInput.trim()}
                        onClick={() => void checkClaimTokenStatus(claimTokenInput)}
                        className="min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl cursor-pointer disabled:opacity-60"
                      >
                        Verify Link
                      </button>
                    </div>
                  </div>

                  {claimStatusInfo && (
                    <div
                      className={`p-3 rounded-xl border text-[11px] ${
                        claimStatusInfo.valid
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {claimStatusInfo.valid ? (
                        <div className="space-y-0.5">
                          <div className="font-bold">
                            Valid Unclaimed 1-Time Delivery ({claimStatusInfo.deliveryType})
                          </div>
                          <div>
                            Role: <strong>{claimStatusInfo.role}</strong> · Jurisdiction:{' '}
                            <strong>
                              {[claimStatusInfo.assignedDistrict, claimStatusInfo.assignedState]
                                .filter(Boolean)
                                .join(', ')}
                            </strong>
                          </div>
                        </div>
                      ) : (
                        <div>{claimStatusInfo.error || `Token status: ${claimStatusInfo.status}`}</div>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Expected Username (Optional verification)
                    </label>
                    <input
                      type="text"
                      value={claimUsernameCheck}
                      onChange={(e) => setClaimUsernameCheck(e.target.value)}
                      placeholder="Optional username confirmation"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={claimBusy || !claimTokenInput.trim()}
                    className="w-full min-h-[44px] py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    {claimBusy
                      ? 'Decrypting One-Time Payload...'
                      : 'Reveal Credentials Once (Self-Destructs Immediately)'}
                  </button>
                </form>

                {claimedCredentials && (
                  <div className="p-4 bg-emerald-50 border-2 border-emerald-600 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                      <KeyRound className="w-4 h-4" />
                      <span>One-Time Credentials Claimed — Copy Before Closing</span>
                    </div>
                    <p className="text-[11px] text-emerald-900">
                      This payload has been permanently wiped from the database. Save these
                      credentials securely now.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white p-3 rounded-xl border border-emerald-200">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">
                          Username
                        </span>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {claimedCredentials.username}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy('claimUser', claimedCredentials.username)
                            }
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                            aria-label="Copy username"
                          >
                            {copiedKey === 'claimUser' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-emerald-200">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">
                          Temporary Assigned Password
                        </span>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="font-mono font-bold text-sm text-slate-900 break-all">
                            {claimedCredentials.password}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy('claimPwd', claimedCredentials.password)
                            }
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer shrink-0"
                            aria-label="Copy password"
                          >
                            {copiedKey === 'claimPwd' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginRole(
                          claimedCredentials.role === 'district_admin'
                            ? 'district_admin'
                            : 'state_admin'
                        );
                        setAuthState(claimedCredentials.assignedState || 'Andhra Pradesh');
                        setAuthDistrict(claimedCredentials.assignedDistrict || '');
                        setAuthUsername(claimedCredentials.username);
                        setAuthPassword(claimedCredentials.password);
                        setClaimedCredentials(null);
                        setGateTab('login');
                      }}
                      className="w-full min-h-[42px] py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl cursor-pointer"
                    >
                      Pre-Fill Sign-In Form &amp; Clear One-Time View
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // AUTHENTICATED VIEW: RESPONSIVE TWO-PANEL REGIONAL PORTAL
  // LEFT: REGIONAL WHATSAPP NOTIFICATIONS PORTAL
  // RIGHT: STATE / DISTRICT ADMIN PORTAL
  // ===========================================================================
  const isStateAdmin = effectiveRole === 'state_admin';
  const isDistrictAdmin = effectiveRole === 'district_admin';

  return (
    <div className="space-y-5 text-slate-900">
      {/* Top Identity, Jurisdiction & Panel Switcher Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
              <h3 className="font-bold text-base text-slate-900">
                {overview?.account.displayName || mainAdminServerName}
              </h3>
              {(overview?.account.username || adminUsername) && (
                <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                  @{overview?.account.username || adminUsername}
                </span>
              )}
              <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded bg-slate-900 text-white">
                {isStateAdmin
                  ? 'State / UT Admin'
                  : isDistrictAdmin
                  ? 'District Admin'
                  : 'Super Main Admin'}
              </span>
            </div>

            <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Jurisdiction Lock:{' '}
                <strong className="text-slate-900">
                  {effectiveDistrict
                    ? `${effectiveDistrict}, ${effectiveState}`
                    : effectiveState || 'All India'}
                </strong>
              </span>
              {overview?.account.linkedStateAdminName && (
                <span>
                  Linked State Admin:{' '}
                  <strong className="text-slate-800">{overview.account.linkedStateAdminName}</strong>
                </span>
              )}
              {(overview?.account.expiresAt || adminSessionExpiresAt) && (
                <span>
                  Session Expires:{' '}
                  <strong className="tabular-nums">
                    {new Date(
                      String(overview?.account.expiresAt || adminSessionExpiresAt)
                    ).toLocaleTimeString()}
                  </strong>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGalleryModal(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
              <span>Gallery &amp; Docs ({effectiveRole === 'main_admin' ? 'Manage' : 'View-Only'})</span>
            </button>
            <button
              type="button"
              onClick={() => void loadPortalData()}
              disabled={loadingPortal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPortal ? 'animate-spin' : ''}`} />
              <span>Sync Scope</span>
            </button>
            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Responsive View Toggle (mobile/tablet quick focus, desktop split default) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-semibold text-slate-500">
            Two-Panel Workspace Layout (Server-Enforced Permissions)
          </span>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs w-full sm:w-auto">
            {[
              { id: 'split', label: 'Two-Panel Split' },
              { id: 'whatsapp', label: 'WhatsApp Portal' },
              { id: 'admin', label: 'Admin Portal' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMobilePanelMode(item.id as any)}
                className={`min-h-[36px] px-3 py-1 rounded-lg font-semibold cursor-pointer transition ${
                  mobilePanelMode === item.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {portalError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{portalError}</span>
        </div>
      )}

      {portalNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{portalNotice}</span>
        </div>
      )}

      {/* RESPONSIVE TWO-PANEL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================================================================= */}
        {/* LEFT PANEL: REGIONAL WHATSAPP NOTIFICATIONS PORTAL                */}
        {/* ================================================================= */}
        <section
          aria-label="Regional WhatsApp Notifications Portal"
          className={`${
            mobilePanelMode === 'admin'
              ? 'hidden'
              : mobilePanelMode === 'whatsapp'
              ? 'lg:col-span-12'
              : 'lg:col-span-6'
          } bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden`}
        >
          <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-5 h-5 text-emerald-300 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">
                  LEFT PANEL · Regional WhatsApp Notifications Portal
                </h4>
                <p className="text-[11px] text-emerald-200">
                  Jurisdiction Scope:{' '}
                  {effectiveDistrict
                    ? `${effectiveDistrict}, ${effectiveState}`
                    : effectiveState || 'All India'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono bg-emerald-950/70 border border-emerald-700 px-2 py-1 rounded">
              {waDashboard?.apiStatus.readyForLiveSend ? 'API Ready' : 'Meta Env Pending'}
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {waForbiddenMsg || !effectivePerms.canViewRegionalWhatsApp ? (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl flex items-start gap-2">
                <Ban className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block">Access Restricted by Server Policy</strong>
                  <span>
                    {waForbiddenMsg ||
                      'Your regional account does not have permission to view Regional WhatsApp Notifications.'}
                  </span>
                </div>
              </div>
            ) : (
              <>
                {/* WhatsApp Scope KPIs */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                      Opted-In Contacts
                    </span>
                    <span className="text-lg font-bold tabular-nums text-emerald-700">
                      {waDashboard?.consentStats.opted_in_count ?? 0}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                      Active Geo Rules
                    </span>
                    <span className="text-lg font-bold tabular-nums text-slate-900">
                      {waDashboard?.geoRules.length ?? 0}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                      Scoped Logs
                    </span>
                    <span className="text-lg font-bold tabular-nums text-slate-900">
                      {waDashboard?.logs.length ?? 0}
                    </span>
                  </div>
                </div>

                {/* Regional Geo Rule Control */}
                <form
                  onSubmit={handleSaveGeoRule}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                      <span>Regional Geo Notification Rule</span>
                    </div>
                    {!effectivePerms.canManageGeoRules && (
                      <span className="text-[10px] font-bold text-rose-700 uppercase">
                        Permission Disabled
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Rule Level</label>
                      <select
                        disabled={!effectivePerms.canManageGeoRules}
                        value={geoRuleLevel}
                        onChange={(e) => setGeoRuleLevel(e.target.value as any)}
                        className="w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white disabled:opacity-60"
                      >
                        {!isDistrictAdmin && <option value="state">State / UT Level</option>}
                        <option value="district">District Level</option>
                        <option value="mandal">Mandal / Taluka Level</option>
                        <option value="village">Village Level</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">District</label>
                      {isDistrictAdmin ? (
                        <input
                          type="text"
                          readOnly
                          value={effectiveDistrict}
                          className="w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-100 font-semibold"
                        />
                      ) : (
                        <>
                          <input
                            type="text"
                            disabled={!effectivePerms.canManageGeoRules || geoRuleLevel === 'state'}
                            list="left-panel-districts"
                            value={geoRuleDistrict}
                            onChange={(e) => setGeoRuleDistrict(e.target.value)}
                            placeholder="District name"
                            className="w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white disabled:opacity-60"
                          />
                          <datalist id="left-panel-districts">
                            {districtSuggestionsInScope.map((d) => (
                              <option key={d} value={d} />
                            ))}
                          </datalist>
                        </>
                      )}
                    </div>
                  </div>

                  {(geoRuleLevel === 'mandal' || geoRuleLevel === 'village') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        disabled={!effectivePerms.canManageGeoRules}
                        value={geoRuleMandal}
                        onChange={(e) => setGeoRuleMandal(e.target.value)}
                        placeholder="Mandal / Taluka"
                        className="min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      />
                      {geoRuleLevel === 'village' && (
                        <input
                          type="text"
                          disabled={!effectivePerms.canManageGeoRules}
                          value={geoRuleVillage}
                          onChange={(e) => setGeoRuleVillage(e.target.value)}
                          placeholder="Village"
                          className="min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                        />
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        disabled={!effectivePerms.canManageGeoRules}
                        checked={geoRuleEnabled}
                        onChange={(e) => setGeoRuleEnabled(e.target.checked)}
                        className="rounded text-emerald-700"
                      />
                      <span>WhatsApp Delivery Enabled</span>
                    </label>
                    <input
                      type="text"
                      disabled={!effectivePerms.canManageGeoRules}
                      value={geoRuleNote}
                      onChange={(e) => setGeoRuleNote(e.target.value)}
                      placeholder="Optional compliance note"
                      className="flex-1 min-w-[160px] min-h-[36px] px-2.5 py-1 border border-slate-300 rounded-lg bg-white"
                    />
                    <button
                      type="submit"
                      disabled={geoBusy || !effectivePerms.canManageGeoRules}
                      className="min-h-[38px] px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      {geoBusy ? 'Saving...' : 'Save Geo Rule'}
                    </button>
                  </div>
                </form>

                {/* Active Scoped Geo Rules */}
                {waDashboard && waDashboard.geoRules.length > 0 && (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="bg-slate-100 px-3 py-2 font-bold text-slate-800">
                      Scoped Geographical Rules ({waDashboard.geoRules.length})
                    </div>
                    <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                      {waDashboard.geoRules.map((rule) => {
                        const blockedForDistrictAdmin =
                          isDistrictAdmin && rule.level === 'state';
                        return (
                          <div
                            key={rule.geo_key}
                            className="px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {[rule.village, rule.mandal, rule.district, rule.state]
                                  .filter(Boolean)
                                  .join(', ')}
                              </div>
                              <div className="text-[10px] text-slate-500 uppercase">
                                {rule.level} · Updated by {rule.updated_by}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={
                                geoBusy ||
                                !effectivePerms.canManageGeoRules ||
                                blockedForDistrictAdmin
                              }
                              onClick={() => void handleToggleRule(rule)}
                              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer disabled:opacity-50 ${
                                rule.notifications_enabled === 1
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-rose-100 text-rose-900'
                              }`}
                            >
                              {rule.notifications_enabled === 1 ? 'Enabled' : 'Paused'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Regional Consented Broadcast */}
                <form
                  onSubmit={handleRegionalBroadcast}
                  className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Consented Regional Broadcast</span>
                    </span>
                    {!effectivePerms.canSendRegionalBroadcast && (
                      <span className="text-[10px] font-bold text-rose-700 uppercase">
                        Permission Disabled
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      disabled={!effectivePerms.canSendRegionalBroadcast}
                      value={broadcastLabel}
                      onChange={(e) => setBroadcastLabel(e.target.value)}
                      placeholder="Status Header Label"
                      className="min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                    <input
                      type="text"
                      disabled={!effectivePerms.canSendRegionalBroadcast}
                      value={broadcastNote}
                      onChange={(e) => setBroadcastNote(e.target.value)}
                      placeholder="Operational note (never passwords/secrets)"
                      className="min-h-[38px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-600">
                      Credential secrets &amp; one-time tokens are blocked automatically by server
                      guards.
                    </span>
                    <button
                      type="submit"
                      disabled={broadcastBusy || !effectivePerms.canSendRegionalBroadcast}
                      className="min-h-[38px] px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {broadcastBusy ? 'Sending...' : 'Dispatch Broadcast'}
                    </button>
                  </div>
                </form>

                {/* Scoped Delivery Audit Logs */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between">
                    <span className="font-bold">Scoped WhatsApp Notification Logs</span>
                    <span className="text-[10px] text-slate-400">Phones masked for privacy</span>
                  </div>
                  {!waDashboard || waDashboard.logs.length === 0 ? (
                    <div className="p-6 text-center text-slate-500">
                      No WhatsApp dispatch logs recorded inside your assigned jurisdiction yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-h-72 overflow-y-auto">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                          <tr>
                            <th className="px-3 py-2">Recipient</th>
                            <th className="px-3 py-2">Event</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {waDashboard.logs.slice(0, 25).map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50">
                              <td className="px-3 py-2">
                                <div className="font-semibold text-slate-900">
                                  {log.applicant_name}
                                </div>
                                <div className="font-mono text-[10px] text-slate-500">
                                  {log.maskedPhone} · {log.district || log.state}
                                </div>
                              </td>
                              <td className="px-3 py-2">
                                <div className="font-medium text-slate-800">{log.status_label}</div>
                                <div className="text-[10px] text-slate-500">{log.event_type}</div>
                              </td>
                              <td className="px-3 py-2">
                                <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-800">
                                  {log.delivery_status}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  disabled={
                                    retryingLogId === log.id || !effectivePerms.canRetryWhatsAppLogs
                                  }
                                  onClick={() => void handleRetryLog(log.id)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 hover:bg-slate-100 font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Retry</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        {/* ================================================================= */}
        {/* RIGHT PANEL: STATE / DISTRICT ADMIN PORTAL                        */}
        {/* ================================================================= */}
        <section
          aria-label="State and District Admin Portal"
          className={`${
            mobilePanelMode === 'whatsapp'
              ? 'hidden'
              : mobilePanelMode === 'admin'
              ? 'lg:col-span-12'
              : 'lg:col-span-6'
          } bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden`}
        >
          <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-blue-300 shrink-0" />
              <div>
                <h4 className="font-bold text-sm">
                  RIGHT PANEL · {isDistrictAdmin ? 'District Admin Portal' : 'State / UT Admin Portal'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  Permissions, District Hierarchy &amp; Scoped Field Verification
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono bg-slate-800 border border-slate-700 px-2 py-1 rounded">
              Server RBAC Enforced
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Scoped Metrics */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                  Scoped Records
                </span>
                <span className="text-lg font-bold tabular-nums text-slate-900">
                  {overview?.metrics.totalApplications ?? 0}
                </span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                  Approved
                </span>
                <span className="text-lg font-bold tabular-nums text-emerald-700">
                  {overview?.metrics.approvedApplications ?? 0}
                </span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                  Pending Review
                </span>
                <span className="text-lg font-bold tabular-nums text-amber-700">
                  {overview?.metrics.pendingApplications ?? 0}
                </span>
              </div>
            </div>

            {/* Assigned Permissions & Hard Security Restrictions */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-slate-700" />
                  <span>Assigned Operational Permissions &amp; Security Locks</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {[
                  ['View WhatsApp Portal', effectivePerms.canViewRegionalWhatsApp],
                  ['Manage Geo Rules', effectivePerms.canManageGeoRules],
                  ['Regional Broadcasts', effectivePerms.canSendRegionalBroadcast],
                  ['Dispatch Alerts', effectivePerms.canDispatchRegionalAlerts],
                  ['Retry WhatsApp Logs', effectivePerms.canRetryWhatsAppLogs],
                  ['View Applications', effectivePerms.canViewScopedApplications],
                  ['Field Verification', effectivePerms.canVerifyJurisdictionRecords],
                  ['Jurisdiction Reports', effectivePerms.canViewJurisdictionReports]
                ].map(([label, enabled]) => (
                  <div
                    key={String(label)}
                    className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between ${
                      enabled
                        ? 'bg-white border-emerald-200 text-slate-800'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span className="truncate">{label}</span>
                    <strong className={enabled ? 'text-emerald-700' : 'text-rose-700'}>
                      {enabled ? 'ON' : 'OFF'}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-950">
                <strong>Locked by Server Policy:</strong> Password Change (Disabled) · Forgot
                Password (Disabled) · Account Creation (Disabled) · Credential Management (Super
                Main Admin Only)
              </div>
            </div>

            {/* State Admin -> Linked District Admins Hierarchy */}
            {isStateAdmin && (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-100 px-3.5 py-2 font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Linked District Admins in {effectiveState}</span>
                  </span>
                  <span className="tabular-nums">
                    {overview?.managedDistrictAdmins.length ?? 0}
                  </span>
                </div>
                {!overview || overview.managedDistrictAdmins.length === 0 ? (
                  <div className="p-4 text-slate-500 text-center">
                    No District Admin accounts linked under {effectiveState} yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {overview.managedDistrictAdmins.map((d) => (
                      <div key={d.id} className="px-3.5 py-2 flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-slate-900">{d.displayName}</span>
                          <span className="font-mono text-[10px] text-slate-500 ml-2">
                            @{d.username}
                          </span>
                          <div className="text-[10px] text-slate-600">
                            District: <strong>{d.assignedDistrict}</strong>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            d.status === 'active'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-rose-100 text-rose-900'
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Scoped Applications & Field Verification */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-3.5 py-2.5 flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-blue-700" />
                  <span>Scoped Partner Applications &amp; Field Verification</span>
                </span>
                <span className="text-[10px] text-slate-500">Contacts Masked</span>
              </div>

              {appsForbiddenMsg ? (
                <div className="p-4 text-rose-800 bg-rose-50 text-xs">{appsForbiddenMsg}</div>
              ) : applications.length === 0 ? (
                <div className="p-6 text-center text-slate-500">
                  No persisted partner applications inside your jurisdiction yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {applications.map((app) => (
                    <div key={app.id} className="p-3.5 space-y-2 hover:bg-slate-50">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-slate-900">{app.refNo}</span>
                            <span className="font-semibold text-slate-900">
                              {app.applicantName}
                            </span>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                              {app.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {app.companyName} · {app.district ? `${app.district}, ` : ''}
                            {app.state}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {app.maskedMobile} · {app.maskedEmail}
                          </div>
                          {app.regionalVerification && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              <Eye className="w-3 h-3" />
                              <span>
                                {app.regionalVerification.status} by{' '}
                                {app.regionalVerification.verifiedBy}
                              </span>
                            </div>
                          )}
                        </div>

                        {effectivePerms.canVerifyJurisdictionRecords && (
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyingAppId(app.id);
                              setVerifyStatusInput('Field Verified');
                              setVerifyNoteInput('');
                            }}
                            className="min-h-[34px] px-3 py-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg cursor-pointer shrink-0"
                          >
                            Record Verification
                          </button>
                        )}
                      </div>

                      {verifyingAppId === app.id && (
                        <form
                          onSubmit={handleSubmitFieldVerification}
                          className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <select
                              value={verifyStatusInput}
                              onChange={(e) => setVerifyStatusInput(e.target.value as any)}
                              className="min-h-[36px] px-2.5 py-1 border border-slate-300 rounded-lg bg-white"
                            >
                              <option value="Field Verified">Field Verified</option>
                              <option value="Needs Clarification">Needs Clarification</option>
                              <option value="Escalated to Super Main Admin">
                                Escalated to Super Main Admin
                              </option>
                            </select>
                            <input
                              type="text"
                              value={verifyNoteInput}
                              onChange={(e) => setVerifyNoteInput(e.target.value)}
                              placeholder="Field inspection note (max 400 chars)"
                              className="min-h-[36px] px-2.5 py-1 border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setVerifyingAppId(null)}
                              className="px-3 py-1 bg-white border border-slate-300 rounded-lg font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={verifyBusy}
                              className="px-3 py-1 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-semibold cursor-pointer"
                            >
                              {verifyBusy ? 'Saving...' : 'Save Verification'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Scoped Recent Audit Logs */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-3.5 py-2 font-bold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Scoped Jurisdiction Audit Trail</span>
              </div>
              {!overview || overview.recentRegionalLogs.length === 0 ? (
                <div className="p-4 text-center text-slate-500">
                  No scoped audit entries recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto">
                  {overview.recentRegionalLogs.map((entry, idx) => (
                    <div key={`${entry.timestamp}-${idx}`} className="px-3.5 py-2 text-[11px]">
                      <div className="font-medium text-slate-900">{entry.entry}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {entry.actor} · {new Date(entry.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {showGalleryModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
          onClick={() => setShowGalleryModal(false)}
        >
          <div
            className="w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 sm:p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h4 className="font-bold text-base text-slate-900">
                  Official Gallery &amp; Documents {effectiveRole === 'main_admin' ? '(Super Main Admin)' : '(View-Only Access)'}
                </h4>
                <p className="text-xs text-slate-600">
                  {effectiveRole === 'main_admin'
                    ? 'Super Main Admin media and document management across KOTA GROUP INDIA, KECTINDIA, and Business Circles.'
                    : 'View approved public photos, videos, and PDF documents. Uploads, edits, and deletions remain restricted to Super Main Admin.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <AdminGalleryManager
              overrideToken={mainAdminServerToken}
              overrideRole={effectiveRole}
              overrideDisplayName={overview?.account.displayName || mainAdminServerName}
            />
          </div>
        </div>
      )}
    </div>
  );
};
