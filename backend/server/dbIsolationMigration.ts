import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRegistry } from './dbRegistry.ts';

interface TableMigrationSpec {
  tableName: string;
  targetDbKey: 'master_security' | 'kota_group_india' | 'kota_import_export_company';
  orderColumn: string;
}

const TABLES_TO_MIGRATE: TableMigrationSpec[] = [
  // 1. Master Security Vault tables
  { tableName: 'main_admin_credentials', targetDbKey: 'master_security', orderColumn: 'id' },
  { tableName: 'main_admin_mfa_challenges', targetDbKey: 'master_security', orderColumn: 'challenge_id' },
  { tableName: 'main_admin_recovery_challenges', targetDbKey: 'master_security', orderColumn: 'challenge_id' },
  { tableName: 'main_admin_login_baselines', targetDbKey: 'master_security', orderColumn: 'scope_key' },
  { tableName: 'main_admin_security_alerts', targetDbKey: 'master_security', orderColumn: 'id' },
  { tableName: 'main_admin_security_config', targetDbKey: 'master_security', orderColumn: 'id' },
  { tableName: 'admin_sessions', targetDbKey: 'master_security', orderColumn: 'token' },
  { tableName: 'password_reset_tokens', targetDbKey: 'master_security', orderColumn: 'token' },
  { tableName: 'db_access_config', targetDbKey: 'master_security', orderColumn: 'id' },
  { tableName: 'db_access_sessions', targetDbKey: 'master_security', orderColumn: 'token' },

  // 2. Database 02 — KOTA GROUP INDIA tables
  { tableName: 'kota_whatsapp_settings', targetDbKey: 'kota_group_india', orderColumn: 'id' },
  { tableName: 'kota_whatsapp_consent', targetDbKey: 'kota_group_india', orderColumn: 'phone_e164' },
  { tableName: 'kota_whatsapp_geo_rules', targetDbKey: 'kota_group_india', orderColumn: 'geo_key' },
  { tableName: 'kota_whatsapp_logs', targetDbKey: 'kota_group_india', orderColumn: 'id' },
  { tableName: 'kota_public_gallery_items', targetDbKey: 'kota_group_india', orderColumn: 'id' },

  // 3. 18th Circle DB — Kota Import & Export Company tables
  { tableName: 'kie_applications', targetDbKey: 'kota_import_export_company', orderColumn: 'id' },
  { tableName: 'kie_documents', targetDbKey: 'kota_import_export_company', orderColumn: 'id' }
];

export function ensureMasterSecuritySchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS main_admin_credentials (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT,
      password_salt TEXT,
      password_algorithm TEXT NOT NULL DEFAULT 'bcrypt',
      recovery_secret_hash TEXT,
      recovery_secret_salt TEXT,
      initialized INTEGER NOT NULL DEFAULT 0,
      must_change_password INTEGER NOT NULL DEFAULT 0,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      password_updated_at TEXT,
      trust_reg_number TEXT NOT NULL DEFAULT '176/2008',
      mfa_enabled INTEGER NOT NULL DEFAULT 0,
      mfa_secret TEXT,
      mfa_pending_secret TEXT,
      mfa_backup_hashes_json TEXT,
      mfa_enabled_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS main_admin_mfa_challenges (
      challenge_id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      challenge_token TEXT UNIQUE NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS main_admin_recovery_challenges (
      challenge_id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      otp_hash TEXT,
      otp_salt TEXT,
      reset_token TEXT,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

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

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      display_name TEXT NOT NULL,
      assigned_state TEXT,
      assigned_district TEXT,
      assigned_mandal TEXT,
      assigned_village TEXT,
      member_id TEXT,
      username TEXT,
      permissions_json TEXT,
      created_at TEXT NOT NULL,
      expires_at TEXT,
      last_seen_at TEXT
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      token TEXT PRIMARY KEY,
      account_type TEXT NOT NULL,
      account_id TEXT NOT NULL,
      username TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS db_access_config (
      id TEXT PRIMARY KEY,
      password_hash TEXT,
      salt TEXT,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS db_access_sessions (
      token TEXT PRIMARY KEY,
      admin_token TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS central_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      actor TEXT NOT NULL,
      entry TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS backup_snapshots_registry (
      snapshot_id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      scope TEXT NOT NULL,
      reason TEXT NOT NULL,
      folder_name TEXT NOT NULL,
      db_count INTEGER NOT NULL,
      total_bytes INTEGER NOT NULL,
      manifest_sha256 TEXT NOT NULL,
      integrity_verified INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_verified_at TEXT,
      last_restored_at TEXT
    );

    -- Stage 2: Per-account salted credentials replacing legacy static regional PINs
    CREATE TABLE IF NOT EXISTS regional_admin_accounts (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('state_admin', 'district_admin', 'mandal_admin', 'village_admin')),
      display_name TEXT NOT NULL,
      assigned_state TEXT NOT NULL,
      assigned_district TEXT NOT NULL DEFAULT '',
      assigned_mandal TEXT NOT NULL DEFAULT '',
      assigned_village TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      must_change_password INTEGER NOT NULL DEFAULT 0,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_regional_admin_scope
      ON regional_admin_accounts(role, assigned_state, assigned_district, is_active);

    -- Enforce strictly ONE Super Main Admin account in main_admin_credentials
    CREATE TRIGGER IF NOT EXISTS trg_single_super_main_admin_ins
    BEFORE INSERT ON main_admin_credentials
    BEGIN
      SELECT CASE
        WHEN NEW.id != 'primary' OR (SELECT COUNT(*) FROM main_admin_credentials) >= 1
        THEN RAISE(ABORT, 'Single Super Main Admin policy violated: Only one primary Super Main Admin account is permitted.')
      END;
    END;

    CREATE TRIGGER IF NOT EXISTS trg_protect_super_main_admin_del
    BEFORE DELETE ON main_admin_credentials
    BEGIN
      SELECT RAISE(ABORT, 'Primary Super Main Admin record cannot be deleted.');
    END;

    -- Immutable central audit trail
    CREATE TRIGGER IF NOT EXISTS trg_central_audit_no_update
    BEFORE UPDATE ON central_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Central security audit logs are immutable.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_central_audit_no_delete
    BEFORE DELETE ON central_audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'Central security audit logs cannot be deleted.');
    END;
  `);

  try {
    db.exec('ALTER TABLE db_access_sessions ADD COLUMN expires_at TEXT');
  } catch {
    // column already exists
  }

  try {
    db.exec('CREATE INDEX IF NOT EXISTS idx_db_access_sessions_exp ON db_access_sessions(expires_at)');
  } catch {
    // ignore index fallback
  }

  try {
    const legacySessions = db
      .prepare("SELECT token, created_at FROM db_access_sessions WHERE expires_at IS NULL OR TRIM(expires_at) = ''")
      .all() as Array<{ token: string; created_at: string }>;
    if (legacySessions.length > 0) {
      const ttlMs = 120 * 60 * 1000;
      const stmt = db.prepare('UPDATE db_access_sessions SET expires_at = ? WHERE token = ?');
      for (const s of legacySessions) {
        const createdMs = Date.parse(s.created_at);
        const expIso = new Date((Number.isFinite(createdMs) ? createdMs : Date.now()) + ttlMs).toISOString();
        stmt.run(expIso, s.token);
      }
    }
  } catch {
    // ignore backfill fallback
  }
}

export function ensureImportExportSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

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
}

export function ensureKotaGroupOperationalTables(db: DatabaseSync): void {
  // Self-heal if an earlier placeholder schema exists (e.g. kota_whatsapp_settings without automation_enabled)
  const expectedColChecks: Array<{ table: string; requiredCol: string }> = [
    { table: 'kota_whatsapp_settings', requiredCol: 'automation_enabled' },
    { table: 'kota_whatsapp_consent', requiredCol: 'consent_source' },
    { table: 'kota_whatsapp_geo_rules', requiredCol: 'custom_note' },
    { table: 'kota_whatsapp_logs', requiredCol: 'recipient_phone' },
    { table: 'kota_public_gallery_items', requiredCol: 'storage_provider' }
  ];

  let preservedSettingsRow: Record<string, unknown> | null = null;
  for (const chk of expectedColChecks) {
    if (!tableExists(db, chk.table)) continue;
    const cols = getColumnNames(db, chk.table);
    if (!cols.includes(chk.requiredCol)) {
      if (chk.table === 'kota_whatsapp_settings') {
        const existing = db.prepare(`SELECT * FROM kota_whatsapp_settings WHERE id = 'primary' LIMIT 1`).get() as
          | Record<string, unknown>
          | undefined;
        if (existing) preservedSettingsRow = existing;
      }
      const rowCountRow = db.prepare(`SELECT COUNT(*) AS cnt FROM "${chk.table}"`).get() as { cnt: number };
      if (chk.table === 'kota_whatsapp_settings' || rowCountRow.cnt === 0) {
        db.exec(`DROP TABLE IF EXISTS "${chk.table}"`);
      }
    }
  }

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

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
    CREATE INDEX IF NOT EXISTS idx_kota_wa_logs_dedupe
      ON kota_whatsapp_logs(dedupe_key);

    CREATE TABLE IF NOT EXISTS kota_public_gallery_items (
      id TEXT PRIMARY KEY,
      gallery_section TEXT NOT NULL CHECK (gallery_section IN ('photos', 'videos', 'documents')),
      media_kind TEXT NOT NULL CHECK (media_kind IN ('photo', 'video', 'document')),
      scope TEXT NOT NULL DEFAULT 'kota_group',
      section_key TEXT NOT NULL DEFAULT 'kota_photos',
      circle_id TEXT NOT NULL DEFAULT '',
      circle_name TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      display_date TEXT NOT NULL DEFAULT '',
      duration TEXT NOT NULL DEFAULT '',
      storage_provider TEXT NOT NULL CHECK (storage_provider IN ('cloudinary', 'external_url')),
      cloudinary_cloud_name TEXT NOT NULL DEFAULT 'fk1xrlm7',
      cloudinary_public_id TEXT,
      cloudinary_resource_type TEXT,
      media_url TEXT NOT NULL,
      thumbnail_url TEXT,
      file_name TEXT,
      mime_type TEXT,
      file_size_bytes INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      approval_status TEXT NOT NULL DEFAULT 'Approved',
      rejection_reason TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT NOT NULL DEFAULT '',
      reviewed_at TEXT NOT NULL DEFAULT '',
      approved_at TEXT NOT NULL DEFAULT '',
      visibility TEXT NOT NULL DEFAULT 'public',
      sort_order INTEGER NOT NULL DEFAULT 0,
      uploader_id TEXT NOT NULL DEFAULT 'SUPER_MAIN_ADMIN',
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_public_gallery_section
      ON kota_public_gallery_items(gallery_section, is_published, sort_order, created_at DESC);
  `);

  if (preservedSettingsRow) {
    db.prepare(
      `INSERT OR IGNORE INTO kota_whatsapp_settings (
        id, automation_enabled, official_number, enable_registration_received,
        enable_application_id_generated, enable_approval, enable_rejection,
        enable_application_status, message_mode, template_language,
        template_registration_received, template_application_id,
        template_approval, template_rejection, template_status_update,
        updated_by, updated_at
      ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 'en', ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      String(preservedSettingsRow.id || 'primary'),
      String(preservedSettingsRow.official_number || '918247214979'),
      Number(preservedSettingsRow.enable_registration_received ?? 1),
      Number(preservedSettingsRow.enable_application_id ?? 1),
      Number(preservedSettingsRow.enable_approval ?? 1),
      Number(preservedSettingsRow.enable_rejection ?? 1),
      Number(preservedSettingsRow.enable_status_updates ?? 1),
      String(preservedSettingsRow.message_mode || 'template'),
      String(preservedSettingsRow.template_registration_received || 'kota_registration_received'),
      String(preservedSettingsRow.template_application_id || 'kota_application_id_generated'),
      String(preservedSettingsRow.template_approval || 'kota_application_approved'),
      String(preservedSettingsRow.template_rejection || 'kota_application_rejected'),
      String(preservedSettingsRow.template_status_update || 'kota_application_status_update'),
      String(preservedSettingsRow.updated_by || 'System Init'),
      String(preservedSettingsRow.updated_at || new Date().toISOString())
    );
  }
}

function tableExists(db: DatabaseSync, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

function getColumnNames(db: DatabaseSync, tableName: string): string[] {
  const rows = db.prepare(`PRAGMA table_info("${tableName}")`).all() as Array<{ name: string }>;
  return rows.map((r) => r.name);
}

function hashRowsSnapshot(rows: Array<Record<string, unknown>>): string {
  const canonical = rows.map((row) => {
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(row).sort()) {
      sorted[k] = row[k];
    }
    return sorted;
  });
  return crypto.createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

export interface Stage1MigrationReport {
  executedAt: string;
  preMigrationSnapshotDir: string | null;
  migratedTables: Array<{
    tableName: string;
    targetDbKey: string;
    sourceRows: number;
    verifiedTargetRows: number;
    sha256Match: boolean;
    droppedFromLegacyKectDb: boolean;
  }>;
}

export function runStage1DatabaseIsolationMigration(registry: DatabaseRegistry): Stage1MigrationReport {
  const kectDb = registry.getRawHandle('kect_india');
  const vaultDb = registry.getRawHandle('master_security');
  const kotaGroupDb = registry.getRawHandle('kota_group_india');
  const kieDb = registry.getRawHandle('kota_import_export_company');

  ensureMasterSecuritySchema(vaultDb);
  ensureKotaGroupOperationalTables(kotaGroupDb);
  ensureImportExportSchema(kieDb);

  const pendingSpecs = TABLES_TO_MIGRATE.filter((spec) => tableExists(kectDb, spec.tableName));
  const executedAt = new Date().toISOString();

  if (pendingSpecs.length === 0) {
    return {
      executedAt,
      preMigrationSnapshotDir: null,
      migratedTables: []
    };
  }

  // 1. Take an atomic pre-migration snapshot of kect_india.db BEFORE moving or dropping any table
  const stamp = executedAt.replace(/[:.]/g, '-');
  const snapshotDir = path.join(registry.backupsDir, `pre_stage1_baseline_${stamp}`);
  fs.mkdirSync(snapshotDir, { recursive: true });
  const preKectBackupPath = path.join(snapshotDir, 'kect_india.db');
  registry.vacuumInto('kect_india', preKectBackupPath);

  const preSnapDb = new DatabaseSync(preKectBackupPath, { readOnly: true });
  let preCheckValue = '';
  try {
    const checkRow = preSnapDb.prepare('PRAGMA integrity_check').get() as { integrity_check?: string } | undefined;
    preCheckValue = String(checkRow?.integrity_check || '');
  } finally {
    preSnapDb.close();
  }
  if (preCheckValue.toLowerCase() !== 'ok') {
    throw new Error('Aborting Stage 1 migration: pre-migration snapshot integrity check failed.');
  }

  const migratedTables: Stage1MigrationReport['migratedTables'] = [];

  for (const spec of pendingSpecs) {
    const targetDb =
      spec.targetDbKey === 'master_security'
        ? vaultDb
        : spec.targetDbKey === 'kota_group_india'
        ? kotaGroupDb
        : kieDb;

    const srcCols = getColumnNames(kectDb, spec.tableName);
    const dstCols = new Set(getColumnNames(targetDb, spec.tableName));
    const sharedCols = srcCols.filter((c) => dstCols.has(c));

    if (sharedCols.length === 0) {
      throw new Error(`Stage 1 migration schema mismatch for table ${spec.tableName}`);
    }

    const colSelect = sharedCols.map((c) => `"${c}"`).join(', ');
    const srcRows = kectDb
      .prepare(`SELECT ${colSelect} FROM "${spec.tableName}" ORDER BY "${spec.orderColumn}" ASC`)
      .all() as Array<Record<string, unknown>>;

    if (srcRows.length > 0) {
      const placeholders = sharedCols.map(() => '?').join(', ');
      const insertSql = `INSERT OR IGNORE INTO "${spec.tableName}" (${colSelect}) VALUES (${placeholders})`;
      const stmt = targetDb.prepare(insertSql);

      targetDb.exec('BEGIN IMMEDIATE');
      try {
        for (const row of srcRows) {
          stmt.run(...(sharedCols.map((c) => row[c]) as Array<string | number | null>));
        }
        targetDb.exec('COMMIT');
      } catch (err) {
        try {
          targetDb.exec('ROLLBACK');
        } catch {
          // ignore
        }
        throw err;
      }
    }

    const dstRows = targetDb
      .prepare(`SELECT ${colSelect} FROM "${spec.tableName}" ORDER BY "${spec.orderColumn}" ASC`)
      .all() as Array<Record<string, unknown>>;

    // Verify every single source row exists cleanly in target DB
    const srcDigest = hashRowsSnapshot(srcRows);
    const dstMapDigest = hashRowsSnapshot(
      dstRows.filter((dr) =>
        srcRows.some((sr) => String(sr[spec.orderColumn]) === String(dr[spec.orderColumn]))
      )
    );

    const sha256Match = srcDigest === dstMapDigest && dstRows.length >= srcRows.length;
    if (!sha256Match) {
      throw new Error(
        `Stage 1 migration verification failed for "${spec.tableName}": checksum or row count mismatch. Legacy table preserved.`
      );
    }

    // Verification passed 100%: remove duplicate non-KECT table from kect_india.db
    kectDb.exec(`DROP TABLE IF EXISTS "${spec.tableName}"`);

    migratedTables.push({
      tableName: spec.tableName,
      targetDbKey: spec.targetDbKey,
      sourceRows: srcRows.length,
      verifiedTargetRows: dstRows.length,
      sha256Match,
      droppedFromLegacyKectDb: true
    });
  }

  vaultDb
    .prepare('INSERT INTO central_audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)')
    .run(
      executedAt,
      'STAGE1_MIGRATION',
      `Database isolation verified & completed (${migratedTables.length} tables moved from kect_india.db; pre-snapshot: ${path.basename(
        snapshotDir
      )})`
    );

  return {
    executedAt,
    preMigrationSnapshotDir: snapshotDir,
    migratedTables
  };
}
