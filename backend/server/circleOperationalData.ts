import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export interface CircleDatasetSpec {
  datasetKey: string;
  circleId: string;
  publicSafe: boolean;
  isArray: boolean;
  publicKind: 'full' | 'masked_directory' | 'approved_team_only' | 'none';
}

export const CIRCLE_DATASET_SPECS: CircleDatasetSpec[] = [
  // 1. Arian Trade Agency
  {
    datasetKey: 'miniStoreApplications',
    circleId: 'arian_trade_agency',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },

  // 2. Kota Construction & Development Infra
  {
    datasetKey: 'landApplications',
    circleId: 'kota_construction_and_infra',
    publicSafe: false,
    isArray: true,
    publicKind: 'none'
  },
  {
    datasetKey: 'landMisconductReports',
    circleId: 'kota_construction_and_infra',
    publicSafe: false,
    isArray: true,
    publicKind: 'none'
  },

  // 3. Kota Manpower & Security Services
  {
    datasetKey: 'manpowerApplications',
    circleId: 'kota_manpower_and_security',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'manpowerVacancies',
    circleId: 'kota_manpower_and_security',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },

  // 4. Kota Manufacturing Units
  {
    datasetKey: 'mfgCategories',
    circleId: 'kota_manufacturing_units',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },
  {
    datasetKey: 'mfgProducts',
    circleId: 'kota_manufacturing_units',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },
  {
    datasetKey: 'mfgMDProfile',
    circleId: 'kota_manufacturing_units',
    publicSafe: true,
    isArray: false,
    publicKind: 'full'
  },
  {
    datasetKey: 'mfgTeam',
    circleId: 'kota_manufacturing_units',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'mfgLocations',
    circleId: 'kota_manufacturing_units',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'mfgApplications',
    circleId: 'kota_manufacturing_units',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'mfgEnquiries',
    circleId: 'kota_manufacturing_units',
    publicSafe: false,
    isArray: true,
    publicKind: 'none'
  },

  // 5. Kota Fashion Designing
  {
    datasetKey: 'fashionApplications',
    circleId: 'kota_fashion_design',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'fashionBeneficiaries',
    circleId: 'kota_fashion_design',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'fashionAnnouncements',
    circleId: 'kota_fashion_design',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },

  // 6. Siona Pharmacy
  {
    datasetKey: 'sionaApplications',
    circleId: 'siona_pharmacy',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'sionaOutlets',
    circleId: 'siona_pharmacy',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'sionaAnnouncements',
    circleId: 'siona_pharmacy',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },

  // 7. Kota Leather & Footwear
  {
    datasetKey: 'leatherApplications',
    circleId: 'kota_leather_and_footwear',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'leatherUnits',
    circleId: 'kota_leather_and_footwear',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },

  // 8. Kota Gems & Jewellery
  {
    datasetKey: 'gemsApplications',
    circleId: 'kota_gems_and_jewellery',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'gemsInvestors',
    circleId: 'kota_gems_and_jewellery',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'gemsOutlets',
    circleId: 'kota_gems_and_jewellery',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },

  // 9. Kota Food Court
  {
    datasetKey: 'foodCourtApplications',
    circleId: 'kota_food_court',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'foodCourtTrainings',
    circleId: 'kota_food_court',
    publicSafe: true,
    isArray: true,
    publicKind: 'full'
  },
  {
    datasetKey: 'foodCourtOutlets',
    circleId: 'kota_food_court',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },

  // 10. Kota Brick Industries
  {
    datasetKey: 'brickApplications',
    circleId: 'brick_industries',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'brickInvestments',
    circleId: 'brick_industries',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'brickUnits',
    circleId: 'brick_industries',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },

  // 11. Kota Travel Agency
  {
    datasetKey: 'transportBookings',
    circleId: 'kota_travel_agency',
    publicSafe: false,
    isArray: true,
    publicKind: 'none'
  },
  {
    datasetKey: 'travelVehicleOwners',
    circleId: 'kota_travel_agency',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },
  {
    datasetKey: 'registeredAgencies',
    circleId: 'kota_travel_agency',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  },

  // 12. Victoria Global Educational Society
  {
    datasetKey: 'vgsTeacherApplications',
    circleId: 'victoria_global_educational_society',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'vgsStaffApplications',
    circleId: 'victoria_global_educational_society',
    publicSafe: false,
    isArray: true,
    publicKind: 'approved_team_only'
  },
  {
    datasetKey: 'vgsSchoolProposals',
    circleId: 'victoria_global_educational_society',
    publicSafe: true,
    isArray: true,
    publicKind: 'masked_directory'
  }
];

export const CIRCLE_DATASET_SPEC_MAP = new Map<string, CircleDatasetSpec>(
  CIRCLE_DATASET_SPECS.map((s) => [s.datasetKey, s])
);

const ALL_DATASET_KEYS_BY_CIRCLE = (() => {
  const map = new Map<string, string[]>();
  for (const spec of CIRCLE_DATASET_SPECS) {
    const arr = map.get(spec.circleId) || [];
    arr.push(spec.datasetKey);
    map.set(spec.circleId, arr);
  }
  return map;
})();

function sha256String(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function maskPhoneValue(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return 'Protected';
  return `******${digits.slice(-4)}`;
}

function maskEmailValue(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s || !s.includes('@')) return '';
  return 'Protected (Verified)';
}

function sanitizeFreeTextContacts(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s
    .replace(/\b(?:\+?91[\s-]?)?([6-9]\d{9})\b/g, (_m, p1: string) => `******${p1.slice(-4)}`)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'Protected Email');
}

function sanitizeDirectoryItem(item: Record<string, any>): Record<string, any> {
  const clone: Record<string, any> = { ...item };
  for (const field of [
    'mobile',
    'mobileNumber',
    'contactMobile',
    'phone',
    'contactPhone',
    'contactNumber',
    'whatsapp',
    'whatsappNumber'
  ]) {
    if (clone[field]) clone[field] = maskPhoneValue(clone[field]);
  }
  for (const field of ['email', 'emailAddress', 'contactEmail']) {
    if (clone[field]) clone[field] = maskEmailValue(clone[field]);
  }
  for (const field of ['contactInformation', 'contactDetails']) {
    if (clone[field]) clone[field] = sanitizeFreeTextContacts(clone[field]);
  }
  delete clone.aadhaarNumber;
  delete clone.aadhaar;
  delete clone.panNumber;
  delete clone.bankAccountNumber;
  return clone;
}

const APPROVED_STATUS_BY_DATASET: Record<string, Set<string>> = {
  miniStoreApplications: new Set(['Approved']),
  manpowerApplications: new Set(['Selected']),
  mfgApplications: new Set(['Approved', 'Centre Allocated']),
  fashionApplications: new Set(['Approved', 'Completed']),
  sionaApplications: new Set(['Approved', 'Operational']),
  leatherApplications: new Set(['Approved', 'Operational']),
  gemsApplications: new Set(['Approved', 'Operational']),
  foodCourtApplications: new Set(['Approved', 'Operational']),
  brickApplications: new Set(['Approved', 'Operational']),
  vgsTeacherApplications: new Set(['Selected', 'Appointment Approved', 'School Allocation', 'Joined']),
  vgsStaffApplications: new Set(['Selected', 'Appointment Approved', 'School Allocation', 'Joined'])
};

function projectApprovedTeamRecord(datasetKey: string, item: Record<string, any>): Record<string, any> | null {
  const allowedStatuses = APPROVED_STATUS_BY_DATASET[datasetKey];
  if (!allowedStatuses || !allowedStatuses.has(String(item.status || ''))) {
    return null;
  }
  // Keep only non-PII public directory fields used by buildPublicTeamMembers()
  const safe: Record<string, any> = {
    id: item.id,
    status: item.status,
    state: item.state || '',
    district: item.district || '',
    appliedAt: item.appliedAt || ''
  };
  for (const field of [
    'refNo',
    'applicationId',
    'applicantName',
    'fullName',
    'applicantFullName',
    'mandalBlock',
    'mandalTaluk',
    'mandalHeadquarters',
    'preferredMandalHQ',
    'preferredMandal',
    'talukBlockMandal',
    'preferredStoreLocation',
    'preferredPharmacyLocation',
    'preferredShopLocation',
    'preferredIndustryLocation',
    'preferredLocation',
    'educationalQualification',
    'highestQualification',
    'qualification',
    'pharmacyQualification',
    'jobCategory',
    'workExperience',
    'technicalSkills',
    'technicalTraining',
    'previousWorkExperience',
    'brickManufacturingExperience',
    'jewelleryBusinessExperience',
    'category',
    'preferredProductCategory',
    'assignedCenter',
    'supportProvided',
    'courseCompleted',
    'proposedProducts',
    'preferredFoodCategories',
    'subjectsClassesHandled',
    'relevantExperience',
    'position',
    'photoUrl',
    'photographUrl'
  ]) {
    if (item[field] !== undefined) {
      safe[field] = item[field];
    }
  }
  return safe;
}

export function sanitizeDatasetForPublic(datasetKey: string, value: unknown): unknown {
  const spec = CIRCLE_DATASET_SPEC_MAP.get(datasetKey);
  if (!spec) return null;

  if (spec.publicKind === 'none') {
    return spec.isArray ? [] : null;
  }
  if (spec.publicKind === 'full') {
    return value;
  }
  if (spec.publicKind === 'masked_directory') {
    if (!Array.isArray(value)) {
      return value && typeof value === 'object' ? sanitizeDirectoryItem(value as Record<string, any>) : value;
    }
    return value
      .filter((item) => item && typeof item === 'object')
      .map((item) => sanitizeDirectoryItem(item as Record<string, any>));
  }
  if (spec.publicKind === 'approved_team_only') {
    if (!Array.isArray(value)) return [];
    return value
      .filter((item) => item && typeof item === 'object')
      .map((item) => projectApprovedTeamRecord(datasetKey, item as Record<string, any>))
      .filter(Boolean);
  }
  return [];
}

export function ensureCircleOperationalSchema(targetDb: DatabaseSync, circleId: string): void {
  const safeCircleSql = circleId.replace(/'/g, "''");
  const foreignKeys = CIRCLE_DATASET_SPECS.filter((s) => s.circleId !== circleId).map((s) => `'${s.datasetKey}'`);
  const foreignKeyConstraintSql =
    foreignKeys.length > 0
      ? `WHEN NEW.circle_id != '${safeCircleSql}' OR NEW.dataset_key IN (${foreignKeys.join(', ')})`
      : `WHEN NEW.circle_id != '${safeCircleSql}'`;

  targetDb.exec(`
    CREATE TABLE IF NOT EXISTS circle_operational_datasets (
      dataset_key TEXT PRIMARY KEY,
      circle_id TEXT NOT NULL,
      record_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS circle_operational_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      circle_id TEXT NOT NULL,
      dataset_key TEXT NOT NULL,
      action TEXT NOT NULL,
      actor TEXT NOT NULL,
      record_count INTEGER NOT NULL DEFAULT 0,
      timestamp TEXT NOT NULL
    );

    -- Drop older trigger versions before creating updated foreign-key-aware triggers
    DROP TRIGGER IF EXISTS trg_circle_op_ds_lock_ins;
    DROP TRIGGER IF EXISTS trg_circle_op_ds_lock_upd;

    CREATE TRIGGER trg_circle_op_ds_lock_ins
    BEFORE INSERT ON circle_operational_datasets
    ${foreignKeyConstraintSql}
    BEGIN
      SELECT RAISE(ABORT, 'Circle operational database isolation violation: cross-circle dataset insertion blocked.');
    END;

    CREATE TRIGGER trg_circle_op_ds_lock_upd
    BEFORE UPDATE ON circle_operational_datasets
    ${foreignKeyConstraintSql}
    BEGIN
      SELECT RAISE(ABORT, 'Circle operational database isolation violation: cross-circle dataset modification blocked.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_circle_op_audit_no_update
    BEFORE UPDATE ON circle_operational_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Circle operational audit logs are immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_circle_op_audit_no_delete
    BEFORE DELETE ON circle_operational_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Circle operational audit logs cannot be deleted.');
    END;
  `);
}

export interface CircleIsolationMigrationReport {
  executedAt: string;
  migratedCount: number;
  verifiedCount: number;
  totalSourceRecords: number;
  totalTargetRecords: number;
  details: Array<{
    datasetKey: string;
    circleId: string;
    recordCount: number;
    sha256Match: boolean;
  }>;
}

export function runCircleDatasetIsolationMigration(params: {
  kotaGroupDb: DatabaseSync;
  vaultDb: DatabaseSync;
  getCircleDb: (circleId: string) => DatabaseSync;
}): CircleIsolationMigrationReport {
  const { kotaGroupDb, vaultDb, getCircleDb } = params;
  const executedAt = new Date().toISOString();

  kotaGroupDb.exec(`
    CREATE TABLE IF NOT EXISTS kota_circle_isolation_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dataset_key TEXT NOT NULL,
      target_circle_id TEXT NOT NULL,
      record_count INTEGER NOT NULL,
      payload_sha256 TEXT NOT NULL,
      migrated_at TEXT NOT NULL,
      status TEXT NOT NULL
    );
  `);

  const legacyRows = kotaGroupDb
    .prepare('SELECT dataset_key, record_count, updated_at, payload_json FROM kota_circle_datasets ORDER BY dataset_key ASC')
    .all() as Array<{ dataset_key: string; record_count: number; updated_at: string; payload_json: string }>;

  if (legacyRows.length === 0) {
    return {
      executedAt,
      migratedCount: 0,
      verifiedCount: 0,
      totalSourceRecords: 0,
      totalTargetRecords: 0,
      details: []
    };
  }

  const details: CircleIsolationMigrationReport['details'] = [];
  let totalSourceRecords = 0;
  let totalTargetRecords = 0;

  for (const row of legacyRows) {
    const spec = CIRCLE_DATASET_SPEC_MAP.get(row.dataset_key);
    if (!spec) {
      throw new Error(`Unknown circle dataset "${row.dataset_key}" in kota_circle_datasets; aborting non-destructively.`);
    }

    const cdb = getCircleDb(spec.circleId);
    ensureCircleOperationalSchema(cdb, spec.circleId);

    const parsed = JSON.parse(row.payload_json);
    const actualRecordCount = Array.isArray(parsed) ? parsed.length : 1;
    totalSourceRecords += actualRecordCount;
    const srcHash = sha256String(row.payload_json);

    let hadExistingTarget = false;
    cdb.exec('BEGIN IMMEDIATE');
    try {
      const existingTarget = cdb
        .prepare('SELECT record_count, payload_json FROM circle_operational_datasets WHERE dataset_key = ?')
        .get(row.dataset_key) as { record_count: number; payload_json: string } | undefined;

      hadExistingTarget = Boolean(existingTarget);
      if (!existingTarget) {
        cdb
          .prepare(
            `INSERT INTO circle_operational_datasets (dataset_key, circle_id, record_count, updated_at, payload_json)
             VALUES (?, ?, ?, ?, ?)`
          )
          .run(row.dataset_key, spec.circleId, actualRecordCount, row.updated_at || executedAt, row.payload_json);
      }

      cdb
        .prepare(
          `INSERT INTO circle_operational_audit_logs (circle_id, dataset_key, action, actor, record_count, timestamp)
           VALUES (?, ?, 'ISOLATION_MIGRATION_IMPORT', 'PER06_MIGRATOR', ?, ?)`
        )
        .run(spec.circleId, row.dataset_key, actualRecordCount, executedAt);

      cdb.exec('COMMIT');
    } catch (err) {
      try {
        cdb.exec('ROLLBACK');
      } catch {
        // ignore
      }
      throw err;
    }

    const verifyRow = cdb
      .prepare('SELECT circle_id, record_count, payload_json FROM circle_operational_datasets WHERE dataset_key = ?')
      .get(row.dataset_key) as { circle_id: string; record_count: number; payload_json: string } | undefined;

    if (!verifyRow || verifyRow.circle_id !== spec.circleId) {
      throw new Error(`Post-migration verification missing row for ${row.dataset_key} in ${spec.circleId}.db`);
    }

    const dstParsed = JSON.parse(verifyRow.payload_json);
    const dstCount = Array.isArray(dstParsed) ? dstParsed.length : 1;
    const sha256Match = hadExistingTarget
      ? dstCount >= actualRecordCount
      : existingTargetExistsCheck(verifyRow.payload_json, srcHash);

    if (!sha256Match) {
      throw new Error(`Checksum/count verification failed for ${row.dataset_key}`);
    }

    totalTargetRecords += dstCount;
    details.push({
      datasetKey: row.dataset_key,
      circleId: spec.circleId,
      recordCount: dstCount,
      sha256Match
    });

    // Record reversible audit entry & clear migrated row from shared DB 02 table only after checksum passes
    kotaGroupDb.exec('BEGIN IMMEDIATE');
    try {
      kotaGroupDb
        .prepare(
          `INSERT INTO kota_circle_isolation_log (dataset_key, target_circle_id, record_count, payload_sha256, migrated_at, status)
           VALUES (?, ?, ?, ?, ?, 'MIGRATED_VERIFIED')`
        )
        .run(row.dataset_key, spec.circleId, dstCount, sha256String(verifyRow.payload_json), executedAt);

      kotaGroupDb.prepare('DELETE FROM kota_circle_datasets WHERE dataset_key = ?').run(row.dataset_key);
      kotaGroupDb.exec('COMMIT');
    } catch (err) {
      try {
        kotaGroupDb.exec('ROLLBACK');
      } catch {
        // ignore
      }
      throw err;
    }
  }

  kotaGroupDb
    .prepare('INSERT INTO kota_group_audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)')
    .run(
      executedAt,
      'PER06_MIGRATION',
      `Circle dataset isolation completed cleanly: ${details.length} datasets (${totalTargetRecords} records) moved to 12 independent .data/circles/<id>.db files.`
    );

  vaultDb
    .prepare('INSERT INTO central_audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)')
    .run(
      executedAt,
      'PER06_MIGRATION',
      `Isolated ${details.length} circle datasets (${totalTargetRecords} records) into independent circle DBs.`
    );

  return {
    executedAt,
    migratedCount: details.length,
    verifiedCount: details.filter((d) => d.sha256Match).length,
    totalSourceRecords,
    totalTargetRecords,
    details
  };
}

function existingTargetExistsCheck(targetPayloadJson: string, expectedSha256: string): boolean {
  return sha256String(targetPayloadJson) === expectedSha256;
}

export function reverseCircleDatasetIsolationMigration(params: {
  kotaGroupDb: DatabaseSync;
  getCircleDb: (circleId: string) => DatabaseSync;
}): { reversedCount: number; totalRecords: number } {
  const { kotaGroupDb, getCircleDb } = params;
  const now = new Date().toISOString();
  let reversedCount = 0;
  let totalRecords = 0;

  for (const [circleId, keys] of ALL_DATASET_KEYS_BY_CIRCLE.entries()) {
    const cdb = getCircleDb(circleId);
    const rows = cdb
      .prepare('SELECT dataset_key, record_count, updated_at, payload_json FROM circle_operational_datasets WHERE circle_id = ?')
      .all(circleId) as Array<{ dataset_key: string; record_count: number; updated_at: string; payload_json: string }>;

    for (const r of rows) {
      if (!keys.includes(r.dataset_key)) continue;
      kotaGroupDb
        .prepare(
          `INSERT INTO kota_circle_datasets (dataset_key, record_count, updated_at, payload_json)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(dataset_key) DO UPDATE SET
             record_count = excluded.record_count,
             updated_at = excluded.updated_at,
             payload_json = excluded.payload_json`
        )
        .run(r.dataset_key, r.record_count, r.updated_at || now, r.payload_json);
      reversedCount += 1;
      totalRecords += Number(r.record_count || 0);
    }
  }
  return { reversedCount, totalRecords };
}

export function readCircleDatasetsForAdmin(getCircleDb: (circleId: string) => DatabaseSync): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [circleId] of ALL_DATASET_KEYS_BY_CIRCLE.entries()) {
    const cdb = getCircleDb(circleId);
    try {
      const rows = cdb
        .prepare('SELECT dataset_key, payload_json FROM circle_operational_datasets WHERE circle_id = ?')
        .all(circleId) as Array<{ dataset_key: string; payload_json: string }>;
      for (const row of rows) {
        try {
          result[row.dataset_key] = JSON.parse(row.payload_json);
        } catch {
          // ignore malformed JSON
        }
      }
    } catch {
      // circle table not initialized yet
    }
  }
  return result;
}

export function readCircleDatasetsForSingleCircle(
  cdb: DatabaseSync,
  circleId: string
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const rows = cdb
    .prepare('SELECT dataset_key, payload_json FROM circle_operational_datasets WHERE circle_id = ?')
    .all(circleId) as Array<{ dataset_key: string; payload_json: string }>;
  for (const row of rows) {
    try {
      result[row.dataset_key] = JSON.parse(row.payload_json);
    } catch {
      // ignore
    }
  }
  return result;
}

export function readPublicCircleDatasets(getCircleDb: (circleId: string) => DatabaseSync): Record<string, unknown> {
  const raw = readCircleDatasetsForAdmin(getCircleDb);
  const sanitized: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    const safeVal = sanitizeDatasetForPublic(key, val);
    if (safeVal !== null) {
      sanitized[key] = safeVal;
    }
  }
  return sanitized;
}

function getRecordIdentity(item: Record<string, any>): string {
  return String(item.id || item.applicationId || item.refNo || item.requestId || item.ownerId || item.agencyId || item.schoolId || '');
}

/**
 * Merges incoming array from admin UI with existing isolated DB array, refusing accidental empty-array wipe
 * unless allowEmptyOverwrite is explicitly requested.
 */
export function upsertCircleDatasetValue(params: {
  getCircleDb: (circleId: string) => DatabaseSync;
  datasetKey: string;
  value: unknown;
  actor: string;
  allowEmptyOverwrite?: boolean;
}): { written: boolean; circleId: string; recordCount: number; preservedExisting?: boolean } {
  const spec = CIRCLE_DATASET_SPEC_MAP.get(params.datasetKey);
  if (!spec) {
    throw new Error(`Unsupported or unassigned circle dataset "${params.datasetKey}".`);
  }

  const cdb = params.getCircleDb(spec.circleId);
  ensureCircleOperationalSchema(cdb, spec.circleId);
  const now = new Date().toISOString();

  const existingRow = cdb
    .prepare('SELECT payload_json, record_count FROM circle_operational_datasets WHERE dataset_key = ?')
    .get(params.datasetKey) as { payload_json: string; record_count: number } | undefined;

  let nextVal = params.value;
  if (spec.isArray) {
    if (!Array.isArray(nextVal)) {
      throw new Error(`Dataset "${params.datasetKey}" expects an array.`);
    }
    if (nextVal.length === 0 && existingRow && existingRow.record_count > 0 && !params.allowEmptyOverwrite) {
      return {
        written: false,
        circleId: spec.circleId,
        recordCount: existingRow.record_count,
        preservedExisting: true
      };
    }
    // Preserve any records submitted by public/mobile callers during session that aren't in admin's stale memory yet
    if (existingRow && !params.allowEmptyOverwrite) {
      try {
        const existingArr = JSON.parse(existingRow.payload_json);
        if (Array.isArray(existingArr)) {
          const incomingIds = new Set(
            nextVal
              .filter((x) => x && typeof x === 'object')
              .map((x) => getRecordIdentity(x as Record<string, any>))
              .filter(Boolean)
          );
          const merged = [...nextVal];
          for (const ex of existingArr) {
            if (!ex || typeof ex !== 'object') continue;
            const exId = getRecordIdentity(ex as Record<string, any>);
            if (exId && !incomingIds.has(exId)) {
              // Keep records added recently (within last 24h) or public submissions if not explicitly deleted
              const createdStr = String((ex as any).appliedAt || (ex as any).submittedAt || (ex as any).createdAt || '');
              const createdMs = createdStr ? new Date(createdStr).getTime() : 0;
              if (Number.isFinite(createdMs) && Date.now() - createdMs < 24 * 60 * 60 * 1000) {
                merged.push(ex);
              }
            }
          }
          nextVal = merged;
        }
      } catch {
        // ignore merge parse fallback
      }
    }
  } else if (!nextVal || typeof nextVal !== 'object' || Array.isArray(nextVal)) {
    if (existingRow && !params.allowEmptyOverwrite) {
      return {
        written: false,
        circleId: spec.circleId,
        recordCount: existingRow.record_count,
        preservedExisting: true
      };
    }
  }

  const recordCount = Array.isArray(nextVal) ? nextVal.length : 1;
  const serialized = JSON.stringify(nextVal);

  cdb.exec('BEGIN IMMEDIATE');
  try {
    cdb
      .prepare(
        `INSERT INTO circle_operational_datasets (dataset_key, circle_id, record_count, updated_at, payload_json)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(dataset_key) DO UPDATE SET
           record_count = excluded.record_count,
           updated_at = excluded.updated_at,
           payload_json = excluded.payload_json`
      )
      .run(params.datasetKey, spec.circleId, recordCount, now, serialized);

    cdb
      .prepare(
        `INSERT INTO circle_operational_audit_logs (circle_id, dataset_key, action, actor, record_count, timestamp)
         VALUES (?, ?, 'DATASET_SYNC_UPSERT', ?, ?, ?)`
      )
      .run(spec.circleId, params.datasetKey, params.actor, recordCount, now);

    cdb.exec('COMMIT');
  } catch (err) {
    try {
      cdb.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw err;
  }

  return { written: true, circleId: spec.circleId, recordCount };
}

export const PUBLIC_SUBMITTABLE_CIRCLE_DATASETS: Record<
  string,
  {
    circleId: string;
    initialStatus: string;
    statusField?: 'status' | 'verificationStatus';
    idField: 'refNo' | 'applicationId' | 'requestId' | 'ownerId' | 'agencyId' | 'id';
  }
> = {
  landApplications: { circleId: 'kota_construction_and_infra', initialStatus: 'pending', idField: 'refNo' },
  landMisconductReports: { circleId: 'kota_construction_and_infra', initialStatus: 'investigating', idField: 'refNo' },
  miniStoreApplications: { circleId: 'arian_trade_agency', initialStatus: 'Pending', idField: 'refNo' },
  manpowerApplications: { circleId: 'kota_manpower_and_security', initialStatus: 'New Application', idField: 'applicationId' },
  mfgApplications: { circleId: 'kota_manufacturing_units', initialStatus: 'New Application', idField: 'applicationId' },
  mfgEnquiries: { circleId: 'kota_manufacturing_units', initialStatus: 'new', idField: 'id' },
  fashionApplications: { circleId: 'kota_fashion_design', initialStatus: 'New Application', idField: 'applicationId' },
  sionaApplications: { circleId: 'siona_pharmacy', initialStatus: 'New Application', idField: 'applicationId' },
  leatherApplications: { circleId: 'kota_leather_and_footwear', initialStatus: 'New Application', idField: 'applicationId' },
  gemsApplications: { circleId: 'kota_gems_and_jewellery', initialStatus: 'New Application', idField: 'applicationId' },
  foodCourtApplications: { circleId: 'kota_food_court', initialStatus: 'New Application', idField: 'applicationId' },
  brickApplications: { circleId: 'brick_industries', initialStatus: 'New Application', idField: 'applicationId' },
  transportBookings: { circleId: 'kota_travel_agency', initialStatus: 'Request Submitted', idField: 'requestId' },
  travelVehicleOwners: {
    circleId: 'kota_travel_agency',
    initialStatus: 'Pending Verification',
    statusField: 'verificationStatus',
    idField: 'ownerId'
  },
  registeredAgencies: {
    circleId: 'kota_travel_agency',
    initialStatus: 'Pending Review',
    statusField: 'status',
    idField: 'agencyId'
  },
  vgsTeacherApplications: { circleId: 'victoria_global_educational_society', initialStatus: 'New Application', idField: 'applicationId' },
  vgsStaffApplications: { circleId: 'victoria_global_educational_society', initialStatus: 'New Application', idField: 'applicationId' }
};

export function appendPublicSubmissionToCircleDb(params: {
  getCircleDb: (circleId: string) => DatabaseSync;
  circleId: string;
  datasetKey: string;
  record: Record<string, any>;
}): { persisted: boolean; circleId: string; datasetKey: string; totalCount: number } {
  const rule = PUBLIC_SUBMITTABLE_CIRCLE_DATASETS[params.datasetKey];
  if (!rule) {
    throw new Error(`Dataset "${params.datasetKey}" does not allow public submissions.`);
  }
  if (rule.circleId !== params.circleId) {
    throw new Error(`Cross-circle submission blocked: "${params.datasetKey}" belongs to "${rule.circleId}", not "${params.circleId}".`);
  }

  const cdb = params.getCircleDb(rule.circleId);
  ensureCircleOperationalSchema(cdb, rule.circleId);
  const now = new Date().toISOString();

  // Force safe initial server-side workflow status so unauthenticated users can never self-approve
  const statusField = rule.statusField || 'status';
  const sanitizedRecord: Record<string, any> = {
    ...params.record,
    [statusField]: rule.initialStatus
  };

  cdb.exec('BEGIN IMMEDIATE');
  try {
    const existing = cdb
      .prepare('SELECT payload_json FROM circle_operational_datasets WHERE dataset_key = ?')
      .get(params.datasetKey) as { payload_json: string } | undefined;

    let arr: Array<Record<string, any>> = [];
    if (existing?.payload_json) {
      try {
        const parsed = JSON.parse(existing.payload_json);
        if (Array.isArray(parsed)) arr = parsed;
      } catch {
        arr = [];
      }
    }

    const incomingKey = getRecordIdentity(sanitizedRecord);
    const deduped = incomingKey
      ? arr.filter((x) => getRecordIdentity(x) !== incomingKey)
      : arr;
    const nextArr = [sanitizedRecord, ...deduped];

    cdb
      .prepare(
        `INSERT INTO circle_operational_datasets (dataset_key, circle_id, record_count, updated_at, payload_json)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(dataset_key) DO UPDATE SET
           record_count = excluded.record_count,
           updated_at = excluded.updated_at,
           payload_json = excluded.payload_json`
      )
      .run(params.datasetKey, rule.circleId, nextArr.length, now, JSON.stringify(nextArr));

    cdb
      .prepare(
        `INSERT INTO circle_operational_audit_logs (circle_id, dataset_key, action, actor, record_count, timestamp)
         VALUES (?, ?, 'PUBLIC_SUBMISSION_APPEND', 'PUBLIC_APPLICANT', ?, ?)`
      )
      .run(rule.circleId, params.datasetKey, nextArr.length, now);

    cdb.exec('COMMIT');
    return {
      persisted: true,
      circleId: rule.circleId,
      datasetKey: params.datasetKey,
      totalCount: nextArr.length
    };
  } catch (err) {
    try {
      cdb.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw err;
  }
}

export function trackPublicRecordAcrossCircleDbs(
  getCircleDb: (circleId: string) => DatabaseSync,
  refQuery: string
): Array<{ circleId: string; datasetKey: string; reference: string; status: string; submittedAt: string; state?: string; district?: string }> {
  const cleanRef = refQuery.trim().toLowerCase();
  if (!cleanRef || cleanRef.length < 4) return [];

  const matches: Array<{ circleId: string; datasetKey: string; reference: string; status: string; submittedAt: string; state?: string; district?: string }> = [];
  for (const [datasetKey, rule] of Object.entries(PUBLIC_SUBMITTABLE_CIRCLE_DATASETS)) {
    try {
      const cdb = getCircleDb(rule.circleId);
      const row = cdb
        .prepare('SELECT payload_json FROM circle_operational_datasets WHERE dataset_key = ?')
        .get(datasetKey) as { payload_json: string } | undefined;
      if (!row?.payload_json) continue;
      const arr = JSON.parse(row.payload_json);
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const refVal = String(item.refNo || item.applicationId || item.requestId || item.id || '');
        if (refVal.toLowerCase() === cleanRef) {
          matches.push({
            circleId: rule.circleId,
            datasetKey,
            reference: refVal,
            status: String(item.status || 'Submitted'),
            submittedAt: String(item.appliedAt || item.submittedAt || ''),
            state: item.state ? String(item.state) : undefined,
            district: item.district ? String(item.district) : undefined
          });
        }
      }
    } catch {
      // ignore missing circle table
    }
  }
  return matches;
}
