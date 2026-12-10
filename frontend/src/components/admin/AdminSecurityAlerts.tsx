import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Power,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';

interface AdminSecurityAlertsProps {
  onFlash?: (msg: string) => void;
}

type IntegrationState = 'not_configured' | 'configured_unverified' | 'verified_active';

interface SecurityAlertsDashboardData {
  recipientScope: 'MAIN_ADMIN_ONLY';
  integrationStatus: {
    alertsActive: boolean;
    integrationState: IntegrationState;
    secretPhoneConfigured: boolean;
    whatsappChannelReady: boolean;
    smsChannelReady: boolean;
    emailChannelReady: boolean;
    resendConfigured?: boolean;
    emailFromConfigured?: boolean;
    emailFromPreview?: string;
    resendStatus?: 'configured' | 'pending';
    resendStatusLabel?: string;
    hasLiveChannel: boolean;
    backendVerified: boolean;
    verifiedChannel: string | null;
    verifiedAt: string | null;
    lastVerificationNote: string;
    missingBackendEnvVars: string[];
    statusMessage: string;
  };
  policy: {
    alertsEnabled: boolean;
    failedAttemptThreshold: number;
    cooldownSeconds: number;
    preferredChannel: 'auto' | 'whatsapp' | 'sms' | 'email';
    updatedBy: string;
    updatedAt: string | null;
  };
  stats: {
    total_count: number;
    unacknowledged_count: number;
    high_critical_unread: number;
    sent_count: number;
    pending_config_count: number;
    failed_count: number;
  };
  alerts: Array<{
    id: string;
    eventType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetAccount: string;
    sourceIp: string;
    userAgent: string;
    summary: string;
    details: Record<string, unknown>;
    attemptCount: number;
    dispatchChannel: string;
    dispatchStatus: string;
    providerResponse: string;
    acknowledged: boolean;
    acknowledgedBy: string | null;
    acknowledgedAt: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
}

const EVENT_TYPE_OPTIONS = [
  { value: 'ALL', label: 'All Security Events' },
  { value: 'UNAUTHORIZED_LOGIN_ATTEMPT', label: 'Unauthorized Login Attempt' },
  { value: 'REPEATED_FAILED_LOGIN', label: 'Repeated Failed Login' },
  { value: 'ACCOUNT_LOCKOUT', label: 'Account Lockout' },
  { value: 'SUSPICIOUS_ACCOUNT_ACTIVITY', label: 'Suspicious Account Activity' },
  { value: 'PRIVILEGE_ESCALATION_ATTEMPT', label: 'Privilege Escalation Attempt' },
  { value: 'INVALID_TOKEN_PROBE', label: 'Invalid Token Probe' },
  { value: 'SENSITIVE_ACCOUNT_CHANGE', label: 'Sensitive Account Change' },
  { value: 'SECURITY_TEST_ALERT', label: 'Verification Test Alert' }
];

function formatEventTypeLabel(value: string): string {
  return value.replace(/_/g, ' ');
}

export const AdminSecurityAlerts: React.FC<AdminSecurityAlertsProps> = ({ onFlash }) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminServerRole,
    setMainAdminServerSession
  } = useApp();

  // Main Admin Sign-In state
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Security Dashboard state
  const [dashboard, setDashboard] = useState<SecurityAlertsDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // Filters
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [ackFilter, setAckFilter] = useState<'all' | 'unread' | 'acknowledged'>('all');

  // Policy edit state
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [failedThreshold, setFailedThreshold] = useState(3);
  const [cooldownSeconds, setCooldownSeconds] = useState(60);
  const [preferredChannel, setPreferredChannel] = useState<'auto' | 'whatsapp' | 'sms' | 'email'>(
    'auto'
  );
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);

  const isAuthenticated = Boolean(mainAdminServerToken);
  const isNonMainRole = isAuthenticated && Boolean(adminServerRole) && adminServerRole !== 'main_admin';
  const hasMainAdminSession = isAuthenticated && (!adminServerRole || adminServerRole === 'main_admin');

  const loadDashboard = useCallback(async () => {
    if (!mainAdminServerToken || isNonMainRole) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const params = new URLSearchParams();
      if (severityFilter !== 'ALL') params.set('severity', severityFilter);
      if (eventFilter !== 'ALL') params.set('eventType', eventFilter);
      if (ackFilter !== 'all') params.set('acknowledged', ackFilter);

      const resp = await fetch(apiUrl(`/api/security-alerts/dashboard?${params.toString()}`), {
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const body = await readJsonResponse(resp, 'Failed to load Main Admin security alerts.');
      if (resp.status === 401) {
        setMainAdminServerSession(null);
        throw new Error(body.error || 'Main Admin session expired. Please sign in again.');
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to load Main Admin security alerts.');
      }
      setDashboard(body);
      if (body.policy) {
        setAlertsEnabled(Boolean(body.policy.alertsEnabled));
        setFailedThreshold(Number(body.policy.failedAttemptThreshold || 3));
        setCooldownSeconds(Number(body.policy.cooldownSeconds || 60));
        setPreferredChannel(body.policy.preferredChannel || 'auto');
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to fetch security alerts.');
    } finally {
      setLoading(false);
    }
  }, [mainAdminServerToken, isNonMainRole, severityFilter, eventFilter, ackFilter, setMainAdminServerSession]);

  useEffect(() => {
    if (hasMainAdminSession) {
      void loadDashboard();
    }
  }, [hasMainAdminSession, loadDashboard]);

  const handleMainAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'main_admin',
          email: authEmail.trim(),
          password: authPassword
        })
      });
      const body = await readJsonResponse(resp, 'Main Admin sign-in failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Main Admin sign-in failed.');
      }
      if (body.mfaRequired || !body.token) {
        throw new Error(
          'Multi-factor authentication is enabled. Please sign in through the Main Admin Login Portal to complete 2FA verification.'
        );
      }
      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName || 'Main Admin',
        role: 'main_admin'
      });
      setAuthPassword('');
      onFlash?.('Main Admin session verified for Security Alerts.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSavePolicy = async (overrideEnabled?: boolean) => {
    if (!mainAdminServerToken || isNonMainRole) return;
    const nextEnabled = typeof overrideEnabled === 'boolean' ? overrideEnabled : alertsEnabled;
    setAlertsEnabled(nextEnabled);
    setSavingPolicy(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/security-alerts/policy'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          alertsEnabled: nextEnabled,
          failedAttemptThreshold: failedThreshold,
          cooldownSeconds,
          preferredChannel
        })
      });
      const body = await readJsonResponse(resp, 'Failed to save security alert policy.');
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to save security alert policy.');
      }
      const msg = 'Main Admin security alert policy updated.';
      setInfoBanner(msg);
      onFlash?.(msg);
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save policy.');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleVerifyIntegration = async () => {
    if (!mainAdminServerToken || isNonMainRole) return;
    setVerifying(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/security-alerts/verify'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        }
      });
      const body = await readJsonResponse(resp, 'Verification request failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Verification request failed.');
      }
      if (body.verified) {
        const msg = `Backend security alert delivery verified via ${body.dispatchChannel}.`;
        setInfoBanner(msg);
        onFlash?.(msg);
      } else {
        setErrorBanner(
          `${body.dispatchStatus}: ${body.providerResponse || 'Backend verification did not complete.'}`
        );
      }
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to verify backend integration.');
    } finally {
      setVerifying(false);
    }
  };

  const handleAcknowledge = async (id: string) => {
    if (!mainAdminServerToken || isNonMainRole) return;
    setAcknowledgingId(id);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl(`/api/security-alerts/${encodeURIComponent(id)}/acknowledge`), {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const body = await readJsonResponse(resp, 'Failed to acknowledge security alert.');
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to acknowledge security alert.');
      }
      const msg =
        id === 'ALL'
          ? `Acknowledged ${body.count || 0} unread security alert(s).`
          : `Security alert ${id} acknowledged.`;
      setInfoBanner(msg);
      onFlash?.(msg);
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to acknowledge alert.');
    } finally {
      setAcknowledgingId(null);
    }
  };

  // Non-Main Admin role strictly blocked
  if (isNonMainRole) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-xs space-y-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-700 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Restricted: Main Admin Only
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Security alerts, suspicious activity logs, and the private alert channel are strictly reserved for the Main Admin. State Admins and District Admins cannot view or configure security alert controls.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated gate: Main Admin only (no State/District options)
  if (!hasMainAdminSession) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs max-w-xl mx-auto space-y-5 text-xs">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-slate-900 text-[#fbbf24] rounded-xl shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Main Admin Security Alert System
            </h3>
            <p className="text-slate-600 mt-0.5 leading-relaxed">
              Sign in with your Main Admin credentials to inspect unauthorized login attempts, repeated failures, suspicious activity logs, and private backend alert status.
            </p>
          </div>
        </div>

        {authError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleMainAdminLogin} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Main Admin Email"
              className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Main Admin Password"
              className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={authBusy}
            className="min-h-[44px] w-full px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-[#fbbf24] font-bold rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>{authBusy ? 'Verifying...' : 'Verify Main Admin Session'}</span>
          </button>
        </form>
      </div>
    );
  }

  const integration = dashboard?.integrationStatus;
  const stats = dashboard?.stats;

  return (
    <div className="space-y-6 text-xs">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-amber-500/15 border border-amber-400/40 rounded-xl text-[#fbbf24] shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-white">
                Main Admin Security Alert System
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[#fbbf24] font-mono text-[10px] font-bold border border-slate-700">
                MAIN ADMIN ONLY
              </span>
            </div>
            <p className="text-slate-300 mt-1 leading-relaxed">
              Detects unauthorized login attempts, repeated failed logins, token probes, and suspicious account activity. External alerts are dispatched strictly to the private backend-configured Main Admin contact.
              {mainAdminServerName ? ` Verified session: ${mainAdminServerName}.` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={loading}
          className="min-h-[42px] px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing...' : 'Refresh Logs'}</span>
        </button>
      </div>

      {/* Flash Banners */}
      {errorBanner && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorBanner}</span>
        </div>
      )}
      {infoBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>{infoBanner}</span>
        </div>
      )}

      {/* Honest Backend Integration Status Banner */}
      {integration && (
        <div
          className={`rounded-2xl p-5 border space-y-3 ${
            integration.integrationState === 'verified_active'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              {integration.integrationState === 'verified_active' ? (
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold">
                  {integration.integrationState === 'verified_active'
                    ? 'Verified & Active — Private Main Admin Security Dispatch Operational'
                    : integration.integrationState === 'configured_unverified'
                    ? 'Backend Credentials Present — Live Verification Pending'
                    : 'Security Alerts Not Active Yet — Pending Backend Configuration'}
                </h3>
                <p className="leading-relaxed">{integration.statusMessage}</p>
                {integration.verifiedAt && integration.verifiedChannel && (
                  <p className="text-[11px] font-mono text-emerald-800">
                    Verified Channel: {integration.verifiedChannel} · Last Verified:{' '}
                    {new Date(integration.verifiedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={verifying}
              onClick={() => void handleVerifyIntegration()}
              className="min-h-[42px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-[#fbbf24] font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {verifying ? 'Sending Test Alert...' : 'Verify & Send Test Security Alert'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
            {[
              {
                label: 'Secret Admin Phone Env',
                ready: integration.secretPhoneConfigured,
                stateLabel: integration.secretPhoneConfigured ? 'Ready' : 'Pending',
                detail: ''
              },
              {
                label: 'WhatsApp Cloud Channel',
                ready: integration.whatsappChannelReady,
                stateLabel: integration.whatsappChannelReady ? 'Ready' : 'Pending',
                detail: ''
              },
              {
                label: 'Twilio SMS Fallback',
                ready: integration.smsChannelReady,
                stateLabel: integration.smsChannelReady ? 'Ready' : 'Pending',
                detail: ''
              },
              {
                label: 'Resend Email Gateway',
                ready: integration.emailChannelReady,
                stateLabel: integration.emailChannelReady ? 'Configured' : 'Pending',
                detail:
                  integration.resendStatusLabel ||
                  (integration.emailFromPreview ? `From: ${integration.emailFromPreview}` : '')
              }
            ].map((ch) => (
              <div
                key={ch.label}
                className="px-3 py-2 rounded-xl bg-white/80 border border-slate-200 flex flex-col justify-between gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{ch.label}</span>
                  <span
                    className={`font-bold ${
                      ch.ready ? 'text-emerald-700' : 'text-amber-800'
                    }`}
                  >
                    {ch.stateLabel}
                  </span>
                </div>
                {ch.detail && (
                  <span className="text-[10px] text-slate-600 leading-snug">
                    {ch.detail}
                    {integration.emailFromPreview && ch.label.includes('Resend')
                      ? ` · Sender: ${integration.emailFromPreview}`
                      : ''}
                  </span>
                )}
              </div>
            ))}
          </div>

          {integration.missingBackendEnvVars.length > 0 && (
            <div className="p-3 rounded-xl bg-white border border-amber-200 text-[11px] text-slate-700">
              <strong className="text-slate-900">Missing backend environment variables:</strong>{' '}
              <span className="font-mono">{integration.missingBackendEnvVars.join(', ')}</span>. All detected security events continue to be saved in the local timestamped security log below until live backend delivery is configured and verified.
            </div>
          )}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Total Security Events</div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {stats?.total_count ?? 0}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Unacknowledged Alerts</div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {stats?.unacknowledged_count ?? 0}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">High / Critical Unread</div>
          <div className="text-2xl font-black text-red-700 mt-1">
            {stats?.high_critical_unread ?? 0}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Sent to Private Channel</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {stats?.sent_count ?? 0}
          </div>
        </div>
      </div>

      {/* Main Admin Policy Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-700" />
              <span>Main Admin Detection &amp; Private Dispatch Policy</span>
            </h3>
            <p className="text-slate-500 mt-0.5">
              Secret Main Admin phone number and provider tokens remain strictly inside backend environment variables and are never shown in the browser.
            </p>
          </div>
          <button
            type="button"
            disabled={savingPolicy}
            onClick={() => void handleSavePolicy(!alertsEnabled)}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60 ${
              alertsEnabled
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{alertsEnabled ? 'External Alerts Enabled' : 'External Alerts Paused'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Failed Login Threshold (2–10)</span>
            <input
              type="number"
              min={2}
              max={10}
              value={failedThreshold}
              onChange={(e) => setFailedThreshold(Number(e.target.value) || 3)}
              className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Duplicate Cooldown (10–3600 sec)</span>
            <input
              type="number"
              min={10}
              max={3600}
              value={cooldownSeconds}
              onChange={(e) => setCooldownSeconds(Number(e.target.value) || 60)}
              className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700">Preferred Private Channel</span>
            <select
              value={preferredChannel}
              onChange={(e) =>
                setPreferredChannel(
                  e.target.value as 'auto' | 'whatsapp' | 'sms' | 'email'
                )
              }
              className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
            >
              <option value="auto">Auto (WhatsApp → SMS → Email)</option>
              <option value="whatsapp">WhatsApp Business Cloud API</option>
              <option value="sms">Twilio SMS Fallback</option>
              <option value="email">Resend Email Fallback</option>
            </select>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={savingPolicy}
            onClick={() => void handleSavePolicy()}
            className="min-h-[42px] px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {savingPolicy ? 'Saving Policy...' : 'Save Security Policy'}
          </button>
        </div>
      </div>

      {/* Security Alert Logs & Timestamps */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700" />
              <span>Security Alert Logs &amp; Timestamps</span>
            </h3>
            <p className="text-slate-500 mt-0.5">
              Immutable chronological security events visible strictly to Main Admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>

            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              {EVENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={ackFilter}
              onChange={(e) =>
                setAckFilter(e.target.value as 'all' | 'unread' | 'acknowledged')
              }
              className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Review States</option>
              <option value="unread">Unacknowledged Only</option>
              <option value="acknowledged">Acknowledged Only</option>
            </select>

            {(stats?.unacknowledged_count || 0) > 0 && (
              <button
                type="button"
                disabled={acknowledgingId === 'ALL'}
                onClick={() => void handleAcknowledge('ALL')}
                className="min-h-[40px] px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Acknowledge All</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-200 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Alert ID &amp; Timestamp</th>
                <th className="px-4 py-3">Severity &amp; Event</th>
                <th className="px-4 py-3">Target &amp; Source IP</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Private Dispatch Status</th>
                <th className="px-4 py-3 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!dashboard?.alerts.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No security alerts match the current filters.
                  </td>
                </tr>
              ) : (
                dashboard.alerts.map((alert) => {
                  const sevClass =
                    alert.severity === 'CRITICAL'
                      ? 'bg-red-100 text-red-800 border-red-200'
                      : alert.severity === 'HIGH'
                      ? 'bg-amber-100 text-amber-900 border-amber-200'
                      : alert.severity === 'MEDIUM'
                      ? 'bg-blue-100 text-blue-900 border-blue-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200';
                  return (
                    <tr key={alert.id} className="hover:bg-slate-50 align-top">
                      <td className="px-4 py-3 font-mono text-[11px]">
                        <div className="font-bold text-slate-900">{alert.id}</div>
                        <div className="text-slate-500 mt-0.5">
                          {new Date(alert.createdAt).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Attempts: {alert.attemptCount}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border font-bold text-[10px] ${sevClass}`}
                        >
                          {alert.severity}
                        </span>
                        <div className="font-bold text-slate-900 mt-1">
                          {formatEventTypeLabel(alert.eventType)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 break-all">
                          {alert.targetAccount}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          IP: {alert.sourceIp}
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-xs text-slate-700 leading-relaxed">
                        {alert.summary}
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <div
                          className={`font-bold ${
                            alert.dispatchStatus === 'Sent'
                              ? 'text-emerald-700'
                              : alert.dispatchStatus === 'Failed'
                              ? 'text-red-700'
                              : 'text-amber-800'
                          }`}
                        >
                          {alert.dispatchStatus}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {alert.dispatchChannel}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {alert.providerResponse}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {alert.acknowledged ? (
                          <div className="text-[11px] text-emerald-700 font-semibold">
                            Acknowledged
                            {alert.acknowledgedAt && (
                              <div className="text-[10px] text-slate-400">
                                {new Date(alert.acknowledgedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={acknowledgingId === alert.id}
                            onClick={() => void handleAcknowledge(alert.id)}
                            className="min-h-[38px] px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg cursor-pointer disabled:opacity-60"
                          >
                            {acknowledgingId === alert.id ? 'Saving...' : 'Acknowledge'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
