import React, { useState, useEffect } from 'react';
import {
  Lock,
  ShieldCheck,
  KeyRound,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useKect } from './KectContext';

interface KectMainAdminAuthPanelProps {
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  compact?: boolean;
}

type AuthPanelMode = 'login' | 'mfa_challenge' | 'forgot_verify' | 'forgot_reset';

export const KectMainAdminAuthPanel: React.FC<KectMainAdminAuthPanelProps> = ({
  title = 'Main Admin Authentication',
  subtitle = 'Restricted to the authorized KECT INDIA Main Admin only.',
  onSuccess,
  onCancel,
  compact = false
}) => {
  const {
    mainAdminStatus,
    fetchMainAdminStatus,
    loginKectAdmin,
    verifyMainAdminMfa,
    requestMainAdminRecoveryOtp,
    verifyMainAdminRecovery,
    completeMainAdminPasswordReset
  } = useKect();

  const [mode, setMode] = useState<AuthPanelMode>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // MFA challenge fields
  const [mfaChallengeToken, setMfaChallengeToken] = useState('');
  const [mfaTotpCode, setMfaTotpCode] = useState('');
  const [mfaBackupCode, setMfaBackupCode] = useState('');
  const [mfaUseBackup, setMfaUseBackup] = useState(false);

  // Forgot-password verify fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMethod, setForgotMethod] = useState<'recovery_key' | 'email_otp'>('recovery_key');
  const [forgotTrustReg, setForgotTrustReg] = useState('');
  const [forgotRecoveryKey, setForgotRecoveryKey] = useState('');
  const [otpChallengeId, setOtpChallengeId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpSentMsg, setOtpSentMsg] = useState<string | null>(null);

  // Forgot-password reset fields
  const [resetToken, setResetToken] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetNewRecoveryKey, setResetNewRecoveryKey] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);

  useEffect(() => {
    fetchMainAdminStatus().catch(() => {});
  }, [fetchMainAdminStatus]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const result = await loginKectAdmin({
        email: loginEmail.trim(),
        password: loginPassword,
        role: 'main_admin'
      });
      if ('mfaRequired' in result && result.mfaRequired) {
        setMfaChallengeToken(result.challengeToken);
        setMfaTotpCode('');
        setMfaBackupCode('');
        setMfaUseBackup(false);
        setLoginPassword('');
        setNotice('Password verified. Enter your 6-digit Authenticator App code.');
        setMode('mfa_challenge');
        return;
      }
      setLoginPassword('');
      onSuccess?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Main Admin sign-in failed.';
      setError(msg);
      if (msg.toLowerCase().includes('not initialized')) {
        await fetchMainAdminStatus().catch(() => {});
      }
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
      await verifyMainAdminMfa(
        mfaUseBackup
          ? { challengeToken: mfaChallengeToken, backupCode: mfaBackupCode.trim() }
          : { challengeToken: mfaChallengeToken, code: mfaTotpCode.trim() }
      );
      setMfaChallengeToken('');
      setMfaTotpCode('');
      setMfaBackupCode('');
      onSuccess?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'MFA verification failed.';
      setError(msg);
      if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('re-authenticate')) {
        setMfaChallengeToken('');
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
      setError('Enter the authorized Main Admin email first.');
      return;
    }
    setBusy(true);
    try {
      const res = await requestMainAdminRecoveryOtp(forgotEmail.trim());
      if (res.sent && res.challengeId) {
        setOtpChallengeId(res.challengeId);
        setOtpSentMsg('Verification code sent to the authorized Main Admin email (valid for 10 minutes).');
      } else {
        setError(
          'Email OTP gateway is unavailable in this runtime. Verify your identity using your Master Recovery Key and Trust Registration number.'
        );
        setForgotMethod('recovery_key');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to dispatch OTP.');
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
      const res = await verifyMainAdminRecovery(payload);
      setResetToken(res.resetToken);
      setForgotRecoveryKey('');
      setOtpCode('');
      setMode('forgot_reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Identity verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (resetNewPass.length < 10) {
      setError('New password must be at least 10 characters long with upper, lower, number & symbol.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setError('New Password and Confirm New Password do not match.');
      return;
    }
    setBusy(true);
    try {
      await completeMainAdminPasswordReset({
        resetToken,
        newPassword: resetNewPass,
        confirmPassword: resetConfirmPass,
        newRecoverySecret: resetNewRecoveryKey.trim() || undefined
      });
      setResetToken('');
      setResetNewPass('');
      setResetConfirmPass('');
      setResetNewRecoveryKey('');
      setLoginEmail(forgotEmail.trim());
      setLoginPassword('');
      setNotice('Main Admin password updated cleanly. Please sign in with your new password.');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`bg-[#241208] border-2 border-amber-500 rounded-3xl w-full ${
        compact ? 'p-5' : 'max-w-md p-6 sm:p-7'
      } text-amber-50 shadow-2xl relative space-y-4`}
    >
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-amber-400 hover:text-white p-1.5 rounded-lg bg-black/40 cursor-pointer text-xs font-bold"
          aria-label="Close Main Admin authentication"
        >
          ✕
        </button>
      )}

      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-300 shadow-md">
          {mode === 'forgot_verify' || mode === 'forgot_reset' ? (
            <KeyRound className="w-6 h-6" />
          ) : (
            <Lock className="w-6 h-6" />
          )}
        </div>
        <h3 className="text-base sm:text-lg font-black text-amber-100">
          {mode === 'forgot_verify'
            ? 'Main Admin Password Recovery'
            : mode === 'forgot_reset'
            ? 'Set New Main Admin Password'
            : title}
        </h3>
        <p className="text-xs text-amber-200/80 leading-relaxed">
          {mode === 'forgot_verify'
            ? 'Verify authorized Main Admin identity before resetting the password. Subordinate roles are blocked.'
            : mode === 'forgot_reset'
            ? 'Identity verified. Choose a strong new Main Admin password to activate immediately.'
            : subtitle}
        </p>
      </div>

      {notice && (
        <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* MODE 2: MAIN ADMIN SIGN IN */}
      {mode === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-amber-300 font-bold mb-1">Main Admin Login Email *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-amber-400/70 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                autoFocus
                autoComplete="username"
                placeholder="Authorized Main Admin Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-amber-300 font-bold mb-1">Main Admin Password *</label>
            <div className="relative">
              <input
                type={showLoginPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter Main Admin Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 pr-10 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => setShowLoginPass(!showLoginPass)}
                className="absolute right-3 top-2.5 text-amber-400/80 hover:text-amber-200 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-black rounded-xl text-xs sm:text-sm hover:from-amber-400 hover:to-amber-500 shadow-md cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Verifying Credentials...' : 'Sign In as Main Admin'}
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
              className="text-[11px] font-bold text-amber-300 hover:text-amber-100 underline cursor-pointer"
            >
              Forgot Password?
            </button>
            <span className="text-[10px] text-amber-300/60 font-mono">BCRYPT-12 · MAIN ADMIN ONLY</span>
          </div>
        </form>
      )}

      {/* MODE 2B: MFA VERIFICATION */}
      {mode === 'mfa_challenge' && (
        <form onSubmit={handleMfaVerifySubmit} className="space-y-3.5 text-xs">
          {!mfaUseBackup ? (
            <div>
              <label className="block text-amber-300 font-bold mb-1">6-Digit Authenticator App Code *</label>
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
                className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono text-center tracking-[0.35em]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-amber-300 font-bold mb-1">Single-Use Backup Code *</label>
              <input
                type="text"
                required
                autoFocus
                autoComplete="off"
                placeholder="XXXX-XXXX"
                value={mfaBackupCode}
                onChange={(e) => setMfaBackupCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono text-center tracking-widest"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-stone-950 font-black rounded-xl text-xs sm:text-sm cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Verifying MFA Code...' : 'Verify & Sign In'}
          </button>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMfaUseBackup(!mfaUseBackup);
              }}
              className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
            >
              {mfaUseBackup ? 'Use Authenticator Code' : 'Use Backup Code'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMfaChallengeToken('');
                setError(null);
                setNotice(null);
                setMode('login');
              }}
              className="text-[11px] text-amber-200/70 hover:text-white cursor-pointer"
            >
              Back
            </button>
          </div>
        </form>
      )}

      {/* MODE 3: FORGOT PASSWORD — STEP 1 (VERIFY IDENTITY) */}
      {mode === 'forgot_verify' && (
        <form onSubmit={handleVerifyIdentity} className="space-y-3 text-xs">
          <div>
            <label className="block text-amber-300 font-bold mb-1">Authorized Main Admin Email *</label>
            <input
              type="email"
              required
              autoComplete="username"
              placeholder="Enter Authorized Main Admin Email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-black/40 p-1 rounded-xl border border-amber-900/50">
            <button
              type="button"
              onClick={() => setForgotMethod('recovery_key')}
              className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                forgotMethod === 'recovery_key' ? 'bg-amber-500 text-stone-950' : 'text-amber-200'
              }`}
            >
              Master Recovery Key
            </button>
            <button
              type="button"
              onClick={() => setForgotMethod('email_otp')}
              className={`py-1.5 rounded-lg font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                forgotMethod === 'email_otp' ? 'bg-amber-500 text-stone-950' : 'text-amber-200'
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
                className="w-full py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-500/40 font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {otpChallengeId ? 'Resend Email Verification OTP' : 'Send Email Verification OTP'}
              </button>
              {otpSentMsg && <p className="text-[11px] text-emerald-300">{otpSentMsg}</p>}
              {otpChallengeId && (
                <div>
                  <label className="block text-amber-300 font-bold mb-1">6-Digit Email OTP *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono text-center tracking-widest"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div>
                <label className="block text-amber-300 font-bold mb-1">Trust Statutory Reg. Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 176/2008"
                  value={forgotTrustReg}
                  onChange={(e) => setForgotTrustReg(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-amber-300 font-bold mb-1">Master Recovery Key *</label>
                <input
                  type="password"
                  required
                  autoComplete="off"
                  placeholder="Enter your Master Recovery Key"
                  value={forgotRecoveryKey}
                  onChange={(e) => setForgotRecoveryKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={busy || (forgotMethod === 'email_otp' && !otpChallengeId)}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-black rounded-xl text-xs sm:text-sm hover:from-amber-400 hover:to-amber-500 shadow-md cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Verifying Identity...' : 'Verify Main Admin Identity'}
          </button>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode('login');
            }}
            className="w-full py-1.5 text-[11px] font-bold text-amber-300 hover:text-amber-100 flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Main Admin Sign In</span>
          </button>
        </form>
      )}

      {/* MODE 4: FORGOT PASSWORD — STEP 2 (COMPLETE RESET) */}
      {mode === 'forgot_reset' && (
        <form onSubmit={handleCompleteReset} className="space-y-3 text-xs">
          <div>
            <label className="block text-amber-300 font-bold mb-1">New Main Admin Password *</label>
            <div className="relative">
              <input
                type={showResetPass ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Min 8 characters"
                value={resetNewPass}
                onChange={(e) => setResetNewPass(e.target.value)}
                className="w-full px-3.5 py-2.5 pr-10 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100"
              />
              <button
                type="button"
                onClick={() => setShowResetPass(!showResetPass)}
                className="absolute right-3 top-2.5 text-amber-400/80 hover:text-amber-200 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showResetPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-amber-300 font-bold mb-1">Confirm New Password *</label>
            <input
              type={showResetPass ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={resetConfirmPass}
              onChange={(e) => setResetConfirmPass(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100"
            />
          </div>

          <div>
            <label className="block text-amber-300/90 font-bold mb-1">
              Update Master Recovery Key (Optional)
            </label>
            <input
              type="password"
              minLength={6}
              autoComplete="off"
              placeholder="Leave blank to keep existing key"
              value={resetNewRecoveryKey}
              onChange={(e) => setResetNewRecoveryKey(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-stone-950 font-black rounded-xl text-xs sm:text-sm hover:from-emerald-400 hover:to-emerald-500 shadow-md cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Resetting Password...' : 'Confirm & Activate New Password'}
          </button>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode('login');
            }}
            className="w-full py-1.5 text-[11px] font-bold text-amber-300 hover:text-amber-100 cursor-pointer"
          >
            Cancel Reset
          </button>
        </form>
      )}
    </div>
  );
};
