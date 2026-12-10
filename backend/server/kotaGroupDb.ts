import type express from 'express';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  CIRCLE_DATASET_SPEC_MAP,
  appendPublicSubmissionToCircleDb,
  readCircleDatasetsForAdmin,
  readPublicCircleDatasets,
  runCircleDatasetIsolationMigration,
  trackPublicRecordAcrossCircleDbs,
  upsertCircleDatasetValue
} from './circleOperationalData.ts';

export interface KotaGroupDbDeps {
  kotaGroupDb: DatabaseSync;
  vaultDb?: DatabaseSync;
  getCircleDb?: (circleId: string) => DatabaseSync;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    username: string | null;
  } | null;
  addCentralAuditLog: (actor: string, entry: string) => string;
  onSecurityEvent?: (evt: {
    eventType: 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_LOGIN_ATTEMPT';
    severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetAccount: string;
    req: express.Request;
    summary: string;
  }) => void;
  onAutoProvisionCircle?: (circleId: string, circleName: string, actor: string, shortTag?: string) => unknown;
}

export function ensureKotaGroupSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS kota_group_meta (
      id TEXT PRIMARY KEY,
      firm_name TEXT NOT NULL,
      firm_reg_number TEXT NOT NULL,
      db_role TEXT NOT NULL,
      initialized_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_partner_applications (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      applicant_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      status TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_kg_partner_apps_company
      ON kota_partner_applications(company_id, status);

    CREATE TABLE IF NOT EXISTS kota_approved_partners (
      id TEXT PRIMARY KEY,
      application_id TEXT,
      company_id TEXT NOT NULL,
      partner_name TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      approved_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_partner_agreements (
      id TEXT PRIMARY KEY,
      agreement_no TEXT NOT NULL,
      partner_id TEXT NOT NULL,
      company_id TEXT NOT NULL,
      status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_company_configs (
      company_id TEXT PRIMARY KEY,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_tiles_banner_config (
      config_key TEXT PRIMARY KEY,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_ngo_records (
      id TEXT PRIMARY KEY,
      record_type TEXT NOT NULL,
      status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_circle_datasets (
      dataset_key TEXT PRIMARY KEY,
      record_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kota_group_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      actor TEXT NOT NULL,
      entry TEXT NOT NULL
    );

    CREATE TRIGGER IF NOT EXISTS trg_kg_audit_no_update
    BEFORE UPDATE ON kota_group_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'KOTA GROUP INDIA audit logs are immutable and cannot be modified.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_kg_audit_no_delete
    BEFORE DELETE ON kota_group_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'KOTA GROUP INDIA audit logs are permanent and cannot be deleted.');
    END;
  `);

  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO kota_group_meta (id, firm_name, firm_reg_number, db_role, initialized_at, updated_at)
     VALUES ('primary', 'KOTA GROUP INDIA', '29/2017', 'DATABASE_02_KOTA_GROUP_INDEPENDENT', ?, ?)`
  ).run(now, now);
}

export function addKotaGroupAuditLog(db: DatabaseSync, actor: string, entry: string): string {
  const ts = new Date().toISOString();
  db.prepare('INSERT INTO kota_group_audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)').run(ts, actor, entry);
  return `${ts} [${actor}] - ${entry}`;
}

function maskPublicPhone(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return 'Protected';
  return `******${digits.slice(-4)}`;
}

function sanitizeApprovedPartnerPublic(item: Record<string, any>): Record<string, any> {
  return {
    id: item.id,
    partnerId: item.partnerId,
    companyId: item.companyId,
    companyName: item.companyName,
    fullName: item.fullName,
    designation: item.designation,
    category: item.category,
    state: item.state,
    district: item.district,
    parliamentaryConstituency: item.parliamentaryConstituency,
    assemblyConstituency: item.assemblyConstituency,
    taluka: item.taluka,
    block: item.block,
    mandal: item.mandal,
    circleId: item.circleId,
    orgName: item.orgName,
    orgLogoUrl: item.orgLogoUrl,
    qualification: item.qualification,
    experience: item.experience,
    publicMessage: item.publicMessage,
    photoUrl: item.photoUrl,
    contactMobile: item.contactMobile ? maskPublicPhone(item.contactMobile) : '',
    contactEmail: item.contactEmail ? 'Verified Member' : '',
    approvedDate: item.approvedDate
  };
}

function sanitizeApprovedNgoPublic(item: Record<string, any>): Record<string, any> {
  return {
    id: item.id,
    ngoId: item.ngoId,
    ngoName: item.ngoName,
    registrationDetails: item.registrationDetails,
    founderChairmanName: item.founderChairmanName,
    mobile: item.mobile ? maskPublicPhone(item.mobile) : '',
    whatsapp: item.whatsapp ? maskPublicPhone(item.whatsapp) : '',
    email: item.email ? 'Verified NGO Partner' : '',
    officeAddress: item.officeAddress,
    state: item.state,
    activities: item.activities,
    logoUrl: item.logoUrl,
    photoUrls: Array.isArray(item.photoUrls) ? item.photoUrls : [],
    approvedDate: item.approvedDate
  };
}

export function registerKotaGroupDbRoutes(app: express.Express, deps: KotaGroupDbDeps): void {
  const { kotaGroupDb, vaultDb, getCircleDb, getAdminSession, addCentralAuditLog, onSecurityEvent, onAutoProvisionCircle } = deps;
  ensureKotaGroupSchema(kotaGroupDb);

  // PER-06: One-time reversible isolation migration moving kota_circle_datasets -> .data/circles/<circleId>.db
  if (getCircleDb && vaultDb) {
    try {
      const migrationReport = runCircleDatasetIsolationMigration({
        kotaGroupDb,
        vaultDb,
        getCircleDb
      });
      if (migrationReport.migratedCount > 0) {
        console.log(
          `[PER-06] Isolated ${migrationReport.migratedCount} circle dataset(s) (${migrationReport.totalTargetRecords} records) into independent circle DBs.`
        );
      }
    } catch (err) {
      console.error('[PER-06] Circle dataset isolation migration error:', err);
    }
  }

  const publicRateWindows = new Map<string, number[]>();
  function checkPublicRateLimit(key: string, maxReq: number, windowMs: number): boolean {
    const now = Date.now();
    const list = (publicRateWindows.get(key) || []).filter((ts) => now - ts < windowMs);
    if (list.length >= maxReq) {
      publicRateWindows.set(key, list);
      return false;
    }
    list.push(now);
    publicRateWindows.set(key, list);
    return true;
  }

  function requireSuperMainAdmin(req: express.Request, res: express.Response, action: string) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Super Main Admin authentication required for KOTA GROUP INDIA Database 02.',
        code: 'UNAUTHENTICATED'
      });
      return null;
    }
    if (session.role !== 'main_admin') {
      addCentralAuditLog(session.display_name, `BLOCKED DB02 ACTION (${action}) by role ${session.role}`);
      addKotaGroupAuditLog(kotaGroupDb, session.display_name, `BLOCKED DB02 ACTION (${action}) by ${session.role}`);
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Subordinate role (${session.role}) attempted unauthorized KOTA GROUP INDIA DB 02 operation: ${action}.`
      });
      res.status(403).json({
        error: 'Forbidden: Only the Super Main Admin has authority over KOTA GROUP INDIA Database 02.'
      });
      return null;
    }
    return session;
  }

  function getDb02Summary() {
    const countOf = (table: string): number => {
      try {
        const row = kotaGroupDb.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt?: number } | undefined;
        return Number(row?.cnt || 0);
      } catch {
        return 0;
      }
    };
    const meta = kotaGroupDb
      .prepare("SELECT firm_name, firm_reg_number, db_role, initialized_at, updated_at FROM kota_group_meta WHERE id = 'primary'")
      .get() as Record<string, any> | undefined;

    let isolatedCircleDatasets = 0;
    if (getCircleDb) {
      try {
        isolatedCircleDatasets = Object.keys(readCircleDatasetsForAdmin(getCircleDb)).length;
      } catch {
        isolatedCircleDatasets = 0;
      }
    }

    return {
      dbKey: 'kota_group_india',
      dbFile: 'kota_group_india.db',
      dbRole: meta?.db_role || 'DATABASE_02_KOTA_GROUP_INDEPENDENT',
      firmName: meta?.firm_name || 'KOTA GROUP INDIA',
      firmRegNumber: meta?.firm_reg_number || '29/2017',
      initializedAt: meta?.initialized_at || null,
      updatedAt: meta?.updated_at || null,
      counts: {
        partnerApplications: countOf('kota_partner_applications'),
        approvedPartners: countOf('kota_approved_partners'),
        partnerAgreements: countOf('kota_partner_agreements'),
        companyConfigs: countOf('kota_company_configs'),
        tilesAndTemplates: countOf('kota_tiles_banner_config'),
        ngoRecords: countOf('kota_ngo_records'),
        circleDatasets: countOf('kota_circle_datasets'),
        isolatedCircleDatasets,
        whatsappSettings: countOf('kota_whatsapp_settings'),
        whatsappLogs: countOf('kota_whatsapp_logs'),
        whatsappConsents: countOf('kota_whatsapp_consent'),
        whatsappGeoRules: countOf('kota_whatsapp_geo_rules'),
        publicGalleryItems: countOf('kota_public_gallery_items'),
        auditLogs: countOf('kota_group_audit_logs')
      }
    };
  }

  // Public-safe structural status only (zero PII, zero records)
  app.get('/api/kota-group/db02/status', (_req, res) => {
    return res.json(getDb02Summary());
  });

  // =========================================================================
  // PUBLIC READ (SAFE, SANITIZED DB 02 + ISOLATED CIRCLE PUBLIC CATALOGS)
  // Zero private PII, zero pending applications, zero agreements, zero audit logs
  // =========================================================================
  app.get('/api/kota-group/db02/public', (_req, res) => {
    try {
      const parseJsonCol = (rows: Array<{ payload_json: string }>) =>
        rows
          .map((r) => {
            try {
              return JSON.parse(r.payload_json);
            } catch {
              return null;
            }
          })
          .filter(Boolean);

      const rawApprovedPartners = parseJsonCol(
        kotaGroupDb.prepare('SELECT payload_json FROM kota_approved_partners ORDER BY approved_at DESC').all() as Array<{
          payload_json: string;
        }>
      ) as Array<Record<string, any>>;
      const approvedPartners = rawApprovedPartners
        .filter((p) => p && p.companyId !== 'indians_power')
        .map(sanitizeApprovedPartnerPublic);

      const ngoRows = kotaGroupDb
        .prepare("SELECT payload_json FROM kota_ngo_records WHERE record_type = 'approved' ORDER BY updated_at DESC")
        .all() as Array<{ payload_json: string }>;
      const approvedNgos = parseJsonCol(ngoRows).map((n: Record<string, any>) => sanitizeApprovedNgoPublic(n));

      const configRows = kotaGroupDb
        .prepare('SELECT company_id, payload_json FROM kota_company_configs')
        .all() as Array<{ company_id: string; payload_json: string }>;
      const companyConfigs: Record<string, unknown> = {};
      for (const c of configRows) {
        if (c.company_id === 'indians_power' || c.company_id === 'kota_education_and_charitable_trust') continue;
        try {
          companyConfigs[c.company_id] = JSON.parse(c.payload_json);
        } catch {
          // ignore
        }
      }

      const tileConfigRows = kotaGroupDb
        .prepare('SELECT config_key, payload_json FROM kota_tiles_banner_config')
        .all() as Array<{ config_key: string; payload_json: string }>;
      const globalConfigs: Record<string, unknown> = {};
      for (const row of tileConfigRows) {
        if (row.config_key !== 'tiles' && row.config_key !== 'bannerConfig') continue;
        try {
          globalConfigs[row.config_key] = JSON.parse(row.payload_json);
        } catch {
          // ignore
        }
      }

      const circleDatasets = getCircleDb ? readPublicCircleDatasets(getCircleDb) : {};

      return res.json({
        fetchedAt: new Date().toISOString(),
        data: {
          approvedPartners,
          approvedNgos,
          companyConfigs,
          globalConfigs,
          circleDatasets
        }
      });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to read public KOTA GROUP INDIA catalog.'
      });
    }
  });

  // Public Reference Tracker across DB 02 & isolated Circle DBs (strictly minimal status, zero PII)
  app.get('/api/kota-group/public/track', (req, res) => {
    const refQuery = String(req.query.ref || '').trim();
    if (!refQuery || refQuery.length < 4) {
      return res.status(400).json({ error: 'Please enter a valid application reference ID (min 4 characters).' });
    }
    const cleanLower = refQuery.toLowerCase();
    const matches: Array<Record<string, unknown>> = [];

    try {
      const partnerApps = kotaGroupDb
        .prepare('SELECT id, company_id, state, district, status, submitted_at, payload_json FROM kota_partner_applications')
        .all() as Array<Record<string, any>>;
      for (const r of partnerApps) {
        try {
          const parsed = JSON.parse(r.payload_json);
          const refNo = String(parsed.refNo || r.id || '');
          const partnerId = String(parsed.partnerId || '');
          const agreementId = String(parsed.agreementId || '');
          if (
            refNo.toLowerCase() === cleanLower ||
            String(r.id).toLowerCase() === cleanLower ||
            (partnerId && partnerId.toLowerCase() === cleanLower) ||
            (agreementId && agreementId.toLowerCase() === cleanLower)
          ) {
            matches.push({
              type: 'partner_application',
              reference: refNo,
              companyId: r.company_id,
              status: parsed.status || r.status,
              workflowStatus: parsed.workflowStatus || 'Submitted',
              state: r.state,
              district: r.district,
              submittedAt: parsed.appliedAt || r.submitted_at
            });
          }
        } catch {
          // ignore
        }
      }

      const ngoApps = kotaGroupDb
        .prepare("SELECT id, status, updated_at, payload_json FROM kota_ngo_records WHERE record_type = 'application'")
        .all() as Array<Record<string, any>>;
      for (const r of ngoApps) {
        try {
          const parsed = JSON.parse(r.payload_json);
          const refNo = String(parsed.refNo || r.id || '');
          if (refNo.toLowerCase() === cleanLower || String(r.id).toLowerCase() === cleanLower) {
            matches.push({
              type: 'ngo_application',
              reference: refNo,
              status: parsed.status || r.status,
              state: parsed.state || '',
              submittedAt: parsed.appliedAt || r.updated_at
            });
          }
        } catch {
          // ignore
        }
      }

      if (getCircleDb) {
        for (const cm of trackPublicRecordAcrossCircleDbs(getCircleDb, refQuery)) {
          matches.push({ type: 'circle_submission', ...cm });
        }
      }

      return res.json({ query: refQuery, matches });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to track submission.'
      });
    }
  });

  // =========================================================================
  // PUBLIC SUBMISSION PERSISTENCE (NO ADMIN SESSION REQUIRED, SERVER-FORCED STATUS)
  // =========================================================================
  app.post('/api/kota-group/public/partner-applications', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPublicRateLimit(`pub-partner:${clientIp}`, 20, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many submissions. Please wait a minute and try again.' });
    }

    const body = req.body || {};
    const companyId = String(body.companyId || '').trim();
    const applicantName = String(body.applicantName || body.fullName || '').trim();
    const mobile = String(body.mobile || '').trim();
    const email = String(body.email || '').trim();
    const state = String(body.state || '').trim();
    const district = String(body.district || '').trim();

    if (!companyId || !applicantName || !mobile || !state) {
      return res.status(400).json({ error: 'Company, applicant name, mobile, and state are required.' });
    }
    if (companyId === 'indians_power' || companyId === 'kota_education_and_charitable_trust') {
      return res.status(403).json({
        error: 'Submitted circle is excluded from KOTA GROUP INDIA Database 02 public partner endpoint.'
      });
    }

    const now = new Date().toISOString();
    const id = String(body.id || `app_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`).trim();
    const refNo = String(
      body.refNo || `KOTA-${companyId.slice(0, 3).toUpperCase()}-PT-${Math.floor(1000 + Math.random() * 9000)}`
    ).trim();

    // Server enforces initial workflow status so unauthenticated callers can never self-approve
    const sanitizedPayload = {
      ...body,
      id,
      refNo,
      companyId,
      applicantName,
      mobile,
      email,
      state,
      district,
      status: 'pending',
      workflowStatus: 'Submitted',
      appliedAt: String(body.appliedAt || now)
    };

    try {
      kotaGroupDb
        .prepare(
          `INSERT INTO kota_partner_applications (
            id, company_id, applicant_name, mobile, email, state, district, status, submitted_at, updated_at, payload_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
          ON CONFLICT(id) DO NOTHING`
        )
        .run(
          id,
          companyId,
          applicantName,
          mobile,
          email,
          state,
          district,
          sanitizedPayload.appliedAt,
          now,
          JSON.stringify(sanitizedPayload)
        );

      addKotaGroupAuditLog(
        kotaGroupDb,
        'PUBLIC_PORTAL',
        `Partner application persisted (${refNo}, ${companyId}, ${state}, ${maskPublicPhone(mobile)})`
      );
      return res.status(201).json({
        persisted: true,
        id,
        refNo,
        status: 'pending',
        workflowStatus: 'Submitted'
      });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to persist partner application.'
      });
    }
  });

  app.post('/api/kota-group/public/ngo-applications', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPublicRateLimit(`pub-ngo:${clientIp}`, 15, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many NGO submissions. Please wait a minute.' });
    }

    const body = req.body || {};
    const ngoName = String(body.ngoName || '').trim();
    const founderChairmanName = String(body.founderChairmanName || '').trim();
    const mobile = String(body.mobile || '').trim();
    const state = String(body.state || '').trim();
    if (!ngoName || !founderChairmanName || !mobile || !state) {
      return res.status(400).json({ error: 'NGO name, chairman name, mobile, and state are required.' });
    }

    const now = new Date().toISOString();
    const id = String(body.id || `ngo_app_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`).trim();
    const refNo = String(body.refNo || `KOTA-NGO-2026-${Math.floor(1000 + Math.random() * 9000)}`).trim();

    const sanitizedPayload = {
      ...body,
      id,
      refNo,
      ngoName,
      founderChairmanName,
      mobile,
      state,
      status: 'Submitted',
      appliedAt: String(body.appliedAt || now)
    };

    try {
      kotaGroupDb
        .prepare(
          `INSERT INTO kota_ngo_records (id, record_type, status, updated_at, payload_json)
           VALUES (?, 'application', 'Submitted', ?, ?)
           ON CONFLICT(id) DO NOTHING`
        )
        .run(id, now, JSON.stringify(sanitizedPayload));

      addKotaGroupAuditLog(kotaGroupDb, 'PUBLIC_PORTAL', `NGO application persisted (${refNo}, ${ngoName}, ${state})`);
      return res.status(201).json({ persisted: true, id, refNo, status: 'Submitted' });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to persist NGO application.'
      });
    }
  });

  app.post('/api/kota-group/public/agreements/:agreementId/second-party', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPublicRateLimit(`pub-agr:${clientIp}`, 15, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many agreement submission attempts. Please wait a minute.' });
    }

    const targetId = String(req.params.agreementId || '').trim();
    const body = req.body || {};
    const secondParty = body.secondParty || body;
    const providedToken = String(body.secureToken || '').trim();
    const fullName = String(secondParty?.fullName || '').trim();
    const guardian = String(secondParty?.fatherOrMotherName || '').trim();
    const address = String(secondParty?.address || '').trim();
    const idProof = String(secondParty?.idProofNumber || '').trim();
    const signatureName = String(secondParty?.signatureName || '').trim();
    const mobile = String(secondParty?.mobile || '').trim();

    if (!targetId || !fullName || !guardian || !address || !idProof || !signatureName) {
      return res.status(400).json({ error: 'Complete Second Party legal details and signature are required.' });
    }

    try {
      const row = kotaGroupDb
        .prepare('SELECT id, agreement_no, partner_id, status, payload_json FROM kota_partner_agreements WHERE id = ? OR agreement_no = ? LIMIT 1')
        .get(targetId, targetId) as Record<string, any> | undefined;
      if (!row) {
        return res.status(404).json({ error: 'Agreement record not found.' });
      }
      if (row.status === 'Final Approved') {
        return res.status(409).json({ error: 'Final Approved agreements cannot be modified.' });
      }

      const parsed = JSON.parse(row.payload_json);
      const tokenMatches = Boolean(providedToken && parsed.secureToken && providedToken === parsed.secureToken);
      const mobileDigits = mobile.replace(/\D/g, '').slice(-10);
      const storedDigits = String(parsed.applicantMobile || '').replace(/\D/g, '').slice(-10);
      const mobileMatches = Boolean(mobileDigits && storedDigits && mobileDigits === storedDigits);
      if (!tokenMatches && !mobileMatches) {
        return res.status(403).json({
          error: 'Valid agreement secure token or registered applicant mobile verification is required.'
        });
      }

      const now = new Date().toISOString();
      const updatedObj = {
        ...parsed,
        status: 'Second Party Completed',
        secondPartyDetails: {
          fullName,
          fatherOrMotherName: guardian,
          organizationName: String(secondParty.organizationName || parsed.companyName || ''),
          mobile: mobile || parsed.applicantMobile || '',
          email: String(secondParty.email || parsed.applicantEmail || ''),
          address,
          idProofNumber: idProof,
          signatureName,
          submittedAt: now
        },
        accessLogs: [
          ...(Array.isArray(parsed.accessLogs) ? parsed.accessLogs : []),
          {
            timestamp: now,
            event: 'Second Party section completed & digitally signed by applicant',
            actor: fullName
          }
        ]
      };

      kotaGroupDb.exec('BEGIN IMMEDIATE');
      try {
        kotaGroupDb
          .prepare('UPDATE kota_partner_agreements SET status = ?, updated_at = ?, payload_json = ? WHERE id = ?')
          .run('Second Party Completed', now, JSON.stringify(updatedObj), row.id);

        if (parsed.applicationId) {
          const appRow = kotaGroupDb
            .prepare('SELECT payload_json FROM kota_partner_applications WHERE id = ?')
            .get(String(parsed.applicationId)) as { payload_json: string } | undefined;
          if (appRow) {
            const appObj = JSON.parse(appRow.payload_json);
            appObj.workflowStatus = 'Final Review';
            kotaGroupDb
              .prepare('UPDATE kota_partner_applications SET updated_at = ?, payload_json = ? WHERE id = ?')
              .run(now, JSON.stringify(appObj), String(parsed.applicationId));
          }
          const ngoRow = kotaGroupDb
            .prepare('SELECT payload_json FROM kota_ngo_records WHERE id = ?')
            .get(String(parsed.applicationId)) as { payload_json: string } | undefined;
          if (ngoRow) {
            const ngoObj = JSON.parse(ngoRow.payload_json);
            ngoObj.status = 'Final Review';
            kotaGroupDb
              .prepare('UPDATE kota_ngo_records SET status = ?, updated_at = ?, payload_json = ? WHERE id = ?')
              .run('Final Review', now, JSON.stringify(ngoObj), String(parsed.applicationId));
          }
        }
        kotaGroupDb.exec('COMMIT');
      } catch (err) {
        try {
          kotaGroupDb.exec('ROLLBACK');
        } catch {
          // ignore
        }
        throw err;
      }

      addKotaGroupAuditLog(kotaGroupDb, fullName, `Second Party Agreement signed for ${row.agreement_no}`);
      return res.json({ persisted: true, agreementNo: row.agreement_no, status: 'Second Party Completed' });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to save Second Party agreement details.'
      });
    }
  });

  app.post('/api/kota-group/public/circle-submissions', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPublicRateLimit(`pub-circle:${clientIp}`, 30, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many submissions. Please wait a minute.' });
    }
    if (!getCircleDb) {
      return res.status(503).json({ error: 'Circle database isolation provider is not initialized.' });
    }

    const circleId = String(req.body?.circleId || '').trim();
    const datasetKey = String(req.body?.datasetKey || '').trim();
    const record = req.body?.record;
    if (!circleId || !datasetKey || !record || typeof record !== 'object' || Array.isArray(record)) {
      return res.status(400).json({ error: 'Valid circleId, datasetKey, and record payload are required.' });
    }

    try {
      const result = appendPublicSubmissionToCircleDb({
        getCircleDb,
        circleId,
        datasetKey,
        record: record as Record<string, any>
      });
      addKotaGroupAuditLog(
        kotaGroupDb,
        'PUBLIC_CIRCLE_FORM',
        `Persisted public submission to isolated circle DB ${result.circleId}.db (${result.datasetKey}, total=${result.totalCount})`
      );
      return res.status(201).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Circle submission persistence failed.';
      const status = message.includes('Cross-circle') || message.includes('does not allow') ? 403 : 400;
      return res.status(status).json({ error: message });
    }
  });

  // Super Main Admin Only: Hydrate full KOTA GROUP INDIA DB 02 + Isolated Circle Operational Datasets
  app.get('/api/kota-group/db02/bootstrap', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'BOOTSTRAP_READ');
    if (!session) return;

    const parseJsonCol = (rows: Array<{ payload_json: string }>) =>
      rows
        .map((r) => {
          try {
            return JSON.parse(r.payload_json);
          } catch {
            return null;
          }
        })
        .filter(Boolean);

    const applications = parseJsonCol(
      kotaGroupDb.prepare('SELECT payload_json FROM kota_partner_applications ORDER BY submitted_at DESC').all() as Array<{
        payload_json: string;
      }>
    );
    const approvedPartners = parseJsonCol(
      kotaGroupDb.prepare('SELECT payload_json FROM kota_approved_partners ORDER BY approved_at DESC').all() as Array<{
        payload_json: string;
      }>
    );
    const agreements = parseJsonCol(
      kotaGroupDb.prepare('SELECT payload_json FROM kota_partner_agreements ORDER BY updated_at DESC').all() as Array<{
        payload_json: string;
      }>
    );

    const configRows = kotaGroupDb
      .prepare('SELECT company_id, payload_json FROM kota_company_configs')
      .all() as Array<{ company_id: string; payload_json: string }>;
    const companyConfigs: Record<string, unknown> = {};
    for (const c of configRows) {
      try {
        companyConfigs[c.company_id] = JSON.parse(c.payload_json);
      } catch {
        // ignore malformed json
      }
    }

    const tileConfigRows = kotaGroupDb
      .prepare('SELECT config_key, payload_json FROM kota_tiles_banner_config')
      .all() as Array<{ config_key: string; payload_json: string }>;
    const globalConfigs: Record<string, unknown> = {};
    for (const row of tileConfigRows) {
      try {
        globalConfigs[row.config_key] = JSON.parse(row.payload_json);
      } catch {
        // ignore
      }
    }

    // Read operational circle datasets from isolated .data/circles/<id>.db files first
    const circleDatasets: Record<string, unknown> = getCircleDb ? readCircleDatasetsForAdmin(getCircleDb) : {};
    // Fallback safety merge if any un-migrated row remained in legacy table
    const legacyRows = kotaGroupDb
      .prepare('SELECT dataset_key, payload_json FROM kota_circle_datasets')
      .all() as Array<{ dataset_key: string; payload_json: string }>;
    for (const row of legacyRows) {
      if (circleDatasets[row.dataset_key] !== undefined) continue;
      try {
        circleDatasets[row.dataset_key] = JSON.parse(row.payload_json);
      } catch {
        // ignore
      }
    }

    const ngoRows = kotaGroupDb
      .prepare('SELECT record_type, payload_json FROM kota_ngo_records ORDER BY updated_at DESC')
      .all() as Array<{ record_type: string; payload_json: string }>;

    const ngoApplications: unknown[] = [];
    const approvedNgos: unknown[] = [];
    for (const n of ngoRows) {
      try {
        const parsed = JSON.parse(n.payload_json);
        if (n.record_type === 'approved') approvedNgos.push(parsed);
        else ngoApplications.push(parsed);
      } catch {
        // ignore
      }
    }

    const auditRows = kotaGroupDb
      .prepare('SELECT timestamp, actor, entry FROM kota_group_audit_logs ORDER BY id DESC LIMIT 200')
      .all() as Array<{ timestamp: string; actor: string; entry: string }>;

    return res.json({
      ...getDb02Summary(),
      data: {
        applications,
        approvedPartners,
        agreements,
        companyConfigs,
        globalConfigs,
        circleDatasets,
        ngoApplications,
        approvedNgos,
        auditLogs: auditRows
      }
    });
  });

  // Super Main Admin Only: Non-destructive upsert sync from browser -> DB 02 & Isolated Circle DBs
  app.post('/api/kota-group/db02/sync', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'SYNC_UPSERT');
    if (!session) return;

    const body = req.body || {};
    const allowEmptyOverwrite = body.allowEmptyOverwrite === true;
    const now = new Date().toISOString();
    let upsertedCount = 0;

    kotaGroupDb.exec('BEGIN IMMEDIATE');
    try {
      if (Array.isArray(body.applications)) {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_partner_applications (
            id, company_id, applicant_name, mobile, email, state, district, status, submitted_at, updated_at, payload_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            company_id = excluded.company_id,
            applicant_name = excluded.applicant_name,
            mobile = excluded.mobile,
            email = excluded.email,
            state = excluded.state,
            district = excluded.district,
            status = excluded.status,
            updated_at = excluded.updated_at,
            payload_json = excluded.payload_json`
        );
        for (const item of body.applications) {
          if (!item || typeof item !== 'object' || item.companyId === 'indians_power') continue;
          const id = String(item.id || `KG-APP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
          stmt.run(
            id,
            String(item.companyId || 'kota_group_india'),
            String(item.fullName || item.applicantName || 'Applicant'),
            String(item.mobile || ''),
            String(item.email || ''),
            String(item.state || ''),
            String(item.district || ''),
            String(item.status || 'Pending'),
            String(item.submittedAt || item.appliedAt || now),
            now,
            JSON.stringify(item)
          );
          upsertedCount += 1;
        }
      }

      if (Array.isArray(body.approvedPartners)) {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_approved_partners (
            id, application_id, company_id, partner_name, state, district, approved_at, updated_at, payload_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            company_id = excluded.company_id,
            partner_name = excluded.partner_name,
            state = excluded.state,
            district = excluded.district,
            updated_at = excluded.updated_at,
            payload_json = excluded.payload_json`
        );
        for (const item of body.approvedPartners) {
          if (!item || typeof item !== 'object' || item.companyId === 'indians_power') continue;
          const id = String(item.id || `KG-PRT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
          stmt.run(
            id,
            item.applicationId ? String(item.applicationId) : null,
            String(item.companyId || 'kota_group_india'),
            String(item.name || item.partnerName || item.fullName || 'Partner'),
            String(item.state || ''),
            String(item.district || ''),
            String(item.approvedAt || item.approvedDate || item.joinedDate || now),
            now,
            JSON.stringify(item)
          );
          upsertedCount += 1;
        }
      }

      if (Array.isArray(body.agreements)) {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_partner_agreements (
            id, agreement_no, partner_id, company_id, status, updated_at, payload_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            agreement_no = excluded.agreement_no,
            partner_id = excluded.partner_id,
            company_id = excluded.company_id,
            status = excluded.status,
            updated_at = excluded.updated_at,
            payload_json = excluded.payload_json`
        );
        for (const item of body.agreements) {
          if (!item || typeof item !== 'object' || item.companyId === 'indians_power') continue;
          const id = String(item.id || `KG-AGR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
          stmt.run(
            id,
            String(item.agreementNo || id),
            String(item.partnerId || ''),
            String(item.companyId || 'kota_group_india'),
            String(item.status || 'Pending'),
            now,
            JSON.stringify(item)
          );
          upsertedCount += 1;
        }
      }

      if (body.companyConfigs && typeof body.companyConfigs === 'object' && !Array.isArray(body.companyConfigs)) {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_company_configs (company_id, updated_at, payload_json)
           VALUES (?, ?, ?)
           ON CONFLICT(company_id) DO UPDATE SET updated_at = excluded.updated_at, payload_json = excluded.payload_json`
        );
        for (const [cid, cfg] of Object.entries(body.companyConfigs)) {
          if (!cid || !cfg || typeof cfg !== 'object') continue;
          if (cid === 'indians_power' || cid === 'kota_education_and_charitable_trust') continue;
          stmt.run(cid, now, JSON.stringify(cfg));
          upsertedCount += 1;
        }
      }

      if (body.globalConfigs && typeof body.globalConfigs === 'object' && !Array.isArray(body.globalConfigs)) {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_tiles_banner_config (config_key, updated_at, payload_json)
           VALUES (?, ?, ?)
           ON CONFLICT(config_key) DO UPDATE SET updated_at = excluded.updated_at, payload_json = excluded.payload_json`
        );
        for (const [key, val] of Object.entries(body.globalConfigs)) {
          if (!key) continue;
          // Non-destructive guard: do not wipe non-empty existing config keys with empty payloads
          if (Array.isArray(val) && val.length === 0 && !allowEmptyOverwrite) {
            const existing = kotaGroupDb
              .prepare('SELECT payload_json FROM kota_tiles_banner_config WHERE config_key = ?')
              .get(key) as { payload_json: string } | undefined;
            if (existing?.payload_json && existing.payload_json !== '[]') continue;
          }
          if (val && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0 && !allowEmptyOverwrite) {
            continue;
          }
          stmt.run(key, now, JSON.stringify(val));
          upsertedCount += 1;
        }
      }

      const ngoStmt = kotaGroupDb.prepare(
        `INSERT INTO kota_ngo_records (id, record_type, status, updated_at, payload_json)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           record_type = excluded.record_type,
           status = excluded.status,
           updated_at = excluded.updated_at,
           payload_json = excluded.payload_json`
      );
      if (Array.isArray(body.ngoApplications)) {
        for (const item of body.ngoApplications) {
          if (!item || typeof item !== 'object') continue;
          const id = String(item.id || `KG-NGOA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
          ngoStmt.run(id, 'application', String(item.status || 'Pending'), now, JSON.stringify(item));
          upsertedCount += 1;
        }
      }
      if (Array.isArray(body.approvedNgos)) {
        for (const item of body.approvedNgos) {
          if (!item || typeof item !== 'object') continue;
          const id = String(item.id || `KG-NGOP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
          ngoStmt.run(id, 'approved', String(item.status || 'Approved'), now, JSON.stringify(item));
          upsertedCount += 1;
        }
      }

      kotaGroupDb.prepare("UPDATE kota_group_meta SET updated_at = ? WHERE id = 'primary'").run(now);
      kotaGroupDb.exec('COMMIT');
    } catch (err) {
      try {
        kotaGroupDb.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to synchronize KOTA GROUP INDIA DB 02.'
      });
    }

    // PER-06: Route all 35 circleDatasets into their independent .data/circles/<circleId>.db files
    if (body.circleDatasets && typeof body.circleDatasets === 'object' && !Array.isArray(body.circleDatasets)) {
      if (getCircleDb) {
        try {
          for (const [dKey, dVal] of Object.entries(body.circleDatasets)) {
            if (!dKey || !CIRCLE_DATASET_SPEC_MAP.has(dKey)) continue;
            const resCircle = upsertCircleDatasetValue({
              getCircleDb,
              datasetKey: dKey,
              value: dVal,
              actor: session.display_name,
              allowEmptyOverwrite
            });
            if (resCircle.written) {
              upsertedCount += 1;
            }
          }
        } catch (err) {
          return res.status(500).json({
            error: err instanceof Error ? err.message : 'Failed to synchronize isolated circle datasets.'
          });
        }
      } else {
        const stmt = kotaGroupDb.prepare(
          `INSERT INTO kota_circle_datasets (dataset_key, record_count, updated_at, payload_json)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(dataset_key) DO UPDATE SET
             record_count = excluded.record_count,
             updated_at = excluded.updated_at,
             payload_json = excluded.payload_json`
        );
        for (const [dKey, dVal] of Object.entries(body.circleDatasets)) {
          if (!dKey) continue;
          const cnt = Array.isArray(dVal) ? dVal.length : 1;
          stmt.run(dKey, cnt, now, JSON.stringify(dVal));
          upsertedCount += 1;
        }
      }
    }

    const summary = getDb02Summary();
    if (onAutoProvisionCircle) {
      try {
        if (body.companyConfigs && typeof body.companyConfigs === 'object' && !Array.isArray(body.companyConfigs)) {
          for (const [cid, cfg] of Object.entries(body.companyConfigs)) {
            if (!cid || cid === 'kota_education_and_charitable_trust') continue;
            const cfgObj = cfg && typeof cfg === 'object' ? (cfg as Record<string, any>) : {};
            onAutoProvisionCircle(
              cid,
              String(cfgObj.name || cid),
              session.display_name,
              typeof cfgObj.shortName === 'string' ? cfgObj.shortName : ''
            );
          }
        }
        const syncedTiles = body.globalConfigs?.tiles;
        if (Array.isArray(syncedTiles)) {
          for (const t of syncedTiles) {
            if (!t || typeof t !== 'object' || t.actionType !== 'subportal') continue;
            const cid = String(t.subPortalId || t.id || '').trim();
            if (!cid || cid === 'kota_education_and_charitable_trust') continue;
            onAutoProvisionCircle(cid, String(t.name || cid), session.display_name);
          }
        }
      } catch {
        // Non-fatal auto-provisioning hook failure
      }
    }
    addKotaGroupAuditLog(
      kotaGroupDb,
      session.display_name,
      `DB02 SYNC COMPLETED (${upsertedCount} item batches/records synchronized across DB 02 & isolated Circle DBs)`
    );
    addCentralAuditLog(session.display_name, `KOTA GROUP DB02 & CIRCLE DBs SYNCED (${upsertedCount} sets)`);

    return res.json({
      synced: true,
      upsertedCount,
      syncedAt: now,
      ...summary
    });
  });

  // Explicitly block non-Main-Admin or arbitrary DELETE calls on DB 02
  app.delete('/api/kota-group/db02/*', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'DELETE_BLOCKED');
    if (!session) return;
    return res.status(403).json({
      error: 'Direct deletion on KOTA GROUP INDIA DB 02 is disabled in Stage 1 to guarantee zero accidental data loss.'
    });
  });
}
