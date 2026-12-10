import type express from 'express';
import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export type CommitteeLevel = 'national' | 'state' | 'district' | 'mandal' | 'village';

export type MonthlyComplianceStatus =
  | 'Not Started'
  | 'Meeting Scheduled'
  | 'Meeting Completed'
  | 'Minutes Pending'
  | 'Book Copy Pending'
  | 'Submitted for Review'
  | 'Approved'
  | 'Rejected / Correction Required'
  | 'Late Submission';

export const ALL_MONTHLY_STATUSES: MonthlyComplianceStatus[] = [
  'Not Started',
  'Meeting Scheduled',
  'Meeting Completed',
  'Minutes Pending',
  'Book Copy Pending',
  'Submitted for Review',
  'Approved',
  'Rejected / Correction Required',
  'Late Submission'
];

export interface CommitteeReportingDeps {
  reportsDb: DatabaseSync;
  kectDb: DatabaseSync;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    assigned_state: string | null;
    assigned_district: string | null;
    assigned_mandal: string | null;
    assigned_village: string | null;
    username: string | null;
    member_id?: string | null;
  } | null;
  getStateCode: (stateName: string) => string;
  getDistrictCode: (districtName: string) => string;
  addAuditLog: (actor: string, entry: string) => string;
  onSecurityEvent?: (evt: {
    eventType: 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_LOGIN_ATTEMPT';
    severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetAccount: string;
    req: express.Request;
    summary: string;
  }) => void;
}

interface ResolvedMemberIdentity {
  memberId: string;
  memberName: string;
  designation: string;
  committeeLevel: CommitteeLevel;
  state: string;
  district: string;
  mandal: string;
  village: string;
  role: string;
  isMainAdmin: boolean;
  isCommitteeAdmin: boolean;
  adminSession: ReturnType<CommitteeReportingDeps['getAdminSession']>;
}

const SAFE_ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const LEVEL_RANK: Record<CommitteeLevel, number> = {
  village: 1,
  mandal: 2,
  district: 3,
  state: 4,
  national: 5
};

const LEVEL_CODE: Record<CommitteeLevel, string> = {
  national: 'NAT',
  state: 'STA',
  district: 'DIS',
  mandal: 'MAN',
  village: 'VIL'
};

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

const MAX_ATTACHMENT_DATAURL_CHARS = 8 * 1024 * 1024; // ~6MB binary limit

function generateCsprngToken(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SAFE_ID_ALPHABET[crypto.randomInt(0, SAFE_ID_ALPHABET.length)];
  }
  return out;
}

function getTodayIstDate(): string {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return istNow.toISOString().slice(0, 10);
}

function getCurrentIstMonth(): string {
  return getTodayIstDate().slice(0, 7);
}

function geoSlug(val?: string): string {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildCanonicalGeoId(
  level: CommitteeLevel,
  state: string,
  district?: string,
  mandal?: string,
  village?: string
): string {
  if (level === 'national') return 'national:india';
  const parts = [level, geoSlug(state)];
  if (level === 'district' || level === 'mandal' || level === 'village') parts.push(geoSlug(district));
  if (level === 'mandal' || level === 'village') parts.push(geoSlug(mandal));
  if (level === 'village') parts.push(geoSlug(village));
  return parts.join(':');
}

function getUpwardTargetLevel(level: CommitteeLevel): string {
  switch (level) {
    case 'village':
      return 'mandal (+ Village Direct Main Admin)';
    case 'mandal':
      return 'district';
    case 'district':
      return 'state';
    case 'state':
      return 'national';
    case 'national':
    default:
      return 'main_admin';
  }
}

function isMeetingWithinWindow(reportMonth: string, meetingDate: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(reportMonth) || !/^\d{4}-\d{2}-\d{2}$/.test(meetingDate)) return false;
  if (!meetingDate.startsWith(reportMonth + '-')) return false;
  const day = Number(meetingDate.slice(8, 10));
  return Number.isInteger(day) && day >= 1 && day <= 10;
}

function isLateForMonth(reportMonth: string, refDate?: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(reportMonth)) return false;
  const checkDate = refDate && /^\d{4}-\d{2}-\d{2}$/.test(refDate) ? refDate : getTodayIstDate();
  const checkMonth = checkDate.slice(0, 7);
  if (checkMonth > reportMonth) return true;
  if (checkMonth < reportMonth) return false;
  const day = Number(checkDate.slice(8, 10));
  return day > 10;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function ensureCommitteeReportingSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS committee_registry (
      committee_id TEXT PRIMARY KEY,
      geo_id TEXT UNIQUE NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      committee_name TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      chairman_name TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_committee_reg_geo
      ON committee_registry(level, state, district, mandal, village, is_active);

    CREATE TABLE IF NOT EXISTS daily_work_sheets (
      report_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_date TEXT NOT NULL,
      chairman_name TEXT NOT NULL,
      secretary_name TEXT NOT NULL DEFAULT '',
      activities_summary TEXT NOT NULL,
      beneficiaries_count INTEGER NOT NULL DEFAULT 0,
      field_visits_count INTEGER NOT NULL DEFAULT 0,
      issues_noticed TEXT NOT NULL DEFAULT '',
      next_day_plan TEXT NOT NULL DEFAULT '',
      upward_target_level TEXT NOT NULL,
      submitted_by TEXT NOT NULL,
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      is_locked INTEGER NOT NULL DEFAULT 1,
      UNIQUE(committee_id, report_date)
    );

    CREATE INDEX IF NOT EXISTS idx_daily_ws_date_geo
      ON daily_work_sheets(report_date, level, state, district);

    CREATE TABLE IF NOT EXISTS monthly_account_sheets (
      report_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_month TEXT NOT NULL,
      opening_balance REAL NOT NULL,
      total_receipts_credit REAL NOT NULL,
      total_payments_debit REAL NOT NULL,
      closing_balance REAL NOT NULL,
      receipts_breakdown_json TEXT NOT NULL DEFAULT '[]',
      payments_breakdown_json TEXT NOT NULL DEFAULT '[]',
      auditor_remarks TEXT NOT NULL DEFAULT '',
      upward_target_level TEXT NOT NULL,
      submitted_by TEXT NOT NULL,
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      is_locked INTEGER NOT NULL DEFAULT 1,
      UNIQUE(committee_id, report_month)
    );

    CREATE INDEX IF NOT EXISTS idx_monthly_acc_geo
      ON monthly_account_sheets(report_month, level, state, district);

    CREATE TABLE IF NOT EXISTS monthly_resolutions (
      report_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_month TEXT NOT NULL,
      meeting_date TEXT NOT NULL,
      members_present_count INTEGER NOT NULL,
      quorum_confirmed INTEGER NOT NULL DEFAULT 1,
      resolution_number TEXT NOT NULL,
      resolution_title TEXT NOT NULL,
      resolution_text TEXT NOT NULL,
      proposer_name TEXT NOT NULL,
      seconder_name TEXT NOT NULL,
      upward_target_level TEXT NOT NULL,
      submitted_by TEXT NOT NULL,
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      is_locked INTEGER NOT NULL DEFAULT 1,
      UNIQUE(committee_id, report_month)
    );

    CREATE INDEX IF NOT EXISTS idx_monthly_res_geo
      ON monthly_resolutions(report_month, level, state, district);

    CREATE TABLE IF NOT EXISTS report_reviews (
      review_id TEXT PRIMARY KEY,
      report_type TEXT NOT NULL CHECK (report_type IN ('daily_work_sheet', 'monthly_account_sheet', 'monthly_resolution')),
      report_id TEXT NOT NULL,
      committee_id TEXT NOT NULL,
      review_status TEXT NOT NULL CHECK (review_status IN ('Verified', 'Noted', 'Clarification Requested')),
      remarks TEXT NOT NULL,
      reviewed_by TEXT NOT NULL,
      reviewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reporting_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL
    );

    -- =======================================================================
    -- STAGE 2 INTEGRATED COMMITTEE MANAGEMENT TABLES (NO DUPLICATE DB)
    -- =======================================================================

    -- Module 1: Monthly Committee Meeting Management + Digital Minutes
    CREATE TABLE IF NOT EXISTS committee_monthly_meetings (
      meeting_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_month TEXT NOT NULL,
      meeting_date TEXT NOT NULL,
      meeting_time TEXT NOT NULL DEFAULT '10:30',
      location TEXT NOT NULL,
      chairman_name TEXT NOT NULL DEFAULT '',
      secretary_name TEXT NOT NULL DEFAULT '',
      present_members_json TEXT NOT NULL DEFAULT '[]',
      absent_members_json TEXT NOT NULL DEFAULT '[]',
      agenda TEXT NOT NULL DEFAULT '',
      discussion_details TEXT NOT NULL DEFAULT '',
      resolution_number TEXT NOT NULL DEFAULT '',
      resolution_description TEXT NOT NULL DEFAULT '',
      decisions_action_items_json TEXT NOT NULL DEFAULT '[]',
      digital_minutes_text TEXT NOT NULL DEFAULT '',
      is_scheduled_only INTEGER NOT NULL DEFAULT 0,
      is_within_window INTEGER NOT NULL DEFAULT 1,
      is_late_submission INTEGER NOT NULL DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'Draft' CHECK (
        approval_status IN ('Draft', 'Pending Review', 'Approved', 'Rejected / Correction Required')
      ),
      review_remarks TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT NOT NULL DEFAULT '',
      reviewed_at TEXT NOT NULL DEFAULT '',
      submitted_by TEXT NOT NULL,
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      deleted_by TEXT NOT NULL DEFAULT '',
      deleted_at TEXT NOT NULL DEFAULT ''
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_cmm_active_month
      ON committee_monthly_meetings(committee_id, report_month)
      WHERE is_deleted = 0;

    CREATE INDEX IF NOT EXISTS idx_cmm_month_geo
      ON committee_monthly_meetings(report_month, level, state, district, is_deleted);

    -- Module 1B: Physical Resolution Book Documents linked to exact Meeting ID
    CREATE TABLE IF NOT EXISTS committee_meeting_documents (
      doc_id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL,
      committee_id TEXT NOT NULL,
      report_month TEXT NOT NULL,
      book_page_number TEXT NOT NULL,
      resolution_serial_number TEXT NOT NULL,
      meeting_reference TEXT NOT NULL,
      document_date TEXT NOT NULL,
      capture_source TEXT NOT NULL CHECK (capture_source IN ('camera', 'gallery', 'pdf')),
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      data_url TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_by_role TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      deleted_by TEXT NOT NULL DEFAULT '',
      deleted_at TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_meeting_docs_mtg
      ON committee_meeting_documents(meeting_id, committee_id, is_deleted);

    -- Module 2: Monthly Accounts Opening/Cash/Bank Balance Profiles
    CREATE TABLE IF NOT EXISTS committee_account_profiles (
      account_profile_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_month TEXT NOT NULL,
      opening_balance REAL NOT NULL DEFAULT 0,
      cash_opening_balance REAL NOT NULL DEFAULT 0,
      bank_opening_balance REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      updated_by TEXT NOT NULL,
      updated_by_role TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(committee_id, report_month)
    );

    -- Module 2B: Itemized Income & Expense Ledger Entries (Pending Approval until Super Main Admin approves)
    CREATE TABLE IF NOT EXISTS committee_ledger_entries (
      entry_id TEXT PRIMARY KEY,
      committee_id TEXT NOT NULL,
      geo_id TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('national', 'state', 'district', 'mandal', 'village')),
      state TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_month TEXT NOT NULL,
      entry_type TEXT NOT NULL CHECK (entry_type IN ('income', 'expense')),
      entry_date TEXT NOT NULL,
      voucher_or_receipt_no TEXT NOT NULL,
      category_or_source TEXT NOT NULL,
      description TEXT NOT NULL,
      payment_mode TEXT NOT NULL DEFAULT 'Cash' CHECK (payment_mode IN ('Cash', 'Bank')),
      amount REAL NOT NULL CHECK (amount > 0),
      attachment_doc_id TEXT NOT NULL DEFAULT '',
      attachment_file_name TEXT NOT NULL DEFAULT '',
      approval_status TEXT NOT NULL DEFAULT 'Pending Approval' CHECK (
        approval_status IN ('Pending Approval', 'Approved', 'Rejected / Correction Required')
      ),
      review_remarks TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT NOT NULL DEFAULT '',
      reviewed_at TEXT NOT NULL DEFAULT '',
      submitted_by TEXT NOT NULL,
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      deleted_by TEXT NOT NULL DEFAULT '',
      deleted_at TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_ledger_month_geo
      ON committee_ledger_entries(committee_id, report_month, entry_type, approval_status, is_deleted);

    -- Module 3: Registered Member Individual Daily Work Reports
    CREATE TABLE IF NOT EXISTS member_daily_work_reports (
      report_id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL,
      member_name TEXT NOT NULL,
      designation TEXT NOT NULL,
      committee_level TEXT NOT NULL CHECK (committee_level IN ('national', 'state', 'district', 'mandal', 'village')),
      committee_id TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL DEFAULT '',
      mandal TEXT NOT NULL DEFAULT '',
      village TEXT NOT NULL DEFAULT '',
      report_date TEXT NOT NULL,
      work_description TEXT NOT NULL,
      members_contacted TEXT NOT NULL DEFAULT '',
      activities_conducted TEXT NOT NULL DEFAULT '',
      social_service_activities TEXT NOT NULL DEFAULT '',
      new_projects_tasks TEXT NOT NULL DEFAULT '',
      tomorrow_work_plan TEXT NOT NULL DEFAULT '',
      attachment_ids_json TEXT NOT NULL DEFAULT '[]',
      approval_status TEXT NOT NULL DEFAULT 'Pending Review' CHECK (
        approval_status IN ('Pending Review', 'Approved', 'Rejected / Correction Required')
      ),
      review_remarks TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT NOT NULL DEFAULT '',
      reviewed_at TEXT NOT NULL DEFAULT '',
      submitted_by_role TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      deleted_by TEXT NOT NULL DEFAULT '',
      deleted_at TEXT NOT NULL DEFAULT ''
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_member_daily_unique
      ON member_daily_work_reports(member_id, report_date)
      WHERE is_deleted = 0;

    CREATE INDEX IF NOT EXISTS idx_member_daily_month
      ON member_daily_work_reports(member_id, report_date, is_deleted);

    -- Protected Attachment Vault for Ledger & Member Daily Work Supporting Files
    CREATE TABLE IF NOT EXISTS committee_report_attachments (
      doc_id TEXT PRIMARY KEY,
      owner_type TEXT NOT NULL CHECK (owner_type IN ('ledger_entry', 'member_daily')),
      owner_id TEXT NOT NULL,
      committee_id TEXT NOT NULL DEFAULT '',
      member_id TEXT NOT NULL DEFAULT '',
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      data_url TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0
    );

    -- Immutable database triggers: submitted official 1-page sheets, reviews & audit logs cannot be updated or deleted
    CREATE TRIGGER IF NOT EXISTS trg_daily_ws_no_update
    BEFORE UPDATE ON daily_work_sheets
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Daily Work Sheets are locked and immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_daily_ws_no_delete
    BEFORE DELETE ON daily_work_sheets
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Daily Work Sheets cannot be deleted.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_monthly_acc_no_update
    BEFORE UPDATE ON monthly_account_sheets
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Monthly Account Sheets are locked and immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_monthly_acc_no_delete
    BEFORE DELETE ON monthly_account_sheets
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Monthly Account Sheets cannot be deleted.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_monthly_res_no_update
    BEFORE UPDATE ON monthly_resolutions
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Monthly Resolutions are locked and immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_monthly_res_no_delete
    BEFORE DELETE ON monthly_resolutions
    BEGIN
      SELECT RAISE(ABORT, 'Submitted Monthly Resolutions cannot be deleted.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_reviews_no_update
    BEFORE UPDATE ON report_reviews
    BEGIN
      SELECT RAISE(ABORT, 'Super Main Admin report reviews are immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_reviews_no_delete
    BEFORE DELETE ON report_reviews
    BEGIN
      SELECT RAISE(ABORT, 'Super Main Admin report reviews cannot be deleted.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_rep_audit_no_update
    BEFORE UPDATE ON reporting_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Committee reporting audit logs are immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_rep_audit_no_delete
    BEFORE DELETE ON reporting_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Committee reporting audit logs cannot be deleted.');
    END;
  `);
}

export function registerKectCommitteeReportingRoutes(
  app: express.Express,
  deps: CommitteeReportingDeps
): void {
  const { reportsDb, kectDb, getAdminSession, getStateCode, getDistrictCode, addAuditLog, onSecurityEvent } = deps;
  ensureCommitteeReportingSchema(reportsDb);

  function appendReportAudit(actor: string, action: string, details: string): void {
    const ts = new Date().toISOString();
    reportsDb
      .prepare('INSERT INTO reporting_audit_logs (timestamp, actor, action, details) VALUES (?, ?, ?, ?)')
      .run(ts, actor, action, details);
    addAuditLog(actor, `[COMMITTEE_REPORTING] ${action}: ${details}`);
  }

  function allocateUniqueCommitteeId(
    level: CommitteeLevel,
    state: string,
    district?: string
  ): string {
    const lvlCode = LEVEL_CODE[level];
    const stCode = level === 'national' ? 'IN' : getStateCode(state || 'India');
    const dstCode =
      level === 'district' || level === 'mandal' || level === 'village'
        ? getDistrictCode(district || state || 'GEN')
        : null;

    for (let attempt = 0; attempt < 25; attempt++) {
      const rand = generateCsprngToken(6);
      const candidate = dstCode
        ? `KECT-CID-${lvlCode}-${stCode}-${dstCode}-${rand}`
        : `KECT-CID-${lvlCode}-${stCode}-${rand}`;
      const existing = reportsDb
        .prepare('SELECT committee_id FROM committee_registry WHERE committee_id = ?')
        .get(candidate);
      if (!existing) return candidate;
    }
    throw new Error('Unable to allocate unique non-sequential Committee ID.');
  }

  function ensureCommitteeRecord(params: {
    level: CommitteeLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    committeeName?: string;
    chairmanName?: string;
    createdBy: string;
  }): Record<string, any> {
    const cleanState = params.level === 'national' ? 'India' : String(params.state || '').trim();
    const cleanDistrict =
      params.level === 'district' || params.level === 'mandal' || params.level === 'village'
        ? String(params.district || '').trim()
        : '';
    const cleanMandal =
      params.level === 'mandal' || params.level === 'village' ? String(params.mandal || '').trim() : '';
    const cleanVillage = params.level === 'village' ? String(params.village || '').trim() : '';

    const geoId = buildCanonicalGeoId(params.level, cleanState, cleanDistrict, cleanMandal, cleanVillage);
    const existing = reportsDb
      .prepare('SELECT * FROM committee_registry WHERE geo_id = ?')
      .get(geoId) as Record<string, any> | undefined;
    if (existing) return existing;

    const committeeId = allocateUniqueCommitteeId(params.level, cleanState, cleanDistrict);
    const defaultName =
      params.level === 'national'
        ? 'KECT INDIA National Committee'
        : params.level === 'state'
        ? `${cleanState} State Committee`
        : params.level === 'district'
        ? `${cleanDistrict} District Committee (${cleanState})`
        : params.level === 'mandal'
        ? `${cleanMandal} Mandal Committee (${cleanDistrict})`
        : `${cleanVillage} Village Committee (${cleanMandal})`;

    const now = new Date().toISOString();
    reportsDb
      .prepare(
        `INSERT INTO committee_registry (
          committee_id, geo_id, level, committee_name, state, district, mandal, village,
          chairman_name, is_active, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
      )
      .run(
        committeeId,
        geoId,
        params.level,
        (params.committeeName || defaultName).trim(),
        cleanState,
        cleanDistrict,
        cleanMandal,
        cleanVillage,
        String(params.chairmanName || '').trim(),
        params.createdBy,
        now,
        now
      );

    return reportsDb
      .prepare('SELECT * FROM committee_registry WHERE committee_id = ?')
      .get(committeeId) as Record<string, any>;
  }

  function syncSeededCommitteesFromKectDb() {
    try {
      ensureCommitteeRecord({
        level: 'national',
        state: 'India',
        committeeName: 'KECT INDIA National Executive Committee',
        chairmanName: 'Sri Kota Narasimha Murthy',
        createdBy: 'SYSTEM_REGISTRY_INIT'
      });

      const chairmenRows = kectDb
        .prepare('SELECT geo_id, level, state, district, mandal, village, chairman_name, is_active FROM geo_chairmen')
        .all() as Array<Record<string, any>>;

      for (const row of chairmenRows) {
        if ((row.is_active ?? 1) !== 1) continue;
        const lvl = String(row.level || 'state').toLowerCase() as CommitteeLevel;
        if (!['national', 'state', 'district', 'mandal', 'village'].includes(lvl)) continue;
        ensureCommitteeRecord({
          level: lvl,
          state: String(row.state || ''),
          district: String(row.district || ''),
          mandal: String(row.mandal || ''),
          village: String(row.village || ''),
          chairmanName: String(row.chairman_name || ''),
          createdBy: 'SYSTEM_REGISTRY_SYNC'
        });
      }
    } catch (err) {
      console.error('Committee registry initial sync warning:', err);
    }
  }
  syncSeededCommitteesFromKectDb();

  function requireReportingAuth(req: express.Request, res: express.Response) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Authorized KECT Admin authentication required for Committee Reporting & Official Sheets.',
        code: 'UNAUTHENTICATED'
      });
      return null;
    }
    const allowedRoles = new Set(['main_admin', 'state_admin', 'district_admin', 'mandal_admin', 'village_admin']);
    if (!allowedRoles.has(session.role)) {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Unauthorized role (${session.role}) attempted access to internal KECT Committee Reporting.`
      });
      res.status(403).json({
        error:
          'Forbidden: Internal Committee Reporting is restricted to Super Main Admin and authorized 5-level KECT Committee Admins.'
      });
      return null;
    }
    return session;
  }

  function resolveMemberDailyAuth(req: express.Request, res: express.Response): ResolvedMemberIdentity | null {
    const adminSess = getAdminSession(req);
    if (adminSess) {
      const committeeAdminRoles = new Set([
        'main_admin',
        'state_admin',
        'district_admin',
        'mandal_admin',
        'village_admin'
      ]);
      const allowedRoles = new Set([...committeeAdminRoles, 'admin_member', 'state_chairman']);
      if (!allowedRoles.has(adminSess.role)) {
        onSecurityEvent?.({
          eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
          severity: 'MEDIUM',
          targetAccount: `${adminSess.role}:${adminSess.display_name}`,
          req,
          summary: `Disallowed role (${adminSess.role}) attempted access to Daily Work Report module.`
        });
        res.status(403).json({ error: 'Forbidden: Your account role is not authorized for Daily Work Reports.' });
        return null;
      }

      if (adminSess.role === 'admin_member') {
        let memberCode = String(adminSess.member_id || adminSess.username || adminSess.display_name);
        let fullName = adminSess.display_name;
        let designation = 'Administration Wing Member';
        try {
          const row = kectDb
            .prepare(
              'SELECT id, member_code, full_name, designation FROM admin_wing_members WHERE id = ? OR LOWER(username) = LOWER(?)'
            )
            .get(adminSess.member_id || '', adminSess.username || '') as Record<string, any> | undefined;
          if (row) {
            memberCode = String(row.member_code || row.id);
            fullName = String(row.full_name || fullName);
            designation = String(row.designation || designation);
          }
        } catch {
          // Optional table fallback in isolated test setup
        }
        return {
          memberId: memberCode,
          memberName: fullName,
          designation,
          committeeLevel: 'national',
          state: 'India',
          district: '',
          mandal: '',
          village: '',
          role: 'admin_member',
          isMainAdmin: false,
          isCommitteeAdmin: false,
          adminSession: adminSess
        };
      }

      if (adminSess.role === 'state_chairman') {
        let chairName = adminSess.display_name;
        let designation = 'State Committee Chairman';
        const stateName = adminSess.assigned_state || 'Andhra Pradesh';
        let geoId = `state:${geoSlug(stateName)}`;
        try {
          const row = kectDb
            .prepare(
              "SELECT geo_id, chairman_name, designation FROM geo_chairmen WHERE level = 'state' AND LOWER(state) = LOWER(?)"
            )
            .get(stateName) as Record<string, any> | undefined;
          if (row) {
            geoId = String(row.geo_id || geoId);
            chairName = String(row.chairman_name || chairName);
            designation = String(row.designation || designation);
          }
        } catch {
          // fallback
        }
        return {
          memberId: `CHAIR-${getStateCode(stateName)}-${geoSlug(chairName).toUpperCase().slice(0, 8)}`,
          memberName: chairName,
          designation,
          committeeLevel: 'state',
          state: stateName,
          district: '',
          mandal: '',
          village: '',
          role: 'state_chairman',
          isMainAdmin: false,
          isCommitteeAdmin: false,
          adminSession: adminSess
        };
      }

      const level: CommitteeLevel =
        adminSess.role === 'main_admin'
          ? 'national'
          : adminSess.role === 'state_admin'
          ? 'state'
          : adminSess.role === 'district_admin'
          ? 'district'
          : adminSess.role === 'mandal_admin'
          ? 'mandal'
          : 'village';

      const roleLabelMap: Record<string, string> = {
        main_admin: 'Super Main Admin & Managing Trustee',
        state_admin: 'State Committee Coordinator',
        district_admin: 'District Committee Coordinator',
        mandal_admin: 'Mandal Committee Coordinator',
        village_admin: 'Village Committee Coordinator'
      };

      const memberIdKey =
        adminSess.role === 'main_admin'
          ? 'MAIN-ADMIN-HO'
          : `ADM-${LEVEL_CODE[level]}-${geoSlug(
              adminSess.assigned_village ||
                adminSess.assigned_mandal ||
                adminSess.assigned_district ||
                adminSess.assigned_state ||
                'IN'
            )
              .toUpperCase()
              .slice(0, 12)}-${geoSlug(adminSess.username || adminSess.display_name).toUpperCase().slice(0, 8)}`;

      return {
        memberId: memberIdKey,
        memberName: adminSess.display_name,
        designation: roleLabelMap[adminSess.role] || adminSess.role,
        committeeLevel: level,
        state: level === 'national' ? 'India' : adminSess.assigned_state || '',
        district: adminSess.assigned_district || '',
        mandal: adminSess.assigned_mandal || '',
        village: adminSess.assigned_village || '',
        role: adminSess.role,
        isMainAdmin: adminSess.role === 'main_admin',
        isCommitteeAdmin: true,
        adminSession: adminSess
      };
    }

    // Registered & Approved Member authentication via KECT Chat/Member Token (`X-Kect-Chat-Token`)
    const chatToken = String(req.headers['x-kect-chat-token'] || '').trim();
    if (chatToken) {
      try {
        const sessRow = kectDb
          .prepare('SELECT * FROM chat_sessions WHERE chat_token = ?')
          .get(chatToken) as Record<string, any> | undefined;

        if (sessRow && !String(sessRow.participant_id || '').startsWith('PUB-')) {
          // Verify underlying application is still Approved & Active if tied to an application
          if (sessRow.application_id) {
            const appRow = kectDb
              .prepare('SELECT payload_json FROM applications WHERE application_id = ?')
              .get(String(sessRow.application_id)) as { payload_json: string } | undefined;
            if (!appRow) {
              res.status(403).json({ error: 'Member registration record not found or deactivated.' });
              return null;
            }
            const parsed = safeJsonParse<Record<string, any>>(appRow.payload_json, {});
            if (parsed.status !== 'Approved' || (parsed.cardStatus && parsed.cardStatus !== 'Active')) {
              res.status(403).json({
                error: 'Access Denied: Only Approved & Active registered members may submit Daily Work Reports.'
              });
              return null;
            }
          }

          const lvlRaw = String(sessRow.level || 'village').toLowerCase();
          const lvl: CommitteeLevel = ['national', 'state', 'district', 'mandal', 'village'].includes(lvlRaw)
            ? (lvlRaw as CommitteeLevel)
            : 'village';

          return {
            memberId: String(sessRow.cod_number || sessRow.participant_id),
            memberName: String(sessRow.full_name),
            designation: String(sessRow.designation || 'Registered Committee Member'),
            committeeLevel: lvl,
            state: String(sessRow.state || ''),
            district: String(sessRow.district || ''),
            mandal: String(sessRow.mandal || ''),
            village: String(sessRow.village || ''),
            role: String(sessRow.role_type || 'committee_member'),
            isMainAdmin: sessRow.role_type === 'main_admin',
            isCommitteeAdmin: false,
            adminSession: null
          };
        }
      } catch {
        // chat_sessions table may not exist in minimal unit-test mock DBs
      }
    }

    res.status(401).json({
      error: 'Authentication required. Sign in as an Approved KECT Member or Committee Admin to access Daily Work Reports.',
      code: 'UNAUTHENTICATED'
    });
    return null;
  }

  function isCommitteeVisibleToCaller(
    session: NonNullable<ReturnType<typeof getAdminSession>>,
    rec: { level: string; state: string; district?: string; mandal?: string; village?: string }
  ): boolean {
    if (session.role === 'main_admin') return true;
    const targetLevel = String(rec.level || '').toLowerCase() as CommitteeLevel;
    const targetRank = LEVEL_RANK[targetLevel] || 99;

    const eq = (a?: string | null, b?: string | null) =>
      String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

    if (session.role === 'state_admin') {
      return targetRank <= 4 && eq(session.assigned_state, rec.state);
    }
    if (session.role === 'district_admin') {
      return (
        targetRank <= 3 &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district)
      );
    }
    if (session.role === 'mandal_admin') {
      return (
        targetRank <= 2 &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district) &&
        eq(session.assigned_mandal, rec.mandal)
      );
    }
    if (session.role === 'village_admin') {
      return (
        targetRank === 1 &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district) &&
        (!session.assigned_mandal || eq(session.assigned_mandal, rec.mandal)) &&
        eq(session.assigned_village, rec.village)
      );
    }
    return false;
  }

  function canCallerSubmitForCommittee(
    session: NonNullable<ReturnType<typeof getAdminSession>>,
    rec: { level: string; state: string; district?: string; mandal?: string; village?: string }
  ): boolean {
    if (session.role === 'main_admin') return true;
    const eq = (a?: string | null, b?: string | null) =>
      String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

    if (session.role === 'state_admin') {
      return rec.level === 'state' && eq(session.assigned_state, rec.state);
    }
    if (session.role === 'district_admin') {
      return (
        rec.level === 'district' &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district)
      );
    }
    if (session.role === 'mandal_admin') {
      return (
        rec.level === 'mandal' &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district) &&
        eq(session.assigned_mandal, rec.mandal)
      );
    }
    if (session.role === 'village_admin') {
      return (
        rec.level === 'village' &&
        eq(session.assigned_state, rec.state) &&
        eq(session.assigned_district, rec.district) &&
        (!session.assigned_mandal || eq(session.assigned_mandal, rec.mandal)) &&
        eq(session.assigned_village, rec.village)
      );
    }
    return false;
  }

  function buildScopeSqlFilter(session: NonNullable<ReturnType<typeof getAdminSession>>) {
    if (session.role === 'main_admin') {
      return { whereSql: '1 = 1', params: [] as string[] };
    }
    if (session.role === 'state_admin') {
      return {
        whereSql: "level IN ('state', 'district', 'mandal', 'village') AND LOWER(state) = LOWER(?)",
        params: [session.assigned_state || '']
      };
    }
    if (session.role === 'district_admin') {
      return {
        whereSql:
          "level IN ('district', 'mandal', 'village') AND LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?)",
        params: [session.assigned_state || '', session.assigned_district || '']
      };
    }
    if (session.role === 'mandal_admin') {
      return {
        whereSql:
          "level IN ('mandal', 'village') AND LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?) AND LOWER(mandal) = LOWER(?)",
        params: [session.assigned_state || '', session.assigned_district || '', session.assigned_mandal || '']
      };
    }
    return {
      whereSql:
        "level = 'village' AND LOWER(state) = LOWER(?) AND LOWER(district) = LOWER(?) AND LOWER(village) = LOWER(?)",
      params: [session.assigned_state || '', session.assigned_district || '', session.assigned_village || '']
    };
  }

  function computeCommitteeMonthlyLifecycle(params: {
    committee: Record<string, any>;
    reportMonth: string;
    meeting: Record<string, any> | undefined;
    bookDocsCount: number;
    legacyResolution: Record<string, any> | undefined;
  }): {
    monthlyStatus: MonthlyComplianceStatus;
    isLate: boolean;
    reminderMessage: string;
  } {
    const { reportMonth, meeting, bookDocsCount, legacyResolution } = params;
    const deadlinePassed = isLateForMonth(reportMonth);

    if (!meeting) {
      if (legacyResolution) {
        const late = isLateForMonth(reportMonth, String(legacyResolution.meeting_date || ''));
        return {
          monthlyStatus: late ? 'Late Submission' : 'Book Copy Pending',
          isLate: late,
          reminderMessage: late
            ? `Submitted after 10th of ${reportMonth}. Upload physical Resolution Book scan via Monthly Meetings.`
            : 'Legacy resolution filed. Link physical Resolution Book page scan to complete compliance.'
        };
      }
      return {
        monthlyStatus: deadlinePassed ? 'Late Submission' : 'Not Started',
        isLate: deadlinePassed,
        reminderMessage: deadlinePassed
          ? `Overdue: Monthly meeting was required between 1st and 10th of ${reportMonth}.`
          : `Pending: Conduct mandatory monthly meeting between ${reportMonth}-01 and ${reportMonth}-10.`
      };
    }

    if (meeting.approval_status === 'Approved') {
      return {
        monthlyStatus: 'Approved',
        isLate: Boolean(meeting.is_late_submission),
        reminderMessage: meeting.is_late_submission
          ? `Approved by Super Main Admin (recorded as late submission for ${reportMonth}).`
          : `Compliant & Approved by Super Main Admin for ${reportMonth}.`
      };
    }

    if (meeting.approval_status === 'Rejected / Correction Required') {
      return {
        monthlyStatus: 'Rejected / Correction Required',
        isLate: Boolean(meeting.is_late_submission),
        reminderMessage: `Correction required by Super Main Admin: ${meeting.review_remarks || 'Review meeting details & resubmit.'}`
      };
    }

    if (Number(meeting.is_scheduled_only) === 1) {
      const overdue = deadlinePassed;
      return {
        monthlyStatus: overdue ? 'Late Submission' : 'Meeting Scheduled',
        isLate: overdue,
        reminderMessage: overdue
          ? `Meeting was scheduled for ${meeting.meeting_date}, past the 1st–10th monthly window.`
          : `Meeting scheduled for ${meeting.meeting_date} at ${meeting.location || 'Committee Office'}.`
      };
    }

    const hasDiscussion = String(meeting.discussion_details || '').trim().length >= 5;
    const hasMinutes =
      String(meeting.digital_minutes_text || '').trim().length >= 10 &&
      String(meeting.resolution_description || '').trim().length >= 10;

    if (!hasDiscussion && !hasMinutes) {
      return {
        monthlyStatus: 'Meeting Completed',
        isLate: Boolean(meeting.is_late_submission),
        reminderMessage: 'Meeting marked completed. Complete structured digital minutes & upload Resolution Book pages.'
      };
    }

    if (!hasMinutes) {
      return {
        monthlyStatus: 'Minutes Pending',
        isLate: Boolean(meeting.is_late_submission),
        reminderMessage: 'Minutes Pending: Finalize resolution description & structured digital minutes.'
      };
    }

    if (bookDocsCount <= 0) {
      return {
        monthlyStatus: 'Book Copy Pending',
        isLate: Boolean(meeting.is_late_submission),
        reminderMessage: 'Book Copy Pending: Upload camera photo or PDF of physical Resolution Book pages.'
      };
    }

    if (Number(meeting.is_late_submission) === 1) {
      return {
        monthlyStatus: 'Late Submission',
        isLate: true,
        reminderMessage: `Late Submission (filed after ${reportMonth}-10). Pending Super Main Admin approval.`
      };
    }

    return {
      monthlyStatus: 'Submitted for Review',
      isLate: false,
      reminderMessage: 'Complete package (Digital Minutes + Physical Book Copy) awaiting Super Main Admin review.'
    };
  }

  function storeValidatedAttachment(params: {
    ownerType: 'ledger_entry' | 'member_daily';
    ownerId: string;
    committeeId: string;
    memberId: string;
    file: { fileName?: string; mimeType?: string; dataUrl?: string; sizeBytes?: number };
    uploadedBy: string;
  }): { docId: string; fileName: string; mimeType: string; sizeBytes: number } {
    const fileName = String(params.file.fileName || 'attachment').trim().slice(0, 140);
    const mimeType = String(params.file.mimeType || '').trim().toLowerCase();
    const dataUrl = String(params.file.dataUrl || '').trim();
    const sizeBytes = Math.max(0, Math.floor(Number(params.file.sizeBytes || dataUrl.length)));

    if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
      throw new Error('Invalid attachment format. Only JPG, PNG, WebP images and PDF files are permitted.');
    }
    if (!dataUrl.startsWith('data:') || dataUrl.length > MAX_ATTACHMENT_DATAURL_CHARS) {
      throw new Error('Attachment must be a valid encoded file under 6 MB.');
    }

    const docId = `ATT-${Date.now().toString(36).toUpperCase()}-${generateCsprngToken(6)}`;
    const now = new Date().toISOString();
    reportsDb
      .prepare(
        `INSERT INTO committee_report_attachments (
          doc_id, owner_type, owner_id, committee_id, member_id,
          file_name, mime_type, size_bytes, data_url, uploaded_by, uploaded_at, is_deleted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        docId,
        params.ownerType,
        params.ownerId,
        params.committeeId,
        params.memberId,
        fileName,
        mimeType,
        sizeBytes,
        dataUrl,
        params.uploadedBy,
        now
      );

    return { docId, fileName, mimeType, sizeBytes };
  }

  function computeLedgerSummaryForCommitteeMonth(committeeId: string, reportMonth: string) {
    const profile = reportsDb
      .prepare('SELECT * FROM committee_account_profiles WHERE committee_id = ? AND report_month = ?')
      .get(committeeId, reportMonth) as Record<string, any> | undefined;

    const entries = reportsDb
      .prepare(
        `SELECT entry_id, committee_id, geo_id, level, state, district, mandal, village,
                report_month, entry_type, entry_date, voucher_or_receipt_no, category_or_source,
                description, payment_mode, amount, attachment_doc_id, attachment_file_name,
                approval_status, review_remarks, reviewed_by, reviewed_at,
                submitted_by, submitted_by_role, submitted_at, updated_at
         FROM committee_ledger_entries
         WHERE committee_id = ? AND report_month = ? AND is_deleted = 0
         ORDER BY entry_date DESC, submitted_at DESC`
      )
      .all(committeeId, reportMonth) as Array<Record<string, any>>;

    const cashOpening = Number(profile?.cash_opening_balance ?? 0);
    const bankOpening = Number(profile?.bank_opening_balance ?? 0);
    const openingBalance =
      profile != null
        ? Number(profile.opening_balance ?? cashOpening + bankOpening)
        : 0;

    let approvedIncome = 0;
    let approvedExpense = 0;
    let approvedCashIncome = 0;
    let approvedBankIncome = 0;
    let approvedCashExpense = 0;
    let approvedBankExpense = 0;
    let approvedCount = 0;

    let pendingIncome = 0;
    let pendingExpense = 0;
    let pendingCount = 0;
    let rejectedIncome = 0;
    let rejectedExpense = 0;
    let rejectedCount = 0;

    for (const row of entries) {
      const amt = Number(row.amount || 0);
      const isCash = String(row.payment_mode || 'Cash') === 'Cash';
      if (row.approval_status === 'Approved') {
        approvedCount += 1;
        if (row.entry_type === 'income') {
          approvedIncome += amt;
          if (isCash) approvedCashIncome += amt;
          else approvedBankIncome += amt;
        } else {
          approvedExpense += amt;
          if (isCash) approvedCashExpense += amt;
          else approvedBankExpense += amt;
        }
      } else if (row.approval_status === 'Rejected / Correction Required') {
        rejectedCount += 1;
        if (row.entry_type === 'income') rejectedIncome += amt;
        else rejectedExpense += amt;
      } else {
        pendingCount += 1;
        if (row.entry_type === 'income') pendingIncome += amt;
        else pendingExpense += amt;
      }
    }

    const round2 = (n: number) => Number(n.toFixed(2));
    return {
      profile: profile || {
        account_profile_id: null,
        committee_id: committeeId,
        report_month: reportMonth,
        opening_balance: 0,
        cash_opening_balance: 0,
        bank_opening_balance: 0,
        notes: ''
      },
      entries,
      approvedSummary: {
        openingBalance: round2(openingBalance),
        cashOpeningBalance: round2(cashOpening),
        bankOpeningBalance: round2(bankOpening),
        approvedIncome: round2(approvedIncome),
        approvedExpense: round2(approvedExpense),
        approvedClosingBalance: round2(openingBalance + approvedIncome - approvedExpense),
        approvedCashBalance: round2(cashOpening + approvedCashIncome - approvedCashExpense),
        approvedBankBalance: round2(bankOpening + approvedBankIncome - approvedBankExpense),
        approvedCount
      },
      unapprovedSummary: {
        pendingIncome: round2(pendingIncome),
        pendingExpense: round2(pendingExpense),
        pendingCount,
        rejectedIncome: round2(rejectedIncome),
        rejectedExpense: round2(rejectedExpense),
        rejectedCount,
        unapprovedEntriesExcluded: true
      }
    };
  }

  // =========================================================================
  // COMMITTEE REGISTRY (NON-SEQUENTIAL RANDOM 5-LEVEL IDS)
  // =========================================================================
  app.get('/api/kect/reports/committees', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const filterLevel = String(req.query.level || '').trim().toLowerCase();
    const { whereSql, params } = buildScopeSqlFilter(session);
    const rows = reportsDb
      .prepare(
        `SELECT * FROM committee_registry WHERE is_active = 1 AND (${whereSql}) ORDER BY level ASC, state ASC, district ASC, mandal ASC, village ASC`
      )
      .all(...params) as Array<Record<string, any>>;

    const filtered = filterLevel ? rows.filter((r) => r.level === filterLevel) : rows;
    return res.json({ committees: filtered });
  });

  app.post('/api/kect/reports/committees', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const level = String(req.body?.level || '').trim().toLowerCase() as CommitteeLevel;
    const state = String(req.body?.state || '').trim();
    const district = String(req.body?.district || '').trim();
    const mandal = String(req.body?.mandal || '').trim();
    const village = String(req.body?.village || '').trim();
    const committeeName = String(req.body?.committeeName || '').trim();
    const chairmanName = String(req.body?.chairmanName || '').trim();

    if (!['national', 'state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid committee level (national/state/district/mandal/village) is required.' });
    }
    if (level !== 'national' && !state) {
      return res.status(400).json({ error: 'State is required.' });
    }
    if ((level === 'district' || level === 'mandal' || level === 'village') && !district) {
      return res.status(400).json({ error: 'District is required for District/Mandal/Village committees.' });
    }
    if ((level === 'mandal' || level === 'village') && !mandal) {
      return res.status(400).json({ error: 'Mandal is required for Mandal/Village committees.' });
    }
    if (level === 'village' && !village) {
      return res.status(400).json({ error: 'Village is required for Village committees.' });
    }

    if (
      !isCommitteeVisibleToCaller(session, {
        level,
        state: level === 'national' ? 'India' : state,
        district,
        mandal,
        village
      })
    ) {
      return res.status(403).json({
        error: 'Forbidden: You can only register committees within your authorized geographical hierarchy.'
      });
    }

    const record = ensureCommitteeRecord({
      level,
      state,
      district,
      mandal,
      village,
      committeeName,
      chairmanName,
      createdBy: session.display_name
    });
    appendReportAudit(session.display_name, 'COMMITTEE_ID_REGISTERED', `${record.committee_id} (${record.geo_id})`);
    return res.status(201).json({ committee: record });
  });

  // =========================================================================
  // CONSOLIDATED REPORTING DASHBOARD + MODULE 4 MONTHLY PERFORMANCE LIFECYCLE
  // =========================================================================
  app.get('/api/kect/reports/dashboard', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.date || ''))
      ? String(req.query.date)
      : getTodayIstDate();
    const targetMonth = /^\d{4}-\d{2}$/.test(String(req.query.month || ''))
      ? String(req.query.month)
      : targetDate.slice(0, 7) || getCurrentIstMonth();
    const filterGeoId = String(req.query.geoId || '').trim();

    const { whereSql, params } = buildScopeSqlFilter(session);

    const committees = reportsDb
      .prepare(
        `SELECT * FROM committee_registry WHERE is_active = 1 AND (${whereSql}) ORDER BY level ASC, state ASC, district ASC`
      )
      .all(...params) as Array<Record<string, any>>;

    const visibleCommitteeIds = new Set(committees.map((c) => String(c.committee_id)));

    const dailySheets = reportsDb
      .prepare(`SELECT * FROM daily_work_sheets WHERE (${whereSql}) ORDER BY report_date DESC, submitted_at DESC LIMIT 250`)
      .all(...params) as Array<Record<string, any>>;

    const monthlyAccounts = reportsDb
      .prepare(`SELECT * FROM monthly_account_sheets WHERE (${whereSql}) ORDER BY report_month DESC, submitted_at DESC LIMIT 150`)
      .all(...params) as Array<Record<string, any>>;

    const monthlyResolutions = reportsDb
      .prepare(`SELECT * FROM monthly_resolutions WHERE (${whereSql}) ORDER BY report_month DESC, submitted_at DESC LIMIT 150`)
      .all(...params) as Array<Record<string, any>>;

    const allReviews = reportsDb
      .prepare('SELECT * FROM report_reviews ORDER BY reviewed_at DESC LIMIT 300')
      .all() as Array<Record<string, any>>;
    const reviews = allReviews.filter((r) => visibleCommitteeIds.has(String(r.committee_id))).slice(0, 200);

    const submittedOnDateSet = new Set(
      dailySheets.filter((d) => d.report_date === targetDate).map((d) => String(d.committee_id))
    );
    const missingCommittees = committees.filter((c) => !submittedOnDateSet.has(String(c.committee_id)));

    const scopedCommittees = filterGeoId ? committees.filter((c) => c.geo_id === filterGeoId) : committees;
    const scopedDaily = filterGeoId ? dailySheets.filter((d) => d.geo_id === filterGeoId) : dailySheets;
    const scopedAccounts = filterGeoId ? monthlyAccounts.filter((m) => m.geo_id === filterGeoId) : monthlyAccounts;
    const scopedResolutions = filterGeoId ? monthlyResolutions.filter((r) => r.geo_id === filterGeoId) : monthlyResolutions;

    // Module 4: Monthly Committee Performance Lifecycle & Reminders
    const monthMeetings = reportsDb
      .prepare(
        `SELECT * FROM committee_monthly_meetings
         WHERE report_month = ? AND is_deleted = 0 AND (${whereSql})`
      )
      .all(targetMonth, ...params) as Array<Record<string, any>>;
    const meetingByCid = new Map(monthMeetings.map((m) => [String(m.committee_id), m]));

    const bookDocCountsRows = reportsDb
      .prepare(
        `SELECT committee_id, COUNT(*) AS cnt
         FROM committee_meeting_documents
         WHERE report_month = ? AND is_deleted = 0
         GROUP BY committee_id`
      )
      .all(targetMonth) as Array<{ committee_id: string; cnt: number }>;
    const bookDocCountMap = new Map(bookDocCountsRows.map((r) => [String(r.committee_id), Number(r.cnt)]));

    const legacyResByCid = new Map(
      monthlyResolutions
        .filter((r) => String(r.report_month) === targetMonth)
        .map((r) => [String(r.committee_id), r])
    );

    const dailyMemberRows = reportsDb
      .prepare(
        `SELECT committee_id, COUNT(*) AS cnt
         FROM member_daily_work_reports
         WHERE report_date LIKE ? AND is_deleted = 0 AND committee_id != ''
         GROUP BY committee_id`
      )
      .all(`${targetMonth}-%`) as Array<{ committee_id: string; cnt: number }>;
    const memberDailyMap = new Map(dailyMemberRows.map((r) => [String(r.committee_id), Number(r.cnt)]));

    const statusCounts: Record<MonthlyComplianceStatus, number> = {
      'Not Started': 0,
      'Meeting Scheduled': 0,
      'Meeting Completed': 0,
      'Minutes Pending': 0,
      'Book Copy Pending': 0,
      'Submitted for Review': 0,
      Approved: 0,
      'Rejected / Correction Required': 0,
      'Late Submission': 0
    };

    const committeePerformanceRows = scopedCommittees.map((c) => {
      const cid = String(c.committee_id);
      const meeting = meetingByCid.get(cid);
      const bookDocsCount = bookDocCountMap.get(cid) || 0;
      const legacyResolution = legacyResByCid.get(cid);
      const lifecycle = computeCommitteeMonthlyLifecycle({
        committee: c,
        reportMonth: targetMonth,
        meeting,
        bookDocsCount,
        legacyResolution
      });
      statusCounts[lifecycle.monthlyStatus] += 1;

      const ledger = computeLedgerSummaryForCommitteeMonth(cid, targetMonth);

      return {
        committee_id: cid,
        geo_id: c.geo_id,
        committee_name: c.committee_name,
        level: c.level,
        state: c.state,
        district: c.district,
        mandal: c.mandal,
        village: c.village,
        chairman_name: c.chairman_name,
        monthlyStatus: lifecycle.monthlyStatus,
        isLate: lifecycle.isLate,
        reminderMessage: lifecycle.reminderMessage,
        meetingId: meeting?.meeting_id || null,
        meetingDate: meeting?.meeting_date || null,
        approvalStatus: meeting?.approval_status || null,
        bookDocsCount,
        approvedClosingBalance: ledger.approvedSummary.approvedClosingBalance,
        approvedIncome: ledger.approvedSummary.approvedIncome,
        approvedExpense: ledger.approvedSummary.approvedExpense,
        pendingFinancialCount: ledger.unapprovedSummary.pendingCount,
        memberDailyReportsCount: memberDailyMap.get(cid) || 0
      };
    });

    const compliantCount = statusCounts.Approved + statusCounts['Submitted for Review'];
    const reminders = committeePerformanceRows
      .filter((r) => r.monthlyStatus !== 'Approved')
      .map((r) => ({
        committee_id: r.committee_id,
        committee_name: r.committee_name,
        level: r.level,
        location: [r.village, r.mandal, r.district, r.state].filter(Boolean).join(', '),
        monthlyStatus: r.monthlyStatus,
        isLate: r.isLate,
        message: r.reminderMessage
      }));

    return res.json({
      targetDate,
      targetMonth,
      callerRole: session.role,
      committees: scopedCommittees,
      dailyWorkSheets: scopedDaily,
      monthlyAccountSheets: scopedAccounts,
      monthlyResolutions: scopedResolutions,
      reviews,
      missingDailyRegister: {
        date: targetDate,
        totalActiveCommittees: committees.length,
        submittedCount: committees.length - missingCommittees.length,
        missingCount: missingCommittees.length,
        complianceRatePercent:
          committees.length > 0
            ? Number((((committees.length - missingCommittees.length) / committees.length) * 100).toFixed(2))
            : 100,
        missingCommittees
      },
      monthlyPerformanceDashboard: {
        month: targetMonth,
        mandatoryWindow: `${targetMonth}-01 to ${targetMonth}-10`,
        isPastDeadline: isLateForMonth(targetMonth),
        totalCommittees: committeePerformanceRows.length,
        compliantOrSubmittedCount: compliantCount,
        complianceRatePercent:
          committeePerformanceRows.length > 0
            ? Number(((compliantCount / committeePerformanceRows.length) * 100).toFixed(2))
            : 100,
        statusCounts,
        committeeRows: committeePerformanceRows,
        reminders
      }
    });
  });

  app.get('/api/kect/reports/missing-daily', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.date || ''))
      ? String(req.query.date)
      : getTodayIstDate();
    const { whereSql, params } = buildScopeSqlFilter(session);

    const committees = reportsDb
      .prepare(
        `SELECT * FROM committee_registry WHERE is_active = 1 AND (${whereSql}) ORDER BY level ASC, state ASC, district ASC`
      )
      .all(...params) as Array<Record<string, any>>;

    const submittedRows = reportsDb
      .prepare(`SELECT committee_id FROM daily_work_sheets WHERE report_date = ? AND (${whereSql})`)
      .all(targetDate, ...params) as Array<{ committee_id: string }>;
    const submittedSet = new Set(submittedRows.map((r) => r.committee_id));
    const missingCommittees = committees.filter((c) => !submittedSet.has(String(c.committee_id)));

    return res.json({
      date: targetDate,
      totalActiveCommittees: committees.length,
      submittedCount: committees.length - missingCommittees.length,
      missingCount: missingCommittees.length,
      missingCommittees
    });
  });

  // =========================================================================
  // MODULE 1: MONTHLY COMMITTEE MEETING MANAGEMENT + DIGITAL MINUTES + RESOLUTION BOOK
  // =========================================================================
  app.get('/api/kect/reports/meetings', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const filterMonth = /^\d{4}-\d{2}$/.test(String(req.query.month || '')) ? String(req.query.month) : '';
    const filterCommitteeId = String(req.query.committeeId || '').trim();
    const { whereSql, params } = buildScopeSqlFilter(session);

    let querySql = `SELECT * FROM committee_monthly_meetings WHERE is_deleted = 0 AND (${whereSql})`;
    const queryParams: any[] = [...params];
    if (filterMonth) {
      querySql += ' AND report_month = ?';
      queryParams.push(filterMonth);
    }
    if (filterCommitteeId) {
      querySql += ' AND committee_id = ?';
      queryParams.push(filterCommitteeId);
    }
    querySql += ' ORDER BY report_month DESC, updated_at DESC LIMIT 200';

    const rows = reportsDb.prepare(querySql).all(...queryParams) as Array<Record<string, any>>;
    const meetingIds = rows.map((r) => String(r.meeting_id));

    const docsByMeeting = new Map<string, Array<Record<string, any>>>();
    if (meetingIds.length > 0) {
      const docRows = reportsDb
        .prepare(
          `SELECT doc_id, meeting_id, committee_id, report_month, book_page_number,
                  resolution_serial_number, meeting_reference, document_date, capture_source,
                  file_name, mime_type, size_bytes, uploaded_by, uploaded_by_role, uploaded_at
           FROM committee_meeting_documents
           WHERE is_deleted = 0
           ORDER BY uploaded_at DESC`
        )
        .all() as Array<Record<string, any>>;
      const allowedSet = new Set(meetingIds);
      for (const d of docRows) {
        if (!allowedSet.has(String(d.meeting_id))) continue;
        const list = docsByMeeting.get(String(d.meeting_id)) || [];
        list.push(d);
        docsByMeeting.set(String(d.meeting_id), list);
      }
    }

    const enriched = rows.map((m) => {
      const docs = docsByMeeting.get(String(m.meeting_id)) || [];
      const lifecycle = computeCommitteeMonthlyLifecycle({
        committee: m,
        reportMonth: String(m.report_month),
        meeting: m,
        bookDocsCount: docs.length,
        legacyResolution: undefined
      });
      return {
        ...m,
        presentMembers: safeJsonParse<string[]>(m.present_members_json, []),
        absentMembers: safeJsonParse<string[]>(m.absent_members_json, []),
        decisionsActionItems: safeJsonParse<Array<Record<string, string>>>(m.decisions_action_items_json, []),
        documents: docs,
        monthlyStatus: lifecycle.monthlyStatus,
        reminderMessage: lifecycle.reminderMessage
      };
    });

    return res.json({ meetings: enriched });
  });

  app.post('/api/kect/reports/meetings', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const level = String(req.body?.level || '').trim().toLowerCase() as CommitteeLevel;
    const state = level === 'national' ? 'India' : String(req.body?.state || '').trim();
    const district = String(req.body?.district || '').trim();
    const mandal = String(req.body?.mandal || '').trim();
    const village = String(req.body?.village || '').trim();
    const reportMonth = String(req.body?.reportMonth || getCurrentIstMonth()).trim();
    const meetingDate = String(req.body?.meetingDate || getTodayIstDate()).trim();
    const meetingTime = String(req.body?.meetingTime || '10:30').trim();
    const location = String(req.body?.location || '').trim();
    const chairmanName = String(req.body?.chairmanName || '').trim();
    const secretaryName = String(req.body?.secretaryName || '').trim();
    const presentMembers: string[] = Array.isArray(req.body?.presentMembers)
      ? req.body.presentMembers.map((x: unknown) => String(x || '').trim()).filter(Boolean)
      : String(req.body?.presentMembersText || '')
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean);
    const absentMembers: string[] = Array.isArray(req.body?.absentMembers)
      ? req.body.absentMembers.map((x: unknown) => String(x || '').trim()).filter(Boolean)
      : String(req.body?.absentMembersText || '')
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean);
    const agenda = String(req.body?.agenda || '').trim();
    const discussionDetails = String(req.body?.discussionDetails || '').trim();
    const resolutionNumberRaw = String(req.body?.resolutionNumber || '').trim();
    const resolutionDescription = String(req.body?.resolutionDescription || '').trim();
    const decisionsActionItems = Array.isArray(req.body?.decisionsActionItems)
      ? req.body.decisionsActionItems
          .map((d: any) => ({
            decision: String(d?.decision || '').trim(),
            actionItem: String(d?.actionItem || '').trim(),
            responsibleMember: String(d?.responsibleMember || '').trim(),
            deadline: String(d?.deadline || '').trim()
          }))
          .filter((d: any) => d.decision || d.actionItem)
      : [];
    const digitalMinutesText = String(req.body?.digitalMinutesText || '').trim();
    const actionMode = String(req.body?.actionMode || 'submit').trim().toLowerCase();

    if (!['national', 'state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid committee level is required.' });
    }
    if (!/^\d{4}-\d{2}$/.test(reportMonth) || !/^\d{4}-\d{2}-\d{2}$/.test(meetingDate)) {
      return res.status(400).json({ error: 'Valid Meeting Month (YYYY-MM) and Meeting Date (YYYY-MM-DD) are required.' });
    }
    if (location.length < 2 || chairmanName.length < 2) {
      return res.status(400).json({ error: 'Meeting Location and Chairman Name are required.' });
    }

    if (!canCallerSubmitForCommittee(session, { level, state, district, mandal, village })) {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Role (${session.role}) attempted to record a Monthly Meeting outside its committee jurisdiction (${level}:${state}).`
      });
      return res.status(403).json({
        error: 'Forbidden: You can only manage monthly meetings for your authorized committee jurisdiction.'
      });
    }

    if (actionMode === 'submit') {
      if (presentMembers.length < 2) {
        return res.status(400).json({ error: 'At least 2 present committee members are required to submit minutes.' });
      }
      if (agenda.length < 5 || discussionDetails.length < 10 || resolutionDescription.length < 10 || digitalMinutesText.length < 10) {
        return res.status(400).json({
          error:
            'Meeting Agenda, Discussion Details, Resolution Description, and Structured Digital Minutes (min 10 chars each) are required for submission.'
        });
      }
    }

    const committee = ensureCommitteeRecord({
      level,
      state,
      district,
      mandal,
      village,
      chairmanName,
      createdBy: session.display_name
    });

    const existing = reportsDb
      .prepare(
        'SELECT * FROM committee_monthly_meetings WHERE committee_id = ? AND report_month = ? AND is_deleted = 0'
      )
      .get(committee.committee_id, reportMonth) as Record<string, any> | undefined;

    if (existing && existing.approval_status === 'Approved') {
      return res.status(409).json({
        error: `Meeting ${existing.meeting_id} for ${reportMonth} is already Approved by Super Main Admin and locked.`
      });
    }

    const isScheduledOnly = actionMode === 'schedule' ? 1 : 0;
    const withinWindow = isMeetingWithinWindow(reportMonth, meetingDate) ? 1 : 0;
    const lateFlag =
      actionMode === 'submit' && (!withinWindow || isLateForMonth(reportMonth)) ? 1 : 0;
    const approvalStatus = actionMode === 'submit' ? 'Pending Review' : 'Draft';
    const resolutionNumber =
      resolutionNumberRaw ||
      existing?.resolution_number ||
      `RES-${LEVEL_CODE[level]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(4)}`;
    const now = new Date().toISOString();

    if (existing) {
      reportsDb
        .prepare(
          `UPDATE committee_monthly_meetings SET
            meeting_date = ?, meeting_time = ?, location = ?, chairman_name = ?, secretary_name = ?,
            present_members_json = ?, absent_members_json = ?, agenda = ?, discussion_details = ?,
            resolution_number = ?, resolution_description = ?, decisions_action_items_json = ?,
            digital_minutes_text = ?, is_scheduled_only = ?, is_within_window = ?, is_late_submission = ?,
            approval_status = ?, updated_at = ?
           WHERE meeting_id = ?`
        )
        .run(
          meetingDate,
          meetingTime,
          location,
          chairmanName,
          secretaryName,
          JSON.stringify(presentMembers),
          JSON.stringify(absentMembers),
          agenda,
          discussionDetails,
          resolutionNumber,
          resolutionDescription,
          JSON.stringify(decisionsActionItems),
          digitalMinutesText,
          isScheduledOnly,
          withinWindow,
          lateFlag,
          approvalStatus,
          now,
          existing.meeting_id
        );

      appendReportAudit(
        session.display_name,
        'MONTHLY_MEETING_UPDATED',
        `${existing.meeting_id} (${committee.committee_id}, ${reportMonth}, mode=${actionMode}, late=${lateFlag})`
      );
      const updated = reportsDb
        .prepare('SELECT * FROM committee_monthly_meetings WHERE meeting_id = ?')
        .get(existing.meeting_id);
      return res.status(200).json({ meeting: updated, committee });
    }

    const meetingId = `MTG-${LEVEL_CODE[level]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(5)}`;
    reportsDb
      .prepare(
        `INSERT INTO committee_monthly_meetings (
          meeting_id, committee_id, geo_id, level, state, district, mandal, village,
          report_month, meeting_date, meeting_time, location, chairman_name, secretary_name,
          present_members_json, absent_members_json, agenda, discussion_details,
          resolution_number, resolution_description, decisions_action_items_json,
          digital_minutes_text, is_scheduled_only, is_within_window, is_late_submission,
          approval_status, submitted_by, submitted_by_role, submitted_at, updated_at, is_deleted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        meetingId,
        committee.committee_id,
        committee.geo_id,
        level,
        committee.state,
        committee.district,
        committee.mandal,
        committee.village,
        reportMonth,
        meetingDate,
        meetingTime,
        location,
        chairmanName,
        secretaryName,
        JSON.stringify(presentMembers),
        JSON.stringify(absentMembers),
        agenda,
        discussionDetails,
        resolutionNumber,
        resolutionDescription,
        JSON.stringify(decisionsActionItems),
        digitalMinutesText,
        isScheduledOnly,
        withinWindow,
        lateFlag,
        approvalStatus,
        session.display_name,
        session.role,
        now,
        now
      );

    appendReportAudit(
      session.display_name,
      'MONTHLY_MEETING_CREATED',
      `${meetingId} (${committee.committee_id}, ${reportMonth}, mode=${actionMode}, late=${lateFlag})`
    );
    const saved = reportsDb
      .prepare('SELECT * FROM committee_monthly_meetings WHERE meeting_id = ?')
      .get(meetingId);
    return res.status(201).json({ meeting: saved, committee });
  });

  app.post('/api/kect/reports/meetings/:meetingId/documents', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const meetingId = String(req.params.meetingId || '').trim();
    const meeting = reportsDb
      .prepare('SELECT * FROM committee_monthly_meetings WHERE meeting_id = ? AND is_deleted = 0')
      .get(meetingId) as Record<string, any> | undefined;

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting record not found.' });
    }
    if (
      !canCallerSubmitForCommittee(session, {
        level: meeting.level,
        state: meeting.state,
        district: meeting.district,
        mandal: meeting.mandal,
        village: meeting.village
      })
    ) {
      return res.status(403).json({
        error: 'Forbidden: You cannot upload physical Resolution Book documents outside your committee jurisdiction.'
      });
    }
    if (meeting.approval_status === 'Approved') {
      return res.status(409).json({
        error: 'Meeting is already Approved by Super Main Admin and locked against modifications.'
      });
    }

    const bookPageNumber = String(req.body?.bookPageNumber || '').trim();
    const resolutionSerialNumber = String(req.body?.resolutionSerialNumber || '').trim();
    const meetingReference = String(req.body?.meetingReference || meeting.meeting_id).trim();
    const documentDate = String(req.body?.documentDate || meeting.meeting_date).trim();
    const captureSourceRaw = String(req.body?.captureSource || 'gallery').trim().toLowerCase();
    const captureSource = ['camera', 'gallery', 'pdf'].includes(captureSourceRaw) ? captureSourceRaw : 'gallery';

    const filesInput: Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes?: number }> = Array.isArray(
      req.body?.files
    )
      ? req.body.files
      : req.body?.dataUrl
      ? [
          {
            fileName: String(req.body?.fileName || 'resolution-page'),
            mimeType: String(req.body?.mimeType || 'image/jpeg'),
            dataUrl: String(req.body?.dataUrl),
            sizeBytes: Number(req.body?.sizeBytes || 0)
          }
        ]
      : [];

    if (!bookPageNumber || !resolutionSerialNumber || !/^\d{4}-\d{2}-\d{2}$/.test(documentDate)) {
      return res.status(400).json({
        error: 'Book Page Number, Resolution Serial Number, and valid Document Date (YYYY-MM-DD) are required.'
      });
    }
    if (filesInput.length === 0) {
      return res.status(400).json({ error: 'At least one image or PDF Resolution Book page must be provided.' });
    }

    const now = new Date().toISOString();
    const insertedDocs: Array<Record<string, any>> = [];
    for (const f of filesInput.slice(0, 12)) {
      const mimeType = String(f.mimeType || '').trim().toLowerCase();
      const dataUrl = String(f.dataUrl || '').trim();
      const fileName = String(f.fileName || 'resolution-book-page').trim().slice(0, 140);
      const sizeBytes = Math.max(0, Math.floor(Number(f.sizeBytes || dataUrl.length)));
      if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
        return res.status(400).json({
          error: `Unsupported file type (${mimeType}). Only JPG, PNG, WebP images and PDF files are permitted.`
        });
      }
      if (!dataUrl.startsWith('data:') || dataUrl.length > MAX_ATTACHMENT_DATAURL_CHARS) {
        return res.status(400).json({ error: `File "${fileName}" exceeds 6 MB limit or is invalid.` });
      }

      const docId = `RBD-${Date.now().toString(36).toUpperCase()}-${generateCsprngToken(6)}`;
      reportsDb
        .prepare(
          `INSERT INTO committee_meeting_documents (
            doc_id, meeting_id, committee_id, report_month, book_page_number,
            resolution_serial_number, meeting_reference, document_date, capture_source,
            file_name, mime_type, size_bytes, data_url, uploaded_by, uploaded_by_role, uploaded_at, is_deleted
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
        )
        .run(
          docId,
          meeting.meeting_id,
          meeting.committee_id,
          meeting.report_month,
          bookPageNumber,
          resolutionSerialNumber,
          meetingReference,
          documentDate,
          captureSource,
          fileName,
          mimeType,
          sizeBytes,
          dataUrl,
          session.display_name,
          session.role,
          now
        );

      const docMeta = reportsDb
        .prepare(
          `SELECT doc_id, meeting_id, committee_id, report_month, book_page_number,
                  resolution_serial_number, meeting_reference, document_date, capture_source,
                  file_name, mime_type, size_bytes, uploaded_by, uploaded_at
           FROM committee_meeting_documents WHERE doc_id = ?`
        )
        .get(docId) as Record<string, any>;
      insertedDocs.push(docMeta);
    }

    // If meeting was Draft or Rejected and now has minutes + book page, move to Pending Review
    const hasMinutes =
      String(meeting.digital_minutes_text || '').trim().length >= 10 &&
      String(meeting.resolution_description || '').trim().length >= 10;
    if (hasMinutes && meeting.approval_status !== 'Approved') {
      reportsDb
        .prepare("UPDATE committee_monthly_meetings SET approval_status = 'Pending Review', updated_at = ? WHERE meeting_id = ?")
        .run(now, meeting.meeting_id);
    }

    appendReportAudit(
      session.display_name,
      'RESOLUTION_BOOK_UPLOADED',
      `${insertedDocs.length} page(s) uploaded for ${meeting.meeting_id} (Book Page ${bookPageNumber}, Serial ${resolutionSerialNumber})`
    );
    return res.status(201).json({ documents: insertedDocs, meetingId: meeting.meeting_id });
  });

  // =========================================================================
  // MODULE 2: MONTHLY ACCOUNTS MANAGEMENT (OPENING / CASH / BANK / LEDGER / STRICT APPROVAL GATE)
  // =========================================================================
  app.get('/api/kect/reports/accounts/ledger', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const targetMonth = /^\d{4}-\d{2}$/.test(String(req.query.month || ''))
      ? String(req.query.month)
      : getCurrentIstMonth();
    const requestedCid = String(req.query.committeeId || '').trim();
    const { whereSql, params } = buildScopeSqlFilter(session);

    const committees = reportsDb
      .prepare(
        `SELECT * FROM committee_registry WHERE is_active = 1 AND (${whereSql}) ORDER BY level ASC, state ASC, district ASC`
      )
      .all(...params) as Array<Record<string, any>>;

    let selectedCommittee: Record<string, any> | undefined;
    if (requestedCid) {
      const lookup = reportsDb
        .prepare('SELECT * FROM committee_registry WHERE committee_id = ? AND is_active = 1')
        .get(requestedCid) as Record<string, any> | undefined;
      if (!lookup) {
        return res.status(404).json({ error: 'Requested committee not found.' });
      }
      if (
        !isCommitteeVisibleToCaller(session, {
          level: lookup.level,
          state: lookup.state,
          district: lookup.district,
          mandal: lookup.mandal,
          village: lookup.village
        })
      ) {
        onSecurityEvent?.({
          eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
          severity: 'HIGH',
          targetAccount: `${session.role}:${session.display_name}`,
          req,
          summary: `Role (${session.role}) attempted cross-jurisdiction financial ledger read (${requestedCid}).`
        });
        return res.status(403).json({
          error: 'Forbidden: You cannot inspect financial ledgers outside your authorized jurisdiction.'
        });
      }
      selectedCommittee = lookup;
    } else {
      selectedCommittee = committees[0];
    }

    if (!selectedCommittee) {
      return res.json({
        month: targetMonth,
        committee: null,
        committees: [],
        profile: null,
        entries: [],
        approvedSummary: {
          openingBalance: 0,
          cashOpeningBalance: 0,
          bankOpeningBalance: 0,
          approvedIncome: 0,
          approvedExpense: 0,
          approvedClosingBalance: 0,
          approvedCashBalance: 0,
          approvedBankBalance: 0,
          approvedCount: 0
        },
        unapprovedSummary: {
          pendingIncome: 0,
          pendingExpense: 0,
          pendingCount: 0,
          rejectedIncome: 0,
          rejectedExpense: 0,
          rejectedCount: 0,
          unapprovedEntriesExcluded: true
        },
        overviewByCommittee: []
      });
    }

    const ledger = computeLedgerSummaryForCommitteeMonth(String(selectedCommittee.committee_id), targetMonth);
    const overviewByCommittee = committees.slice(0, 60).map((c) => {
      const s = computeLedgerSummaryForCommitteeMonth(String(c.committee_id), targetMonth);
      return {
        committee_id: c.committee_id,
        committee_name: c.committee_name,
        level: c.level,
        location: [c.village, c.mandal, c.district, c.state].filter(Boolean).join(', '),
        ...s.approvedSummary,
        pendingCount: s.unapprovedSummary.pendingCount
      };
    });

    return res.json({
      month: targetMonth,
      committee: selectedCommittee,
      committees,
      ...ledger,
      overviewByCommittee
    });
  });

  app.post('/api/kect/reports/accounts/balance', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const committeeId = String(req.body?.committeeId || '').trim();
    const reportMonth = String(req.body?.reportMonth || getCurrentIstMonth()).trim();
    const cashOpeningBalance = Number(req.body?.cashOpeningBalance ?? 0);
    const bankOpeningBalance = Number(req.body?.bankOpeningBalance ?? 0);
    const openingBalanceExplicit = req.body?.openingBalance !== undefined ? Number(req.body.openingBalance) : null;
    const notes = String(req.body?.notes || '').trim();

    if (!committeeId || !/^\d{4}-\d{2}$/.test(reportMonth)) {
      return res.status(400).json({ error: 'Committee ID and valid Report Month (YYYY-MM) are required.' });
    }
    if (
      !Number.isFinite(cashOpeningBalance) ||
      cashOpeningBalance < 0 ||
      !Number.isFinite(bankOpeningBalance) ||
      bankOpeningBalance < 0
    ) {
      return res.status(400).json({ error: 'Cash and Bank Opening Balances must be non-negative numbers.' });
    }

    const openingBalance =
      openingBalanceExplicit !== null && Number.isFinite(openingBalanceExplicit) && openingBalanceExplicit >= 0
        ? openingBalanceExplicit
        : Number((cashOpeningBalance + bankOpeningBalance).toFixed(2));

    const committee = reportsDb
      .prepare('SELECT * FROM committee_registry WHERE committee_id = ? AND is_active = 1')
      .get(committeeId) as Record<string, any> | undefined;
    if (!committee) return res.status(404).json({ error: 'Committee not found.' });

    if (
      !canCallerSubmitForCommittee(session, {
        level: committee.level,
        state: committee.state,
        district: committee.district,
        mandal: committee.mandal,
        village: committee.village
      })
    ) {
      return res.status(403).json({
        error: 'Forbidden: You may only update Opening Balances for your authorized committee.'
      });
    }

    const now = new Date().toISOString();
    const existing = reportsDb
      .prepare('SELECT * FROM committee_account_profiles WHERE committee_id = ? AND report_month = ?')
      .get(committeeId, reportMonth) as Record<string, any> | undefined;

    if (existing) {
      reportsDb
        .prepare(
          `UPDATE committee_account_profiles SET
            opening_balance = ?, cash_opening_balance = ?, bank_opening_balance = ?,
            notes = ?, updated_by = ?, updated_by_role = ?, updated_at = ?
           WHERE account_profile_id = ?`
        )
        .run(
          openingBalance,
          cashOpeningBalance,
          bankOpeningBalance,
          notes,
          session.display_name,
          session.role,
          now,
          existing.account_profile_id
        );
    } else {
      const profileId = `ACC-${LEVEL_CODE[committee.level as CommitteeLevel]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(5)}`;
      reportsDb
        .prepare(
          `INSERT INTO committee_account_profiles (
            account_profile_id, committee_id, geo_id, level, state, district, mandal, village,
            report_month, opening_balance, cash_opening_balance, bank_opening_balance,
            notes, updated_by, updated_by_role, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          profileId,
          committee.committee_id,
          committee.geo_id,
          committee.level,
          committee.state,
          committee.district,
          committee.mandal,
          committee.village,
          reportMonth,
          openingBalance,
          cashOpeningBalance,
          bankOpeningBalance,
          notes,
          session.display_name,
          session.role,
          now
        );
    }

    appendReportAudit(
      session.display_name,
      'ACCOUNT_OPENING_BALANCE_SET',
      `${committeeId} (${reportMonth}) Opening=₹${openingBalance.toFixed(2)} (Cash=₹${cashOpeningBalance.toFixed(2)}, Bank=₹${bankOpeningBalance.toFixed(2)})`
    );
    const ledger = computeLedgerSummaryForCommitteeMonth(committeeId, reportMonth);
    return res.status(200).json({ committee, ...ledger });
  });

  app.post('/api/kect/reports/accounts/entries', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const committeeId = String(req.body?.committeeId || '').trim();
    const reportMonth = String(req.body?.reportMonth || getCurrentIstMonth()).trim();
    const entryType = String(req.body?.entryType || '').trim().toLowerCase();
    const entryDate = String(req.body?.entryDate || getTodayIstDate()).trim();
    const voucherOrReceiptNo = String(req.body?.voucherOrReceiptNo || '').trim();
    const categoryOrSource = String(req.body?.categoryOrSource || '').trim();
    const description = String(req.body?.description || '').trim();
    const paymentModeRaw = String(req.body?.paymentMode || 'Cash').trim();
    const paymentMode = paymentModeRaw === 'Bank' ? 'Bank' : 'Cash';
    const amount = Number(req.body?.amount);

    if (!committeeId || !/^\d{4}-\d{2}$/.test(reportMonth) || !/^\d{4}-\d{2}-\d{2}$/.test(entryDate)) {
      return res.status(400).json({ error: 'Committee ID, Report Month (YYYY-MM), and Date (YYYY-MM-DD) are required.' });
    }
    if (!['income', 'expense'].includes(entryType)) {
      return res.status(400).json({ error: 'Entry Type must be income or expense.' });
    }
    if (!voucherOrReceiptNo || !categoryOrSource || description.length < 3) {
      return res.status(400).json({
        error: `${entryType === 'income' ? 'Receipt Number & Source' : 'Voucher Number & Expense Category'} and Description are required.`
      });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero.' });
    }

    const committee = reportsDb
      .prepare('SELECT * FROM committee_registry WHERE committee_id = ? AND is_active = 1')
      .get(committeeId) as Record<string, any> | undefined;
    if (!committee) return res.status(404).json({ error: 'Committee not found.' });

    if (
      !canCallerSubmitForCommittee(session, {
        level: committee.level,
        state: committee.state,
        district: committee.district,
        mandal: committee.mandal,
        village: committee.village
      })
    ) {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Role (${session.role}) attempted unauthorized financial entry submission on ${committeeId}.`
      });
      return res.status(403).json({
        error: 'Forbidden: You may only record Income/Expense entries for your authorized committee.'
      });
    }

    const entryId = `${entryType === 'income' ? 'INC' : 'EXP'}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(6)}`;
    let attachmentDocId = '';
    let attachmentFileName = '';
    if (req.body?.attachment?.dataUrl) {
      try {
        const stored = storeValidatedAttachment({
          ownerType: 'ledger_entry',
          ownerId: entryId,
          committeeId: committee.committee_id,
          memberId: session.username || session.display_name,
          file: req.body.attachment,
          uploadedBy: session.display_name
        });
        attachmentDocId = stored.docId;
        attachmentFileName = stored.fileName;
      } catch (err) {
        return res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid attachment.' });
      }
    }

    const now = new Date().toISOString();
    // STRICT BUSINESS RULE: New entries ALWAYS start as 'Pending Approval' and NEVER count as approved accounts until Super Main Admin approves
    reportsDb
      .prepare(
        `INSERT INTO committee_ledger_entries (
          entry_id, committee_id, geo_id, level, state, district, mandal, village,
          report_month, entry_type, entry_date, voucher_or_receipt_no, category_or_source,
          description, payment_mode, amount, attachment_doc_id, attachment_file_name,
          approval_status, submitted_by, submitted_by_role, submitted_at, updated_at, is_deleted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Approval', ?, ?, ?, ?, 0)`
      )
      .run(
        entryId,
        committee.committee_id,
        committee.geo_id,
        committee.level,
        committee.state,
        committee.district,
        committee.mandal,
        committee.village,
        reportMonth,
        entryType,
        entryDate,
        voucherOrReceiptNo,
        categoryOrSource,
        description,
        paymentMode,
        amount,
        attachmentDocId,
        attachmentFileName,
        session.display_name,
        session.role,
        now,
        now
      );

    appendReportAudit(
      session.display_name,
      'LEDGER_ENTRY_ADDED_PENDING',
      `${entryId} (${entryType} ₹${amount.toFixed(2)} via ${paymentMode}) on ${committee.committee_id} (${reportMonth}) -> Pending Approval`
    );

    const saved = reportsDb.prepare('SELECT * FROM committee_ledger_entries WHERE entry_id = ?').get(entryId);
    const ledger = computeLedgerSummaryForCommitteeMonth(committeeId, reportMonth);
    return res.status(201).json({ entry: saved, ...ledger });
  });

  app.patch('/api/kect/reports/accounts/entries/:entryId', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const entryId = String(req.params.entryId || '').trim();
    const existing = reportsDb
      .prepare('SELECT * FROM committee_ledger_entries WHERE entry_id = ? AND is_deleted = 0')
      .get(entryId) as Record<string, any> | undefined;

    if (!existing) return res.status(404).json({ error: 'Ledger entry not found.' });
    if (existing.approval_status === 'Approved') {
      return res.status(409).json({
        error: 'Approved financial entries are locked by Super Main Admin and cannot be modified.'
      });
    }
    if (
      !canCallerSubmitForCommittee(session, {
        level: existing.level,
        state: existing.state,
        district: existing.district,
        mandal: existing.mandal,
        village: existing.village
      })
    ) {
      return res.status(403).json({
        error: 'Forbidden: You may only revise unapproved entries within your committee jurisdiction.'
      });
    }

    const entryDate = String(req.body?.entryDate || existing.entry_date).trim();
    const voucherOrReceiptNo = String(req.body?.voucherOrReceiptNo || existing.voucher_or_receipt_no).trim();
    const categoryOrSource = String(req.body?.categoryOrSource || existing.category_or_source).trim();
    const description = String(req.body?.description || existing.description).trim();
    const paymentMode = req.body?.paymentMode === 'Bank' ? 'Bank' : req.body?.paymentMode === 'Cash' ? 'Cash' : existing.payment_mode;
    const amount = req.body?.amount !== undefined ? Number(req.body.amount) : Number(existing.amount);

    if (!Number.isFinite(amount) || amount <= 0 || !voucherOrReceiptNo || !categoryOrSource || description.length < 3) {
      return res.status(400).json({ error: 'Valid voucher/receipt, category/source, description, and positive amount are required.' });
    }

    const now = new Date().toISOString();
    reportsDb
      .prepare(
        `UPDATE committee_ledger_entries SET
          entry_date = ?, voucher_or_receipt_no = ?, category_or_source = ?, description = ?,
          payment_mode = ?, amount = ?, approval_status = 'Pending Approval', updated_at = ?
         WHERE entry_id = ?`
      )
      .run(entryDate, voucherOrReceiptNo, categoryOrSource, description, paymentMode, amount, now, entryId);

    appendReportAudit(
      session.display_name,
      'LEDGER_ENTRY_REVISED_PENDING',
      `${entryId} updated to ₹${amount.toFixed(2)} (${paymentMode}) -> Pending Approval`
    );

    const updated = reportsDb.prepare('SELECT * FROM committee_ledger_entries WHERE entry_id = ?').get(entryId);
    const ledger = computeLedgerSummaryForCommitteeMonth(String(existing.committee_id), String(existing.report_month));
    return res.json({ entry: updated, ...ledger });
  });

  // =========================================================================
  // MODULE 3: REGISTERED MEMBER DAILY WORK REPORT MANAGEMENT
  // =========================================================================
  app.get('/api/kect/reports/member-daily', (req, res) => {
    const identity = resolveMemberDailyAuth(req, res);
    if (!identity) return;

    const targetMonth = /^\d{4}-\d{2}$/.test(String(req.query.month || ''))
      ? String(req.query.month)
      : getCurrentIstMonth();
    const scopeMode = String(req.query.scope || 'mine').trim().toLowerCase();

    const myReports = reportsDb
      .prepare(
        `SELECT * FROM member_daily_work_reports
         WHERE member_id = ? AND is_deleted = 0
         ORDER BY report_date DESC, submitted_at DESC
         LIMIT 120`
      )
      .all(identity.memberId) as Array<Record<string, any>>;

    const monthMyReports = myReports.filter((r) => String(r.report_date).startsWith(targetMonth + '-'));
    const approvedCount = monthMyReports.filter((r) => r.approval_status === 'Approved').length;
    const pendingReviewCount = monthMyReports.filter((r) => r.approval_status === 'Pending Review').length;
    const rejectedCount = monthMyReports.filter((r) => r.approval_status === 'Rejected / Correction Required').length;

    let teamReports: Array<Record<string, any>> = [];
    if (identity.isCommitteeAdmin && identity.adminSession && (scopeMode === 'team' || identity.isMainAdmin)) {
      const { whereSql, params } = buildScopeSqlFilter(identity.adminSession);
      const scopedSql = whereSql.replace(/\blevel\b/g, 'committee_level');
      teamReports = reportsDb
        .prepare(
          `SELECT * FROM member_daily_work_reports
           WHERE is_deleted = 0 AND (${scopedSql}) AND report_date LIKE ?
           ORDER BY report_date DESC, submitted_at DESC
           LIMIT 250`
        )
        .all(...params, `${targetMonth}-%`) as Array<Record<string, any>>;
    }

    const hydrateAttachments = (rows: Array<Record<string, any>>) =>
      rows.map((r) => {
        const docIds = safeJsonParse<string[]>(r.attachment_ids_json, []);
        let attachmentsMeta: Array<Record<string, any>> = [];
        if (docIds.length > 0) {
          attachmentsMeta = reportsDb
            .prepare(
              `SELECT doc_id, file_name, mime_type, size_bytes, uploaded_at
               FROM committee_report_attachments
               WHERE owner_type = 'member_daily' AND owner_id = ? AND is_deleted = 0`
            )
            .all(r.report_id) as Array<Record<string, any>>;
        }
        return { ...r, attachments: attachmentsMeta };
      });

    return res.json({
      memberProfile: {
        memberId: identity.memberId,
        memberName: identity.memberName,
        designation: identity.designation,
        committeeLevel: identity.committeeLevel,
        state: identity.state,
        district: identity.district,
        mandal: identity.mandal,
        village: identity.village,
        todayDate: getTodayIstDate()
      },
      month: targetMonth,
      myReports: hydrateAttachments(myReports),
      teamReports: hydrateAttachments(teamReports),
      monthlyWorkSummary: {
        month: targetMonth,
        totalReportsSubmitted: monthMyReports.length,
        approvedCount,
        pendingReviewCount,
        rejectedCount,
        uniqueActiveDays: new Set(monthMyReports.map((r) => r.report_date)).size
      }
    });
  });

  app.post('/api/kect/reports/member-daily', (req, res) => {
    const identity = resolveMemberDailyAuth(req, res);
    if (!identity) return;

    const todayIst = getTodayIstDate();
    const requestedDate = String(req.body?.reportDate || todayIst).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return res.status(400).json({ error: 'Valid Report Date (YYYY-MM-DD) is required.' });
    }
    // Non-Main-Admin members submit automatically for today's server-verified date (prevent backdating spoofing)
    const reportDate = identity.isMainAdmin ? requestedDate : todayIst;

    const workDescription = String(req.body?.workDescription || '').trim();
    const membersContacted = String(req.body?.membersContacted || '').trim();
    const activitiesConducted = String(req.body?.activitiesConducted || '').trim();
    const socialServiceActivities = String(req.body?.socialServiceActivities || '').trim();
    const newProjectsTasks = String(req.body?.newProjectsTasks || '').trim();
    const tomorrowWorkPlan = String(req.body?.tomorrowWorkPlan || '').trim();

    if (workDescription.length < 10) {
      return res.status(400).json({ error: 'Daily Work Description (minimum 10 characters) is required.' });
    }

    // Resolve matching committee_id if exists for this geo location
    let resolvedCommitteeId = '';
    try {
      const geoId = buildCanonicalGeoId(
        identity.committeeLevel,
        identity.state || 'India',
        identity.district,
        identity.mandal,
        identity.village
      );
      const cidRow = reportsDb
        .prepare('SELECT committee_id FROM committee_registry WHERE geo_id = ?')
        .get(geoId) as { committee_id: string } | undefined;
      if (cidRow) resolvedCommitteeId = cidRow.committee_id;
    } catch {
      // optional linkage
    }

    const existing = reportsDb
      .prepare(
        'SELECT * FROM member_daily_work_reports WHERE member_id = ? AND report_date = ? AND is_deleted = 0'
      )
      .get(identity.memberId, reportDate) as Record<string, any> | undefined;

    if (existing && existing.approval_status !== 'Rejected / Correction Required') {
      return res.status(409).json({
        error: `Daily Work Report already submitted for ${identity.memberName} on ${reportDate} (${existing.report_id}).`
      });
    }

    const reportId =
      existing?.report_id || `MDW-${reportDate.replace(/-/g, '')}-${generateCsprngToken(6)}`;

    const filesInput: Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes?: number }> = Array.isArray(
      req.body?.attachments
    )
      ? req.body.attachments.slice(0, 6)
      : [];
    const docIds: string[] = existing ? safeJsonParse<string[]>(existing.attachment_ids_json, []) : [];
    for (const f of filesInput) {
      if (!f?.dataUrl) continue;
      try {
        const stored = storeValidatedAttachment({
          ownerType: 'member_daily',
          ownerId: reportId,
          committeeId: resolvedCommitteeId,
          memberId: identity.memberId,
          file: f,
          uploadedBy: identity.memberName
        });
        docIds.push(stored.docId);
      } catch (err) {
        return res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid supporting file.' });
      }
    }

    const now = new Date().toISOString();
    if (existing) {
      reportsDb
        .prepare(
          `UPDATE member_daily_work_reports SET
            work_description = ?, members_contacted = ?, activities_conducted = ?,
            social_service_activities = ?, new_projects_tasks = ?, tomorrow_work_plan = ?,
            attachment_ids_json = ?, approval_status = 'Pending Review', updated_at = ?
           WHERE report_id = ?`
        )
        .run(
          workDescription,
          membersContacted,
          activitiesConducted,
          socialServiceActivities,
          newProjectsTasks,
          tomorrowWorkPlan,
          JSON.stringify(docIds),
          now,
          reportId
        );
      appendReportAudit(
        identity.memberName,
        'MEMBER_DAILY_REPORT_RESUBMITTED',
        `${reportId} by ${identity.memberId} (${identity.committeeLevel}) on ${reportDate}`
      );
    } else {
      reportsDb
        .prepare(
          `INSERT INTO member_daily_work_reports (
            report_id, member_id, member_name, designation, committee_level,
            committee_id, state, district, mandal, village, report_date,
            work_description, members_contacted, activities_conducted,
            social_service_activities, new_projects_tasks, tomorrow_work_plan,
            attachment_ids_json, approval_status, submitted_by_role, submitted_at, updated_at, is_deleted
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Review', ?, ?, ?, 0)`
        )
        .run(
          reportId,
          identity.memberId,
          identity.memberName,
          identity.designation,
          identity.committeeLevel,
          resolvedCommitteeId,
          identity.state,
          identity.district,
          identity.mandal,
          identity.village,
          reportDate,
          workDescription,
          membersContacted,
          activitiesConducted,
          socialServiceActivities,
          newProjectsTasks,
          tomorrowWorkPlan,
          JSON.stringify(docIds),
          identity.role,
          now,
          now
        );
      appendReportAudit(
        identity.memberName,
        'MEMBER_DAILY_REPORT_SUBMITTED',
        `${reportId} by ${identity.memberId} (${identity.committeeLevel}) on ${reportDate}`
      );
    }

    const saved = reportsDb.prepare('SELECT * FROM member_daily_work_reports WHERE report_id = ?').get(reportId);
    return res.status(existing ? 200 : 201).json({ report: saved });
  });

  // =========================================================================
  // PROTECTED ATTACHMENT DOWNLOAD / PREVIEW (NO PUBLIC URL EXPOSURE)
  // =========================================================================
  app.get('/api/kect/reports/attachments/:kind/:docId', (req, res) => {
    const identity = resolveMemberDailyAuth(req, res);
    if (!identity) return;

    const kind = String(req.params.kind || '').trim();
    const docId = String(req.params.docId || '').trim();

    if (kind === 'meeting-doc') {
      if (!identity.isCommitteeAdmin || !identity.adminSession) {
        return res.status(403).json({ error: 'Forbidden: Only authorized Committee Admins may inspect Resolution Book scans.' });
      }
      const doc = reportsDb
        .prepare('SELECT * FROM committee_meeting_documents WHERE doc_id = ? AND is_deleted = 0')
        .get(docId) as Record<string, any> | undefined;
      if (!doc) return res.status(404).json({ error: 'Resolution Book document not found.' });

      const committee = reportsDb
        .prepare('SELECT * FROM committee_registry WHERE committee_id = ?')
        .get(String(doc.committee_id)) as Record<string, any> | undefined;
      if (
        committee &&
        !isCommitteeVisibleToCaller(identity.adminSession, {
          level: committee.level,
          state: committee.state,
          district: committee.district,
          mandal: committee.mandal,
          village: committee.village
        })
      ) {
        return res.status(403).json({ error: 'Forbidden: Document belongs to a committee outside your jurisdiction.' });
      }
      return res.json({ document: doc });
    }

    if (kind === 'report-attachment') {
      const att = reportsDb
        .prepare('SELECT * FROM committee_report_attachments WHERE doc_id = ? AND is_deleted = 0')
        .get(docId) as Record<string, any> | undefined;
      if (!att) return res.status(404).json({ error: 'Attachment not found.' });

      if (!identity.isMainAdmin) {
        if (att.owner_type === 'member_daily') {
          const isOwner = String(att.member_id) === identity.memberId;
          let isVisibleSupervisor = false;
          if (!isOwner && identity.isCommitteeAdmin && identity.adminSession) {
            const rep = reportsDb
              .prepare('SELECT committee_level, state, district, mandal, village FROM member_daily_work_reports WHERE report_id = ?')
              .get(String(att.owner_id)) as Record<string, any> | undefined;
            if (rep) {
              isVisibleSupervisor = isCommitteeVisibleToCaller(identity.adminSession, {
                level: rep.committee_level,
                state: rep.state,
                district: rep.district,
                mandal: rep.mandal,
                village: rep.village
              });
            }
          }
          if (!isOwner && !isVisibleSupervisor) {
            return res.status(403).json({ error: 'Forbidden: You cannot access another member’s supporting attachment.' });
          }
        } else if (att.owner_type === 'ledger_entry') {
          if (!identity.isCommitteeAdmin || !identity.adminSession) {
            return res.status(403).json({ error: 'Forbidden: Financial attachments require Committee Admin authorization.' });
          }
          const committee = reportsDb
            .prepare('SELECT * FROM committee_registry WHERE committee_id = ?')
            .get(String(att.committee_id)) as Record<string, any> | undefined;
          if (
            committee &&
            !isCommitteeVisibleToCaller(identity.adminSession, {
              level: committee.level,
              state: committee.state,
              district: committee.district,
              mandal: committee.mandal,
              village: committee.village
            })
          ) {
            return res.status(403).json({ error: 'Forbidden: Financial attachment belongs to another jurisdiction.' });
          }
        }
      }
      return res.json({ document: att });
    }

    return res.status(400).json({ error: 'Invalid attachment kind.' });
  });

  // =========================================================================
  // LEGACY 1-PAGE OFFICIAL SHEETS (PRESERVED IMMUTABLE CONTRACTS)
  // =========================================================================
  app.post('/api/kect/reports/daily', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const level = String(req.body?.level || '').trim().toLowerCase() as CommitteeLevel;
    const state = level === 'national' ? 'India' : String(req.body?.state || '').trim();
    const district = String(req.body?.district || '').trim();
    const mandal = String(req.body?.mandal || '').trim();
    const village = String(req.body?.village || '').trim();
    const reportDate = String(req.body?.reportDate || getTodayIstDate()).trim();
    const chairmanName = String(req.body?.chairmanName || '').trim();
    const secretaryName = String(req.body?.secretaryName || '').trim();
    const activitiesSummary = String(req.body?.activitiesSummary || '').trim();
    const beneficiariesCount = Math.max(0, Math.floor(Number(req.body?.beneficiariesCount || 0)));
    const fieldVisitsCount = Math.max(0, Math.floor(Number(req.body?.fieldVisitsCount || 0)));
    const issuesNoticed = String(req.body?.issuesNoticed || '').trim();
    const nextDayPlan = String(req.body?.nextDayPlan || '').trim();

    if (!['national', 'state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid committee level is required.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) {
      return res.status(400).json({ error: 'Valid Report Date (YYYY-MM-DD) is required.' });
    }
    if (chairmanName.length < 2 || activitiesSummary.length < 10) {
      return res.status(400).json({
        error: 'Chairman Name and detailed Daily Work Summary (min 10 chars) are required.'
      });
    }

    if (!canCallerSubmitForCommittee(session, { level, state, district, mandal, village })) {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Role (${session.role}) attempted to submit Daily Work Sheet outside its committee jurisdiction (${level}:${state}).`
      });
      return res.status(403).json({
        error: 'Forbidden: You may only submit Daily Work Sheets for your own authorized committee jurisdiction.'
      });
    }

    const committee = ensureCommitteeRecord({
      level,
      state,
      district,
      mandal,
      village,
      chairmanName,
      createdBy: session.display_name
    });

    const dup = reportsDb
      .prepare('SELECT report_id FROM daily_work_sheets WHERE committee_id = ? AND report_date = ?')
      .get(committee.committee_id, reportDate) as { report_id: string } | undefined;
    if (dup) {
      return res.status(409).json({
        error: `Daily Work Sheet duplicate lock: Committee ${committee.committee_id} already submitted report ${dup.report_id} for ${reportDate}. Submitted reports cannot be edited or overwritten.`
      });
    }

    const reportId = `DWS-${LEVEL_CODE[level]}-${reportDate.replace(/-/g, '')}-${generateCsprngToken(5)}`;
    const now = new Date().toISOString();
    const upwardTargetLevel = getUpwardTargetLevel(level);

    reportsDb
      .prepare(
        `INSERT INTO daily_work_sheets (
          report_id, committee_id, geo_id, level, state, district, mandal, village,
          report_date, chairman_name, secretary_name, activities_summary,
          beneficiaries_count, field_visits_count, issues_noticed, next_day_plan,
          upward_target_level, submitted_by, submitted_by_role, submitted_at, is_locked
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        reportId,
        committee.committee_id,
        committee.geo_id,
        level,
        committee.state,
        committee.district,
        committee.mandal,
        committee.village,
        reportDate,
        chairmanName,
        secretaryName,
        activitiesSummary,
        beneficiariesCount,
        fieldVisitsCount,
        issuesNoticed,
        nextDayPlan,
        upwardTargetLevel,
        session.display_name,
        session.role,
        now
      );

    appendReportAudit(
      session.display_name,
      'DAILY_WORK_SHEET_SUBMITTED',
      `${reportId} for ${committee.committee_id} (${reportDate}) -> upward:${upwardTargetLevel}`
    );

    const saved = reportsDb.prepare('SELECT * FROM daily_work_sheets WHERE report_id = ?').get(reportId);
    return res.status(201).json({ report: saved, committee });
  });

  app.post('/api/kect/reports/monthly-account', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const level = String(req.body?.level || '').trim().toLowerCase() as CommitteeLevel;
    const state = level === 'national' ? 'India' : String(req.body?.state || '').trim();
    const district = String(req.body?.district || '').trim();
    const mandal = String(req.body?.mandal || '').trim();
    const village = String(req.body?.village || '').trim();
    const reportMonth = String(req.body?.reportMonth || getCurrentIstMonth()).trim();
    const openingBalance = Number(req.body?.openingBalance);
    const totalReceiptsCredit = Number(req.body?.totalReceiptsCredit);
    const totalPaymentsDebit = Number(req.body?.totalPaymentsDebit);
    const closingBalance = Number(req.body?.closingBalance);
    const receiptsBreakdown = Array.isArray(req.body?.receiptsBreakdown) ? req.body.receiptsBreakdown : [];
    const paymentsBreakdown = Array.isArray(req.body?.paymentsBreakdown) ? req.body.paymentsBreakdown : [];
    const auditorRemarks = String(req.body?.auditorRemarks || '').trim();

    if (!['national', 'state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid committee level is required.' });
    }
    if (!/^\d{4}-\d{2}$/.test(reportMonth)) {
      return res.status(400).json({ error: 'Valid Report Month (YYYY-MM) is required.' });
    }
    if (
      ![openingBalance, totalReceiptsCredit, totalPaymentsDebit, closingBalance].every(
        (n) => Number.isFinite(n) && n >= 0
      )
    ) {
      return res.status(400).json({
        error:
          'Opening Balance, Total Receipts (Credit), Total Payments (Debit), and Closing Balance must be non-negative numbers.'
      });
    }

    const expectedClosing = openingBalance + totalReceiptsCredit - totalPaymentsDebit;
    if (Math.abs(expectedClosing - closingBalance) >= 0.01) {
      return res.status(400).json({
        error: `Account balance mismatch: Opening (${openingBalance.toFixed(2)}) + Receipts/Credit (${totalReceiptsCredit.toFixed(2)}) - Payments/Debit (${totalPaymentsDebit.toFixed(2)}) = ${expectedClosing.toFixed(2)}, which does not match Closing Balance (${closingBalance.toFixed(2)}).`
      });
    }

    if (!canCallerSubmitForCommittee(session, { level, state, district, mandal, village })) {
      return res.status(403).json({
        error: 'Forbidden: You may only submit Monthly Account Sheets for your own authorized committee jurisdiction.'
      });
    }

    const committee = ensureCommitteeRecord({
      level,
      state,
      district,
      mandal,
      village,
      createdBy: session.display_name
    });

    const dup = reportsDb
      .prepare('SELECT report_id FROM monthly_account_sheets WHERE committee_id = ? AND report_month = ?')
      .get(committee.committee_id, reportMonth) as { report_id: string } | undefined;
    if (dup) {
      return res.status(409).json({
        error: `Monthly Account Sheet lock: Committee ${committee.committee_id} already submitted sheet ${dup.report_id} for ${reportMonth}.`
      });
    }

    const reportId = `MAS-${LEVEL_CODE[level]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(5)}`;
    const now = new Date().toISOString();
    const upwardTargetLevel = getUpwardTargetLevel(level);

    reportsDb
      .prepare(
        `INSERT INTO monthly_account_sheets (
          report_id, committee_id, geo_id, level, state, district, mandal, village,
          report_month, opening_balance, total_receipts_credit, total_payments_debit, closing_balance,
          receipts_breakdown_json, payments_breakdown_json, auditor_remarks,
          upward_target_level, submitted_by, submitted_by_role, submitted_at, is_locked
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        reportId,
        committee.committee_id,
        committee.geo_id,
        level,
        committee.state,
        committee.district,
        committee.mandal,
        committee.village,
        reportMonth,
        openingBalance,
        totalReceiptsCredit,
        totalPaymentsDebit,
        closingBalance,
        JSON.stringify(receiptsBreakdown.slice(0, 25)),
        JSON.stringify(paymentsBreakdown.slice(0, 25)),
        auditorRemarks,
        upwardTargetLevel,
        session.display_name,
        session.role,
        now
      );

    appendReportAudit(
      session.display_name,
      'MONTHLY_ACCOUNT_SHEET_SUBMITTED',
      `${reportId} for ${committee.committee_id} (${reportMonth}) closing=${closingBalance.toFixed(2)}`
    );

    const saved = reportsDb.prepare('SELECT * FROM monthly_account_sheets WHERE report_id = ?').get(reportId);
    return res.status(201).json({ report: saved, committee });
  });

  app.post('/api/kect/reports/monthly-resolution', (req, res) => {
    const session = requireReportingAuth(req, res);
    if (!session) return;

    const level = String(req.body?.level || '').trim().toLowerCase() as CommitteeLevel;
    const state = level === 'national' ? 'India' : String(req.body?.state || '').trim();
    const district = String(req.body?.district || '').trim();
    const mandal = String(req.body?.mandal || '').trim();
    const village = String(req.body?.village || '').trim();
    const reportMonth = String(req.body?.reportMonth || getCurrentIstMonth()).trim();
    const meetingDate = String(req.body?.meetingDate || getTodayIstDate()).trim();
    const membersPresentCount = Math.floor(Number(req.body?.membersPresentCount || 0));
    const quorumConfirmed = Boolean(req.body?.quorumConfirmed ?? true);
    const resolutionTitle = String(req.body?.resolutionTitle || '').trim();
    const resolutionText = String(req.body?.resolutionText || '').trim();
    const proposerName = String(req.body?.proposerName || '').trim();
    const seconderName = String(req.body?.seconderName || '').trim();

    if (!['national', 'state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid committee level is required.' });
    }
    if (!/^\d{4}-\d{2}$/.test(reportMonth) || !/^\d{4}-\d{2}-\d{2}$/.test(meetingDate)) {
      return res.status(400).json({
        error: 'Valid Report Month (YYYY-MM) and Meeting Date (YYYY-MM-DD) are required.'
      });
    }
    if (!quorumConfirmed || membersPresentCount < 2) {
      return res.status(400).json({
        error: 'Confirmed quorum and at least 2 present committee members are required.'
      });
    }
    if (resolutionTitle.length < 4 || resolutionText.length < 15 || !proposerName || !seconderName) {
      return res.status(400).json({
        error: 'Resolution Title, detailed Resolution Text (min 15 chars), Proposer Name, and Seconder Name are required.'
      });
    }

    if (!canCallerSubmitForCommittee(session, { level, state, district, mandal, village })) {
      return res.status(403).json({
        error: 'Forbidden: You may only submit Monthly Committee Resolutions for your own authorized committee jurisdiction.'
      });
    }

    const committee = ensureCommitteeRecord({
      level,
      state,
      district,
      mandal,
      village,
      createdBy: session.display_name
    });

    const dup = reportsDb
      .prepare('SELECT report_id FROM monthly_resolutions WHERE committee_id = ? AND report_month = ?')
      .get(committee.committee_id, reportMonth) as { report_id: string } | undefined;
    if (dup) {
      return res.status(409).json({
        error: `Monthly Committee Resolution lock: Committee ${committee.committee_id} already filed resolution ${dup.report_id} for ${reportMonth}.`
      });
    }

    const resolutionNumber = `RES-${LEVEL_CODE[level]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(4)}`;
    const reportId = `MCR-${LEVEL_CODE[level]}-${reportMonth.replace(/-/g, '')}-${generateCsprngToken(5)}`;
    const now = new Date().toISOString();
    const upwardTargetLevel = getUpwardTargetLevel(level);

    reportsDb
      .prepare(
        `INSERT INTO monthly_resolutions (
          report_id, committee_id, geo_id, level, state, district, mandal, village,
          report_month, meeting_date, members_present_count, quorum_confirmed,
          resolution_number, resolution_title, resolution_text, proposer_name, seconder_name,
          upward_target_level, submitted_by, submitted_by_role, submitted_at, is_locked
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        reportId,
        committee.committee_id,
        committee.geo_id,
        level,
        committee.state,
        committee.district,
        committee.mandal,
        committee.village,
        reportMonth,
        meetingDate,
        membersPresentCount,
        resolutionNumber,
        resolutionTitle,
        resolutionText,
        proposerName,
        seconderName,
        upwardTargetLevel,
        session.display_name,
        session.role,
        now
      );

    appendReportAudit(
      session.display_name,
      'MONTHLY_RESOLUTION_SUBMITTED',
      `${reportId} (${resolutionNumber}) for ${committee.committee_id} (${reportMonth})`
    );

    const saved = reportsDb.prepare('SELECT * FROM monthly_resolutions WHERE report_id = ?').get(reportId);
    return res.status(201).json({ report: saved, committee });
  });

  // =========================================================================
  // SUPER MAIN ADMIN EXCLUSIVE APPROVALS, CORRECTIONS, REVIEWS & AUTHORIZED DELETIONS
  // =========================================================================
  app.post('/api/kect/reports/review', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Super Main Admin login required.' });
    if (session.role !== 'main_admin') {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main-Admin role (${session.role}) attempted privileged committee report review/verification.`
      });
      return res.status(403).json({
        error: 'Forbidden: Only Super Main Admin can verify or record review remarks on submitted committee reports.'
      });
    }

    const reportType = String(req.body?.reportType || '').trim();
    const reportId = String(req.body?.reportId || '').trim();
    const committeeId = String(req.body?.committeeId || '').trim();
    const reviewStatus = String(req.body?.reviewStatus || 'Verified').trim();
    const remarks = String(req.body?.remarks || '').trim();

    if (!['daily_work_sheet', 'monthly_account_sheet', 'monthly_resolution'].includes(reportType)) {
      return res.status(400).json({ error: 'Invalid report type.' });
    }
    if (!['Verified', 'Noted', 'Clarification Requested'].includes(reviewStatus)) {
      return res.status(400).json({ error: 'Invalid review status.' });
    }
    if (!reportId || !committeeId || remarks.length < 3) {
      return res.status(400).json({ error: 'Report ID, Committee ID, and review remarks are required.' });
    }

    const reviewId = `REV-${Date.now().toString(36).toUpperCase()}-${generateCsprngToken(4)}`;
    const now = new Date().toISOString();
    reportsDb
      .prepare(
        `INSERT INTO report_reviews (
          review_id, report_type, report_id, committee_id, review_status, remarks, reviewed_by, reviewed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(reviewId, reportType, reportId, committeeId, reviewStatus, remarks, session.display_name, now);

    appendReportAudit(session.display_name, 'MAIN_ADMIN_REPORT_REVIEW', `${reviewStatus} on ${reportId} (${remarks})`);
    const saved = reportsDb.prepare('SELECT * FROM report_reviews WHERE review_id = ?').get(reviewId);
    return res.status(201).json({ review: saved });
  });

  app.post('/api/kect/reports/admin/decision', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Super Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'CRITICAL',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main-Admin role (${session.role}) attempted privileged Super Main Admin Approval/Rejection decision.`
      });
      return res.status(403).json({
        error: 'Forbidden: Only ONE Super Main Admin is authorized to Approve, Reject, or Request Corrections.'
      });
    }

    const entityType = String(req.body?.entityType || '').trim();
    const entityId = String(req.body?.entityId || '').trim();
    const decision = String(req.body?.decision || '').trim();
    const remarks = String(req.body?.remarks || '').trim();

    if (!['meeting', 'ledger_entry', 'member_daily'].includes(entityType)) {
      return res.status(400).json({ error: 'Valid entityType (meeting / ledger_entry / member_daily) is required.' });
    }
    if (!['Approved', 'Rejected / Correction Required'].includes(decision)) {
      return res.status(400).json({ error: 'Decision must be Approved or Rejected / Correction Required.' });
    }
    if (decision === 'Rejected / Correction Required' && remarks.length < 3) {
      return res.status(400).json({ error: 'Please specify correction remarks (minimum 3 characters) when rejecting.' });
    }
    if (!entityId) return res.status(400).json({ error: 'Entity ID is required.' });

    const now = new Date().toISOString();
    const finalRemarks = remarks || (decision === 'Approved' ? 'Approved by Super Main Admin' : 'Correction required');

    if (entityType === 'meeting') {
      const row = reportsDb
        .prepare('SELECT * FROM committee_monthly_meetings WHERE meeting_id = ? AND is_deleted = 0')
        .get(entityId) as Record<string, any> | undefined;
      if (!row) return res.status(404).json({ error: 'Monthly meeting record not found.' });

      reportsDb
        .prepare(
          `UPDATE committee_monthly_meetings SET
            approval_status = ?, review_remarks = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
           WHERE meeting_id = ?`
        )
        .run(decision, finalRemarks, session.display_name, now, now, entityId);

      appendReportAudit(
        session.display_name,
        'MAIN_ADMIN_MEETING_DECISION',
        `${entityId} -> ${decision} (${finalRemarks})`
      );
      const updated = reportsDb.prepare('SELECT * FROM committee_monthly_meetings WHERE meeting_id = ?').get(entityId);
      return res.json({ entityType, record: updated });
    }

    if (entityType === 'ledger_entry') {
      const row = reportsDb
        .prepare('SELECT * FROM committee_ledger_entries WHERE entry_id = ? AND is_deleted = 0')
        .get(entityId) as Record<string, any> | undefined;
      if (!row) return res.status(404).json({ error: 'Financial ledger entry not found.' });

      reportsDb
        .prepare(
          `UPDATE committee_ledger_entries SET
            approval_status = ?, review_remarks = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
           WHERE entry_id = ?`
        )
        .run(decision, finalRemarks, session.display_name, now, now, entityId);

      appendReportAudit(
        session.display_name,
        'MAIN_ADMIN_LEDGER_DECISION',
        `${entityId} (₹${Number(row.amount).toFixed(2)} ${row.entry_type}) -> ${decision} (${finalRemarks})`
      );
      const updated = reportsDb.prepare('SELECT * FROM committee_ledger_entries WHERE entry_id = ?').get(entityId);
      const ledger = computeLedgerSummaryForCommitteeMonth(String(row.committee_id), String(row.report_month));
      return res.json({ entityType, record: updated, ...ledger });
    }

    const row = reportsDb
      .prepare('SELECT * FROM member_daily_work_reports WHERE report_id = ? AND is_deleted = 0')
      .get(entityId) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'Member daily work report not found.' });

    reportsDb
      .prepare(
        `UPDATE member_daily_work_reports SET
          approval_status = ?, review_remarks = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
         WHERE report_id = ?`
      )
      .run(decision, finalRemarks, session.display_name, now, now, entityId);

    appendReportAudit(
      session.display_name,
      'MAIN_ADMIN_MEMBER_DAILY_DECISION',
      `${entityId} (${row.member_id}) -> ${decision} (${finalRemarks})`
    );
    const updated = reportsDb.prepare('SELECT * FROM member_daily_work_reports WHERE report_id = ?').get(entityId);
    return res.json({ entityType, record: updated });
  });

  app.delete('/api/kect/reports/admin/:entityType/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Super Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'CRITICAL',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main-Admin role (${session.role}) attempted unauthorized deletion (${req.params.entityType}/${req.params.id}).`
      });
      return res.status(403).json({
        error: 'Forbidden: Only Super Main Admin is authorized to delete committee management records.'
      });
    }

    const entityType = String(req.params.entityType || '').trim();
    const id = String(req.params.id || '').trim();
    const now = new Date().toISOString();

    if (entityType === 'meeting') {
      const info = reportsDb
        .prepare(
          'UPDATE committee_monthly_meetings SET is_deleted = 1, deleted_by = ?, deleted_at = ?, updated_at = ? WHERE meeting_id = ? AND is_deleted = 0'
        )
        .run(session.display_name, now, now, id);
      if (info.changes === 0) return res.status(404).json({ error: 'Meeting not found.' });
    } else if (entityType === 'meeting_doc') {
      const info = reportsDb
        .prepare(
          'UPDATE committee_meeting_documents SET is_deleted = 1, deleted_by = ?, deleted_at = ? WHERE doc_id = ? AND is_deleted = 0'
        )
        .run(session.display_name, now, id);
      if (info.changes === 0) return res.status(404).json({ error: 'Meeting document not found.' });
    } else if (entityType === 'ledger_entry') {
      const info = reportsDb
        .prepare(
          'UPDATE committee_ledger_entries SET is_deleted = 1, deleted_by = ?, deleted_at = ?, updated_at = ? WHERE entry_id = ? AND is_deleted = 0'
        )
        .run(session.display_name, now, now, id);
      if (info.changes === 0) return res.status(404).json({ error: 'Ledger entry not found.' });
    } else if (entityType === 'member_daily') {
      const info = reportsDb
        .prepare(
          'UPDATE member_daily_work_reports SET is_deleted = 1, deleted_by = ?, deleted_at = ?, updated_at = ? WHERE report_id = ? AND is_deleted = 0'
        )
        .run(session.display_name, now, now, id);
      if (info.changes === 0) return res.status(404).json({ error: 'Member daily work report not found.' });
    } else {
      return res.status(400).json({ error: 'Unsupported entityType for deletion.' });
    }

    appendReportAudit(session.display_name, 'MAIN_ADMIN_AUTHORIZED_DELETE', `${entityType}:${id}`);
    return res.json({ deleted: true, entityType, id });
  });
}
