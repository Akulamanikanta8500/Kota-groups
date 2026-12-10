import type express from 'express';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Resend } from 'resend';

export type SecurityAlertEventType =
  | 'UNAUTHORIZED_LOGIN_ATTEMPT'
  | 'REPEATED_FAILED_LOGIN'
  | 'ACCOUNT_LOCKOUT'
  | 'SUSPICIOUS_ACCOUNT_ACTIVITY'
  | 'PRIVILEGE_ESCALATION_ATTEMPT'
  | 'INVALID_TOKEN_PROBE'
  | 'SENSITIVE_ACCOUNT_CHANGE'
  | 'SECURITY_TEST_ALERT';

export type SecurityAlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SecurityAlertRecordInput {
  eventType: SecurityAlertEventType;
  severity: SecurityAlertSeverity;
  targetAccount: string;
  sourceIp: string;
  userAgent?: string;
  summary: string;
  details?: Record<string, unknown>;
  attemptCount?: number;
  cooldownKey?: string;
  bypassDispatchCooldown?: boolean;
}

export interface SecurityAlertModuleDeps {
  db: DatabaseSync;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    assigned_state: string | null;
    assigned_district: string | null;
    assigned_mandal: string | null;
    assigned_village: string | null;
    username: string | null;
  } | null;
  getMainAdminEmail: () => string;
  addAuditLog: (actor: string, entry: string) => string;
}

export interface SecurityAlertController {
  recordAndAlert: (input: SecurityAlertRecordInput) => Promise<{
    alertId: string;
    dispatchStatus: string;
    dispatchChannel: string;
    providerResponse: string;
  }>;
  trackAuthFailure: (params: {
    scope: string;
    identifier: string;
    sourceIp: string;
    userAgent?: string;
    reason: string;
    unauthorizedTarget?: boolean;
    details?: Record<string, unknown>;
  }) => Promise<void>;
  trackAuthSuccess: (params: {
    scope: string;
    role: string;
    identifier: string;
    sourceIp: string;
    userAgent?: string;
  }) => Promise<void>;
  getClientIp: (req: express.Request) => string;
}

function normalizeSecretPhone(raw: unknown): string {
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

function redactSecretPhoneText(text: string, secretPhoneDigits: string): string {
  if (!text) return '';
  let clean = String(text);
  if (secretPhoneDigits) {
    const tail = secretPhoneDigits.slice(-10);
    clean = clean.split(secretPhoneDigits).join('[PRIVATE-ADMIN-PHONE]');
    if (tail && tail.length >= 8) {
      clean = clean.split(tail).join('[PRIVATE-ADMIN-PHONE]');
    }
  }
  return clean.slice(0, 600);
}

function cleanShortText(val: unknown, fallback = '', maxLen = 180): string {
  const s = String(val || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

export function extractClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
    ? forwarded.split(',')[0]
    : '';
  return cleanShortText(first || req.ip || req.socket.remoteAddress || 'unknown', 'unknown', 64);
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

export function registerMainAdminSecurityAlertSystem(
  app: express.Express,
  deps: SecurityAlertModuleDeps
): SecurityAlertController {
  const { db, getAdminSession, getMainAdminEmail, addAuditLog } = deps;

  db.exec(`
    CREATE TABLE IF NOT EXISTS main_admin_security_config (
      id TEXT PRIMARY KEY,
      alerts_enabled INTEGER NOT NULL DEFAULT 1,
      failed_attempt_threshold INTEGER NOT NULL DEFAULT 3,
      cooldown_seconds INTEGER NOT NULL DEFAULT 60,
      preferred_channel TEXT NOT NULL DEFAULT 'auto',
      backend_verified INTEGER NOT NULL DEFAULT 0,
      verified_channel TEXT,
      verified_at TEXT,
      last_verification_note TEXT NOT NULL DEFAULT 'Pending backend verification.',
      updated_by TEXT NOT NULL DEFAULT 'System Init',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS main_admin_security_alerts (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      target_account TEXT NOT NULL,
      source_ip TEXT NOT NULL,
      user_agent TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      details_json TEXT NOT NULL DEFAULT '{}',
      attempt_count INTEGER NOT NULL DEFAULT 1,
      dispatch_channel TEXT NOT NULL,
      dispatch_status TEXT NOT NULL,
      provider_response TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      acknowledged_by TEXT,
      acknowledged_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS main_admin_login_baselines (
      scope_key TEXT PRIMARY KEY,
      last_ip TEXT NOT NULL,
      last_user_agent TEXT NOT NULL,
      known_ips_json TEXT NOT NULL DEFAULT '[]',
      last_login_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sec_alerts_created
      ON main_admin_security_alerts(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sec_alerts_type_sev
      ON main_admin_security_alerts(event_type, severity);
    CREATE INDEX IF NOT EXISTS idx_sec_alerts_ack
      ON main_admin_security_alerts(acknowledged);
  `);

  const initNow = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO main_admin_security_config (
      id, alerts_enabled, failed_attempt_threshold, cooldown_seconds, preferred_channel,
      backend_verified, verified_channel, verified_at, last_verification_note, updated_by, updated_at
    ) VALUES ('primary', 1, 3, 60, 'auto', 0, NULL, NULL, 'Pending backend channel & secret number verification.', 'System Init', ?)`
  ).run(initNow);

  function getConfigRow() {
    return db
      .prepare(`SELECT * FROM main_admin_security_config WHERE id = 'primary'`)
      .get() as Record<string, any>;
  }

  function getBackendEnvStatus() {
    const secretPhone = normalizeSecretPhone(process.env.MAIN_ADMIN_SECURITY_ALERT_PHONE);
    const waToken = String(process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
    const waPhoneId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
    const waApiVersion = String(process.env.WHATSAPP_API_VERSION || 'v21.0').trim() || 'v21.0';
    const waTemplate = String(process.env.WHATSAPP_SECURITY_ALERT_TEMPLATE || '').trim();

    const twilioSid = String(process.env.TWILIO_ACCOUNT_SID || '').trim();
    const twilioToken = String(process.env.TWILIO_AUTH_TOKEN || '').trim();
    const twilioFrom = String(process.env.TWILIO_FROM_NUMBER || '').trim();

    const resendKey = String(process.env.RESEND_API_KEY || '').trim();
    const emailFrom =
      String(process.env.EMAIL_FROM || '').trim() || 'KECT INDIA Security <noreply@kectindia.org>';
    const alertEmail =
      String(process.env.MAIN_ADMIN_SECURITY_ALERT_EMAIL || '').trim() || getMainAdminEmail();

    const whatsappReady = Boolean(secretPhone && waToken && waPhoneId);
    const smsReady = Boolean(secretPhone && twilioSid && twilioToken && twilioFrom);
    const emailReady = Boolean(resendKey && alertEmail);
    const hasLiveChannel = whatsappReady || smsReady || emailReady;

    const resendConfigured = Boolean(resendKey);
    const emailFromConfigured = Boolean(String(process.env.EMAIL_FROM || '').trim());

    const missingEnvVars: string[] = [];
    if (!secretPhone) missingEnvVars.push('MAIN_ADMIN_SECURITY_ALERT_PHONE');
    if (!waToken) missingEnvVars.push('WHATSAPP_CLOUD_TOKEN');
    if (!waPhoneId) missingEnvVars.push('WHATSAPP_PHONE_NUMBER_ID');
    if (!resendConfigured) missingEnvVars.push('RESEND_API_KEY');

    const cfg = getConfigRow();
    const verifiedActive = Boolean(hasLiveChannel && cfg?.backend_verified === 1);

    let integrationState: 'not_configured' | 'configured_unverified' | 'verified_active' =
      'not_configured';
    if (verifiedActive) {
      integrationState = 'verified_active';
    } else if (hasLiveChannel) {
      integrationState = 'configured_unverified';
    }

    return {
      secretPhone,
      secretPhoneConfigured: Boolean(secretPhone),
      waToken,
      waPhoneId,
      waApiVersion,
      waTemplate,
      whatsappReady,
      twilioSid,
      twilioToken,
      twilioFrom,
      smsReady,
      resendKey,
      resendConfigured,
      emailFrom,
      emailFromConfigured,
      alertEmail,
      emailReady,
      resendStatus: emailReady ? 'configured' : 'pending',
      resendStatusLabel: resendConfigured
        ? emailReady
          ? 'Configured'
          : 'Pending Alert Recipient'
        : 'Pending (RESEND_API_KEY not configured in environment)',
      hasLiveChannel,
      verifiedActive,
      integrationState,
      missingEnvVars,
      cfg
    };
  }

  // Rolling in-memory tracker for brute-force / credential-stuffing / token probes
  const ipFailureWindow = new Map<string, { timestamps: number[]; targets: Set<string> }>();
  const targetFailureWindow = new Map<string, number[]>();
  const alertLogCooldowns = new Map<string, number>();

  function recordWindowHit(map: Map<string, number[]>, key: string, windowMs: number): number {
    const now = Date.now();
    const fresh = (map.get(key) || []).filter((ts) => now - ts < windowMs);
    fresh.push(now);
    map.set(key, fresh);
    return fresh.length;
  }

  function recordIpSpread(ip: string, target: string, windowMs: number): { count: number; distinctTargets: number } {
    const now = Date.now();
    const entry = ipFailureWindow.get(ip) || { timestamps: [], targets: new Set<string>() };
    entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);
    entry.timestamps.push(now);
    if (target) entry.targets.add(target.toLowerCase());
    if (entry.timestamps.length === 1) {
      entry.targets = new Set(target ? [target.toLowerCase()] : []);
    }
    ipFailureWindow.set(ip, entry);
    return { count: entry.timestamps.length, distinctTargets: entry.targets.size };
  }

  async function dispatchAlertExternally(params: {
    alertId: string;
    eventType: SecurityAlertEventType;
    severity: SecurityAlertSeverity;
    targetAccount: string;
    sourceIp: string;
    summary: string;
    timestamp: string;
    forceTestDispatch?: boolean;
  }): Promise<{
    channel: string;
    status: 'Sent' | 'Pending Backend Configuration' | 'Failed';
    providerResponse: string;
  }> {
    const env = getBackendEnvStatus();
    const preferred = String(env.cfg?.preferred_channel || 'auto');

    if (!env.secretPhoneConfigured && !env.emailReady) {
      return {
        channel: 'Local Security Log Only',
        status: 'Pending Backend Configuration',
        providerResponse:
          'Security alerts are NOT active yet: configure MAIN_ADMIN_SECURITY_ALERT_PHONE with WhatsApp Cloud API or SMS credentials in secure backend environment variables and run verification.'
      };
    }

    const messageText =
      `[KOTA GROUP INDIA — MAIN ADMIN SECURITY ALERT]\n` +
      `Severity: ${params.severity}\n` +
      `Event: ${params.eventType}\n` +
      `Target: ${params.targetAccount}\n` +
      `Source IP: ${params.sourceIp}\n` +
      `Time: ${params.timestamp}\n` +
      `Summary: ${params.summary}\n` +
      `Alert ID: ${params.alertId}`;

    const tryChannels: Array<'whatsapp' | 'sms' | 'email'> =
      preferred === 'whatsapp'
        ? ['whatsapp', 'sms', 'email']
        : preferred === 'sms'
        ? ['sms', 'whatsapp', 'email']
        : preferred === 'email'
        ? ['email', 'whatsapp', 'sms']
        : ['whatsapp', 'sms', 'email'];

    let lastFailure = '';

    for (const ch of tryChannels) {
      if (ch === 'whatsapp' && env.whatsappReady) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
          const payload = env.waTemplate
            ? {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: env.secretPhone,
                type: 'template',
                template: {
                  name: env.waTemplate,
                  language: { code: 'en' },
                  components: [
                    {
                      type: 'body',
                      parameters: [
                        { type: 'text', text: params.severity },
                        { type: 'text', text: params.eventType },
                        { type: 'text', text: params.targetAccount.slice(0, 60) },
                        { type: 'text', text: params.sourceIp.slice(0, 45) },
                        { type: 'text', text: params.summary.slice(0, 140) }
                      ]
                    }
                  ]
                }
              }
            : {
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: env.secretPhone,
                type: 'text',
                text: { preview_url: false, body: messageText }
              };

          const resp = await fetch(
            `https://graph.facebook.com/${env.waApiVersion}/${env.waPhoneId}/messages`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${env.waToken}`,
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
            const msgId = parsed?.messages?.[0]?.id;
            const now = new Date().toISOString();
            db.prepare(
              `UPDATE main_admin_security_config
               SET backend_verified = 1, verified_channel = 'WhatsApp Cloud API', verified_at = ?,
                   last_verification_note = ?, updated_at = ?
               WHERE id = 'primary'`
            ).run(
              now,
              `Verified live delivery via WhatsApp Business Cloud API (Message ID: ${msgId || 'accepted'}).`,
              now
            );
            return {
              channel: 'WhatsApp Cloud API',
              status: 'Sent',
              providerResponse: msgId
                ? `Delivered to private Main Admin security recipient via WhatsApp Cloud API (Message ID: ${msgId}).`
                : `Delivered to private Main Admin security recipient via WhatsApp Cloud API (HTTP ${resp.status}).`
            };
          }
          lastFailure = redactSecretPhoneText(
            `WhatsApp API HTTP ${resp.status}: ${parsed?.error?.message || bodyText}`,
            env.secretPhone
          );
        } catch (err) {
          lastFailure = redactSecretPhoneText(
            err instanceof Error ? err.message : 'WhatsApp network error',
            env.secretPhone
          );
        } finally {
          clearTimeout(timeout);
        }
      }

      if (ch === 'sms' && env.smsReady) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
          const e164 = env.secretPhone.startsWith('+') ? env.secretPhone : `+${env.secretPhone}`;
          const form = new URLSearchParams({
            To: e164,
            From: env.twilioFrom,
            Body: messageText.slice(0, 1400)
          });
          const resp = await fetch(
            `https://api.twilio.com/2010-04-01/Accounts/${env.twilioSid}/Messages.json`,
            {
              method: 'POST',
              headers: {
                Authorization:
                  'Basic ' + Buffer.from(`${env.twilioSid}:${env.twilioToken}`).toString('base64'),
                'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: form.toString(),
              signal: controller.signal
            }
          );
          const bodyText = await resp.text();
          if (resp.ok) {
            const now = new Date().toISOString();
            db.prepare(
              `UPDATE main_admin_security_config
               SET backend_verified = 1, verified_channel = 'Twilio SMS', verified_at = ?,
                   last_verification_note = 'Verified live delivery via Twilio SMS to private Main Admin phone.',
                   updated_at = ?
               WHERE id = 'primary'`
            ).run(now, now);
            return {
              channel: 'Twilio SMS',
              status: 'Sent',
              providerResponse: `Sent to private Main Admin security phone via Twilio SMS (HTTP ${resp.status}).`
            };
          }
          lastFailure = redactSecretPhoneText(
            `Twilio SMS HTTP ${resp.status}: ${bodyText}`,
            env.secretPhone
          );
        } catch (err) {
          lastFailure = redactSecretPhoneText(
            err instanceof Error ? err.message : 'Twilio SMS network error',
            env.secretPhone
          );
        } finally {
          clearTimeout(timeout);
        }
      }

      if (ch === 'email' && env.emailReady) {
        try {
          const resend = new Resend(env.resendKey);
          const result = await resend.emails.send({
            from: env.emailFrom,
            to: [env.alertEmail],
            subject: `[SECURITY ALERT · ${params.severity}] KOTA GROUP INDIA — ${params.eventType}`,
            text: messageText
          });
          if (!result.error) {
            const now = new Date().toISOString();
            const msgId = result.data?.id || 'accepted';
            db.prepare(
              `UPDATE main_admin_security_config
               SET backend_verified = 1, verified_channel = 'Resend Email', verified_at = ?,
                   last_verification_note = ?, updated_at = ?
               WHERE id = 'primary'`
            ).run(now, `Verified live delivery via Resend Email (${msgId}).`, now);
            return {
              channel: 'Resend Email',
              status: 'Sent',
              providerResponse: `Delivered exclusively to Main Admin security email (ID: ${msgId}).`
            };
          }
          lastFailure = redactSecretPhoneText(
            `Resend Email error: ${result.error.message || 'Unknown error'}`,
            env.secretPhone
          );
        } catch (err) {
          lastFailure = redactSecretPhoneText(
            err instanceof Error ? err.message : 'Resend network error',
            env.secretPhone
          );
        }
      }
    }

    if (lastFailure) {
      return {
        channel: env.whatsappReady
          ? 'WhatsApp Cloud API'
          : env.smsReady
          ? 'Twilio SMS'
          : env.emailReady
          ? 'Resend Email'
          : 'Local Security Log Only',
        status: 'Failed',
        providerResponse: lastFailure
      };
    }

    return {
      channel: 'Local Security Log Only',
      status: 'Pending Backend Configuration',
      providerResponse:
        'Security alert recorded locally. Backend alert channel (MAIN_ADMIN_SECURITY_ALERT_PHONE + WhatsApp/SMS credentials or RESEND_API_KEY) is not yet configured.'
    };
  }

  async function recordAndAlert(input: SecurityAlertRecordInput) {
    const cfg = getConfigRow();
    const env = getBackendEnvStatus();
    const now = new Date().toISOString();
    const nowMs = Date.now();
    const cooldownSec = Math.max(10, Number(cfg?.cooldown_seconds || 60));

    const cleanTarget = redactSecretPhoneText(
      cleanShortText(input.targetAccount, 'Unknown Target', 140),
      env.secretPhone
    );
    const cleanIp = cleanShortText(input.sourceIp, 'unknown', 64);
    const cleanUa = cleanShortText(input.userAgent, '', 180);
    const cleanSummary = redactSecretPhoneText(
      cleanShortText(input.summary, input.eventType, 320),
      env.secretPhone
    );
    const sanitizedDetails = redactSecretPhoneText(
      JSON.stringify(input.details || {}),
      env.secretPhone
    );

    const cooldownKey = input.cooldownKey || `${input.eventType}:${cleanTarget}:${cleanIp}`;
    const prevLogTs = alertLogCooldowns.get(cooldownKey) || 0;
    const withinCooldown = !input.bypassDispatchCooldown && nowMs - prevLogTs < cooldownSec * 1000;

    if (withinCooldown && input.eventType === 'INVALID_TOKEN_PROBE') {
      // Avoid flooding SQLite logs with repeated invalid-token probes from same IP
      return {
        alertId: 'COOLDOWN-SUPPRESSED',
        dispatchStatus: 'Skipped (Duplicate Cooldown)',
        dispatchChannel: 'Local Security Log Only',
        providerResponse: 'Suppressed duplicate probe inside cooldown window.'
      };
    }

    alertLogCooldowns.set(cooldownKey, nowMs);

    const alertId = `SEC-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    let dispatchChannel = 'Local Security Log Only';
    let dispatchStatus: string = 'Pending Backend Configuration';
    let providerResponse =
      'Logged in Main Admin Security Alerts. Waiting for verified backend alert channel.';

    if (cfg?.alerts_enabled !== 1 && input.eventType !== 'SECURITY_TEST_ALERT') {
      dispatchStatus = 'Skipped (Paused by Main Admin)';
      providerResponse = 'Alert recorded in log; external dispatch paused by Main Admin policy.';
    } else if (withinCooldown) {
      dispatchStatus = 'Skipped (Duplicate Cooldown)';
      providerResponse = `Alert recorded in log; external send skipped within ${cooldownSec}s cooldown.`;
    } else {
      const sent = await dispatchAlertExternally({
        alertId,
        eventType: input.eventType,
        severity: input.severity,
        targetAccount: cleanTarget,
        sourceIp: cleanIp,
        summary: cleanSummary,
        timestamp: now,
        forceTestDispatch: input.eventType === 'SECURITY_TEST_ALERT'
      });
      dispatchChannel = sent.channel;
      dispatchStatus = sent.status;
      providerResponse = sent.providerResponse;
    }

    db.prepare(
      `INSERT INTO main_admin_security_alerts (
        id, event_type, severity, target_account, source_ip, user_agent, summary,
        details_json, attempt_count, dispatch_channel, dispatch_status, provider_response,
        acknowledged, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(
      alertId,
      input.eventType,
      input.severity,
      cleanTarget,
      cleanIp,
      cleanUa,
      cleanSummary,
      sanitizedDetails,
      Math.max(1, Number(input.attemptCount || 1)),
      dispatchChannel,
      dispatchStatus,
      providerResponse,
      now,
      now
    );

    addAuditLog(
      'SECURITY_ALERT',
      `[${input.severity}] ${input.eventType} (${cleanTarget} from ${cleanIp}) -> ${dispatchStatus}`
    );

    return {
      alertId,
      dispatchStatus,
      dispatchChannel,
      providerResponse
    };
  }

  async function trackAuthFailure(params: {
    scope: string;
    identifier: string;
    sourceIp: string;
    userAgent?: string;
    reason: string;
    unauthorizedTarget?: boolean;
    details?: Record<string, unknown>;
  }) {
    const cfg = getConfigRow();
    const threshold = Math.max(2, Number(cfg?.failed_attempt_threshold || 3));
    const windowMs = 15 * 60 * 1000;

    const cleanId = cleanShortText(params.identifier, 'unknown', 120);
    const targetCount = recordWindowHit(
      targetFailureWindow,
      `${params.scope}:${cleanId.toLowerCase()}`,
      windowMs
    );
    const ipSpread = recordIpSpread(params.sourceIp, `${params.scope}:${cleanId}`, windowMs);
    const effectiveCount = Math.max(targetCount, ipSpread.count);

    // 1. Account enumeration / multi-target suspicious probing from one IP
    if (ipSpread.distinctTargets >= 3) {
      await recordAndAlert({
        eventType: 'SUSPICIOUS_ACCOUNT_ACTIVITY',
        severity: 'CRITICAL',
        targetAccount: `${params.scope} (${ipSpread.distinctTargets} distinct accounts)`,
        sourceIp: params.sourceIp,
        userAgent: params.userAgent,
        summary: `Suspicious multi-account login probing from IP ${params.sourceIp}: ${ipSpread.count} failed attempts across ${ipSpread.distinctTargets} targets.`,
        attemptCount: ipSpread.count,
        details: {
          scope: params.scope,
          distinctTargets: ipSpread.distinctTargets,
          latestIdentifier: cleanId,
          reason: params.reason,
          ...(params.details || {})
        },
        cooldownKey: `MULTI_TARGET:${params.sourceIp}`
      });
      return;
    }

    // 2. Repeated failed login attempts
    if (effectiveCount >= threshold) {
      const severity: SecurityAlertSeverity =
        params.scope === 'main_admin' || effectiveCount >= 5 ? 'CRITICAL' : 'HIGH';
      await recordAndAlert({
        eventType: 'REPEATED_FAILED_LOGIN',
        severity,
        targetAccount: `${params.scope}:${cleanId}`,
        sourceIp: params.sourceIp,
        userAgent: params.userAgent,
        summary: `Repeated failed login attempts (${effectiveCount} within 15m) on ${params.scope} (${cleanId}): ${params.reason}`,
        attemptCount: effectiveCount,
        details: {
          scope: params.scope,
          reason: params.reason,
          ...(params.details || {})
        },
        cooldownKey: `REPEATED:${params.scope}:${cleanId.toLowerCase()}:${params.sourceIp}`
      });
      return;
    }

    // 3. Unauthorized target / single high-priority unauthorized login attempt (e.g. Main Admin / DB / unknown email)
    if (params.unauthorizedTarget || params.scope === 'main_admin' || params.scope === 'db_access') {
      await recordAndAlert({
        eventType: 'UNAUTHORIZED_LOGIN_ATTEMPT',
        severity: params.scope === 'main_admin' || params.scope === 'db_access' ? 'HIGH' : 'MEDIUM',
        targetAccount: `${params.scope}:${cleanId}`,
        sourceIp: params.sourceIp,
        userAgent: params.userAgent,
        summary: `Unauthorized login attempt on ${params.scope} (${cleanId}): ${params.reason}`,
        attemptCount: effectiveCount,
        details: {
          scope: params.scope,
          reason: params.reason,
          ...(params.details || {})
        },
        cooldownKey: `UNAUTH:${params.scope}:${cleanId.toLowerCase()}:${params.sourceIp}`
      });
    }
  }

  async function trackAuthSuccess(params: {
    scope: string;
    role: string;
    identifier: string;
    sourceIp: string;
    userAgent?: string;
  }) {
    if (params.role !== 'main_admin') return;

    const scopeKey = `${params.scope}:${params.identifier.toLowerCase()}`;
    const cleanUa = cleanShortText(params.userAgent, 'unknown', 180);
    const now = new Date().toISOString();

    const prev = db
      .prepare('SELECT * FROM main_admin_login_baselines WHERE scope_key = ?')
      .get(scopeKey) as
      | {
          scope_key: string;
          last_ip: string;
          last_user_agent: string;
          known_ips_json: string;
          last_login_at: string;
        }
      | undefined;

    let knownIps: string[] = [];
    try {
      knownIps = prev?.known_ips_json ? JSON.parse(prev.known_ips_json) : [];
    } catch {
      knownIps = [];
    }

    const recentFailures = targetFailureWindow.get(`main_admin:${params.identifier.toLowerCase()}`) || [];
    const hadRecentFailures = recentFailures.some((ts) => Date.now() - ts < 15 * 60 * 1000);
    const isNewIp = Boolean(prev && params.sourceIp !== 'unknown' && !knownIps.includes(params.sourceIp));
    const isNewUa = Boolean(
      prev && cleanUa && cleanUa !== 'unknown' && prev.last_user_agent && prev.last_user_agent !== cleanUa
    );

    if (hadRecentFailures || isNewIp || isNewUa) {
      const reasons: string[] = [];
      if (hadRecentFailures) reasons.push(`succeeded shortly after ${recentFailures.length} failed attempt(s)`);
      if (isNewIp) reasons.push(`new IP address (${params.sourceIp})`);
      if (isNewUa) reasons.push('different browser/device User-Agent');

      await recordAndAlert({
        eventType: 'SUSPICIOUS_ACCOUNT_ACTIVITY',
        severity: hadRecentFailures && isNewIp ? 'CRITICAL' : 'HIGH',
        targetAccount: `main_admin:${params.identifier}`,
        sourceIp: params.sourceIp,
        userAgent: cleanUa,
        summary: `Main Admin sign-in anomaly detected: ${reasons.join('; ')}.`,
        details: {
          scope: params.scope,
          previousIp: prev?.last_ip || null,
          newIp: params.sourceIp,
          hadRecentFailures
        },
        cooldownKey: `LOGIN_ANOMALY:${scopeKey}:${params.sourceIp}`
      });
    }

    if (params.sourceIp && !knownIps.includes(params.sourceIp)) {
      knownIps = [params.sourceIp, ...knownIps].slice(0, 10);
    }

    db.prepare(
      `INSERT INTO main_admin_login_baselines (scope_key, last_ip, last_user_agent, known_ips_json, last_login_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(scope_key) DO UPDATE SET
         last_ip = excluded.last_ip,
         last_user_agent = excluded.last_user_agent,
         known_ips_json = excluded.known_ips_json,
         last_login_at = excluded.last_login_at`
    ).run(scopeKey, params.sourceIp, cleanUa, JSON.stringify(knownIps), now);

    // Clear target failure streak on successful sign-in
    targetFailureWindow.delete(`main_admin:${params.identifier.toLowerCase()}`);
  }

  // Scoped CORS for Capacitor Android APK (`https://localhost`) on Security Alerts API
  app.use('/api/security-alerts', (req, res, next) => {
    const allowedOrigin = isAllowedApkOrWebOrigin(req.headers.origin);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  // Detect invalid/forged Bearer tokens on privileged admin endpoints
  app.use('/api', (req, _res, next) => {
    const auth = req.headers.authorization || '';
    if (
      auth.startsWith('Bearer ') &&
      (req.path.startsWith('/security-alerts') ||
        req.path.startsWith('/kect/admin') ||
        req.path.startsWith('/kect/db') ||
        req.path.startsWith('/whatsapp/admin') ||
        req.path.startsWith('/import-export-company/admin') ||
        req.path.startsWith('/gallery/admin'))
    ) {
      const sess = getAdminSession(req);
      if (!sess) {
        const ip = extractClientIp(req);
        const hits = recordWindowHit(targetFailureWindow, `bad-token:${ip}`, 10 * 60 * 1000);
        if (hits >= 2 || req.path.startsWith('/security-alerts')) {
          void recordAndAlert({
            eventType: 'INVALID_TOKEN_PROBE',
            severity: hits >= 4 ? 'CRITICAL' : 'HIGH',
            targetAccount: `Bearer Probe -> ${req.method} ${req.path}`,
            sourceIp: ip,
            userAgent: String(req.headers['user-agent'] || ''),
            summary: `Invalid or expired admin Bearer token probed protected endpoint ${req.method} ${req.path} (${hits} hit(s) in 10m).`,
            attemptCount: hits,
            cooldownKey: `TOKEN_PROBE:${ip}`
          });
        }
      }
    }
    return next();
  });

  function requireStrictlyMainAdmin(
    req: express.Request,
    res: express.Response
  ): NonNullable<ReturnType<SecurityAlertModuleDeps['getAdminSession']>> | null {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Main Admin authentication required to access security alert controls.'
      });
      return null;
    }
    if (session.role !== 'main_admin') {
      const ip = extractClientIp(req);
      void recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        sourceIp: ip,
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `Unauthorized role (${session.role}) attempted to access Main Admin Security Alert endpoint ${req.method} ${req.path}.`,
        cooldownKey: `ESC:${session.role}:${session.display_name}:${ip}`
      });
      res.status(403).json({
        error: 'Forbidden: Main Admin Security Alerts are accessible strictly to the Main Admin only.'
      });
      return null;
    }
    return session;
  }

  // 1. Main Admin Security Alerts Dashboard & Status (Strictly Main Admin Only)
  app.get('/api/security-alerts/dashboard', (req, res) => {
    const admin = requireStrictlyMainAdmin(req, res);
    if (!admin) return;

    const env = getBackendEnvStatus();
    const cfg = env.cfg;
    const severityFilter = cleanShortText(req.query.severity, '', 20).toUpperCase();
    const eventFilter = cleanShortText(req.query.eventType, '', 40).toUpperCase();
    const ackFilter = cleanShortText(req.query.acknowledged, '', 16).toLowerCase();

    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(severityFilter)) {
      clauses.push('severity = ?');
      params.push(severityFilter);
    }
    if (eventFilter && eventFilter !== 'ALL') {
      clauses.push('event_type = ?');
      params.push(eventFilter);
    }
    if (ackFilter === 'unread' || ackFilter === '0') {
      clauses.push('acknowledged = 0');
    } else if (ackFilter === 'acknowledged' || ackFilter === '1') {
      clauses.push('acknowledged = 1');
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const alerts = db
      .prepare(`SELECT * FROM main_admin_security_alerts ${whereSql} ORDER BY created_at DESC LIMIT 200`)
      .all(...params) as any[];

    const summaryStats = db
      .prepare(
        `SELECT COUNT(*) as total_count,
                SUM(CASE WHEN acknowledged = 0 THEN 1 ELSE 0 END) as unacknowledged_count,
                SUM(CASE WHEN severity IN ('HIGH', 'CRITICAL') AND acknowledged = 0 THEN 1 ELSE 0 END) as high_critical_unread,
                SUM(CASE WHEN dispatch_status = 'Sent' THEN 1 ELSE 0 END) as sent_count,
                SUM(CASE WHEN dispatch_status = 'Pending Backend Configuration' THEN 1 ELSE 0 END) as pending_config_count,
                SUM(CASE WHEN dispatch_status = 'Failed' THEN 1 ELSE 0 END) as failed_count
         FROM main_admin_security_alerts`
      )
      .get() as Record<string, number>;

    return res.json({
      recipientScope: 'MAIN_ADMIN_ONLY',
      integrationStatus: {
        alertsActive: env.verifiedActive,
        integrationState: env.integrationState,
        secretPhoneConfigured: env.secretPhoneConfigured,
        whatsappChannelReady: env.whatsappReady,
        smsChannelReady: env.smsReady,
        emailChannelReady: env.emailReady,
        resendConfigured: env.resendConfigured,
        emailFromConfigured: env.emailFromConfigured,
        emailFromPreview: env.emailFrom,
        resendStatus: env.resendStatus,
        resendStatusLabel: env.resendStatusLabel,
        hasLiveChannel: env.hasLiveChannel,
        backendVerified: Boolean(env.hasLiveChannel && cfg?.backend_verified === 1),
        verifiedChannel: cfg?.verified_channel || null,
        verifiedAt: cfg?.verified_at || null,
        lastVerificationNote: cfg?.last_verification_note || '',
        missingBackendEnvVars: env.missingEnvVars,
        statusMessage: env.verifiedActive
          ? `Verified & Active via ${cfg?.verified_channel || 'backend gateway'} (Main Admin private recipient only).`
          : env.hasLiveChannel
          ? 'Backend credentials are present, but live delivery has not been verified yet. Run "Verify & Send Test Security Alert" before treating alerts as active.'
          : 'Security alerts are NOT active yet. Configure MAIN_ADMIN_SECURITY_ALERT_PHONE and provider credentials (WhatsApp / Resend Email / Twilio SMS) on the backend server and verify delivery.'
      },
      policy: {
        alertsEnabled: cfg?.alerts_enabled === 1,
        failedAttemptThreshold: Number(cfg?.failed_attempt_threshold || 3),
        cooldownSeconds: Number(cfg?.cooldown_seconds || 60),
        preferredChannel: String(cfg?.preferred_channel || 'auto'),
        updatedBy: cfg?.updated_by || 'System',
        updatedAt: cfg?.updated_at || null
      },
      stats: summaryStats,
      alerts: alerts.map((a) => ({
        id: a.id,
        eventType: a.event_type,
        severity: a.severity,
        targetAccount: a.target_account,
        sourceIp: a.source_ip,
        userAgent: a.user_agent,
        summary: a.summary,
        details: (() => {
          try {
            return JSON.parse(a.details_json || '{}');
          } catch {
            return {};
          }
        })(),
        attemptCount: a.attempt_count,
        dispatchChannel: a.dispatch_channel,
        dispatchStatus: a.dispatch_status,
        providerResponse: a.provider_response,
        acknowledged: a.acknowledged === 1,
        acknowledgedBy: a.acknowledged_by || null,
        acknowledgedAt: a.acknowledged_at || null,
        createdAt: a.created_at,
        updatedAt: a.updated_at
      }))
    });
  });

  // 2. Update Main Admin Security Policy (Thresholds / Cooldown / Pause)
  app.put('/api/security-alerts/policy', (req, res) => {
    const admin = requireStrictlyMainAdmin(req, res);
    if (!admin) return;

    const cfg = getConfigRow();
    const b = req.body || {};
    const now = new Date().toISOString();

    const nextEnabled =
      typeof b.alertsEnabled === 'boolean' ? (b.alertsEnabled ? 1 : 0) : cfg.alerts_enabled;
    const rawThreshold = Number(b.failedAttemptThreshold ?? cfg.failed_attempt_threshold ?? 3);
    const nextThreshold = Number.isFinite(rawThreshold)
      ? Math.min(10, Math.max(2, Math.round(rawThreshold)))
      : 3;
    const rawCooldown = Number(b.cooldownSeconds ?? cfg.cooldown_seconds ?? 60);
    const nextCooldown = Number.isFinite(rawCooldown)
      ? Math.min(3600, Math.max(10, Math.round(rawCooldown)))
      : 60;
    const nextPref = ['auto', 'whatsapp', 'sms', 'email'].includes(b.preferredChannel)
      ? b.preferredChannel
      : cfg.preferred_channel;

    db.prepare(
      `UPDATE main_admin_security_config
       SET alerts_enabled = ?, failed_attempt_threshold = ?, cooldown_seconds = ?,
           preferred_channel = ?, updated_by = ?, updated_at = ?
       WHERE id = 'primary'`
    ).run(nextEnabled, nextThreshold, nextCooldown, nextPref, admin.display_name, now);

    addAuditLog(
      admin.display_name,
      `UPDATED SECURITY ALERT POLICY (enabled=${nextEnabled === 1}, threshold=${nextThreshold}, channel=${nextPref})`
    );

    return res.json({
      updated: true,
      alertsEnabled: nextEnabled === 1,
      failedAttemptThreshold: nextThreshold,
      cooldownSeconds: nextCooldown,
      preferredChannel: nextPref,
      updatedAt: now
    });
  });

  // 3. Verify Backend Alert Integration & Dispatch Test Security Alert (Main Admin Only)
  app.post('/api/security-alerts/verify', async (req, res) => {
    const admin = requireStrictlyMainAdmin(req, res);
    if (!admin) return;

    const ip = extractClientIp(req);
    const ua = String(req.headers['user-agent'] || '');
    const result = await recordAndAlert({
      eventType: 'SECURITY_TEST_ALERT',
      severity: 'LOW',
      targetAccount: `main_admin:${admin.username || admin.display_name}`,
      sourceIp: ip,
      userAgent: ua,
      summary: 'Main Admin initiated backend security alert verification test.',
      details: { initiatedBy: admin.display_name },
      bypassDispatchCooldown: true
    });

    const verified = result.dispatchStatus === 'Sent';
    return res.json({
      verified,
      alertId: result.alertId,
      dispatchStatus: result.dispatchStatus,
      dispatchChannel: result.dispatchChannel,
      providerResponse: result.providerResponse
    });
  });

  // 4. Acknowledge Alert(s) (Main Admin Only)
  app.patch('/api/security-alerts/:id/acknowledge', (req, res) => {
    const admin = requireStrictlyMainAdmin(req, res);
    if (!admin) return;

    const now = new Date().toISOString();
    const id = cleanShortText(req.params.id, '', 80);
    if (!id) return res.status(400).json({ error: 'Alert ID is required.' });

    if (id === 'ALL') {
      const info = db
        .prepare(
          `UPDATE main_admin_security_alerts
           SET acknowledged = 1, acknowledged_by = ?, acknowledged_at = ?, updated_at = ?
           WHERE acknowledged = 0`
        )
        .run(admin.display_name, now, now);
      return res.json({ acknowledgedAll: true, count: Number(info.changes || 0) });
    }

    const existing = db
      .prepare('SELECT id FROM main_admin_security_alerts WHERE id = ?')
      .get(id) as { id: string } | undefined;
    if (!existing) {
      return res.status(404).json({ error: 'Security alert log not found.' });
    }

    db.prepare(
      `UPDATE main_admin_security_alerts
       SET acknowledged = 1, acknowledged_by = ?, acknowledged_at = ?, updated_at = ?
       WHERE id = ?`
    ).run(admin.display_name, now, now, id);

    return res.json({ acknowledged: true, id, acknowledgedAt: now });
  });

  return {
    recordAndAlert,
    trackAuthFailure,
    trackAuthSuccess,
    getClientIp: extractClientIp
  };
}
