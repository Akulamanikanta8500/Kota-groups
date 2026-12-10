import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RegionalAdminPermissions, useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Ban,
  CheckCircle2,
  PowerOff,
  LogOut,
  SlidersHorizontal,
  Copy,
  Check,
  AlertTriangle,
  RefreshCw,
  Search,
  Link2,
  ShieldAlert,
  Lock,
  X
} from 'lucide-react';

interface AdminRegionalAccountsManagerProps {
  onFlash?: (msg: string) => void;
}

interface RegionalAccountRow {
  id: string;
  username: string;
  role: 'state_admin' | 'district_admin' | 'mandal_admin' | 'village_admin';
  displayName: string;
  assignedState: string;
  assignedDistrict: string;
  assignedMandal: string;
  assignedVillage: string;
  linkedStateAdminId: string | null;
  linkedStateAdminName: string | null;
  status: 'active' | 'blocked' | 'deactivated';
  isActive: boolean;
  isBlocked: boolean;
  blockedReason: string | null;
  blockedAt: string | null;
  blockedBy: string | null;
  deactivatedAt: string | null;
  permissions: RegionalAdminPermissions;
  activeSessionCount: number;
  failedAttempts: number;
  lockedUntil: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  latestCredentialDelivery: {
    deliveryId: string;
    deliveryType: 'initial' | 'reset';
    status: 'none' | 'unclaimed' | 'claimed' | 'expired' | 'revoked';
    expiresAt: string;
    claimedAt: string | null;
    revokedAt: string | null;
    createdAt: string;
  } | null;
}

interface OneTimeDeliveryPayload {
  deliveryId: string;
  claimToken: string;
  claimHashLink: string;
  deliveryType: 'initial' | 'reset';
  expiresAt: string;
  ttlHours: number;
  username?: string;
  role?: string;
  assignedState?: string;
  assignedDistrict?: string;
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

const PERMISSION_LABELS: Array<{
  key: keyof RegionalAdminPermissions;
  label: string;
  description: string;
}> = [
  {
    key: 'canViewRegionalWhatsApp',
    label: 'View Regional WhatsApp Portal',
    description: 'View scoped notification analytics, consent stats, and masked delivery logs.'
  },
  {
    key: 'canManageGeoRules',
    label: 'Manage Regional Geo Rules',
    description: 'Enable/pause WhatsApp delivery within assigned jurisdiction.'
  },
  {
    key: 'canSendRegionalBroadcast',
    label: 'Send Consented Broadcasts',
    description: 'Send official status broadcasts to opted-in recipients in scope.'
  },
  {
    key: 'canDispatchRegionalAlerts',
    label: 'Dispatch Individual Alerts',
    description: 'Trigger individual status updates for records inside jurisdiction.'
  },
  {
    key: 'canRetryWhatsAppLogs',
    label: 'Retry WhatsApp Logs',
    description: 'Retry failed/pending WhatsApp log entries within scope.'
  },
  {
    key: 'canViewScopedApplications',
    label: 'View Scoped Applications',
    description: 'Inspect masked partner application records inside assigned State/District.'
  },
  {
    key: 'canVerifyJurisdictionRecords',
    label: 'Record Field Verification',
    description: 'Record Field Verified / Clarification / Escalation notes (no final approve/delete).'
  },
  {
    key: 'canViewJurisdictionReports',
    label: 'View District/State Reports',
    description: 'View scoped district aggregation metrics and regional audit entries.'
  }
];

function isForbiddenResponse(resp: Response, body: any): boolean {
  return resp.status === 403 || (resp.status === 422 && body?.httpStatus === 403);
}

export const AdminRegionalAccountsManager: React.FC<AdminRegionalAccountsManagerProps> = ({
  onFlash
}) => {
  const { mainAdminServerToken, allStatesData, logoutAdmin } = useApp();

  const [accounts, setAccounts] = useState<RegionalAccountRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'state_admin' | 'district_admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked' | 'deactivated'>('all');
  const [stateFilter, setStateFilter] = useState('all');

  // Create form
  const [newRole, setNewRole] = useState<'state_admin' | 'district_admin'>('state_admin');
  const [newState, setNewState] = useState('Andhra Pradesh');
  const [newDistrict, setNewDistrict] = useState('');
  const [linkedStateAdminId, setLinkedStateAdminId] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(true);
  const [manualPassword, setManualPassword] = useState('');
  const [newPerms, setNewPerms] = useState<RegionalAdminPermissions>({ ...DEFAULT_PERMS });

  // Modals
  const [deliveryModal, setDeliveryModal] = useState<OneTimeDeliveryPayload | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [editingPermsAccount, setEditingPermsAccount] = useState<RegionalAccountRow | null>(null);
  const [editingPermsDraft, setEditingPermsDraft] = useState<RegionalAdminPermissions>({
    ...DEFAULT_PERMS
  });

  const [blockingAccount, setBlockingAccount] = useState<RegionalAccountRow | null>(null);
  const [blockReasonInput, setBlockReasonInput] = useState('');

  const [resetTargetAccount, setResetTargetAccount] = useState<RegionalAccountRow | null>(null);
  const [resetAutoGen, setResetAutoGen] = useState(true);
  const [resetManualPwd, setResetManualPwd] = useState('');

  const districtOptionsForNewState = useMemo(() => {
    const st = allStatesData.find((s) => s.name === newState);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts?.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [allStatesData, newState]);

  const activeStateAdminsForSelectedState = useMemo(
    () =>
      accounts.filter(
        (a) =>
          a.role === 'state_admin' &&
          a.status === 'active' &&
          a.assignedState.toLowerCase() === newState.toLowerCase()
      ),
    [accounts, newState]
  );

  const loadAccounts = useCallback(async () => {
    if (!mainAdminServerToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/regional-accounts'), {
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const body = await readJsonResponse(resp, 'Failed to fetch regional admin accounts.');
      if (resp.status === 401) {
        await logoutAdmin();
        throw new Error(body.error || 'Super Main Admin session expired. Please sign in again.');
      }
      if (isForbiddenResponse(resp, body)) {
        throw new Error(body.error || 'Restricted strictly to Super Main Admin.');
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to load regional accounts.');
      }
      setAccounts(Array.isArray(body.accounts) ? body.accounts : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load regional accounts.');
    } finally {
      setLoading(false);
    }
  }, [mainAdminServerToken, logoutAdmin]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // clipboard fallback ignored cleanly
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setCreating(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const payload: Record<string, unknown> = {
        role: newRole,
        username: newUsername.trim().toLowerCase(),
        displayName: newDisplayName.trim(),
        assignedState: newState,
        assignedDistrict: newRole === 'district_admin' ? newDistrict.trim() : '',
        linkedStateAdminId:
          newRole === 'district_admin' && linkedStateAdminId ? linkedStateAdminId : undefined,
        autoGeneratePassword,
        password: autoGeneratePassword ? undefined : manualPassword,
        permissions: newPerms
      };

      const resp = await fetch(apiUrl('/api/kect/admin/regional-accounts'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify(payload)
      });
      const body = await readJsonResponse(resp, 'Could not create regional admin account.');
      if (resp.status === 401) {
        await logoutAdmin();
        throw new Error(body.error || 'Session expired.');
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Could not create regional admin account.');
      }

      const acct = body.account as RegionalAccountRow;
      setNewUsername('');
      setNewDisplayName('');
      setManualPassword('');
      setNewDistrict('');
      setLinkedStateAdminId('');
      setDeliveryModal({
        ...body.oneTimeDelivery,
        username: acct.username,
        role: acct.role,
        assignedState: acct.assignedState,
        assignedDistrict: acct.assignedDistrict
      });
      const msg = `Created ${acct.role === 'state_admin' ? 'State Admin' : 'District Admin'} "${acct.username}" with one-time credential handoff.`;
      setInfoBanner(msg);
      onFlash?.(msg);
      await loadAccounts();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to create account.');
    } finally {
      setCreating(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!mainAdminServerToken || !editingPermsAccount) return;
    setBusyId(editingPermsAccount.id);
    setErrorBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/kect/admin/regional-accounts/${encodeURIComponent(editingPermsAccount.id)}/permissions`),
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({ permissions: editingPermsDraft })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to update permissions.');
      if (!resp.ok) throw new Error(body.error || 'Failed to update permissions.');
      const msg = `Updated operational permissions for ${editingPermsAccount.username}.`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setEditingPermsAccount(null);
      await loadAccounts();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to update permissions.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken || !blockingAccount) return;
    setBusyId(blockingAccount.id);
    setErrorBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/kect/admin/regional-accounts/${encodeURIComponent(blockingAccount.id)}/block`),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({
            reason: blockReasonInput.trim() || 'Blocked by Super Main Admin'
          })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to block account.');
      if (!resp.ok) throw new Error(body.error || 'Failed to block account.');
      const msg = `Blocked "${blockingAccount.username}" and revoked ${body.revokedSessions ?? 0} active session(s).`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setBlockingAccount(null);
      setBlockReasonInput('');
      await loadAccounts();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to block account.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusAction = async (
    account: RegionalAccountRow,
    action: 'unblock' | 'deactivate' | 'revoke-sessions' | 'revoke-delivery'
  ) => {
    if (!mainAdminServerToken) return;
    setBusyId(account.id);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/kect/admin/regional-accounts/${encodeURIComponent(account.id)}/${action}`),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({})
        }
      );
      const body = await readJsonResponse(resp, `Action "${action}" failed.`);
      if (!resp.ok) throw new Error(body.error || `Action "${action}" failed.`);

      let msg = '';
      if (action === 'unblock') msg = `Unblocked "${account.username}" — account is now Active.`;
      else if (action === 'deactivate')
        msg = `Deactivated "${account.username}" (${body.revokedSessions ?? 0} session(s) revoked).`;
      else if (action === 'revoke-sessions')
        msg = `Terminated ${body.revokedSessions ?? 0} active session(s) for "${account.username}".`;
      else msg = `Revoked unclaimed one-time credential token(s) for "${account.username}".`;

      setInfoBanner(msg);
      onFlash?.(msg);
      await loadAccounts();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken || !resetTargetAccount) return;
    setBusyId(resetTargetAccount.id);
    setErrorBanner(null);
    try {
      const resp = await fetch(
        apiUrl(
          `/api/kect/admin/regional-accounts/${encodeURIComponent(resetTargetAccount.id)}/reset-password`
        ),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({
            autoGeneratePassword: resetAutoGen,
            password: resetAutoGen ? undefined : resetManualPwd
          })
        }
      );
      const body = await readJsonResponse(resp, 'Password reset failed.');
      if (!resp.ok) throw new Error(body.error || 'Password reset failed.');

      const target = resetTargetAccount;
      setResetTargetAccount(null);
      setResetManualPwd('');
      setDeliveryModal({
        ...body.oneTimeDelivery,
        username: target.username,
        role: target.role,
        assignedState: target.assignedState,
        assignedDistrict: target.assignedDistrict
      });
      const msg = `Password reset for "${target.username}" (${body.revokedSessions ?? 0} session(s) revoked). One-time handoff link generated.`;
      setInfoBanner(msg);
      onFlash?.(msg);
      await loadAccounts();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((a) => {
      if (roleFilter !== 'all' && a.role !== roleFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (stateFilter !== 'all' && a.assignedState !== stateFilter) return false;
      if (q) {
        const hay = `${a.username} ${a.displayName} ${a.assignedState} ${a.assignedDistrict} ${
          a.linkedStateAdminName || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [accounts, roleFilter, statusFilter, stateFilter, searchQuery]);

  const metrics = useMemo(() => {
    const stateAdmins = accounts.filter((a) => a.role === 'state_admin').length;
    const districtAdmins = accounts.filter((a) => a.role === 'district_admin').length;
    const activeCount = accounts.filter((a) => a.status === 'active').length;
    const blockedCount = accounts.filter((a) => a.status === 'blocked').length;
    return { stateAdmins, districtAdmins, activeCount, blockedCount };
  }, [accounts]);

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <h3 className="font-bold text-base text-slate-900">
              State &amp; District Admin Governance (Super Main Admin Only)
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Provision State/UT Admin and State-linked District Admin credentials via single-use,
            self-destructing delivery links. State and District Admins cannot change, reset, or
            create passwords.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAccounts()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl cursor-pointer disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Accounts</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            State / UT Admins
          </span>
          <div className="text-2xl font-bold tabular-nums text-slate-900 mt-1">
            {metrics.stateAdmins}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            District Admins
          </span>
          <div className="text-2xl font-bold tabular-nums text-slate-900 mt-1">
            {metrics.districtAdmins}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Active Accounts
          </span>
          <div className="text-2xl font-bold tabular-nums text-emerald-700 mt-1">
            {metrics.activeCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Blocked Accounts
          </span>
          <div className="text-2xl font-bold tabular-nums text-rose-700 mt-1">
            {metrics.blockedCount}
          </div>
        </div>
      </div>

      {errorBanner && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {infoBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{infoBanner}</span>
        </div>
      )}

      {/* Main Layout: Create Account Form + Directory */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Provision New State or District Admin */}
        <form
          onSubmit={handleCreateAccount}
          className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-700" />
              <h4 className="font-bold text-sm text-slate-900">
                Create Regional Admin Credential
              </h4>
            </div>
            <span className="text-[10px] font-mono text-slate-500">1-Time Link Delivery</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setNewRole('state_admin');
                setNewDistrict('');
                setLinkedStateAdminId('');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-semibold border cursor-pointer transition ${
                newRole === 'state_admin'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              State / UT Admin
            </button>
            <button
              type="button"
              onClick={() => setNewRole('district_admin')}
              className={`min-h-[42px] px-3 py-2 rounded-xl font-semibold border cursor-pointer transition ${
                newRole === 'district_admin'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
                value={newState}
                onChange={(e) => {
                  setNewState(e.target.value);
                  setNewDistrict('');
                  setLinkedStateAdminId('');
                }}
                className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {allStatesData.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            {newRole === 'district_admin' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned District *
                </label>
                <input
                  type="text"
                  required
                  list="reg-admin-create-districts"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  placeholder="Select or enter District"
                  className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg"
                />
                <datalist id="reg-admin-create-districts">
                  {districtOptionsForNewState.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
            )}
          </div>

          {newRole === 'district_admin' && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Linked State Admin ({newState})
              </label>
              <select
                value={linkedStateAdminId}
                onChange={(e) => setLinkedStateAdminId(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">
                  {activeStateAdminsForSelectedState.length > 0
                    ? 'Auto-link primary active State Admin'
                    : 'No active State Admin yet (links automatically by State)'}
                </option>
                {activeStateAdminsForSelectedState.map((stAdmin) => (
                  <option key={stAdmin.id} value={stAdmin.id}>
                    {stAdmin.displayName} (@{stAdmin.username})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unique Username *
              </label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={48}
                pattern="[a-zA-Z0-9._-]+"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value.toLowerCase())}
                placeholder={newRole === 'state_admin' ? 'e.g. ap.state.admin' : 'e.g. guntur.dist.admin'}
                className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Officer Display Name
              </label>
              <input
                type="text"
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                placeholder="Optional officer/office title"
                className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Password Policy */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={autoGeneratePassword}
                onChange={(e) => setAutoGeneratePassword(e.target.checked)}
                className="rounded text-emerald-700"
              />
              <span>Auto-generate CSPRNG strong password (Recommended)</span>
            </label>
            {!autoGeneratePassword && (
              <input
                type="password"
                required
                minLength={10}
                value={manualPassword}
                onChange={(e) => setManualPassword(e.target.value)}
                placeholder="Min 10 chars, upper, lower, number, symbol"
                className="w-full min-h-[40px] px-3 py-2 border border-slate-300 rounded-lg bg-white"
              />
            )}
            <p className="text-[11px] text-slate-500">
              Never stored in plaintext logs or dispatched via WhatsApp. Delivered through an
              encrypted single-use handoff token.
            </p>
          </div>

          {/* Granular Operational Permissions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">Assigned Operational Permissions</span>
              <span className="text-[10px] text-slate-500">Server-enforced RBAC</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PERMISSION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={newPerms[item.key]}
                    onChange={(e) =>
                      setNewPerms((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 rounded text-emerald-700"
                  />
                  <span className="text-[11px] font-medium text-slate-800 leading-snug">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Permanently Blocked Self-Service Policy */}
          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-start gap-2 text-[11px] text-amber-950">
            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block">Permanently Disabled on Regional Accounts:</strong>
              <span>
                Password Change · Forgot Password · Account Creation · Credential Management. Only
                Super Main Admin can reset or revoke access.
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full min-h-[44px] py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {creating
              ? 'Creating Account & Sealing Delivery Link...'
              : 'Create Account & Generate 1-Time Delivery'}
          </button>
        </form>

        {/* RIGHT: Managed Accounts List */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                Provisioned State &amp; District Admin Directory
              </h4>
              <p className="text-xs text-slate-500">
                Showing {filteredAccounts.length} of {accounts.length} regional account(s)
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search user/state/district..."
                  className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs"
              >
                <option value="all">All Roles</option>
                <option value="state_admin">State Admins</option>
                <option value="district_admin">District Admins</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
                <option value="deactivated">Deactivated</option>
              </select>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs max-w-[160px]"
              >
                <option value="all">All States/UTs</option>
                {allStatesData.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredAccounts.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              {loading
                ? 'Loading regional admin accounts...'
                : 'No regional admin accounts match the current filters.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAccounts.map((acct) => {
                const isBusy = busyId === acct.id;
                const enabledPermCount = Object.values(acct.permissions).filter(Boolean).length;
                const delivery = acct.latestCredentialDelivery;
                return (
                  <div
                    key={acct.id}
                    className={`p-4 rounded-xl border transition space-y-3 ${
                      acct.status === 'blocked'
                        ? 'bg-rose-50/40 border-rose-200'
                        : acct.status === 'deactivated'
                        ? 'bg-slate-50 border-slate-300 opacity-85'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {acct.displayName}
                          </span>
                          <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            @{acct.username}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              acct.role === 'state_admin'
                                ? 'bg-slate-900 text-white'
                                : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            {acct.role === 'state_admin' ? 'State Admin' : 'District Admin'}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              acct.status === 'active'
                                ? 'bg-emerald-600 text-white'
                                : acct.status === 'blocked'
                                ? 'bg-rose-700 text-white'
                                : 'bg-slate-500 text-white'
                            }`}
                          >
                            {acct.status}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                          <span>
                            Jurisdiction:{' '}
                            <strong className="text-slate-900">
                              {[acct.assignedDistrict, acct.assignedState].filter(Boolean).join(', ')}
                            </strong>
                          </span>
                          {acct.linkedStateAdminName && (
                            <span>
                              Linked State Admin:{' '}
                              <strong className="text-slate-800">{acct.linkedStateAdminName}</strong>
                            </span>
                          )}
                          <span>
                            Active Sessions:{' '}
                            <strong className="tabular-nums text-slate-900">
                              {acct.activeSessionCount}
                            </strong>
                          </span>
                          <span>
                            Permissions: <strong>{enabledPermCount}/8 enabled</strong>
                          </span>
                        </div>

                        {acct.blockedReason && acct.status === 'blocked' && (
                          <div className="text-[11px] text-rose-800 font-medium">
                            Blocked Reason: {acct.blockedReason}
                          </div>
                        )}

                        <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                          <span>
                            1-Time Delivery:{' '}
                            <strong className="uppercase">{delivery?.status || 'none'}</strong>
                          </span>
                          <span>
                            Last Login:{' '}
                            {acct.lastLoginAt
                              ? new Date(acct.lastLoginAt).toLocaleString()
                              : 'Never signed in'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingPermsAccount(acct);
                          setEditingPermsDraft({ ...acct.permissions });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-800 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Permissions</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setResetTargetAccount(acct);
                          setResetAutoGen(true);
                          setResetManualPwd('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 font-semibold text-blue-900 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Reset Password</span>
                      </button>

                      {acct.status === 'blocked' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusAction(acct, 'unblock')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 font-semibold text-emerald-900 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Unblock</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setBlockingAccount(acct);
                            setBlockReasonInput('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 font-semibold text-rose-800 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Block &amp; Revoke</span>
                        </button>
                      )}

                      {acct.status === 'active' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusAction(acct, 'deactivate')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800 cursor-pointer"
                        >
                          <PowerOff className="w-3.5 h-3.5" />
                          <span>Deactivate</span>
                        </button>
                      ) : acct.status === 'deactivated' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusAction(acct, 'unblock')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 font-semibold text-emerald-900 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Reactivate</span>
                        </button>
                      ) : null}

                      {acct.activeSessionCount > 0 && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusAction(acct, 'revoke-sessions')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 font-semibold text-amber-900 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Revoke Sessions ({acct.activeSessionCount})</span>
                        </button>
                      )}

                      {delivery?.status === 'unclaimed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusAction(acct, 'revoke-delivery')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Revoke Unclaimed Link</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ONE-TIME CREDENTIAL DELIVERY MODAL */}
      {deliveryModal && (
        <div className="fixed inset-0 z-70 bg-slate-950/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-sm">
                    Secure One-Time Credential Delivery Issued
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {deliveryModal.username} · {deliveryModal.role} ·{' '}
                    {[deliveryModal.assignedDistrict, deliveryModal.assignedState]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeliveryModal(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-950 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Strict Security Rule:</strong> Never send plaintext passwords through
                  ordinary WhatsApp messages or store them in chat logs. Share only this single-use
                  secure handoff token or link; credentials self-destruct immediately after first
                  claim.
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  One-Time Claim Token (Expires {new Date(deliveryModal.expiresAt).toLocaleString()})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={deliveryModal.claimToken}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy('token', deliveryModal.claimToken)}
                    className="px-3 py-2 bg-slate-900 text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'token' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'token' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Direct Single-Use Claim URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/${deliveryModal.claimHashLink}`}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-mono text-[11px] bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        'url',
                        `${window.location.origin}/${deliveryModal.claimHashLink}`
                      )
                    }
                    className="px-3 py-2 bg-emerald-700 text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'url' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'url' ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setDeliveryModal(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PERMISSIONS MODAL */}
      {editingPermsAccount && (
        <div className="fixed inset-0 z-70 bg-slate-950/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm">
                  Edit Regional Permissions · @{editingPermsAccount.username}
                </h4>
                <p className="text-[11px] text-slate-400">
                  Changes sync live to active server sessions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPermsAccount(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs max-h-[75vh] overflow-y-auto">
              {PERMISSION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={editingPermsDraft[item.key]}
                    onChange={(e) =>
                      setEditingPermsDraft((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked
                      }))
                    }
                    className="mt-0.5 rounded text-emerald-700"
                  />
                  <div>
                    <div className="font-semibold text-slate-900">{item.label}</div>
                    <div className="text-[11px] text-slate-500">{item.description}</div>
                  </div>
                </label>
              ))}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPermsAccount(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === editingPermsAccount.id}
                  onClick={() => void handleSavePermissions()}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                >
                  Save Permissions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BLOCK ACCOUNT MODAL */}
      {blockingAccount && (
        <div className="fixed inset-0 z-70 bg-slate-950/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <form
            onSubmit={handleConfirmBlock}
            className="bg-white w-full max-w-md rounded-2xl border border-rose-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-rose-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-rose-200" />
                <h4 className="font-bold text-sm">Block Regional Account</h4>
              </div>
              <button
                type="button"
                onClick={() => setBlockingAccount(null)}
                className="p-1 text-rose-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-700">
                Blocking <strong>@{blockingAccount.username}</strong> will immediately terminate all
                active sessions and tokens and disable unclaimed one-time credential links.
              </p>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Block Reason (logged to security audit)
                </label>
                <input
                  type="text"
                  required
                  value={blockReasonInput}
                  onChange={(e) => setBlockReasonInput(e.target.value)}
                  placeholder="e.g. Policy violation / Transfer of charge"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBlockingAccount(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === blockingAccount.id}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold cursor-pointer"
                >
                  Confirm Block &amp; Revoke Sessions
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {resetTargetAccount && (
        <div className="fixed inset-0 z-70 bg-slate-950/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <form
            onSubmit={handleConfirmResetPassword}
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-blue-400" />
                <h4 className="font-bold text-sm">
                  Reset Password · @{resetTargetAccount.username}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setResetTargetAccount(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-700">
                Resetting credentials immediately revokes all active sessions for this user and
                issues a new encrypted single-use delivery token.
              </p>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={resetAutoGen}
                  onChange={(e) => setResetAutoGen(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span>Auto-generate strong password</span>
              </label>
              {!resetAutoGen && (
                <input
                  type="password"
                  required
                  minLength={10}
                  value={resetManualPwd}
                  onChange={(e) => setResetManualPwd(e.target.value)}
                  placeholder="Min 10 chars, upper, lower, digit, symbol"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTargetAccount(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === resetTargetAccount.id}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Reset &amp; Issue 1-Time Link
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
