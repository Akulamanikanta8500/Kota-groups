import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRegistry } from './dbRegistry.ts';
import { maskCircleEntry } from './privacyMask.ts';
import { computeSessionExpiryIso, getMainAdminSessionTtlMinutes } from './mainAdminAuth.ts';
import {
  ensureCircleOperationalSchema,
  readCircleDatasetsForSingleCircle
} from './circleOperationalData.ts';

export interface EligibleCircleDef {
  id: string;
  name: string;
  shortTag: string;
}

/**
 * Explicitly excluded circles per KOTA GROUP INDIA scope restriction:
 * 1. KECT INDIA (kota_education_and_charitable_trust)
 * 2. Indians Power (indians_power)
 */
export const EXCLUDED_CIRCLE_IDS = new Set<string>([
  'kota_education_and_charitable_trust',
  'indians_power'
]);

/**
 * Complete allowlist of the 18 eligible KOTA GROUP INDIA circles.
 */
export const ELIGIBLE_CIRCLES: EligibleCircleDef[] = [
  { id: 'arian_trade_agency', name: 'ARIAN TRADE AGENCY', shortTag: 'Mini Departmental Stores' },
  { id: 'siona_pharmacy', name: 'SIONA PHARMACY', shortTag: 'Medical Stores & Health' },
  { id: 'kota_technology', name: 'KOTA TECHNOLOGIES', shortTag: 'IT, Cloud & Digital' },
  { id: 'kota_fashion_design', name: 'KOTA FASHION DESIGNING', shortTag: 'Apparel & Tailoring Units' },
  { id: 'kota_gems_and_jewellery', name: 'KOTA GEMS AND JEWELLERY', shortTag: 'Gems & Jewellery' },
  { id: 'kota_leather_and_footwear', name: 'KOTA LEATHER AND FOOTWEAR', shortTag: 'Leather Craft & Footwear' },
  { id: 'kota_food_court', name: 'KOTA FOOD COURT', shortTag: 'Food Court & Hospitality' },
  { id: 'kota_movie_creations', name: 'KOTA MOVIE CREATIONS', shortTag: 'Film Production & Media' },
  { id: 'brick_industries', name: 'KOTA BRICK INDUSTRIES', shortTag: 'Brick & Concrete Plants' },
  { id: 'kota_travel_agency', name: 'KOTA TRAVEL AGENCY', shortTag: 'Travel & Fleet Logistics' },
  { id: 'kota_courier_service', name: 'KOTA COURIER SERVICE', shortTag: 'Parcel & Cargo Logistics' },
  { id: 'kota_manpower_and_security', name: 'KOTA MANPOWER AND SECURITY SERVICES', shortTag: 'Security & Workforce' },
  { id: 'kota_construction_and_infra', name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA', shortTag: 'Civil & Infra Projects' },
  { id: 'victoria_global_educational_society', name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY', shortTag: 'Rural Schools & Scholarships' },
  { id: 'kota_institute_of_health_and_medical_sciences', name: 'KOTA INSTITUTE OF HEALTH & MEDICAL RESEARCH', shortTag: 'Hospitals & Research' },
  { id: 'kota_manufacturing_units', name: 'KOTA MANUFACTURING UNITS', shortTag: 'Manufacturing Clusters' },
  { id: 'nava_nidhi_multipurpose_ltd', name: 'NAVA NIDHI MULTIPURPOSE LIMITED (NBFC)', shortTag: 'NBFC & Financial Services' }
];

const ELIGIBLE_CIRCLE_MAP = new Map<string, EligibleCircleDef>(
  ELIGIBLE_CIRCLES.map((c) => [c.id, c])
);

export type CircleWorkflowStatus =
  | 'Pending'
  | 'CEO Approved'
  | 'Managing Partner Approved'
  | 'Main Admin Final Approved';

export type CircleOfficerRole = 'ceo' | 'managing_partner';
export type CircleActorRole = 'ceo' | 'managing_partner' | 'main_admin';

export interface AdminSessionLike {
  token: string;
  role: string;
  display_name: string;
  username: string | null;
  member_id: string | null;
}

export interface MainAdminCredLike {
  email: string;
  display_name: string;
  initialized: number;
  must_change_password: number;
  mfa_enabled?: number;
  mfa_secret?: string | null;
}

export interface CircleGovernanceDeps {
  db: DatabaseSync;
  securityDb?: DatabaseSync;
  dataDir: string;
  registry?: DatabaseRegistry;
  getAdminSession: (req: express.Request) => AdminSessionLike | null;
  getMainAdminCreds: () => MainAdminCredLike;
  verifyMainAdminCredentials: (
    emailInput: string,
    passwordInput: string
  ) => { ok: boolean; status: number; code?: string; error?: string; row: MainAdminCredLike };
  hashSecretScrypt: (secret: string, salt?: string) => { hash: string; salt: string };
  verifySecretScrypt: (secret: string, expectedHash: string, salt: string) => boolean;
  addAuditLog: (actor: string, entry: string) => string;
  securityAlerts?: {
    recordAndAlert?: (params: {
      eventType: 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_LOGIN_ATTEMPT';
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      targetAccount: string;
      sourceIp: string;
      userAgent?: string;
      summary: string;
    }) => Promise<unknown>;
    trackAuthFailure: (params: {
      scope: string;
      identifier: string;
      sourceIp: string;
      userAgent?: string;
      reason: string;
      unauthorizedTarget?: boolean;
    }) => Promise<void>;
    trackAuthSuccess: (params: {
      scope: string;
      role: string;
      identifier: string;
      sourceIp: string;
      userAgent?: string;
    }) => Promise<void>;
    getClientIp: (req: express.Request) => string;
  };
}

interface CircleCaller {
  role: CircleActorRole;
  actorId: string;
  actorName: string;
  designation: string;
  circleId: string | 'ALL_ELIGIBLE';
  token: string;
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(String(a || ''), 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(String(b || ''), 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function registerCircleGovernanceRoutes(
  app: express.Express,
  deps: CircleGovernanceDeps
) {
  const authVaultDb = deps.securityDb || deps.db;
  const circlesDir = path.resolve(deps.dataDir, 'circles');
  if (!fs.existsSync(circlesDir)) {
    fs.mkdirSync(circlesDir, { recursive: true });
  }

  const circleDbPool = new Map<string, DatabaseSync>();
  const authRateWindows = new Map<string, number[]>();

  function checkRateLimit(key: string, maxReq: number, windowMs: number): boolean {
    const now = Date.now();
    const list = (authRateWindows.get(key) || []).filter((ts) => now - ts < windowMs);
    if (list.length >= maxReq) {
      authRateWindows.set(key, list);
      return false;
    }
    list.push(now);
    authRateWindows.set(key, list);
    return true;
  }

  function assertSafeCircle(circleIdRaw: string): EligibleCircleDef {
    const circleId = String(circleIdRaw || '').trim().toLowerCase();
    if (EXCLUDED_CIRCLE_IDS.has(circleId)) {
      const err: any = new Error(
        'Access denied: KECT INDIA and Indians Power are excluded from the Circle Governance workflow and remain isolated.'
      );
      err.status = 403;
      throw err;
    }
    if (!/^[a-z0-9_]+$/.test(circleId)) {
      const err: any = new Error('Invalid circle identifier format.');
      err.status = 400;
      throw err;
    }
    const def = ELIGIBLE_CIRCLE_MAP.get(circleId);
    if (!def) {
      const err: any = new Error('Circle not found or not eligible.');
      err.status = 404;
      throw err;
    }
    return def;
  }

  function initCircleDatabase(circle: EligibleCircleDef): DatabaseSync {
    const existing = circleDbPool.get(circle.id);
    if (existing) return existing;

    const resolvedPath = path.resolve(circlesDir, `${circle.id}.db`);
    if (!resolvedPath.startsWith(circlesDir + path.sep)) {
      throw new Error(`Unsafe circle database path rejected for ${circle.id}`);
    }

    const applyCircleSchemaAndTriggers = (targetDb: DatabaseSync) => {
      targetDb.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS circle_metadata (
        circle_id TEXT PRIMARY KEY,
        circle_name TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS circle_officers (
        id TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('ceo', 'managing_partner')),
        full_name TEXT NOT NULL,
        designation TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        password_salt TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
        created_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS circle_sessions (
        token TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('ceo', 'managing_partner')),
        officer_id TEXT NOT NULL REFERENCES circle_officers(id),
        full_name TEXT NOT NULL,
        designation TEXT NOT NULL,
        created_at TEXT NOT NULL,
        expires_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS circle_entries (
        entry_id TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        title TEXT NOT NULL,
        entry_type TEXT NOT NULL,
        applicant_name TEXT NOT NULL,
        applicant_mobile TEXT,
        location_summary TEXT,
        amount_or_scope TEXT,
        description TEXT NOT NULL,
        payload_json TEXT,
        overall_status TEXT NOT NULL CHECK (
          overall_status IN (
            'Pending',
            'CEO Approved',
            'Managing Partner Approved',
            'Main Admin Final Approved'
          )
        ),
        operational_active INTEGER NOT NULL DEFAULT 0 CHECK (operational_active IN (0, 1)),
        created_by_role TEXT NOT NULL CHECK (created_by_role = 'ceo'),
        created_by_id TEXT NOT NULL,
        created_by_name TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ceo_approvals (
        id TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        entry_id TEXT NOT NULL UNIQUE REFERENCES circle_entries(entry_id),
        decision TEXT NOT NULL CHECK (decision = 'Approved'),
        approver_id TEXT NOT NULL,
        approver_name TEXT NOT NULL,
        approver_role TEXT NOT NULL CHECK (approver_role = 'ceo'),
        remarks TEXT,
        approved_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS managing_partner_approvals (
        id TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        entry_id TEXT NOT NULL UNIQUE REFERENCES circle_entries(entry_id),
        ceo_approval_id TEXT NOT NULL REFERENCES ceo_approvals(id),
        decision TEXT NOT NULL CHECK (decision = 'Approved'),
        approver_id TEXT NOT NULL,
        approver_name TEXT NOT NULL,
        approver_role TEXT NOT NULL CHECK (approver_role = 'managing_partner'),
        remarks TEXT,
        approved_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS main_admin_approvals (
        id TEXT PRIMARY KEY,
        circle_id TEXT NOT NULL,
        entry_id TEXT NOT NULL UNIQUE REFERENCES circle_entries(entry_id),
        ceo_approval_id TEXT NOT NULL REFERENCES ceo_approvals(id),
        mp_approval_id TEXT NOT NULL REFERENCES managing_partner_approvals(id),
        decision TEXT NOT NULL CHECK (decision = 'Final Approved'),
        approver_id TEXT NOT NULL,
        approver_name TEXT NOT NULL,
        approver_role TEXT NOT NULL CHECK (approver_role = 'main_admin'),
        remarks TEXT,
        approved_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS approval_audit_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        circle_id TEXT NOT NULL,
        entry_id TEXT,
        stage TEXT NOT NULL,
        action TEXT NOT NULL,
        from_status TEXT,
        to_status TEXT,
        actor_role TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        actor_name TEXT NOT NULL,
        remarks TEXT,
        timestamp TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_entries_status ON circle_entries(overall_status, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_audit_entry ON approval_audit_history(entry_id, id DESC);
    `);

    // Database-level security triggers: block deletes, block approval tampering, prevent cross-circle mixing,
    // and prevent operational activation prior to Main Admin Final Approval.
    targetDb.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_entries
      BEFORE DELETE ON circle_entries
      BEGIN
        SELECT RAISE(ABORT, 'Deletion of circle entries is prohibited by governance security policy.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_ceo_approvals
      BEFORE DELETE ON ceo_approvals
      BEGIN
        SELECT RAISE(ABORT, 'Deletion of CEO approval records is prohibited.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_update_ceo_approvals
      BEFORE UPDATE ON ceo_approvals
      BEGIN
        SELECT RAISE(ABORT, 'CEO approval records are immutable.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_mp_approvals
      BEFORE DELETE ON managing_partner_approvals
      BEGIN
        SELECT RAISE(ABORT, 'Deletion of Managing Partner approval records is prohibited.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_update_mp_approvals
      BEFORE UPDATE ON managing_partner_approvals
      BEGIN
        SELECT RAISE(ABORT, 'Managing Partner approval records are immutable.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_ma_approvals
      BEFORE DELETE ON main_admin_approvals
      BEGIN
        SELECT RAISE(ABORT, 'Deletion of Main Admin final approval records is prohibited.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_update_ma_approvals
      BEFORE UPDATE ON main_admin_approvals
      BEGIN
        SELECT RAISE(ABORT, 'Main Admin final approval records are immutable.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_delete_audit_history
      BEFORE DELETE ON approval_audit_history
      BEGIN
        SELECT RAISE(ABORT, 'Immutable approval audit history cannot be deleted.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_prevent_update_audit_history
      BEFORE UPDATE ON approval_audit_history
      BEGIN
        SELECT RAISE(ABORT, 'Immutable approval audit history cannot be modified.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_enforce_circle_id_entries_ins
      BEFORE INSERT ON circle_entries
      BEGIN
        SELECT CASE
          WHEN NEW.circle_id != '${circle.id}'
          THEN RAISE(ABORT, 'Cross-circle data insertion rejected by circle database constraint.')
        END;
        SELECT CASE
          WHEN NEW.operational_active != 0
          THEN RAISE(ABORT, 'Entries cannot start operationally active prior to Main Admin Final Approval.')
        END;
      END;

      CREATE TRIGGER IF NOT EXISTS trg_enforce_operational_activation_upd
      BEFORE UPDATE ON circle_entries
      BEGIN
        SELECT CASE
          WHEN NEW.circle_id != '${circle.id}'
          THEN RAISE(ABORT, 'Cross-circle modification rejected by circle database constraint.')
        END;
        SELECT CASE
          WHEN NEW.operational_active = 1 AND (
            NEW.overall_status != 'Main Admin Final Approved' OR
            (SELECT COUNT(*) FROM main_admin_approvals WHERE entry_id = NEW.entry_id) != 1
          )
          THEN RAISE(ABORT, 'Operational activation is strictly blocked before Main Admin Final Approval.')
        END;
      END;
    `);

      const now = new Date().toISOString();
      targetDb
        .prepare('INSERT OR IGNORE INTO circle_metadata (circle_id, circle_name, created_at) VALUES (?, ?, ?)')
        .run(circle.id, circle.name, now);

      ensureCircleOperationalSchema(targetDb, circle.id);
    };

    const cdb = deps.registry
      ? deps.registry.registerDatabase(
          {
            key: `circle_${circle.id}`,
            label: `${circle.name} (Circle DB)`,
            kind: 'circle',
            filePath: resolvedPath
          },
          applyCircleSchemaAndTriggers
        )
      : (() => {
          const raw = new DatabaseSync(resolvedPath);
          applyCircleSchemaAndTriggers(raw);
          return raw;
        })();

    circleDbPool.set(circle.id, cdb);
    return cdb;
  }

  // Initialize all 18 eligible circle DBs up front (KECT INDIA and Indians Power remain excluded)
  for (const circle of ELIGIBLE_CIRCLES) {
    initCircleDatabase(circle);
  }

  function appendCircleAudit(
    cdb: DatabaseSync,
    params: {
      circleId: string;
      entryId: string | null;
      stage: string;
      action: string;
      fromStatus: string | null;
      toStatus: string | null;
      actorRole: string;
      actorId: string;
      actorName: string;
      remarks?: string | null;
    }
  ) {
    const ts = new Date().toISOString();
    cdb
      .prepare(
        `INSERT INTO approval_audit_history (
          circle_id, entry_id, stage, action, from_status, to_status,
          actor_role, actor_id, actor_name, remarks, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        params.circleId,
        params.entryId,
        params.stage,
        params.action,
        params.fromStatus,
        params.toStatus,
        params.actorRole,
        params.actorId,
        params.actorName,
        params.remarks || null,
        ts
      );
    return ts;
  }

  function getCircleSummary(cdb: DatabaseSync, circle: EligibleCircleDef) {
    const counts = {
      pending: 0,
      ceoApproved: 0,
      mpApproved: 0,
      finalApproved: 0,
      total: 0
    };
    const grouped = cdb
      .prepare('SELECT overall_status, COUNT(*) AS cnt FROM circle_entries GROUP BY overall_status')
      .all() as Array<{ overall_status: CircleWorkflowStatus; cnt: number }>;

    for (const row of grouped) {
      const c = Number(row.cnt || 0);
      counts.total += c;
      if (row.overall_status === 'Pending') counts.pending = c;
      else if (row.overall_status === 'CEO Approved') counts.ceoApproved = c;
      else if (row.overall_status === 'Managing Partner Approved') counts.mpApproved = c;
      else if (row.overall_status === 'Main Admin Final Approved') counts.finalApproved = c;
    }

    const officerRows = cdb
      .prepare('SELECT role, COUNT(*) AS cnt FROM circle_officers WHERE is_active = 1 GROUP BY role')
      .all() as Array<{ role: CircleOfficerRole; cnt: number }>;
    let hasCeo = false;
    let hasManagingPartner = false;
    for (const o of officerRows) {
      if (o.role === 'ceo' && Number(o.cnt) > 0) hasCeo = true;
      if (o.role === 'managing_partner' && Number(o.cnt) > 0) hasManagingPartner = true;
    }

    return {
      circleId: circle.id,
      circleName: circle.name,
      shortTag: circle.shortTag,
      dbIsolated: true,
      dbFile: `${circle.id}.db`,
      hasCeo,
      hasManagingPartner,
      counts
    };
  }

  function serializeEntries(cdb: DatabaseSync, isMainAdmin: boolean) {
    const entries = cdb
      .prepare('SELECT * FROM circle_entries ORDER BY updated_at DESC, created_at DESC')
      .all() as Array<Record<string, any>>;
    const ceoRows = cdb.prepare('SELECT * FROM ceo_approvals').all() as Array<Record<string, any>>;
    const mpRows = cdb.prepare('SELECT * FROM managing_partner_approvals').all() as Array<Record<string, any>>;
    const maRows = cdb.prepare('SELECT * FROM main_admin_approvals').all() as Array<Record<string, any>>;
    const auditRows = cdb
      .prepare('SELECT * FROM approval_audit_history ORDER BY id ASC')
      .all() as Array<Record<string, any>>;

    const ceoByEntry = new Map(ceoRows.map((r) => [r.entry_id, r]));
    const mpByEntry = new Map(mpRows.map((r) => [r.entry_id, r]));
    const maByEntry = new Map(maRows.map((r) => [r.entry_id, r]));
    const auditByEntry = new Map<string, Array<Record<string, any>>>();

    for (const a of auditRows) {
      if (!a.entry_id) continue;
      const list = auditByEntry.get(a.entry_id) || [];
      list.push({
        id: a.id,
        circleId: a.circle_id,
        entryId: a.entry_id,
        stage: a.stage,
        action: a.action,
        fromStatus: a.from_status,
        toStatus: a.to_status,
        actorRole: a.actor_role,
        actorId: a.actor_id,
        actorName: a.actor_name,
        remarks: a.remarks,
        timestamp: a.timestamp
      });
      auditByEntry.set(a.entry_id, list);
    }

    return entries.map((e) => {
      const ceo = ceoByEntry.get(e.entry_id);
      const mp = mpByEntry.get(e.entry_id);
      const ma = maByEntry.get(e.entry_id);
      let parsedPayload: unknown = undefined;
      if (e.payload_json) {
        try {
          parsedPayload = JSON.parse(e.payload_json);
        } catch {
          parsedPayload = undefined;
        }
      }
      const rawEntry = {
        entryId: e.entry_id,
        circleId: e.circle_id,
        title: e.title,
        entryType: e.entry_type,
        applicantName: e.applicant_name,
        applicantMobile: e.applicant_mobile || '',
        locationSummary: e.location_summary || '',
        amountOrScope: e.amount_or_scope || '',
        description: e.description,
        payload: parsedPayload,
        overallStatus: e.overall_status as CircleWorkflowStatus,
        operationalActive: e.operational_active === 1,
        createdByRole: e.created_by_role,
        createdById: e.created_by_id,
        createdByName: e.created_by_name,
        createdAt: e.created_at,
        updatedAt: e.updated_at,
        ceoApproval: ceo
          ? {
              id: ceo.id,
              decision: ceo.decision,
              approverId: ceo.approver_id,
              approverName: ceo.approver_name,
              approverRole: ceo.approver_role,
              remarks: ceo.remarks || '',
              approvedAt: ceo.approved_at
            }
          : null,
        managingPartnerApproval: mp
          ? {
              id: mp.id,
              ceoApprovalId: mp.ceo_approval_id,
              decision: mp.decision,
              approverId: mp.approver_id,
              approverName: mp.approver_name,
              approverRole: mp.approver_role,
              remarks: mp.remarks || '',
              approvedAt: mp.approved_at
            }
          : null,
        mainAdminApproval: ma
          ? {
              id: ma.id,
              ceoApprovalId: ma.ceo_approval_id,
              mpApprovalId: ma.mp_approval_id,
              decision: ma.decision,
              approverId: ma.approver_id,
              approverName: ma.approver_name,
              approverRole: ma.approver_role,
              remarks: ma.remarks || '',
              approvedAt: ma.approved_at
            }
          : null,
        auditHistory: auditByEntry.get(e.entry_id) || []
      };
      return maskCircleEntry(rawEntry, isMainAdmin);
    });
  }

  function authenticateCircleCaller(
    req: express.Request,
    circle: EligibleCircleDef,
    cdb: DatabaseSync
  ): CircleCaller | null {
    const authHeader = String(req.headers.authorization || '').trim();
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return null;

    // 1. Check Main Admin session in primary admin_sessions table (role must strictly be 'main_admin')
    const adminSess = deps.getAdminSession(req);
    if (adminSess) {
      if (adminSess.role === 'main_admin') {
        return {
          role: 'main_admin',
          actorId: 'MAIN-ADMIN-HO',
          actorName: adminSess.display_name,
          designation: 'Main Admin (Final Authority)',
          circleId: 'ALL_ELIGIBLE',
          token
        };
      }
      // Other KECT roles (state_admin, tech_support_staff, etc.) must NEVER receive Main Admin governance access.
      return null;
    }

    // 2. Check circle-local officer session strictly inside THIS circle's isolated SQLite database
    const now = new Date().toISOString();
    const sess = cdb
      .prepare(
        `SELECT s.token, s.circle_id, s.role, s.officer_id, s.full_name, s.designation, s.expires_at, o.is_active
         FROM circle_sessions s
         JOIN circle_officers o ON o.id = s.officer_id
         WHERE s.token = ? AND s.circle_id = ?`
      )
      .get(token, circle.id) as Record<string, any> | undefined;

    if (!sess) return null;
    if (sess.is_active !== 1) return null;
    if (String(sess.expires_at) <= now) return null;

    return {
      role: sess.role as CircleOfficerRole,
      actorId: sess.officer_id,
      actorName: sess.full_name,
      designation: sess.designation,
      circleId: circle.id,
      token
    };
  }

  function handleCircleError(res: express.Response, err: any) {
    const status = Number(err?.status) || 500;
    const message = err?.message || 'Circle governance operation failed.';
    return res.status(status).json({ error: message });
  }

  // =========================================================================
  // PUBLIC SUMMARY ROUTES (ELIGIBLE CIRCLES ONLY)
  // =========================================================================
  app.get('/api/circle-governance/circles', (req, res) => {
    const callerAdmin = deps.getAdminSession(req);
    const isMainAdmin = callerAdmin?.role === 'main_admin';
    const circles = ELIGIBLE_CIRCLES.map((c) => {
      const cdb = initCircleDatabase(c);
      return getCircleSummary(cdb, c);
    });
    return res.json({
      excludedCircles: Array.from(EXCLUDED_CIRCLE_IDS),
      mainAdminAuthenticated: isMainAdmin,
      circles
    });
  });

  app.get('/api/circle-governance/:circleId/status', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const callerSession = deps.getAdminSession(req);
      const isMainAdmin = callerSession?.role === 'main_admin';
      if (!isMainAdmin) {
        return res.json({
          ...getCircleSummary(cdb, circle),
          redacted: true
        });
      }
      const mainCred = deps.getMainAdminCreds();
      return res.json({
        ...getCircleSummary(cdb, circle),
        mainAdminInitialized: mainCred.initialized === 1,
        bootstrapSecretRequired: Boolean((process.env.CIRCLE_GOVERNANCE_BOOTSTRAP_KEY || '').trim()),
        redacted: false
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // =========================================================================
  // OFFICER BOOTSTRAP (ONE-TIME PER ROLE PER CIRCLE) & LOGIN
  // =========================================================================
  app.post('/api/circle-governance/:circleId/officers/bootstrap', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkRateLimit(`cg-boot:${circle.id}:${clientIp}`, 10, 60 * 1000)) {
        return res.status(429).json({ error: 'Too many setup attempts. Please wait a minute.' });
      }

      const callerSession = deps.getAdminSession(req);
      const isMainAdminCaller = callerSession?.role === 'main_admin';
      const envBootKey = (process.env.CIRCLE_GOVERNANCE_BOOTSTRAP_KEY || '').trim();
      const providedBootKey = String(req.body?.bootstrapKey || '').trim();
      const hasValidBootKey =
        Boolean(envBootKey) &&
        Boolean(providedBootKey) &&
        timingSafeEqualStrings(providedBootKey, envBootKey);

      if (!isMainAdminCaller && !hasValidBootKey) {
        const ua = String(req.headers['user-agent'] || '');
        const ip = deps.securityAlerts?.getClientIp(req) || clientIp;
        void deps.securityAlerts?.recordAndAlert?.({
          eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
          severity: 'HIGH',
          targetAccount: `${circle.id}:officer_bootstrap`,
          sourceIp: ip,
          userAgent: ua,
          summary: `Blocked unauthorized Circle Governance officer bootstrap attempt on ${circle.name}.`
        });
        return res.status(callerSession ? 403 : 401).json({
          error: envBootKey
            ? 'Super Main Admin login or valid Circle Setup Key required to provision an officer.'
            : 'Super Main Admin authentication required to provision Circle Governance officers.'
        });
      }

      const role = String(req.body?.role || '').trim();
      if (role !== 'ceo' && role !== 'managing_partner') {
        return res.status(400).json({ error: 'Bootstrap role must be ceo or managing_partner.' });
      }

      const fullName = String(req.body?.fullName || '').trim();
      const designation =
        String(req.body?.designation || '').trim() ||
        (role === 'ceo' ? `CEO – ${circle.name}` : `Managing Partner – ${circle.name}`);
      const username = String(req.body?.username || '').trim().toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (fullName.length < 2 || fullName.length > 80) {
        return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      }
      if (!/^[a-z0-9._-]{3,36}$/.test(username)) {
        return res.status(400).json({
          error: 'Username must be 3–36 lowercase letters, numbers, dots, underscores, or hyphens.'
        });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      }

      const cdb = initCircleDatabase(circle);
      cdb.exec('BEGIN IMMEDIATE');
      try {
        const countRow = cdb
          .prepare('SELECT COUNT(*) AS cnt FROM circle_officers WHERE role = ?')
          .get(role) as { cnt: number };

        if (Number(countRow?.cnt || 0) > 0) {
          cdb.exec('ROLLBACK');
          return res.status(409).json({
            error: `Initial ${role === 'ceo' ? 'CEO' : 'Managing Partner'} for ${circle.name} is already configured. Only Main Admin can provision additional officers.`
          });
        }

        const existingUser = cdb
          .prepare('SELECT id FROM circle_officers WHERE LOWER(username) = ?')
          .get(username);
        if (existingUser) {
          cdb.exec('ROLLBACK');
          return res.status(409).json({ error: `Username "${username}" is already in use in this circle.` });
        }

        const officerId = `${role === 'ceo' ? 'CEO' : 'MP'}-${circle.id.slice(0, 6).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        const { hash, salt } = deps.hashSecretScrypt(password);
        const now = new Date().toISOString();
        const token = crypto.randomBytes(24).toString('hex');
        const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

        cdb
          .prepare(
            `INSERT INTO circle_officers (
              id, circle_id, role, full_name, designation, username,
              password_hash, password_salt, is_active, created_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
          )
          .run(officerId, circle.id, role, fullName, designation, username, hash, salt, 'First-Run Circle Setup', now, now);

        cdb
          .prepare(
            `INSERT INTO circle_sessions (
              token, circle_id, role, officer_id, full_name, designation, created_at, expires_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .run(token, circle.id, role, officerId, fullName, designation, now, expiresAt);

        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: null,
          stage: 'OFFICER_PROVISIONED',
          action: `First-run ${role.toUpperCase()} account claimed (${username})`,
          fromStatus: null,
          toStatus: null,
          actorRole: role,
          actorId: officerId,
          actorName: fullName,
          remarks: designation
        });

        cdb.exec('COMMIT');
        deps.addAuditLog(fullName, `[${circle.name}] ${role.toUpperCase()} Officer Configured (${officerId})`);

        return res.status(201).json({
          token,
          circleId: circle.id,
          circleName: circle.name,
          role,
          actorId: officerId,
          actorName: fullName,
          designation,
          authenticatedAt: now
        });
      } catch (innerErr) {
        try {
          cdb.exec('ROLLBACK');
        } catch {
          // ignore
        }
        throw innerErr;
      }
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  app.post('/api/circle-governance/:circleId/auth/login', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkRateLimit(`cg-login:${circle.id}:${clientIp}`, 12, 60 * 1000)) {
        return res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute.' });
      }

      const role = String(req.body?.role || '').trim();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (role === 'main_admin') {
        const email = String(req.body?.email || req.body?.username || '').trim();
        const verification = deps.verifyMainAdminCredentials(email, password);
        const ip = deps.securityAlerts?.getClientIp(req) || clientIp;
        const ua = String(req.headers['user-agent'] || '');
        if (!verification.ok) {
          void deps.securityAlerts?.trackAuthFailure({
            scope: 'main_admin',
            identifier: email || 'empty-email',
            sourceIp: ip,
            userAgent: ua,
            reason: `[${circle.name}] ${verification.error || 'Main Admin login failed'}`,
            unauthorizedTarget: true
          });
          return res.status(verification.status).json({
            error: verification.error,
            code: verification.code
          });
        }
        if (verification.row.mfa_enabled === 1 && verification.row.mfa_secret) {
          const challengeId = `MA-MFA-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
          const challengeToken = crypto.randomBytes(24).toString('hex');
          const now = new Date().toISOString();
          const challengeExpiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
          authVaultDb
            .prepare(
              `INSERT INTO main_admin_mfa_challenges (challenge_id, email, challenge_token, attempts, expires_at, used, created_at)
               VALUES (?, ?, ?, 0, ?, 0, ?)`
            )
            .run(challengeId, verification.row.email, challengeToken, challengeExpiresAt, now);

          deps.addAuditLog(
            verification.row.display_name,
            `[${circle.name}] Main Admin password verified — awaiting Authenticator MFA code`
          );
          return res.json({
            mfaRequired: true,
            mfaMethod: 'totp',
            challengeToken,
            expiresAt: challengeExpiresAt,
            circleId: circle.id,
            circleName: circle.name,
            role: 'main_admin',
            actorName: verification.row.display_name
          });
        }

        void deps.securityAlerts?.trackAuthSuccess({
          scope: 'circle_governance',
          role: 'main_admin',
          identifier: verification.row.email,
          sourceIp: ip,
          userAgent: ua
        });
        const token = crypto.randomBytes(24).toString('hex');
        const now = new Date().toISOString();
        const ttlMinutes = getMainAdminSessionTtlMinutes();
        const expiresAt = computeSessionExpiryIso(ttlMinutes);
        authVaultDb
          .prepare(
            `INSERT INTO admin_sessions (
              token, role, display_name, assigned_state, assigned_district,
              assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at
            ) VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
          )
          .run(token, verification.row.display_name, verification.row.email, now, expiresAt, now);

        const cdb = initCircleDatabase(circle);
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: null,
          stage: 'AUTH',
          action: 'Main Admin accessed isolated circle database',
          fromStatus: null,
          toStatus: null,
          actorRole: 'main_admin',
          actorId: 'MAIN-ADMIN-HO',
          actorName: verification.row.display_name
        });

        deps.addAuditLog(verification.row.display_name, `[${circle.name}] Main Admin Governance Login`);
        return res.json({
          token,
          circleId: circle.id,
          circleName: circle.name,
          role: 'main_admin',
          actorId: 'MAIN-ADMIN-HO',
          actorName: verification.row.display_name,
          designation: 'Main Admin (Level 3 Final Approval)',
          authenticatedAt: now,
          expiresAt,
          sessionTtlMinutes: ttlMinutes
        });
      }

      if (role !== 'ceo' && role !== 'managing_partner') {
        return res.status(400).json({ error: 'Role must be ceo, managing_partner, or main_admin.' });
      }

      const username = String(req.body?.username || '').trim().toLowerCase();
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
      }

      const cdb = initCircleDatabase(circle);
      const officer = cdb
        .prepare(
          'SELECT * FROM circle_officers WHERE circle_id = ? AND role = ? AND LOWER(username) = ?'
        )
        .get(circle.id, role, username) as Record<string, any> | undefined;

      if (!officer) {
        void deps.securityAlerts?.trackAuthFailure({
          scope: `circle_${role}`,
          identifier: `${circle.id}:${username}`,
          sourceIp: deps.securityAlerts?.getClientIp(req) || clientIp,
          userAgent: String(req.headers['user-agent'] || ''),
          reason: `Unknown ${role} username in ${circle.name}`
        });
        return res.status(401).json({
          error: `Invalid ${role === 'ceo' ? 'CEO' : 'Managing Partner'} credentials for ${circle.name}.`
        });
      }
      if (officer.is_active !== 1) {
        void deps.securityAlerts?.trackAuthFailure({
          scope: `circle_${role}`,
          identifier: `${circle.id}:${username}`,
          sourceIp: deps.securityAlerts?.getClientIp(req) || clientIp,
          userAgent: String(req.headers['user-agent'] || ''),
          reason: `Deactivated ${role} account login attempt`,
          unauthorizedTarget: true
        });
        return res.status(403).json({
          error: 'This circle officer account has been deactivated by Main Admin.'
        });
      }
      if (!deps.verifySecretScrypt(password, officer.password_hash, officer.password_salt)) {
        void deps.securityAlerts?.trackAuthFailure({
          scope: `circle_${role}`,
          identifier: `${circle.id}:${username}`,
          sourceIp: deps.securityAlerts?.getClientIp(req) || clientIp,
          userAgent: String(req.headers['user-agent'] || ''),
          reason: `Invalid password for ${role} in ${circle.name}`
        });
        return res.status(401).json({
          error: `Invalid ${role === 'ceo' ? 'CEO' : 'Managing Partner'} credentials for ${circle.name}.`
        });
      }

      const token = crypto.randomBytes(24).toString('hex');
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

      cdb
        .prepare(
          `INSERT INTO circle_sessions (
            token, circle_id, role, officer_id, full_name, designation, created_at, expires_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(token, circle.id, role, officer.id, officer.full_name, officer.designation, now, expiresAt);

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId: null,
        stage: 'AUTH',
        action: `${role.toUpperCase()} officer authenticated`,
        fromStatus: null,
        toStatus: null,
        actorRole: role,
        actorId: officer.id,
        actorName: officer.full_name
      });

      return res.json({
        token,
        circleId: circle.id,
        circleName: circle.name,
        role,
        actorId: officer.id,
        actorName: officer.full_name,
        designation: officer.designation,
        authenticatedAt: now
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  app.post('/api/circle-governance/:circleId/auth/logout', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.json({ ok: true });
      if (caller.role === 'ceo' || caller.role === 'managing_partner') {
        cdb.prepare('DELETE FROM circle_sessions WHERE token = ?').run(caller.token);
      } else if (caller.role === 'main_admin') {
        authVaultDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(caller.token);
      }
      return res.json({ ok: true });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // =========================================================================
  // OFFICER MANAGEMENT (MAIN ADMIN EXCLUSIVE)
  // =========================================================================
  app.get('/api/circle-governance/:circleId/officers', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({ error: 'Authenticated circle session required.' });
      }
      const rows = cdb
        .prepare(
          'SELECT id, circle_id, role, full_name, designation, username, is_active, created_by, created_at FROM circle_officers ORDER BY role ASC, created_at ASC'
        )
        .all() as Array<Record<string, any>>;

      return res.json({
        officers: rows.map((r) => ({
          id: r.id,
          circleId: r.circle_id,
          role: r.role,
          fullName: r.full_name,
          designation: r.designation,
          username: caller.role === 'main_admin' ? r.username : undefined,
          isActive: r.is_active === 1,
          createdBy: r.created_by,
          createdAt: r.created_at
        }))
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  app.post('/api/circle-governance/:circleId/officers', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      if (caller.role !== 'main_admin') {
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: null,
          stage: 'SECURITY_DENIED',
          action: `Blocked officer provisioning attempt by ${caller.role}`,
          fromStatus: null,
          toStatus: null,
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName
        });
        return res.status(403).json({
          error: 'Forbidden: Only Main Admin can provision or manage CEO and Managing Partner accounts.'
        });
      }

      const role = String(req.body?.role || '').trim();
      if (role !== 'ceo' && role !== 'managing_partner') {
        return res.status(400).json({ error: 'Role must be ceo or managing_partner.' });
      }

      const fullName = String(req.body?.fullName || '').trim();
      const designation =
        String(req.body?.designation || '').trim() ||
        (role === 'ceo' ? `CEO – ${circle.name}` : `Managing Partner – ${circle.name}`);
      const username = String(req.body?.username || '').trim().toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (fullName.length < 2 || fullName.length > 80) {
        return res.status(400).json({ error: 'Officer full name must be 2–80 characters.' });
      }
      if (!/^[a-z0-9._-]{3,36}$/.test(username)) {
        return res.status(400).json({
          error: 'Username must be 3–36 lowercase letters, numbers, dots, underscores, or hyphens.'
        });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      }

      const existingUser = cdb
        .prepare('SELECT id FROM circle_officers WHERE LOWER(username) = ?')
        .get(username);
      if (existingUser) {
        return res.status(409).json({ error: `Username "${username}" already exists in ${circle.name}.` });
      }

      const officerId = `${role === 'ceo' ? 'CEO' : 'MP'}-${circle.id.slice(0, 6).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const { hash, salt } = deps.hashSecretScrypt(password);
      const now = new Date().toISOString();

      cdb
        .prepare(
          `INSERT INTO circle_officers (
            id, circle_id, role, full_name, designation, username,
            password_hash, password_salt, is_active, created_by, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
        )
        .run(officerId, circle.id, role, fullName, designation, username, hash, salt, caller.actorName, now, now);

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId: null,
        stage: 'OFFICER_PROVISIONED',
        action: `Main Admin created ${role.toUpperCase()} account (${username})`,
        fromStatus: null,
        toStatus: null,
        actorRole: caller.role,
        actorId: caller.actorId,
        actorName: caller.actorName
      });

      return res.status(201).json({
        officer: {
          id: officerId,
          circleId: circle.id,
          role,
          fullName,
          designation,
          username,
          isActive: true,
          createdBy: caller.actorName,
          createdAt: now
        }
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // =========================================================================
  // ENTRIES, THREE-LEVEL APPROVALS & IMMUTABLE AUDIT HISTORY
  // =========================================================================
  app.get('/api/circle-governance/:circleId/entries', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({
          error: `Authentication required for ${circle.name} Governance Portal.`
        });
      }

      const statusFilter = String(req.query.status || '').trim();
      const isMainAdmin = caller.role === 'main_admin';
      const allEntries = serializeEntries(cdb, isMainAdmin);
      const filtered =
        statusFilter && statusFilter !== 'all'
          ? allEntries.filter((e) => e.overallStatus === statusFilter)
          : allEntries;

      const auditFeed = cdb
        .prepare('SELECT * FROM approval_audit_history ORDER BY id DESC LIMIT 120')
        .all()
        .map((a: any) => ({
          id: a.id,
          circleId: a.circle_id,
          entryId: a.entry_id,
          stage: a.stage,
          action: a.action,
          fromStatus: a.from_status,
          toStatus: a.to_status,
          actorRole: a.actor_role,
          actorId: a.actor_id,
          actorName: a.actor_name,
          remarks: a.remarks,
          timestamp: a.timestamp
        }));

      return res.json({
        ...getCircleSummary(cdb, circle),
        caller: {
          role: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName,
          designation: caller.designation
        },
        entries: filtered,
        auditFeed
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // LEVEL 1 – CEO creates & submits a new entry
  app.post('/api/circle-governance/:circleId/entries', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      if (caller.role !== 'ceo') {
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: null,
          stage: 'SECURITY_DENIED',
          action: `Blocked entry submission by non-CEO role (${caller.role})`,
          fromStatus: null,
          toStatus: null,
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName
        });
        return res.status(403).json({
          error: 'Forbidden: Only Level 1 (CEO) for this circle can create and submit new circle entries.'
        });
      }

      const body = req.body || {};
      const title = String(body.title || '').trim();
      const entryType = String(body.entryType || 'Operational Proposal').trim();
      const applicantName = String(body.applicantName || '').trim();
      const applicantMobile = String(body.applicantMobile || '').trim();
      const locationSummary = String(body.locationSummary || '').trim();
      const amountOrScope = String(body.amountOrScope || '').trim();
      const description = String(body.description || '').trim();

      if (title.length < 3 || title.length > 160) {
        return res.status(400).json({ error: 'Entry title must be between 3 and 160 characters.' });
      }
      if (applicantName.length < 2 || applicantName.length > 100) {
        return res.status(400).json({ error: 'Beneficiary / Party / Applicant name must be 2–100 characters.' });
      }
      if (applicantMobile && !/^[6-9]\d{9}$/.test(applicantMobile)) {
        return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number or leave blank.' });
      }
      if (description.length < 10 || description.length > 3000) {
        return res.status(400).json({ error: 'Entry description must be between 10 and 3,000 characters.' });
      }

      const entryId = `CG-${circle.id.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const now = new Date().toISOString();

      cdb.exec('BEGIN IMMEDIATE');
      try {
        cdb
          .prepare(
            `INSERT INTO circle_entries (
              entry_id, circle_id, title, entry_type, applicant_name, applicant_mobile,
              location_summary, amount_or_scope, description, payload_json,
              overall_status, operational_active, created_by_role, created_by_id, created_by_name,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 0, 'ceo', ?, ?, ?, ?)`
          )
          .run(
            entryId,
            circle.id,
            title,
            entryType,
            applicantName,
            applicantMobile || null,
            locationSummary || null,
            amountOrScope || null,
            description,
            body.payload ? JSON.stringify(body.payload) : null,
            caller.actorId,
            caller.actorName,
            now,
            now
          );

        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId,
          stage: 'LEVEL_1_SUBMISSION',
          action: 'Entry Created & Submitted by Level 1 CEO',
          fromStatus: 'None',
          toStatus: 'Pending',
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName,
          remarks: title
        });

        cdb.exec('COMMIT');
      } catch (innerErr) {
        try {
          cdb.exec('ROLLBACK');
        } catch {
          // ignore
        }
        throw innerErr;
      }

      const created = serializeEntries(cdb, false).find((e) => e.entryId === entryId);
      return res.status(201).json({
        entry: created,
        summary: getCircleSummary(cdb, circle)
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // LEVEL 1 – Approval Restricted Strictly to Super Main Admin (Stage 2 Policy)
  app.post('/api/circle-governance/:circleId/entries/:entryId/approve-ceo', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId: req.params.entryId,
        stage: 'SECURITY_DENIED',
        action: `Blocked approval attempt on approve-ceo by ${caller.role} (Stage 2 Super-Main-Admin-Only policy)`,
        fromStatus: null,
        toStatus: null,
        actorRole: caller.role,
        actorId: caller.actorId,
        actorName: caller.actorName
      });
      void deps.securityAlerts?.recordAndAlert?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${caller.role}:${caller.actorName}`,
        sourceIp: deps.securityAlerts?.getClientIp(req) || req.ip || 'unknown',
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `[${circle.name}] Role ${caller.role} blocked from approval action (approve-ceo) under Stage 2 policy.`
      });
      return res.status(403).json({
        error:
          'Forbidden: CEO and Managing Partner accounts do not hold approval, rejection, edit, delete, or export permissions. Only Super Main Admin may approve records.'
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // LEVEL 2 – Approval Restricted Strictly to Super Main Admin (Stage 2 Policy)
  app.post('/api/circle-governance/:circleId/entries/:entryId/approve-managing-partner', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId: req.params.entryId,
        stage: 'SECURITY_DENIED',
        action: `Blocked approval attempt on approve-managing-partner by ${caller.role} (Stage 2 Super-Main-Admin-Only policy)`,
        fromStatus: null,
        toStatus: null,
        actorRole: caller.role,
        actorId: caller.actorId,
        actorName: caller.actorName
      });
      void deps.securityAlerts?.recordAndAlert?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${caller.role}:${caller.actorName}`,
        sourceIp: deps.securityAlerts?.getClientIp(req) || req.ip || 'unknown',
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `[${circle.name}] Role ${caller.role} blocked from approval action (approve-managing-partner) under Stage 2 policy.`
      });
      return res.status(403).json({
        error:
          'Forbidden: CEO and Managing Partner accounts do not hold approval, rejection, edit, delete, or export permissions. Only Super Main Admin may approve records.'
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // LEVEL 3 – Main Admin Exclusive Final Approval
  app.post('/api/circle-governance/:circleId/entries/:entryId/approve-main-admin', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });
      if (caller.role !== 'main_admin') {
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: req.params.entryId,
          stage: 'SECURITY_DENIED',
          action: `Blocked unauthorized Level 3 Final Approval attempt by ${caller.role}`,
          fromStatus: null,
          toStatus: null,
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName
        });
        void deps.securityAlerts?.recordAndAlert?.({
          eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
          severity: 'CRITICAL',
          targetAccount: `${caller.role}:${caller.actorName}`,
          sourceIp: deps.securityAlerts?.getClientIp(req) || req.ip || 'unknown',
          userAgent: String(req.headers['user-agent'] || ''),
          summary: `[${circle.name}] Subordinate role ${caller.role} attempted unauthorized Final Approval.`
        });
        return res.status(403).json({
          error: 'Forbidden: Only Super Main Admin has approval and Final Approval authority.'
        });
      }

      const entryId = String(req.params.entryId || '').trim();
      const remarks = String(req.body?.remarks || '').trim().slice(0, 500);
      const now = new Date().toISOString();

      cdb.exec('BEGIN IMMEDIATE');
      try {
        const entry = cdb
          .prepare('SELECT * FROM circle_entries WHERE entry_id = ? AND circle_id = ?')
          .get(entryId, circle.id) as Record<string, any> | undefined;
        if (!entry) {
          cdb.exec('ROLLBACK');
          return res.status(404).json({ error: 'Entry not found inside this circle database.' });
        }

        const existingMa = cdb.prepare('SELECT id FROM main_admin_approvals WHERE entry_id = ?').get(entryId);
        if (existingMa || entry.overall_status === 'Main Admin Final Approved') {
          cdb.exec('ROLLBACK');
          return res.status(409).json({
            error: 'Duplicate Final Approval blocked: This entry is already Main Admin Final Approved.'
          });
        }

        let ceoAppr = cdb
          .prepare('SELECT id FROM ceo_approvals WHERE entry_id = ?')
          .get(entryId) as { id: string } | undefined;
        if (!ceoAppr) {
          const autoCeoId = `APPR-MA1-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
          cdb
            .prepare(
              `INSERT INTO ceo_approvals (
                id, circle_id, entry_id, decision, approver_id, approver_name, approver_role, remarks, approved_at
              ) VALUES (?, ?, ?, 'Approved', ?, ?, 'ceo', ?, ?)`
            )
            .run(
              autoCeoId,
              circle.id,
              entryId,
              caller.actorId,
              `${caller.actorName} (Super Main Admin Authority)`,
              'Direct Super Main Admin clearance (Stage 2 single-authority policy)',
              now
            );
          ceoAppr = { id: autoCeoId };
        }

        let mpAppr = cdb
          .prepare('SELECT id FROM managing_partner_approvals WHERE entry_id = ?')
          .get(entryId) as { id: string } | undefined;
        if (!mpAppr) {
          const autoMpId = `APPR-MA2-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
          cdb
            .prepare(
              `INSERT INTO managing_partner_approvals (
                id, circle_id, entry_id, ceo_approval_id, decision, approver_id, approver_name, approver_role, remarks, approved_at
              ) VALUES (?, ?, ?, ?, 'Approved', ?, ?, 'managing_partner', ?, ?)`
            )
            .run(
              autoMpId,
              circle.id,
              entryId,
              ceoAppr.id,
              caller.actorId,
              `${caller.actorName} (Super Main Admin Authority)`,
              'Direct Super Main Admin clearance (Stage 2 single-authority policy)',
              now
            );
          mpAppr = { id: autoMpId };
        }

        const approvalId = `APPR-MA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        cdb
          .prepare(
            `INSERT INTO main_admin_approvals (
              id, circle_id, entry_id, ceo_approval_id, mp_approval_id, decision,
              approver_id, approver_name, approver_role, remarks, approved_at
            ) VALUES (?, ?, ?, ?, ?, 'Final Approved', ?, ?, 'main_admin', ?, ?)`
          )
          .run(
            approvalId,
            circle.id,
            entryId,
            ceoAppr.id,
            mpAppr.id,
            caller.actorId,
            caller.actorName,
            remarks || 'Super Main Admin Final Approval Granted',
            now
          );

        cdb
          .prepare(
            `UPDATE circle_entries
             SET overall_status = 'Main Admin Final Approved', operational_active = 1, updated_at = ?
             WHERE entry_id = ? AND circle_id = ?`
          )
          .run(now, entryId, circle.id);

        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId,
          stage: 'LEVEL_3_MAIN_ADMIN',
          action: 'Super Main Admin Final Approval Granted · Operational Execution Unlocked',
          fromStatus: String(entry.overall_status),
          toStatus: 'Main Admin Final Approved',
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName,
          remarks: remarks || 'Final Approval Completed'
        });

        cdb.exec('COMMIT');
        deps.addAuditLog(caller.actorName, `[${circle.name}] FINAL APPROVAL: ${entryId}`);
      } catch (innerErr) {
        try {
          cdb.exec('ROLLBACK');
        } catch {
          // ignore
        }
        throw innerErr;
      }

      const updated = serializeEntries(cdb, true).find((e) => e.entryId === entryId);
      return res.json({ entry: updated, summary: getCircleSummary(cdb, circle) });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // Circle-Scoped Operational Datasets Read (Strictly isolated to caller's own circle DB or Main Admin)
  app.get('/api/circle-governance/:circleId/operational-datasets', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({ error: 'Authenticated circle officer or Main Admin session required.' });
      }
      if (caller.role !== 'main_admin' && caller.circleId !== circle.id) {
        return res.status(403).json({ error: 'Cross-circle operational dataset access denied.' });
      }
      const datasets = readCircleDatasetsForSingleCircle(cdb, circle.id);
      return res.json({
        circleId: circle.id,
        circleName: circle.name,
        datasets
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // Operational Gate Verification (Main Admin Only + requires Main Admin Final Approval)
  app.post('/api/circle-governance/:circleId/entries/:entryId/execute', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });
      if (caller.role !== 'main_admin') {
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId: String(req.params.entryId || ''),
          stage: 'SECURITY_DENIED',
          action: `Blocked operational execution attempt by non-Main-Admin (${caller.role})`,
          fromStatus: null,
          toStatus: null,
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName
        });
        return res.status(403).json({
          error: 'Forbidden: Only Super Main Admin may authorize operational execution.'
        });
      }

      const entryId = String(req.params.entryId || '').trim();
      const entry = cdb
        .prepare('SELECT * FROM circle_entries WHERE entry_id = ? AND circle_id = ?')
        .get(entryId, circle.id) as Record<string, any> | undefined;

      if (!entry) return res.status(404).json({ error: 'Entry not found.' });

      if (entry.overall_status !== 'Main Admin Final Approved' || entry.operational_active !== 1) {
        appendCircleAudit(cdb, {
          circleId: circle.id,
          entryId,
          stage: 'EXECUTION_BLOCKED',
          action: `Blocked premature execution/activation at stage "${entry.overall_status}"`,
          fromStatus: entry.overall_status,
          toStatus: entry.overall_status,
          actorRole: caller.role,
          actorId: caller.actorId,
          actorName: caller.actorName
        });
        return res.status(403).json({
          error: `Operational action blocked: Main Admin Final Approval is mandatory before execution (Current status: ${entry.overall_status}).`
        });
      }

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId,
        stage: 'OPERATIONAL_EXECUTION',
        action: 'Verified Operational Execution Authorized after Final Approval',
        fromStatus: entry.overall_status,
        toStatus: entry.overall_status,
        actorRole: caller.role,
        actorId: caller.actorId,
        actorName: caller.actorName
      });

      return res.json({
        executed: true,
        entryId,
        circleId: circle.id,
        status: entry.overall_status,
        operationalActive: true
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // Explicit DELETE denial across API for CEO, Managing Partner, and any caller
  app.delete('/api/circle-governance/:circleId/entries/:entryId', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) {
        return res.status(401).json({ error: 'Authentication required.' });
      }

      appendCircleAudit(cdb, {
        circleId: circle.id,
        entryId: String(req.params.entryId || ''),
        stage: 'DELETE_BLOCKED',
        action: `Blocked delete attempt by ${caller.role} (${caller.actorName})`,
        fromStatus: null,
        toStatus: null,
        actorRole: caller.role,
        actorId: caller.actorId,
        actorName: caller.actorName
      });

      return res.status(403).json({
        error: 'Forbidden: Deletion of circle records and approval history is strictly prohibited for CEO, Managing Partner, and all users.'
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  app.delete('/api/circle-governance/:circleId/*', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });
      return res.status(403).json({
        error: 'Forbidden: Governance records inside circle databases are permanent and cannot be deleted.'
      });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  // Explicitly block unauthorized edit/overwrite/export requests by CEO, Managing Partner, or non-Main-Admin
  app.put('/api/circle-governance/:circleId/*', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });
      if (caller.role !== 'main_admin') {
        return res.status(403).json({
          error: 'Forbidden: Only Super Main Admin may modify circle records.'
        });
      }
      return res.status(404).json({ error: 'Unsupported PUT route.' });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });

  app.patch('/api/circle-governance/:circleId/*', (req, res) => {
    try {
      const circle = assertSafeCircle(req.params.circleId);
      const cdb = initCircleDatabase(circle);
      const caller = authenticateCircleCaller(req, circle, cdb);
      if (!caller) return res.status(401).json({ error: 'Authentication required.' });
      if (caller.role !== 'main_admin') {
        return res.status(403).json({
          error: 'Forbidden: Only Super Main Admin may edit or update circle records.'
        });
      }
      return res.status(404).json({ error: 'Unsupported PATCH route.' });
    } catch (err) {
      return handleCircleError(res, err);
    }
  });
}
