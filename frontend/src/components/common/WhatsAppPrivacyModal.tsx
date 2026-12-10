import React, { useState } from 'react';
import { ShieldCheck, X, CheckCircle2, AlertCircle, Lock, BellOff, RefreshCw } from 'lucide-react';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';
import { OFFICIAL_WHATSAPP_DISPLAY } from '../../utils/whatsappHelper';

interface WhatsAppPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPhone?: string;
}

export const WhatsAppPrivacyModal: React.FC<WhatsAppPrivacyModalProps> = ({
  isOpen,
  onClose,
  initialPhone = ''
}) => {
  const [phone, setPhone] = useState(initialPhone.replace(/\D/g, '').slice(-10));
  const [loadedPhone, setLoadedPhone] = useState<string | null>(null);
  const [consentGranted, setConsentGranted] = useState(true);
  const [allowRegistrationAlerts, setAllowRegistrationAlerts] = useState(true);
  const [allowIdAlerts, setAllowIdAlerts] = useState(true);
  const [allowApprovalRejectionAlerts, setAllowApprovalRejectionAlerts] = useState(true);
  const [allowStatusAlerts, setAllowStatusAlerts] = useState(true);
  const [anonymizeLogs, setAnonymizeLogs] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoadPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit WhatsApp number.');
      return;
    }
    setBusy(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/whatsapp/privacy/preferences?phone=${encodeURIComponent(digits)}`)
      );
      const body = await readJsonResponse(resp, 'Could not load preferences.');
      if (!resp.ok) throw new Error(body.error || 'Could not load preferences.');
      setLoadedPhone(body.maskedPhone || digits);
      setConsentGranted(Boolean(body.consentGranted));
      setAllowRegistrationAlerts(Boolean(body.allowRegistrationAlerts));
      setAllowIdAlerts(Boolean(body.allowIdAlerts));
      setAllowApprovalRejectionAlerts(Boolean(body.allowApprovalRejectionAlerts));
      setAllowStatusAlerts(Boolean(body.allowStatusAlerts));
      setStatusMsg(
        body.found
          ? `Loaded saved WhatsApp privacy settings for ${body.maskedPhone}.`
          : `No prior consent record found for ${body.maskedPhone}. You can configure your preferences below.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach WhatsApp privacy service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePreferences = async (optOutAll?: boolean) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMsg('Please enter your 10-digit WhatsApp number first.');
      return;
    }
    const nextGranted = optOutAll === true ? false : consentGranted;
    if (optOutAll === true) {
      setConsentGranted(false);
    }

    setBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/privacy/preferences'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: digits,
          consentGranted: nextGranted,
          allowRegistrationAlerts,
          allowIdAlerts,
          allowApprovalRejectionAlerts,
          allowStatusAlerts,
          anonymizeLogs
        })
      });
      const body = await readJsonResponse(resp, 'Failed to save privacy preferences.');
      if (!resp.ok) throw new Error(body.error || 'Failed to save privacy preferences.');
      setLoadedPhone(body.maskedPhone);
      setAnonymizeLogs(false);
      setStatusMsg(
        nextGranted
          ? `WhatsApp notification consent saved for ${body.maskedPhone}.`
          : `Opted out successfully for ${body.maskedPhone}. Automated WhatsApp alerts are stopped${
              body.anonymizedCount > 0 ? ` and ${body.anonymizedCount} log record(s) masked` : ''
            }.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save privacy preferences.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl shadow-2xl overflow-hidden text-[#ecfdf5] flex flex-col max-h-[90vh]">
        <div className="bg-[#064e3b] px-5 py-4 border-b border-[#fbbf24]/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#fbbf24]" />
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                WhatsApp Consent &amp; Privacy Controls
              </h3>
              <p className="text-[11px] text-[#fde68a]">
                Official Sender: {OFFICIAL_WHATSAPP_DISPLAY} · WhatsApp Business Platform API
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#022c22] text-emerald-200 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Close WhatsApp Privacy Controls"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#064e3b]/80 border border-emerald-700 space-y-1">
            <p className="font-bold text-[#fde68a] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Your Data &amp; Consent Guarantee</span>
            </p>
            <p className="text-[11px] text-[#d1fae5] leading-relaxed">
              KOTA GROUP INDIA only sends automated WhatsApp notifications (Registration Received, Application ID, Approval, Rejection, and Application Status) with your consent. You can opt out or customize alert categories anytime.
            </p>
          </div>

          <form onSubmit={handleLoadPreferences} className="space-y-2">
            <label className="block font-bold text-[#fde68a]">
              Enter Your 10-Digit WhatsApp Number
            </label>
            <div className="flex gap-2">
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit WhatsApp mobile number"
                className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#064e3b] border border-emerald-700 text-white font-mono"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] font-black cursor-pointer shrink-0 flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                <span>Check</span>
              </button>
            </div>
            {loadedPhone && (
              <p className="text-[11px] text-[#a7f3d0]">Active Number: {loadedPhone}</p>
            )}
          </form>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950 border border-red-400 text-red-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#064e3b]/60 border border-emerald-700 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGranted}
                onChange={(e) => setConsentGranted(e.target.checked)}
                className="mt-0.5 rounded accent-[#fbbf24]"
              />
              <div>
                <span className="font-black text-white block">
                  Allow Automated WhatsApp Notifications from KOTA GROUP INDIA
                </span>
                <span className="text-[11px] text-[#a7f3d0]">
                  Uncheck to pause or opt out of all automated messages.
                </span>
              </div>
            </label>

            <div className={`pl-6 space-y-2 border-l border-emerald-700 ${!consentGranted ? 'opacity-50' : ''}`}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!consentGranted}
                  checked={allowRegistrationAlerts}
                  onChange={(e) => setAllowRegistrationAlerts(e.target.checked)}
                  className="accent-[#fbbf24]"
                />
                <span>Registration Received confirmations</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!consentGranted}
                  checked={allowIdAlerts}
                  onChange={(e) => setAllowIdAlerts(e.target.checked)}
                  className="accent-[#fbbf24]"
                />
                <span>Application ID Generated alerts</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!consentGranted}
                  checked={allowApprovalRejectionAlerts}
                  onChange={(e) => setAllowApprovalRejectionAlerts(e.target.checked)}
                  className="accent-[#fbbf24]"
                />
                <span>Main Admin Approval &amp; Rejection decisions</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!consentGranted}
                  checked={allowStatusAlerts}
                  onChange={(e) => setAllowStatusAlerts(e.target.checked)}
                  className="accent-[#fbbf24]"
                />
                <span>9-Stage Application Status &amp; Regional Updates</span>
              </label>
            </div>

            <div className="pt-2 border-t border-emerald-800">
              <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[#fde68a]">
                <input
                  type="checkbox"
                  checked={anonymizeLogs}
                  onChange={(e) => setAnonymizeLogs(e.target.checked)}
                  className="mt-0.5 accent-[#fbbf24]"
                />
                <span>
                  Mask my phone number in past WhatsApp delivery audit logs upon saving
                </span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSavePreferences(true)}
              className="px-4 py-2.5 rounded-xl bg-red-950 hover:bg-red-900 border border-red-500/60 text-red-200 font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <BellOff className="w-3.5 h-3.5" />
              <span>Opt Out Immediately</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleSavePreferences(false)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] font-black cursor-pointer"
            >
              Save Privacy Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
