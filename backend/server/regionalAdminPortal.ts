import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { addKotaGroupAuditLog } from './kotaGroupDb.ts';
import { maskPhone, maskEmail } from './privacyMask.ts';
import { validateStrongPassword } from './mainAdminAuth.ts';

export interface RegionalAdminPermissions {
  canViewRegionalWhatsApp: boolean;
  canManageGeoRules: boolean;
  canSendRegionalBroadcast: boolean;
  canDispatchRegionalAlerts: boolean;
  canRetryWhatsAppLogs: boolean;
  canViewScopedApplications: boolean;
  canVerifyJurisdictionRecords: boolean;
  canViewJurisdictionReports: boolean;
}

export const DEFAULT_REGIONAL_PERMISSIONS: RegionalAdminPermissions = {
  canViewRegionalWhatsApp: true,
  canManageGeoRules: true,
  canSendRegionalBroadcast: true,
  canDispatchRegionalAlerts: true,
  canRetryWhatsAppLogs: true,
  canViewScopedApplications: true,
  canVerifyJurisdictionRecords: true,
  canViewJurisdictionReports: true
};

export const RESTRICTED_REGIONAL_CAPABILITIES = {
  canChangePassword: false,
  canUseForgotPassword: false,
  canCreateAccounts: false,
  canManageCredentials: false,
  canResetPasswords: false,
  canBlockOrRevokeSessions: false
} as const;

const FORBIDDEN_CREDENTIAL_PERMISSION_KEYS = new Set([
  'canChangePassword',
  'canUseForgotPassword',
  'canForgotPassword',
  'canCreateAccounts',
  'canManageCredentials',
  'canResetPasswords',
  'canResetPassword',
  'canBlockAccounts',
  'canDeactivateAccounts',
  'canRevokeSessions',
  'canManageMainSettings'
]);

const ALLOWED_PERMISSION_KEYS: Array<keyof RegionalAdminPermissions> = [
  'canViewRegionalWhatsApp',
  'canManageGeoRules',
  'canSendRegionalBroadcast',
  'canDispatchRegionalAlerts',
  'canRetryWhatsAppLogs',
  'canViewScopedApplications',
  'canVerifyJurisdictionRecords',
  'canViewJurisdictionReports'
];

export interface RegionalPortalDeps {
  securityDb: DatabaseSync;
  kotaGroupDb: DatabaseSync;
  dataDir: string;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    assigned_state: string | null;
    assigned_district: string | null;
    assigned_mandal: string | null;
    assigned_village: string | null;
    member_id: string | null;
    username: string | null;
    permissions_json: string | null;
    expires_at: string | null;
    last_seen_at: string | null;
  } | null;
  getMainAdminCreds: () => {
    id: string;
    email: string;
    display_name: string;
  };
  hashSecretScrypt: (secret: string, salt?: string) => { hash: string; salt: string };
  addAuditLog: (actor: string, entry: string) => string;
  securityAlerts: {
    getClientIp: (req: express.Request) => string;
    recordAndAlert: (params: {
      eventType:
        | 'PRIVILEGE_ESCALATION_ATTEMPT'
        | 'UNAUTHORIZED_LOGIN_ATTEMPT'
        | 'SENSITIVE_ACCOUNT_CHANGE'
        | 'SUSPICIOUS_ACCOUNT_ACTIVITY';
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      targetAccount: string;
      sourceIp: string;
      userAgent: string;
      summary: string;
    }) => Promise<unknown>;
  };
  rateLimiter: {
    checkAndRecord: (
      key: string,
      maxRequests: number,
      windowMs: number
    ) => { allowed: boolean; remaining: number; retryAfterSeconds: number };
  };
}

export function sanitizeRegionalPermissions(
  input: unknown,
  fallback: RegionalAdminPermissions = DEFAULT_REGIONAL_PERMISSIONS
): { permissions: RegionalAdminPermissions; attemptedForbiddenKey: string | null } {
  const result: RegionalAdminPermissions = { ...fallback };
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { permissions: result, attemptedForbiddenKey: null };
  }
  const obj = input as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_CREDENTIAL_PERMISSION_KEYS.has(key) && obj[key] === true) {
      return { permissions: result, attemptedForbiddenKey: key };
    }
  }
  for (const key of ALLOWED_PERMISSION_KEYS) {
    if (typeof obj[key] === 'boolean') {
      result[key] = obj[key] as boolean;
    }
  }
  return { permissions: result, attemptedForbiddenKey: null };
}

export function parseRegionalPermissionsJson(raw: string | null | undefined): RegionalAdminPermissions {
  if (!raw) return { ...DEFAULT_REGIONAL_PERMISSIONS };
  try {
    const parsed = JSON.parse(raw);
    return sanitizeRegionalPermissions(parsed).permissions;
  } catch {
    return { ...DEFAULT_REGIONAL_PERMISSIONS };
  }
}

export function revokeRegionalAccountSessions(
  securityDb: DatabaseSync,
  accountId: string,
  username: string
): number {
  securityDb
    .prepare(
      `DELETE FROM db_access_sessions
       WHERE admin_token IN (
         SELECT token FROM admin_sessions WHERE member_id = ? OR LOWER(COALESCE(username, '')) = LOWER(?)
       )`
    )
    .run(accountId, username);

  const deleted = securityDb
    .prepare(`DELETE FROM admin_sessions WHERE member_id = ? OR LOWER(COALESCE(username, '')) = LOWER(?)`)
    .run(accountId, username);

  securityDb
    .prepare(
      `UPDATE regional_admin_accounts
       SET session_version = COALESCE(session_version, 1) + 1
       WHERE id = ?`
    )
    .run(accountId);

  return Number(deleted.changes || 0);
}

export function ensureRegionalAdminPortalSchema(securityDb: DatabaseSync): void {
  const alters = [
    "ALTER TABLE regional_admin_accounts ADD COLUMN status TEXT NOT NULL DEFAULT 'active'",
    'ALTER TABLE regional_admin_accounts ADD COLUMN blocked_reason TEXT',
    'ALTER TABLE regional_admin_accounts ADD COLUMN blocked_at TEXT',
    'ALTER TABLE regional_admin_accounts ADD COLUMN blocked_by TEXT',
    'ALTER TABLE regional_admin_accounts ADD COLUMN deactivated_at TEXT',
    'ALTER TABLE regional_admin_accounts ADD COLUMN deactivated_by TEXT',
    'ALTER TABLE regional_admin_accounts ADD COLUMN linked_state_admin_id TEXT',
    "ALTER TABLE regional_admin_accounts ADD COLUMN permissions_json TEXT NOT NULL DEFAULT '{}'",
    'ALTER TABLE regional_admin_accounts ADD COLUMN session_version INTEGER NOT NULL DEFAULT 1',
    'ALTER TABLE admin_sessions ADD COLUMN session_version INTEGER NOT NULL DEFAULT 1'
  ];

  for (const sql of alters) {
    try {
      securityDb.exec(sql);
    } catch {
      // Column already exists
    }
  }

  securityDb.exec(`
    CREATE TABLE IF NOT EXISTS regional_credential_deliveries (
      delivery_id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      username TEXT NOT NULL,
      delivery_type TEXT NOT NULL CHECK (delivery_type IN ('initial', 'reset')),
      token_hash TEXT UNIQUE NOT NULL,
      encrypted_payload TEXT NOT NULL DEFAULT '',
      iv TEXT NOT NULL DEFAULT '',
      auth_tag TEXT NOT NULL DEFAULT '',
      expires_at TEXT NOT NULL,
      claimed_at TEXT,
      claimed_ip TEXT,
      revoked_at TEXT,
      revoked_by TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reg_cred_deliveries_acct
      ON regional_credential_deliveries(account_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_reg_cred_deliveries_token
      ON regional_credential_deliveries(token_hash);
  `);

  // Sync status column for any pre-existing rows
  try {
    securityDb.exec(
      `UPDATE regional_admin_accounts
       SET status = CASE WHEN is_active = 1 THEN 'active' ELSE 'deactivated' END
       WHERE status IS NULL OR TRIM(status) = ''`
    );
  } catch {
    // ignore
  }
}

function getOrCreateCredentialSealKey(dataDir: string): Buffer {
  const envSecret = String(process.env.CREDENTIAL_DELIVERY_SECRET || '').trim();
  if (envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  const keyPath = path.join(dataDir, '.credential_vault_key');
  if (fs.existsSync(keyPath)) {
    const raw = fs.readFileSync(keyPath, 'utf8').trim();
    const buf = Buffer.from(raw, 'hex');
    if (buf.length === 32) return buf;
  }
  const fresh = crypto.randomBytes(32);
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(keyPath, fresh.toString('hex'), { mode: 0o600 });
  return fresh;
}

function encryptOneTimeCredentialPayload(
  key: Buffer,
  payload: Record<string, string>
): { ciphertext: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plain = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64')
  };
}

function decryptOneTimeCredentialPayload(
  key: Buffer,
  ciphertextB64: string,
  ivB64: string,
  authTagB64: string
): Record<string, string> {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivB64, 'base64')
  );
  decipher.setAuthTag(Buffer.from(authTagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertextB64, 'base64')),
    decipher.final()
  ]);
  return JSON.parse(decrypted.toString('utf8')) as Record<string, string>;
}

export function generateStrongRegionalPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const specials = '@#$%&*!?';
  const all = upper + lower + digits + specials;

  const chars: string[] = [
    upper[crypto.randomInt(0, upper.length)],
    upper[crypto.randomInt(0, upper.length)],
    lower[crypto.randomInt(0, lower.length)],
    lower[crypto.randomInt(0, lower.length)],
    digits[crypto.randomInt(0, digits.length)],
    digits[crypto.randomInt(0, digits.length)],
    specials[crypto.randomInt(0, specials.length)],
    specials[crypto.randomInt(0, specials.length)]
  ];
  for (let i = chars.length; i < 14; i++) {
    chars.push(all[crypto.randomInt(0, all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function normalizeGeo(val: unknown): string {
  return String(val || '')
    .trim()
    .replace(/\s+/g, ' ');
}

export function registerRegionalAdminPortalRoutes(
  app: express.Express,
  deps: RegionalPortalDeps
): void {
  const {
    securityDb,
    kotaGroupDb,
    dataDir,
    getAdminSession,
    getMainAdminCreds,
    hashSecretScrypt,
    addAuditLog,
    securityAlerts,
    rateLimiter
  } = deps;

  ensureRegionalAdminPortalSchema(securityDb);
  const sealKey = getOrCreateCredentialSealKey(dataDir);

  function requireStrictSuperMainAdmin(
    req: express.Request,
    res: express.Response,
    actionLabel: string
  ) {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({ error: 'Super Main Admin authentication required.', code: 'UNAUTHENTICATED' });
      return null;
    }

    const mainCreds = getMainAdminCreds();
    const isPrimaryOwner =
      session.role === 'main_admin' &&
      !session.member_id &&
      mainCreds.id === 'primary' &&
      String(session.username || '').toLowerCase() === String(mainCreds.email || '').toLowerCase();

    if (!isPrimaryOwner) {
      addAuditLog(
        session.display_name,
        `BLOCKED SUPER MAIN ADMIN CREDENTIAL ACTION (${actionLabel}) by ${session.role}`
      );
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.username || session.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Super-Main-Admin (${session.role}) attempted Super Main Admin action: ${actionLabel}.`
      });
      res.status(403).json({
        error:
          'Forbidden: Only the Super Main Admin (primary main_admin) can create, reset, block, deactivate, revoke sessions, or manage Regional Admin credentials.'
      });
      return null;
    }

    return session;
  }

  function createOneTimeDeliveryRecord(params: {
    accountId: string;
    username: string;
    password: string;
    role: string;
    displayName: string;
    assignedState: string;
    assignedDistrict: string;
    deliveryType: 'initial' | 'reset';
    actorDisplayName: string;
    ttlHours?: number;
  }) {
    const now = new Date().toISOString();
    const ttlHours = Math.max(1, Math.min(72, Number(params.ttlHours || 24)));
    const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString();
    const claimToken = `RCD-${crypto.randomBytes(18).toString('base64url')}`;
    const tokenHash = sha256Hex(claimToken);
    const deliveryId = `DLV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // Revoke any prior unclaimed deliveries for this account
    securityDb
      .prepare(
        `UPDATE regional_credential_deliveries
         SET revoked_at = ?, revoked_by = ?, encrypted_payload = '', iv = '', auth_tag = ''
         WHERE account_id = ? AND claimed_at IS NULL AND revoked_at IS NULL`
      )
      .run(now, `${params.actorDisplayName} (Superseded)`, params.accountId);

    const sealed = encryptOneTimeCredentialPayload(sealKey, {
      username: params.username,
      password: params.password,
      role: params.role,
      displayName: params.displayName,
      assignedState: params.assignedState,
      assignedDistrict: params.assignedDistrict
    });

    securityDb
      .prepare(
        `INSERT INTO regional_credential_deliveries (
          delivery_id, account_id, username, delivery_type, token_hash,
          encrypted_payload, iv, auth_tag, expires_at, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        deliveryId,
        params.accountId,
        params.username,
        params.deliveryType,
        tokenHash,
        sealed.ciphertext,
        sealed.iv,
        sealed.authTag,
        expiresAt,
        params.actorDisplayName,
        now
      );

    return {
      deliveryId,
      claimToken,
      claimHashLink: `#regional-claim=${encodeURIComponent(claimToken)}`,
      deliveryType: params.deliveryType,
      expiresAt,
      ttlHours
    };
  }

  function serializeRegionalAccount(r: Record<string, any>) {
    const activeSessionsRow = securityDb
      .prepare(
        `SELECT COUNT(*) AS cnt FROM admin_sessions
         WHERE (member_id = ? OR LOWER(COALESCE(username, '')) = LOWER(?))
           AND (expires_at IS NULL OR expires_at > ?)`
      )
      .get(r.id, r.username, new Date().toISOString()) as { cnt?: number } | undefined;

    const latestDelivery = securityDb
      .prepare(
        `SELECT delivery_id, delivery_type, expires_at, claimed_at, revoked_at, created_at
         FROM regional_credential_deliveries
         WHERE account_id = ?
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(r.id) as Record<string, any> | undefined;

    let deliveryStatus: 'none' | 'unclaimed' | 'claimed' | 'expired' | 'revoked' = 'none';
    if (latestDelivery) {
      if (latestDelivery.claimed_at) deliveryStatus = 'claimed';
      else if (latestDelivery.revoked_at) deliveryStatus = 'revoked';
      else if (new Date(latestDelivery.expires_at).getTime() <= Date.now()) deliveryStatus = 'expired';
      else deliveryStatus = 'unclaimed';
    }

    const derivedStatus =
      r.status === 'blocked' || r.status === 'deactivated' || r.status === 'active'
        ? r.status
        : r.is_active === 1
        ? 'active'
        : 'deactivated';

    let linkedStateAdminName: string | null = null;
    if (r.linked_state_admin_id) {
      const parent = securityDb
        .prepare('SELECT username, display_name FROM regional_admin_accounts WHERE id = ?')
        .get(r.linked_state_admin_id) as { username: string; display_name: string } | undefined;
      if (parent) {
        linkedStateAdminName = `${parent.display_name} (${parent.username})`;
      }
    }

    return {
      id: r.id,
      username: r.username,
      role: r.role,
      displayName: r.display_name,
      assignedState: r.assigned_state,
      assignedDistrict: r.assigned_district || '',
      assignedMandal: r.assigned_mandal || '',
      assignedVillage: r.assigned_village || '',
      linkedStateAdminId: r.linked_state_admin_id || null,
      linkedStateAdminName,
      status: derivedStatus,
      isActive: derivedStatus === 'active' && r.is_active === 1,
      isBlocked: derivedStatus === 'blocked',
      blockedReason: r.blocked_reason || null,
      blockedAt: r.blocked_at || null,
      blockedBy: r.blocked_by || null,
      deactivatedAt: r.deactivated_at || null,
      permissions: parseRegionalPermissionsJson(r.permissions_json),
      restrictedCapabilities: RESTRICTED_REGIONAL_CAPABILITIES,
      activeSessionCount: Number(activeSessionsRow?.cnt || 0),
      failedAttempts: Number(r.failed_attempts || 0),
      lockedUntil: r.locked_until || null,
      createdBy: r.created_by,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      lastLoginAt: r.last_login_at || null,
      latestCredentialDelivery: latestDelivery
        ? {
            deliveryId: latestDelivery.delivery_id,
            deliveryType: latestDelivery.delivery_type,
            status: deliveryStatus,
            expiresAt: latestDelivery.expires_at,
            claimedAt: latestDelivery.claimed_at || null,
            revokedAt: latestDelivery.revoked_at || null,
            createdAt: latestDelivery.created_at
          }
        : null
    };
  }

  // =========================================================================
  // 1. SUPER MAIN ADMIN: LIST / CREATE / UPDATE REGIONAL ACCOUNTS
  // =========================================================================
  app.get('/api/kect/admin/regional-accounts', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'LIST REGIONAL ACCOUNTS');
    if (!session) return;

    res.setHeader('Cache-Control', 'no-store');
    const rows = securityDb
      .prepare('SELECT * FROM regional_admin_accounts ORDER BY created_at DESC')
      .all() as Array<Record<string, any>>;

    return res.json({
      accounts: rows.map(serializeRegionalAccount),
      restrictedCapabilities: RESTRICTED_REGIONAL_CAPABILITIES
    });
  });

  app.post('/api/kect/admin/regional-accounts', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'CREATE REGIONAL ACCOUNT');
    if (!session) return;

    res.setHeader('Cache-Control', 'no-store');
    const body = req.body || {};
    const username = String(body.username || '').trim().toLowerCase();
    const role = String(body.role || '').trim();
    const displayName = String(body.displayName || '').trim();
    const assignedState = normalizeGeo(body.assignedState);
    const assignedDistrict = role === 'state_admin' ? '' : normalizeGeo(body.assignedDistrict);
    const assignedMandal = role === 'state_admin' || role === 'district_admin' ? '' : normalizeGeo(body.assignedMandal);
    const assignedVillage = role === 'village_admin' ? normalizeGeo(body.assignedVillage) : '';

    if (!['state_admin', 'district_admin', 'mandal_admin', 'village_admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be state_admin or district_admin (or mandal_admin/village_admin).' });
    }
    if (!username || username.length < 4 || username.length > 48 || !/^[a-z0-9._-]+$/.test(username)) {
      return res.status(400).json({
        error: 'Username must be 4–48 characters using lowercase letters, digits, dot, underscore, or hyphen.'
      });
    }
    if (!assignedState) {
      return res.status(400).json({ error: 'Assigned State / UT is required.' });
    }
    if (role !== 'state_admin' && !assignedDistrict) {
      return res.status(400).json({ error: 'Assigned District (linked to State) is required for District Admin accounts.' });
    }
    if (role === 'mandal_admin' && !assignedMandal) {
      return res.status(400).json({ error: 'Assigned Mandal is required for Mandal Admin.' });
    }
    if (role === 'village_admin' && !assignedVillage) {
      return res.status(400).json({ error: 'Assigned Village is required for Village Admin.' });
    }

    const permSanitized = sanitizeRegionalPermissions(body.permissions);
    if (permSanitized.attemptedForbiddenKey) {
      return res.status(403).json({
        error: `Forbidden capability "${permSanitized.attemptedForbiddenKey}": State and District Admins cannot receive password-change, forgot-password, or credential-management permissions.`
      });
    }

    const suppliedPassword = typeof body.password === 'string' ? body.password : '';
    const useGenerated = Boolean(body.autoGeneratePassword) || !suppliedPassword;
    const rawPassword = useGenerated ? generateStrongRegionalPassword() : suppliedPassword;
    const pwdCheck = validateStrongPassword(rawPassword);
    if (!pwdCheck.valid) {
      return res.status(400).json({ error: pwdCheck.error || 'Password does not meet security policy.' });
    }

    const duplicate = securityDb
      .prepare('SELECT id FROM regional_admin_accounts WHERE LOWER(username) = ?')
      .get(username) as { id: string } | undefined;
    if (duplicate) {
      return res.status(409).json({ error: `Username "${username}" already exists.` });
    }

    let linkedStateAdminId: string | null = null;
    if (role === 'district_admin') {
      if (body.linkedStateAdminId) {
        const parentRow = securityDb
          .prepare("SELECT id, assigned_state FROM regional_admin_accounts WHERE id = ? AND role = 'state_admin'")
          .get(String(body.linkedStateAdminId)) as { id: string; assigned_state: string } | undefined;
        if (!parentRow || parentRow.assigned_state.toLowerCase() !== assignedState.toLowerCase()) {
          return res.status(400).json({
            error: `Selected linked State Admin does not belong to State "${assignedState}".`
          });
        }
        linkedStateAdminId = parentRow.id;
      } else {
        const autoParent = securityDb
          .prepare(
            "SELECT id FROM regional_admin_accounts WHERE role = 'state_admin' AND LOWER(assigned_state) = LOWER(?) AND status = 'active' ORDER BY created_at ASC LIMIT 1"
          )
          .get(assignedState) as { id: string } | undefined;
        linkedStateAdminId = autoParent?.id || null;
      }
    }

    const id = `REG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const { hash, salt } = hashSecretScrypt(rawPassword);
    const now = new Date().toISOString();
    const resolvedDisplayName =
      displayName ||
      `${role === 'state_admin' ? 'State Admin' : 'District Admin'} (${[
        assignedDistrict,
        assignedState
      ]
        .filter(Boolean)
        .join(', ')})`;

    securityDb
      .prepare(
        `INSERT INTO regional_admin_accounts (
          id, username, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village,
          password_hash, password_salt, is_active, status, linked_state_admin_id, permissions_json,
          session_version, must_change_password, failed_attempts, locked_until,
          created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active', ?, ?, 1, 0, 0, NULL, ?, ?, ?)`
      )
      .run(
        id,
        username,
        role,
        resolvedDisplayName,
        assignedState,
        assignedDistrict,
        assignedMandal,
        assignedVillage,
        hash,
        salt,
        linkedStateAdminId,
        JSON.stringify(permSanitized.permissions),
        session.display_name,
        now,
        now
      );

    const oneTimeDelivery = createOneTimeDeliveryRecord({
      accountId: id,
      username,
      password: rawPassword,
      role,
      displayName: resolvedDisplayName,
      assignedState,
      assignedDistrict,
      deliveryType: 'initial',
      actorDisplayName: session.display_name,
      ttlHours: Number(body.deliveryTtlHours || 24)
    });

    addAuditLog(
      session.display_name,
      `REGIONAL ADMIN ACCOUNT CREATED: ${username} (${role} · ${[assignedDistrict, assignedState]
        .filter(Boolean)
        .join(', ')}) — One-time credential delivery issued (${oneTimeDelivery.deliveryId})`
    );

    const created = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(id) as Record<string, any>;

    return res.status(201).json({
      account: serializeRegionalAccount(created),
      oneTimeDelivery
    });
  });

  app.patch('/api/kect/admin/regional-accounts/:id/permissions', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'UPDATE REGIONAL PERMISSIONS');
    if (!session) return;

    const existing = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Regional Admin account not found.' });

    const sanitized = sanitizeRegionalPermissions(
      req.body?.permissions || req.body,
      parseRegionalPermissionsJson(existing.permissions_json)
    );
    if (sanitized.attemptedForbiddenKey) {
      return res.status(403).json({
        error: `Forbidden capability "${sanitized.attemptedForbiddenKey}": State and District Admins cannot receive password-change, forgot-password, or credential-management permissions.`
      });
    }

    const now = new Date().toISOString();
    const json = JSON.stringify(sanitized.permissions);
    securityDb
      .prepare('UPDATE regional_admin_accounts SET permissions_json = ?, updated_at = ? WHERE id = ?')
      .run(json, now, existing.id);
    securityDb
      .prepare(`UPDATE admin_sessions SET permissions_json = ? WHERE member_id = ?`)
      .run(json, existing.id);

    addAuditLog(session.display_name, `REGIONAL ADMIN PERMISSIONS UPDATED: ${existing.username} (${existing.role})`);
    const updated = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(existing.id) as Record<string, any>;
    return res.json({ account: serializeRegionalAccount(updated) });
  });

  function applyRegionalAccountStatus(
    req: express.Request,
    res: express.Response,
    targetStatus: 'active' | 'blocked' | 'deactivated',
    reasonInput?: string
  ) {
    const session = requireStrictSuperMainAdmin(req, res, `SET ACCOUNT ${targetStatus.toUpperCase()}`);
    if (!session) return;

    const existing = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Regional Admin account not found.' });

    const now = new Date().toISOString();
    const cleanReason = String(reasonInput || '').trim().slice(0, 240);
    let revokedCount = 0;

    if (targetStatus === 'blocked') {
      securityDb
        .prepare(
          `UPDATE regional_admin_accounts
           SET is_active = 0, status = 'blocked', blocked_reason = ?, blocked_at = ?, blocked_by = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(cleanReason || 'Blocked by Super Main Admin', now, session.display_name, now, existing.id);
      revokedCount = revokeRegionalAccountSessions(securityDb, existing.id, existing.username);
      securityDb
        .prepare(
          `UPDATE regional_credential_deliveries
           SET revoked_at = ?, revoked_by = ?, encrypted_payload = '', iv = '', auth_tag = ''
           WHERE account_id = ? AND claimed_at IS NULL AND revoked_at IS NULL`
        )
        .run(now, `${session.display_name} (Account Blocked)`, existing.id);
    } else if (targetStatus === 'deactivated') {
      securityDb
        .prepare(
          `UPDATE regional_admin_accounts
           SET is_active = 0, status = 'deactivated', deactivated_at = ?, deactivated_by = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(now, session.display_name, now, existing.id);
      revokedCount = revokeRegionalAccountSessions(securityDb, existing.id, existing.username);
      securityDb
        .prepare(
          `UPDATE regional_credential_deliveries
           SET revoked_at = ?, revoked_by = ?, encrypted_payload = '', iv = '', auth_tag = ''
           WHERE account_id = ? AND claimed_at IS NULL AND revoked_at IS NULL`
        )
        .run(now, `${session.display_name} (Account Deactivated)`, existing.id);
    } else {
      securityDb
        .prepare(
          `UPDATE regional_admin_accounts
           SET is_active = 1, status = 'active', blocked_reason = NULL, blocked_at = NULL, blocked_by = NULL,
               deactivated_at = NULL, deactivated_by = NULL, failed_attempts = 0, locked_until = NULL, updated_at = ?
           WHERE id = ?`
        )
        .run(now, existing.id);
    }

    addAuditLog(
      session.display_name,
      `REGIONAL ADMIN ${targetStatus.toUpperCase()}: ${existing.username}${
        revokedCount > 0 ? ` (${revokedCount} active session(s) revoked)` : ''
      }`
    );

    if (targetStatus === 'blocked') {
      void securityAlerts.recordAndAlert({
        eventType: 'SENSITIVE_ACCOUNT_CHANGE',
        severity: 'HIGH',
        targetAccount: `${existing.role}:${existing.username}`,
        sourceIp: securityAlerts.getClientIp(req),
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `Super Main Admin blocked regional account ${existing.username}; ${revokedCount} active session(s) immediately revoked.`
      });
    }

    const updated = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(existing.id) as Record<string, any>;
    return res.json({
      account: serializeRegionalAccount(updated),
      revokedSessions: revokedCount
    });
  }

  app.patch('/api/kect/admin/regional-accounts/:id/status', (req, res) => {
    const body = req.body || {};
    let targetStatus: 'active' | 'blocked' | 'deactivated';
    if (body.status === 'blocked' || body.status === 'deactivated' || body.status === 'active') {
      targetStatus = body.status;
    } else {
      targetStatus = body.isActive ? 'active' : 'deactivated';
    }
    return applyRegionalAccountStatus(req, res, targetStatus, body.reason);
  });

  app.post('/api/kect/admin/regional-accounts/:id/block', (req, res) =>
    applyRegionalAccountStatus(req, res, 'blocked', req.body?.reason)
  );

  app.post('/api/kect/admin/regional-accounts/:id/unblock', (req, res) =>
    applyRegionalAccountStatus(req, res, 'active')
  );

  app.post('/api/kect/admin/regional-accounts/:id/deactivate', (req, res) =>
    applyRegionalAccountStatus(req, res, 'deactivated', req.body?.reason)
  );

  app.post('/api/kect/admin/regional-accounts/:id/revoke-sessions', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'REVOKE REGIONAL SESSIONS');
    if (!session) return;

    const existing = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Regional Admin account not found.' });

    const revokedSessions = revokeRegionalAccountSessions(securityDb, existing.id, existing.username);
    addAuditLog(
      session.display_name,
      `REGIONAL ADMIN SESSIONS REVOKED: ${existing.username} (${revokedSessions} session(s) terminated)`
    );

    const updated = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(existing.id) as Record<string, any>;
    return res.json({
      revoked: true,
      revokedSessions,
      account: serializeRegionalAccount(updated)
    });
  });

  app.post('/api/kect/admin/regional-accounts/:id/reset-password', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'RESET REGIONAL PASSWORD');
    if (!session) return;

    res.setHeader('Cache-Control', 'no-store');
    const existing = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Regional Admin account not found.' });

    const suppliedPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    const useGenerated = Boolean(req.body?.autoGeneratePassword) || !suppliedPassword;
    const newPassword = useGenerated ? generateStrongRegionalPassword() : suppliedPassword;
    const pwdCheck = validateStrongPassword(newPassword);
    if (!pwdCheck.valid) {
      return res.status(400).json({ error: pwdCheck.error || 'New password does not meet security policy.' });
    }

    const { hash, salt } = hashSecretScrypt(newPassword);
    const now = new Date().toISOString();
    securityDb
      .prepare(
        `UPDATE regional_admin_accounts
         SET password_hash = ?, password_salt = ?, failed_attempts = 0, locked_until = NULL, updated_at = ?
         WHERE id = ?`
      )
      .run(hash, salt, now, existing.id);

    const revokedSessions = revokeRegionalAccountSessions(securityDb, existing.id, existing.username);
    const oneTimeDelivery = createOneTimeDeliveryRecord({
      accountId: existing.id,
      username: existing.username,
      password: newPassword,
      role: existing.role,
      displayName: existing.display_name,
      assignedState: existing.assigned_state,
      assignedDistrict: existing.assigned_district || '',
      deliveryType: 'reset',
      actorDisplayName: session.display_name,
      ttlHours: Number(req.body?.deliveryTtlHours || 24)
    });

    addAuditLog(
      session.display_name,
      `REGIONAL ADMIN PASSWORD RESET: ${existing.username} (${revokedSessions} session(s) revoked; one-time delivery ${oneTimeDelivery.deliveryId})`
    );
    void securityAlerts.recordAndAlert({
      eventType: 'SENSITIVE_ACCOUNT_CHANGE',
      severity: 'HIGH',
      targetAccount: `${existing.role}:${existing.username}`,
      sourceIp: securityAlerts.getClientIp(req),
      userAgent: String(req.headers['user-agent'] || ''),
      summary: `Super Main Admin reset password for regional account ${existing.username} and issued one-time credential delivery.`
    });

    const updated = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(existing.id) as Record<string, any>;

    return res.json({
      reset: true,
      revokedSessions,
      account: serializeRegionalAccount(updated),
      oneTimeDelivery
    });
  });

  app.post('/api/kect/admin/regional-accounts/:id/revoke-delivery', (req, res) => {
    const session = requireStrictSuperMainAdmin(req, res, 'REVOKE CREDENTIAL DELIVERY');
    if (!session) return;

    const existing = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Regional Admin account not found.' });

    const now = new Date().toISOString();
    const resUpdate = securityDb
      .prepare(
        `UPDATE regional_credential_deliveries
         SET revoked_at = ?, revoked_by = ?, encrypted_payload = '', iv = '', auth_tag = ''
         WHERE account_id = ? AND claimed_at IS NULL AND revoked_at IS NULL`
      )
      .run(now, session.display_name, existing.id);

    addAuditLog(
      session.display_name,
      `REVOKED UNCLAIMED CREDENTIAL DELIVERY: ${existing.username} (${resUpdate.changes} token(s))`
    );

    const updated = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE id = ?')
      .get(existing.id) as Record<string, any>;
    return res.json({
      revokedCount: Number(resUpdate.changes || 0),
      account: serializeRegionalAccount(updated)
    });
  });

  // =========================================================================
  // 2. ONE-TIME SECURE CREDENTIAL DELIVERY CLAIM (SINGLE-USE, SELF-DESTRUCT)
  // =========================================================================
  app.get('/api/regional-credentials/status/:token', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawToken = String(req.params.token || '').trim();
    if (!rawToken || rawToken.length < 12) {
      return res.status(400).json({ valid: false, status: 'invalid', error: 'Invalid claim token format.' });
    }
    const row = securityDb
      .prepare(
        `SELECT d.delivery_id, d.delivery_type, d.expires_at, d.claimed_at, d.revoked_at,
                a.role, a.assigned_state, a.assigned_district, a.status AS account_status, a.is_active
         FROM regional_credential_deliveries d
         JOIN regional_admin_accounts a ON a.id = d.account_id
         WHERE d.token_hash = ?`
      )
      .get(sha256Hex(rawToken)) as Record<string, any> | undefined;

    if (!row) {
      return res.status(404).json({ valid: false, status: 'not_found', error: 'One-time credential token not found.' });
    }
    if (row.claimed_at) {
      return res.status(410).json({ valid: false, status: 'claimed', error: 'This one-time credential link has already been claimed and wiped.' });
    }
    if (row.revoked_at) {
      return res.status(410).json({ valid: false, status: 'revoked', error: 'This credential delivery link was revoked by the Super Main Admin.' });
    }
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      return res.status(410).json({ valid: false, status: 'expired', error: 'This one-time credential link has expired.' });
    }
    if (row.account_status !== 'active' || row.is_active !== 1) {
      return res.status(403).json({ valid: false, status: 'blocked', error: 'Target account is blocked or deactivated.' });
    }

    return res.json({
      valid: true,
      status: 'unclaimed',
      deliveryType: row.delivery_type,
      role: row.role,
      assignedState: row.assigned_state,
      assignedDistrict: row.assigned_district || '',
      expiresAt: row.expires_at
    });
  });

  app.post('/api/regional-credentials/claim', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = securityAlerts.getClientIp(req);
    const limit = rateLimiter.checkAndRecord(`reg_claim:${clientIp}`, 15, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many credential claim attempts. Wait ${limit.retryAfterSeconds}s and try again.`
      });
    }

    const rawToken = String(req.body?.claimToken || '').trim();
    const expectedUsername = String(req.body?.username || '').trim().toLowerCase();
    if (!rawToken || rawToken.length < 12) {
      return res.status(400).json({ error: 'Valid one-time credential claim token is required.' });
    }

    const tokenHash = sha256Hex(rawToken);
    const now = new Date().toISOString();

    securityDb.exec('BEGIN IMMEDIATE');
    try {
      const row = securityDb
        .prepare(
          `SELECT d.*, a.status AS account_status, a.is_active
           FROM regional_credential_deliveries d
           JOIN regional_admin_accounts a ON a.id = d.account_id
           WHERE d.token_hash = ?`
        )
        .get(tokenHash) as Record<string, any> | undefined;

      if (!row) {
        securityDb.exec('ROLLBACK');
        return res.status(404).json({ error: 'One-time credential token not found.' });
      }
      if (row.claimed_at) {
        securityDb.exec('ROLLBACK');
        return res.status(410).json({
          error: 'This one-time credential token was already claimed and permanently wiped.'
        });
      }
      if (row.revoked_at) {
        securityDb.exec('ROLLBACK');
        return res.status(410).json({
          error: 'This one-time credential delivery token was revoked by the Super Main Admin.'
        });
      }
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        securityDb.exec('ROLLBACK');
        return res.status(410).json({
          error: 'This one-time credential delivery token has expired. Request a new reset from Super Main Admin.'
        });
      }
      if (row.account_status !== 'active' || row.is_active !== 1) {
        securityDb.exec('ROLLBACK');
        return res.status(403).json({
          error: 'This regional account is currently blocked or deactivated. Contact the Super Main Admin.'
        });
      }
      if (expectedUsername && expectedUsername !== String(row.username || '').toLowerCase()) {
        securityDb.exec('ROLLBACK');
        return res.status(403).json({ error: 'Provided username does not match this one-time credential token.' });
      }
      if (!row.encrypted_payload || !row.iv || !row.auth_tag) {
        securityDb.exec('ROLLBACK');
        return res.status(410).json({ error: 'Credential payload has already been wiped.' });
      }

      const credentials = decryptOneTimeCredentialPayload(
        sealKey,
        row.encrypted_payload,
        row.iv,
        row.auth_tag
      );

      const updateRes = securityDb
        .prepare(
          `UPDATE regional_credential_deliveries
           SET claimed_at = ?, claimed_ip = ?, encrypted_payload = '', iv = '', auth_tag = ''
           WHERE delivery_id = ? AND claimed_at IS NULL`
        )
        .run(now, clientIp, row.delivery_id);

      if (Number(updateRes.changes || 0) !== 1) {
        securityDb.exec('ROLLBACK');
        return res.status(410).json({ error: 'Credential token was concurrently claimed.' });
      }

      securityDb.exec('COMMIT');

      addAuditLog(
        'REGIONAL_CREDENTIAL_HANDOFF',
        `ONE-TIME CREDENTIAL CLAIMED & WIPED: ${row.username} (${credentials.role} · ${credentials.assignedState}) [delivery=${row.delivery_id}]`
      );

      return res.json({
        claimed: true,
        deliveryId: row.delivery_id,
        claimedAt: now,
        credentials: {
          username: credentials.username,
          password: credentials.password,
          role: credentials.role,
          displayName: credentials.displayName,
          assignedState: credentials.assignedState,
          assignedDistrict: credentials.assignedDistrict || ''
        },
        securityNotice:
          'Credentials shown once only and immediately wiped from server memory and database. Password changes, forgot-password, and resets are restricted strictly to Super Main Admin.'
      });
    } catch (err) {
      try {
        securityDb.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to claim one-time credentials.'
      });
    }
  });

  // =========================================================================
  // 3. HARD SERVER-SIDE DENIAL OF SELF-SERVICE CREDENTIAL ACTIONS FOR REGIONAL ADMINS
  // =========================================================================
  const blockForbiddenSelfService = (actionName: string) => (req: express.Request, res: express.Response) => {
    const session = getAdminSession(req);
    const actorLabel = session
      ? `${session.role}:${session.username || session.display_name}`
      : `unauthenticated:${String(req.body?.username || 'unknown')}`;
    addAuditLog(
      session?.display_name || 'SECURITY',
      `BLOCKED FORBIDDEN REGIONAL SELF-SERVICE (${actionName}): ${actorLabel}`
    );
    void securityAlerts.recordAndAlert({
      eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
      severity: 'HIGH',
      targetAccount: actorLabel,
      sourceIp: securityAlerts.getClientIp(req),
      userAgent: String(req.headers['user-agent'] || ''),
      summary: `Attempted forbidden regional self-service credential action: ${actionName}.`
    });
    return res.status(403).json({
      error:
        'Forbidden: State Admins and District Admins do not have password-change, forgot-password, account-creation, or credential-management permissions. Contact the Super Main Admin.'
    });
  };

  app.post('/api/regional-portal/change-password', blockForbiddenSelfService('CHANGE_PASSWORD'));
  app.post('/api/regional-portal/forgot-password', blockForbiddenSelfService('FORGOT_PASSWORD'));
  app.post('/api/regional-portal/accounts', blockForbiddenSelfService('CREATE_ACCOUNT'));
  app.post('/api/regional-portal/reset-password', blockForbiddenSelfService('RESET_PASSWORD'));

  // =========================================================================
  // 4. JURISDICTION-SCOPED STATE / DISTRICT ADMIN PORTAL APIs (RIGHT PANEL)
  // =========================================================================
  function requireRegionalOrMainPortalSession(req: express.Request, res: express.Response) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({ error: 'Regional Admin or Super Main Admin authentication required.' });
      return null;
    }
    if (
      session.role === 'main_admin' ||
      (session.role === 'state_admin' && session.assigned_state) ||
      (session.role === 'district_admin' && session.assigned_state && session.assigned_district)
    ) {
      return session;
    }
    addAuditLog(session.display_name, `BLOCKED REGIONAL PORTAL ACCESS by role ${session.role}`);
    res.status(403).json({
      error: 'Forbidden: Portal restricted to authorized State Admins, District Admins, and Super Main Admin.'
    });
    return null;
  }

  function isRecordInCallerJurisdiction(
    session: NonNullable<ReturnType<typeof requireRegionalOrMainPortalSession>>,
    recState: string,
    recDistrict: string
  ): boolean {
    if (session.role === 'main_admin') return true;
    const sameState =
      normalizeGeo(recState).toLowerCase() === normalizeGeo(session.assigned_state).toLowerCase();
    if (!sameState) return false;
    if (session.role === 'state_admin') return true;
    if (session.role === 'district_admin') {
      return (
        normalizeGeo(recDistrict).toLowerCase() ===
        normalizeGeo(session.assigned_district).toLowerCase()
      );
    }
    return false;
  }

  app.get('/api/regional-portal/overview', (req, res) => {
    const session = requireRegionalOrMainPortalSession(req, res);
    if (!session) return;

    const reqState = normalizeGeo(req.query.state);
    const reqDistrict = normalizeGeo(req.query.district);
    if (session.role === 'state_admin') {
      if (reqState && reqState.toLowerCase() !== normalizeGeo(session.assigned_state).toLowerCase()) {
        addAuditLog(session.display_name, `BLOCKED CROSS-STATE OVERVIEW READ: "${reqState}"`);
        return res.status(403).json({
          error: `Forbidden: State Admin access is strictly restricted to ${session.assigned_state}.`
        });
      }
    } else if (session.role === 'district_admin') {
      if (
        (reqState && reqState.toLowerCase() !== normalizeGeo(session.assigned_state).toLowerCase()) ||
        (reqDistrict && reqDistrict.toLowerCase() !== normalizeGeo(session.assigned_district).toLowerCase())
      ) {
        addAuditLog(
          session.display_name,
          `BLOCKED CROSS-DISTRICT OVERVIEW READ: "${reqDistrict}, ${reqState}"`
        );
        return res.status(403).json({
          error: `Forbidden: District Admin access is strictly restricted to ${session.assigned_district}, ${session.assigned_state}.`
        });
      }
    }

    const perms =
      session.role === 'main_admin'
        ? { ...DEFAULT_REGIONAL_PERMISSIONS }
        : parseRegionalPermissionsJson(session.permissions_json);

    let linkedStateAdminName: string | null = null;
    let managedDistrictAdmins: Array<{
      id: string;
      username: string;
      displayName: string;
      assignedDistrict: string;
      status: string;
    }> = [];

    if (session.role === 'state_admin' && session.assigned_state) {
      const distRows = securityDb
        .prepare(
          `SELECT id, username, display_name, assigned_district, status, is_active
           FROM regional_admin_accounts
           WHERE role = 'district_admin' AND LOWER(assigned_state) = LOWER(?)
           ORDER BY assigned_district ASC`
        )
        .all(session.assigned_state) as Array<Record<string, any>>;
      managedDistrictAdmins = distRows.map((d) => ({
        id: d.id,
        username: d.username,
        displayName: d.display_name,
        assignedDistrict: d.assigned_district,
        status: d.status || (d.is_active === 1 ? 'active' : 'deactivated')
      }));
    } else if (session.role === 'district_admin' && session.assigned_state) {
      const stRow = securityDb
        .prepare(
          `SELECT display_name, username FROM regional_admin_accounts
           WHERE role = 'state_admin' AND LOWER(assigned_state) = LOWER(?) AND status = 'active'
           ORDER BY created_at ASC LIMIT 1`
        )
        .get(session.assigned_state) as { display_name: string; username: string } | undefined;
      if (stRow) {
        linkedStateAdminName = `${stRow.display_name} (${stRow.username})`;
      }
    }

    const scopeClauses: string[] = [];
    const scopeParams: string[] = [];
    if (session.role === 'state_admin' && session.assigned_state) {
      scopeClauses.push('LOWER(state) = LOWER(?)');
      scopeParams.push(session.assigned_state);
    } else if (session.role === 'district_admin' && session.assigned_state && session.assigned_district) {
      scopeClauses.push('LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)');
      scopeParams.push(session.assigned_state, session.assigned_district);
    }
    const whereSql = scopeClauses.length > 0 ? `WHERE ${scopeClauses.join(' AND ')}` : '';

    const appStats = kotaGroupDb
      .prepare(
        `SELECT COUNT(*) as total,
                SUM(CASE WHEN LOWER(status) = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN LOWER(status) = 'pending' THEN 1 ELSE 0 END) as pending
         FROM kota_partner_applications ${whereSql}`
      )
      .get(...scopeParams) as Record<string, number>;

    const districtSummary = perms.canViewJurisdictionReports
      ? (kotaGroupDb
          .prepare(
            `SELECT state, district,
                    COUNT(*) as total_applications,
                    SUM(CASE WHEN LOWER(status) = 'approved' THEN 1 ELSE 0 END) as approved_count,
                    SUM(CASE WHEN LOWER(status) = 'pending' THEN 1 ELSE 0 END) as pending_count
             FROM kota_partner_applications
             ${whereSql}
             GROUP BY state, district
             ORDER BY total_applications DESC, district ASC
             LIMIT 50`
          )
          .all(...scopeParams) as Array<Record<string, any>>)
      : [];

    const recentAuditRows = kotaGroupDb
      .prepare(
        `SELECT timestamp, actor, entry FROM kota_group_audit_logs
         ORDER BY id DESC LIMIT 25`
      )
      .all() as Array<{ timestamp: string; actor: string; entry: string }>;

    const scopedAudits =
      session.role === 'main_admin'
        ? recentAuditRows
        : recentAuditRows.filter((a) => {
            const hay = `${a.actor} ${a.entry}`.toLowerCase();
            if (session.role === 'district_admin') {
              return (
                hay.includes(String(session.assigned_district || '').toLowerCase()) ||
                a.actor.toLowerCase() === session.display_name.toLowerCase()
              );
            }
            return (
              hay.includes(String(session.assigned_state || '').toLowerCase()) ||
              a.actor.toLowerCase() === session.display_name.toLowerCase()
            );
          });

    return res.json({
      account: {
        role: session.role,
        displayName: session.display_name,
        username: session.username || null,
        assignedState: session.assigned_state || null,
        assignedDistrict: session.assigned_district || null,
        linkedStateAdminName,
        expiresAt: session.expires_at || null
      },
      permissions: perms,
      restrictedCapabilities: RESTRICTED_REGIONAL_CAPABILITIES,
      metrics: {
        totalApplications: Number(appStats?.total || 0),
        approvedApplications: Number(appStats?.approved || 0),
        pendingApplications: Number(appStats?.pending || 0),
        linkedDistrictAdminsCount: managedDistrictAdmins.length
      },
      managedDistrictAdmins,
      districtSummary,
      recentRegionalLogs: scopedAudits.slice(0, 12)
    });
  });

  app.get('/api/regional-portal/applications', (req, res) => {
    const session = requireRegionalOrMainPortalSession(req, res);
    if (!session) return;

    const perms =
      session.role === 'main_admin'
        ? { ...DEFAULT_REGIONAL_PERMISSIONS }
        : parseRegionalPermissionsJson(session.permissions_json);

    if (!perms.canViewScopedApplications) {
      return res.status(403).json({
        error: 'Forbidden: Your account does not have permission to view scoped applications.'
      });
    }

    const reqState = normalizeGeo(req.query.state);
    const reqDistrict = normalizeGeo(req.query.district);
    if (session.role === 'state_admin' && reqState) {
      if (reqState.toLowerCase() !== normalizeGeo(session.assigned_state).toLowerCase()) {
        addAuditLog(session.display_name, `BLOCKED CROSS-STATE APP QUERY: "${reqState}"`);
        return res.status(403).json({
          error: `Forbidden: State Admin cannot query applications in ${reqState}.`
        });
      }
    }
    if (session.role === 'district_admin') {
      if (
        (reqState && reqState.toLowerCase() !== normalizeGeo(session.assigned_state).toLowerCase()) ||
        (reqDistrict && reqDistrict.toLowerCase() !== normalizeGeo(session.assigned_district).toLowerCase())
      ) {
        addAuditLog(
          session.display_name,
          `BLOCKED CROSS-DISTRICT APP QUERY: "${reqDistrict}, ${reqState}"`
        );
        return res.status(403).json({
          error: `Forbidden: District Admin cannot query applications outside ${session.assigned_district}, ${session.assigned_state}.`
        });
      }
    }

    const clauses: string[] = [];
    const params: string[] = [];
    if (session.role === 'state_admin' && session.assigned_state) {
      clauses.push('LOWER(state) = LOWER(?)');
      params.push(session.assigned_state);
      if (reqDistrict && reqDistrict !== 'all') {
        clauses.push('LOWER(district) = LOWER(?)');
        params.push(reqDistrict);
      }
    } else if (session.role === 'district_admin' && session.assigned_state && session.assigned_district) {
      clauses.push('LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)');
      params.push(session.assigned_state, session.assigned_district);
    } else {
      if (reqState && reqState !== 'all') {
        clauses.push('LOWER(state) = LOWER(?)');
        params.push(reqState);
      }
      if (reqDistrict && reqDistrict !== 'all') {
        clauses.push('LOWER(district) = LOWER(?)');
        params.push(reqDistrict);
      }
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = kotaGroupDb
      .prepare(
        `SELECT id, company_id, applicant_name, mobile, email, state, district, status, submitted_at, updated_at, payload_json
         FROM kota_partner_applications
         ${whereSql}
         ORDER BY submitted_at DESC
         LIMIT 150`
      )
      .all(...params) as Array<Record<string, any>>;

    const isMain = session.role === 'main_admin';
    const items = rows.map((r) => {
      let parsed: Record<string, any> = {};
      try {
        parsed = JSON.parse(r.payload_json);
      } catch {
        parsed = {};
      }
      return {
        id: r.id,
        refNo: parsed.refNo || r.id,
        companyId: r.company_id,
        companyName: parsed.companyName || r.company_id,
        categoryLabel: parsed.categoryLabel || '',
        applicantName: r.applicant_name,
        maskedMobile: isMain ? r.mobile : maskPhone(r.mobile),
        maskedEmail: isMain ? r.email : maskEmail(r.email),
        state: r.state,
        district: r.district,
        taluka: parsed.taluka || parsed.mandal || '',
        village: parsed.village || '',
        status: r.status,
        workflowStatus: parsed.workflowStatus || r.status,
        submittedAt: r.submitted_at,
        regionalVerification: parsed.regionalVerification || null
      };
    });

    return res.json({
      applications: items,
      scope: {
        role: session.role,
        assignedState: session.assigned_state || null,
        assignedDistrict: session.assigned_district || null
      }
    });
  });

  app.post('/api/regional-portal/applications/:id/verify', (req, res) => {
    const session = requireRegionalOrMainPortalSession(req, res);
    if (!session) return;

    const perms =
      session.role === 'main_admin'
        ? { ...DEFAULT_REGIONAL_PERMISSIONS }
        : parseRegionalPermissionsJson(session.permissions_json);

    if (!perms.canVerifyJurisdictionRecords) {
      return res.status(403).json({
        error: 'Forbidden: Your account does not have permission to record regional field verification.'
      });
    }

    const row = kotaGroupDb
      .prepare('SELECT * FROM kota_partner_applications WHERE id = ?')
      .get(req.params.id) as Record<string, any> | undefined;
    if (!row) {
      return res.status(404).json({ error: 'Application record not found.' });
    }

    if (!isRecordInCallerJurisdiction(session, row.state, row.district)) {
      addAuditLog(
        session.display_name,
        `BLOCKED OUT-OF-JURISDICTION VERIFICATION ATTEMPT on ${row.id} (${row.district}, ${row.state})`
      );
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.username || session.display_name}`,
        sourceIp: securityAlerts.getClientIp(req),
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `Regional admin (${session.role} · ${session.assigned_district || session.assigned_state}) attempted out-of-jurisdiction verification on ${row.id} (${row.district}, ${row.state}).`
      });
      return res.status(403).json({
        error: 'Forbidden: You can only verify applications inside your assigned State/District.'
      });
    }

    const verificationStatus = String(req.body?.verificationStatus || '').trim();
    if (!['Field Verified', 'Needs Clarification', 'Escalated to Super Main Admin'].includes(verificationStatus)) {
      return res.status(400).json({
        error: 'Verification status must be "Field Verified", "Needs Clarification", or "Escalated to Super Main Admin".'
      });
    }

    const note = String(req.body?.note || '').trim().slice(0, 400);
    const now = new Date().toISOString();
    let parsed: Record<string, any> = {};
    try {
      parsed = JSON.parse(row.payload_json);
    } catch {
      parsed = {};
    }

    parsed.regionalVerification = {
      status: verificationStatus,
      note,
      verifiedBy: session.display_name,
      verifiedByRole: session.role,
      verifiedByUsername: session.username || session.display_name,
      jurisdiction: [session.assigned_district, session.assigned_state].filter(Boolean).join(', ') || 'All India',
      verifiedAt: now
    };

    kotaGroupDb
      .prepare('UPDATE kota_partner_applications SET updated_at = ?, payload_json = ? WHERE id = ?')
      .run(now, JSON.stringify(parsed), row.id);

    addKotaGroupAuditLog(
      kotaGroupDb,
      session.display_name,
      `Regional verification "${verificationStatus}" recorded on ${parsed.refNo || row.id} (${row.district}, ${row.state})`
    );
    addAuditLog(
      session.display_name,
      `REGIONAL VERIFICATION (${session.role}): ${parsed.refNo || row.id} -> ${verificationStatus}`
    );

    return res.json({
      verified: true,
      applicationId: row.id,
      regionalVerification: parsed.regionalVerification
    });
  });
}
