import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';
import type { DatabaseSync } from 'node:sqlite';

export interface MainAdminAuthDeps {
  db: DatabaseSync;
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
    expires_at?: string | null;
  } | null;
  getMainAdminEmail: () => string;
  getMainAdminDisplayName: () => string;
  getMainAdminTrustReg: () => string;
  addAuditLog: (actor: string, entry: string) => void;
  securityAlerts: {
    getClientIp: (req: express.Request) => string;
    recordAndAlert: (params: any) => Promise<any>;
    trackAuthFailure: (params: any) => Promise<any>;
    trackAuthSuccess: (params: any) => Promise<void>;
  };
}

const BCRYPT_PASSWORD_ROUNDS = 12;
const BCRYPT_AUX_ROUNDS = 10;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function getMainAdminSessionTtlMinutes(): number {
  const raw = Number(process.env.MAIN_ADMIN_SESSION_TTL_MINUTES || 240);
  if (!Number.isFinite(raw)) return 240;
  return Math.max(15, Math.min(1440, Math.floor(raw)));
}

export function getRegionalSessionTtlMinutes(): number {
  const raw = Number(process.env.REGIONAL_ADMIN_SESSION_TTL_MINUTES || 480);
  if (!Number.isFinite(raw)) return 480;
  return Math.max(30, Math.min(1440, Math.floor(raw)));
}

export function computeSessionExpiryIso(ttlMinutes: number): string {
  return new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();
}

export function hashPasswordBcrypt(plain: string, rounds = BCRYPT_PASSWORD_ROUNDS): { hash: string; salt: string } {
  const salt = bcrypt.genSaltSync(rounds);
  const hash = bcrypt.hashSync(plain, salt);
  return { hash, salt: `bcrypt-${rounds}` };
}

export function isBcryptHash(hash: string | null | undefined): boolean {
  if (!hash) return false;
  return hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$');
}

export function verifySecretFlexible(
  plain: string,
  expectedHash: string | null | undefined,
  legacySalt: string | null | undefined
): { valid: boolean; needsRehashToBcrypt: boolean } {
  if (!plain || !expectedHash) {
    return { valid: false, needsRehashToBcrypt: false };
  }
  if (isBcryptHash(expectedHash)) {
    try {
      const ok = bcrypt.compareSync(plain, expectedHash);
      return { valid: ok, needsRehashToBcrypt: false };
    } catch {
      return { valid: false, needsRehashToBcrypt: false };
    }
  }
  if (legacySalt) {
    try {
      const derived = crypto.scryptSync(plain, legacySalt, 64);
      const expected = Buffer.from(expectedHash, 'hex');
      if (derived.length === expected.length && crypto.timingSafeEqual(derived, expected)) {
        return { valid: true, needsRehashToBcrypt: true };
      }
    } catch {
      return { valid: false, needsRehashToBcrypt: false };
    }
  }
  return { valid: false, needsRehashToBcrypt: false };
}

export function validateStrongPassword(password: string): { valid: boolean; error?: string } {
  if (typeof password !== 'string' || password.length < 10) {
    return { valid: false, error: 'Password must be at least 10 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, error: 'Password must not exceed 128 characters.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must include at least one uppercase letter (A-Z).' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must include at least one lowercase letter (a-z).' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must include at least one number (0-9).' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, error: 'Password must include at least one special character (e.g. !@#$%&*).' };
  }
  return { valid: true };
}

// =========================================================================
// RFC 6238 TOTP (Authenticator App MFA) + Backup Recovery Codes
// =========================================================================

export function generateBase32Secret(byteLength = 20): string {
  const bytes = crypto.randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(secret: string): Buffer {
  const cleaned = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function computeHotp(secretBuffer: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8);
  const high = Math.floor(counter / 0x100000000);
  const low = counter >>> 0;
  counterBuf.writeUInt32BE(high, 0);
  counterBuf.writeUInt32BE(low, 4);

  const hmac = crypto.createHmac('sha1', secretBuffer).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1000000).padStart(6, '0');
}

export function verifyTotpCode(secretBase32: string, codeInput: string, windowSteps = 1): boolean {
  const cleanCode = String(codeInput || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode) || !secretBase32) return false;
  const keyBuf = decodeBase32(secretBase32);
  if (keyBuf.length === 0) return false;

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const expected = computeHotp(keyBuf, currentStep + delta);
    const a = Buffer.from(cleanCode, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }
  return false;
}

export function generateBackupCodes(count = 8): {
  plainCodes: string[];
  hashedEntries: Array<{ hash: string; used: boolean }>;
} {
  const plainCodes: string[] = [];
  const hashedEntries: Array<{ hash: string; used: boolean }> = [];
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let i = 0; i < count; i++) {
    let raw = '';
    const bytes = crypto.randomBytes(8);
    for (let j = 0; j < 8; j++) {
      raw += alphabet[bytes[j] % alphabet.length];
    }
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    plainCodes.push(formatted);
    hashedEntries.push({
      hash: hashPasswordBcrypt(formatted, BCRYPT_AUX_ROUNDS).hash,
      used: false
    });
  }
  return { plainCodes, hashedEntries };
}

// =========================================================================
// In-Memory Sliding Window Rate Limiter for Auth Routes
// =========================================================================

interface RateBucket {
  timestamps: number[];
}

export function createAuthRateLimiter() {
  const buckets = new Map<string, RateBucket>();

  const checkAndRecord = (
    key: string,
    maxRequests: number,
    windowMs: number
  ): { allowed: boolean; remaining: number; retryAfterSeconds: number } => {
    const now = Date.now();
    const cutoff = now - windowMs;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { timestamps: [] };
      buckets.set(key, bucket);
    }
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= maxRequests) {
      const oldest = bucket.timestamps[0] || now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    bucket.timestamps.push(now);

    if (buckets.size > 5000) {
      for (const [k, v] of buckets.entries()) {
        if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] <= cutoff) {
          buckets.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - bucket.timestamps.length),
      retryAfterSeconds: 0
    };
  };

  return { checkAndRecord };
}

export function ensureMainAdminSecuritySchema(db: DatabaseSync): void {
  const alterStatements = [
    "ALTER TABLE main_admin_credentials ADD COLUMN password_algorithm TEXT NOT NULL DEFAULT 'bcrypt'",
    'ALTER TABLE main_admin_credentials ADD COLUMN mfa_enabled INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE main_admin_credentials ADD COLUMN mfa_secret TEXT',
    'ALTER TABLE main_admin_credentials ADD COLUMN mfa_pending_secret TEXT',
    'ALTER TABLE main_admin_credentials ADD COLUMN mfa_backup_hashes_json TEXT',
    'ALTER TABLE main_admin_credentials ADD COLUMN mfa_enabled_at TEXT',
    'ALTER TABLE admin_sessions ADD COLUMN expires_at TEXT',
    'ALTER TABLE admin_sessions ADD COLUMN last_seen_at TEXT'
  ];

  for (const sql of alterStatements) {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS main_admin_mfa_challenges (
      challenge_id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      challenge_token TEXT UNIQUE NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
}

export function verifyDatabaseAuthHealth(db: DatabaseSync): {
  databaseVerified: boolean;
  backendVerified: boolean;
  missingTables: string[];
} {
  const required = [
    'main_admin_credentials',
    'admin_sessions',
    'main_admin_recovery_challenges',
    'main_admin_mfa_challenges'
  ];
  try {
    const rows = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all() as Array<{ name: string }>;
    const existing = new Set(rows.map((r) => r.name));
    const missingTables = required.filter((t) => !existing.has(t));
    const credRow = db
      .prepare("SELECT id FROM main_admin_credentials WHERE id = 'primary'")
      .get() as { id?: string } | undefined;
    const databaseVerified = missingTables.length === 0 && Boolean(credRow?.id);
    return {
      databaseVerified,
      backendVerified: databaseVerified,
      missingTables
    };
  } catch {
    return {
      databaseVerified: false,
      backendVerified: false,
      missingTables: required
    };
  }
}

export function registerMainAdminAuthExtensions(
  app: express.Express,
  deps: MainAdminAuthDeps,
  rateLimiter: ReturnType<typeof createAuthRateLimiter>
): void {
  const { db, getAdminSession, getMainAdminEmail, getMainAdminDisplayName, addAuditLog, securityAlerts } = deps;

  const requireMainAdmin = (req: express.Request, res: express.Response, actionLabel: string) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({ error: 'Main Admin authentication required.', code: 'UNAUTHENTICATED' });
      return null;
    }
    if (session.role !== 'main_admin') {
      addAuditLog(session.display_name, `BLOCKED ${actionLabel} by ${session.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Subordinate role (${session.role}) attempted Main Admin security operation: ${actionLabel}.`
      });
      res.status(403).json({
        error: 'Forbidden: Only the authorized Main Admin account can manage Main Admin security and MFA settings.',
        code: 'FORBIDDEN_ROLE'
      });
      return null;
    }
    return session;
  };

  // POST /api/kect/admin/login/mfa-verify
  app.post('/api/kect/admin/login/mfa-verify', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const existingCaller = getAdminSession(req);
    if (existingCaller && existingCaller.role !== 'main_admin') {
      addAuditLog(existingCaller.display_name, `BLOCKED MAIN ADMIN MFA VERIFY by ${existingCaller.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${existingCaller.role}:${existingCaller.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Main-Admin role (${existingCaller.role}) attempted Main Admin MFA verification.`
      });
      return res.status(403).json({
        error: 'Forbidden: State Admins and District Admins cannot authenticate as Main Admin.'
      });
    }

    const limit = rateLimiter.checkAndRecord(`mfa_verify:${clientIp}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      void securityAlerts.recordAndAlert({
        eventType: 'SUSPICIOUS_ACCOUNT_ACTIVITY',
        severity: 'HIGH',
        targetAccount: `main_admin_mfa:${clientIp}`,
        sourceIp: clientIp,
        userAgent,
        summary: 'Rate limit triggered on Main Admin MFA verification.'
      });
      return res.status(429).json({
        error: `Too many verification requests. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMITED',
        retryAfterSeconds: limit.retryAfterSeconds
      });
    }

    const { challengeToken, code, backupCode } = req.body || {};
    const cleanToken = String(challengeToken || '').trim();
    if (!cleanToken) {
      return res.status(400).json({ error: 'MFA challenge token is required.' });
    }

    const ch = db
      .prepare('SELECT * FROM main_admin_mfa_challenges WHERE challenge_token = ?')
      .get(cleanToken) as
      | {
          challenge_id: string;
          email: string;
          challenge_token: string;
          attempts: number;
          expires_at: string;
          used: number;
        }
      | undefined;

    if (!ch || ch.used !== 0 || new Date(ch.expires_at).getTime() <= Date.now()) {
      return res.status(401).json({
        error: 'MFA challenge has expired or is invalid. Please sign in with your password again.',
        code: 'MFA_CHALLENGE_EXPIRED'
      });
    }

    const creds = db
      .prepare('SELECT * FROM main_admin_credentials WHERE id = ?')
      .get('primary') as
      | {
          email: string;
          display_name: string;
          mfa_enabled: number;
          mfa_secret: string | null;
          mfa_backup_hashes_json: string | null;
          must_change_password: number;
        }
      | undefined;

    if (!creds || creds.mfa_enabled !== 1 || !creds.mfa_secret) {
      return res.status(409).json({ error: 'Main Admin MFA is not active on this account.' });
    }

    let verified = false;
    let usedBackupIdx = -1;
    let backupEntries: Array<{ hash: string; used: boolean }> = [];

    const totpInput = typeof code === 'string' ? code.trim() : '';
    const backupInput = typeof backupCode === 'string' ? backupCode.trim().toUpperCase() : '';

    if (totpInput && verifyTotpCode(creds.mfa_secret, totpInput, 1)) {
      verified = true;
    } else if (backupInput && creds.mfa_backup_hashes_json) {
      try {
        backupEntries = JSON.parse(creds.mfa_backup_hashes_json) as Array<{ hash: string; used: boolean }>;
        for (let i = 0; i < backupEntries.length; i++) {
          const entry = backupEntries[i];
          if (!entry.used && verifySecretFlexible(backupInput, entry.hash, null).valid) {
            verified = true;
            usedBackupIdx = i;
            break;
          }
        }
      } catch {
        backupEntries = [];
      }
    }

    if (!verified) {
      const nextAttempts = (ch.attempts || 0) + 1;
      const exhausted = nextAttempts >= 5;
      db.prepare('UPDATE main_admin_mfa_challenges SET attempts = ?, used = ? WHERE challenge_id = ?').run(
        nextAttempts,
        exhausted ? 1 : 0,
        ch.challenge_id
      );
      addAuditLog('SECURITY', `FAILED MAIN ADMIN MFA ATTEMPT (attempt ${nextAttempts})`);
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_mfa',
        identifier: creds.email,
        sourceIp: clientIp,
        userAgent,
        reason: exhausted ? 'Main Admin MFA challenge exhausted after 5 failed attempts' : 'Invalid MFA verification code',
        unauthorizedTarget: true
      });
      return res.status(exhausted ? 429 : 401).json({
        error: exhausted
          ? 'Too many incorrect MFA codes. Please re-authenticate with your email and password.'
          : 'Invalid 6-digit authenticator code or backup code.',
        code: exhausted ? 'MFA_ATTEMPTS_EXHAUSTED' : 'INVALID_MFA_CODE'
      });
    }

    // Mark challenge consumed
    db.prepare('UPDATE main_admin_mfa_challenges SET used = 1 WHERE challenge_id = ?').run(ch.challenge_id);

    if (usedBackupIdx >= 0) {
      backupEntries[usedBackupIdx].used = true;
      db.prepare('UPDATE main_admin_credentials SET mfa_backup_hashes_json = ?, updated_at = ? WHERE id = ?').run(
        JSON.stringify(backupEntries),
        new Date().toISOString(),
        'primary'
      );
      addAuditLog(creds.display_name, 'Main Admin signed in using a single-use MFA backup code');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date().toISOString();
    const ttlMinutes = getMainAdminSessionTtlMinutes();
    const expiresAt = computeSessionExpiryIso(ttlMinutes);

    db.prepare(
      `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at)
       VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
    ).run(token, creds.display_name, creds.email, now, expiresAt, now);

    void securityAlerts.trackAuthSuccess({
      scope: 'main_admin_portal_mfa',
      role: 'main_admin',
      identifier: creds.email,
      sourceIp: clientIp,
      userAgent
    });
    addAuditLog(creds.display_name, 'Authenticated session started with MFA verification (main_admin)');

    const backupCodesRemaining = backupEntries.length
      ? backupEntries.filter((b) => !b.used).length
      : (() => {
          try {
            const parsed = creds.mfa_backup_hashes_json ? JSON.parse(creds.mfa_backup_hashes_json) : [];
            return Array.isArray(parsed) ? parsed.filter((b: any) => !b.used).length : 0;
          } catch {
            return 0;
          }
        })();

    return res.json({
      token,
      role: 'main_admin',
      displayName: creds.display_name,
      email: creds.email,
      mustChangePassword: creds.must_change_password === 1,
      authenticatedAt: now,
      expiresAt,
      sessionTtlMinutes: ttlMinutes,
      mfaEnabled: true,
      mfaVerified: true,
      backupCodeUsed: usedBackupIdx >= 0,
      backupCodesRemaining
    });
  });

  // GET /api/kect/admin/mfa/status
  app.get('/api/kect/admin/mfa/status', (req, res) => {
    const session = requireMainAdmin(req, res, 'VIEW MFA STATUS');
    if (!session) return;

    const creds = db
      .prepare(
        `SELECT id, initialized, mfa_enabled, mfa_backup_hashes_json, mfa_enabled_at, email
         FROM main_admin_credentials
         WHERE id = ?`
      )
      .get('primary') as
      | {
          id: string;
          initialized: number;
          mfa_enabled: number;
          mfa_backup_hashes_json: string | null;
          mfa_enabled_at: string | null;
          email: string;
        }
      | undefined;

    let backupCodesRemaining = 0;
    try {
      const arr = creds?.mfa_backup_hashes_json ? JSON.parse(creds.mfa_backup_hashes_json) : [];
      if (Array.isArray(arr)) {
        backupCodesRemaining = arr.filter((item: any) => !item.used).length;
      }
    } catch {
      backupCodesRemaining = 0;
    }

    return res.json({
      accountId: creds?.id || 'primary',
      role: 'main_admin',
      displayLabel: 'Super Main Admin',
      initialized: creds?.initialized === 1,
      mfaEnabled: creds?.mfa_enabled === 1,
      mfaMethod: creds?.mfa_enabled === 1 ? 'totp' : null,
      mfaSupported: true,
      mfaEnabledAt: creds?.mfa_enabled_at || null,
      backupCodesRemaining,
      accountEmail: creds?.email || getMainAdminEmail(),
      sessionExpiresAt: session.expires_at || null,
      sessionTtlMinutes: getMainAdminSessionTtlMinutes()
    });
  });

  // POST /api/kect/admin/mfa/enroll
  app.post('/api/kect/admin/mfa/enroll', async (req, res) => {
    const session = requireMainAdmin(req, res, 'ENROLL MFA');
    if (!session) return;

    const clientIp = securityAlerts.getClientIp(req);
    const limit = rateLimiter.checkAndRecord(`mfa_enroll:${clientIp}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many MFA enrollment requests. Wait ${limit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED'
      });
    }

    const secret = generateBase32Secret(20);
    const email = getMainAdminEmail();
    const issuer = 'KOTA GROUP INDIA';
    const otpauthUri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(
      email
    )}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;

    let qrDataUrl = '';
    try {
      qrDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' }
      });
    } catch {
      qrDataUrl = '';
    }

    db.prepare('UPDATE main_admin_credentials SET mfa_pending_secret = ?, updated_at = ? WHERE id = ?').run(
      secret,
      new Date().toISOString(),
      'primary'
    );

    addAuditLog(session.display_name, 'Initiated TOTP Authenticator MFA enrollment');

    return res.json({
      otpauthUri,
      qrDataUrl,
      manualSecret: secret,
      issuer,
      accountLabel: email
    });
  });

  // POST /api/kect/admin/mfa/confirm
  app.post('/api/kect/admin/mfa/confirm', (req, res) => {
    const session = requireMainAdmin(req, res, 'CONFIRM MFA ENROLLMENT');
    if (!session) return;

    const code = String(req.body?.code || '').trim();
    const creds = db
      .prepare('SELECT mfa_pending_secret FROM main_admin_credentials WHERE id = ?')
      .get('primary') as { mfa_pending_secret: string | null } | undefined;

    if (!creds?.mfa_pending_secret) {
      return res.status(400).json({ error: 'No pending MFA enrollment found. Start MFA setup first.' });
    }

    if (!verifyTotpCode(creds.mfa_pending_secret, code, 1)) {
      return res.status(401).json({
        error: 'Verification code did not match your authenticator app. Ensure device time is synced and try again.'
      });
    }

    const now = new Date().toISOString();
    const { plainCodes, hashedEntries } = generateBackupCodes(8);

    db.prepare(
      `UPDATE main_admin_credentials
       SET mfa_enabled = 1, mfa_secret = ?, mfa_pending_secret = NULL,
           mfa_backup_hashes_json = ?, mfa_enabled_at = ?, updated_at = ?
       WHERE id = 'primary'`
    ).run(creds.mfa_pending_secret, JSON.stringify(hashedEntries), now, now);

    addAuditLog(session.display_name, 'Enabled TOTP Multi-Factor Authentication (MFA) for Main Admin');
    void securityAlerts.recordAndAlert({
      eventType: 'SENSITIVE_ACCOUNT_CHANGE',
      severity: 'HIGH',
      targetAccount: `main_admin:${getMainAdminEmail()}`,
      sourceIp: securityAlerts.getClientIp(req),
      userAgent: String(req.headers['user-agent'] || ''),
      summary: 'Multi-Factor Authentication (TOTP) was enabled on the Main Admin account.'
    });

    return res.json({
      mfaEnabled: true,
      mfaEnabledAt: now,
      backupCodes: plainCodes,
      backupCodesRemaining: plainCodes.length
    });
  });

  // POST /api/kect/admin/mfa/regenerate-backup-codes
  app.post('/api/kect/admin/mfa/regenerate-backup-codes', (req, res) => {
    const session = requireMainAdmin(req, res, 'REGENERATE MFA BACKUP CODES');
    if (!session) return;

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const creds = db
      .prepare('SELECT mfa_enabled, password_hash, password_salt FROM main_admin_credentials WHERE id = ?')
      .get('primary') as
      | { mfa_enabled: number; password_hash: string | null; password_salt: string | null }
      | undefined;

    if (!creds || creds.mfa_enabled !== 1) {
      return res.status(400).json({ error: 'Enable Authenticator MFA before regenerating backup codes.' });
    }
    const check = verifySecretFlexible(currentPassword, creds.password_hash, creds.password_salt);
    if (!check.valid) {
      return res.status(401).json({ error: 'Current password verification failed.' });
    }

    const { plainCodes, hashedEntries } = generateBackupCodes(8);
    db.prepare('UPDATE main_admin_credentials SET mfa_backup_hashes_json = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(hashedEntries),
      new Date().toISOString(),
      'primary'
    );
    addAuditLog(session.display_name, 'Regenerated Main Admin MFA single-use backup codes');

    return res.json({
      backupCodes: plainCodes,
      backupCodesRemaining: plainCodes.length
    });
  });

  // POST /api/kect/admin/mfa/disable
  app.post('/api/kect/admin/mfa/disable', (req, res) => {
    const session = requireMainAdmin(req, res, 'DISABLE MFA');
    if (!session) return;

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    const creds = db
      .prepare('SELECT mfa_enabled, mfa_secret, password_hash, password_salt FROM main_admin_credentials WHERE id = ?')
      .get('primary') as
      | {
          mfa_enabled: number;
          mfa_secret: string | null;
          password_hash: string | null;
          password_salt: string | null;
        }
      | undefined;

    if (!creds || creds.mfa_enabled !== 1) {
      return res.status(400).json({ error: 'MFA is already disabled.' });
    }

    const passCheck = verifySecretFlexible(currentPassword, creds.password_hash, creds.password_salt);
    if (!passCheck.valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (!creds.mfa_secret || !verifyTotpCode(creds.mfa_secret, code, 1)) {
      return res.status(401).json({ error: 'Valid 6-digit authenticator code is required to disable MFA.' });
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE main_admin_credentials
       SET mfa_enabled = 0, mfa_secret = NULL, mfa_pending_secret = NULL, mfa_backup_hashes_json = NULL, mfa_enabled_at = NULL, updated_at = ?
       WHERE id = 'primary'`
    ).run(now);

    addAuditLog(session.display_name, 'Disabled TOTP Multi-Factor Authentication on Main Admin account');
    void securityAlerts.recordAndAlert({
      eventType: 'SENSITIVE_ACCOUNT_CHANGE',
      severity: 'HIGH',
      targetAccount: `main_admin:${getMainAdminEmail()}`,
      sourceIp: securityAlerts.getClientIp(req),
      userAgent: String(req.headers['user-agent'] || ''),
      summary: 'Multi-Factor Authentication (TOTP) was disabled on the Main Admin account.'
    });

    return res.json({ mfaEnabled: false });
  });

  // POST /api/kect/admin/logout-all
  app.post('/api/kect/admin/logout-all', (req, res) => {
    const session = requireMainAdmin(req, res, 'REVOKE ALL MAIN ADMIN SESSIONS');
    if (!session) return;

    const result = db.prepare(`DELETE FROM admin_sessions WHERE role = 'main_admin'`).run();
    db.prepare('DELETE FROM db_access_sessions').run();
    addAuditLog(getMainAdminDisplayName(), 'Revoked all active Main Admin sessions across devices');
    return res.json({
      revokedCount: Number(result.changes || 0),
      loggedOutAll: true
    });
  });
}
