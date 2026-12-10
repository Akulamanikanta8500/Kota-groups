import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Timer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';

interface AdminAccountSecurityProps {
  onFlash?: (msg: string) => void;
}

interface MfaStatusData {
  accountId?: string;
  role?: string;
  displayLabel?: string;
  initialized?: boolean;
  mfaEnabled: boolean;
  mfaMethod: string | null;
  mfaSupported: boolean;
  mfaEnabledAt: string | null;
  backupCodesRemaining: number;
  accountEmail: string;
  sessionExpiresAt: string | null;
  sessionTtlMinutes: number;
}

interface EnvironmentStatusData {
  checkedAt: string;
  resend: {
    provider: string;
    configured: boolean;
    status: string;
    emailFromConfigured: boolean;
    emailFromPreview: string;
    missingEnvVars: string[];
    statusMessage: string;
  };
  whatsapp: {
    provider: string;
    configured: boolean;
    webhookSecured: boolean;
    status: string;
    apiVersion: string;
    missingEnvVars: string[];
  };
  cloudinary: {
    provider: string;
    cloudName: string;
    configured: boolean;
    status: string;
    missingEnvVars: string[];
  };
  sms: {
    provider: string;
    configured: boolean;
    status: string;
    missingEnvVars: string[];
  };
}

export const AdminAccountSecurity: React.FC<AdminAccountSecurityProps> = ({ onFlash }) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminSessionExpiresAt,
    setMainAdminServerSession,
    logoutAdmin
  } = useApp();

  const [mfaStatus, setMfaStatus] = useState<MfaStatusData | null>(null);
  const [envStatus, setEnvStatus] = useState<EnvironmentStatusData | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [countdownLabel, setCountdownLabel] = useState<string>('Active');

  // MFA Enrollment state
  const [enrollData, setEnrollData] = useState<{
    qrDataUrl: string;
    manualSecret: string;
    otpauthUri: string;
  } | null>(null);
  const [confirmTotpCode, setConfirmTotpCode] = useState('');
  const [backupCodesOnce, setBackupCodesOnce] = useState<string[] | null>(null);
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);

  // MFA Disable / Regen state
  const [disablePass, setDisablePass] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [regenPass, setRegenPass] = useState('');

  // Password Change state
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwdChars, setShowPwdChars] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);

  const loadMfaStatus = useCallback(async () => {
    if (!mainAdminServerToken) {
      setStatusError('Super Main Admin session token is required to load account & MFA status.');
      return;
    }
    setLoadingStatus(true);
    setStatusError(null);
    try {
      const [mfaResp, envResp] = await Promise.all([
        fetch(apiUrl('/api/kect/admin/mfa/status'), {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        }),
        fetch(apiUrl('/api/admin/environment-status'), {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        })
      ]);
      if (mfaResp.status === 401 || envResp.status === 401) {
        await logoutAdmin();
        return;
      }
      if (mfaResp.ok) {
        const data = await tryReadJsonResponse<MfaStatusData>(mfaResp);
        if (data) {
          setMfaStatus(data);
        } else {
          setStatusError('Unable to parse Super Main Admin account & MFA status response.');
        }
      } else {
        const errBody = await tryReadJsonResponse<{ error?: string }>(mfaResp);
        setStatusError(errBody?.error || `Failed to load Super Main Admin account & MFA status (HTTP ${mfaResp.status}).`);
      }
      if (envResp.ok) {
        const envData = await tryReadJsonResponse<EnvironmentStatusData>(envResp);
        if (envData) setEnvStatus(envData);
      }
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Network error while loading Super Main Admin account & MFA status.'
      );
    } finally {
      setLoadingStatus(false);
    }
  }, [mainAdminServerToken, logoutAdmin]);

  useEffect(() => {
    void loadMfaStatus();
  }, [loadMfaStatus]);

  useEffect(() => {
    const expIso = adminSessionExpiresAt || mfaStatus?.sessionExpiresAt;
    if (!expIso) {
      setCountdownLabel('Active');
      return;
    }
    const updateTimer = () => {
      const diffMs = new Date(expIso).getTime() - Date.now();
      if (diffMs <= 0) {
        setCountdownLabel('Expired');
        return;
      }
      const mins = Math.floor(diffMs / 60000);
      const hrs = Math.floor(mins / 60);
      const remMins = mins % 60;
      setCountdownLabel(hrs > 0 ? `${hrs}h ${remMins}m remaining` : `${remMins}m remaining`);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 30000);
    return () => window.clearInterval(id);
  }, [adminSessionExpiresAt, mfaStatus?.sessionExpiresAt]);

  const handleStartMfaEnroll = async () => {
    if (!mainAdminServerToken) return;
    setMfaError(null);
    setBackupCodesOnce(null);
    setMfaBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/mfa/enroll'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const data = await readJsonResponse(resp, 'Failed to initiate MFA enrollment.');
      if (!resp.ok) throw new Error(data.error || 'Failed to initiate MFA enrollment.');
      setEnrollData({
        qrDataUrl: data.qrDataUrl,
        manualSecret: data.manualSecret,
        otpauthUri: data.otpauthUri
      });
      setConfirmTotpCode('');
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Unable to start MFA enrollment.');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleConfirmMfaEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setMfaError(null);
    setMfaBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/mfa/confirm'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({ code: confirmTotpCode.trim() })
      });
      const data = await readJsonResponse(resp, 'MFA confirmation failed.');
      if (!resp.ok) throw new Error(data.error || 'MFA confirmation failed.');
      setEnrollData(null);
      setConfirmTotpCode('');
      setBackupCodesOnce(data.backupCodes || []);
      onFlash?.('Multi-Factor Authentication (TOTP) activated for Super Main Admin!');
      await loadMfaStatus();
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'MFA confirmation failed.');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setMfaError(null);
    setMfaBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/mfa/disable'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          currentPassword: disablePass,
          code: disableCode.trim()
        })
      });
      const data = await readJsonResponse(resp, 'Could not disable MFA.');
      if (!resp.ok) throw new Error(data.error || 'Could not disable MFA.');
      setDisablePass('');
      setDisableCode('');
      setBackupCodesOnce(null);
      onFlash?.('Super Main Admin Multi-Factor Authentication has been disabled.');
      await loadMfaStatus();
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Disable MFA failed.');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleRegenerateBackupCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setMfaError(null);
    setMfaBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/mfa/regenerate-backup-codes'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({ currentPassword: regenPass })
      });
      const data = await readJsonResponse(resp, 'Failed to regenerate backup codes.');
      if (!resp.ok) throw new Error(data.error || 'Failed to regenerate backup codes.');
      setRegenPass('');
      setBackupCodesOnce(data.backupCodes || []);
      onFlash?.('Generated 8 new single-use MFA backup codes.');
      await loadMfaStatus();
    } catch (err) {
      setMfaError(err instanceof Error ? err.message : 'Backup code regeneration failed.');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setPwdError(null);
    setPwdSuccess(null);

    if (newPwd !== confirmPwd) {
      setPwdError('New Password and Confirm New Password do not match.');
      return;
    }

    setPwdBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/main-change-password'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          currentPassword: curPwd,
          newPassword: newPwd,
          confirmPassword: confirmPwd
        })
      });
      const data = await readJsonResponse(resp, 'Password update failed.');
      if (!resp.ok) throw new Error(data.error || 'Password update failed.');

      setMainAdminServerSession({
        token: data.token,
        displayName: data.displayName || mainAdminServerName || 'Super Main Admin',
        role: 'main_admin',
        expiresAt: data.expiresAt || null,
        mfaEnabled: Boolean(mfaStatus?.mfaEnabled)
      });
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdSuccess('Super Main Admin password updated cleanly and all prior sessions invalidated.');
      onFlash?.('Super Main Admin password rotated successfully!');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Password change failed.');
    } finally {
      setPwdBusy(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    if (!mainAdminServerToken) return;
    try {
      await fetch(apiUrl('/api/kect/admin/logout-all'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
    } finally {
      await logoutAdmin();
    }
  };

  const downloadBackupCodesTxt = (codes: string[]) => {
    const content = [
      'KOTA GROUP INDIA — MAIN ADMIN MFA BACKUP CODES',
      'Keep these single-use codes offline in a secure location.',
      '--------------------------------------------------------',
      ...codes.map((c, idx) => `${idx + 1}. ${c}`)
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kota-group-main-admin-mfa-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold">Super Main Admin Account, Session &amp; MFA Security</h2>
          </div>
          <p className="text-xs text-slate-300">
            Signed in as <strong>{mfaStatus?.displayLabel || mainAdminServerName || 'Super Main Admin'}</strong>
            {mfaStatus?.accountEmail ? ` (${mfaStatus.accountEmail})` : ''} · ID:{' '}
            <span className="font-mono">{mfaStatus?.accountId || 'primary'}</span> · Role:{' '}
            <span className="font-mono">{mfaStatus?.role || 'main_admin'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 flex items-center gap-1.5 text-sky-200">
            <Timer className="w-3.5 h-3.5" />
            <span>Session: {countdownLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadMfaStatus()}
            disabled={loadingStatus}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRevokeAllSessions()}
            className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-200 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out All Devices</span>
          </button>
        </div>
      </div>

      {/* Role Isolation Safeguard Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong>Strict Role Isolation Active:</strong> State Admins, District Admins, and regional portal users are
          strictly blocked by server-side access checks from viewing, modifying, or resetting Super Main Admin credentials or MFA settings.
        </div>
      </div>

      {loadingStatus && (
        <div
          role="status"
          aria-live="polite"
          className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-sky-900"
        >
          <RefreshCw className="w-4 h-4 text-sky-600 animate-spin shrink-0" />
          <span>Loading Super Main Admin account &amp; MFA status...</span>
        </div>
      )}

      {statusError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{statusError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadMfaStatus()}
            disabled={loadingStatus}
            className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-900 font-semibold shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* READ-ONLY SUPER MAIN ADMIN ACCOUNT SUMMARY CARD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Account Summary — Super Main Admin</h3>
              <p className="text-[11px] text-slate-500">
                Read-only primary account record linked to MFA and governance security
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold self-start sm:self-auto ${
              loadingStatus && !mfaStatus
                ? 'bg-slate-100 text-slate-600'
                : mfaStatus?.initialized
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {loadingStatus && !mfaStatus
              ? 'Loading Account...'
              : mfaStatus
              ? mfaStatus.initialized
                ? 'Initialized · Active'
                : 'Pending Setup'
              : 'Status Unavailable'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">Account ID</span>
            <span className="font-mono font-bold text-slate-900 mt-0.5 block">
              {mfaStatus?.accountId || 'primary'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">Display Label</span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {mfaStatus?.displayLabel || 'Super Main Admin'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">Internal Role</span>
            <span className="font-mono font-bold text-slate-900 mt-0.5 block">
              {mfaStatus?.role || 'main_admin'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">Authorized Account Email</span>
            <span className="font-semibold text-slate-900 mt-0.5 block truncate">
              {loadingStatus && !mfaStatus ? 'Loading...' : mfaStatus?.accountEmail || '—'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">Initialization Status</span>
            <span
              className={`font-bold mt-0.5 block ${
                mfaStatus?.initialized ? 'text-emerald-700' : 'text-amber-800'
              }`}
            >
              {loadingStatus && !mfaStatus
                ? 'Checking...'
                : mfaStatus
                ? mfaStatus.initialized
                  ? 'Initialized'
                  : 'Pending Setup'
                : 'Unavailable'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[11px] font-medium text-slate-500">MFA Protection Status</span>
            <span
              className={`font-bold mt-0.5 block ${
                mfaStatus?.mfaEnabled ? 'text-emerald-700' : 'text-amber-800'
              }`}
            >
              {loadingStatus && !mfaStatus
                ? 'Checking...'
                : mfaStatus
                ? mfaStatus.mfaEnabled
                  ? 'Active (TOTP Authenticator)'
                  : 'Not Enabled · MFA Supported'
                : 'Unavailable'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: MULTI-FACTOR AUTHENTICATION */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Multi-Factor Authentication (TOTP MFA)</h3>
                <p className="text-[11px] text-slate-500">
                  Google Authenticator, Authy, Microsoft Authenticator, or 1Password
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                mfaStatus?.mfaEnabled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {mfaStatus?.mfaEnabled ? 'MFA Active' : 'Not Enabled'}
            </span>
          </div>

          {mfaError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{mfaError}</span>
            </div>
          )}

          {backupCodesOnce && backupCodesOnce.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <strong className="text-emerald-900">Single-Use Backup Recovery Codes (Shown Once)</strong>
                <button
                  type="button"
                  onClick={() => downloadBackupCodesTxt(backupCodesOnce)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save .txt</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-emerald-950">
                {backupCodesOnce.map((code) => (
                  <div key={code} className="px-2.5 py-1.5 bg-white rounded-lg border border-emerald-200 text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!mfaStatus?.mfaEnabled && !enrollData && (
            <div className="space-y-3 text-xs text-slate-600">
              <p>
                Require a rotating 6-digit verification code from your Authenticator App every time the Super Main Admin signs in.
              </p>
              <button
                type="button"
                onClick={handleStartMfaEnroll}
                disabled={mfaBusy}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
              >
                {mfaBusy ? 'Generating QR Code...' : 'Enable Authenticator App MFA'}
              </button>
            </div>
          )}

          {enrollData && (
            <form onSubmit={handleConfirmMfaEnroll} className="space-y-3 text-xs">
              <p className="text-slate-700 font-medium">
                1. Scan this QR code in your Authenticator App (or enter the setup key manually):
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
                {enrollData.qrDataUrl && (
                  <img
                    src={enrollData.qrDataUrl}
                    alt="Super Main Admin TOTP MFA QR Code"
                    className="w-36 h-36 rounded-lg border border-slate-200 bg-white p-1"
                  />
                )}
                <div className="space-y-2 flex-1 min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500 block">Manual Setup Key:</span>
                  <div className="flex items-center gap-2">
                    <code className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-[11px] text-slate-900 break-all">
                      {enrollData.manualSecret}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(enrollData.manualSecret);
                        onFlash?.('MFA setup secret copied to clipboard.');
                      }}
                      className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
                      aria-label="Copy setup key"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  2. Enter the 6-digit code shown in your app to verify &amp; activate:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={confirmTotpCode}
                    onChange={(e) => setConfirmTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-xl font-mono text-center tracking-widest text-sm"
                  />
                  <button
                    type="submit"
                    disabled={mfaBusy}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {mfaBusy ? 'Verifying...' : 'Confirm & Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnrollData(null)}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}

          {mfaStatus?.mfaEnabled && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 flex items-center justify-between">
                <span>
                  MFA Enabled · <strong>{mfaStatus.backupCodesRemaining}</strong> unused backup code(s) remaining
                </span>
              </div>

              {/* Regenerate Backup Codes */}
              <form onSubmit={handleRegenerateBackupCodes} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <strong className="text-slate-800 block">Regenerate Single-Use Backup Codes</strong>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    required
                    placeholder="Current Super Main Admin password"
                    value={regenPass}
                    onChange={(e) => setRegenPass(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                  <button
                    type="submit"
                    disabled={mfaBusy}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg cursor-pointer"
                  >
                    Regenerate
                  </button>
                </div>
              </form>

              {/* Disable MFA */}
              <form onSubmit={handleDisableMfa} className="p-3.5 bg-red-50/70 rounded-xl border border-red-200 space-y-2">
                <strong className="text-red-900 block">Disable Two-Factor Authentication</strong>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="password"
                    required
                    placeholder="Current password"
                    value={disablePass}
                    onChange={(e) => setDisablePass(e.target.value)}
                    className="px-3 py-2 border border-red-200 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="6-digit app code"
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="px-3 py-2 border border-red-200 rounded-lg bg-white font-mono text-center"
                  />
                </div>
                <button
                  type="submit"
                  disabled={mfaBusy}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Disable MFA
                </button>
              </form>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CHANGE MAIN ADMIN PASSWORD */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Change Super Main Admin Password</h3>
              <p className="text-[11px] text-slate-500">
                Uses salted bcrypt-12 hashing and immediately invalidates older sessions
              </p>
            </div>
          </div>

          {pwdError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwdError}</span>
            </div>
          )}

          {pwdSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwdSuccess}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Password *</label>
              <input
                type={showPwdChars ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter current Super Main Admin password"
                value={curPwd}
                onChange={(e) => setCurPwd(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                New Strong Password * (min 10 chars, upper, lower, number, symbol)
              </label>
              <div className="relative">
                <input
                  type={showPwdChars ? 'text' : 'password'}
                  required
                  minLength={10}
                  autoComplete="new-password"
                  placeholder="Enter new strong password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full px-3 py-2.5 pr-10 border border-slate-300 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPwdChars(!showPwdChars)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPwdChars ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Confirm New Password *</label>
              <input
                type={showPwdChars ? 'text' : 'password'}
                required
                minLength={10}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl"
              />
            </div>

            <button
              type="submit"
              disabled={pwdBusy}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>{pwdBusy ? 'Rotating Password...' : 'Update Password & Rotate Session'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* BACKEND ENVIRONMENT & GATEWAY READINESS (MAIN ADMIN ONLY) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-[#fbbf24] flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Server Environment &amp; External Gateway Status
              </h3>
              <p className="text-[11px] text-slate-500">
                Read-only environment key readiness inspected from backend process.env (secret values remain hidden).
              </p>
            </div>
          </div>
          {envStatus?.checkedAt && (
            <span className="text-[11px] font-mono text-slate-500">
              Checked: {new Date(envStatus.checkedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        {!envStatus ? (
          <p className="text-xs text-slate-500">Loading backend environment status...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Resend Email Gateway */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                envStatus.resend.configured
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-amber-50/80 border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Mail className="w-4 h-4 text-slate-700" />
                  <span>{envStatus.resend.provider}</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    envStatus.resend.configured
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  {envStatus.resend.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                {envStatus.resend.statusMessage}
              </p>
              <div className="text-[11px] text-slate-600 space-y-0.5 font-mono">
                <div>Sender (EMAIL_FROM): {envStatus.resend.emailFromPreview}</div>
                {envStatus.resend.missingEnvVars.length > 0 && (
                  <div className="text-amber-900 font-semibold">
                    Missing Env: {envStatus.resend.missingEnvVars.join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* WhatsApp Business Cloud API */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                envStatus.whatsapp.configured
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-amber-50/80 border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{envStatus.whatsapp.provider}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    envStatus.whatsapp.configured
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-950'
                  }`}
                >
                  {envStatus.whatsapp.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-700 space-y-0.5 font-mono">
                <div>Graph API Version: {envStatus.whatsapp.apiVersion}</div>
                <div>
                  Webhook HMAC Guard: {envStatus.whatsapp.webhookSecured ? 'Armed (WHATSAPP_APP_SECRET)' : 'Fail-Closed Pending Secret'}
                </div>
                {envStatus.whatsapp.missingEnvVars.length > 0 && (
                  <div className="text-amber-900 font-semibold">
                    Missing Env: {envStatus.whatsapp.missingEnvVars.join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Cloudinary Gallery Media */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                envStatus.cloudinary.configured
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  {envStatus.cloudinary.provider} ({envStatus.cloudinary.cloudName})
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    envStatus.cloudinary.configured
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {envStatus.cloudinary.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 font-mono">
                {envStatus.cloudinary.missingEnvVars.length > 0 ? (
                  <span className="text-amber-900 font-semibold">
                    Missing Env: {envStatus.cloudinary.missingEnvVars.join(', ')} (Public URL / local asset mode active)
                  </span>
                ) : (
                  'Signed upload credentials active.'
                )}
              </div>
            </div>

            {/* Twilio SMS Gateway */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                envStatus.sms.configured
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{envStatus.sms.provider}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    envStatus.sms.configured
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {envStatus.sms.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 font-mono">
                {envStatus.sms.missingEnvVars.length > 0 ? (
                  <span className="text-amber-900 font-semibold">
                    Missing Env: {envStatus.sms.missingEnvVars.join(', ')}
                  </span>
                ) : (
                  'SMS fallback credentials active.'
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
