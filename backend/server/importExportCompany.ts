import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type ImportExportCategory =
  | 'importers'
  | 'exporters'
  | 'manufacturers'
  | 'raw_material_suppliers'
  | 'international_buyers'
  | 'indian_buyers'
  | 'self_employment_partners';

export type ImportExportStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ImportExportCompanyDeps {
  db: DatabaseSync;
  dataDir: string;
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
  addAuditLog: (actor: string, entry: string) => string;
  onSecurityEvent?: (evt: {
    eventType: 'PRIVILEGE_ESCALATION_ATTEMPT';
    severity: 'HIGH';
    targetAccount: string;
    req: express.Request;
    summary: string;
  }) => void;
}

const VALID_CATEGORIES = new Set<ImportExportCategory>([
  'importers',
  'exporters',
  'manufacturers',
  'raw_material_suppliers',
  'international_buyers',
  'indian_buyers',
  'self_employment_partners'
]);

const CATEGORY_CODES: Record<ImportExportCategory, string> = {
  importers: 'IMP',
  exporters: 'EXP',
  manufacturers: 'MFG',
  raw_material_suppliers: 'RAW',
  international_buyers: 'INTB',
  indian_buyers: 'INDB',
  self_employment_partners: 'SEP'
};

const VALID_STATUSES = new Set<ImportExportStatus>(['Pending', 'Approved', 'Rejected']);

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const MAX_DOCS_PER_APPLICATION = 3;
const MAX_DOC_BYTES = 4 * 1024 * 1024; // 4 MB decoded binary cap per document

function cleanText(val: unknown, maxLen = 250): string {
  return String(val || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, maxLen);
}

function cleanLongText(val: unknown, maxLen = 1800): string {
  return String(val || '')
    .trim()
    .slice(0, maxLen);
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

interface RateBucket {
  count: number;
  resetAt: number;
}

const publicSubmitRateBuckets = new Map<string, RateBucket>();
const publicTrackRateBuckets = new Map<string, RateBucket>();

function enforceRateLimit(
  buckets: Map<string, RateBucket>,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || now >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) {
    return false;
  }
  current.count += 1;
  return true;
}

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
    ? forwarded.split(',')[0]
    : '';
  return (firstForwarded || req.ip || req.socket.remoteAddress || 'unknown').trim();
}

function sanitizeDownloadFilename(name: string, fallbackExt: string): string {
  const base = path.basename(name || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!base || base === '.' || base === '..') {
    return `document${fallbackExt}`;
  }
  return base.slice(0, 96);
}

export function registerImportExportCompanyRoutes(
  app: express.Express,
  deps: ImportExportCompanyDeps
) {
  const { db, dataDir, getAdminSession, addAuditLog, onSecurityEvent } = deps;

  const uploadsDir = path.resolve(dataDir, 'kie_uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS kie_applications (
      id TEXT PRIMARY KEY,
      application_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      applicant_name TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      country TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      mandal TEXT NOT NULL,
      village TEXT NOT NULL,
      mobile TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT NOT NULL,
      products_scope TEXT NOT NULL,
      capacity_or_notes TEXT NOT NULL,
      declarations_accepted INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'Pending',
      publish_listing INTEGER NOT NULL DEFAULT 0,
      public_summary TEXT NOT NULL DEFAULT '',
      admin_notes TEXT NOT NULL DEFAULT '',
      submitted_at TEXT NOT NULL,
      reviewed_at TEXT,
      reviewed_by TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_kie_apps_category_status
      ON kie_applications(category, status, publish_listing);

    CREATE TABLE IF NOT EXISTS kie_documents (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL,
      doc_label TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      stored_filename TEXT NOT NULL,
      uploaded_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_kie_docs_app_id
      ON kie_documents(application_id);

    CREATE TRIGGER IF NOT EXISTS trg_kie_apps_no_delete
    BEFORE DELETE ON kie_applications
    BEGIN
      SELECT RAISE(ABORT, 'Kota Import & Export records cannot be deleted directly.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_kie_docs_no_delete
    BEFORE DELETE ON kie_documents
    BEGIN
      SELECT RAISE(ABORT, 'Kota Import & Export document metadata cannot be deleted directly.');
    END;
  `);

  // Scoped APK + Web CORS middleware for Kota Import & Export Company routes
  app.use('/api/import-export-company', (req, res, next) => {
    const allowedOrigin = isAllowedApkOrWebOrigin(req.headers.origin);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  function requireMainAdmin(
    req: express.Request,
    res: express.Response
  ): NonNullable<ReturnType<typeof getAdminSession>> | null {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({ error: 'Main Admin authentication required.' });
      return null;
    }
    if (session.role !== 'main_admin') {
      addAuditLog(
        session.display_name,
        `BLOCKED KOTA IMPORT & EXPORT ADMIN ACCESS by ${session.role}`
      );
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main-Admin (${session.role}) attempted to access confidential KOTA IMPORT & EXPORT COMPANY admin records.`
      });
      res.status(403).json({
        error: 'Only Main Admin is authorized to access confidential company applications and uploaded documents.'
      });
      return null;
    }
    return session;
  }

  // 1. Public Registration Submission (All 7 Independent Categories)
  app.post('/api/import-export-company/applications', (req, res) => {
    const clientIp = getClientKey(req);
    if (!enforceRateLimit(publicSubmitRateBuckets, clientIp, 15, 10 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Too many submissions from this network. Please wait a few minutes and try again.'
      });
    }

    const body = req.body || {};
    const category = cleanText(body.category, 40) as ImportExportCategory;
    if (!VALID_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Invalid registration category selected.' });
    }

    const applicantName = cleanText(body.applicantName, 140);
    const organizationName = cleanText(body.organizationName, 180);
    const country = cleanText(body.country || 'India', 100);
    const state = cleanText(body.state, 100);
    const district = cleanText(body.district, 100);
    const mandal = cleanText(body.mandal, 100);
    const village = cleanText(body.village, 100);
    const mobile = cleanText(body.mobile, 30);
    const whatsapp = cleanText(body.whatsapp || body.mobile, 30);
    const email = cleanText(body.email, 160).toLowerCase();
    const productsScope = cleanText(body.productsScope, 350);
    const capacityOrNotes = cleanLongText(body.capacityOrNotes, 1800);
    const declarationsAccepted = body.declarationsAccepted === true;

    if (!applicantName || applicantName.length < 2) {
      return res.status(400).json({ error: 'Applicant / Authorized Representative full name is required.' });
    }
    if (!organizationName || organizationName.length < 2) {
      return res.status(400).json({ error: 'Company / Enterprise / Partner name is required.' });
    }
    if (!country) {
      return res.status(400).json({ error: 'Country is required.' });
    }
    if (country.toLowerCase() === 'india' && (!state || !district)) {
      return res.status(400).json({ error: 'State and District are required for Indian registrations.' });
    }
    const mobileDigits = mobile.replace(/\D/g, '');
    if (mobileDigits.length < 8 || mobileDigits.length > 15) {
      return res.status(400).json({ error: 'Valid contact phone / mobile number is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (!productsScope || productsScope.length < 3) {
      return res.status(400).json({ error: 'Please describe the products, raw materials, or business scope.' });
    }
    if (!declarationsAccepted) {
      return res.status(400).json({
        error: 'You must confirm accuracy and agreement to documentary verification and legal requirements.'
      });
    }

    // Validate optional / required supporting documents
    const rawDocs = Array.isArray(body.documents) ? body.documents : [];
    if (rawDocs.length > MAX_DOCS_PER_APPLICATION) {
      return res.status(400).json({
        error: `A maximum of ${MAX_DOCS_PER_APPLICATION} supporting documents may be attached per application.`
      });
    }

    const parsedDocs: Array<{
      id: string;
      docLabel: string;
      originalName: string;
      mimeType: string;
      buffer: Buffer;
      storedFilename: string;
    }> = [];

    for (let i = 0; i < rawDocs.length; i += 1) {
      const item = rawDocs[i] || {};
      const docLabel = cleanText(item.docLabel || `Supporting Document ${i + 1}`, 100);
      const originalName = cleanText(item.fileName || `document_${i + 1}`, 150);
      const dataUrl = String(item.dataUrl || '').trim();
      const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        return res.status(400).json({
          error: `Document "${originalName}" must be uploaded as a valid base64-encoded PDF or image.`
        });
      }
      const mimeType = match[1].toLowerCase();
      const ext = MIME_TO_EXT[mimeType];
      if (!ext) {
        return res.status(400).json({
          error: `Unsupported file type for "${originalName}". Allowed formats: PDF, JPG, PNG, WEBP.`
        });
      }
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > MAX_DOC_BYTES) {
        return res.status(400).json({
          error: `Document "${originalName}" exceeds the 4 MB maximum file size.`
        });
      }
      const storedFilename = `${crypto.randomBytes(16).toString('hex')}${ext}`;
      parsedDocs.push({
        id: crypto.randomUUID(),
        docLabel,
        originalName,
        mimeType,
        buffer,
        storedFilename
      });
    }

    const now = new Date().toISOString();
    const recordId = crypto.randomUUID();
    const catCode = CATEGORY_CODES[category];
    const year = new Date().getFullYear();
    const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const applicationId = `KIE-${catCode}-${year}-${randomCode}`;

    // Write files inside confined uploadsDir first; clean up on error
    const writtenPaths: string[] = [];
    try {
      for (const doc of parsedDocs) {
        const destPath = path.resolve(uploadsDir, doc.storedFilename);
        if (!destPath.startsWith(uploadsDir + path.sep)) {
          throw new Error('Invalid document storage path.');
        }
        fs.writeFileSync(destPath, doc.buffer);
        writtenPaths.push(destPath);
      }

      db.prepare(`
        INSERT INTO kie_applications (
          id, application_id, category, applicant_name, organization_name,
          country, state, district, mandal, village,
          mobile, whatsapp, email, products_scope, capacity_or_notes,
          declarations_accepted, status, publish_listing, public_summary,
          admin_notes, submitted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 0, '', '', ?)
      `).run(
        recordId,
        applicationId,
        category,
        applicantName,
        organizationName,
        country,
        state || '-',
        district || '-',
        mandal || '-',
        village || '-',
        mobile,
        whatsapp || mobile,
        email,
        productsScope,
        capacityOrNotes,
        1,
        now
      );

      const insertDocStmt = db.prepare(`
        INSERT INTO kie_documents (
          id, application_id, doc_label, original_name, mime_type, size_bytes, stored_filename, uploaded_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const doc of parsedDocs) {
        insertDocStmt.run(
          doc.id,
          applicationId,
          doc.docLabel,
          doc.originalName,
          doc.mimeType,
          doc.buffer.length,
          doc.storedFilename,
          now
        );
      }
    } catch (err) {
      for (const p of writtenPaths) {
        try {
          if (fs.existsSync(p)) fs.unlinkSync(p);
        } catch {
          // ignore cleanup failure
        }
      }
      console.error('Failed to store Import & Export Company application:', err);
      return res.status(500).json({ error: 'Unable to save application securely. Please try again.' });
    }

    addAuditLog(
      'Public Portal',
      `KOTA IMPORT & EXPORT COMPANY: New ${category} application submitted (${applicationId})`
    );

    return res.status(201).json({
      receipt: {
        applicationId,
        category,
        status: 'Pending',
        submittedAt: now,
        documentsCount: parsedDocs.length
      }
    });
  });

  // 2. Public Application Status Tracker (Non-confidential status only — zero PII or documents)
  app.get('/api/import-export-company/track', (req, res) => {
    const clientIp = getClientKey(req);
    if (!enforceRateLimit(publicTrackRateBuckets, clientIp, 60, 5 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many tracking requests. Please try again shortly.' });
    }

    const applicationId = cleanText(req.query.applicationId, 64).toUpperCase();
    if (!applicationId) {
      return res.status(400).json({ error: 'Application ID is required.' });
    }

    const row = db
      .prepare(`
        SELECT application_id, category, status, submitted_at, reviewed_at, publish_listing
        FROM kie_applications
        WHERE UPPER(application_id) = ?
      `)
      .get(applicationId) as
      | {
          application_id: string;
          category: ImportExportCategory;
          status: ImportExportStatus;
          submitted_at: string;
          reviewed_at: string | null;
          publish_listing: number;
        }
      | undefined;

    if (!row) {
      return res.status(404).json({
        found: false,
        error: 'No application matched that Application ID.'
      });
    }

    return res.json({
      found: true,
      applicationId: row.application_id,
      category: row.category,
      status: row.status,
      submittedAt: row.submitted_at,
      reviewedAt: row.reviewed_at,
      publishedToDirectory: row.status === 'Approved' && row.publish_listing === 1
    });
  });

  // 3. Public Approved Listings Only (Strictly Approved + Publish-enabled; zero confidential contacts/docs)
  app.get('/api/import-export-company/approved-listings', (req, res) => {
    const requestedCategory = cleanText(req.query.category, 40);
    let rows: Array<{
      application_id: string;
      category: ImportExportCategory;
      organization_name: string;
      country: string;
      state: string;
      products_scope: string;
      public_summary: string;
      reviewed_at: string | null;
    }> = [];

    if (requestedCategory && VALID_CATEGORIES.has(requestedCategory as ImportExportCategory)) {
      rows = db
        .prepare(`
          SELECT application_id, category, organization_name, country, state, products_scope, public_summary, reviewed_at
          FROM kie_applications
          WHERE status = 'Approved' AND publish_listing = 1 AND category = ?
          ORDER BY COALESCE(reviewed_at, submitted_at) DESC
        `)
        .all(requestedCategory) as typeof rows;
    } else {
      rows = db
        .prepare(`
          SELECT application_id, category, organization_name, country, state, products_scope, public_summary, reviewed_at
          FROM kie_applications
          WHERE status = 'Approved' AND publish_listing = 1
          ORDER BY COALESCE(reviewed_at, submitted_at) DESC
        `)
        .all() as typeof rows;
    }

    return res.json({
      listings: rows.map((r) => ({
        applicationId: r.application_id,
        category: r.category,
        organizationName: r.organization_name,
        country: r.country,
        state: r.state,
        productsScope: r.products_scope,
        publicSummary: r.public_summary || '',
        approvedAt: r.reviewed_at
      }))
    });
  });

  // 4. Main Admin Confidential Applications List
  app.get('/api/import-export-company/admin/applications', (req, res) => {
    const adminSess = requireMainAdmin(req, res);
    if (!adminSess) return;

    const categoryFilter = cleanText(req.query.category, 40);
    const statusFilter = cleanText(req.query.status, 20);

    const conditions: string[] = [];
    const params: string[] = [];
    if (categoryFilter && VALID_CATEGORIES.has(categoryFilter as ImportExportCategory)) {
      conditions.push('category = ?');
      params.push(categoryFilter);
    }
    if (statusFilter && VALID_STATUSES.has(statusFilter as ImportExportStatus)) {
      conditions.push('status = ?');
      params.push(statusFilter);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const appRows = db
      .prepare(`
        SELECT *
        FROM kie_applications
        ${whereClause}
        ORDER BY submitted_at DESC
      `)
      .all(...params) as Array<{
      id: string;
      application_id: string;
      category: ImportExportCategory;
      applicant_name: string;
      organization_name: string;
      country: string;
      state: string;
      district: string;
      mandal: string;
      village: string;
      mobile: string;
      whatsapp: string;
      email: string;
      products_scope: string;
      capacity_or_notes: string;
      status: ImportExportStatus;
      publish_listing: number;
      public_summary: string;
      admin_notes: string;
      submitted_at: string;
      reviewed_at: string | null;
      reviewed_by: string | null;
    }>;

    const docRows = db
      .prepare(`
        SELECT id, application_id, doc_label, original_name, mime_type, size_bytes, uploaded_at
        FROM kie_documents
        ORDER BY uploaded_at ASC
      `)
      .all() as Array<{
      id: string;
      application_id: string;
      doc_label: string;
      original_name: string;
      mime_type: string;
      size_bytes: number;
      uploaded_at: string;
    }>;

    const docsByApp = new Map<string, typeof docRows>();
    for (const d of docRows) {
      const list = docsByApp.get(d.application_id) || [];
      list.push(d);
      docsByApp.set(d.application_id, list);
    }

    const summaryCounts = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
          SUM(CASE WHEN status = 'Approved' AND publish_listing = 1 THEN 1 ELSE 0 END) as published
        FROM kie_applications
      `)
      .get() as {
      total: number;
      pending: number;
      approved: number;
      rejected: number;
      published: number;
    };

    return res.json({
      summary: {
        total: Number(summaryCounts?.total || 0),
        pending: Number(summaryCounts?.pending || 0),
        approved: Number(summaryCounts?.approved || 0),
        rejected: Number(summaryCounts?.rejected || 0),
        published: Number(summaryCounts?.published || 0)
      },
      applications: appRows.map((a) => ({
        id: a.id,
        applicationId: a.application_id,
        category: a.category,
        applicantName: a.applicant_name,
        organizationName: a.organization_name,
        country: a.country,
        state: a.state,
        district: a.district,
        mandal: a.mandal,
        village: a.village,
        mobile: a.mobile,
        whatsapp: a.whatsapp,
        email: a.email,
        productsScope: a.products_scope,
        capacityOrNotes: a.capacity_or_notes,
        status: a.status,
        publishListing: a.publish_listing === 1,
        publicSummary: a.public_summary,
        adminNotes: a.admin_notes,
        submittedAt: a.submitted_at,
        reviewedAt: a.reviewed_at,
        reviewedBy: a.reviewed_by,
        documents: (docsByApp.get(a.application_id) || []).map((d) => ({
          id: d.id,
          docLabel: d.doc_label,
          originalName: d.original_name,
          mimeType: d.mime_type,
          sizeBytes: d.size_bytes,
          uploadedAt: d.uploaded_at
        }))
      }))
    });
  });

  // 5. Main Admin Confidential Document Download / Inspection
  app.get('/api/import-export-company/admin/documents/:docId', (req, res) => {
    const adminSess = requireMainAdmin(req, res);
    if (!adminSess) return;

    const docId = cleanText(req.params.docId, 80);
    if (!docId) {
      return res.status(400).json({ error: 'Document ID required.' });
    }

    const doc = db
      .prepare(`
        SELECT id, application_id, original_name, mime_type, stored_filename
        FROM kie_documents
        WHERE id = ?
      `)
      .get(docId) as
      | {
          id: string;
          application_id: string;
          original_name: string;
          mime_type: string;
          stored_filename: string;
        }
      | undefined;

    if (!doc) {
      return res.status(404).json({ error: 'Document record not found.' });
    }

    const filePath = path.resolve(uploadsDir, path.basename(doc.stored_filename));
    if (!filePath.startsWith(uploadsDir + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Stored document file is unavailable.' });
    }

    const ext = MIME_TO_EXT[doc.mime_type] || '';
    const safeFilename = sanitizeDownloadFilename(doc.original_name, ext);

    addAuditLog(
      adminSess.display_name,
      `KOTA IMPORT & EXPORT COMPANY: Main Admin accessed confidential document ${safeFilename} (${doc.application_id})`
    );

    res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    return res.sendFile(filePath);
  });

  // 6. Main Admin Approval / Rejection / Public Listing Control
  app.patch('/api/import-export-company/admin/applications/:applicationId/status', (req, res) => {
    const adminSess = requireMainAdmin(req, res);
    if (!adminSess) return;

    const applicationId = cleanText(req.params.applicationId, 64).toUpperCase();
    const existing = db
      .prepare('SELECT application_id, status FROM kie_applications WHERE UPPER(application_id) = ?')
      .get(applicationId) as { application_id: string; status: ImportExportStatus } | undefined;

    if (!existing) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const nextStatus = cleanText(req.body?.status, 20) as ImportExportStatus;
    if (!VALID_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: 'Status must be Pending, Approved, or Rejected.' });
    }

    // Only Approved entries may ever be published to public directory listings
    const publishListing = nextStatus === 'Approved' && Boolean(req.body?.publishListing) ? 1 : 0;
    const publicSummary = cleanLongText(req.body?.publicSummary || '', 500);
    const adminNotes = cleanLongText(req.body?.adminNotes || '', 1000);
    const reviewedAt = nextStatus === 'Pending' ? null : new Date().toISOString();
    const reviewedBy = nextStatus === 'Pending' ? null : adminSess.display_name;

    db.prepare(`
      UPDATE kie_applications
      SET status = ?,
          publish_listing = ?,
          public_summary = ?,
          admin_notes = ?,
          reviewed_at = ?,
          reviewed_by = ?
      WHERE application_id = ?
    `).run(
      nextStatus,
      publishListing,
      publicSummary,
      adminNotes,
      reviewedAt,
      reviewedBy,
      existing.application_id
    );

    addAuditLog(
      adminSess.display_name,
      `KOTA IMPORT & EXPORT COMPANY: ${existing.application_id} status set to ${nextStatus} (Published=${publishListing === 1 ? 'Yes' : 'No'})`
    );

    return res.json({
      applicationId: existing.application_id,
      status: nextStatus,
      publishListing: publishListing === 1,
      publicSummary,
      adminNotes,
      reviewedAt,
      reviewedBy
    });
  });

  // Explicit DELETE denial: no Sub Admin or user can delete Kota Import & Export Company records
  app.delete('/api/import-export-company/*', (req, res) => {
    const adminSess = getAdminSession(req);
    if (!adminSess) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    addAuditLog(
      adminSess.display_name,
      `KOTA IMPORT & EXPORT COMPANY: Blocked DELETE attempt by ${adminSess.role}`
    );
    if (adminSess.role !== 'main_admin') {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${adminSess.role}:${adminSess.display_name}`,
        req,
        summary: `Non-Main-Admin role (${adminSess.role}) attempted to delete records in Kota Import & Export Company Circle DB.`
      });
    }
    return res.status(403).json({
      error: 'Forbidden: Records in Kota Import & Export Company Circle Database are permanent and protected from deletion.'
    });
  });
}
