import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse } from '../../utils/safeJson';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  WhatsAppNotificationEventType,
  buildOfficialWhatsAppChatUrl
} from '../../utils/whatsappHelper';
import {
  MessageCircle,
  ShieldCheck,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Send,
  MapPin,
  Settings,
  Power,
  RotateCcw,
  Megaphone,
  FileCode2,
  KeyRound
} from 'lucide-react';

interface AdminWhatsAppControlProps {
  onFlash?: (msg: string) => void;
}

interface WhatsAppDashboardData {
  adminScope: {
    role: 'main_admin' | 'state_admin' | 'district_admin';
    displayName: string;
    assignedState: string | null;
    assignedDistrict: string | null;
    canEditGlobalSettings: boolean;
  };
  settings: {
    automationEnabled: boolean;
    officialWaDigits: string;
    officialDisplayNumber: string;
    enableRegistrationReceived: boolean;
    enableApplicationIdGenerated: boolean;
    enableApproval: boolean;
    enableRejection: boolean;
    enableApplicationStatus: boolean;
    messageMode: 'text' | 'template';
    templateLanguage: string;
    templates: {
      registrationReceived: string;
      applicationIdGenerated: string;
      approval: string;
      rejection: string;
      applicationStatus: string;
    };
    updatedBy: string;
    updatedAt: string;
  };
  apiStatus: {
    configured: boolean;
    readyForLiveSend: boolean;
    apiVersion: string;
    hasCloudToken: boolean;
    hasPhoneNumberId: boolean;
    hasBusinessAccountId: boolean;
    hasWebhookVerifyToken: boolean;
    hasAppSecret: boolean;
    missingCredentials: string[];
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
    recipient_phone: string;
    maskedPhone: string;
    event_type: WhatsAppNotificationEventType;
    status_label: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    delivery_status: string;
    api_message_id: string | null;
    provider_response: string;
    message_preview: string;
    attempts: number;
    triggered_by: string;
    created_at: string;
  }>;
}

const DELIVERED_OR_SENT_STATUSES = [
  'Accepted by Meta API',
  'Sent',
  'Delivered',
  'Read',
  'Dispatched'
];

export const AdminWhatsAppControl: React.FC<AdminWhatsAppControlProps> = ({ onFlash }) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminServerRole,
    adminAssignedState,
    adminAssignedDistrict,
    setMainAdminServerSession,
    applications,
    ngoApplications,
    allStatesData
  } = useApp();

  // Role-aware server-side authentication state
  const [loginRole, setLoginRole] = useState<'main_admin' | 'state_admin' | 'district_admin'>('main_admin');
  const [authEmail, setAuthEmail] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authState, setAuthState] = useState('Andhra Pradesh');
  const [authDistrict, setAuthDistrict] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [dashboard, setDashboard] = useState<WhatsAppDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // Editable settings form synced from server
  const [settingsForm, setSettingsForm] = useState<WhatsAppDashboardData['settings'] | null>(null);

  // Geographical filters & rules
  const [filterState, setFilterState] = useState('all');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterMandal, setFilterMandal] = useState('');
  const [filterVillage, setFilterVillage] = useState('');
  const [filterEvent, setFilterEvent] = useState('all');
  const [filterDeliveryStatus, setFilterDeliveryStatus] = useState('all');

  const [geoRuleLevel, setGeoRuleLevel] = useState<'state' | 'district' | 'mandal' | 'village'>('state');
  const [geoRuleState, setGeoRuleState] = useState('Andhra Pradesh');
  const [geoRuleDistrict, setGeoRuleDistrict] = useState('');
  const [geoRuleMandal, setGeoRuleMandal] = useState('');
  const [geoRuleVillage, setGeoRuleVillage] = useState('');
  const [geoRuleEnabled, setGeoRuleEnabled] = useState(true);
  const [geoRuleNote, setGeoRuleNote] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  // Regional Broadcast & Manual Application Dispatch
  const [broadcastStatusLabel, setBroadcastStatusLabel] = useState('Official Circle Status Update');
  const [broadcastNote, setBroadcastNote] = useState('');
  const [broadcastBusy, setBroadcastBusy] = useState(false);

  const [manualEventType, setManualEventType] =
    useState<WhatsAppNotificationEventType>('APPLICATION_STATUS');
  const [manualNote, setManualNote] = useState('');
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  const effectiveRole = dashboard?.adminScope?.role || adminServerRole || 'main_admin';
  const isMainAdmin = effectiveRole === 'main_admin';
  const lockedState = dashboard?.adminScope?.assignedState || adminAssignedState || null;
  const lockedDistrict = dashboard?.adminScope?.assignedDistrict || adminAssignedDistrict || null;

  // Enforce scoped filter/form defaults when signed in as State or District Admin
  useEffect(() => {
    if (effectiveRole === 'state_admin' && lockedState) {
      setFilterState(lockedState);
      setGeoRuleState(lockedState);
      if (geoRuleLevel === 'state') {
        setGeoRuleLevel('district');
      }
    } else if (effectiveRole === 'district_admin' && lockedState && lockedDistrict) {
      setFilterState(lockedState);
      setFilterDistrict(lockedDistrict);
      setGeoRuleState(lockedState);
      setGeoRuleDistrict(lockedDistrict);
      if (geoRuleLevel === 'state') {
        setGeoRuleLevel('district');
      }
    }
  }, [effectiveRole, lockedState, lockedDistrict, geoRuleLevel]);

  const loadDashboard = useCallback(async () => {
    if (!mainAdminServerToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const params = new URLSearchParams();
      if (adminServerRole === 'state_admin' && adminAssignedState) {
        params.set('state', adminAssignedState);
        if (filterDistrict.trim()) params.set('district', filterDistrict.trim());
      } else if (
        adminServerRole === 'district_admin' &&
        adminAssignedState &&
        adminAssignedDistrict
      ) {
        params.set('state', adminAssignedState);
        params.set('district', adminAssignedDistrict);
      } else {
        if (filterState && filterState !== 'all') params.set('state', filterState);
        if (filterDistrict.trim()) params.set('district', filterDistrict.trim());
      }
      if (filterMandal.trim()) params.set('mandal', filterMandal.trim());
      if (filterVillage.trim()) params.set('village', filterVillage.trim());
      if (filterEvent !== 'all') params.set('eventType', filterEvent);
      if (filterDeliveryStatus !== 'all') params.set('deliveryStatus', filterDeliveryStatus);

      const resp = await fetch(apiUrl(`/api/whatsapp/admin/dashboard?${params.toString()}`), {
        headers: {
          Authorization: `Bearer ${mainAdminServerToken}`
        }
      });
      const body = await readJsonResponse(resp, 'Failed to load WhatsApp Control Dashboard.');
      if (resp.status === 401) {
        setMainAdminServerSession(null);
        throw new Error(body.error || 'Admin server session expired. Please sign in again.');
      }
      if (resp.status === 403 || body?.httpStatus === 403) {
        throw new Error(body.error || 'Access forbidden outside your authorized jurisdiction.');
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to load WhatsApp Control Dashboard.');
      }
      setDashboard(body);
      setSettingsForm(body.settings);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load WhatsApp dashboard.');
    } finally {
      setLoading(false);
    }
  }, [
    mainAdminServerToken,
    adminServerRole,
    adminAssignedState,
    adminAssignedDistrict,
    filterState,
    filterDistrict,
    filterMandal,
    filterVillage,
    filterEvent,
    filterDeliveryStatus,
    setMainAdminServerSession
  ]);

  useEffect(() => {
    if (mainAdminServerToken) {
      void loadDashboard();
    }
  }, [mainAdminServerToken, loadDashboard]);

  const handleServerSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const payload =
        loginRole === 'main_admin'
          ? { role: 'main_admin', email: authEmail.trim(), password: authPassword }
          : loginRole === 'state_admin'
          ? {
              role: 'state_admin',
              username: authUsername.trim().toLowerCase(),
              password: authPassword,
              assignedState: authState
            }
          : {
              role: 'district_admin',
              username: authUsername.trim().toLowerCase(),
              password: authPassword,
              assignedState: authState,
              assignedDistrict: authDistrict.trim()
            };

      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await readJsonResponse(resp, 'Administrator sign-in failed.');
      if (!resp.ok) throw new Error(body.error || 'Administrator sign-in failed.');
      if (body.mfaRequired || !body.token) {
        throw new Error(
          'Multi-factor authentication is enabled. Please sign in through the Main Admin Login Portal to complete 2FA verification.'
        );
      }

      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName,
        username: body.username || authUsername.trim().toLowerCase() || null,
        role: body.role || loginRole,
        assignedState: body.assignedState || null,
        assignedDistrict: body.assignedDistrict || null,
        expiresAt: body.expiresAt || null,
        mfaEnabled: Boolean(body.mfaEnabled),
        permissions: body.permissions || null
      });
      setAuthPassword('');
      setAuthUsername('');
      onFlash?.(`WhatsApp Control Center unlocked (${body.displayName}).`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveSettings = async (override?: Partial<WhatsAppDashboardData['settings']>) => {
    if (!mainAdminServerToken || !settingsForm || !isMainAdmin) return;
    const next = { ...settingsForm, ...override };
    setSettingsForm(next);
    setSavingSettings(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify(next)
      });
      const body = await readJsonResponse(resp, 'Failed to update WhatsApp settings.');
      if (!resp.ok) throw new Error(body.error || 'Failed to update WhatsApp settings.');
      onFlash?.('WhatsApp Business API automation settings saved by Main Admin.');
      setInfoBanner('Global WhatsApp notification triggers and approved template mappings saved.');
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveGeoRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) return;
    setGeoBusy(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/geo-rule'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          level: geoRuleLevel,
          state: lockedState || geoRuleState,
          district: lockedDistrict || geoRuleDistrict.trim(),
          mandal: geoRuleMandal.trim(),
          village: geoRuleVillage.trim(),
          notificationsEnabled: geoRuleEnabled,
          customNote: geoRuleNote.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Could not save regional rule.');
      if (!resp.ok) throw new Error(body.error || 'Could not save regional rule.');
      onFlash?.(
        `Saved geographical rule (${body.geoKey}): ${body.notificationsEnabled ? 'Enabled' : 'Paused'}`
      );
      setGeoRuleNote('');
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save geographical rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleToggleExistingGeoRule = async (rule: WhatsAppDashboardData['geoRules'][number]) => {
    if (!mainAdminServerToken) return;
    setGeoBusy(true);
    setErrorBanner(null);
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
      const body = await readJsonResponse(resp, 'Failed to update rule.');
      if (!resp.ok) throw new Error(body.error || 'Failed to update rule.');
      onFlash?.(`Updated regional WhatsApp status for ${rule.geo_key}`);
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to toggle rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleGeoBroadcast = async () => {
    if (!mainAdminServerToken) return;
    const targetState = lockedState || geoRuleState;
    if (!targetState) return;
    setBroadcastBusy(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/broadcast-geo'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          state: targetState,
          district: lockedDistrict || geoRuleDistrict.trim(),
          mandal: geoRuleMandal.trim(),
          village: geoRuleVillage.trim(),
          statusLabel: broadcastStatusLabel.trim() || 'Official Circle Status Update',
          note: broadcastNote.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Regional broadcast failed.');
      if (!resp.ok) throw new Error(body.error || 'Regional broadcast failed.');
      const msg = `Regional dispatch processed for ${body.targetedCount} opted-in recipient(s) in ${targetState}.`;
      onFlash?.(msg);
      setInfoBanner(msg);
      setBroadcastNote('');
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Regional broadcast failed.');
    } finally {
      setBroadcastBusy(false);
    }
  };

  const handleManualDispatch = async (item: {
    id: string;
    refNo: string;
    name: string;
    whatsapp: string;
    mobile: string;
    categoryLabel: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    statusLabel: string;
    optedIn?: boolean;
  }) => {
    if (!mainAdminServerToken) return;
    setDispatchingId(item.id);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/admin/dispatch-status'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mainAdminServerToken}`
        },
        body: JSON.stringify({
          applicationId: item.refNo,
          applicantName: item.name,
          whatsapp: item.whatsapp,
          mobile: item.mobile,
          eventType: manualEventType,
          statusLabel: item.statusLabel,
          categoryLabel: item.categoryLabel,
          state: item.state,
          district: item.district,
          mandal: item.mandal,
          village: item.village,
          note: manualNote.trim(),
          assumeConsentIfMissing: item.optedIn === true
        })
      });
      const body = await readJsonResponse(resp, 'Dispatch failed.');
      if (!resp.ok) throw new Error(body.error || 'Dispatch failed.');
      if (body.duplicatePrevented) {
        setInfoBanner(
          `Duplicate prevented for ${item.refNo}: ${body.providerResponse || 'Already recorded.'}`
        );
        onFlash?.(`Duplicate prevented for ${item.refNo} (${body.deliveryStatus})`);
      } else {
        setInfoBanner(`${item.refNo} (${manualEventType}): ${body.deliveryStatus}`);
        onFlash?.(`WhatsApp ${manualEventType} (${item.refNo}) -> ${body.deliveryStatus}`);
      }
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'WhatsApp dispatch failed.');
    } finally {
      setDispatchingId(null);
    }
  };

  const handleRetryLog = async (logId: string) => {
    if (!mainAdminServerToken) return;
    setRetryingLogId(logId);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl(`/api/whatsapp/admin/retry/${encodeURIComponent(logId)}`), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mainAdminServerToken}`
        }
      });
      const body = await readJsonResponse(resp, 'Retry failed.');
      if (!resp.ok) throw new Error(body.error || 'Retry failed.');
      if (body.duplicatePrevented) {
        setInfoBanner(body.providerResponse || 'Retry blocked to avoid duplicate delivery.');
      } else {
        setInfoBanner(`Retry updated log ${logId}: ${body.deliveryStatus}`);
      }
      onFlash?.(`Retry completed for ${logId}: ${body.deliveryStatus}`);
      await loadDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not retry notification.');
    } finally {
      setRetryingLogId(null);
    }
  };

  const authDistrictSuggestions = useMemo(() => {
    const st = allStatesData.find((s) => s.name === authState);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => {
      pc.districts?.forEach((d) => set.add(d));
    });
    return Array.from(set).sort();
  }, [allStatesData, authState]);

  const selectedStateDistrictSuggestions = useMemo(() => {
    const target = lockedState || geoRuleState;
    const st = allStatesData.find((s) => s.name === target);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => {
      pc.districts?.forEach((d) => set.add(d));
    });
    return Array.from(set).sort();
  }, [allStatesData, geoRuleState, lockedState]);

  const combinedApplications = useMemo(() => {
    const partnerRows = applications.slice(0, 40).map((a) => ({
      id: a.id,
      refNo: a.refNo,
      name: a.applicantName,
      whatsapp: a.whatsapp,
      mobile: a.mobile,
      categoryLabel: a.categoryLabel,
      state: a.state,
      district: a.district || '',
      mandal: a.taluka || a.mandal || '',
      village: a.village || '',
      statusLabel:
        a.workflowStatus ||
        (a.status === 'approved' ? 'Approved' : a.status === 'rejected' ? 'Rejected' : 'Pending'),
      optedIn: a.whatsappConsent?.optedIn
    }));
    const ngoRows = ngoApplications.slice(0, 40).map((n) => ({
      id: n.id,
      refNo: n.refNo,
      name: `${n.ngoName} (${n.founderChairmanName})`,
      whatsapp: n.whatsapp,
      mobile: n.mobile,
      categoryLabel: 'Associated NGO',
      state: n.state,
      district: n.district || '',
      mandal: n.taluka || n.mandal || '',
      village: n.village || '',
      statusLabel: n.status,
      optedIn: n.whatsappConsent?.optedIn
    }));
    const allRows = [...partnerRows, ...ngoRows];
    if (effectiveRole === 'state_admin' && lockedState) {
      return allRows.filter((r) => r.state.toLowerCase() === lockedState.toLowerCase());
    }
    if (effectiveRole === 'district_admin' && lockedState && lockedDistrict) {
      return allRows.filter(
        (r) =>
          r.state.toLowerCase() === lockedState.toLowerCase() &&
          r.district.toLowerCase() === lockedDistrict.toLowerCase()
      );
    }
    return allRows;
  }, [applications, ngoApplications, effectiveRole, lockedState, lockedDistrict]);

  // =========================================================================
  // RENDER: ROLE-AWARE SERVER AUTHENTICATION GATE
  // =========================================================================
  if (!mainAdminServerToken) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                KOTA GROUP INDIA — Official WhatsApp Business API Control Center
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Official WhatsApp Contact:{' '}
                <strong className="font-mono text-emerald-800">{OFFICIAL_WHATSAPP_DISPLAY}</strong> ·
                Subject to Meta Business verification &amp; number registration · Server-side credentials only.
              </p>
            </div>
          </div>
          <a
            href={buildOfficialWhatsAppChatUrl('Namaste KOTA GROUP INDIA Main Admin Desk.')}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open Official Chat ({OFFICIAL_WHATSAPP_DISPLAY})</span>
          </a>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-xl mx-auto space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Administrator Server Authentication Required
              </h3>
              <p className="text-xs text-slate-500">
                Main Admin controls all global WhatsApp triggers &amp; templates. State and District Admins can manage notifications strictly inside their assigned region.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {(
              [
                { id: 'main_admin', label: 'Main Admin' },
                { id: 'state_admin', label: 'State Admin' },
                { id: 'district_admin', label: 'District Admin' }
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setLoginRole(r.id);
                  setAuthError(null);
                }}
                className={`py-2 px-3 rounded-xl font-bold border cursor-pointer ${
                  loginRole === r.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {loginRole === 'main_admin' ? (
            <form onSubmit={handleServerSignIn} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Main Admin Email *</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Enter Main Admin email"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Main Admin Password *</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter Main Admin password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-xl cursor-pointer"
              >
                {authBusy ? 'Verifying Main Admin...' : 'Unlock Full WhatsApp Control Center'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleServerSignIn} className="space-y-3 text-xs">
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
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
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
                    list="auth-district-list"
                    value={authDistrict}
                    onChange={(e) => setAuthDistrict(e.target.value)}
                    placeholder="Enter assigned District"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <datalist id="auth-district-list">
                    {authDistrictSuggestions.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
              )}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {loginRole === 'state_admin' ? 'State Admin Username *' : 'District Admin Username *'}
                </label>
                <input
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="Enter assigned regional username"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono mb-3"
                />
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned Password *
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter assigned password (issued by Super Main Admin)"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold rounded-xl cursor-pointer"
              >
                {authBusy
                  ? 'Verifying Jurisdictional Session...'
                  : loginRole === 'state_admin'
                  ? `Unlock State WhatsApp View (${authState})`
                  : `Unlock District WhatsApp View (${authDistrict || 'District'})`}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: AUTHENTICATED WHATSAPP CONTROL CENTER
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Top Status Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {isMainAdmin
                  ? `Main Admin: ${mainAdminServerName || 'Main Admin'}`
                  : effectiveRole === 'state_admin'
                  ? `State Admin Scope: ${lockedState}`
                  : `District Admin Scope: ${lockedDistrict}, ${lockedState}`}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-mono font-bold">
              Official: {dashboard?.settings.officialDisplayNumber || OFFICIAL_WHATSAPP_DISPLAY}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                dashboard?.apiStatus.readyForLiveSend
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {dashboard?.apiStatus.readyForLiveSend
                ? `Cloud API Configured (${dashboard.apiStatus.apiVersion})`
                : 'Pending Meta Configuration & Verification'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Official WhatsApp Business Platform Cloud API Control Center
          </h2>
          <p className="text-xs text-slate-600">
            {isMainAdmin
              ? 'Full Main Admin authority: control all 5 automated events, approved Meta templates, All-India State/District/Mandal/Village rules, deduplication, and delivery audit logs.'
              : `Jurisdiction-locked access: manage alerts, delivery logs, and local rules strictly within ${
                  lockedDistrict ? `${lockedDistrict}, ${lockedState}` : lockedState
                }.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setMainAdminServerSession(null)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Controls</span>
          </button>
        </div>
      </div>

      {/* META BUSINESS API & NUMBER VERIFICATION DIAGNOSTICS */}
      {dashboard && (
        <div
          className={`rounded-2xl p-5 border text-xs space-y-3 ${
            dashboard.apiStatus.readyForLiveSend
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-amber-50 border-amber-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              {dashboard.apiStatus.readyForLiveSend ? (
                <KeyRound className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Meta Business Verification &amp; Server Credentials Diagnostics ({OFFICIAL_WHATSAPP_DISPLAY})
                </h3>
                <p className="text-slate-700 mt-0.5">{dashboard.apiStatus.verificationNote}</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white border border-slate-200 font-bold text-slate-800 shrink-0">
              {dashboard.apiStatus.verificationStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { name: 'WHATSAPP_CLOUD_TOKEN', ok: dashboard.apiStatus.hasCloudToken, req: 'Required' },
              { name: 'WHATSAPP_PHONE_NUMBER_ID', ok: dashboard.apiStatus.hasPhoneNumberId, req: 'Required' },
              {
                name: 'WHATSAPP_BUSINESS_ACCOUNT_ID',
                ok: dashboard.apiStatus.hasBusinessAccountId,
                req: 'Meta WABA ID'
              },
              {
                name: 'WHATSAPP_WEBHOOK_VERIFY_TOKEN',
                ok: dashboard.apiStatus.hasWebhookVerifyToken,
                req: 'Delivery Receipts'
              },
              { name: 'WHATSAPP_APP_SECRET', ok: dashboard.apiStatus.hasAppSecret, req: 'HMAC Verify' }
            ].map((cred) => (
              <div
                key={cred.name}
                className={`p-2.5 rounded-xl border bg-white ${
                  cred.ok ? 'border-emerald-300' : 'border-amber-300'
                }`}
              >
                <div className="font-mono text-[10px] font-bold text-slate-800 truncate">
                  {cred.name}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-slate-500">{cred.req}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                      cred.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {cred.ok ? 'Configured' : 'Missing'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {!dashboard.apiStatus.readyForLiveSend && (
            <p className="text-[11px] font-semibold text-amber-900">
              Honest Delivery Policy Active: Until the required backend environment secrets are set and Meta approves{' '}
              <span className="font-mono">{OFFICIAL_WHATSAPP_DISPLAY}</span> + templates, automated alerts are logged as{' '}
              <span className="font-mono underline">Pending Meta Configuration</span> and are never falsely reported as delivered.
            </p>
          )}
        </div>
      )}

      {errorBanner && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {infoBanner && (
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-700" />
          <span>{infoBanner}</span>
        </div>
      )}

      {/* Consent & Delivery Summary Cards */}
      {dashboard && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <span className="text-slate-500 block">Master Automation</span>
            <strong
              className={`text-base font-bold ${
                dashboard.settings.automationEnabled ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {dashboard.settings.automationEnabled ? 'ACTIVE' : 'PAUSED BY MAIN ADMIN'}
            </strong>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <span className="text-slate-500 block">Consented Recipients (In Scope)</span>
            <strong className="text-base font-bold text-slate-900">
              {dashboard.consentStats?.opted_in_count || 0} Opted In
            </strong>
            <span className="text-[11px] text-slate-500 block">
              {dashboard.consentStats?.opted_out_count || 0} Opted Out
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <span className="text-slate-500 block">Regions with Activity</span>
            <strong className="text-base font-bold text-slate-900">
              {dashboard.geoBreakdown.length} Region Group(s)
            </strong>
            <span className="text-[11px] text-slate-500 block">
              {dashboard.geoRules.length} Geo Rule(s) in Scope
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <span className="text-slate-500 block">API Delivery Breakdown</span>
            <strong className="text-base font-bold text-slate-900">
              {dashboard.logs.length} Log(s)
            </strong>
            <span className="text-[11px] text-slate-500 block">
              Accepted/Sent:{' '}
              {
                dashboard.logs.filter((l) => DELIVERED_OR_SENT_STATUSES.includes(l.delivery_status))
                  .length
              }{' '}
              · Queued Config:{' '}
              {
                dashboard.logs.filter(
                  (l) =>
                    l.delivery_status === 'Pending Meta Configuration' ||
                    l.delivery_status === 'Provider Config Required'
                ).length
              }
            </span>
          </div>
        </div>
      )}

      {/* SECTION 1: MASTER AUTOMATION & 5 APPROVED TEMPLATE TRIGGERS */}
      {settingsForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Automated Event Triggers &amp; Approved Meta Message Templates
                </h3>
                {!isMainAdmin && (
                  <p className="text-[11px] text-amber-700 font-semibold">
                    Read-Only View: Global event triggers and Meta templates are controlled exclusively by Main Admin.
                  </p>
                )}
              </div>
            </div>
            {isMainAdmin && (
              <button
                type="button"
                disabled={savingSettings}
                onClick={() =>
                  void handleSaveSettings({ automationEnabled: !settingsForm.automationEnabled })
                }
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  settingsForm.automationEnabled
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>
                  {settingsForm.automationEnabled
                    ? 'Master Automation: ENABLED (Click to Pause)'
                    : 'Master Automation: PAUSED (Click to Enable)'}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {(
              [
                {
                  key: 'enableRegistrationReceived',
                  label: '1. Registration Received',
                  desc: 'On new Partner / NGO submit'
                },
                {
                  key: 'enableApplicationIdGenerated',
                  label: '2. Application ID Generated',
                  desc: 'Unique reference ID alert'
                },
                {
                  key: 'enableApproval',
                  label: '3. Application Approved',
                  desc: 'When Admin approves record'
                },
                {
                  key: 'enableRejection',
                  label: '4. Application Rejected',
                  desc: 'When application is rejected'
                },
                {
                  key: 'enableApplicationStatus',
                  label: '5. Status Updated',
                  desc: '9-stage workflow & agreements'
                }
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                  isMainAdmin ? 'cursor-pointer' : 'cursor-default'
                } ${
                  settingsForm[item.key]
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-slate-900">{item.label}</span>
                  <input
                    type="checkbox"
                    disabled={!isMainAdmin}
                    checked={settingsForm[item.key]}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, [item.key]: e.target.checked })
                    }
                    className="rounded text-emerald-600"
                  />
                </div>
                <span className="text-[11px] text-slate-600">{item.desc}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-7 gap-3 text-xs pt-2 border-t border-slate-100">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payload Mode</label>
              <select
                disabled={!isMainAdmin}
                value={settingsForm.messageMode}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    messageMode: e.target.value as 'text' | 'template'
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
              >
                <option value="template">Approved Meta Template (Required)</option>
                <option value="text">24h Customer Session Text Only</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Template Language</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templateLanguage}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, templateLanguage: e.target.value })
                }
                placeholder="en / te / hi"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Reg. Received Tpl</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templates.registrationReceived}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    templates: { ...settingsForm.templates, registrationReceived: e.target.value }
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono text-[11px] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">App ID Gen Tpl</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templates.applicationIdGenerated}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    templates: { ...settingsForm.templates, applicationIdGenerated: e.target.value }
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono text-[11px] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Approval Tpl</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templates.approval}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    templates: { ...settingsForm.templates, approval: e.target.value }
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono text-[11px] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rejection Tpl</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templates.rejection}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    templates: { ...settingsForm.templates, rejection: e.target.value }
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono text-[11px] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status Update Tpl</label>
              <input
                type="text"
                disabled={!isMainAdmin}
                value={settingsForm.templates.applicationStatus}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    templates: { ...settingsForm.templates, applicationStatus: e.target.value }
                  })
                }
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono text-[11px] disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
            <FileCode2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Meta Business-Initiated Template Parameters:</strong>{' '}
              Each approved template receives 5 body parameters: <span className="font-mono">{'{{1}}'}</span> Applicant Name,{' '}
              <span className="font-mono">{'{{2}}'}</span> Application ID,{' '}
              <span className="font-mono">{'{{3}}'}</span> Stage / Event Status,{' '}
              <span className="font-mono">{'{{4}}'}</span> State / District / Mandal / Village,{' '}
              <span className="font-mono">{'{{5}}'}</span> Official WhatsApp ({OFFICIAL_WHATSAPP_DISPLAY}). Duplicate notifications for the same application &amp; stage are automatically blocked.
            </div>
          </div>

          {isMainAdmin && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingSettings}
                onClick={() => void handleSaveSettings()}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save Trigger & Template Settings'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: ALL-INDIA GEOGRAPHICAL ORGANIZER (JURISDICTION ENFORCED) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveGeoRule}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isMainAdmin
                  ? 'All-India Regional WhatsApp Controls (28 States + 8 UTs)'
                  : `Regional WhatsApp Controls (${
                      lockedDistrict ? `${lockedDistrict}, ${lockedState}` : lockedState
                    })`}
              </h3>
              <p className="text-[11px] text-slate-500">
                Enable or pause automatic notifications within your authorized jurisdiction, or send a regional update.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hierarchy Level *</label>
              <select
                value={geoRuleLevel}
                onChange={(e) => setGeoRuleLevel(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {isMainAdmin || effectiveRole === 'state_admin' ? (
                  <option value="state">State / Union Territory Level</option>
                ) : null}
                <option value="district">District Level</option>
                <option value="mandal">Mandal / Taluka / Block Level</option>
                <option value="village">Village / Ward Level</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">State / UT *</label>
              <select
                disabled={Boolean(lockedState)}
                value={lockedState || geoRuleState}
                onChange={(e) => {
                  setGeoRuleState(e.target.value);
                  setGeoRuleDistrict('');
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
              >
                {allStatesData.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            {geoRuleLevel !== 'state' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">District *</label>
                <input
                  type="text"
                  disabled={Boolean(lockedDistrict)}
                  list="kota-wa-district-suggestions"
                  value={lockedDistrict || geoRuleDistrict}
                  onChange={(e) => setGeoRuleDistrict(e.target.value)}
                  placeholder="Enter or select district"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
                <datalist id="kota-wa-district-suggestions">
                  {selectedStateDistrictSuggestions.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
            )}

            {(geoRuleLevel === 'mandal' || geoRuleLevel === 'village') && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mandal / Taluka *</label>
                <input
                  type="text"
                  value={geoRuleMandal}
                  onChange={(e) => setGeoRuleMandal(e.target.value)}
                  placeholder="Enter Mandal / Taluka"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            )}

            {geoRuleLevel === 'village' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Village / Ward *</label>
                <input
                  type="text"
                  value={geoRuleVillage}
                  onChange={(e) => setGeoRuleVillage(e.target.value)}
                  placeholder="Enter Village / Ward"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rule Action</label>
              <select
                value={geoRuleEnabled ? 'enabled' : 'paused'}
                onChange={(e) => setGeoRuleEnabled(e.target.value === 'enabled')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="enabled">Notifications Enabled</option>
                <option value="paused">Pause Notifications for Region</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Admin Governance Note</label>
            <input
              type="text"
              value={geoRuleNote}
              onChange={(e) => setGeoRuleNote(e.target.value)}
              placeholder="Optional administrative note for this region"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={geoBusy}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
          >
            {geoBusy ? 'Saving Rule...' : 'Save Regional Notification Rule'}
          </button>

          {/* Regional Status Broadcast */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Megaphone className="w-4 h-4 text-emerald-700" />
              <span>Send Status Broadcast to Consented Members in Authorized Area</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={broadcastStatusLabel}
                onChange={(e) => setBroadcastStatusLabel(e.target.value)}
                placeholder="Status headline"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={broadcastNote}
                onChange={(e) => setBroadcastNote(e.target.value)}
                placeholder="Message note (optional)"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="button"
              disabled={broadcastBusy}
              onClick={() => void handleGeoBroadcast()}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {broadcastBusy
                  ? 'Dispatching Regional Broadcast...'
                  : `Dispatch to Consented Recipients (${lockedState || geoRuleState}${
                      lockedDistrict || geoRuleDistrict
                        ? ` · ${lockedDistrict || geoRuleDistrict}`
                        : ''
                    }${geoRuleMandal ? ` · ${geoRuleMandal}` : ''}${
                      geoRuleVillage ? ` · ${geoRuleVillage}` : ''
                    })`}
              </span>
            </button>
          </div>
        </form>

        {/* Active Regional Rules + Geo Delivery Breakdown */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            Configured Regional Rules &amp; Geographical Activity Summary
          </h3>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {!dashboard?.geoRules.length ? (
              <p className="text-slate-500 py-2">
                No regional pause rules set in your authorized area. Notifications follow Main Admin global triggers.
              </p>
            ) : (
              dashboard.geoRules.map((rule) => (
                <div
                  key={rule.geo_key}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-800 block">{rule.geo_key}</span>
                    <span className="text-[11px] text-slate-500">
                      {[rule.village, rule.mandal, rule.district, rule.state].filter(Boolean).join(', ')}
                      {rule.custom_note ? ` — ${rule.custom_note}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={geoBusy || (effectiveRole === 'district_admin' && rule.level === 'state')}
                    onClick={() => void handleToggleExistingGeoRule(rule)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer disabled:opacity-50 ${
                      rule.notifications_enabled === 1
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {rule.notifications_enabled === 1 ? 'Enabled' : 'Paused'}
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2">
            <h4 className="font-bold text-slate-800">
              Notifications Organized by State / District / Mandal / Village
            </h4>
            {!dashboard?.geoBreakdown.length ? (
              <p className="text-slate-500">No geographical notification logs recorded in this scope yet.</p>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                {dashboard.geoBreakdown.map((g, i) => (
                  <div
                    key={`${g.state}-${g.district}-${g.mandal}-${g.village}-${i}`}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <div>
                      <strong className="text-slate-900">
                        {[g.state, g.district, g.mandal, g.village].filter(Boolean).join(' → ') ||
                          'Unspecified'}
                      </strong>
                      <div className="text-[11px] text-slate-500">
                        Sent/Accepted: {g.dispatched_count} · Pending Config: {g.config_required_count} · Blocked: {g.blocked_count} · Opted Out: {g.opted_out_count} · Failed: {g.failed_count}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-mono font-bold text-slate-800">
                      {g.total_count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 3: QUICK DISPATCH FOR PARTNER & NGO APPLICATIONS IN JURISDICTION */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Dispatch Approved-Template WhatsApp Alert to Authorized Applications
            </h3>
            <p className="text-[11px] text-slate-500">
              Respects recipient consent, prevents duplicate notifications, and enforces State/District jurisdiction.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={manualEventType}
              onChange={(e) => setManualEventType(e.target.value as WhatsAppNotificationEventType)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
            >
              <option value="APPLICATION_STATUS">Application Status Updated</option>
              <option value="APPROVAL">Application Approved</option>
              <option value="REJECTION">Application Rejected</option>
              <option value="APPLICATION_ID_GENERATED">Application ID Generated</option>
              <option value="REGISTRATION_RECEIVED">Registration Received</option>
            </select>
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="Optional note..."
              className="px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-64 overflow-y-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 text-[11px] uppercase">
              <tr>
                <th className="px-3 py-2">Application ID</th>
                <th className="px-3 py-2">Applicant</th>
                <th className="px-3 py-2">State / District / Mandal / Village</th>
                <th className="px-3 py-2">Current Status</th>
                <th className="px-3 py-2 text-right">WhatsApp API Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {combinedApplications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No applications found within your authorized jurisdiction.
                  </td>
                </tr>
              ) : (
                combinedApplications.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono font-bold text-blue-700">{item.refNo}</td>
                    <td className="px-3 py-2">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">{item.categoryLabel}</div>
                    </td>
                    <td className="px-3 py-2 text-[11px] text-slate-600">
                      {[item.state, item.district, item.mandal, item.village].filter(Boolean).join(' · ')}
                    </td>
                    <td className="px-3 py-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold">
                        {item.statusLabel}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        disabled={dispatchingId === item.id}
                        onClick={() => void handleManualDispatch(item)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>{dispatchingId === item.id ? 'Sending...' : 'Send Template Alert'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 4: DELIVERY AUDIT LOGS (SCOPED BY JURISDICTION + RETRY) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">
            WhatsApp Business Platform API Delivery &amp; Failure Audit Logs
          </h3>
          <button
            type="button"
            onClick={() => {
              if (!lockedState) setFilterState('all');
              if (!lockedDistrict) setFilterDistrict('');
              setFilterMandal('');
              setFilterVillage('');
              setFilterEvent('all');
              setFilterDeliveryStatus('all');
            }}
            className="text-blue-600 hover:underline font-semibold cursor-pointer"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <select
            disabled={Boolean(lockedState)}
            value={lockedState || filterState}
            onChange={(e) => setFilterState(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
          >
            <option value="all">All States / UTs</option>
            {allStatesData.map((s) => (
              <option key={s.code} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            disabled={Boolean(lockedDistrict)}
            value={lockedDistrict || filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            placeholder="Filter District"
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg disabled:bg-slate-100"
          />
          <input
            type="text"
            value={filterMandal}
            onChange={(e) => setFilterMandal(e.target.value)}
            placeholder="Filter Mandal"
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            value={filterVillage}
            onChange={(e) => setFilterVillage(e.target.value)}
            placeholder="Filter Village"
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg"
          />
          <select
            value={filterEvent}
            onChange={(e) => setFilterEvent(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All 5 Events</option>
            <option value="REGISTRATION_RECEIVED">Registration Received</option>
            <option value="APPLICATION_ID_GENERATED">Application ID Generated</option>
            <option value="APPROVAL">Application Approved</option>
            <option value="REJECTION">Application Rejected</option>
            <option value="APPLICATION_STATUS">Application Status Updated</option>
          </select>
          <select
            value={filterDeliveryStatus}
            onChange={(e) => setFilterDeliveryStatus(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Delivery Statuses</option>
            <option value="Accepted by Meta API">Accepted by Meta API</option>
            <option value="Sent">Sent</option>
            <option value="Delivered">Delivered</option>
            <option value="Read">Read</option>
            <option value="Pending Meta Configuration">Pending Meta Configuration</option>
            <option value="Blocked by Admin">Blocked by Admin</option>
            <option value="Opted Out">Opted Out</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-200 text-[11px] uppercase">
              <tr>
                <th className="px-3 py-2.5">Log ID &amp; Date</th>
                <th className="px-3 py-2.5">Application / Recipient</th>
                <th className="px-3 py-2.5">Event Trigger</th>
                <th className="px-3 py-2.5">State / District / Mandal / Village</th>
                <th className="px-3 py-2.5">API Delivery Status</th>
                <th className="px-3 py-2.5 text-right">Retry Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!dashboard?.logs.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    No WhatsApp delivery logs match the current filters.
                  </td>
                </tr>
              ) : (
                dashboard.logs.map((log) => {
                  const alreadyHandedOff = DELIVERED_OR_SENT_STATUSES.includes(log.delivery_status);
                  const canRetry = !alreadyHandedOff && log.delivery_status !== 'Opted Out';
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 align-top">
                      <td className="px-3 py-2.5 font-mono text-[11px]">
                        <div className="font-bold text-slate-800">{log.id}</div>
                        <div className="text-slate-400">
                          {new Date(log.created_at).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-500">Attempts: {log.attempts}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-slate-900">{log.application_id}</div>
                        <div className="text-slate-600">{log.applicant_name}</div>
                        <div className="font-mono text-[11px] text-slate-500">{log.maskedPhone}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-bold text-[10px]">
                          {log.event_type}
                        </span>
                        <div className="text-[11px] text-slate-600 mt-1">{log.status_label}</div>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-slate-600">
                        {[log.state, log.district, log.mandal, log.village].filter(Boolean).join(' → ')}
                      </td>
                      <td className="px-3 py-2.5 max-w-xs">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            alreadyHandedOff
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.delivery_status === 'Opted Out'
                              ? 'bg-slate-200 text-slate-700'
                              : log.delivery_status === 'Pending Meta Configuration' ||
                                log.delivery_status === 'Provider Config Required' ||
                                log.delivery_status === 'Blocked by Admin'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.delivery_status}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-1">{log.provider_response}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {canRetry ? (
                          <button
                            type="button"
                            disabled={retryingLogId === log.id}
                            onClick={() => void handleRetryLog(log.id)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Retry</span>
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-400">
                            {alreadyHandedOff ? 'Locked (Sent)' : 'Opted Out'}
                          </span>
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
