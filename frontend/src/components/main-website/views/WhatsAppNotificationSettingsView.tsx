import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCheck,
  CheckCircle2,
  FileCode2,
  FileText,
  KeyRound,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  Power,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  WhatsAppNotificationEventType,
  buildOfficialWhatsAppChatUrl
} from '../../../utils/whatsappHelper';
import { MainNavTab } from '../MainNavbar';
import { WhatsAppPrivacyModal } from '../../common/WhatsAppPrivacyModal';
import { AdminSecurityAlerts } from '../../admin/AdminSecurityAlerts';

interface WhatsAppNotificationSettingsViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

interface PublicWhatsAppConfig {
  officialWaDigits: string;
  officialDisplayNumber: string;
  automationEnabled: boolean;
  apiConfigured: boolean;
  verificationStatus: string;
  missingCredentialsCount: number;
  messageMode: 'text' | 'template';
  triggers: {
    registrationReceived: boolean;
    applicationIdGenerated: boolean;
    approval: boolean;
    rejection: boolean;
    applicationStatus: boolean;
  };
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
    opted_in_count: number;
    opted_out_count: number;
    total_records: number;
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
    event_type: WhatsAppNotificationEventType;
    status_label: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    delivery_status: string;
    api_message_id: string | null;
    provider_response: string;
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

export const WhatsAppNotificationSettingsView: React.FC<
  WhatsAppNotificationSettingsViewProps
> = ({ onSelectTab }) => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    agreements,
    setViewAgreement,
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

  const [publicConfig, setPublicConfig] = useState<PublicWhatsAppConfig | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  // Admin Server Auth State (Section 8)
  const [loginRole, setLoginRole] = useState<'main_admin' | 'state_admin' | 'district_admin'>(
    'main_admin'
  );
  const [authEmail, setAuthEmail] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authState, setAuthState] = useState('Andhra Pradesh');
  const [authDistrict, setAuthDistrict] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Full Admin Dashboard State
  const [dashboard, setDashboard] = useState<WhatsAppDashboardData | null>(null);
  const [settingsForm, setSettingsForm] = useState<WhatsAppDashboardData['settings'] | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // State & District Regional Control State (Section 7)
  const [geoRuleLevel, setGeoRuleLevel] = useState<'state' | 'district' | 'mandal' | 'village'>(
    'state'
  );
  const [geoRuleState, setGeoRuleState] = useState('Andhra Pradesh');
  const [geoRuleDistrict, setGeoRuleDistrict] = useState('');
  const [geoRuleMandal, setGeoRuleMandal] = useState('');
  const [geoRuleVillage, setGeoRuleVillage] = useState('');
  const [geoRuleEnabled, setGeoRuleEnabled] = useState(true);
  const [geoRuleNote, setGeoRuleNote] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  const [broadcastStatusLabel, setBroadcastStatusLabel] = useState(
    'Official Circle Status Update'
  );
  const [broadcastNote, setBroadcastNote] = useState('');
  const [broadcastBusy, setBroadcastBusy] = useState(false);

  // Logs Filters & Retry (Section 9)
  const [filterState, setFilterState] = useState('all');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterMandal, setFilterMandal] = useState('');
  const [filterVillage, setFilterVillage] = useState('');
  const [filterEvent, setFilterEvent] = useState('all');
  const [filterDeliveryStatus, setFilterDeliveryStatus] = useState('all');
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  // Manual Dispatch State (Section 8)
  const [manualEventType, setManualEventType] =
    useState<WhatsAppNotificationEventType>('APPLICATION_STATUS');
  const [manualNote, setManualNote] = useState('');
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const effectiveRole = dashboard?.adminScope?.role || adminServerRole || 'main_admin';
  const isAdminAuthenticated = Boolean(mainAdminServerToken);
  const isMainAdmin = isAdminAuthenticated && effectiveRole === 'main_admin';
  const lockedState = dashboard?.adminScope?.assignedState || adminAssignedState || null;
  const lockedDistrict = dashboard?.adminScope?.assignedDistrict || adminAssignedDistrict || null;

  const apiConfigured = dashboard
    ? dashboard.apiStatus.readyForLiveSend
    : Boolean(publicConfig?.apiConfigured);

  const automationPolicyEnabled = settingsForm
    ? settingsForm.automationEnabled
    : publicConfig?.automationEnabled ?? true;

  const effectiveTriggers = settingsForm
    ? {
        registrationReceived: settingsForm.enableRegistrationReceived,
        applicationIdGenerated: settingsForm.enableApplicationIdGenerated,
        approval: settingsForm.enableApproval,
        rejection: settingsForm.enableRejection,
        applicationStatus: settingsForm.enableApplicationStatus
      }
    : publicConfig?.triggers || {
        registrationReceived: true,
        applicationIdGenerated: true,
        approval: true,
        rejection: true,
        applicationStatus: true
      };

  const loadPublicConfig = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const resp = await fetch(apiUrl('/api/whatsapp/public-config'));
      if (resp.ok) {
        const body = await tryReadJsonResponse<PublicWhatsAppConfig>(resp);
        if (body) setPublicConfig(body);
      }
    } catch {
      // keep existing state on transient offline
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadAdminDashboard = useCallback(async () => {
    if (!mainAdminServerToken) return;
    setLoadingAdmin(true);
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
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const body = await readJsonResponse<WhatsAppDashboardData & { error?: string }>(
        resp,
        'Failed to load WhatsApp admin settings.'
      );
      if (resp.status === 401) {
        setMainAdminServerSession(null);
        setDashboard(null);
        setSettingsForm(null);
        return;
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to load WhatsApp admin settings.');
      }
      setDashboard(body);
      setSettingsForm(body.settings);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load admin settings.');
    } finally {
      setLoadingAdmin(false);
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
    void loadPublicConfig();
  }, [loadPublicConfig]);

  useEffect(() => {
    if (mainAdminServerToken) {
      void loadAdminDashboard();
    }
  }, [mainAdminServerToken, loadAdminDashboard]);

  useEffect(() => {
    if (effectiveRole === 'state_admin' && lockedState) {
      setFilterState(lockedState);
      setGeoRuleState(lockedState);
      if (geoRuleLevel === 'state') setGeoRuleLevel('district');
    } else if (effectiveRole === 'district_admin' && lockedState && lockedDistrict) {
      setFilterState(lockedState);
      setFilterDistrict(lockedDistrict);
      setGeoRuleState(lockedState);
      setGeoRuleDistrict(lockedDistrict);
      if (geoRuleLevel === 'state') setGeoRuleLevel('district');
    }
  }, [effectiveRole, lockedState, lockedDistrict, geoRuleLevel]);

  const districtSuggestionsForAuth = useMemo(() => {
    const st = allStatesData.find((s) => s.name === authState);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts?.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [allStatesData, authState]);

  const districtSuggestionsForGeo = useMemo(() => {
    const target = lockedState || geoRuleState;
    const st = allStatesData.find((s) => s.name === target);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts?.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [allStatesData, geoRuleState, lockedState]);

  const combinedApplications = useMemo(() => {
    const partnerRows = applications.slice(0, 30).map((a) => ({
      id: a.id,
      refNo: a.refNo,
      name: a.applicantName,
      categoryLabel: a.categoryLabel,
      state: a.state || 'Andhra Pradesh',
      district: a.district || '',
      mandal: a.taluka || '',
      village: a.village || '',
      whatsapp: a.whatsapp || a.mobile,
      statusLabel: a.workflowStatus || a.status
    }));
    const ngoRows = ngoApplications.slice(0, 20).map((n) => ({
      id: n.id,
      refNo: n.refNo,
      name: n.ngoName,
      categoryLabel: 'Associated NGO',
      state: n.state || 'Andhra Pradesh',
      district: n.district || '',
      mandal: n.mandal || '',
      village: n.village || '',
      whatsapp: n.whatsapp || n.mobile,
      statusLabel: n.status
    }));
    const merged = [...partnerRows, ...ngoRows];
    if (effectiveRole === 'state_admin' && lockedState) {
      return merged.filter((r) => r.state.toLowerCase() === lockedState.toLowerCase());
    }
    if (effectiveRole === 'district_admin' && lockedState && lockedDistrict) {
      return merged.filter(
        (r) =>
          r.state.toLowerCase() === lockedState.toLowerCase() &&
          r.district.toLowerCase() === lockedDistrict.toLowerCase()
      );
    }
    return merged;
  }, [applications, ngoApplications, effectiveRole, lockedState, lockedDistrict]);

  const scrollToMainAdminAuth = () => {
    setInfoBanner('Sign in under Section 8 (Main Admin Settings) to modify live controls.');
    document.getElementById('wa-section-main-admin')?.scrollIntoView({ behavior: 'smooth' });
  };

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
      setInfoBanner(`Unlocked WhatsApp Notification Settings (${body.displayName}).`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveSettings = async (override?: Partial<WhatsAppDashboardData['settings']>) => {
    if (!mainAdminServerToken || !settingsForm || !isMainAdmin) {
      scrollToMainAdminAuth();
      return;
    }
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
      const body = await readJsonResponse(resp, 'Failed to update settings.');
      if (!resp.ok) throw new Error(body.error || 'Failed to update settings.');
      setInfoBanner('WhatsApp notification settings saved successfully.');
      await Promise.all([loadAdminDashboard(), loadPublicConfig()]);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveGeoRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainAdminServerToken) {
      scrollToMainAdminAuth();
      return;
    }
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
      setGeoRuleNote('');
      setInfoBanner(
        `Saved regional rule (${body.geoKey}): ${body.notificationsEnabled ? 'Enabled' : 'Paused'}.`
      );
      await loadAdminDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save regional rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleToggleExistingGeoRule = async (
    rule: WhatsAppDashboardData['geoRules'][number]
  ) => {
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
      const body = await readJsonResponse(resp, 'Failed to update regional rule.');
      if (!resp.ok) throw new Error(body.error || 'Failed to update regional rule.');
      setInfoBanner(`Updated regional rule for ${rule.geo_key}.`);
      await loadAdminDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to toggle rule.');
    } finally {
      setGeoBusy(false);
    }
  };

  const handleGeoBroadcast = async () => {
    if (!mainAdminServerToken) {
      scrollToMainAdminAuth();
      return;
    }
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
          state: lockedState || geoRuleState,
          district: lockedDistrict || geoRuleDistrict.trim(),
          mandal: geoRuleMandal.trim(),
          village: geoRuleVillage.trim(),
          statusLabel: broadcastStatusLabel.trim() || 'Official Status Update',
          note: broadcastNote.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Regional broadcast failed.');
      if (!resp.ok) throw new Error(body.error || 'Regional broadcast failed.');
      setInfoBanner(
        `Regional broadcast processed for ${body.matchedRecipients} consented member(s). ${
          body.skippedDuplicates ? `Prevented ${body.skippedDuplicates} duplicate(s).` : ''
        }`
      );
      await loadAdminDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Broadcast error.');
    } finally {
      setBroadcastBusy(false);
    }
  };

  const handleManualDispatch = async (item: (typeof combinedApplications)[number]) => {
    if (!mainAdminServerToken) {
      scrollToMainAdminAuth();
      return;
    }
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
          eventType: manualEventType,
          statusLabel: item.statusLabel,
          categoryLabel: item.categoryLabel,
          state: item.state,
          district: item.district,
          mandal: item.mandal,
          village: item.village,
          note: manualNote.trim(),
          assumeConsentIfMissing: false
        })
      });
      const body = await readJsonResponse(resp, 'Dispatch failed.');
      if (!resp.ok) throw new Error(body.error || 'Dispatch failed.');
      setInfoBanner(
        body.duplicatePrevented
          ? `Duplicate prevented for ${item.refNo}: ${body.providerResponse}`
          : `${item.refNo}: ${body.deliveryStatus} — ${body.providerResponse}`
      );
      await loadAdminDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Dispatch error.');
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
        headers: { Authorization: `Bearer ${mainAdminServerToken}` }
      });
      const body = await readJsonResponse(resp, 'Retry failed.');
      if (!resp.ok) throw new Error(body.error || 'Retry failed.');
      setInfoBanner(`Retry status (${logId}): ${body.deliveryStatus} — ${body.providerResponse}`);
      await loadAdminDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Retry error.');
    } finally {
      setRetryingLogId(null);
    }
  };

  const handleOpenNotificationAgreement = (agreementId?: string) => {
    if (!agreementId) return;
    const found = agreements.find((a) => a.agreementNo === agreementId || a.id === agreementId);
    if (found) setViewAgreement(found);
  };

  const triggerCards = [
    {
      num: '2',
      key: 'enableRegistrationReceived' as const,
      publicVal: effectiveTriggers.registrationReceived,
      title: 'Registration Received',
      subtitle: 'Triggered immediately when a Partner, NGO, or Circle application is submitted with WhatsApp consent.',
      tplKey: 'registrationReceived' as const,
      defaultTpl: 'kota_registration_received'
    },
    {
      num: '3',
      key: 'enableApplicationIdGenerated' as const,
      publicVal: effectiveTriggers.applicationIdGenerated,
      title: 'Application ID Generated',
      subtitle: 'Sends the unique Application ID reference number to the applicant for tracking.',
      tplKey: 'applicationIdGenerated' as const,
      defaultTpl: 'kota_application_id_generated'
    },
    {
      num: '4',
      key: 'enableApproval' as const,
      publicVal: effectiveTriggers.approval,
      title: 'Application Approved',
      subtitle: 'Dispatched when Main Admin or authorized leadership approves an application.',
      tplKey: 'approval' as const,
      defaultTpl: 'kota_application_approved'
    },
    {
      num: '5',
      key: 'enableRejection' as const,
      publicVal: effectiveTriggers.rejection,
      title: 'Application Rejected',
      subtitle: 'Informs the applicant cleanly when an application is rejected after verification.',
      tplKey: 'rejection' as const,
      defaultTpl: 'kota_application_rejected'
    },
    {
      num: '6',
      key: 'enableApplicationStatus' as const,
      publicVal: effectiveTriggers.applicationStatus,
      title: 'Application Status Updates',
      subtitle: 'Covers 9-stage workflow progress, Two-Stage Agreements, and regional status broadcasts.',
      tplKey: 'applicationStatus' as const,
      defaultTpl: 'kota_application_status_update'
    }
  ];

  return (
    <div className="bg-[#022c22] text-[#ecfdf5] min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Page Header & Honest API Status */}
        <section className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#fde68a]">
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="min-h-[36px] inline-flex items-center gap-1.5 text-[#fbbf24] hover:text-white font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Home</span>
                </button>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-bold">Official Contact: {OFFICIAL_WHATSAPP_DISPLAY}</span>
                <span aria-hidden="true">·</span>
                <span>WhatsApp Business Platform Cloud API</span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <Bell className="w-6 h-6 text-[#fbbf24] shrink-0" />
                <span>WhatsApp Notification Settings</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#d1fae5] max-w-3xl leading-relaxed">
                Manage automated WhatsApp trigger policies, All-India State and District controls, Main Admin templates, member consent preferences, and delivery logs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#022c22] hover:bg-emerald-950 text-[#fde68a] border border-[#fbbf24]/40 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#fbbf24]" />
                <span>Member Consent &amp; Privacy</span>
              </button>
              <a
                href={buildOfficialWhatsAppChatUrl(
                  'Namaste KOTA GROUP INDIA, I need support regarding WhatsApp notifications.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#022c22] text-xs font-black inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Chat ({OFFICIAL_WHATSAPP_DISPLAY})</span>
              </a>
            </div>
          </div>

          {/* Honest WhatsApp Business Platform API Connection Banner */}
          <div
            className={`rounded-xl p-4 border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              apiConfigured
                ? 'bg-emerald-950/70 border-emerald-400/60 text-emerald-100'
                : 'bg-[#fefce8] border-amber-300 text-slate-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {apiConfigured ? (
                <KeyRound className="w-5 h-5 text-[#fbbf24] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="font-black text-sm">
                  {loadingPublic
                    ? 'Checking Official WhatsApp API Connection...'
                    : apiConfigured
                    ? `Official WhatsApp API Credentials Present (${
                        dashboard?.apiStatus.apiVersion || 'Cloud API'
                      })`
                    : 'Official WhatsApp API Not Yet Connected — Pending Meta Business Verification'}
                </p>
                <p className="leading-relaxed opacity-90">
                  {apiConfigured
                    ? `Configured for ${OFFICIAL_WHATSAPP_DISPLAY}, strictly subject to Meta Business verification, number registration, and approved message templates.`
                    : `Live automated WhatsApp notifications are NOT active yet. Alerts require connecting official Meta WhatsApp Business Platform Cloud API credentials for ${OFFICIAL_WHATSAPP_DISPLAY} and Meta template approval. Until connected, triggered events log honestly as "Pending Meta Configuration".`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void loadPublicConfig();
                if (mainAdminServerToken) void loadAdminDashboard();
              }}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                apiConfigured
                  ? 'bg-emerald-900 text-white hover:bg-emerald-800'
                  : 'bg-[#022c22] text-[#fbbf24] hover:bg-emerald-950'
              }`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingPublic || loadingAdmin ? 'animate-spin' : ''}`}
              />
              <span>Refresh Status</span>
            </button>
          </div>
        </section>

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

        {/* SECTION 1: ENABLE / PAUSE AUTOMATIC NOTIFICATIONS TOGGLE */}
        <section
          aria-labelledby="wa-sec-1"
          className="bg-white text-slate-900 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#065f46] uppercase tracking-wider">
                Section 1 · Master Switch
              </span>
              <h2 id="wa-sec-1" className="text-lg font-black text-slate-900">
                1. Enable / Pause Automatic Notifications
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                Controls whether automated WhatsApp alerts are permitted globally when triggered by applications or admin actions.{' '}
                {!apiConfigured && (
                  <strong className="text-amber-800">
                    (Live delivery remains inactive until the official WhatsApp Business API is connected.)
                  </strong>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-right text-xs mr-1">
                <span className="text-slate-500 block">Policy State</span>
                <strong
                  className={
                    automationPolicyEnabled ? 'text-emerald-700 font-black' : 'text-red-700 font-black'
                  }
                >
                  {automationPolicyEnabled
                    ? apiConfigured
                      ? 'ENABLED'
                      : 'ENABLED IN POLICY (API NOT CONNECTED)'
                    : 'PAUSED BY MAIN ADMIN'}
                </strong>
              </div>

              {isMainAdmin ? (
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() =>
                    void handleSaveSettings({ automationEnabled: !automationPolicyEnabled })
                  }
                  className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 cursor-pointer transition disabled:opacity-60 ${
                    automationPolicyEnabled
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>
                    {automationPolicyEnabled
                      ? 'Automation Enabled — Click to Pause'
                      : 'Automation Paused — Click to Enable'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={scrollToMainAdminAuth}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#fbbf24] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Main Admin Unlock to Toggle</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* SECTIONS 2 TO 6: ALL 5 AUTOMATED EVENT NOTIFICATION CONTROLS */}
        <section className="bg-white text-slate-900 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-[#065f46] uppercase tracking-wider">
                Sections 2 – 6 · Automated Event Triggers
              </span>
              <h2 className="text-lg font-black text-slate-900">
                Automated Application Notification Events
              </h2>
              <p className="text-xs text-slate-600">
                Each business-initiated alert uses an approved Meta WhatsApp template and enforces recipient consent + duplicate prevention.
              </p>
            </div>
            {isMainAdmin && settingsForm && (
              <button
                type="button"
                disabled={savingSettings}
                onClick={() => void handleSaveSettings()}
                className="min-h-[42px] px-4 py-2 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save Event Settings'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {triggerCards.map((item) => {
              const tplName =
                settingsForm?.templates?.[item.tplKey] || item.defaultTpl;
              return (
                <div
                  key={item.key}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    item.publicVal
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.num}. {item.title}
                      </h3>
                      {isMainAdmin && settingsForm ? (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.publicVal}
                          aria-label={`Toggle ${item.title}`}
                          disabled={savingSettings}
                          onClick={() =>
                            void handleSaveSettings({ [item.key]: !item.publicVal })
                          }
                          className={`min-h-[34px] px-3 py-1 rounded-lg font-bold text-[11px] cursor-pointer shrink-0 ${
                            item.publicVal
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-300 text-slate-800'
                          }`}
                        >
                          {item.publicVal ? 'Enabled' : 'Paused'}
                        </button>
                      ) : (
                        <span
                          className={`font-bold text-[11px] shrink-0 ${
                            item.publicVal ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {item.publicVal ? 'Enabled' : 'Paused'}
                        </span>
                      )}
                    </div>

                    <p className="text-slate-600 leading-relaxed">{item.subtitle}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Template: <code className="font-mono text-slate-800">{tplName}</code>
                    </span>
                    <span className={apiConfigured ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                      {apiConfigured ? 'API Ready' : 'API Not Connected'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 7: STATE AND DISTRICT NOTIFICATION CONTROLS */}
        <section
          aria-labelledby="wa-sec-7"
          className="bg-white text-slate-900 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-[#065f46] uppercase tracking-wider">
                Section 7 · All-India Geographical Controls
              </span>
              <h2 id="wa-sec-7" className="text-lg font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#065f46]" />
                <span>7. State and District Notification Controls</span>
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Organize and pause/enable notifications across all 28 States, 8 Union Territories, Districts, Mandals, and Villages with jurisdictional isolation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <form
              onSubmit={handleSaveGeoRule}
              className="lg:col-span-6 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3.5"
            >
              <h3 className="text-sm font-bold text-slate-900">
                Regional Notification Rule &amp; Broadcast
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Hierarchy Level</span>
                  <select
                    value={geoRuleLevel}
                    onChange={(e) => setGeoRuleLevel(e.target.value as any)}
                    className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    {isMainAdmin || !isAdminAuthenticated || effectiveRole === 'state_admin' ? (
                      <option value="state">State / Union Territory Level</option>
                    ) : null}
                    <option value="district">District Level</option>
                    <option value="mandal">Mandal / Taluka / Block Level</option>
                    <option value="village">Village / Ward Level</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">State / Union Territory</span>
                  <select
                    disabled={Boolean(lockedState)}
                    value={lockedState || geoRuleState}
                    onChange={(e) => {
                      setGeoRuleState(e.target.value);
                      setGeoRuleDistrict('');
                    }}
                    className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100"
                  >
                    {allStatesData.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </label>

                {geoRuleLevel !== 'state' && (
                  <label className="block space-y-1">
                    <span className="font-semibold text-slate-700">District</span>
                    <input
                      type="text"
                      disabled={Boolean(lockedDistrict)}
                      list="wa-settings-district-list"
                      value={lockedDistrict || geoRuleDistrict}
                      onChange={(e) => setGeoRuleDistrict(e.target.value)}
                      placeholder="Enter or select district"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100"
                    />
                    <datalist id="wa-settings-district-list">
                      {districtSuggestionsForGeo.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  </label>
                )}

                {(geoRuleLevel === 'mandal' || geoRuleLevel === 'village') && (
                  <label className="block space-y-1">
                    <span className="font-semibold text-slate-700">Mandal / Taluka</span>
                    <input
                      type="text"
                      value={geoRuleMandal}
                      onChange={(e) => setGeoRuleMandal(e.target.value)}
                      placeholder="Enter Mandal / Taluka"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                    />
                  </label>
                )}

                {geoRuleLevel === 'village' && (
                  <label className="block space-y-1">
                    <span className="font-semibold text-slate-700">Village / Ward</span>
                    <input
                      type="text"
                      value={geoRuleVillage}
                      onChange={(e) => setGeoRuleVillage(e.target.value)}
                      placeholder="Enter Village / Ward"
                      className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Rule Status</span>
                  <select
                    value={geoRuleEnabled ? 'enabled' : 'paused'}
                    onChange={(e) => setGeoRuleEnabled(e.target.value === 'enabled')}
                    className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="enabled">Enable Regional Notifications</option>
                    <option value="paused">Pause Regional Notifications</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Governance Note (Optional)</span>
                <input
                  type="text"
                  value={geoRuleNote}
                  onChange={(e) => setGeoRuleNote(e.target.value)}
                  placeholder="Optional administrative reason"
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                />
              </label>

              {isAdminAuthenticated ? (
                <>
                  <button
                    type="submit"
                    disabled={geoBusy}
                    className="w-full min-h-[44px] py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    {geoBusy ? 'Saving Rule...' : 'Save State / District Notification Rule'}
                  </button>

                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-[#065f46]" />
                      <span>Send Regional Status Broadcast (Consented Members Only)</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={broadcastStatusLabel}
                        onChange={(e) => setBroadcastStatusLabel(e.target.value)}
                        placeholder="Status headline"
                        className="min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl bg-white"
                      />
                      <input
                        type="text"
                        value={broadcastNote}
                        onChange={(e) => setBroadcastNote(e.target.value)}
                        placeholder="Optional message note"
                        className="min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={broadcastBusy}
                      onClick={() => void handleGeoBroadcast()}
                      className="w-full min-h-[44px] py-2 bg-[#065f46] hover:bg-[#047857] text-white font-bold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {broadcastBusy
                          ? 'Dispatching...'
                          : `Dispatch to Consented Members (${lockedState || geoRuleState}${
                              lockedDistrict || geoRuleDistrict
                                ? ` · ${lockedDistrict || geoRuleDistrict}`
                                : ''
                            })`}
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={scrollToMainAdminAuth}
                  className="w-full min-h-[44px] py-2.5 bg-slate-900 hover:bg-slate-800 text-[#fbbf24] font-bold rounded-xl cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Sign in (Section 8) as Main, State, or District Admin to Save Rules</span>
                </button>
              )}
            </form>

            {/* Right column: Active Geo Rules + Regional Summary */}
            <div className="lg:col-span-6 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Active Regional Rules &amp; Jurisdiction Summary
              </h3>

              {!isAdminAuthenticated ? (
                <div className="space-y-3 text-slate-700 leading-relaxed">
                  <p>
                    <strong>Main Admin:</strong> Full read and write access across all 28 States, 8 Union Territories, Districts, Mandals, and Villages.
                  </p>
                  <p>
                    <strong>State Admin:</strong> Strictly locked to notifications and regional pause rules inside their assigned State.
                  </p>
                  <p>
                    <strong>District Admin:</strong> Strictly locked to notifications and rules inside their assigned District.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Sign in under Section 8 to inspect live regional pause overrides and geographical delivery statistics.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {!dashboard?.geoRules.length ? (
                      <p className="text-slate-500">
                        No regional pause rules set in your jurisdiction. All regions follow Main Admin global triggers.
                      </p>
                    ) : (
                      dashboard.geoRules.map((rule) => (
                        <div
                          key={rule.geo_key}
                          className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-slate-900 block truncate">
                              {rule.geo_key}
                            </span>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {[rule.village, rule.mandal, rule.district, rule.state]
                                .filter(Boolean)
                                .join(', ')}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={
                              geoBusy || (effectiveRole === 'district_admin' && rule.level === 'state')
                            }
                            onClick={() => void handleToggleExistingGeoRule(rule)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer shrink-0 disabled:opacity-50 ${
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

                  <div className="border-t border-slate-200 pt-3 space-y-2">
                    <h4 className="font-bold text-slate-800">Geographical Activity Breakdown</h4>
                    {!dashboard?.geoBreakdown.length ? (
                      <p className="text-slate-500">No regional logs recorded in this scope yet.</p>
                    ) : (
                      <div className="max-h-44 overflow-y-auto divide-y divide-slate-200">
                        {dashboard.geoBreakdown.map((g, idx) => (
                          <div key={`${g.state}-${g.district}-${idx}`} className="py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <strong className="text-slate-900 block truncate">
                                {[g.state, g.district, g.mandal, g.village].filter(Boolean).join(' → ')}
                              </strong>
                              <span className="text-[11px] text-slate-500">
                                Sent: {g.dispatched_count} · Pending Config: {g.config_required_count} · Blocked: {g.blocked_count} · Opted Out: {g.opted_out_count}
                              </span>
                            </div>
                            <span className="font-mono font-bold text-slate-800 shrink-0">
                              {g.total_count}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 8: MAIN ADMIN SETTINGS */}
        <section
          id="wa-section-main-admin"
          aria-labelledby="wa-sec-8"
          className="bg-white text-slate-900 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-[#065f46] uppercase tracking-wider">
                Section 8 · Templates, Credentials Diagnostics &amp; Admin Access
              </span>
              <h2 id="wa-sec-8" className="text-lg font-black text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-[#065f46]" />
                <span>8. Main Admin Settings</span>
              </h2>
              <p className="text-xs text-slate-600">
                Main Admin controls approved Meta message templates, payload modes, server credential readiness, and direct application dispatches.
              </p>
            </div>
            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setMainAdminServerSession(null);
                  setDashboard(null);
                  setSettingsForm(null);
                }}
                className="min-h-[40px] px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Admin Session ({mainAdminServerName || effectiveRole})</span>
              </button>
            )}
          </div>

          {!isAdminAuthenticated ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Server-Side Administrator Sign-In
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  API tokens and WhatsApp Cloud credentials remain strictly protected on the backend server. Sign in as Main Admin to edit template names and global toggles, or as a State/District Admin for regional controls.
                </p>

                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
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
                      className={`min-h-[38px] px-2 py-1.5 rounded-lg font-bold cursor-pointer transition ${
                        loginRole === r.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold">
                    {authError}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-xl bg-slate-50 border border-slate-200 p-4">
                {loginRole === 'main_admin' ? (
                  <form onSubmit={handleServerSignIn} className="space-y-3">
                    <h4 className="font-bold text-slate-900">Main Admin Sign-In</h4>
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
                      className="min-h-[44px] px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                    >
                      {authBusy ? 'Verifying...' : 'Unlock Main Admin Settings'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleServerSignIn} className="space-y-3">
                    <h4 className="font-bold text-slate-900">
                      {loginRole === 'state_admin' ? 'State Admin Sign-In' : 'District Admin Sign-In'}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={authState}
                        onChange={(e) => {
                          setAuthState(e.target.value);
                          setAuthDistrict('');
                        }}
                        className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      >
                        {allStatesData.map((s) => (
                          <option key={s.code} value={s.name}>
                            {s.name} ({s.code})
                          </option>
                        ))}
                      </select>

                      {loginRole === 'district_admin' && (
                        <>
                          <input
                            type="text"
                            required
                            list="wa-settings-auth-districts"
                            value={authDistrict}
                            onChange={(e) => setAuthDistrict(e.target.value)}
                            placeholder="Assigned District"
                            className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                          />
                          <datalist id="wa-settings-auth-districts">
                            {districtSuggestionsForAuth.map((d) => (
                              <option key={d} value={d} />
                            ))}
                          </datalist>
                        </>
                      )}

                      <input
                        type="text"
                        required
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        placeholder={loginRole === 'state_admin' ? 'State Admin Username' : 'District Admin Username'}
                        className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white font-mono"
                      />
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Assigned Password"
                        className="min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="min-h-[44px] px-5 py-2 bg-[#065f46] hover:bg-[#047857] text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                    >
                      {authBusy ? 'Verifying...' : 'Unlock Regional Admin View'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5 text-xs">
              {/* Server Environment Variable Readiness */}
              {dashboard && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { name: 'WHATSAPP_CLOUD_TOKEN', ok: dashboard.apiStatus.hasCloudToken },
                    { name: 'WHATSAPP_PHONE_NUMBER_ID', ok: dashboard.apiStatus.hasPhoneNumberId },
                    { name: 'WHATSAPP_BUSINESS_ACCOUNT_ID', ok: dashboard.apiStatus.hasBusinessAccountId },
                    { name: 'WHATSAPP_WEBHOOK_VERIFY_TOKEN', ok: dashboard.apiStatus.hasWebhookVerifyToken },
                    { name: 'WHATSAPP_APP_SECRET', ok: dashboard.apiStatus.hasAppSecret }
                  ].map((cred) => (
                    <div
                      key={cred.name}
                      className={`p-3 rounded-xl border ${
                        cred.ok
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-amber-50/70 border-amber-200'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold text-slate-900 block truncate">
                        {cred.name}
                      </span>
                      <span
                        className={`text-[11px] font-bold mt-1 block ${
                          cred.ok ? 'text-emerald-700' : 'text-amber-800'
                        }`}
                      >
                        {cred.ok ? 'Configured' : 'Missing on Server'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Approved Meta Template Mappings */}
              {settingsForm && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-[#065f46]" />
                      <span>Approved Meta Template &amp; Payload Settings</span>
                    </h3>
                    {!isMainAdmin && (
                      <span className="text-amber-800 font-semibold">
                        Read-Only (Controlled by Main Admin)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Payload Mode</span>
                      <select
                        disabled={!isMainAdmin}
                        value={settingsForm.messageMode}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            messageMode: e.target.value as 'text' | 'template'
                          })
                        }
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                      >
                        <option value="template">Approved Meta Template (Required)</option>
                        <option value="text">24h Customer Session Text Only</option>
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Template Language</span>
                      <input
                        type="text"
                        disabled={!isMainAdmin}
                        value={settingsForm.templateLanguage}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, templateLanguage: e.target.value })
                        }
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Registration Received Tpl</span>
                      <input
                        type="text"
                        disabled={!isMainAdmin}
                        value={settingsForm.templates.registrationReceived}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            templates: {
                              ...settingsForm.templates,
                              registrationReceived: e.target.value
                            }
                          })
                        }
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Application ID Tpl</span>
                      <input
                        type="text"
                        disabled={!isMainAdmin}
                        value={settingsForm.templates.applicationIdGenerated}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            templates: {
                              ...settingsForm.templates,
                              applicationIdGenerated: e.target.value
                            }
                          })
                        }
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Approved Tpl</span>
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
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700">Rejected Tpl</span>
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
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>

                    <label className="block space-y-1 sm:col-span-2">
                      <span className="font-semibold text-slate-700">Status Update Tpl</span>
                      <input
                        type="text"
                        disabled={!isMainAdmin}
                        value={settingsForm.templates.applicationStatus}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            templates: {
                              ...settingsForm.templates,
                              applicationStatus: e.target.value
                            }
                          })
                        }
                        className="w-full min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
                      />
                    </label>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                    <FileCode2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>
                      Meta Template Parameters: {'{{1}}'} Applicant Name · {'{{2}}'} Application ID · {'{{3}}'} Status · {'{{4}}'} State/District/Mandal/Village · {'{{5}}'} {OFFICIAL_WHATSAPP_DISPLAY}. Duplicate notifications for the same stage are automatically blocked.
                    </span>
                  </div>

                  {isMainAdmin && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={savingSettings}
                        onClick={() => void handleSaveSettings()}
                        className="min-h-[44px] px-5 py-2 bg-[#065f46] hover:bg-[#047857] text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
                      >
                        {savingSettings ? 'Saving...' : 'Save Main Admin Settings'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Quick Dispatch Table for Applications in Scope */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    Dispatch Template Alert for Applications in Jurisdiction
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={manualEventType}
                      onChange={(e) =>
                        setManualEventType(e.target.value as WhatsAppNotificationEventType)
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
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
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto max-h-56 overflow-y-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-600 text-[11px] uppercase">
                      <tr>
                        <th className="px-3 py-2">Application ID</th>
                        <th className="px-3 py-2">Applicant</th>
                        <th className="px-3 py-2">Location</th>
                        <th className="px-3 py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {combinedApplications.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-center text-slate-500">
                            No applications found in this jurisdiction.
                          </td>
                        </tr>
                      ) : (
                        combinedApplications.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2 font-mono font-bold text-blue-700">
                              {item.refNo}
                            </td>
                            <td className="px-3 py-2 font-semibold text-slate-900">
                              {item.name}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {[item.state, item.district].filter(Boolean).join(', ')}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button
                                type="button"
                                disabled={dispatchingId === item.id}
                                onClick={() => void handleManualDispatch(item)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer disabled:opacity-50"
                              >
                                {dispatchingId === item.id ? 'Sending...' : 'Send Alert'}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {isMainAdmin && (
                <div className="pt-4 border-t border-slate-200">
                  <AdminSecurityAlerts onFlash={(msg) => setInfoBanner(msg)} />
                </div>
              )}
            </div>
          )}
        </section>

        {/* SECTION 9: NOTIFICATION DELIVERY LOGS */}
        <section
          aria-labelledby="wa-sec-9"
          className="bg-white text-slate-900 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4 text-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-[#065f46] uppercase tracking-wider">
                Section 9 · Audit &amp; Delivery History
              </span>
              <h2 id="wa-sec-9" className="text-lg font-black text-slate-900">
                9. Notification Delivery Logs
              </h2>
              <p className="text-slate-600">
                Tracks delivery status, failure diagnostics, retry attempts, and duplicate prevention across States and Districts.
              </p>
            </div>
            {isAdminAuthenticated && (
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
                className="text-[#065f46] font-bold hover:underline cursor-pointer self-start"
              >
                Clear Log Filters
              </button>
            )}
          </div>

          {!isAdminAuthenticated ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-bold text-slate-900 text-sm">
                  Protected Member Delivery Logs
                </p>
                <p className="text-slate-600 leading-relaxed">
                  Recipient delivery logs and masked phone numbers are accessible only to authenticated Main Admin, State Admins (for their State), and District Admins (for their District) via Section 8.
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToMainAdminAuth}
                className="min-h-[42px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-[#fbbf24] font-bold rounded-xl shrink-0 cursor-pointer"
              >
                Sign In to View Logs
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                <select
                  disabled={Boolean(lockedState)}
                  value={lockedState || filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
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
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
                <input
                  type="text"
                  value={filterMandal}
                  onChange={(e) => setFilterMandal(e.target.value)}
                  placeholder="Filter Mandal"
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={filterVillage}
                  onChange={(e) => setFilterVillage(e.target.value)}
                  placeholder="Filter Village"
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
                <select
                  value={filterEvent}
                  onChange={(e) => setFilterEvent(e.target.value)}
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">All 5 Events</option>
                  <option value="REGISTRATION_RECEIVED">Registration Received</option>
                  <option value="APPLICATION_ID_GENERATED">Application ID Generated</option>
                  <option value="APPROVAL">Application Approved</option>
                  <option value="REJECTION">Application Rejected</option>
                  <option value="APPLICATION_STATUS">Application Status Updates</option>
                </select>
                <select
                  value={filterDeliveryStatus}
                  onChange={(e) => setFilterDeliveryStatus(e.target.value)}
                  className="min-h-[40px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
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
                      <th className="px-3 py-2.5">Event</th>
                      <th className="px-3 py-2.5">Location</th>
                      <th className="px-3 py-2.5">Delivery Status</th>
                      <th className="px-3 py-2.5 text-right">Retry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {!dashboard?.logs.length ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                          No WhatsApp delivery logs recorded for the selected filters.
                        </td>
                      </tr>
                    ) : (
                      dashboard.logs.map((log) => {
                        const alreadySent = DELIVERED_OR_SENT_STATUSES.includes(
                          log.delivery_status
                        );
                        const canRetry = !alreadySent && log.delivery_status !== 'Opted Out';
                        return (
                          <tr key={log.id} className="hover:bg-slate-50 align-top">
                            <td className="px-3 py-2.5 font-mono text-[11px]">
                              <div className="font-bold text-slate-900">{log.id}</div>
                              <div className="text-slate-500">
                                {new Date(log.created_at).toLocaleString()}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                Attempts: {log.attempts}
                              </div>
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="font-bold text-slate-900">{log.application_id}</div>
                              <div className="text-slate-600">{log.applicant_name}</div>
                              <div className="font-mono text-[11px] text-slate-500">
                                {log.maskedPhone}
                              </div>
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="font-bold text-slate-800">{log.event_type}</div>
                              <div className="text-[11px] text-slate-500">{log.status_label}</div>
                            </td>
                            <td className="px-3 py-2.5 text-[11px] text-slate-600">
                              {[log.state, log.district, log.mandal, log.village]
                                .filter(Boolean)
                                .join(' → ')}
                            </td>
                            <td className="px-3 py-2.5 max-w-xs">
                              <div
                                className={`font-bold text-[11px] ${
                                  alreadySent
                                    ? 'text-emerald-700'
                                    : log.delivery_status === 'Opted Out'
                                    ? 'text-slate-600'
                                    : log.delivery_status === 'Pending Meta Configuration' ||
                                      log.delivery_status === 'Blocked by Admin'
                                    ? 'text-amber-800'
                                    : 'text-red-700'
                                }`}
                              >
                                {log.delivery_status}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {log.provider_response}
                              </p>
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              {canRetry ? (
                                <button
                                  type="button"
                                  disabled={retryingLogId === log.id}
                                  onClick={() => void handleRetryLog(log.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Retry</span>
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-400 font-semibold">
                                  {alreadySent ? 'Locked' : 'Opted Out'}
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
            </>
          )}
        </section>

        {/* PRESERVED IN-APP APPLICATION & AGREEMENT ALERTS (FROM BELL ICON) */}
        <section className="bg-[#064e3b] border border-emerald-700 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-black text-white">
                In-App Application &amp; Agreement Alerts ({unreadCount} unread)
              </h2>
              <p className="text-xs text-[#a7f3d0]">
                Local portal status updates and Two-Stage Agreement notifications.
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="min-h-[40px] px-3.5 py-2 bg-[#022c22] hover:bg-emerald-950 text-[#fbbf24] border border-[#fbbf24]/40 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-[#a7f3d0]">No in-app alerts recorded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {notifications.slice(0, 8).map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markNotificationRead(notif.id)}
                  className={`p-4 rounded-xl border transition cursor-pointer space-y-1.5 ${
                    notif.read
                      ? 'bg-[#022c22]/60 border-emerald-800 text-[#a7f3d0]'
                      : 'bg-[#022c22] border-[#fbbf24] text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#fbbf24]">{notif.title}</span>
                    {!notif.read && (
                      <span className="text-[10px] font-bold text-[#fbbf24]">Unread</span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#ecfdf5]">{notif.message}</p>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-emerald-300">
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                    {notif.agreementId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenNotificationAgreement(notif.agreementId);
                        }}
                        className="px-2.5 py-1 bg-[#fbbf24] text-[#022c22] font-black rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Open Agreement</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <WhatsAppPrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
    </div>
  );
};
