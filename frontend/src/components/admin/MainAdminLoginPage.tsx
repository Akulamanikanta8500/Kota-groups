import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Timer
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';

interface MainAdminLoginPageProps {
  onClose: () => void;
  onSuccess: () => void;
  onOpenRegionalWhatsApp?: () => void;
}

type AuthPageMode = 'login' | 'mfa_challenge' | 'forgot_verify' | 'forgot_reset';

interface MainAdminStatusResponse {
  role?: string;
  displayLabel?: string;
  backendVerified: boolean;
  databaseVerified: boolean;
  rateLimitingActive: boolean;
  sessionTtlMinutes: number;
  legacyPinDisabled: boolean;
  redacted?: boolean;
  setupOpen?: boolean;
}

function getPasswordChecks(pwd: string) {
  return {
    length: pwd.length >= 10,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    digit: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd)
  };
}

export const MainAdminLoginPage: React.FC<MainAdminLoginPageProps> = ({
  onClose,
  onSuccess,
  onOpenRegionalWhatsApp
}) => {
  const { setMainAdminServerSession } = useApp();

  const [checkingBackend, setCheckingBackend] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [status, setStatus] = useState<MainAdminStatusResponse | null>(null);
  const [mode, setMode] = useState<AuthPageMode>('login');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Sign-In fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // MFA challenge fields
  const [challengeToken, setChallengeToken] = useState('');
  const [mfaAccountLabel, setMfaAccountLabel] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [mfaTotpCode, setMfaTotpCode] = useState('');
  const [mfaBackupCode, setMfaBackupCode] = useState('');

  // Forgot Password fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMethod, setForgotMethod] = useState<'recovery_key' | 'email_otp'>('recovery_key');
  const [forgotTrustReg, setForgotTrustReg] = useState('');
  const [forgotRecoveryKey, setForgotRecoveryKey] = useState('');
  const [otpChallengeId, setOtpChallengeId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpSentMsg, setOtpSentMsg] = useState<string | null>(null);

  const [resetToken, setResetToken] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetNewRecoveryKey, setResetNewRecoveryKey] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);

  const loadBackendStatus = useCallback(async () => {
    setCheckingBackend(true);
    setStatusError(null);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/main-status'));
      const data = await readJsonResponse<MainAdminStatusResponse & { error?: string }>(
        resp,
        'Failed to verify Super Main Admin backend authentication status.'
      );
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to verify Super Main Admin backend authentication status.');
      }
      setStatus(data);
    } catch (err) {
      setStatus(null);
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Secure backend authentication server is unreachable. Super Main Admin login is paused until verified.'
      );
    } finally {
      setCheckingBackend(false);
    }
  }, []);

  useEffect(() => {
    void loadBackendStatus();
  }, [loadBackendStatus]);

  const activeResetChecks = useMemo(() => getPasswordChecks(resetNewPass), [resetNewPass]);

  const backendVerified = Boolean(status?.backendVerified && status?.databaseVerified);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!backendVerified) {
      setError('Backend authentication and database verification required before signing in.');
      return;
    }

    setBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
          role: 'main_admin'
        })
      });
      const body = await readJsonResponse(resp, 'Super Main Admin authentication failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Super Main Admin authentication failed.');
      }

      if (body.mfaRequired && body.challengeToken) {
        setChallengeToken(body.challengeToken);
        setMfaAccountLabel(body.displayName || loginEmail.trim());
        setLoginPassword('');
        setMfaTotpCode('');
        setMfaBackupCode('');
        setUseBackupCode(false);
        setNotice('Password verified. Enter the 6-digit code from your Authenticator App to complete sign-in.');
        setMode('mfa_challenge');
        return;
      }

      if (body.role !== 'main_admin' || !body.token) {
        throw new Error('Restricted: Only the authorized Super Main Admin account may sign in here.');
      }

      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName,
        role: 'main_admin',
        expiresAt: body.expiresAt || null,
        mfaEnabled: Boolean(body.mfaEnabled)
      });
      setLoginPassword('');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
      await loadBackendStatus();
    } finally {
      setBusy(false);
    }
  };

  const handleMfaVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/login/mfa-verify'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          useBackupCode
            ? { challengeToken, backupCode: mfaBackupCode.trim() }
            : { challengeToken, code: mfaTotpCode.trim() }
        )
      });
      const body = await readJsonResponse(resp, 'MFA verification failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'MFA verification failed.');
      }
      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName,
        role: 'main_admin',
        expiresAt: body.expiresAt || null,
        mfaEnabled: true
      });
      setChallengeToken('');
      setMfaTotpCode('');
      setMfaBackupCode('');
      onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'MFA verification failed.';
      setError(msg);
      if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('re-authenticate')) {
        setChallengeToken('');
        setMode('login');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async () => {
    setError(null);
    setOtpSentMsg(null);
    if (!forgotEmail.trim()) {
      setError('Enter the authorized Super Main Admin email first.');
      return;
    }
    setBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/main-forgot/request-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim() })
      });
      const body = await readJsonResponse(resp, 'Failed to send verification code.');
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to send verification code.');
      }
      if (body.sent && body.challengeId) {
        setOtpChallengeId(body.challengeId);
        setOtpSentMsg('6-digit recovery code dispatched to the authorized Super Main Admin email (expires in 10 minutes).');
      } else {
        setForgotMethod('recovery_key');
        setError('Email OTP service is not configured. Use your Master Recovery Key and Trust Registration number.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload =
        forgotMethod === 'email_otp' && otpChallengeId
          ? { email: forgotEmail.trim(), challengeId: otpChallengeId, otp: otpCode.trim() }
          : {
              email: forgotEmail.trim(),
              recoverySecret: forgotRecoveryKey.trim(),
              trustRegNumber: forgotTrustReg.trim()
            };
      const resp = await fetch(apiUrl('/api/kect/admin/main-forgot/verify'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await readJsonResponse(resp, 'Identity verification failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Identity verification failed.');
      }
      setResetToken(body.resetToken);
      setForgotRecoveryKey('');
      setOtpCode('');
      setMode('forgot_reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const checks = getPasswordChecks(resetNewPass);
    if (!Object.values(checks).every(Boolean)) {
      setError('New password must satisfy all 5 strength requirements.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setError('New Password and Confirm Password do not match.');
      return;
    }
    setBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/main-forgot/reset'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken,
          newPassword: resetNewPass,
          confirmPassword: resetConfirmPass,
          newRecoverySecret: resetNewRecoveryKey.trim() || undefined
        })
      });
      const body = await readJsonResponse(resp, 'Password reset failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Password reset failed.');
      }
      setResetToken('');
      setResetNewPass('');
      setResetConfirmPass('');
      setResetNewRecoveryKey('');
      setLoginEmail(forgotEmail.trim());
      setLoginPassword('');
      setNotice('Super Main Admin password reset completed. All previous sessions have been closed. Please sign in.');
      setMode('login');
      await loadBackendStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setBusy(false);
    }
  };

  const renderStrengthChecklist = (checks: ReturnType<typeof getPasswordChecks>) => (
    <div className="grid grid-cols-2 gap-1.5 bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]">
      {[
        { ok: checks.length, label: '10+ characters' },
        { ok: checks.upper, label: 'Uppercase (A-Z)' },
        { ok: checks.lower, label: 'Lowercase (a-z)' },
        { ok: checks.digit, label: 'Number (0-9)' },
        { ok: checks.special, label: 'Symbol (!@#$...)' }
      ].map((rule) => (
        <div
          key={rule.label}
          className={`flex items-center gap-1.5 ${rule.ok ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{rule.label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#022c22]/95 backdrop-blur-md overflow-y-auto flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-emerald-900/70 bg-[#011f18]/90 px-4 sm:px-6 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black text-amber-100 tracking-tight">
              KOTA GROUP INDIA — Super Main Admin Login Portal
            </h1>
            <p className="text-[11px] text-emerald-300/80">
              Restricted Access · Authorized Super Main Admin Account Only (role: main_admin)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-xs font-semibold text-emerald-100 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to App</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-5 items-stretch">
          {/* Left Panel: Live Backend & Database Security Verification */}
          <div className="lg:col-span-2 bg-slate-950/90 border border-emerald-800/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 text-slate-200 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Security Verification
                </span>
                <button
                  type="button"
                  onClick={() => void loadBackendStatus()}
                  disabled={checkingBackend}
                  className="text-[11px] text-emerald-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${checkingBackend ? 'animate-spin' : ''}`} />
                  <span>Recheck</span>
                </button>
              </div>

              {checkingBackend ? (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                  Verifying backend authentication service and SQLite database...
                </div>
              ) : backendVerified ? (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-100">Backend &amp; Database Verified</p>
                    <p className="text-[11px] text-emerald-200/80 mt-0.5">
                      Super Main Admin authentication service is active and verified.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Verification Incomplete</p>
                    <p className="text-[11px] mt-0.5">{statusError || 'Backend database check did not pass.'}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    Account Label
                  </span>
                  <span className="font-semibold text-[11px] text-amber-100">
                    {status ? status.displayLabel || 'Super Main Admin' : 'Checking...'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    Access Policy
                  </span>
                  <span className="font-mono text-[11px] text-amber-200">
                    Restricted · Main Admin Only
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-400" />
                    Database Status
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300">
                    {status?.databaseVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-sky-400" />
                    Session Timeout
                  </span>
                  <span className="font-mono text-[11px] text-sky-200">
                    {status ? `${status.sessionTtlMinutes} mins` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    Brute-Force Protection
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300">
                    {status?.rateLimitingActive ? 'Rate Limit + Lockout' : 'Checking'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
              <p className="font-bold text-amber-200 mb-1">Role Isolation Enforced</p>
              State Admins and District Admins cannot view, reset, or alter Super Main Admin credentials or security settings.
            </div>
          </div>

          {/* Right Panel: Auth Form Card */}
          <div className="lg:col-span-3 bg-slate-900 border border-amber-500/40 rounded-2xl p-6 sm:p-7 text-slate-100 shadow-2xl flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-amber-300">
                  {mode === 'mfa_challenge' ? (
                    <Smartphone className="w-5 h-5" />
                  ) : mode === 'forgot_verify' || mode === 'forgot_reset' ? (
                    <KeyRound className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    {mode === 'mfa_challenge'
                      ? 'Two-Factor Verification Required'
                      : mode === 'forgot_verify'
                      ? 'Super Main Admin Password Recovery'
                      : mode === 'forgot_reset'
                      ? 'Create New Super Main Admin Password'
                      : 'Super Main Admin Sign In'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {mode === 'mfa_challenge'
                      ? `Completing sign-in for ${mfaAccountLabel || 'Super Main Admin'}.`
                      : mode === 'forgot_verify'
                      ? 'Verify Super Main Admin ownership via Email OTP or Master Recovery Key.'
                      : mode === 'forgot_reset'
                      ? 'Choose a strong replacement password. All active sessions will be rotated.'
                      : 'Authenticate with your private Super Main Admin email and password.'}
                  </p>
                </div>
              </div>

              {notice && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{notice}</span>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* MODE 1: SUPER MAIN ADMIN SIGN IN */}
              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Super Main Admin Email *</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        autoFocus
                        autoComplete="username"
                        placeholder="Authorized Super Main Admin email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Super Main Admin Password *</label>
                    <div className="relative">
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="Enter your private password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 pr-10 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass(!showLoginPass)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy || !backendVerified}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg cursor-pointer disabled:opacity-50"
                  >
                    {busy ? 'Authenticating...' : 'Authenticate & Access Super Main Admin Dashboard'}
                  </button>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setNotice(null);
                        setForgotEmail(loginEmail);
                        setMode('forgot_verify');
                      }}
                      className="text-xs font-semibold text-amber-300 hover:text-amber-100 underline cursor-pointer"
                    >
                      Forgot / Reset Password?
                    </button>
                    <span className="text-[11px] font-mono text-slate-400">
                      SESSION EXPIRES IN {status?.sessionTtlMinutes ?? 240}M
                    </span>
                  </div>
                </form>
              )}

              {/* MODE 3: MFA TOTP VERIFICATION */}
              {mode === 'mfa_challenge' && (
                <form onSubmit={handleMfaVerifySubmit} className="space-y-4 text-xs">
                  {!useBackupCode ? (
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">
                        6-Digit Authenticator App Code *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        autoFocus
                        autoComplete="one-time-code"
                        placeholder="000000"
                        value={mfaTotpCode}
                        onChange={(e) => setMfaTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-lg text-center tracking-[0.4em] focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">
                        Single-Use MFA Backup Code *
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        autoComplete="off"
                        placeholder="XXXX-XXXX"
                        value={mfaBackupCode}
                        onChange={(e) => setMfaBackupCode(e.target.value.toUpperCase())}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-base text-center tracking-widest focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black rounded-xl text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                  >
                    {busy ? 'Verifying 2FA Code...' : 'Verify & Start Super Main Admin Session'}
                  </button>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setUseBackupCode(!useBackupCode);
                      }}
                      className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
                    >
                      {useBackupCode ? 'Use 6-digit Authenticator Code' : 'Use Single-Use Backup Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChallengeToken('');
                        setError(null);
                        setNotice(null);
                        setMode('login');
                      }}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel Sign In
                    </button>
                  </div>
                </form>
              )}

              {/* MODE 4: FORGOT PASSWORD VERIFY */}
              {mode === 'forgot_verify' && (
                <form onSubmit={handleVerifyIdentity} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Authorized Super Main Admin Email *</label>
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      placeholder="Enter authorized Super Main Admin email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setForgotMethod('recovery_key')}
                      className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                        forgotMethod === 'recovery_key' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      Master Recovery Key
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgotMethod('email_otp')}
                      className={`py-1.5 rounded-lg font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                        forgotMethod === 'email_otp' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      <span>Email OTP</span>
                    </button>
                  </div>

                  {forgotMethod === 'email_otp' ? (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleSendOtp}
                        className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-500/30 font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {otpChallengeId ? 'Resend Email Verification OTP' : 'Send Email Verification OTP'}
                      </button>
                      {otpSentMsg && <p className="text-[11px] text-emerald-300">{otpSentMsg}</p>}
                      {otpChallengeId && (
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">6-Digit Email OTP *</label>
                          <input
                            type="text"
                            required
                            placeholder="Enter 6-digit OTP"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-center tracking-widest"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">
                          Trust Statutory Reg. Number *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter Trust registration number"
                          value={forgotTrustReg}
                          onChange={(e) => setForgotTrustReg(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1">Master Recovery Key *</label>
                        <input
                          type="password"
                          required
                          autoComplete="off"
                          placeholder="Enter Master Recovery Key"
                          value={forgotRecoveryKey}
                          onChange={(e) => setForgotRecoveryKey(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy || (forgotMethod === 'email_otp' && !otpChallengeId)}
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black rounded-xl text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                  >
                    {busy ? 'Verifying...' : 'Verify Super Main Admin Ownership'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('login');
                    }}
                    className="w-full py-1.5 text-xs font-semibold text-amber-300 hover:text-amber-100 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Super Main Admin Sign In</span>
                  </button>
                </form>
              )}

              {/* MODE 5: FORGOT PASSWORD RESET */}
              {mode === 'forgot_reset' && (
                <form onSubmit={handleCompleteReset} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">New Password *</label>
                      <div className="relative">
                        <input
                          type={showResetPass ? 'text' : 'password'}
                          required
                          minLength={10}
                          autoComplete="new-password"
                          placeholder="Create strong password"
                          value={resetNewPass}
                          onChange={(e) => setResetNewPass(e.target.value)}
                          className="w-full px-3 py-2.5 pr-9 bg-slate-950 border border-slate-700 rounded-xl text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetPass(!showResetPass)}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Confirm New Password *</label>
                      <input
                        type={showResetPass ? 'text' : 'password'}
                        required
                        minLength={10}
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        value={resetConfirmPass}
                        onChange={(e) => setResetConfirmPass(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white"
                      />
                    </div>
                  </div>

                  {renderStrengthChecklist(activeResetChecks)}

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Rotate Master Recovery Key (Optional)
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      autoComplete="off"
                      placeholder="Leave blank to retain existing recovery key"
                      value={resetNewRecoveryKey}
                      onChange={(e) => setResetNewRecoveryKey(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-slate-950 font-black rounded-xl text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                  >
                    {busy ? 'Updating Password...' : 'Save New Super Main Admin Password'}
                  </button>
                </form>
              )}
            </div>

            {onOpenRegionalWhatsApp && (
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">Regional WhatsApp Notifications Portal:</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRegionalWhatsApp();
                  }}
                  className="font-semibold text-emerald-400 hover:text-emerald-300 hover:underline cursor-pointer text-left"
                >
                  Open State / District Admin Portal →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
