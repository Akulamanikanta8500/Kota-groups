import type express from 'express';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { maskPhone } from './privacyMask.ts';

export type WhatsAppEventType =
  | 'REGISTRATION_RECEIVED'
  | 'APPLICATION_ID_GENERATED'
  | 'APPROVAL'
  | 'REJECTION'
  | 'APPLICATION_STATUS';

export interface WhatsAppModuleDeps {
  db: DatabaseSync;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    assigned_state: string | null;
    assigned_district: string | null;
    assigned_mandal: string | null;
    assigned_village: string | null;
    member_id?: string | null;
    username: string | null;
    permissions_json?: string | null;
  } | null;
  addAuditLog: (actor: string, entry: string) => string;
  onSecurityEvent?: (evt: {
    eventType: 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_LOGIN_ATTEMPT';
    severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetAccount: string;
    req: express.Request;
    summary: string;
  }) => void;
}

const DEFAULT_OFFICIAL_WA_DIGITS = '918247214979';

export function normalizeIndianWhatsAppDigits(raw: unknown): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits;
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return digits;
  }
  return '';
}

export function maskPhoneForDisplay(e164Digits: string): string {
  const clean = String(e164Digits || '').replace(/\D/g, '');
  if (clean.length < 6) return clean ? '****' : '';
  return `+${clean.slice(0, 2)} ******${clean.slice(-4)}`;
}

function cleanGeoText(val: unknown, fallback = ''): string {
  const s = String(val || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 120);
  return s || fallback;
}

function normalizeCompare(val: string | null | undefined): string {
  return String(val || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function buildGeoKey(
  level: 'state' | 'district' | 'mandal' | 'village',
  state: string,
  district = '',
  mandal = '',
  village = ''
): string {
  const norm = (v: string) => v.trim().toUpperCase().replace(/\s+/g, '_');
  if (level === 'state') return `STATE:${norm(state)}`;
  if (level === 'district') return `DISTRICT:${norm(state)}:${norm(district)}`;
  if (level === 'mandal') return `MANDAL:${norm(state)}:${norm(district)}:${norm(mandal)}`;
  return `VILLAGE:${norm(state)}:${norm(district)}:${norm(mandal)}:${norm(village)}`;
}

function buildDedupeKey(params: {
  applicationId: string;
  eventType: WhatsAppEventType;
  statusLabel: string;
  phoneE164: string;
}): string {
  const appPart = params.applicationId.trim().toUpperCase();
  const phonePart = params.phoneE164.trim();
  if (params.eventType === 'APPLICATION_STATUS') {
    const statusPart = params.statusLabel.trim().toUpperCase().replace(/\s+/g, '_');
    return `${appPart}::APPLICATION_STATUS::${statusPart}::${phonePart}`;
  }
  return `${appPart}::${params.eventType}::${phonePart}`;
}

function isAllowedApkOrWebOrigin(origin: string | undefined): string | null {
  if (!origin) return null;
  const clean = origin.trim();
  const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (
    clean === 'https://localhost' ||
    clean === 'http://localhost' ||
    clean === 'capacitor://localhost' ||
    clean === 'http://localhost:3000' ||
    clean === 'https://localhost:3000' ||
    (appUrl && clean === appUrl)
  ) {
    return clean;
  }
  return null;
}

export function registerKotaWhatsAppRoutes(app: express.Express, deps: WhatsAppModuleDeps) {
  const { db, getAdminSession, addAuditLog, onSecurityEvent } = deps;

  db.exec(`
    CREATE TABLE IF NOT EXISTS kota_whatsapp_settings (
      id TEXT PRIMARY KEY,
      automation_enabled INTEGER NOT NULL DEFAULT 1,
      official_number TEXT NOT NULL DEFAULT '918247214979',
      enable_registration_received INTEGER NOT NULL DEFAULT 1,
      enable_application_id_generated INTEGER NOT NULL DEFAULT 1,
      enable_approval INTEGER NOT NULL DEFAULT 1,
      enable_rejection INTEGER NOT NULL DEFAULT 1,
      enable_application_status INTEGER NOT NULL DEFAULT 1,
      message_mode TEXT NOT NULL DEFAULT 'template',
      template_language TEXT NOT NULL DEFAULT 'en',
      template_registration_received TEXT NOT NULL DEFAULT 'kota_registration_received',
      template_application_id TEXT NOT NULL DEFAULT 'kota_application_id_generated',
      template_approval TEXT NOT NULL DEFAULT 'kota_application_approved',
      template_rejection TEXT NOT NULL DEFAULT 'kota_application_rejected',
      template_status_update TEXT NOT NULL DEFAULT 'kota_application_status_update',
      updated_by TEXT NOT NULL DEFAULT 'System',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_whatsapp_consent (
      phone_e164 TEXT PRIMARY KEY,
      consent_granted INTEGER NOT NULL DEFAULT 0,
      allow_registration_alerts INTEGER NOT NULL DEFAULT 1,
      allow_id_alerts INTEGER NOT NULL DEFAULT 1,
      allow_approval_rejection_alerts INTEGER NOT NULL DEFAULT 1,
      allow_status_alerts INTEGER NOT NULL DEFAULT 1,
      state TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      consent_source TEXT NOT NULL DEFAULT 'registration_form',
      consent_timestamp TEXT NOT NULL,
      revoked_at TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_whatsapp_geo_rules (
      geo_key TEXT PRIMARY KEY,
      level TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      custom_note TEXT NOT NULL DEFAULT '',
      updated_by TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_whatsapp_logs (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL,
      applicant_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      event_type TEXT NOT NULL,
      status_label TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT 'WhatsApp Business Platform Cloud API',
      delivery_status TEXT NOT NULL,
      api_message_id TEXT,
      provider_response TEXT NOT NULL,
      message_preview TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 1,
      triggered_by TEXT NOT NULL,
      dedupe_key TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_kota_wa_logs_geo
      ON kota_whatsapp_logs(state, district, mandal, village);
    CREATE INDEX IF NOT EXISTS idx_kota_wa_logs_created
      ON kota_whatsapp_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_kota_wa_logs_app
      ON kota_whatsapp_logs(application_id);
  `);

  // Non-destructive column & default migrations for existing SQLite databases
  try {
    db.exec(`ALTER TABLE kota_whatsapp_logs ADD COLUMN dedupe_key TEXT`);
  } catch {
    // Column already exists
  }
  try {
    db.exec(`CREATE INDEX IF NOT EXISTS idx_kota_wa_logs_dedupe ON kota_whatsapp_logs(dedupe_key)`);
  } catch {
    // Ignore if index already exists
  }

  const nowInit = new Date().toISOString();
  const envOfficialDigits =
    normalizeIndianWhatsAppDigits(process.env.WHATSAPP_OFFICIAL_NUMBER) || DEFAULT_OFFICIAL_WA_DIGITS;

  db.prepare(
    `INSERT OR IGNORE INTO kota_whatsapp_settings (id, official_number, message_mode, updated_by, updated_at)
     VALUES ('primary', ?, 'template', 'System Init', ?)`
  ).run(envOfficialDigits, nowInit);

  // Ensure default seeded row uses Meta approved templates for business-initiated notifications
  db.prepare(
    `UPDATE kota_whatsapp_settings
     SET message_mode = 'template'
     WHERE id = 'primary' AND updated_by = 'System Init' AND message_mode = 'text'`
  ).run();

  const rateWindows = new Map<string, number[]>();
  function checkRateLimit(key: string, maxReq: number, windowMs: number): boolean {
    const now = Date.now();
    const entries = (rateWindows.get(key) || []).filter((ts) => now - ts < windowMs);
    if (entries.length >= maxReq) {
      rateWindows.set(key, entries);
      return false;
    }
    entries.push(now);
    rateWindows.set(key, entries);
    return true;
  }

  // Allowlisted CORS for Capacitor Android APK origin (`https://localhost`) on WhatsApp APIs
  app.use('/api/whatsapp', (req, res, next) => {
    const allowedOrigin = isAllowedApkOrWebOrigin(req.headers.origin);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  function formatOfficialDisplay(digits: string): string {
    const clean = digits.replace(/\D/g, '') || DEFAULT_OFFICIAL_WA_DIGITS;
    if (clean.startsWith('91') && clean.length === 12) {
      return `+91 ${clean.slice(2)}`;
    }
    return `+${clean}`;
  }

  function getSettings() {
    return db.prepare(`SELECT * FROM kota_whatsapp_settings WHERE id = 'primary'`).get() as any;
  }

  function getApiEnvStatus() {
    const token = String(process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
    const phoneId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
    const businessAccountId = String(process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
    const verifyToken = String(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim();
    const appSecret = String(process.env.WHATSAPP_APP_SECRET || '').trim();
    const apiVersion = String(process.env.WHATSAPP_API_VERSION || 'v21.0').trim() || 'v21.0';

    const missingCredentials: string[] = [];
    if (!token) missingCredentials.push('WHATSAPP_CLOUD_TOKEN');
    if (!phoneId) missingCredentials.push('WHATSAPP_PHONE_NUMBER_ID');
    if (!businessAccountId) missingCredentials.push('WHATSAPP_BUSINESS_ACCOUNT_ID');
    if (!verifyToken) missingCredentials.push('WHATSAPP_WEBHOOK_VERIFY_TOKEN');
    if (!appSecret) missingCredentials.push('WHATSAPP_APP_SECRET');

    const readyForLiveSend = Boolean(token && phoneId);
    const settings = getSettings();
    const officialDisplayNumber = formatOfficialDisplay(
      settings?.official_number || envOfficialDigits || DEFAULT_OFFICIAL_WA_DIGITS
    );

    return {
      configured: readyForLiveSend,
      readyForLiveSend,
      token,
      phoneId,
      apiVersion,
      hasCloudToken: Boolean(token),
      hasPhoneNumberId: Boolean(phoneId),
      hasBusinessAccountId: Boolean(businessAccountId),
      hasWebhookVerifyToken: Boolean(verifyToken),
      hasAppSecret: Boolean(appSecret),
      missingCredentials,
      officialDisplayNumber,
      verificationStatus: readyForLiveSend
        ? 'Credentials Present (Subject to Meta Business Verification & Template Approval)'
        : 'Pending Meta Business Verification & API Credentials',
      verificationNote: `Official number ${officialDisplayNumber} requires Meta Business Manager verification, WhatsApp Business Account linking, number registration, and approved Meta message templates before live Cloud API delivery.`
    };
  }

  type WhatsAppAdminSession = NonNullable<ReturnType<WhatsAppModuleDeps['getAdminSession']>>;

  function requireMainAdmin(req: express.Request, res: express.Response): WhatsAppAdminSession | null {
    const sess = getAdminSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Main Admin authentication required.' });
      return null;
    }
    if (sess.role !== 'main_admin') {
      addAuditLog(sess.display_name, `BLOCKED MAIN-ADMIN WHATSAPP SETTINGS ATTEMPT by ${sess.role}`);
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${sess.role}:${sess.display_name}`,
        req,
        summary: `Non-Main-Admin role (${sess.role}) attempted to modify Main Admin WhatsApp global settings.`
      });
      res.status(403).json({
        error: 'Forbidden: Only the Main Admin can modify global WhatsApp notification settings.'
      });
      return null;
    }
    return sess;
  }

  function requireWhatsAppAdmin(req: express.Request, res: express.Response): WhatsAppAdminSession | null {
    const sess = getAdminSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return null;
    }
    if (sess.role === 'main_admin') {
      return sess;
    }
    if (sess.role === 'state_admin' && sess.assigned_state) {
      return sess;
    }
    if (sess.role === 'district_admin' && sess.assigned_state && sess.assigned_district) {
      return sess;
    }
    addAuditLog(sess.display_name, `BLOCKED WHATSAPP ADMIN PORTAL ACCESS by ${sess.role}`);
    onSecurityEvent?.({
      eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
      severity: 'HIGH',
      targetAccount: `${sess.role}:${sess.display_name}`,
      req,
      summary: `Unauthorized role (${sess.role}) attempted to access WhatsApp Admin controls.`
    });
    res.status(403).json({
      error:
        'Forbidden: Access restricted to Main Admin, authorized State Admins, and authorized District Admins.'
    });
    return null;
  }

  function isAdminAuthorizedForGeo(
    sess: WhatsAppAdminSession,
    targetState: string,
    targetDistrict = ''
  ): boolean {
    if (sess.role === 'main_admin') return true;
    const reqState = normalizeCompare(targetState);
    const assignedState = normalizeCompare(sess.assigned_state);
    if (!assignedState || reqState !== assignedState) {
      return false;
    }
    if (sess.role === 'state_admin') {
      return true;
    }
    if (sess.role === 'district_admin') {
      const reqDistrict = normalizeCompare(targetDistrict);
      const assignedDistrict = normalizeCompare(sess.assigned_district);
      return Boolean(assignedDistrict) && reqDistrict === assignedDistrict;
    }
    return false;
  }

  function parseWhatsAppPermissions(sess: WhatsAppAdminSession): Record<string, boolean> {
    if (sess.role === 'main_admin') {
      return {
        canViewRegionalWhatsApp: true,
        canManageGeoRules: true,
        canSendRegionalBroadcast: true,
        canDispatchRegionalAlerts: true,
        canRetryWhatsAppLogs: true
      };
    }
    try {
      const parsed = sess.permissions_json ? JSON.parse(sess.permissions_json) : {};
      return {
        canViewRegionalWhatsApp: parsed.canViewRegionalWhatsApp !== false,
        canManageGeoRules: parsed.canManageGeoRules !== false,
        canSendRegionalBroadcast: parsed.canSendRegionalBroadcast !== false,
        canDispatchRegionalAlerts: parsed.canDispatchRegionalAlerts !== false,
        canRetryWhatsAppLogs: parsed.canRetryWhatsAppLogs !== false
      };
    } catch {
      return {
        canViewRegionalWhatsApp: true,
        canManageGeoRules: true,
        canSendRegionalBroadcast: true,
        canDispatchRegionalAlerts: true,
        canRetryWhatsAppLogs: true
      };
    }
  }

  function hasWhatsAppPermission(
    sess: WhatsAppAdminSession,
    res: express.Response,
    permKey:
      | 'canViewRegionalWhatsApp'
      | 'canManageGeoRules'
      | 'canSendRegionalBroadcast'
      | 'canDispatchRegionalAlerts'
      | 'canRetryWhatsAppLogs',
    req: express.Request
  ): boolean {
    if (sess.role === 'main_admin') return true;
    const perms = parseWhatsAppPermissions(sess);
    if (perms[permKey]) return true;
    addAuditLog(sess.display_name, `BLOCKED WHATSAPP PERMISSION (${permKey}) for ${sess.role}:${sess.username || sess.display_name}`);
    onSecurityEvent?.({
      eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
      severity: 'MEDIUM',
      targetAccount: `${sess.role}:${sess.username || sess.display_name}`,
      req,
      summary: `Regional admin (${sess.role}) attempted WhatsApp action (${permKey}) without assigned permission.`
    });
    res.status(403).json({
      error: `Forbidden: Your account does not have the "${permKey}" permission. Contact the Super Main Admin.`
    });
    return false;
  }

  function isGeoAllowedByAdmin(geo: {
    state: string;
    district: string;
    mandal: string;
    village: string;
  }): { allowed: boolean; blockedLevel?: string } {
    const checks: Array<{ level: 'state' | 'district' | 'mandal' | 'village'; key: string }> = [];
    if (geo.state) checks.push({ level: 'state', key: buildGeoKey('state', geo.state) });
    if (geo.state && geo.district)
      checks.push({ level: 'district', key: buildGeoKey('district', geo.state, geo.district) });
    if (geo.state && geo.district && geo.mandal)
      checks.push({
        level: 'mandal',
        key: buildGeoKey('mandal', geo.state, geo.district, geo.mandal)
      });
    if (geo.state && geo.district && geo.mandal && geo.village)
      checks.push({
        level: 'village',
        key: buildGeoKey('village', geo.state, geo.district, geo.mandal, geo.village)
      });

    for (const c of checks) {
      const rule = db
        .prepare('SELECT notifications_enabled FROM kota_whatsapp_geo_rules WHERE geo_key = ?')
        .get(c.key) as { notifications_enabled: number } | undefined;
      if (rule && rule.notifications_enabled === 0) {
        return { allowed: false, blockedLevel: c.level };
      }
    }
    return { allowed: true };
  }

  function buildEventMessageText(params: {
    eventType: WhatsAppEventType;
    applicantName: string;
    applicationId: string;
    statusLabel: string;
    categoryLabel?: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    note?: string;
    officialDisplay: string;
  }): string {
    const locParts = [params.village, params.mandal, params.district, params.state].filter(Boolean);
    const locationStr = locParts.length > 0 ? locParts.join(', ') : 'All India';
    const categoryPart = params.categoryLabel ? ` (${params.categoryLabel})` : '';
    const extraNote = params.note ? `\nNote: ${params.note}` : '';

    switch (params.eventType) {
      case 'REGISTRATION_RECEIVED':
        return (
          `KOTA GROUP INDIA\n` +
          `Dear ${params.applicantName},\n` +
          `Your registration${categoryPart} has been received.\n` +
          `Location: ${locationStr}\n` +
          `Status: Registration Received\n` +
          `Official WhatsApp Helpdesk: ${params.officialDisplay}`
        );
      case 'APPLICATION_ID_GENERATED':
        return (
          `KOTA GROUP INDIA\n` +
          `Dear ${params.applicantName},\n` +
          `Your Application ID has been generated.\n` +
          `Application ID: ${params.applicationId}\n` +
          `Circle / Location: ${locationStr}\n` +
          `Use this ID in the app Status Tracker or contact: ${params.officialDisplay}`
        );
      case 'APPROVAL':
        return (
          `KOTA GROUP INDIA\n` +
          `Congratulations ${params.applicantName}!\n` +
          `Your application (${params.applicationId}) has been APPROVED.\n` +
          `Location: ${locationStr}\n` +
          `Status: ${params.statusLabel}${extraNote}\n` +
          `Open the Kota Group India mobile app to complete your agreement.\n` +
          `Official Support: ${params.officialDisplay}`
        );
      case 'REJECTION':
        return (
          `KOTA GROUP INDIA\n` +
          `Dear ${params.applicantName},\n` +
          `Update on Application ID ${params.applicationId}:\n` +
          `Status: Rejected${extraNote}\n` +
          `Location: ${locationStr}\n` +
          `For review or clarification, contact Head Office on WhatsApp: ${params.officialDisplay}`
        );
      case 'APPLICATION_STATUS':
      default:
        return (
          `KOTA GROUP INDIA\n` +
          `Dear ${params.applicantName},\n` +
          `Application Status Update for ID: ${params.applicationId}\n` +
          `Current Stage: ${params.statusLabel}\n` +
          `Location: ${locationStr}${extraNote}\n` +
          `Official WhatsApp Support: ${params.officialDisplay}`
        );
    }
  }

  function getTemplateNameForEvent(settings: any, eventType: WhatsAppEventType): string {
    switch (eventType) {
      case 'REGISTRATION_RECEIVED':
        return settings.template_registration_received || 'kota_registration_received';
      case 'APPLICATION_ID_GENERATED':
        return settings.template_application_id || 'kota_application_id_generated';
      case 'APPROVAL':
        return settings.template_approval || 'kota_application_approved';
      case 'REJECTION':
        return settings.template_rejection || 'kota_application_rejected';
      case 'APPLICATION_STATUS':
      default:
        return settings.template_status_update || 'kota_application_status_update';
    }
  }

  function upsertOrInsertLog(params: {
    retryLogId?: string;
    logId: string;
    applicationId: string;
    applicantName: string;
    recipientPhone: string;
    eventType: WhatsAppEventType;
    statusLabel: string;
    geo: { state: string; district: string; mandal: string; village: string };
    deliveryStatus: string;
    apiMessageId: string | null;
    providerResponse: string;
    preview: string;
    triggeredBy: string;
    dedupeKey: string;
    now: string;
  }) {
    if (params.retryLogId) {
      db.prepare(
        `UPDATE kota_whatsapp_logs
         SET delivery_status = ?,
             api_message_id = ?,
             provider_response = ?,
             message_preview = ?,
             attempts = attempts + 1,
             triggered_by = ?,
             updated_at = ?
         WHERE id = ?`
      ).run(
        params.deliveryStatus,
        params.apiMessageId,
        params.providerResponse,
        params.preview,
        params.triggeredBy,
        params.now,
        params.retryLogId
      );
      return params.retryLogId;
    }

    db.prepare(
      `INSERT INTO kota_whatsapp_logs (
        id, application_id, applicant_name, recipient_phone, event_type, status_label,
        state, district, mandal, village, delivery_status, api_message_id, provider_response,
        message_preview, attempts, triggered_by, dedupe_key, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`
    ).run(
      params.logId,
      params.applicationId,
      params.applicantName,
      params.recipientPhone,
      params.eventType,
      params.statusLabel,
      params.geo.state,
      params.geo.district,
      params.geo.mandal,
      params.geo.village,
      params.deliveryStatus,
      params.apiMessageId,
      params.providerResponse,
      params.preview,
      params.triggeredBy,
      params.dedupeKey,
      params.now,
      params.now
    );
    return params.logId;
  }

  async function sendOfficialWhatsAppMessage(params: {
    applicationId: string;
    applicantName: string;
    recipientPhoneRaw: string;
    eventType: WhatsAppEventType;
    statusLabel: string;
    categoryLabel?: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    note?: string;
    triggeredBy: string;
    bypassEventSwitch?: boolean;
    retryLogId?: string;
  }) {
    const settings = getSettings();
    const officialDigits = settings.official_number || DEFAULT_OFFICIAL_WA_DIGITS;
    const officialDisplay = formatOfficialDisplay(officialDigits);
    const phoneE164 = normalizeIndianWhatsAppDigits(params.recipientPhoneRaw);
    const now = new Date().toISOString();
    const logId =
      params.retryLogId ||
      `KWA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const unsafeLeakPattern =
      /\bRCD-[A-Za-z0-9_-]{8,}\b|temporary\s*password|issued\s*password|reset\s*password\s*:|plaintext\s*password/i;
    if (unsafeLeakPattern.test(`${params.statusLabel || ''} ${params.note || ''}`)) {
      const reason =
        'Security Policy Violation: Plaintext passwords or one-time credential delivery tokens cannot be sent via ordinary WhatsApp messages.';
      const geoSafe = {
        state: cleanGeoText(params.state, 'Andhra Pradesh'),
        district: cleanGeoText(params.district, ''),
        mandal: cleanGeoText(params.mandal, ''),
        village: cleanGeoText(params.village, '')
      };
      const savedId = upsertOrInsertLog({
        retryLogId: params.retryLogId,
        logId,
        applicationId: params.applicationId,
        applicantName: params.applicantName,
        recipientPhone: phoneE164 || maskPhone(params.recipientPhoneRaw),
        eventType: params.eventType,
        statusLabel: 'Security Blocked',
        geo: geoSafe,
        deliveryStatus: 'Delivery Blocked',
        apiMessageId: null,
        providerResponse: reason,
        preview: '[REDACTED BY WHATSAPP CREDENTIAL LEAK GUARD]',
        triggeredBy: params.triggeredBy,
        dedupeKey: `secblock:${logId}`,
        now
      });
      addAuditLog(
        params.triggeredBy || 'WHATSAPP_SECURITY',
        `BLOCKED CREDENTIAL LEAK IN WHATSAPP DISPATCH (${params.applicationId}): plaintext password or one-time token suppressed`
      );
      return {
        id: savedId,
        duplicatePrevented: false,
        deliveryStatus: 'Delivery Blocked',
        apiMessageId: null,
        providerResponse: reason
      };
    }

    const geo = {
      state: cleanGeoText(params.state, 'Andhra Pradesh'),
      district: cleanGeoText(params.district, ''),
      mandal: cleanGeoText(params.mandal, ''),
      village: cleanGeoText(params.village, '')
    };

    const cleanStatus = cleanGeoText(params.statusLabel, params.eventType);
    const dedupeKey = buildDedupeKey({
      applicationId: params.applicationId,
      eventType: params.eventType,
      statusLabel: cleanStatus,
      phoneE164: phoneE164 || String(params.recipientPhoneRaw || '')
    });

    // Strict Duplicate Notification Prevention (when not explicitly retrying an existing failed/pending row)
    if (!params.retryLogId && phoneE164) {
      const existingDup = db
        .prepare(
          `SELECT id, delivery_status, api_message_id, created_at
           FROM kota_whatsapp_logs
           WHERE dedupe_key = ?
             AND delivery_status IN (
               'Accepted by Meta API', 'Sent', 'Delivered', 'Read', 'Dispatched',
               'Pending Meta Configuration', 'Provider Config Required'
             )
           ORDER BY created_at DESC
           LIMIT 1`
        )
        .get(dedupeKey) as
        | { id: string; delivery_status: string; api_message_id: string | null; created_at: string }
        | undefined;

      if (existingDup) {
        return {
          id: existingDup.id,
          duplicatePrevented: true,
          deliveryStatus: existingDup.delivery_status,
          apiMessageId: existingDup.api_message_id,
          providerResponse: `Duplicate notification prevented: log ${existingDup.id} already recorded (${existingDup.delivery_status}).`
        };
      }
    }

    const preview = buildEventMessageText({
      eventType: params.eventType,
      applicantName: cleanGeoText(params.applicantName, 'Member'),
      applicationId: cleanGeoText(params.applicationId, 'N/A'),
      statusLabel: cleanStatus,
      categoryLabel: params.categoryLabel,
      ...geo,
      note: params.note,
      officialDisplay
    });

    if (!phoneE164) {
      const reason = 'Invalid or missing WhatsApp mobile number.';
      const savedId = upsertOrInsertLog({
        retryLogId: params.retryLogId,
        logId,
        applicationId: params.applicationId,
        applicantName: params.applicantName,
        recipientPhone: String(params.recipientPhoneRaw || ''),
        eventType: params.eventType,
        statusLabel: cleanStatus,
        geo,
        deliveryStatus: 'Failed',
        apiMessageId: null,
        providerResponse: reason,
        preview,
        triggeredBy: params.triggeredBy,
        dedupeKey,
        now
      });
      return { id: savedId, duplicatePrevented: false, deliveryStatus: 'Failed', providerResponse: reason };
    }

    // 1. Main Admin Master Control & Event / Geo Rule Gates
    if (!params.bypassEventSwitch) {
      if (settings.automation_enabled !== 1) {
        const reason = 'Automated WhatsApp notifications are currently paused by Main Admin.';
        const savedId = upsertOrInsertLog({
          retryLogId: params.retryLogId,
          logId,
          applicationId: params.applicationId,
          applicantName: params.applicantName,
          recipientPhone: phoneE164,
          eventType: params.eventType,
          statusLabel: cleanStatus,
          geo,
          deliveryStatus: 'Blocked by Admin',
          apiMessageId: null,
          providerResponse: reason,
          preview,
          triggeredBy: params.triggeredBy,
          dedupeKey,
          now
        });
        return {
          id: savedId,
          duplicatePrevented: false,
          deliveryStatus: 'Blocked by Admin',
          providerResponse: reason
        };
      }

      const eventEnabled =
        (params.eventType === 'REGISTRATION_RECEIVED' && settings.enable_registration_received === 1) ||
        (params.eventType === 'APPLICATION_ID_GENERATED' &&
          settings.enable_application_id_generated === 1) ||
        (params.eventType === 'APPROVAL' && settings.enable_approval === 1) ||
        (params.eventType === 'REJECTION' && settings.enable_rejection === 1) ||
        (params.eventType === 'APPLICATION_STATUS' && settings.enable_application_status === 1);

      if (!eventEnabled) {
        const reason = `Event trigger "${params.eventType}" is disabled by Main Admin.`;
        const savedId = upsertOrInsertLog({
          retryLogId: params.retryLogId,
          logId,
          applicationId: params.applicationId,
          applicantName: params.applicantName,
          recipientPhone: phoneE164,
          eventType: params.eventType,
          statusLabel: cleanStatus,
          geo,
          deliveryStatus: 'Blocked by Admin',
          apiMessageId: null,
          providerResponse: reason,
          preview,
          triggeredBy: params.triggeredBy,
          dedupeKey,
          now
        });
        return {
          id: savedId,
          duplicatePrevented: false,
          deliveryStatus: 'Blocked by Admin',
          providerResponse: reason
        };
      }

      const geoGate = isGeoAllowedByAdmin(geo);
      if (!geoGate.allowed) {
        const reason = `Notifications for this ${geoGate.blockedLevel} region are paused by Admin.`;
        const savedId = upsertOrInsertLog({
          retryLogId: params.retryLogId,
          logId,
          applicationId: params.applicationId,
          applicantName: params.applicantName,
          recipientPhone: phoneE164,
          eventType: params.eventType,
          statusLabel: cleanStatus,
          geo,
          deliveryStatus: 'Blocked by Admin',
          apiMessageId: null,
          providerResponse: reason,
          preview,
          triggeredBy: params.triggeredBy,
          dedupeKey,
          now
        });
        return {
          id: savedId,
          duplicatePrevented: false,
          deliveryStatus: 'Blocked by Admin',
          providerResponse: reason
        };
      }
    }

    // 2. User Consent & Privacy Enforcement Check
    const consentRow = db
      .prepare('SELECT * FROM kota_whatsapp_consent WHERE phone_e164 = ?')
      .get(phoneE164) as any;

    const hasConsent =
      Boolean(consentRow) &&
      consentRow.consent_granted === 1 &&
      ((params.eventType === 'REGISTRATION_RECEIVED' && consentRow.allow_registration_alerts === 1) ||
        (params.eventType === 'APPLICATION_ID_GENERATED' && consentRow.allow_id_alerts === 1) ||
        ((params.eventType === 'APPROVAL' || params.eventType === 'REJECTION') &&
          consentRow.allow_approval_rejection_alerts === 1) ||
        (params.eventType === 'APPLICATION_STATUS' && consentRow.allow_status_alerts === 1));

    if (!hasConsent) {
      const reason = 'Recipient has not granted WhatsApp consent or opted out of this alert category.';
      const savedId = upsertOrInsertLog({
        retryLogId: params.retryLogId,
        logId,
        applicationId: params.applicationId,
        applicantName: params.applicantName,
        recipientPhone: phoneE164,
        eventType: params.eventType,
        statusLabel: cleanStatus,
        geo,
        deliveryStatus: 'Opted Out',
        apiMessageId: null,
        providerResponse: reason,
        preview,
        triggeredBy: params.triggeredBy,
        dedupeKey,
        now
      });
      return { id: savedId, duplicatePrevented: false, deliveryStatus: 'Opted Out', providerResponse: reason };
    }

    // 3. Official Meta WhatsApp Business Platform Cloud API Dispatch (Server-Side Only)
    const apiEnv = getApiEnvStatus();
    let deliveryStatus: 'Accepted by Meta API' | 'Pending Meta Configuration' | 'Failed' =
      'Pending Meta Configuration';
    let providerResponse = '';
    let apiMessageId: string | null = null;

    const templateName = getTemplateNameForEvent(settings, params.eventType);
    const useTemplatePayload = settings.message_mode !== 'text';

    if (!apiEnv.readyForLiveSend) {
      deliveryStatus = 'Pending Meta Configuration';
      providerResponse =
        `Live delivery not attempted — missing server credentials (${apiEnv.missingCredentials.join(', ')}). ` +
        `Official number ${officialDisplay} also requires Meta Business verification, number registration, and approved template "${templateName}".`;
    } else {
      const locationStr =
        [geo.village, geo.mandal, geo.district, geo.state].filter(Boolean).join(', ') || 'India';
      const payload = useTemplatePayload
        ? {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: phoneE164,
            type: 'template',
            template: {
              name: templateName,
              language: { code: settings.template_language || 'en' },
              components: [
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: params.applicantName.slice(0, 60) },
                    { type: 'text', text: params.applicationId.slice(0, 60) },
                    { type: 'text', text: cleanStatus.slice(0, 60) },
                    { type: 'text', text: locationStr.slice(0, 80) },
                    { type: 'text', text: officialDisplay }
                  ]
                }
              ]
            }
          }
        : {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: phoneE164,
            type: 'text',
            text: { preview_url: false, body: preview }
          };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const resp = await fetch(
          `https://graph.facebook.com/${apiEnv.apiVersion}/${apiEnv.phoneId}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiEnv.token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          }
        );

        const bodyText = await resp.text();
        let parsed: any = null;
        try {
          parsed = JSON.parse(bodyText);
        } catch {
          parsed = null;
        }

        if (resp.ok) {
          deliveryStatus = 'Accepted by Meta API';
          apiMessageId = parsed?.messages?.[0]?.id || null;
          providerResponse = apiMessageId
            ? `Meta Cloud API accepted template "${templateName}" (Message ID: ${apiMessageId}). Awaiting delivery webhook receipt.`
            : `Meta Cloud API accepted request (HTTP ${resp.status}).`;
        } else {
          deliveryStatus = 'Failed';
          const errMsg = parsed?.error?.message || bodyText.slice(0, 260) || `HTTP ${resp.status}`;
          providerResponse = `WhatsApp Cloud API HTTP ${resp.status}: ${errMsg}`;
        }
      } catch (err) {
        deliveryStatus = 'Failed';
        providerResponse =
          err instanceof Error ? `WhatsApp API request error: ${err.message}` : 'WhatsApp API network error';
      } finally {
        clearTimeout(timeout);
      }
    }

    const savedId = upsertOrInsertLog({
      retryLogId: params.retryLogId,
      logId,
      applicationId: params.applicationId,
      applicantName: params.applicantName,
      recipientPhone: phoneE164,
      eventType: params.eventType,
      statusLabel: cleanStatus,
      geo,
      deliveryStatus,
      apiMessageId,
      providerResponse,
      preview,
      triggeredBy: params.triggeredBy,
      dedupeKey,
      now
    });

    return {
      id: savedId,
      duplicatePrevented: false,
      deliveryStatus,
      apiMessageId,
      providerResponse,
      templateUsed: useTemplatePayload ? templateName : null
    };
  }

  // =========================================================================
  // 1. PUBLIC NON-SENSITIVE CONFIG (Official Number & Meta Config Readiness)
  // =========================================================================
  app.get('/api/whatsapp/public-config', (_req, res) => {
    const settings = getSettings();
    const apiEnv = getApiEnvStatus();
    const officialDigits = settings.official_number || DEFAULT_OFFICIAL_WA_DIGITS;
    return res.json({
      officialWaDigits: officialDigits,
      officialDisplayNumber: formatOfficialDisplay(officialDigits),
      automationEnabled: settings.automation_enabled === 1,
      apiConfigured: apiEnv.readyForLiveSend,
      verificationStatus: apiEnv.verificationStatus,
      missingCredentialsCount: apiEnv.missingCredentials.length,
      messageMode: settings.message_mode || 'template',
      triggers: {
        registrationReceived: settings.enable_registration_received === 1,
        applicationIdGenerated: settings.enable_application_id_generated === 1,
        approval: settings.enable_approval === 1,
        rejection: settings.enable_rejection === 1,
        applicationStatus: settings.enable_application_status === 1
      }
    });
  });

  // =========================================================================
  // 2. REGISTRATION RECEIVED & APPLICATION ID GENERATED (Consent-Gated + Deduplicated)
  // =========================================================================
  app.post('/api/whatsapp/registrations/notify', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`wa_reg:${ip}`, 25, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    }

    const {
      applicationId,
      applicantName,
      whatsapp,
      mobile,
      categoryLabel,
      state,
      district,
      mandal,
      village,
      consent
    } = req.body || {};

    const cleanAppId = cleanGeoText(applicationId, '');
    const cleanName = cleanGeoText(applicantName, '');
    const phoneE164 = normalizeIndianWhatsAppDigits(whatsapp || mobile);

    if (!cleanAppId || !cleanName || !phoneE164) {
      return res.status(400).json({
        error: 'Application ID, Applicant Name, and a valid 10-digit WhatsApp number are required.'
      });
    }

    const optedIn = Boolean(consent?.optedIn);
    const now = new Date().toISOString();
    const geoState = cleanGeoText(state, 'Andhra Pradesh');
    const geoDistrict = cleanGeoText(district, '');
    const geoMandal = cleanGeoText(mandal, '');
    const geoVillage = cleanGeoText(village, '');

    const existingConsent = db
      .prepare('SELECT consent_granted, revoked_at FROM kota_whatsapp_consent WHERE phone_e164 = ?')
      .get(phoneE164) as { consent_granted: number; revoked_at: string | null } | undefined;

    if (optedIn) {
      db.prepare(
        `INSERT INTO kota_whatsapp_consent (
          phone_e164, consent_granted, allow_registration_alerts, allow_id_alerts,
          allow_approval_rejection_alerts, allow_status_alerts,
          state, district, mandal, village, consent_source, consent_timestamp, revoked_at, updated_at
        ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 'registration_form', ?, NULL, ?)
        ON CONFLICT(phone_e164) DO UPDATE SET
          consent_granted = 1,
          allow_registration_alerts = excluded.allow_registration_alerts,
          allow_id_alerts = excluded.allow_id_alerts,
          allow_approval_rejection_alerts = excluded.allow_approval_rejection_alerts,
          allow_status_alerts = excluded.allow_status_alerts,
          state = excluded.state,
          district = excluded.district,
          mandal = excluded.mandal,
          village = excluded.village,
          consent_source = 'registration_form',
          consent_timestamp = excluded.consent_timestamp,
          revoked_at = NULL,
          updated_at = excluded.updated_at`
      ).run(
        phoneE164,
        consent?.allowRegistrationAlerts !== false ? 1 : 0,
        consent?.allowIdAlerts !== false ? 1 : 0,
        consent?.allowApprovalRejectionAlerts !== false ? 1 : 0,
        consent?.allowStatusAlerts !== false ? 1 : 0,
        geoState,
        geoDistrict,
        geoMandal,
        geoVillage,
        now,
        now
      );
    } else if (!existingConsent) {
      db.prepare(
        `INSERT OR IGNORE INTO kota_whatsapp_consent (
          phone_e164, consent_granted, allow_registration_alerts, allow_id_alerts,
          allow_approval_rejection_alerts, allow_status_alerts,
          state, district, mandal, village, consent_source, consent_timestamp, revoked_at, updated_at
        ) VALUES (?, 0, 0, 0, 0, 0, ?, ?, ?, ?, 'registration_declined', ?, ?, ?)`
      ).run(phoneE164, geoState, geoDistrict, geoMandal, geoVillage, now, now, now);
    }

    if (!optedIn) {
      return res.json({
        optedIn: false,
        results: [],
        message: 'User did not opt in to WhatsApp notifications. Privacy preference respected.'
      });
    }

    const regResult = await sendOfficialWhatsAppMessage({
      applicationId: cleanAppId,
      applicantName: cleanName,
      recipientPhoneRaw: phoneE164,
      eventType: 'REGISTRATION_RECEIVED',
      statusLabel: 'Registration Received',
      categoryLabel: cleanGeoText(categoryLabel, ''),
      state: geoState,
      district: geoDistrict,
      mandal: geoMandal,
      village: geoVillage,
      triggeredBy: 'Registration Form Auto-Trigger'
    });

    const idResult = await sendOfficialWhatsAppMessage({
      applicationId: cleanAppId,
      applicantName: cleanName,
      recipientPhoneRaw: phoneE164,
      eventType: 'APPLICATION_ID_GENERATED',
      statusLabel: `Application ID ${cleanAppId} Generated`,
      categoryLabel: cleanGeoText(categoryLabel, ''),
      state: geoState,
      district: geoDistrict,
      mandal: geoMandal,
      village: geoVillage,
      triggeredBy: 'Registration Form Auto-Trigger'
    });

    return res.status(201).json({
      optedIn: true,
      results: [
        { eventType: 'REGISTRATION_RECEIVED', ...regResult },
        { eventType: 'APPLICATION_ID_GENERATED', ...idResult }
      ]
    });
  });

  // =========================================================================
  // 3. USER CONSENT & PRIVACY CONTROLS (Self-Service)
  // =========================================================================
  app.get('/api/whatsapp/privacy/preferences', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`wa_priv_get:${ip}`, 30, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait before checking again.' });
    }
    const phoneE164 = normalizeIndianWhatsAppDigits(req.query.phone);
    if (!phoneE164) {
      return res.status(400).json({ error: 'Valid 10-digit WhatsApp number is required.' });
    }

    const row = db
      .prepare(
        `SELECT consent_granted, allow_registration_alerts, allow_id_alerts,
                allow_approval_rejection_alerts, allow_status_alerts, updated_at
         FROM kota_whatsapp_consent WHERE phone_e164 = ?`
      )
      .get(phoneE164) as any;

    if (!row) {
      return res.json({
        found: false,
        maskedPhone: maskPhoneForDisplay(phoneE164),
        consentGranted: false,
        allowRegistrationAlerts: true,
        allowIdAlerts: true,
        allowApprovalRejectionAlerts: true,
        allowStatusAlerts: true,
        updatedAt: null
      });
    }

    return res.json({
      found: true,
      maskedPhone: maskPhoneForDisplay(phoneE164),
      consentGranted: row.consent_granted === 1,
      allowRegistrationAlerts: row.allow_registration_alerts === 1,
      allowIdAlerts: row.allow_id_alerts === 1,
      allowApprovalRejectionAlerts: row.allow_approval_rejection_alerts === 1,
      allowStatusAlerts: row.allow_status_alerts === 1,
      updatedAt: row.updated_at
    });
  });

  app.post('/api/whatsapp/privacy/preferences', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`wa_priv_post:${ip}`, 20, 10 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many privacy update attempts. Please try again shortly.' });
    }

    const {
      phone,
      consentGranted,
      allowRegistrationAlerts,
      allowIdAlerts,
      allowApprovalRejectionAlerts,
      allowStatusAlerts,
      anonymizeLogs,
      state,
      district,
      mandal,
      village
    } = req.body || {};

    const phoneE164 = normalizeIndianWhatsAppDigits(phone);
    if (!phoneE164) {
      return res.status(400).json({ error: 'Valid 10-digit WhatsApp number is required.' });
    }

    const now = new Date().toISOString();
    const granted = Boolean(consentGranted);

    db.prepare(
      `INSERT INTO kota_whatsapp_consent (
        phone_e164, consent_granted, allow_registration_alerts, allow_id_alerts,
        allow_approval_rejection_alerts, allow_status_alerts,
        state, district, mandal, village, consent_source, consent_timestamp, revoked_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'privacy_center', ?, ?, ?)
      ON CONFLICT(phone_e164) DO UPDATE SET
        consent_granted = excluded.consent_granted,
        allow_registration_alerts = excluded.allow_registration_alerts,
        allow_id_alerts = excluded.allow_id_alerts,
        allow_approval_rejection_alerts = excluded.allow_approval_rejection_alerts,
        allow_status_alerts = excluded.allow_status_alerts,
        state = COALESCE(NULLIF(excluded.state, ''), kota_whatsapp_consent.state),
        district = COALESCE(NULLIF(excluded.district, ''), kota_whatsapp_consent.district),
        mandal = COALESCE(NULLIF(excluded.mandal, ''), kota_whatsapp_consent.mandal),
        village = COALESCE(NULLIF(excluded.village, ''), kota_whatsapp_consent.village),
        consent_source = 'privacy_center',
        revoked_at = CASE WHEN excluded.consent_granted = 0 THEN excluded.updated_at ELSE NULL END,
        updated_at = excluded.updated_at`
    ).run(
      phoneE164,
      granted ? 1 : 0,
      allowRegistrationAlerts !== false ? 1 : 0,
      allowIdAlerts !== false ? 1 : 0,
      allowApprovalRejectionAlerts !== false ? 1 : 0,
      allowStatusAlerts !== false ? 1 : 0,
      cleanGeoText(state, ''),
      cleanGeoText(district, ''),
      cleanGeoText(mandal, ''),
      cleanGeoText(village, ''),
      now,
      granted ? null : now,
      now
    );

    let anonymizedCount = 0;
    if (anonymizeLogs === true) {
      const masked = maskPhoneForDisplay(phoneE164);
      const result = db
        .prepare(
          `UPDATE kota_whatsapp_logs
           SET recipient_phone = ?, updated_at = ?
           WHERE recipient_phone = ?`
        )
        .run(masked, now, phoneE164);
      anonymizedCount = Number(result.changes || 0);
    }

    return res.json({
      saved: true,
      maskedPhone: maskPhoneForDisplay(phoneE164),
      consentGranted: granted,
      anonymizedCount,
      updatedAt: now
    });
  });

  // =========================================================================
  // 4. OFFICIAL META WHATSAPP BUSINESS PLATFORM WEBHOOK
  // =========================================================================
  app.get('/api/whatsapp/webhook', (req, res) => {
    const mode = String(req.query['hub.mode'] || '');
    const token = String(req.query['hub.verify_token'] || '');
    const challenge = String(req.query['hub.challenge'] || '');
    const verifyToken = String(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim();

    if (verifyToken && mode === 'subscribe' && token === verifyToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ error: 'Webhook verification failed.' });
  });

  app.post('/api/whatsapp/webhook', (req, res) => {
    const appSecret = String(process.env.WHATSAPP_APP_SECRET || '').trim();
    if (!appSecret) {
      return res.status(403).json({
        error: 'Webhook rejected: WHATSAPP_APP_SECRET is not configured for signature verification.'
      });
    }
    const sigHeader = String(req.headers['x-hub-signature-256'] || '');
    const rawPayload =
      Buffer.isBuffer((req as any).rawBody)
        ? (req as any).rawBody
        : Buffer.from(JSON.stringify(req.body || {}), 'utf8');
    const expected =
      'sha256=' + crypto.createHmac('sha256', appSecret).update(rawPayload).digest('hex');
    const sigBuf = Buffer.from(sigHeader);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(403).json({ error: 'Invalid webhook signature.' });
    }

    const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
    const now = new Date().toISOString();
    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const ch of changes) {
        const statuses = Array.isArray(ch?.value?.statuses) ? ch.value.statuses : [];
        for (const st of statuses) {
          const msgId = String(st?.id || '').trim();
          const stName = String(st?.status || '').trim().toLowerCase();
          if (msgId && stName) {
            const nextStatus =
              stName === 'failed'
                ? 'Failed'
                : stName === 'read'
                ? 'Read'
                : stName === 'delivered'
                ? 'Delivered'
                : stName === 'sent'
                ? 'Sent'
                : 'Accepted by Meta API';
            const errTitle = st?.errors?.[0]?.title || st?.errors?.[0]?.message || '';
            const detail = errTitle
              ? `Webhook receipt: ${stName} — ${errTitle} (${now})`
              : `Webhook delivery receipt: ${stName} (${now})`;

            db.prepare(
              `UPDATE kota_whatsapp_logs
               SET delivery_status = ?, provider_response = ?, updated_at = ?
               WHERE api_message_id = ?`
            ).run(nextStatus, detail, now, msgId);
          }
        }
      }
    }
    return res.status(200).json({ received: true });
  });

  // =========================================================================
  // 5. ROLE-SCOPED ADMIN DASHBOARD (Main Admin, State Admin, District Admin)
  // =========================================================================
  app.get('/api/whatsapp/admin/dashboard', (req, res) => {
    const admin = requireWhatsAppAdmin(req, res);
    if (!admin) return;
    if (!hasWhatsAppPermission(admin, res, 'canViewRegionalWhatsApp', req)) return;

    const settings = getSettings();
    const apiEnv = getApiEnvStatus();

    const requestedState = cleanGeoText(req.query.state, '');
    const requestedDistrict = cleanGeoText(req.query.district, '');
    const mandalFilter = cleanGeoText(req.query.mandal, '');
    const villageFilter = cleanGeoText(req.query.village, '');
    const eventFilter = cleanGeoText(req.query.eventType, '');
    const statusFilter = cleanGeoText(req.query.deliveryStatus, '');

    // Reject explicit cross-jurisdiction queries by State/District Admins
    if (admin.role === 'state_admin') {
      if (
        requestedState &&
        requestedState !== 'all' &&
        normalizeCompare(requestedState) !== normalizeCompare(admin.assigned_state)
      ) {
        addAuditLog(
          admin.display_name,
          `BLOCKED CROSS-STATE WHATSAPP READ: requested "${requestedState}"`
        );
        return res.status(403).json({
          error: `Forbidden: State Admin can only access WhatsApp notifications for ${admin.assigned_state}.`
        });
      }
    } else if (admin.role === 'district_admin') {
      if (
        (requestedState &&
          requestedState !== 'all' &&
          normalizeCompare(requestedState) !== normalizeCompare(admin.assigned_state)) ||
        (requestedDistrict &&
          requestedDistrict !== 'all' &&
          normalizeCompare(requestedDistrict) !== normalizeCompare(admin.assigned_district))
      ) {
        addAuditLog(
          admin.display_name,
          `BLOCKED CROSS-DISTRICT WHATSAPP READ: requested "${requestedDistrict}, ${requestedState}"`
        );
        return res.status(403).json({
          error: `Forbidden: District Admin can only access WhatsApp notifications for ${admin.assigned_district}, ${admin.assigned_state}.`
        });
      }
    }

    const logClauses: string[] = [];
    const logParams: string[] = [];

    const scopeClauses: string[] = [];
    const scopeParams: string[] = [];

    if (admin.role === 'state_admin' && admin.assigned_state) {
      scopeClauses.push('LOWER(state) = LOWER(?)');
      scopeParams.push(admin.assigned_state);
      logClauses.push('LOWER(state) = LOWER(?)');
      logParams.push(admin.assigned_state);
    } else if (admin.role === 'district_admin' && admin.assigned_state && admin.assigned_district) {
      scopeClauses.push('LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)');
      scopeParams.push(admin.assigned_state, admin.assigned_district);
      logClauses.push('LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)');
      logParams.push(admin.assigned_state, admin.assigned_district);
    } else {
      if (requestedState && requestedState !== 'all') {
        logClauses.push('LOWER(state) = LOWER(?)');
        logParams.push(requestedState);
      }
    }

    if (admin.role !== 'district_admin' && requestedDistrict && requestedDistrict !== 'all') {
      logClauses.push('LOWER(district) = LOWER(?)');
      logParams.push(requestedDistrict);
    }
    if (mandalFilter && mandalFilter !== 'all') {
      logClauses.push('LOWER(mandal) = LOWER(?)');
      logParams.push(mandalFilter);
    }
    if (villageFilter && villageFilter !== 'all') {
      logClauses.push('LOWER(village) = LOWER(?)');
      logParams.push(villageFilter);
    }
    if (eventFilter && eventFilter !== 'all') {
      logClauses.push('event_type = ?');
      logParams.push(eventFilter);
    }
    if (statusFilter && statusFilter !== 'all') {
      logClauses.push('delivery_status = ?');
      logParams.push(statusFilter);
    }

    const logsWhereSql = logClauses.length > 0 ? `WHERE ${logClauses.join(' AND ')}` : '';
    const scopeWhereSql = scopeClauses.length > 0 ? `WHERE ${scopeClauses.join(' AND ')}` : '';

    const logs = db
      .prepare(`SELECT * FROM kota_whatsapp_logs ${logsWhereSql} ORDER BY created_at DESC LIMIT 200`)
      .all(...logParams) as any[];

    const geoBreakdown = db
      .prepare(
        `SELECT state, district, mandal, village,
                COUNT(*) as total_count,
                SUM(CASE WHEN delivery_status IN ('Accepted by Meta API', 'Sent', 'Delivered', 'Read', 'Dispatched') THEN 1 ELSE 0 END) as dispatched_count,
                SUM(CASE WHEN delivery_status IN ('Pending Meta Configuration', 'Provider Config Required') THEN 1 ELSE 0 END) as config_required_count,
                SUM(CASE WHEN delivery_status = 'Blocked by Admin' THEN 1 ELSE 0 END) as blocked_count,
                SUM(CASE WHEN delivery_status = 'Opted Out' THEN 1 ELSE 0 END) as opted_out_count,
                SUM(CASE WHEN delivery_status = 'Failed' THEN 1 ELSE 0 END) as failed_count
         FROM kota_whatsapp_logs
         ${scopeWhereSql}
         GROUP BY state, district, mandal, village
         ORDER BY total_count DESC, state ASC`
      )
      .all(...scopeParams);

    const geoRules = db
      .prepare(`SELECT * FROM kota_whatsapp_geo_rules ${scopeWhereSql} ORDER BY updated_at DESC`)
      .all(...scopeParams);

    const consentStats = db
      .prepare(
        `SELECT COUNT(*) as total_records,
                SUM(CASE WHEN consent_granted = 1 THEN 1 ELSE 0 END) as opted_in_count,
                SUM(CASE WHEN consent_granted = 0 THEN 1 ELSE 0 END) as opted_out_count
         FROM kota_whatsapp_consent
         ${scopeWhereSql}`
      )
      .get(...scopeParams);

    return res.json({
      adminScope: {
        role: admin.role,
        displayName: admin.display_name,
        username: admin.username || null,
        assignedState: admin.assigned_state || null,
        assignedDistrict: admin.assigned_district || null,
        canEditGlobalSettings: admin.role === 'main_admin',
        permissions: parseWhatsAppPermissions(admin)
      },
      settings: {
        automationEnabled: settings.automation_enabled === 1,
        officialWaDigits: settings.official_number || DEFAULT_OFFICIAL_WA_DIGITS,
        officialDisplayNumber: formatOfficialDisplay(
          settings.official_number || DEFAULT_OFFICIAL_WA_DIGITS
        ),
        enableRegistrationReceived: settings.enable_registration_received === 1,
        enableApplicationIdGenerated: settings.enable_application_id_generated === 1,
        enableApproval: settings.enable_approval === 1,
        enableRejection: settings.enable_rejection === 1,
        enableApplicationStatus: settings.enable_application_status === 1,
        messageMode: settings.message_mode || 'template',
        templateLanguage: settings.template_language || 'en',
        templates: {
          registrationReceived: settings.template_registration_received,
          applicationIdGenerated: settings.template_application_id,
          approval: settings.template_approval,
          rejection: settings.template_rejection,
          applicationStatus: settings.template_status_update
        },
        updatedBy: settings.updated_by,
        updatedAt: settings.updated_at
      },
      apiStatus: {
        configured: apiEnv.readyForLiveSend,
        readyForLiveSend: apiEnv.readyForLiveSend,
        apiVersion: apiEnv.apiVersion,
        hasCloudToken: apiEnv.hasCloudToken,
        hasPhoneNumberId: apiEnv.hasPhoneNumberId,
        hasBusinessAccountId: apiEnv.hasBusinessAccountId,
        hasWebhookVerifyToken: apiEnv.hasWebhookVerifyToken,
        hasAppSecret: apiEnv.hasAppSecret,
        missingCredentials: apiEnv.missingCredentials,
        verificationStatus: apiEnv.verificationStatus,
        verificationNote: apiEnv.verificationNote
      },
      consentStats,
      geoRules,
      geoBreakdown,
      logs: logs.map((l) => ({
        ...l,
        recipient_phone:
          admin.role === 'main_admin' ? l.recipient_phone : maskPhoneForDisplay(l.recipient_phone),
        maskedPhone: maskPhoneForDisplay(l.recipient_phone)
      }))
    });
  });

  // =========================================================================
  // 6. GLOBAL NOTIFICATION SETTINGS (Strictly Main Admin Only)
  // =========================================================================
  app.put('/api/whatsapp/admin/settings', (req, res) => {
    const admin = requireMainAdmin(req, res);
    if (!admin) return;

    const current = getSettings();
    const b = req.body || {};
    const now = new Date().toISOString();

    const nextMode =
      b.messageMode === 'template' ? 'template' : b.messageMode === 'text' ? 'text' : current.message_mode;
    const nextLang = cleanGeoText(b.templateLanguage, current.template_language || 'en').slice(0, 12);

    db.prepare(
      `UPDATE kota_whatsapp_settings
       SET automation_enabled = ?,
           enable_registration_received = ?,
           enable_application_id_generated = ?,
           enable_approval = ?,
           enable_rejection = ?,
           enable_application_status = ?,
           message_mode = ?,
           template_language = ?,
           template_registration_received = ?,
           template_application_id = ?,
           template_approval = ?,
           template_rejection = ?,
           template_status_update = ?,
           updated_by = ?,
           updated_at = ?
       WHERE id = 'primary'`
    ).run(
      typeof b.automationEnabled === 'boolean' ? (b.automationEnabled ? 1 : 0) : current.automation_enabled,
      typeof b.enableRegistrationReceived === 'boolean'
        ? b.enableRegistrationReceived
          ? 1
          : 0
        : current.enable_registration_received,
      typeof b.enableApplicationIdGenerated === 'boolean'
        ? b.enableApplicationIdGenerated
          ? 1
          : 0
        : current.enable_application_id_generated,
      typeof b.enableApproval === 'boolean' ? (b.enableApproval ? 1 : 0) : current.enable_approval,
      typeof b.enableRejection === 'boolean' ? (b.enableRejection ? 1 : 0) : current.enable_rejection,
      typeof b.enableApplicationStatus === 'boolean'
        ? b.enableApplicationStatus
          ? 1
          : 0
        : current.enable_application_status,
      nextMode,
      nextLang,
      cleanGeoText(b.templates?.registrationReceived, current.template_registration_received),
      cleanGeoText(b.templates?.applicationIdGenerated, current.template_application_id),
      cleanGeoText(b.templates?.approval, current.template_approval),
      cleanGeoText(b.templates?.rejection, current.template_rejection),
      cleanGeoText(b.templates?.applicationStatus, current.template_status_update),
      admin.display_name,
      now
    );

    addAuditLog(admin.display_name, 'Updated KOTA GROUP WhatsApp Notification Control settings');
    return res.json({ updated: true, updatedAt: now });
  });

  // =========================================================================
  // 7. GEOGRAPHICAL RULES (Main Admin = Global; State/District Admin = Own Scope + Permission)
  // =========================================================================
  app.put('/api/whatsapp/admin/geo-rule', (req, res) => {
    const admin = requireWhatsAppAdmin(req, res);
    if (!admin) return;
    if (!hasWhatsAppPermission(admin, res, 'canManageGeoRules', req)) return;

    const { level, state, district, mandal, village, notificationsEnabled, customNote } = req.body || {};
    if (!['state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Level must be state, district, mandal, or village.' });
    }
    const cleanState = cleanGeoText(state, '');
    const cleanDistrict = cleanGeoText(district, '');
    const cleanMandal = cleanGeoText(mandal, '');
    const cleanVillage = cleanGeoText(village, '');

    if (!cleanState) {
      return res.status(400).json({ error: 'State is required.' });
    }
    if ((level === 'district' || level === 'mandal' || level === 'village') && !cleanDistrict) {
      return res.status(400).json({ error: 'District is required for this level.' });
    }
    if ((level === 'mandal' || level === 'village') && !cleanMandal) {
      return res.status(400).json({ error: 'Mandal / Taluka is required for this level.' });
    }
    if (level === 'village' && !cleanVillage) {
      return res.status(400).json({ error: 'Village is required for village-level rules.' });
    }

    if (admin.role === 'district_admin' && level === 'state') {
      addAuditLog(admin.display_name, `BLOCKED STATE-LEVEL GEO RULE BY DISTRICT ADMIN (${cleanState})`);
      return res.status(403).json({
        error: 'Forbidden: District Admins cannot modify State-level WhatsApp rules.'
      });
    }

    if (!isAdminAuthorizedForGeo(admin, cleanState, level === 'state' ? '' : cleanDistrict)) {
      addAuditLog(
        admin.display_name,
        `BLOCKED OUT-OF-JURISDICTION GEO RULE ATTEMPT: ${cleanState} / ${cleanDistrict}`
      );
      return res.status(403).json({
        error: 'Forbidden: You can only manage WhatsApp notification rules inside your authorized State/District.'
      });
    }

    const geoKey = buildGeoKey(level, cleanState, cleanDistrict, cleanMandal, cleanVillage);
    const now = new Date().toISOString();
    const enabled = notificationsEnabled !== false ? 1 : 0;

    db.prepare(
      `INSERT INTO kota_whatsapp_geo_rules (
        geo_key, level, state, district, mandal, village, notifications_enabled, custom_note, updated_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(geo_key) DO UPDATE SET
        notifications_enabled = excluded.notifications_enabled,
        custom_note = excluded.custom_note,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at`
    ).run(
      geoKey,
      level,
      cleanState,
      cleanDistrict,
      cleanMandal,
      cleanVillage,
      enabled,
      cleanGeoText(customNote, ''),
      admin.display_name,
      now
    );

    addAuditLog(
      admin.display_name,
      `Set WhatsApp notifications=${enabled ? 'ENABLED' : 'PAUSED'} for ${geoKey}`
    );

    return res.json({ saved: true, geoKey, notificationsEnabled: enabled === 1 });
  });

  // =========================================================================
  // 8. STATUS DISPATCH, RETRY & REGIONAL BROADCAST (Scoped & Permission-Checked)
  // =========================================================================
  app.post('/api/whatsapp/admin/dispatch-status', async (req, res) => {
    const admin = requireWhatsAppAdmin(req, res);
    if (!admin) return;
    if (!hasWhatsAppPermission(admin, res, 'canDispatchRegionalAlerts', req)) return;

    const {
      applicationId,
      applicantName,
      whatsapp,
      mobile,
      eventType,
      statusLabel,
      categoryLabel,
      state,
      district,
      mandal,
      village,
      note,
      assumeConsentIfMissing
    } = req.body || {};

    const validEvents: WhatsAppEventType[] = [
      'REGISTRATION_RECEIVED',
      'APPLICATION_ID_GENERATED',
      'APPROVAL',
      'REJECTION',
      'APPLICATION_STATUS'
    ];
    if (!validEvents.includes(eventType)) {
      return res.status(400).json({ error: 'Invalid WhatsApp notification event type.' });
    }

    const cleanAppId = cleanGeoText(applicationId, '');
    const cleanName = cleanGeoText(applicantName, 'Member');
    const phoneE164 = normalizeIndianWhatsAppDigits(whatsapp || mobile);
    const resolvedState = cleanGeoText(state, 'Andhra Pradesh');
    const resolvedDistrict = cleanGeoText(district, '');
    const resolvedMandal = cleanGeoText(mandal, '');
    const resolvedVillage = cleanGeoText(village, '');

    if (!cleanAppId || !phoneE164) {
      return res.status(400).json({
        error: 'Application ID and a valid 10-digit WhatsApp number are required.'
      });
    }

    if (!isAdminAuthorizedForGeo(admin, resolvedState, resolvedDistrict)) {
      addAuditLog(
        admin.display_name,
        `BLOCKED OUT-OF-JURISDICTION WHATSAPP DISPATCH for ${cleanAppId} (${resolvedDistrict}, ${resolvedState})`
      );
      return res.status(403).json({
        error: 'Forbidden: You can only send notifications for applicants within your authorized State/District.'
      });
    }

    // Never override an explicit user revocation (revoked_at IS NOT NULL)
    const existingConsent = db
      .prepare('SELECT consent_granted, revoked_at FROM kota_whatsapp_consent WHERE phone_e164 = ?')
      .get(phoneE164) as { consent_granted: number; revoked_at: string | null } | undefined;

    if (!existingConsent && assumeConsentIfMissing === true) {
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO kota_whatsapp_consent (
          phone_e164, consent_granted, allow_registration_alerts, allow_id_alerts,
          allow_approval_rejection_alerts, allow_status_alerts,
          state, district, mandal, village, consent_source, consent_timestamp, revoked_at, updated_at
        ) VALUES (?, 1, 1, 1, 1, 1, ?, ?, ?, ?, 'application_record', ?, NULL, ?)`
      ).run(phoneE164, resolvedState, resolvedDistrict, resolvedMandal, resolvedVillage, now, now);
    }

    const result = await sendOfficialWhatsAppMessage({
      applicationId: cleanAppId,
      applicantName: cleanName,
      recipientPhoneRaw: phoneE164,
      eventType,
      statusLabel: cleanGeoText(statusLabel, eventType),
      categoryLabel: cleanGeoText(categoryLabel, ''),
      state: resolvedState,
      district: resolvedDistrict,
      mandal: resolvedMandal,
      village: resolvedVillage,
      note: cleanGeoText(note, ''),
      triggeredBy: admin.display_name
    });

    addAuditLog(
      admin.display_name,
      `WhatsApp ${eventType} for ${cleanAppId} -> ${result.deliveryStatus}${
        result.duplicatePrevented ? ' (Duplicate Prevented)' : ''
      }`
    );

    return res.json(result);
  });

  app.post('/api/whatsapp/admin/retry/:logId', async (req, res) => {
    const admin = requireWhatsAppAdmin(req, res);
    if (!admin) return;
    if (!hasWhatsAppPermission(admin, res, 'canRetryWhatsAppLogs', req)) return;

    const existing = db
      .prepare('SELECT * FROM kota_whatsapp_logs WHERE id = ?')
      .get(req.params.logId) as any;
    if (!existing) {
      return res.status(404).json({ error: 'WhatsApp notification log not found.' });
    }

    if (!isAdminAuthorizedForGeo(admin, existing.state, existing.district)) {
      addAuditLog(
        admin.display_name,
        `BLOCKED OUT-OF-JURISDICTION RETRY ATTEMPT on ${existing.id}`
      );
      return res.status(403).json({
        error: 'Forbidden: You cannot retry notification logs outside your authorized State/District.'
      });
    }

    if (
      ['Accepted by Meta API', 'Sent', 'Delivered', 'Read', 'Dispatched'].includes(
        existing.delivery_status
      )
    ) {
      return res.json({
        id: existing.id,
        duplicatePrevented: true,
        deliveryStatus: existing.delivery_status,
        apiMessageId: existing.api_message_id,
        providerResponse: 'Duplicate retry blocked: this notification has already been handed off to Meta Cloud API.'
      });
    }

    if (existing.delivery_status === 'Opted Out') {
      return res.status(409).json({
        error: 'Cannot retry: recipient has opted out of WhatsApp notifications.'
      });
    }

    const result = await sendOfficialWhatsAppMessage({
      applicationId: existing.application_id,
      applicantName: existing.applicant_name,
      recipientPhoneRaw: existing.recipient_phone,
      eventType: existing.event_type as WhatsAppEventType,
      statusLabel: existing.status_label,
      state: existing.state,
      district: existing.district,
      mandal: existing.mandal,
      village: existing.village,
      triggeredBy: `${admin.display_name} (Retry #${Number(existing.attempts || 1) + 1})`,
      retryLogId: existing.id
    });

    return res.json(result);
  });

  const handleGeoBroadcast = async (req: express.Request, res: express.Response) => {
    const admin = requireWhatsAppAdmin(req, res);
    if (!admin) return;
    if (!hasWhatsAppPermission(admin, res, 'canSendRegionalBroadcast', req)) return;

    const { state, district, mandal, village, statusLabel, note } = req.body || {};
    const cleanState = cleanGeoText(state, '');
    const cleanDistrict = cleanGeoText(district, '');
    const cleanMandal = cleanGeoText(mandal, '');
    const cleanVillage = cleanGeoText(village, '');
    const cleanStatus = cleanGeoText(statusLabel, 'Official Geographical Update');

    if (!cleanState) {
      return res.status(400).json({ error: 'Select at least a State / UT for geographical dispatch.' });
    }

    if (!isAdminAuthorizedForGeo(admin, cleanState, cleanDistrict)) {
      addAuditLog(
        admin.display_name,
        `BLOCKED OUT-OF-JURISDICTION BROADCAST ATTEMPT (${cleanDistrict || 'ALL'}, ${cleanState})`
      );
      return res.status(403).json({
        error: 'Forbidden: You can only send regional updates inside your authorized State/District.'
      });
    }

    const clauses = ['consent_granted = 1', 'allow_status_alerts = 1', 'LOWER(state) = LOWER(?)'];
    const params: string[] = [cleanState];
    if (cleanDistrict) {
      clauses.push('LOWER(district) = LOWER(?)');
      params.push(cleanDistrict);
    }
    if (cleanMandal) {
      clauses.push('LOWER(mandal) = LOWER(?)');
      params.push(cleanMandal);
    }
    if (cleanVillage) {
      clauses.push('LOWER(village) = LOWER(?)');
      params.push(cleanVillage);
    }

    const recipients = db
      .prepare(`SELECT * FROM kota_whatsapp_consent WHERE ${clauses.join(' AND ')} LIMIT 100`)
      .all(...params) as any[];

    const results = [];
    let skippedDuplicates = 0;
    for (const r of recipients) {
      const resItem = await sendOfficialWhatsAppMessage({
        applicationId: `GEO-${cleanState.slice(0, 3).toUpperCase()}`,
        applicantName: 'Kota Group Member',
        recipientPhoneRaw: r.phone_e164,
        eventType: 'APPLICATION_STATUS',
        statusLabel: cleanStatus,
        state: r.state || cleanState,
        district: r.district || cleanDistrict,
        mandal: r.mandal || cleanMandal,
        village: r.village || cleanVillage,
        note: cleanGeoText(note, ''),
        triggeredBy: `${admin.display_name} (Geo Broadcast)`
      });
      if (resItem?.duplicatePrevented) {
        skippedDuplicates += 1;
      }
      results.push(resItem);
    }

    addAuditLog(
      admin.display_name,
      `Geo WhatsApp dispatch (${cleanState}/${cleanDistrict || 'ALL'}/${cleanMandal || 'ALL'}/${cleanVillage || 'ALL'}) to ${recipients.length} consented recipients`
    );

    return res.json({
      targetedCount: recipients.length,
      matchedRecipients: recipients.length,
      skippedDuplicates,
      results
    });
  };

  app.post('/api/whatsapp/admin/broadcast-geo', handleGeoBroadcast);
  app.post('/api/whatsapp/admin/geo-broadcast', handleGeoBroadcast);
}
