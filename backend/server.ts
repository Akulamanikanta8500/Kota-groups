import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import { Resend } from 'resend';
import { registerCircleGovernanceRoutes } from './server/circleGovernance.ts';
import { registerMultilingualVoiceRoutes } from './server/multilingualVoice.ts';
import { registerKotaWhatsAppRoutes } from './server/whatsappNotifications.ts';
import { registerImportExportCompanyRoutes } from './server/importExportCompany.ts';
import { registerMainAdminSecurityAlertSystem } from './server/securityAlerts.ts';
import { registerCloudinaryGalleryRoutes } from './server/cloudinaryGallery.ts';
import { DatabaseRegistry } from './server/dbRegistry.ts';
import {
  registerRegionalAdminPortalRoutes,
  parseRegionalPermissionsJson,
  RESTRICTED_REGIONAL_CAPABILITIES
} from './server/regionalAdminPortal.ts';
import {
  ensureMasterSecuritySchema,
  ensureImportExportSchema,
  ensureKotaGroupOperationalTables,
  runStage1DatabaseIsolationMigration
} from './server/dbIsolationMigration.ts';
import { ensureKotaGroupSchema, registerKotaGroupDbRoutes } from './server/kotaGroupDb.ts';
import { registerBackupManagerRoutes } from './server/backupManager.ts';
import {
  ensureCommitteeReportingSchema,
  registerKectCommitteeReportingRoutes
} from './server/kectCommitteeReporting.ts';
import {
  maskKectApplication,
  maskAdminWingRecord,
  maskFreeTextPii,
  maskPhone,
  maskEmail,
  maskStructuredPii
} from './server/privacyMask.ts';
import {
  ensureMainAdminSecuritySchema,
  verifyDatabaseAuthHealth,
  createAuthRateLimiter,
  registerMainAdminAuthExtensions,
  hashPasswordBcrypt,
  verifySecretFlexible,
  validateStrongPassword,
  getMainAdminSessionTtlMinutes,
  getRegionalSessionTtlMinutes,
  computeSessionExpiryIso
} from './server/mainAdminAuth.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'kect_india.db');
const TEST_DB_PATH = path.join(DATA_DIR, 'kect_india_test.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const dbRegistry = new DatabaseRegistry(DATA_DIR);

// Database 01 — KECTINDIA (strictly isolated KECT records, geo committees, COD, chat & technical wing)
const db = dbRegistry.registerDatabase({
  key: 'kect_india',
  label: 'KECTINDIA (Database 01)',
  kind: 'kect',
  filePath: DB_PATH
});

// Master Identity & Security Vault — Single Super Main Admin, MFA, Sessions, Alerts & Central Audit
const securityDb = dbRegistry.registerDatabase(
  {
    key: 'master_security',
    label: 'Master Identity & Security Vault',
    kind: 'vault',
    filePath: path.join(DATA_DIR, 'master_security.db')
  },
  ensureMasterSecuritySchema
);

// Database 02 — KOTA GROUP INDIA (business circles, partners, WhatsApp, gallery & configs)
const kotaGroupDb = dbRegistry.registerDatabase(
  {
    key: 'kota_group_india',
    label: 'KOTA GROUP INDIA (Database 02)',
    kind: 'kota_group',
    filePath: path.join(DATA_DIR, 'kota_group_india.db')
  },
  (target) => {
    ensureKotaGroupSchema(target);
    ensureKotaGroupOperationalTables(target);
  }
);

// 18th Isolated Circle DB — Kota Import & Export Company
const kieDb = dbRegistry.registerDatabase(
  {
    key: 'kota_import_export_company',
    label: 'KOTA IMPORT & EXPORT COMPANY (Circle DB)',
    kind: 'circle',
    filePath: path.join(dbRegistry.circlesDir, 'kota_import_export_company.db')
  },
  ensureImportExportSchema
);

// Separate Upward Committee Reporting & Archive DB (Sections 8-13)
const reportsDb = dbRegistry.registerDatabase(
  {
    key: 'kect_committee_reports',
    label: 'KECT Committee Upward Reports & Archive',
    kind: 'kect',
    filePath: path.join(DATA_DIR, 'kect_committee_reports.db')
  },
  ensureCommitteeReportingSchema
);

// Database 01 test chat DB handle initialized after schema helper definition below

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS applications (
    application_id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    mobile TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    skill_or_committee TEXT,
    submitted_at TEXT NOT NULL,
    payload_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    application_id TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    label TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    data_url TEXT NOT NULL,
    uploaded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    application_id TEXT NOT NULL,
    stage TEXT NOT NULL,
    channel TEXT NOT NULL,
    recipient TEXT NOT NULL,
    status TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 1,
    last_attempt_at TEXT NOT NULL,
    subject TEXT NOT NULL,
    message_body TEXT NOT NULL,
    tracking_link TEXT NOT NULL,
    provider_response TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS team_members (
    member_id TEXT PRIMARY KEY,
    application_id TEXT UNIQUE NOT NULL,
    source_type TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    payload_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS state_pc_records (
    id TEXT PRIMARY KEY,
    state_name TEXT NOT NULL,
    pc_name TEXT NOT NULL,
    pc_number INTEGER NOT NULL,
    status TEXT NOT NULL,
    payload_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    actor TEXT NOT NULL,
    entry TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cod_sequence (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cod_records (
    cod_number TEXT PRIMARY KEY,
    card_number TEXT NOT NULL,
    application_id TEXT UNIQUE NOT NULL,
    candidate_id TEXT NOT NULL,
    full_name TEXT NOT NULL,
    card_type TEXT NOT NULL,
    committee_level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    approval_date TEXT NOT NULL,
    card_generation_date TEXT NOT NULL,
    generation_status TEXT NOT NULL,
    generation_error TEXT,
    card_status TEXT NOT NULL,
    verification_status TEXT NOT NULL,
    status_reason TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS village_projects (
    id TEXT PRIMARY KEY,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    parliamentary_constituency TEXT,
    assembly_constituency TEXT,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    payload_json TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS geo_chairmen (
    geo_id TEXT PRIMARY KEY,
    level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT,
    mandal TEXT,
    village TEXT,
    chairman_name TEXT NOT NULL,
    photo_url TEXT,
    updated_by TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS geo_committee_members (
    id TEXT PRIMARY KEY,
    geo_id TEXT NOT NULL,
    level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT,
    mandal TEXT,
    village TEXT,
    full_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    hierarchy_rank INTEGER NOT NULL DEFAULT 10,
    photo_url TEXT,
    is_approved INTEGER NOT NULL DEFAULT 1,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS geo_media_items (
    id TEXT PRIMARY KEY,
    geo_id TEXT NOT NULL,
    level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT,
    mandal TEXT,
    village TEXT,
    project_category TEXT,
    media_type TEXT NOT NULL,
    title TEXT NOT NULL,
    media_url TEXT NOT NULL,
    caption TEXT,
    is_public INTEGER NOT NULL DEFAULT 1,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS geo_live_cameras (
    id TEXT PRIMARY KEY,
    geo_id TEXT NOT NULL,
    level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT,
    mandal TEXT,
    village TEXT,
    title TEXT NOT NULL,
    stream_url TEXT,
    is_authorized INTEGER NOT NULL DEFAULT 0,
    is_public INTEGER NOT NULL DEFAULT 0,
    status_note TEXT,
    updated_by TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS geo_units (
    geo_id TEXT PRIMARY KEY,
    level TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT,
    mandal TEXT,
    village TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_wing_members (
    id TEXT PRIMARY KEY,
    slot_number INTEGER UNIQUE NOT NULL CHECK (slot_number BETWEEN 1 AND 10),
    member_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    department TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    contact_details TEXT NOT NULL,
    email TEXT NOT NULL,
    joining_date TEXT NOT NULL,
    photo_url TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    must_change_password INTEGER NOT NULL DEFAULT 0,
    permissions_json TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS kect_media_archive (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL,
    entity_key TEXT NOT NULL,
    version_num INTEGER NOT NULL DEFAULT 1,
    data_url TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

for (const alterSql of [
  'ALTER TABLE geo_chairmen ADD COLUMN designation TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN member_id TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN contact_details TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN email TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN appointment_date TEXT',
  "ALTER TABLE geo_chairmen ADD COLUMN approval_status TEXT",
  'ALTER TABLE geo_chairmen ADD COLUMN is_active INTEGER DEFAULT 1',
  'ALTER TABLE geo_chairmen ADD COLUMN username TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN password_hash TEXT',
  'ALTER TABLE geo_chairmen ADD COLUMN password_salt TEXT'
]) {
  try {
    db.exec(alterSql);
  } catch {
    // column already exists
  }
}

try {
  db.exec(
    "UPDATE audit_logs SET entry = REPLACE(entry, '236/2008', '176/2008') WHERE entry LIKE '%236/2008%'"
  );
} catch {
  // tables may not exist yet or no matching rows
}

try {
  db.exec(
    "UPDATE geo_chairmen SET approval_status = 'Approved', is_active = COALESCE(is_active, 1) WHERE approval_status IS NULL"
  );
} catch {
  // ignore migration fallback
}

function ensureKectCoreTriggers(targetDb: DatabaseSync): void {
  targetDb.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_kect_audit_no_update
    BEFORE UPDATE ON audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'KECTINDIA audit logs are immutable and cannot be modified.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_kect_audit_no_delete
    BEFORE DELETE ON audit_logs
    BEGIN
      SELECT RAISE(ABORT, 'KECTINDIA audit logs are permanent and cannot be deleted.');
    END;
  `);
}

dbRegistry.registerDatabase(
  {
    key: 'kect_india',
    label: 'KECTINDIA (Database 01)',
    kind: 'kect',
    filePath: DB_PATH
  },
  ensureKectCoreTriggers
);

try {
  const sikkimSeedTime = new Date().toISOString();
  const insertChairmanSeed = db.prepare(
    `INSERT OR IGNORE INTO geo_chairmen (
      geo_id, level, state, district, mandal, village, chairman_name, photo_url,
      designation, approval_status, is_active, updated_by, updated_at
    ) VALUES (?, 'state', ?, '', '', '', ?, ?, 'STATE COMMITTEE CHAIRMAN', 'Approved', 1, 'System Seed', ?)`
  );
  insertChairmanSeed.run(
    'state:sikkim',
    'Sikkim',
    'bhuttia',
    '/assets/aistudio/bhuttia_7c9b657b.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:andhra-pradesh',
    'Andhra Pradesh',
    'S.MANI',
    '/assets/aistudio/ap_c630dc78.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:bihar',
    'Bihar',
    'Ravi Sanker',
    '/assets/aistudio/bh_5bdffdc4.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:chhattisgarh',
    'Chhattisgarh',
    'J. Mourya',
    '/assets/aistudio/cg_ab6ae236.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:delhi',
    'Delhi',
    'kumar',
    '/assets/aistudio/delhi_ae26dfa4.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:gujarat',
    'Gujarat',
    'V.M.Halani',
    '/assets/aistudio/grt_e5ad8a4c.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:jammu-and-kashmir',
    'Jammu and Kashmir',
    'Umar',
    '/assets/aistudio/j_k_86ff9e7c.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:jharkhand',
    'Jharkhand',
    'Pooja kumari',
    '/assets/aistudio/jk_29ef4116.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:madhya-pradesh',
    'Madhya Pradesh',
    'Annie .V',
    '/assets/aistudio/mp_7f7dd4bc.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:maharashtra',
    'Maharashtra',
    'G.Robert',
    '/assets/aistudio/mh_1546d2b1.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:manipur',
    'Manipur',
    'Asha Devi',
    '/assets/aistudio/manipur_5af833df.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:meghalaya',
    'Meghalaya',
    'Bina Gogai',
    '/assets/aistudio/MGLY_7c888307.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:nagaland',
    'Nagaland',
    'Yengar',
    '/assets/aistudio/nagaland_8ecfd5a2.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:punjab',
    'Punjab',
    'Praveen Khanna',
    '/assets/aistudio/pb_83cc3221.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:tamil-nadu',
    'Tamil Nadu',
    'Peter Dhas',
    '/assets/aistudio/tn_3a525c5b.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:telangana',
    'Telangana',
    'M.A. Rahuff',
    '/assets/aistudio/tg_e22fc837.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:tripura',
    'Tripura',
    'Kamal Kanth Banik',
    '/assets/aistudio/tp_74f43b5c.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:west-bengal',
    'West Bengal',
    'Arun Sinha',
    '/assets/aistudio/wb_38bb63bb.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:uttarakhand',
    'Uttarakhand',
    'pandit',
    '/assets/aistudio/uk_32e39efe.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:kerala',
    'Kerala',
    'P.K.Pauly',
    '/assets/aistudio/kerala_69e548c9.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:dadra-and-nagar-haveli-and-daman-and-diu',
    'Dadra and Nagar Haveli and Daman and Diu',
    'nand kishor',
    '/assets/aistudio/dayu_f75e3d3a.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:rajasthan',
    'Rajasthan',
    'shyam lal',
    '/assets/aistudio/rajasthan_32277c52.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:andaman-and-nicobar-islands',
    'Andaman and Nicobar Islands',
    'V. Kothia',
    '/assets/aistudio/andaman_b4111764.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:puducherry',
    'Puducherry',
    'S.Saker',
    '/assets/aistudio/punducherry_17b82c99.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:arunachal-pradesh',
    'Arunachal Pradesh',
    'Jayadev',
    '/assets/aistudio/arunachal_4ffe0197.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:ladakh',
    'Ladakh',
    'munthaz',
    '/assets/aistudio/ludakh_6be6d819.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:lakshadweep',
    'Lakshadweep',
    'nabeesa',
    '/assets/aistudio/laksdwep_cde2a070.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:goa',
    'Goa',
    'Ajay',
    '/assets/aistudio/goa_cdac4b8e.jpeg',
    sikkimSeedTime
  );
  insertChairmanSeed.run(
    'state:mizoram',
    'Mizoram',
    'Nisha sharma',
    '/assets/aistudio/mizo_2e025c1b.jpeg',
    sikkimSeedTime
  );
} catch {
  // ignore state chairman seed fallback
}

// Stage 1 Database Isolation Migration (pre-migration VACUUM snapshot + SHA-256 verified split)
const stage1MigrationResult = runStage1DatabaseIsolationMigration(dbRegistry);
if (stage1MigrationResult.migratedTables.length > 0) {
  console.log(
    `[Stage 1 DB Isolation] Migrated ${stage1MigrationResult.migratedTables.length} table(s) cleanly with SHA-256 verification. Baseline snapshot: ${stage1MigrationResult.preMigrationSnapshotDir}`
  );
}

try {
  securityDb.exec(
    "UPDATE main_admin_credentials SET trust_reg_number = '176/2008' WHERE id = 'primary' AND (trust_reg_number IS NULL OR trust_reg_number != '176/2008')"
  );
} catch {
  // main_admin_credentials may not have primary row yet
}

function initChatSchema(targetDb: DatabaseSync) {
  targetDb.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS chat_sessions (
      chat_token TEXT PRIMARY KEY,
      participant_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      designation TEXT NOT NULL,
      role_type TEXT NOT NULL,
      level TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      mandal TEXT NOT NULL,
      village TEXT NOT NULL,
      cod_number TEXT,
      application_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_files (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_ext TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      data_url TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_by_participant_id TEXT,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      channel_id TEXT NOT NULL,
      channel_type TEXT NOT NULL,
      level TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_designation TEXT NOT NULL,
      sender_level TEXT NOT NULL,
      sender_state TEXT NOT NULL,
      sender_district TEXT NOT NULL,
      sender_mandal TEXT NOT NULL,
      sender_village TEXT NOT NULL,
      recipient_id TEXT,
      target_state TEXT,
      target_district TEXT,
      target_mandal TEXT,
      target_village TEXT,
      content TEXT NOT NULL,
      media_kind TEXT NOT NULL,
      attachment_id TEXT,
      attachment_meta_json TEXT,
      reply_to_id TEXT,
      reply_snippet TEXT,
      forwarded_from_id TEXT,
      direct_topic TEXT,
      review_status TEXT,
      action_taken_note TEXT,
      reviewed_by TEXT,
      reviewed_at TEXT,
      delivery_status TEXT NOT NULL,
      read_by_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_comm_seq (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_otp_challenges (
      id TEXT PRIMARY KEY,
      mobile TEXT NOT NULL,
      purpose TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      verified INTEGER NOT NULL DEFAULT 0,
      verification_token TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_submissions (
      communication_id TEXT PRIMARY KEY,
      submission_type TEXT NOT NULL,
      category TEXT NOT NULL,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      mandal TEXT NOT NULL,
      village TEXT NOT NULL,
      subject TEXT NOT NULL,
      details TEXT NOT NULL,
      preferred_method TEXT NOT NULL,
      status TEXT NOT NULL,
      assigned_to TEXT,
      admin_remarks TEXT,
      privacy_consent_accepted INTEGER NOT NULL,
      privacy_consent_at TEXT NOT NULL,
      history_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_submission_files (
      id TEXT PRIMARY KEY,
      communication_id TEXT,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_ext TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      data_url TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_submission_messages (
      id TEXT PRIMARY KEY,
      communication_id TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      message_text TEXT NOT NULL,
      attachment_id TEXT,
      attachment_meta_json TEXT,
      delivery_channel TEXT,
      delivery_status TEXT,
      delivery_note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_ticket_seq (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_support_staff (
      id TEXT PRIMARY KEY,
      participant_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      designation TEXT NOT NULL,
      specialization TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_support_tickets (
      ticket_id TEXT PRIMARY KEY,
      circle_id TEXT NOT NULL,
      circle_name TEXT NOT NULL,
      category TEXT NOT NULL,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      assigned_staff_id TEXT,
      assigned_staff_name TEXT,
      attachment_file_id TEXT,
      attachment_meta_json TEXT,
      auto_acknowledged INTEGER NOT NULL DEFAULT 0,
      auto_ack_note TEXT,
      history_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_support_ticket_replies (
      id TEXT PRIMARY KEY,
      ticket_id TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      message_text TEXT NOT NULL,
      is_automated INTEGER NOT NULL DEFAULT 0,
      attachment_file_id TEXT,
      attachment_meta_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_support_blocked_users (
      id TEXT PRIMARY KEY,
      participant_id TEXT,
      mobile TEXT,
      reason TEXT NOT NULL,
      blocked_by TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tech_support_reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL,
      reporter_name TEXT NOT NULL,
      reported_participant_id TEXT,
      ticket_id TEXT,
      reason TEXT NOT NULL,
      details TEXT,
      status TEXT NOT NULL DEFAULT 'Open',
      reviewed_by TEXT,
      created_at TEXT NOT NULL
    );
  `);
  try {
    targetDb.exec('ALTER TABLE chat_files ADD COLUMN uploaded_by_participant_id TEXT');
  } catch {
    // column already exists
  }
}

initChatSchema(db);
const testChatDb = dbRegistry.registerDatabase(
  {
    key: 'kect_india_test',
    label: 'KECTINDIA Isolated Test Chat DB',
    kind: 'support',
    filePath: TEST_DB_PATH
  },
  initChatSchema
);

// Seed isolated Test DB ONLY inside testChatDb when empty
function ensureTestChatSeeded() {
  const countRow = testChatDb.prepare('SELECT COUNT(*) as cnt FROM chat_messages').get() as { cnt: number };
  if (countRow.cnt === 0) {
    const now = new Date().toISOString();
    testChatDb
      .prepare(
        `INSERT INTO chat_messages (
          id, channel_id, channel_type, level, sender_id, sender_name, sender_designation,
          sender_level, sender_state, sender_district, sender_mandal, sender_village,
          recipient_id, target_state, target_district, target_mandal, target_village,
          content, media_kind, delivery_status, read_by_json, created_at, direct_topic, review_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        'TEST-MSG-001',
        'ho-broadcast-all',
        'ho_broadcast',
        'national',
        'MAIN-ADMIN-HO',
        'Sri Kota Narasimha Murthy',
        'Managing Trustee & Main Admin',
        'national',
        'Andhra Pradesh',
        'Visakhapatnam',
        'Visakhapatnam Urban',
        'Arilova',
        null,
        null,
        null,
        null,
        null,
        '[ISOLATED TEST DB] Welcome to KECT INDIA 5-Tier Communication Test Sandbox. Messages here never affect live members.',
        'text',
        'Delivered',
        JSON.stringify(['MAIN-ADMIN-HO']),
        now,
        null,
        null
      );
    testChatDb
      .prepare(
        `INSERT INTO chat_messages (
          id, channel_id, channel_type, level, sender_id, sender_name, sender_designation,
          sender_level, sender_state, sender_district, sender_mandal, sender_village,
          recipient_id, target_state, target_district, target_mandal, target_village,
          content, media_kind, delivery_status, read_by_json, created_at, direct_topic, review_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        'TEST-MSG-002',
        'village-direct-admin',
        'village_direct_admin',
        'village',
        'TEST-VLG-ARILOVA-01',
        'Smt. Lakshmi Devi (Test Village Member)',
        'Village Committee Secretary – Mini Departmental Stores',
        'village',
        'Andhra Pradesh',
        'Visakhapatnam',
        'Visakhapatnam Urban',
        'Arilova',
        'MAIN-ADMIN-HO',
        'Andhra Pradesh',
        'Visakhapatnam',
        'Visakhapatnam Urban',
        'Arilova',
        '[ISOLATED TEST DB] Sample Direct Village Report: Arilova Mini Departmental Store rack inspection completed.',
        'text',
        'Delivered',
        JSON.stringify(['TEST-VLG-ARILOVA-01']),
        now,
        'Project Report',
        'Sent'
      );
  }
}
ensureTestChatSeeded();

const STATE_CODE_MAP: Record<string, string> = {
  'Andaman and Nicobar Islands': 'AN',
  'Andhra Pradesh': 'AP',
  'Arunachal Pradesh': 'AR',
  Assam: 'AS',
  Bihar: 'BR',
  Chandigarh: 'CH',
  Chhattisgarh: 'CG',
  'Dadra and Nagar Haveli and Daman and Diu': 'DN',
  Delhi: 'DL',
  Goa: 'GA',
  Gujarat: 'GJ',
  Haryana: 'HR',
  'Himachal Pradesh': 'HP',
  'Jammu and Kashmir': 'JK',
  Jharkhand: 'JH',
  Karnataka: 'KA',
  Kerala: 'KL',
  Ladakh: 'LA',
  Lakshadweep: 'LD',
  'Madhya Pradesh': 'MP',
  Maharashtra: 'MH',
  Manipur: 'MN',
  Meghalaya: 'ML',
  Mizoram: 'MZ',
  Nagaland: 'NL',
  Odisha: 'OD',
  Puducherry: 'PY',
  Punjab: 'PB',
  Rajasthan: 'RJ',
  Sikkim: 'SK',
  'Tamil Nadu': 'TN',
  Telangana: 'TS',
  Tripura: 'TR',
  'Uttar Pradesh': 'UP',
  Uttarakhand: 'UK',
  'West Bengal': 'WB'
};

const KNOWN_DISTRICT_CODES: Record<string, string> = {
  visakhapatnam: 'VSP',
  anakapalli: 'AKP',
  guntur: 'GNT',
  krishna: 'KRS',
  ntr: 'NTR',
  tirupati: 'TPT',
  kurnool: 'KNL',
  vijayawada: 'BZA',
  hyderabad: 'HYD',
  rangareddy: 'RRD',
  warangal: 'WGL',
  bengaluru: 'BLR',
  'bangalore urban': 'BLR',
  chennai: 'MAA',
  mumbai: 'MUM',
  pune: 'PUN',
  patna: 'PAT',
  lucknow: 'LKO',
  varanasi: 'VNS',
  kolkata: 'CCU',
  jaipur: 'JAI',
  bhopal: 'BHO',
  ahmedabad: 'AMD',
  surat: 'SRT',
  bhubaneswar: 'BBS',
  khordha: 'KHD',
  guwahati: 'GAU',
  'kamrup metropolitan': 'KMP',
  newdelhi: 'DEL',
  'new delhi': 'DEL'
};

function getStateCode(stateName: string): string {
  const exact = STATE_CODE_MAP[stateName];
  if (exact) return exact;
  const cleaned = (stateName || 'IN').replace(/[^A-Za-z]/g, '').toUpperCase();
  return (cleaned.slice(0, 2) || 'IN').padEnd(2, 'X');
}

function getDistrictCode(districtName: string): string {
  const key = (districtName || '').trim().toLowerCase();
  if (KNOWN_DISTRICT_CODES[key]) return KNOWN_DISTRICT_CODES[key];
  const letters = (districtName || 'GEN').replace(/[^A-Za-z]/g, '').toUpperCase();
  if (letters.length >= 3) return `${letters[0]}${letters[1]}${letters[2]}`;
  return (letters || 'GEN').padEnd(3, 'X');
}

function getCodLevelCode(appObj: Record<string, unknown>): string {
  if (appObj.type === 'welfare_card') return 'WEL';
  if (appObj.type === 'skill_development') return 'SKL';
  const lvl = String(appObj.committeeLevel || 'national').toLowerCase();
  if (lvl === 'national') return 'NAT';
  if (lvl === 'state') return 'STA';
  if (lvl === 'district') return 'DIS';
  if (lvl === 'mandal') return 'MAN';
  if (lvl === 'village') return 'VIL';
  return 'NAT';
}

function issueCodAndCardAtomic(params: {
  appObj: Record<string, any>;
  approverName: string;
  cardDownloadLink: string;
  note?: string;
}): { codNumber: string; cardNumber: string; alreadyIssued: boolean } {
  const { appObj, approverName, cardDownloadLink, note } = params;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    // Prevent duplicate COD or Card on repeated clicks
    const existingCod = db
      .prepare('SELECT cod_number, card_number, generation_status FROM cod_records WHERE application_id = ?')
      .get(appObj.applicationId) as
      | { cod_number: string; card_number: string; generation_status: string }
      | undefined;

    if (existingCod && existingCod.generation_status === 'Generated') {
      db.exec('COMMIT');
      return {
        codNumber: existingCod.cod_number,
        cardNumber: existingCod.card_number,
        alreadyIssued: true
      };
    }

    const seqInsert = db.prepare('INSERT INTO cod_sequence (created_at) VALUES (?)').run(now);
    const seqNum = Number(seqInsert.lastInsertRowid);
    const year = (appObj.approvedAt || now).slice(0, 4);
    const levelCode = getCodLevelCode(appObj);
    const stateCode = getStateCode(appObj.state || '');
    const distCode = getDistrictCode(appObj.district || '');
    const uniquePart = String(seqNum).padStart(6, '0');
    const codNumber =
      existingCod?.cod_number || `KECT-COD-${year}-${levelCode}-${stateCode}-${distCode}-${uniquePart}`;

    const cardNumber =
      appObj.issuedCardNumber ||
      (appObj.type === 'skill_development'
        ? `KECT-SKL-${appObj.applicationId.slice(-5)}`
        : appObj.type === 'welfare_card'
        ? `KECT-WLF-${appObj.applicationId.slice(-5)}`
        : `KECT-MEM-${appObj.applicationId.slice(-5)}`);

    const cardType =
      appObj.type === 'welfare_card'
        ? 'Welfare Card'
        : appObj.type === 'skill_development'
        ? 'Skill Development ID Card'
        : 'Trust ID Card';

    const committeeLevelLabel =
      appObj.type === 'welfare_card'
        ? 'Welfare Beneficiary'
        : appObj.type === 'skill_development'
        ? `Skill Dev · ${appObj.skillName || 'Trainee'}`
        : `${appObj.committeeLevelLabel || 'Committee'} · ${appObj.committeeCategoryName || ''}`;

    const candidateId = `TEAM-${cardNumber}`;
    const approvalDate = appObj.approvedAt || now;

    db.prepare(
      `INSERT OR REPLACE INTO cod_records (
        cod_number, card_number, application_id, candidate_id, full_name,
        card_type, committee_level, state, district, mandal, village,
        approval_date, card_generation_date, generation_status, generation_error,
        card_status, verification_status, status_reason, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Generated', NULL, 'Active', 'Verified', ?, ?)`
    ).run(
      codNumber,
      cardNumber,
      appObj.applicationId,
      candidateId,
      appObj.fullName || '',
      cardType,
      committeeLevelLabel,
      appObj.state || '',
      appObj.district || '',
      appObj.mandal || '',
      appObj.village || '',
      approvalDate,
      now,
      note || 'Main Admin Approved & COD Issued',
      now
    );

    appObj.status = 'Approved';
    appObj.issuedCardNumber = cardNumber;
    appObj.codNumber = codNumber;
    appObj.cardStatus = 'Active';
    appObj.approvedAt = approvalDate;
    appObj.approvedBy = appObj.approvedBy || approverName;
    appObj.updatedAt = now;
    appObj.cardDownloadLink = cardDownloadLink;

    db.prepare('UPDATE applications SET status = ?, payload_json = ? WHERE application_id = ?').run(
      'Approved',
      JSON.stringify(appObj),
      appObj.applicationId
    );

    db.exec('COMMIT');
    return { codNumber, cardNumber, alreadyIssued: false };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback error
    }
    throw err;
  }
}

function backfillApprovedCodNumbers() {
  const approvedRows = db
    .prepare(`SELECT payload_json FROM applications WHERE status = 'Approved'`)
    .all() as Array<{ payload_json: string }>;

  let backfilledCount = 0;
  for (const r of approvedRows) {
    const appObj = JSON.parse(r.payload_json);
    const existingCod = db
      .prepare('SELECT cod_number, generation_status FROM cod_records WHERE application_id = ?')
      .get(appObj.applicationId) as { cod_number: string; generation_status: string } | undefined;

    if (!existingCod || existingCod.generation_status !== 'Generated' || !appObj.codNumber) {
      const link = appObj.cardDownloadLink || `/#kect-card-${appObj.applicationId}`;
      const issued = issueCodAndCardAtomic({
        appObj,
        approverName: appObj.approvedBy || 'Main Admin Backfill',
        cardDownloadLink: link,
        note: 'Automatic Startup Backfill for Approved Record'
      });

      if (appObj.type === 'committee' || appObj.type === 'skill_development') {
        const teamRow = db
          .prepare('SELECT payload_json FROM team_members WHERE application_id = ?')
          .get(appObj.applicationId) as { payload_json: string } | undefined;
        if (teamRow) {
          const teamData = JSON.parse(teamRow.payload_json);
          teamData.codNumber = issued.codNumber;
          teamData.cardNumber = issued.cardNumber;
          teamData.cardStatus = 'Active';
          db.prepare('UPDATE team_members SET payload_json = ? WHERE application_id = ?').run(
            JSON.stringify(teamData),
            appObj.applicationId
          );
        }
      }
      if (!issued.alreadyIssued) backfilledCount += 1;
    }
  }
  return backfilledCount;
}

function addAuditLog(actor: string, entry: string) {
  const ts = new Date().toISOString();
  db.prepare('INSERT INTO audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)').run(ts, actor, entry);
  return `${ts} [${actor}] - ${entry}`;
}

function addCentralAuditLog(actor: string, entry: string) {
  const ts = new Date().toISOString();
  securityDb.prepare('INSERT INTO central_audit_logs (timestamp, actor, entry) VALUES (?, ?, ?)').run(ts, actor, entry);
  return `${ts} [${actor}] - ${entry}`;
}

function addDualSecurityAuditLog(actor: string, entry: string): string {
  const line = addCentralAuditLog(actor, entry);
  try {
    addAuditLog(actor, entry);
  } catch {
    // ignore if Database 01 is temporarily unavailable during restore
  }
  return line;
}

interface AdminSessionRow {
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
  session_version?: number | null;
  created_at?: string;
  expires_at: string | null;
  last_seen_at: string | null;
}

function getAdminSession(req: express.Request): AdminSessionRow | null {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const row = securityDb
    .prepare(
      'SELECT token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, member_id, username, permissions_json, session_version, created_at, expires_at, last_seen_at FROM admin_sessions WHERE token = ?'
    )
    .get(token) as AdminSessionRow | undefined;
  if (!row) return null;

  const nowMs = Date.now();
  let expMs = row.expires_at ? new Date(row.expires_at).getTime() : NaN;
  if (!Number.isFinite(expMs) && row.created_at) {
    const ttlMins =
      row.role === 'main_admin' ? getMainAdminSessionTtlMinutes() : getRegionalSessionTtlMinutes();
    expMs = new Date(row.created_at).getTime() + ttlMins * 60 * 1000;
  }
  if (Number.isFinite(expMs) && expMs <= nowMs) {
    securityDb.prepare('DELETE FROM db_access_sessions WHERE admin_token = ?').run(token);
    securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    return null;
  }
  if (['state_admin', 'district_admin', 'mandal_admin', 'village_admin'].includes(row.role)) {
    if (!row.member_id) {
      securityDb.prepare('DELETE FROM db_access_sessions WHERE admin_token = ?').run(token);
      securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
      return null;
    }
    const acct = securityDb
      .prepare('SELECT is_active, status, session_version, permissions_json FROM regional_admin_accounts WHERE id = ?')
      .get(row.member_id) as
      | { is_active: number; status?: string; session_version?: number; permissions_json?: string | null }
      | undefined;
    const isBlockedOrInactive =
      !acct ||
      acct.is_active !== 1 ||
      (acct.status && acct.status !== 'active') ||
      Number(acct.session_version || 1) !== Number(row.session_version || 1);
    if (isBlockedOrInactive) {
      securityDb.prepare('DELETE FROM db_access_sessions WHERE admin_token = ?').run(token);
      securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
      return null;
    }
    if (acct.permissions_json) {
      row.permissions_json = acct.permissions_json;
    }
  }
  return row;
}

function parseSessionPermissions(row: AdminSessionRow | null) {
  if (!row?.permissions_json) return undefined;
  try {
    return JSON.parse(row.permissions_json);
  } catch {
    return undefined;
  }
}

function isWithinJurisdiction(
  session: AdminSessionRow,
  state: string,
  district: string,
  mandal: string,
  village?: string
): boolean {
  if (session.role === 'main_admin') return true;
  if (session.role === 'state_admin') {
    return (session.assigned_state || '').toLowerCase() === (state || '').toLowerCase();
  }
  if (session.role === 'district_admin') {
    return (
      (session.assigned_state || '').toLowerCase() === (state || '').toLowerCase() &&
      (session.assigned_district || '').toLowerCase() === (district || '').toLowerCase()
    );
  }
  if (session.role === 'mandal_admin') {
    return (
      (session.assigned_state || '').toLowerCase() === (state || '').toLowerCase() &&
      (session.assigned_district || '').toLowerCase() === (district || '').toLowerCase() &&
      (session.assigned_mandal || '').toLowerCase() === (mandal || '').toLowerCase()
    );
  }
  if (session.role === 'village_admin') {
    return (
      (session.assigned_state || '').toLowerCase() === (state || '').toLowerCase() &&
      (session.assigned_district || '').toLowerCase() === (district || '').toLowerCase() &&
      (!session.assigned_mandal ||
        (session.assigned_mandal || '').toLowerCase() === (mandal || '').toLowerCase()) &&
      (session.assigned_village || '').toLowerCase() === (village || '').toLowerCase()
    );
  }
  return false;
}

function getResendConfig(): { configured: boolean; apiKey: string; fromEmail: string } {
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();
  const fromEmail = String(process.env.EMAIL_FROM || '').trim() || 'KECT INDIA <noreply@kectindia.org>';
  return {
    configured: Boolean(apiKey),
    apiKey,
    fromEmail
  };
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{
  status: 'Dispatched' | 'Provider Config Required' | 'Failed';
  messageId?: string;
  detail: string;
}> {
  const recipient = String(params.to || '').trim();
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return {
      status: 'Failed',
      detail: 'Invalid or missing Email recipient address.'
    };
  }

  const { configured, apiKey, fromEmail } = getResendConfig();
  if (!configured) {
    return {
      status: 'Provider Config Required',
      detail: 'RESEND_API_KEY not configured in environment.'
    };
  }

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    const resend = new Resend(apiKey);
    const result = await Promise.race([
      resend.emails.send({
        from: fromEmail,
        to: [recipient],
        subject: params.subject,
        text: params.text
      }),
      new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => reject(new Error('Resend API request timed out after 15s.')), 15000);
      })
    ]);

    if (result.error) {
      const errStatus =
        'statusCode' in result.error && result.error.statusCode ? ` (HTTP ${result.error.statusCode})` : '';
      return {
        status: 'Failed',
        detail: `Resend API error${errStatus}: ${result.error.message || 'Unknown error'}`
      };
    }

    const messageId = result.data?.id;
    return {
      status: 'Dispatched',
      messageId,
      detail: messageId
        ? `Resend Email API accepted delivery (Message ID: ${messageId}).`
        : 'Resend Email API accepted delivery.'
    };
  } catch (err) {
    return {
      status: 'Failed',
      detail: err instanceof Error ? err.message : 'Email network error'
    };
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}

async function dispatchRealNotification(params: {
  applicationId: string;
  stage: string;
  channel: 'WhatsApp' | 'Email' | 'SMS';
  recipient: string;
  subject: string;
  messageBody: string;
  trackingLink: string;
}) {
  const id = `NTF-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();
  let status: 'Dispatched' | 'Provider Config Required' | 'Failed' = 'Provider Config Required';
  let providerResponse = '';

  if (!params.recipient) {
    status = 'Failed';
    providerResponse = `Missing ${params.channel} recipient contact address/number.`;
  } else if (params.channel === 'WhatsApp') {
    const token = String(process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
    const phoneId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
    const apiVersion = String(process.env.WHATSAPP_API_VERSION || 'v21.0').trim() || 'v21.0';
    if (token && phoneId) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const cleanPhone = params.recipient.replace(/[^0-9]/g, '');
        const e164 = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
        const resp = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: e164,
            type: 'text',
            text: { body: `${params.subject}\n${params.messageBody}\nTrack: ${params.trackingLink}` }
          }),
          signal: controller.signal
        });
        if (resp.ok) {
          status = 'Dispatched';
          providerResponse = `WhatsApp Business Cloud API (${apiVersion}) accepted message (HTTP ${resp.status}).`;
        } else {
          status = 'Failed';
          providerResponse = `WhatsApp API HTTP ${resp.status}: ${await resp.text()}`;
        }
      } catch (err) {
        status = 'Failed';
        providerResponse = err instanceof Error ? err.message : 'WhatsApp network error';
      } finally {
        clearTimeout(timeout);
      }
    } else {
      status = 'Provider Config Required';
      providerResponse = 'WHATSAPP_CLOUD_TOKEN / WHATSAPP_PHONE_NUMBER_ID not set in environment; queued with click-to-send fallback.';
    }
  } else if (params.channel === 'Email') {
    const emailResult = await sendResendEmail({
      to: params.recipient,
      subject: params.subject,
      text: `${params.messageBody}\n\nApplication / Download Link: ${params.trackingLink}`
    });
    status = emailResult.status;
    providerResponse =
      emailResult.status === 'Provider Config Required'
        ? 'RESEND_API_KEY not set in environment; queued for retry once email gateway credentials are configured.'
        : emailResult.detail;
  } else if (params.channel === 'SMS') {
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_FROM_NUMBER;
    if (twilioSid && twilioToken && twilioFrom) {
      try {
        const cleanPhone = params.recipient.replace(/[^0-9]/g, '');
        const e164 = cleanPhone.length === 10 ? `+91${cleanPhone}` : `+${cleanPhone}`;
        const form = new URLSearchParams({
          To: e164,
          From: twilioFrom,
          Body: `${params.subject}: ${params.messageBody} ${params.trackingLink}`
        });
        const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
          method: 'POST',
          headers: {
            Authorization: 'Basic ' + Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64'),
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: form.toString()
        });
        if (resp.ok) {
          status = 'Dispatched';
          providerResponse = 'Twilio SMS Gateway accepted message (HTTP ' + resp.status + ').';
        } else {
          status = 'Failed';
          providerResponse = `SMS API HTTP ${resp.status}: ${await resp.text()}`;
        }
      } catch (err) {
        status = 'Failed';
        providerResponse = err instanceof Error ? err.message : 'SMS network error';
      }
    } else {
      status = 'Provider Config Required';
      providerResponse = 'TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER not set in environment; queued for retry.';
    }
  }

  db.prepare(
    `INSERT INTO notifications (id, application_id, stage, channel, recipient, status, attempts, last_attempt_at, subject, message_body, tracking_link, provider_response)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.applicationId,
    params.stage,
    params.channel,
    params.recipient,
    status,
    now,
    params.subject,
    params.messageBody,
    params.trackingLink,
    providerResponse
  );

  return {
    id,
    applicationId: params.applicationId,
    stage: params.stage,
    channel: params.channel,
    recipient: params.recipient,
    status,
    attempts: 1,
    lastAttemptAt: now,
    subject: params.subject,
    messageBody: params.messageBody,
    trackingLink: params.trackingLink,
    providerResponse
  };
}

async function sendAllChannelNotifications(params: {
  applicationId: string;
  stage: string;
  fullName: string;
  whatsapp: string;
  email: string;
  mobile: string;
  subject: string;
  messageBody: string;
  trackingLink: string;
}) {
  return Promise.all([
    dispatchRealNotification({
      applicationId: params.applicationId,
      stage: params.stage,
      channel: 'WhatsApp',
      recipient: params.whatsapp || params.mobile,
      subject: params.subject,
      messageBody: params.messageBody,
      trackingLink: params.trackingLink
    }),
    dispatchRealNotification({
      applicationId: params.applicationId,
      stage: params.stage,
      channel: 'Email',
      recipient: params.email,
      subject: params.subject,
      messageBody: params.messageBody,
      trackingLink: params.trackingLink
    }),
    dispatchRealNotification({
      applicationId: params.applicationId,
      stage: params.stage,
      channel: 'SMS',
      recipient: params.mobile,
      subject: params.subject,
      messageBody: params.messageBody,
      trackingLink: params.trackingLink
    })
  ]);
}

const MAIN_ADMIN_AUTHORIZED_EMAIL = 'kotashalemraj@gmail.com';
const MAIN_ADMIN_DISPLAY_NAME = 'Main Admin – Sri Kota Narasimha Murthy';
const MAIN_ADMIN_TRUST_REG = '176/2008';

function hashSecretScrypt(secret: string, salt?: string): { hash: string; salt: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, useSalt, 64).toString('hex');
  return { hash: derived, salt: useSalt };
}

function verifySecretScrypt(secret: string, expectedHash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(secret, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(String(a || ''), 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(String(b || ''), 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function isHighEntropyBootstrapSecret(secret: string): boolean {
  if (typeof secret !== 'string' || secret.length < 32) return false;
  const upper = secret.toUpperCase();
  if (
    upper.includes('MY_BOOTSTRAP') ||
    upper.includes('CHANGE_ME') ||
    upper.includes('PLACEHOLDER') ||
    upper.includes('EXAMPLE') ||
    upper === '176/2008'
  ) {
    return false;
  }
  return new Set(secret.split('')).size >= 10;
}

interface MainAdminCredRow {
  id: string;
  email: string;
  display_name: string;
  password_hash: string | null;
  password_salt: string | null;
  password_algorithm?: string;
  recovery_secret_hash: string | null;
  recovery_secret_salt: string | null;
  initialized: number;
  must_change_password: number;
  failed_attempts: number;
  locked_until: string | null;
  password_updated_at: string | null;
  trust_reg_number: string;
  mfa_enabled?: number;
  mfa_secret?: string | null;
  mfa_pending_secret?: string | null;
  mfa_backup_hashes_json?: string | null;
  mfa_enabled_at?: string | null;
  created_at: string;
  updated_at: string;
}

ensureMainAdminSecuritySchema(securityDb);
const authRateLimiter = createAuthRateLimiter();

function ensureMainAdminCredentialsRow(): MainAdminCredRow {
  const now = new Date().toISOString();
  let row = securityDb
    .prepare('SELECT * FROM main_admin_credentials WHERE id = ?')
    .get('primary') as unknown as MainAdminCredRow | undefined;

  if (!row) {
    securityDb.prepare(
      `INSERT INTO main_admin_credentials
        (id, email, display_name, password_hash, password_salt, recovery_secret_hash, recovery_secret_salt, initialized, must_change_password, failed_attempts, locked_until, password_updated_at, trust_reg_number, created_at, updated_at)
       VALUES ('primary', ?, ?, NULL, NULL, NULL, NULL, 0, 0, 0, NULL, NULL, ?, ?, ?)`
    ).run(MAIN_ADMIN_AUTHORIZED_EMAIL, MAIN_ADMIN_DISPLAY_NAME, MAIN_ADMIN_TRUST_REG, now, now);

    row = securityDb
      .prepare('SELECT * FROM main_admin_credentials WHERE id = ?')
      .get('primary') as unknown as MainAdminCredRow;
  }

  if (!row.trust_reg_number || row.trust_reg_number !== MAIN_ADMIN_TRUST_REG) {
    securityDb.prepare('UPDATE main_admin_credentials SET trust_reg_number = ?, updated_at = ? WHERE id = ?').run(
      MAIN_ADMIN_TRUST_REG,
      now,
      'primary'
    );
    row.trust_reg_number = MAIN_ADMIN_TRUST_REG;
  }

  const envTempPass = (process.env.KECT_MAIN_ADMIN_TEMP_PASSWORD || '').trim();
  if (row.initialized === 0 && envTempPass.length >= 10) {
    const { hash, salt } = hashPasswordBcrypt(envTempPass);
    securityDb.prepare(
      `UPDATE main_admin_credentials
       SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt', initialized = 1, must_change_password = 1, password_updated_at = ?, updated_at = ?
       WHERE id = 'primary'`
    ).run(hash, salt, now, now);
    return securityDb
      .prepare('SELECT * FROM main_admin_credentials WHERE id = ?')
      .get('primary') as unknown as MainAdminCredRow;
  }
  return row;
}

function getMainAdminCreds(): MainAdminCredRow {
  return ensureMainAdminCredentialsRow();
}

function verifyMainAdminCredentials(
  emailInput: string,
  passwordInput: string
): {
  ok: boolean;
  status: number;
  code?: string;
  error?: string;
  row: MainAdminCredRow;
} {
  const row = getMainAdminCreds();
  if (row.initialized !== 1 || !row.password_hash) {
    return {
      ok: false,
      status: 409,
      code: 'MAIN_ADMIN_NOT_INITIALIZED',
      error: 'Main Admin password is not initialized yet. Authorized owner must complete First-Time Main Admin Setup.',
      row
    };
  }

  const nowMs = Date.now();
  if (row.locked_until) {
    const lockMs = new Date(row.locked_until).getTime();
    if (Number.isFinite(lockMs) && lockMs > nowMs) {
      const minsLeft = Math.max(1, Math.ceil((lockMs - nowMs) / 60000));
      return {
        ok: false,
        status: 429,
        code: 'MAIN_ADMIN_LOCKED',
        error: `Too many failed login attempts. Main Admin sign-in is temporarily locked for ${minsLeft} minute(s).`,
        row
      };
    }
  }

  const cleanEmail = String(emailInput || '').trim().toLowerCase();
  const cleanPass = typeof passwordInput === 'string' ? passwordInput : '';

  const emailMatches = cleanEmail === row.email.toLowerCase();
  const secretCheck =
    cleanPass.length > 0
      ? verifySecretFlexible(cleanPass, row.password_hash, row.password_salt)
      : { valid: false, needsRehashToBcrypt: false };

  if (!emailMatches || !secretCheck.valid) {
    const nextAttempts = (row.failed_attempts || 0) + 1;
    const lockedUntil = nextAttempts >= 5 ? new Date(nowMs + 15 * 60 * 1000).toISOString() : null;
    securityDb.prepare(
      'UPDATE main_admin_credentials SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?'
    ).run(nextAttempts, lockedUntil, new Date().toISOString(), 'primary');
    addDualSecurityAuditLog('SECURITY', `FAILED MAIN ADMIN LOGIN ATTEMPT (${cleanEmail || 'missing-email'}, attempt ${nextAttempts})`);
    return {
      ok: false,
      status: lockedUntil ? 429 : 401,
      code: lockedUntil ? 'MAIN_ADMIN_LOCKED' : 'INVALID_CREDENTIALS',
      error: lockedUntil
        ? 'Too many failed attempts. Main Admin login locked for 15 minutes.'
        : 'Invalid Main Admin email or password.',
      row
    };
  }

  const nowIso = new Date().toISOString();
  if (secretCheck.needsRehashToBcrypt) {
    const upgraded = hashPasswordBcrypt(cleanPass);
    securityDb.prepare(
      `UPDATE main_admin_credentials
       SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt', failed_attempts = 0, locked_until = NULL, updated_at = ?
       WHERE id = ?`
    ).run(upgraded.hash, upgraded.salt, nowIso, 'primary');
  } else {
    securityDb.prepare(
      'UPDATE main_admin_credentials SET failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?'
    ).run(nowIso, 'primary');
  }

  return { ok: true, status: 200, row: getMainAdminCreds() };
}

ensureMainAdminCredentialsRow();

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(
    express.json({
      limit: '28mb',
      verify: (req, _res, buf) => {
        (req as any).rawBody = buf;
      }
    })
  );

  // Baseline HTTP security headers (iframe-compatible CSP for AI Studio Preview & Capacitor WebView)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=(self)');
    res.setHeader(
      'Content-Security-Policy',
      "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.usercontent.goog https://*.run.app https://localhost capacitor://localhost"
    );
    if (req.secure || String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Hosting Nginx (`proxy_intercept_errors on; error_page 403 = /forbidden.html`) replaces
  // any HTTP 403 response body from Express with a generic HTML 403 page.
  // For Admin Panel API routes, translate outgoing 403 JSON responses to HTTP 422 while preserving
  // `httpStatus: 403` in the JSON payload and `X-Authorization-Status: 403` header so clients
  // always receive structured JSON errors without triggering 401 session-clear logouts.
  const ADMIN_PANEL_API_PREFIXES = [
    '/api/kect/admin',
    '/api/kect/db',
    '/api/kect/public-chat/admin',
    '/api/kect/applications',
    '/api/kect/state-records',
    '/api/kect/geo',
    '/api/kect/reports',
    '/api/security-alerts',
    '/api/gallery/admin',
    '/api/whatsapp/admin',
    '/api/regional-portal',
    '/api/import-export-company',
    '/api/circle-governance',
    '/api/tech-wing/admin',
    '/api/admin/backups',
    '/api/kota-group/db02'
  ];

  app.use(ADMIN_PANEL_API_PREFIXES, (_req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = ((body?: any) => {
      if (res.statusCode === 403 && !res.headersSent) {
        res.statusCode = 422;
        res.setHeader('X-Authorization-Status', '403');
        if (body && typeof body === 'object' && !Array.isArray(body)) {
          body = {
            ...body,
            code: body.code || 'FORBIDDEN',
            httpStatus: 403
          };
        }
      }
      return originalJson(body);
    }) as typeof res.json;

    const originalSendStatus = res.sendStatus.bind(res);
    res.sendStatus = ((code: number) => {
      if (code === 403 && !res.headersSent) {
        res.statusCode = 422;
        res.setHeader('X-Authorization-Status', '403');
        return originalJson({
          error: 'Forbidden: Insufficient permissions for this Admin Panel operation.',
          code: 'FORBIDDEN',
          httpStatus: 403
        });
      }
      return originalSendStatus(code);
    }) as typeof res.sendStatus;

    next();
  });

  const securityAlerts = registerMainAdminSecurityAlertSystem(app, {
    db: securityDb,
    getAdminSession,
    getMainAdminEmail: () => MAIN_ADMIN_AUTHORIZED_EMAIL,
    addAuditLog: addDualSecurityAuditLog
  });

  registerMainAdminAuthExtensions(
    app,
    {
      db: securityDb,
      getAdminSession,
      getMainAdminEmail: () => MAIN_ADMIN_AUTHORIZED_EMAIL,
      getMainAdminDisplayName: () => MAIN_ADMIN_DISPLAY_NAME,
      getMainAdminTrustReg: () => MAIN_ADMIN_TRUST_REG,
      addAuditLog: addDualSecurityAuditLog,
      securityAlerts
    },
    authRateLimiter
  );

  // Allowlisted CORS for Capacitor Android APK (`https://localhost`) on Main Admin auth routes
  app.use(
    [
      '/api/kect/admin/main-status',
      '/api/kect/admin/main-initialize',
      '/api/kect/admin/login',
      '/api/kect/admin/login/mfa-verify',
      '/api/kect/admin/session',
      '/api/kect/admin/logout',
      '/api/kect/admin/logout-all',
      '/api/kect/admin/main-change-password',
      '/api/kect/admin/main-forgot/*',
      '/api/kect/admin/mfa/*'
    ],
    (req, res, next) => {
      const origin = (req.headers.origin || '').trim();
      const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
      const allowed =
        origin === 'https://localhost' ||
        origin === 'http://localhost' ||
        origin === 'capacitor://localhost' ||
        origin === 'http://localhost:3000' ||
        origin === 'https://localhost:3000' ||
        Boolean(appUrl && origin === appUrl);
      if (origin && allowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Main-Admin-Bootstrap-Token');
      }
      if (req.method === 'OPTIONS') {
        return res.status(204).end();
      }
      return next();
    }
  );

  // =========================================================================
  // KECT INDIA AUTHENTICATION (Main Admin bcrypt Auth + MFA + Sub-Roles)
  // =========================================================================
  app.get('/api/kect/admin/main-status', (req, res) => {
    const session = getAdminSession(req);
    const isMainAdmin = Boolean(session && session.role === 'main_admin');
    const health = verifyDatabaseAuthHealth(securityDb);

    if (!isMainAdmin) {
      return res.json({
        role: 'main_admin',
        displayLabel: 'Super Main Admin',
        backendVerified: health.backendVerified,
        databaseVerified: health.databaseVerified,
        rateLimitingActive: true,
        sessionTtlMinutes: getMainAdminSessionTtlMinutes(),
        legacyPinDisabled: true,
        setupOpen: false,
        redacted: true
      });
    }

    const row = getMainAdminCreds();
    const resendCfg = getResendConfig();
    const lockActive =
      Boolean(row.locked_until) && new Date(row.locked_until as string).getTime() > Date.now();
    return res.json({
      accountId: row.id || 'primary',
      role: 'main_admin',
      displayLabel: 'Super Main Admin',
      initialized: row.initialized === 1,
      backendVerified: health.backendVerified,
      databaseVerified: health.databaseVerified,
      passwordAlgorithm: 'bcrypt-12',
      mfaSupported: true,
      mfaEnabled: row.mfa_enabled === 1,
      rateLimitingActive: true,
      sessionTtlMinutes: getMainAdminSessionTtlMinutes(),
      legacyPinDisabled: true,
      mustChangePassword: row.must_change_password === 1,
      hasRecoveryKey: Boolean(row.recovery_secret_hash),
      emailGatewayConfigured: resendCfg.configured,
      emailGatewayProvider: 'Resend',
      emailGatewayState: resendCfg.configured ? 'Configured' : 'Pending',
      emailGatewayStatusMessage: resendCfg.configured
        ? 'Resend Email API configured for Main Admin OTP recovery & notifications.'
        : 'Resend Email API Pending — RESEND_API_KEY is not configured in the server environment.',
      lockedUntil: lockActive ? row.locked_until : null,
      passwordUpdatedAt: row.password_updated_at || null,
      setupOpen: false,
      redacted: false
    });
  });

  app.get('/api/admin/environment-status', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required.' });
    }
    if (session.role !== 'main_admin') {
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        sourceIp: securityAlerts.getClientIp(req),
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `Non-Main Admin role (${session.role}) attempted to inspect backend environment readiness.`
      });
      return res.status(403).json({ error: 'Forbidden: Super Main Admin access required.' });
    }

    const resendCfg = getResendConfig();
    const emailFromSet = Boolean(String(process.env.EMAIL_FROM || '').trim());
    const waTokenSet = Boolean(String(process.env.WHATSAPP_CLOUD_TOKEN || '').trim());
    const waPhoneIdSet = Boolean(String(process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim());
    const waAppSecretSet = Boolean(String(process.env.WHATSAPP_APP_SECRET || '').trim());
    const waVerifyTokenSet = Boolean(String(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim());
    const waApiVersion = String(process.env.WHATSAPP_API_VERSION || 'v21.0').trim() || 'v21.0';
    const waMissing: string[] = [];
    if (!waTokenSet) waMissing.push('WHATSAPP_CLOUD_TOKEN');
    if (!waPhoneIdSet) waMissing.push('WHATSAPP_PHONE_NUMBER_ID');
    if (!waAppSecretSet) waMissing.push('WHATSAPP_APP_SECRET');
    if (!waVerifyTokenSet) waMissing.push('WHATSAPP_WEBHOOK_VERIFY_TOKEN');

    const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || 'fk1xrlm7').trim() || 'fk1xrlm7';
    const cloudKeySet = Boolean(
      String(process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_CLOUD_KEY || '').trim()
    );
    const cloudSecretSet = Boolean(String(process.env.CLOUDINARY_API_SECRET || '').trim());
    const cloudMissing: string[] = [];
    if (!cloudKeySet) cloudMissing.push('CLOUDINARY_API_KEY');
    if (!cloudSecretSet) cloudMissing.push('CLOUDINARY_API_SECRET');

    const twilioSidSet = Boolean(String(process.env.TWILIO_ACCOUNT_SID || '').trim());
    const twilioTokenSet = Boolean(String(process.env.TWILIO_AUTH_TOKEN || '').trim());
    const twilioFromSet = Boolean(String(process.env.TWILIO_FROM_NUMBER || '').trim());
    const twilioMissing: string[] = [];
    if (!twilioSidSet) twilioMissing.push('TWILIO_ACCOUNT_SID');
    if (!twilioTokenSet) twilioMissing.push('TWILIO_AUTH_TOKEN');
    if (!twilioFromSet) twilioMissing.push('TWILIO_FROM_NUMBER');

    return res.json({
      checkedAt: new Date().toISOString(),
      resend: {
        provider: 'Resend Email API',
        configured: resendCfg.configured,
        status: resendCfg.configured ? 'Configured' : 'Pending',
        emailFromConfigured: emailFromSet,
        emailFromPreview: resendCfg.fromEmail,
        missingEnvVars: resendCfg.configured ? [] : ['RESEND_API_KEY'],
        statusMessage: resendCfg.configured
          ? `Resend Email Gateway configured (${resendCfg.fromEmail}).`
          : 'Pending Environment Configuration: RESEND_API_KEY is not set on backend server. Email OTP & email dispatch wait in Pending/Queue mode without losing audit logs.'
      },
      whatsapp: {
        provider: 'Meta WhatsApp Business Cloud API',
        configured: waTokenSet && waPhoneIdSet,
        webhookSecured: waAppSecretSet,
        status: waTokenSet && waPhoneIdSet ? 'Configured' : 'Pending',
        apiVersion: waApiVersion,
        missingEnvVars: waMissing
      },
      cloudinary: {
        provider: 'Cloudinary Media Storage',
        cloudName,
        configured: cloudKeySet && cloudSecretSet,
        status: cloudKeySet && cloudSecretSet ? 'Configured' : 'Pending Signed Upload',
        missingEnvVars: cloudMissing
      },
      sms: {
        provider: 'Twilio SMS Gateway',
        configured: twilioSidSet && twilioTokenSet && twilioFromSet,
        status: twilioSidSet && twilioTokenSet && twilioFromSet ? 'Configured' : 'Pending',
        missingEnvVars: twilioMissing
      }
    });
  });

  app.post('/api/kect/admin/main-init/request-otp', async (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const caller = getAdminSession(req);
    if (caller && caller.role !== 'main_admin') {
      addAuditLog(caller.display_name, `BLOCKED MAIN ADMIN INIT OTP REQUEST by ${caller.role}`);
      return res.status(403).json({
        error: 'Forbidden: Only the authorized Main Admin owner can initiate setup verification.'
      });
    }

    const maintenanceGateOpen =
      String(process.env.ALLOW_MAIN_ADMIN_WEB_INIT || '').trim().toLowerCase() === 'true';
    const envBootstrapSecret = String(process.env.MAIN_ADMIN_BOOTSTRAP_TOKEN || '').trim();
    if (!maintenanceGateOpen || !isHighEntropyBootstrapSecret(envBootstrapSecret)) {
      return res.status(403).json({
        error: 'Main Admin web initialization is disabled. Maintenance authorization gate and server bootstrap secret are required.',
        code: 'MAIN_ADMIN_INIT_DISABLED'
      });
    }

    const limit = authRateLimiter.checkAndRecord(`main_init_otp:${clientIp}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many setup verification requests. Wait ${limit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED'
      });
    }

    const headerBootstrap = req.headers['x-main-admin-bootstrap-token'];
    const providedBootstrapToken = String(
      (Array.isArray(headerBootstrap) ? headerBootstrap[0] : headerBootstrap) ||
        req.body?.bootstrapToken ||
        ''
    ).trim();
    if (!providedBootstrapToken || !timingSafeEqualStrings(providedBootstrapToken, envBootstrapSecret)) {
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_init',
        identifier: String(req.body?.email || 'unknown').trim().toLowerCase() || 'unknown',
        sourceIp: clientIp,
        userAgent,
        reason: 'Invalid or missing MAIN_ADMIN_BOOTSTRAP_TOKEN on main-init/request-otp',
        unauthorizedTarget: true
      });
      return res.status(403).json({
        error: 'Forbidden: Valid server bootstrap token required.',
        code: 'INVALID_BOOTSTRAP_TOKEN'
      });
    }

    const row = getMainAdminCreds();
    if (row.initialized === 1) {
      return res.status(409).json({ error: 'Main Admin credentials are already initialized.' });
    }

    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!cleanEmail || !timingSafeEqualStrings(cleanEmail, row.email.toLowerCase())) {
      return res.status(403).json({
        error: 'Unauthorized email. Verification is restricted to the authorized Main Admin owner email.'
      });
    }

    if (!getResendConfig().configured) {
      return res.status(503).json({
        sent: false,
        emailGatewayConfigured: false,
        error: 'Email OTP gateway is not configured in server environment.'
      });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const challengeId = `MA-INIT-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const { hash: otpHash, salt: otpSalt } = hashPasswordBcrypt(otp, 10);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    securityDb.prepare(
      `INSERT INTO main_admin_recovery_challenges (challenge_id, email, otp_hash, otp_salt, reset_token, expires_at, used, failed_attempts, created_at)
       VALUES (?, ?, ?, ?, NULL, ?, 0, 0, ?)`
    ).run(challengeId, row.email, otpHash, otpSalt, expiresAt, now);

    const emailResult = await sendResendEmail({
      to: row.email,
      subject: 'KECT INDIA Main Admin First-Time Initialization Code',
      text: `Your KECT INDIA Main Admin initialization verification code is ${otp}. This code expires in 10 minutes. Do not share it.`
    });
    const delivered = emailResult.status === 'Dispatched';
    addAuditLog('SECURITY', `MAIN ADMIN INIT OTP DISPATCHED (${delivered ? 'Dispatched' : emailResult.status})`);
    return res.json({
      sent: delivered,
      challengeId,
      expiresAt
    });
  });

  app.post('/api/kect/admin/main-initialize', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const caller = getAdminSession(req);
    if (caller && caller.role !== 'main_admin') {
      addAuditLog(caller.display_name, `BLOCKED MAIN ADMIN INIT ATTEMPT by ${caller.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${caller.role}:${caller.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Main-Admin role (${caller.role}) attempted Main Admin initialization.`
      });
      return res.status(403).json({
        error: 'Forbidden: Only the authorized Main Admin owner can initialize Main Admin credentials.'
      });
    }

    // Fail closed unless BOTH explicit maintenance authorization gate AND high-entropy server bootstrap secret are present
    const maintenanceGateOpen =
      String(process.env.ALLOW_MAIN_ADMIN_WEB_INIT || '').trim().toLowerCase() === 'true';
    const envBootstrapSecret = String(process.env.MAIN_ADMIN_BOOTSTRAP_TOKEN || '').trim();
    const hasValidEnvBootstrapSecret = isHighEntropyBootstrapSecret(envBootstrapSecret);

    if (!maintenanceGateOpen || !hasValidEnvBootstrapSecret) {
      addAuditLog(
        'SECURITY',
        `BLOCKED MAIN ADMIN INIT (FAIL-CLOSED): maintenanceGate=${maintenanceGateOpen}, bootstrapSecretConfigured=${hasValidEnvBootstrapSecret}`
      );
      void securityAlerts.recordAndAlert({
        eventType: 'UNAUTHORIZED_LOGIN_ATTEMPT',
        severity: 'CRITICAL',
        targetAccount: 'main_admin:primary',
        sourceIp: clientIp,
        userAgent,
        summary: 'Blocked /api/kect/admin/main-initialize while maintenance gate or high-entropy bootstrap secret is missing/disabled.'
      });
      return res.status(403).json({
        error: 'Main Admin web initialization is disabled. Maintenance authorization gate and server bootstrap secret are required.',
        code: 'MAIN_ADMIN_INIT_DISABLED'
      });
    }

    const limit = authRateLimiter.checkAndRecord(`main_init:${clientIp}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many setup requests. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMITED',
        retryAfterSeconds: limit.retryAfterSeconds
      });
    }

    // Verify caller-supplied bootstrap token in constant time
    const headerBootstrap = req.headers['x-main-admin-bootstrap-token'];
    const providedBootstrapToken = String(
      (Array.isArray(headerBootstrap) ? headerBootstrap[0] : headerBootstrap) ||
        req.body?.bootstrapToken ||
        ''
    ).trim();
    if (!providedBootstrapToken || !timingSafeEqualStrings(providedBootstrapToken, envBootstrapSecret)) {
      addAuditLog('SECURITY', 'BLOCKED MAIN ADMIN INIT: Invalid or missing bootstrap secret');
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_init',
        identifier: String(req.body?.email || 'unknown').trim().toLowerCase() || 'unknown',
        sourceIp: clientIp,
        userAgent,
        reason: 'Invalid or missing bootstrap token during Main Admin initialization',
        unauthorizedTarget: true
      });
      return res.status(403).json({
        error: 'Forbidden: Valid server bootstrap token is required for Main Admin initialization.',
        code: 'INVALID_BOOTSTRAP_TOKEN'
      });
    }

    const row = getMainAdminCreds();
    if (row.initialized === 1) {
      return res.status(409).json({
        error: 'Main Admin credentials are already initialized. Sign in or use Verified Forgot Password Recovery.'
      });
    }

    // Note: Public Trust Registration Number (e.g. 176/2008) is strictly public metadata
    // and is NEVER treated as owner authentication here.
    const {
      email,
      newPassword,
      confirmPassword,
      recoverySecret,
      ownerVerificationSecret,
      challengeId,
      otp
    } = req.body || {};

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !timingSafeEqualStrings(cleanEmail, row.email.toLowerCase())) {
      addAuditLog('SECURITY', `BLOCKED MAIN ADMIN INIT: Unauthorized email (${cleanEmail || 'empty'})`);
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_init',
        identifier: cleanEmail || 'empty-email',
        sourceIp: clientIp,
        userAgent,
        reason: 'Unauthorized email attempted Main Admin initialization',
        unauthorizedTarget: true
      });
      return res.status(403).json({
        error: 'Unauthorized email. First-time initialization is restricted to the authorized Main Admin owner.'
      });
    }

    // Require strong out-of-band owner verification (Resend Email OTP and/or MAIN_ADMIN_OWNER_VERIFICATION_SECRET)
    const envOwnerSecret = String(process.env.MAIN_ADMIN_OWNER_VERIFICATION_SECRET || '').trim();
    const resendConfigured = getResendConfig().configured;
    if (!resendConfigured && envOwnerSecret.length < 16) {
      addAuditLog('SECURITY', 'BLOCKED MAIN ADMIN INIT (FAIL-CLOSED): No out-of-band owner verification channel configured');
      return res.status(403).json({
        error: 'Owner verification channel unavailable: configure Email OTP or MAIN_ADMIN_OWNER_VERIFICATION_SECRET before initializing.',
        code: 'OWNER_VERIFICATION_UNCONFIGURED'
      });
    }

    let ownerVerified = false;
    let usedChallengeId: string | null = null;
    if (envOwnerSecret.length >= 16) {
      const providedOwnerSecret = String(ownerVerificationSecret || '').trim();
      if (providedOwnerSecret && timingSafeEqualStrings(providedOwnerSecret, envOwnerSecret)) {
        ownerVerified = true;
      }
    }
    if (!ownerVerified && resendConfigured && challengeId && otp) {
      const cleanChallengeId = String(challengeId).trim();
      if (cleanChallengeId.startsWith('MA-INIT-')) {
        const ch = securityDb
          .prepare('SELECT * FROM main_admin_recovery_challenges WHERE challenge_id = ?')
          .get(cleanChallengeId) as
          | { challenge_id: string; email: string; otp_hash: string | null; otp_salt: string | null; expires_at: string; used: number }
          | undefined;
        if (
          ch &&
          ch.used === 0 &&
          timingSafeEqualStrings(ch.email.toLowerCase(), row.email.toLowerCase()) &&
          new Date(ch.expires_at).getTime() > Date.now() &&
          ch.otp_hash &&
          verifySecretFlexible(String(otp).trim(), ch.otp_hash, ch.otp_salt).valid
        ) {
          ownerVerified = true;
          usedChallengeId = ch.challenge_id;
        }
      }
    }

    if (!ownerVerified) {
      addAuditLog('SECURITY', 'BLOCKED MAIN ADMIN INIT: Owner verification failed');
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_init',
        identifier: cleanEmail,
        sourceIp: clientIp,
        userAgent,
        reason: 'Owner verification failed during Main Admin initialization',
        unauthorizedTarget: true
      });
      return res.status(403).json({
        error: 'Owner verification failed: supply a valid owner verification secret or Email OTP code.',
        code: 'OWNER_VERIFICATION_FAILED'
      });
    }

    const pwd = typeof newPassword === 'string' ? newPassword : '';
    const conf = typeof confirmPassword === 'string' ? confirmPassword : '';
    const rec = typeof recoverySecret === 'string' ? recoverySecret.trim() : '';

    const pwdValidation = validateStrongPassword(pwd);
    if (!pwdValidation.valid) {
      return res.status(400).json({ error: pwdValidation.error });
    }
    if (pwd !== conf) {
      return res.status(400).json({ error: 'New Password and Confirm Password do not match.' });
    }
    if (rec.length < 8) {
      return res.status(400).json({ error: 'Master Recovery Key must be at least 8 characters long.' });
    }

    if (usedChallengeId) {
      securityDb.prepare('UPDATE main_admin_recovery_challenges SET used = 1 WHERE challenge_id = ?').run(usedChallengeId);
    }

    const now = new Date().toISOString();
    const { hash: passHash, salt: passSalt } = hashPasswordBcrypt(pwd);
    const { hash: recHash, salt: recSalt } = hashPasswordBcrypt(rec);

    securityDb.prepare(
      `UPDATE main_admin_credentials
       SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt',
           recovery_secret_hash = ?, recovery_secret_salt = ?,
           initialized = 1, must_change_password = 0, failed_attempts = 0, locked_until = NULL,
           password_updated_at = ?, updated_at = ?
       WHERE id = 'primary'`
    ).run(passHash, passSalt, recHash, recSalt, now, now);

    securityDb.prepare(`DELETE FROM admin_sessions WHERE role = 'main_admin'`).run();
    const token = crypto.randomBytes(32).toString('hex');
    const ttlMinutes = getMainAdminSessionTtlMinutes();
    const expiresAt = computeSessionExpiryIso(ttlMinutes);
    securityDb.prepare(
      `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at)
       VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
    ).run(token, row.display_name, row.email, now, expiresAt, now);

    addDualSecurityAuditLog(row.display_name, 'MAIN ADMIN ACCOUNT INITIALIZED SECURELY BY AUTHORIZED OWNER (bcrypt-12)');

    return res.status(201).json({
      initialized: true,
      token,
      role: 'main_admin',
      displayName: row.display_name,
      email: row.email,
      mustChangePassword: false,
      mfaEnabled: false,
      authenticatedAt: now,
      expiresAt,
      sessionTtlMinutes: ttlMinutes
    });
  });

  app.post('/api/kect/admin/login', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const {
      email,
      username,
      password,
      pin,
      role = 'main_admin',
      assignedState,
      assignedDistrict,
      assignedMandal,
      assignedVillage
    } = req.body || {};

    if (!['main_admin', 'state_admin', 'district_admin', 'mandal_admin', 'village_admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid admin role specified.' });
    }

    const loginLimit = authRateLimiter.checkAndRecord(`login:${clientIp}:${String(role || 'main_admin')}`, 10, 15 * 60 * 1000);
    if (!loginLimit.allowed) {
      res.setHeader('Retry-After', String(loginLimit.retryAfterSeconds));
      void securityAlerts.recordAndAlert({
        eventType: 'REPEATED_FAILED_LOGIN',
        severity: 'HIGH',
        targetAccount: `${role}:${String(email || 'unknown').trim() || clientIp}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Rate limit exceeded on admin login (${role}) from IP ${clientIp}.`
      });
      return res.status(429).json({
        error: `Too many login attempts from this network. Please wait ${loginLimit.retryAfterSeconds} seconds before retrying.`,
        code: 'RATE_LIMITED',
        retryAfterSeconds: loginLimit.retryAfterSeconds
      });
    }

    if (role === 'main_admin') {
      const existingCaller = getAdminSession(req);
      if (existingCaller && existingCaller.role !== 'main_admin') {
        addAuditLog(existingCaller.display_name, `BLOCKED MAIN ADMIN LOGIN by ${existingCaller.role}`);
        void securityAlerts.recordAndAlert({
          eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
          severity: 'HIGH',
          targetAccount: `${existingCaller.role}:${existingCaller.display_name}`,
          sourceIp: clientIp,
          userAgent,
          summary: `Non-Main-Admin role (${existingCaller.role}) attempted to escalate to Main Admin login.`
        });
        return res.status(403).json({
          error: 'Forbidden: State Admins, District Admins, and members cannot assume Main Admin privileges.'
        });
      }

      const verification = verifyMainAdminCredentials(String(email || ''), String(password || ''));
      if (!verification.ok) {
        if (verification.code === 'MAIN_ADMIN_LOCKED') {
          void securityAlerts.recordAndAlert({
            eventType: 'ACCOUNT_LOCKOUT',
            severity: 'CRITICAL',
            targetAccount: `main_admin:${String(email || 'missing-email').trim() || 'missing-email'}`,
            sourceIp: clientIp,
            userAgent,
            summary: verification.error || 'Main Admin login temporarily locked due to repeated failures.',
            attemptCount: Math.max(5, Number(verification.row.failed_attempts || 5)),
            cooldownKey: `LOCKOUT:${clientIp}`
          });
        } else {
          void securityAlerts.trackAuthFailure({
            scope: 'main_admin',
            identifier: String(email || '').trim() || 'empty-email',
            sourceIp: clientIp,
            userAgent,
            reason: verification.error || 'Invalid Main Admin credentials',
            unauthorizedTarget: true
          });
        }
        return res.status(verification.status).json({
          error: verification.error,
          code: verification.code
        });
      }

      const row = verification.row;
      if (row.mfa_enabled === 1 && row.mfa_secret) {
        const challengeId = `MA-MFA-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
        const challengeToken = crypto.randomBytes(24).toString('hex');
        const now = new Date().toISOString();
        const challengeExpiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
        securityDb.prepare(
          `INSERT INTO main_admin_mfa_challenges (challenge_id, email, challenge_token, attempts, expires_at, used, created_at)
           VALUES (?, ?, ?, 0, ?, 0, ?)`
        ).run(challengeId, row.email, challengeToken, challengeExpiresAt, now);

        addDualSecurityAuditLog(row.display_name, 'Main Admin password verified — awaiting Authenticator MFA code');
        return res.json({
          mfaRequired: true,
          mfaMethod: 'totp',
          challengeToken,
          expiresAt: challengeExpiresAt,
          role: 'main_admin',
          displayName: row.display_name,
          email: row.email
        });
      }

      void securityAlerts.trackAuthSuccess({
        scope: 'main_admin_portal',
        role: 'main_admin',
        identifier: row.email,
        sourceIp: clientIp,
        userAgent
      });
      const token = crypto.randomBytes(32).toString('hex');
      const now = new Date().toISOString();
      const ttlMinutes = getMainAdminSessionTtlMinutes();
      const expiresAt = computeSessionExpiryIso(ttlMinutes);
      securityDb.prepare(
        `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at)
         VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
      ).run(token, row.display_name, row.email, now, expiresAt, now);

      addDualSecurityAuditLog(row.display_name, 'Authenticated session started (main_admin)');

      return res.json({
        token,
        role: 'main_admin',
        displayName: row.display_name,
        email: row.email,
        mustChangePassword: row.must_change_password === 1,
        mfaEnabled: false,
        authenticatedAt: now,
        expiresAt,
        sessionTtlMinutes: ttlMinutes
      });
    }

    // Phase 2 Stage 2: Legacy static PINs retired — authenticate strictly via per-account salted credentials in regional_admin_accounts
    const cleanPin = typeof pin === 'string' ? pin.trim() : '';
    const cleanUsername = String(username || '').trim().toLowerCase();
    const cleanRegPassword = typeof password === 'string' ? password : '';

    if (cleanPin && !cleanUsername) {
      void securityAlerts.trackAuthFailure({
        scope: String(role || 'regional_admin'),
        identifier: [assignedState, assignedDistrict, assignedMandal, assignedVillage].filter(Boolean).join(' / ') || 'legacy-pin-attempt',
        sourceIp: clientIp,
        userAgent,
        reason: `Retired legacy static regional PIN login attempted for role ${role}`,
        unauthorizedTarget: true
      });
      return res.status(401).json({
        error: 'Legacy static regional PIN authentication has been retired. Use your Super-Main-Admin-issued regional username and password.',
        code: 'LEGACY_PIN_RETIRED'
      });
    }

    if (!cleanUsername || !cleanRegPassword) {
      void securityAlerts.trackAuthFailure({
        scope: String(role || 'regional_admin'),
        identifier: cleanUsername || 'missing-username',
        sourceIp: clientIp,
        userAgent,
        reason: `Missing regional username or password for role ${role}`
      });
      return res.status(401).json({
        error: 'Issued regional Admin username and password are required. Static PINs are retired.'
      });
    }

    const account = securityDb
      .prepare('SELECT * FROM regional_admin_accounts WHERE LOWER(username) = ?')
      .get(cleanUsername) as Record<string, any> | undefined;

    if (!account || account.role !== role) {
      void securityAlerts.trackAuthFailure({
        scope: String(role),
        identifier: cleanUsername,
        sourceIp: clientIp,
        userAgent,
        reason: `Invalid regional username or role mismatch (${role})`
      });
      return res.status(401).json({
        error: 'Invalid regional Admin username, role, or password.'
      });
    }

    if (account.status === 'blocked') {
      void securityAlerts.trackAuthFailure({
        scope: String(role),
        identifier: cleanUsername,
        sourceIp: clientIp,
        userAgent,
        reason: `Blocked regional admin account attempted sign-in (${cleanUsername})`
      });
      return res.status(403).json({
        error: 'This regional Admin account has been BLOCKED by the Super Main Admin.',
        code: 'ACCOUNT_BLOCKED'
      });
    }

    if (account.is_active !== 1 || (account.status && account.status !== 'active')) {
      void securityAlerts.trackAuthFailure({
        scope: String(role),
        identifier: cleanUsername,
        sourceIp: clientIp,
        userAgent,
        reason: `Disabled regional admin account attempted sign-in (${cleanUsername})`
      });
      return res.status(403).json({
        error: 'This regional Admin account is deactivated. Contact the Super Main Admin.',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    const nowMs = Date.now();
    if (account.locked_until) {
      const lockMs = new Date(account.locked_until).getTime();
      if (Number.isFinite(lockMs) && lockMs > nowMs) {
        const minsLeft = Math.max(1, Math.ceil((lockMs - nowMs) / 60000));
        return res.status(429).json({
          error: `Too many failed attempts on this regional account. Locked for ${minsLeft} minute(s). Super Main Admin login remains unaffected.`,
          code: 'REGIONAL_ACCOUNT_LOCKED'
        });
      }
    }

    const reqState = String(assignedState || '').trim();
    const reqDistrict = String(assignedDistrict || '').trim();
    const reqMandal = String(assignedMandal || '').trim();
    const reqVillage = String(assignedVillage || '').trim();
    const scopeMismatch =
      (reqState && reqState.toLowerCase() !== String(account.assigned_state || '').toLowerCase()) ||
      (reqDistrict && reqDistrict.toLowerCase() !== String(account.assigned_district || '').toLowerCase()) ||
      (reqMandal && reqMandal.toLowerCase() !== String(account.assigned_mandal || '').toLowerCase()) ||
      (reqVillage && reqVillage.toLowerCase() !== String(account.assigned_village || '').toLowerCase());

    if (scopeMismatch) {
      void securityAlerts.trackAuthFailure({
        scope: String(role),
        identifier: cleanUsername,
        sourceIp: clientIp,
        userAgent,
        reason: `Jurisdiction mismatch for regional account ${cleanUsername}`,
        unauthorizedTarget: true
      });
      return res.status(401).json({
        error: 'Assigned geographical jurisdiction does not match this regional account.'
      });
    }

    if (!verifySecretScrypt(cleanRegPassword, account.password_hash, account.password_salt)) {
      const nextAttempts = Number(account.failed_attempts || 0) + 1;
      const lockedUntil = nextAttempts >= 5 ? new Date(nowMs + 15 * 60 * 1000).toISOString() : null;
      securityDb
        .prepare('UPDATE regional_admin_accounts SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?')
        .run(nextAttempts, lockedUntil, new Date().toISOString(), account.id);

      void securityAlerts.trackAuthFailure({
        scope: String(role),
        identifier: cleanUsername,
        sourceIp: clientIp,
        userAgent,
        reason: lockedUntil
          ? `Regional account ${cleanUsername} locked after 5 failed attempts`
          : `Invalid password for regional account ${cleanUsername} (attempt ${nextAttempts})`
      });
      return res.status(lockedUntil ? 429 : 401).json({
        error: lockedUntil
          ? 'Too many failed attempts on this regional account. Account locked for 15 minutes.'
          : 'Invalid regional Admin username or password.',
        code: lockedUntil ? 'REGIONAL_ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS'
      });
    }

    const now = new Date().toISOString();
    securityDb
      .prepare('UPDATE regional_admin_accounts SET failed_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE id = ?')
      .run(now, now, account.id);

    const token = crypto.randomBytes(24).toString('hex');
    const regTtl = getRegionalSessionTtlMinutes();
    const regExpiresAt = computeSessionExpiryIso(regTtl);
    const parsedPerms = parseRegionalPermissionsJson(account.permissions_json);
    const permsJson = JSON.stringify(parsedPerms);
    const sessVersion = Number(account.session_version || 1);
    securityDb.prepare(
      `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, member_id, username, permissions_json, session_version, created_at, expires_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      token,
      account.role,
      account.display_name,
      account.assigned_state || null,
      account.assigned_district || null,
      account.assigned_mandal || null,
      account.assigned_village || null,
      account.id,
      account.username,
      permsJson,
      sessVersion,
      now,
      regExpiresAt,
      now
    );

    addDualSecurityAuditLog(account.display_name, `Authenticated session started (${account.role}:${account.username})`);

    return res.json({
      token,
      role: account.role,
      displayName: account.display_name,
      username: account.username,
      assignedState: account.assigned_state || undefined,
      assignedDistrict: account.assigned_district || undefined,
      assignedMandal: account.assigned_mandal || undefined,
      assignedVillage: account.assigned_village || undefined,
      permissions: parsedPerms,
      restrictedCapabilities: RESTRICTED_REGIONAL_CAPABILITIES,
      mustChangePassword: false,
      authenticatedAt: now,
      expiresAt: regExpiresAt,
      sessionTtlMinutes: regTtl
    });
  });

  app.post('/api/kect/admin/main-change-password', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required.' });
    }
    if (session.role !== 'main_admin') {
      addAuditLog(session.display_name, `BLOCKED MAIN ADMIN PASSWORD CHANGE ATTEMPT by ${session.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Main-Admin role (${session.role}) attempted to change Main Admin password.`
      });
      return res.status(403).json({
        error: 'Forbidden: State Admins, District Admins, and members do not have permission to change the Main Admin password.'
      });
    }

    const limit = authRateLimiter.checkAndRecord(`pwd_change:${clientIp}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many password change attempts. Wait ${limit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED'
      });
    }

    const row = getMainAdminCreds();
    if (row.initialized !== 1 || !row.password_hash) {
      return res.status(409).json({ error: 'Main Admin credentials are not initialized yet.' });
    }

    const { currentPassword, newPassword, confirmPassword } = req.body || {};
    const curPwd = typeof currentPassword === 'string' ? currentPassword : '';
    const nextPwd = typeof newPassword === 'string' ? newPassword : '';
    const confPwd = typeof confirmPassword === 'string' ? confirmPassword : '';

    const curCheck = curPwd
      ? verifySecretFlexible(curPwd, row.password_hash, row.password_salt)
      : { valid: false, needsRehashToBcrypt: false };

    if (!curCheck.valid) {
      addAuditLog(session.display_name, 'FAILED MAIN ADMIN PASSWORD CHANGE: Current password mismatch');
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_password_change',
        identifier: row.email,
        sourceIp: clientIp,
        userAgent,
        reason: 'Current password mismatch during Main Admin password change',
        unauthorizedTarget: true
      });
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    const pwdValidation = validateStrongPassword(nextPwd);
    if (!pwdValidation.valid) {
      return res.status(400).json({ error: pwdValidation.error });
    }
    if (nextPwd !== confPwd) {
      return res.status(400).json({ error: 'New Password and Confirm New Password do not match.' });
    }
    if (nextPwd === curPwd) {
      return res.status(400).json({ error: 'New password must be different from your current password.' });
    }

    const now = new Date().toISOString();
    const { hash, salt } = hashPasswordBcrypt(nextPwd);
    securityDb.prepare(
      `UPDATE main_admin_credentials
       SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt',
           must_change_password = 0, failed_attempts = 0, locked_until = NULL,
           password_updated_at = ?, updated_at = ?
       WHERE id = 'primary'`
    ).run(hash, salt, now, now);

    // Rotate session token and invalidate all prior Main Admin & DB access sessions immediately
    const rotatedToken = crypto.randomBytes(32).toString('hex');
    const ttlMinutes = getMainAdminSessionTtlMinutes();
    const expiresAt = computeSessionExpiryIso(ttlMinutes);
    securityDb.prepare(`DELETE FROM admin_sessions WHERE role = 'main_admin'`).run();
    securityDb.prepare('DELETE FROM db_access_sessions').run();
    securityDb.prepare(
      `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at)
       VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
    ).run(rotatedToken, row.display_name, row.email, now, expiresAt, now);

    addDualSecurityAuditLog(row.display_name, 'MAIN ADMIN PASSWORD CHANGED SECURELY (bcrypt-12, prior sessions invalidated)');
    void securityAlerts.recordAndAlert({
      eventType: 'SENSITIVE_ACCOUNT_CHANGE',
      severity: 'HIGH',
      targetAccount: `main_admin:${row.email}`,
      sourceIp: clientIp,
      userAgent,
      summary: 'Main Admin password was changed and all previous Main Admin sessions were invalidated.'
    });

    return res.json({
      changed: true,
      token: rotatedToken,
      email: row.email,
      displayName: row.display_name,
      authenticatedAt: now,
      expiresAt,
      sessionTtlMinutes: ttlMinutes
    });
  });

  app.post('/api/kect/admin/main-forgot/request-otp', async (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const caller = getAdminSession(req);
    if (caller && caller.role !== 'main_admin') {
      addAuditLog(caller.display_name, `BLOCKED MAIN ADMIN OTP REQUEST by ${caller.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${caller.role}:${caller.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Main-Admin role (${caller.role}) attempted Main Admin recovery OTP request.`
      });
      return res.status(403).json({
        error: 'Forbidden: Only the Main Admin can initiate Main Admin password recovery.'
      });
    }

    const limit = authRateLimiter.checkAndRecord(`forgot_otp:${clientIp}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many recovery OTP requests. Wait ${limit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED'
      });
    }

    const row = getMainAdminCreds();
    if (row.initialized !== 1) {
      return res.status(409).json({
        error: 'Main Admin password is not initialized yet. Use First-Time Main Admin Setup.'
      });
    }

    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (cleanEmail !== row.email.toLowerCase()) {
      addAuditLog('SECURITY', `BLOCKED MAIN ADMIN RECOVERY OTP: Unauthorized email (${cleanEmail || 'empty'})`);
      void securityAlerts.trackAuthFailure({
        scope: 'main_admin_recovery_otp',
        identifier: cleanEmail || 'empty-email',
        sourceIp: clientIp,
        userAgent,
        reason: 'Unauthorized email attempted Main Admin recovery OTP',
        unauthorizedTarget: true
      });
      return res.status(403).json({
        error: 'Unauthorized user: Password recovery is restricted to the authorized Main Admin email.'
      });
    }

    if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) {
      return res.status(429).json({
        error: 'Recovery is temporarily locked due to repeated failed verification attempts.'
      });
    }

    if (!getResendConfig().configured) {
      return res.json({
        sent: false,
        emailGatewayConfigured: false
      });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const challengeId = `MA-OTP-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const { hash: otpHash, salt: otpSalt } = hashPasswordBcrypt(otp, 10);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    securityDb.prepare(
      `INSERT INTO main_admin_recovery_challenges (challenge_id, email, otp_hash, otp_salt, reset_token, expires_at, used, failed_attempts, created_at)
       VALUES (?, ?, ?, ?, NULL, ?, 0, 0, ?)`
    ).run(challengeId, row.email, otpHash, otpSalt, expiresAt, now);

    const emailResult = await sendResendEmail({
      to: row.email,
      subject: 'KECT INDIA Main Admin Password Recovery Verification Code',
      text: `Your KECT INDIA Main Admin verification code is ${otp}. This code expires in 10 minutes. Do not share it with anyone.`
    });
    const delivered = emailResult.status === 'Dispatched';
    const deliveryStatus = delivered
      ? 'Dispatched'
      : emailResult.status === 'Provider Config Required'
        ? 'Provider Config Required'
        : `Failed (${emailResult.detail})`;

    addAuditLog('SECURITY', `MAIN ADMIN RECOVERY OTP DISPATCHED (${deliveryStatus})`);
    return res.json({
      sent: delivered,
      challengeId,
      emailGatewayConfigured: true,
      expiresAt
    });
  });

  app.post('/api/kect/admin/main-forgot/verify', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const caller = getAdminSession(req);
    if (caller && caller.role !== 'main_admin') {
      addAuditLog(caller.display_name, `BLOCKED MAIN ADMIN RECOVERY VERIFY by ${caller.role}`);
      return res.status(403).json({
        error: 'Forbidden: Only Main Admin may verify identity for Main Admin password recovery.'
      });
    }

    const limit = authRateLimiter.checkAndRecord(`forgot_verify:${clientIp}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many recovery verification attempts. Wait ${limit.retryAfterSeconds} seconds.`,
        code: 'RATE_LIMITED'
      });
    }

    const row = getMainAdminCreds();
    if (row.initialized !== 1 || !row.password_hash) {
      return res.status(409).json({
        error: 'Main Admin password is not initialized yet. Use First-Time Main Admin Setup.'
      });
    }

    const nowMs = Date.now();
    if (row.locked_until && new Date(row.locked_until).getTime() > nowMs) {
      return res.status(429).json({
        error: 'Password recovery is temporarily locked due to repeated failed attempts. Try again later.'
      });
    }

    const { email, challengeId, otp, recoverySecret, trustRegNumber } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (cleanEmail !== row.email.toLowerCase()) {
      addAuditLog('SECURITY', `BLOCKED MAIN ADMIN FORGOT-PASSWORD VERIFY: Unauthorized email (${cleanEmail || 'empty'})`);
      return res.status(403).json({
        error: 'Unauthorized user: Only the authorized Main Admin email is eligible for recovery.'
      });
    }

    let verified = false;
    let verifiedChallengeId: string | null = null;

    if (challengeId && otp) {
      const ch = securityDb
        .prepare('SELECT * FROM main_admin_recovery_challenges WHERE challenge_id = ?')
        .get(String(challengeId).trim()) as
        | { challenge_id: string; email: string; otp_hash: string | null; otp_salt: string | null; expires_at: string; used: number }
        | undefined;
      if (
        ch &&
        ch.used === 0 &&
        ch.email.toLowerCase() === row.email.toLowerCase() &&
        new Date(ch.expires_at).getTime() > nowMs &&
        ch.otp_hash &&
        verifySecretFlexible(String(otp).trim(), ch.otp_hash, ch.otp_salt).valid
      ) {
        verified = true;
        verifiedChallengeId = ch.challenge_id;
      }
    } else if (recoverySecret && trustRegNumber) {
      const expectedTrustReg = row.trust_reg_number || MAIN_ADMIN_TRUST_REG;
      const regOk = String(trustRegNumber).trim() === expectedTrustReg;
      const secretOk =
        Boolean(row.recovery_secret_hash) &&
        verifySecretFlexible(
          String(recoverySecret).trim(),
          row.recovery_secret_hash,
          row.recovery_secret_salt
        ).valid;
      if (regOk && secretOk) {
        verified = true;
      }
    } else {
      return res.status(400).json({
        error: 'Verification proof required: supply Master Recovery Key + Trust Reg No., or Email OTP verification.'
      });
    }

    if (!verified) {
      const nextAttempts = (row.failed_attempts || 0) + 1;
      const lockedUntil = nextAttempts >= 5 ? new Date(nowMs + 15 * 60 * 1000).toISOString() : null;
      securityDb.prepare(
        'UPDATE main_admin_credentials SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?'
      ).run(nextAttempts, lockedUntil, new Date().toISOString(), 'primary');
      addDualSecurityAuditLog('SECURITY', `FAILED MAIN ADMIN RECOVERY VERIFICATION (attempt ${nextAttempts})`);
      void securityAlerts.recordAndAlert({
        eventType: lockedUntil ? 'ACCOUNT_LOCKOUT' : 'SUSPICIOUS_ACCOUNT_ACTIVITY',
        severity: lockedUntil ? 'CRITICAL' : 'HIGH',
        targetAccount: `main_admin_recovery:${row.email}`,
        sourceIp: clientIp,
        userAgent: String(req.headers['user-agent'] || ''),
        summary: lockedUntil
          ? `Main Admin recovery locked for 15m after ${nextAttempts} failed verification attempts.`
          : `Failed Main Admin password recovery verification (attempt ${nextAttempts}).`,
        attemptCount: nextAttempts
      });
      return res.status(lockedUntil ? 429 : 401).json({
        error: lockedUntil
          ? 'Too many failed recovery attempts. Account locked for 15 minutes.'
          : 'Main Admin identity verification failed. Invalid Master Recovery Key, Trust Reg No., or OTP.'
      });
    }

    securityDb.prepare(
      'UPDATE main_admin_credentials SET failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?'
    ).run(new Date().toISOString(), 'primary');

    if (verifiedChallengeId) {
      securityDb.prepare('UPDATE main_admin_recovery_challenges SET used = 1 WHERE challenge_id = ?').run(verifiedChallengeId);
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetChallengeId = `MA-RST-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(nowMs + 10 * 60 * 1000).toISOString();
    const now = new Date().toISOString();

    securityDb.prepare(
      `INSERT INTO main_admin_recovery_challenges (challenge_id, email, otp_hash, otp_salt, reset_token, expires_at, used, failed_attempts, created_at)
       VALUES (?, ?, NULL, NULL, ?, ?, 0, 0, ?)`
    ).run(resetChallengeId, row.email, resetToken, expiresAt, now);

    addDualSecurityAuditLog('SECURITY', 'MAIN ADMIN IDENTITY VERIFIED FOR PASSWORD RECOVERY');

    return res.json({
      verified: true,
      resetToken,
      expiresAt
    });
  });

  app.post('/api/kect/admin/main-forgot/reset', (req, res) => {
    const caller = getAdminSession(req);
    if (caller && caller.role !== 'main_admin') {
      addAuditLog(caller.display_name, `BLOCKED MAIN ADMIN FORGOT-PASSWORD RESET by ${caller.role}`);
      return res.status(403).json({
        error: 'Forbidden: Only Main Admin may complete Main Admin password reset.'
      });
    }

    const { resetToken, newPassword, confirmPassword, newRecoverySecret } = req.body || {};
    const cleanToken = String(resetToken || '').trim();
    if (!cleanToken) {
      return res.status(400).json({ error: 'Verified resetToken is required.' });
    }

    const ch = securityDb
      .prepare('SELECT * FROM main_admin_recovery_challenges WHERE reset_token = ?')
      .get(cleanToken) as
      | { challenge_id: string; email: string; expires_at: string; used: number }
      | undefined;

    if (!ch || ch.used !== 0 || new Date(ch.expires_at).getTime() <= Date.now()) {
      return res.status(401).json({
        error: 'Password recovery token is invalid, already used, or expired. Re-verify identity first.'
      });
    }

    const pwd = typeof newPassword === 'string' ? newPassword : '';
    const conf = typeof confirmPassword === 'string' ? confirmPassword : '';
    const pwdValidation = validateStrongPassword(pwd);
    if (!pwdValidation.valid) {
      return res.status(400).json({ error: pwdValidation.error });
    }
    if (pwd !== conf) {
      return res.status(400).json({ error: 'New Password and Confirm New Password do not match.' });
    }

    const now = new Date().toISOString();
    const { hash: passHash, salt: passSalt } = hashPasswordBcrypt(pwd);

    if (typeof newRecoverySecret === 'string' && newRecoverySecret.trim().length >= 8) {
      const { hash: recHash, salt: recSalt } = hashPasswordBcrypt(newRecoverySecret.trim());
      securityDb.prepare(
        `UPDATE main_admin_credentials
         SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt',
             recovery_secret_hash = ?, recovery_secret_salt = ?,
             must_change_password = 0, failed_attempts = 0, locked_until = NULL,
             password_updated_at = ?, updated_at = ?
         WHERE id = 'primary'`
      ).run(passHash, passSalt, recHash, recSalt, now, now);
    } else {
      securityDb.prepare(
        `UPDATE main_admin_credentials
         SET password_hash = ?, password_salt = ?, password_algorithm = 'bcrypt',
             must_change_password = 0, failed_attempts = 0, locked_until = NULL,
             password_updated_at = ?, updated_at = ?
         WHERE id = 'primary'`
      ).run(passHash, passSalt, now, now);
    }

    securityDb.prepare('UPDATE main_admin_recovery_challenges SET used = 1 WHERE challenge_id = ?').run(ch.challenge_id);
    securityDb.prepare(`DELETE FROM admin_sessions WHERE role = 'main_admin'`).run();
    securityDb.prepare('DELETE FROM db_access_sessions').run();
    securityDb.prepare('UPDATE main_admin_mfa_challenges SET used = 1 WHERE used = 0').run();

    addDualSecurityAuditLog(MAIN_ADMIN_DISPLAY_NAME, 'MAIN ADMIN PASSWORD RESET VIA VERIFIED RECOVERY (bcrypt-12, all sessions invalidated)');
    void securityAlerts.recordAndAlert({
      eventType: 'SENSITIVE_ACCOUNT_CHANGE',
      severity: 'CRITICAL',
      targetAccount: `main_admin:${MAIN_ADMIN_AUTHORIZED_EMAIL}`,
      sourceIp: securityAlerts.getClientIp(req),
      userAgent: String(req.headers['user-agent'] || ''),
      summary: 'Main Admin password was reset through verified recovery. All old sessions were invalidated.'
    });

    return res.json({
      reset: true,
      updatedAt: now
    });
  });

  app.get('/api/kect/admin/session', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({
        authenticated: false,
        isMainAdmin: false,
        error: 'Session expired or not authenticated.'
      });
    }
    let mustChangePassword = false;
    let mainEmail: string | undefined;
    let mfaEnabled = false;
    if (session.role === 'main_admin') {
      const creds = getMainAdminCreds();
      mustChangePassword = creds.must_change_password === 1;
      mainEmail = creds.email;
      mfaEnabled = creds.mfa_enabled === 1;
    } else if (session.role === 'admin_member' && session.member_id) {
      const m = db
        .prepare('SELECT is_active, must_change_password FROM admin_wing_members WHERE id = ?')
        .get(session.member_id) as { is_active: number; must_change_password: number } | undefined;
      if (!m || m.is_active !== 1) {
        securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(session.token);
        return res.status(401).json({ authenticated: false, isMainAdmin: false, error: 'Account deactivated.' });
      }
      mustChangePassword = m.must_change_password === 1;
    } else if (session.role === 'state_chairman' && session.member_id) {
      const ch = db
        .prepare('SELECT is_active, approval_status FROM geo_chairmen WHERE geo_id = ?')
        .get(session.member_id) as { is_active: number; approval_status: string } | undefined;
      if (!ch || ch.is_active !== 1 || ch.approval_status !== 'Approved') {
        securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(session.token);
        return res.status(401).json({ authenticated: false, isMainAdmin: false, error: 'Chairman account inactive.' });
      }
    }
    return res.json({
      authenticated: true,
      isMainAdmin: session.role === 'main_admin',
      role: session.role,
      displayName: session.display_name,
      email: mainEmail,
      assignedState: session.assigned_state || undefined,
      assignedDistrict: session.assigned_district || undefined,
      assignedMandal: session.assigned_mandal || undefined,
      assignedVillage: session.assigned_village || undefined,
      memberId: session.member_id || undefined,
      username: session.username || undefined,
      permissions: parseSessionPermissions(session),
      mustChangePassword,
      mfaEnabled,
      expiresAt: session.expires_at || undefined,
      sessionTtlMinutes:
        session.role === 'main_admin' ? getMainAdminSessionTtlMinutes() : getRegionalSessionTtlMinutes()
    });
  });

  app.post('/api/kect/admin/logout', (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (token) {
      securityDb.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
      securityDb.prepare('DELETE FROM db_access_sessions WHERE admin_token = ?').run(token);
    }
    return res.json({ loggedOut: true });
  });

  // =========================================================================
  // STAGE 2: REGIONAL ADMIN ACCOUNTS, ONE-TIME CREDENTIAL DELIVERY & PORTAL (SUPER MAIN ADMIN + SCOPED)
  // =========================================================================
  registerRegionalAdminPortalRoutes(app, {
    securityDb,
    kotaGroupDb,
    dataDir: DATA_DIR,
    getAdminSession,
    getMainAdminCreds,
    hashSecretScrypt,
    addAuditLog: addDualSecurityAuditLog,
    securityAlerts,
    rateLimiter: authRateLimiter
  });

  // =========================================================================
  // SUBMIT APPLICATION (Skill Development / Welfare Card / Committee)
  // =========================================================================
  app.post('/api/kect/applications', async (req, res) => {
    try {
      const { application, documents = [] } = req.body || {};
      if (!application || !application.fullName || !application.mobile || !application.state) {
        return res.status(400).json({ error: 'Required applicant fields are missing.' });
      }
      if (!application.privacyConsentAccepted) {
        return res.status(400).json({ error: 'Mandatory Privacy Policy consent is required before submission.' });
      }

      const duplicateKey =
        application.skillId ||
        application.committeeOptionId ||
        (application.type === 'welfare_card' ? 'welfare_card' : application.type);

      // Duplicate check inside KECT DB
      const existingRows = db
        .prepare('SELECT application_id, status FROM applications WHERE mobile = ? AND type = ? AND COALESCE(skill_or_committee, \'\') = ? AND status != \'Rejected\'')
        .all(application.mobile.trim(), application.type, duplicateKey) as Array<{ application_id: string; status: string }>;

      if (existingRows.length > 0) {
        return res.status(409).json({
          error: `Duplicate application prevented: Mobile ${application.mobile} already has an active record (${existingRows[0].application_id} · ${existingRows[0].status}) for this category.`
        });
      }

      const now = new Date().toISOString();
      const prefix =
        application.type === 'skill_development'
          ? 'KECT-SD'
          : application.type === 'welfare_card'
          ? 'KECT-WC'
          : `KECT-CMT-${(application.committeeLevel || 'NAT').toUpperCase().slice(0, 3)}`;
      const currentYear = now.slice(0, 4);
      let applicationId = '';
      for (let attempt = 0; attempt < 25; attempt++) {
        const rand = crypto.randomInt(100000, 999999);
        const candidateId = `${prefix}-${currentYear}-${rand}`;
        const clash = db
          .prepare('SELECT application_id FROM applications WHERE application_id = ?')
          .get(candidateId);
        if (!clash) {
          applicationId = candidateId;
          break;
        }
      }
      if (!applicationId) {
        applicationId = `${prefix}-${currentYear}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      }
      const baseOrigin = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL
        : `${req.protocol}://${req.get('host')}`;
      const trackingLink = `${baseOrigin}/#kect-track-${applicationId}`;
      const verificationUrl = `${baseOrigin}/#kect-verify-${applicationId}`;

      const documentIds: string[] = [];
      const documentSummaries: Array<Record<string, unknown>> = [];

      for (const doc of documents) {
        const docId = `DOC-${applicationId}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        db.prepare(
          `INSERT INTO documents (id, application_id, doc_type, label, file_name, mime_type, size_bytes, data_url, uploaded_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          docId,
          applicationId,
          doc.docType || 'supporting',
          doc.label || 'Uploaded Document',
          doc.fileName || 'document',
          doc.mimeType || 'application/octet-stream',
          Number(doc.sizeBytes || 0),
          doc.dataUrl || '',
          now
        );
        documentIds.push(docId);
        documentSummaries.push({
          id: docId,
          docType: doc.docType || 'supporting',
          label: doc.label || 'Uploaded Document',
          fileName: doc.fileName || 'document',
          mimeType: doc.mimeType || 'application/octet-stream',
          uploadedAt: now
        });
      }

      const savedApp = {
        ...application,
        applicationId,
        status: 'Pending Approval',
        submittedAt: now,
        updatedAt: now,
        validTill: '2029-12-31',
        trackingLink,
        verificationUrl,
        qrPayload: JSON.stringify({ id: applicationId, verify: verificationUrl }),
        documentIds,
        documentSummaries,
        history: [
          {
            timestamp: now,
            actor: application.fullName,
            action: 'Application Submitted',
            note: `Saved as Pending Approval in ${application.state} > ${application.district} > ${application.mandal}`
          }
        ]
      };

      db.prepare(
        `INSERT INTO applications (application_id, type, status, mobile, state, district, mandal, village, skill_or_committee, submitted_at, payload_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        applicationId,
        savedApp.type,
        savedApp.status,
        savedApp.mobile.trim(),
        savedApp.state || '',
        savedApp.district || '',
        savedApp.mandal || '',
        savedApp.village || '',
        duplicateKey,
        now,
        JSON.stringify(savedApp)
      );

      addAuditLog('APPLICANT', `NEW ${savedApp.type.toUpperCase()} APPLICATION: ${applicationId} (${savedApp.fullName}, ${savedApp.state}/${savedApp.district}/${savedApp.mandal})`);

      const subject = `KECT INDIA Application Received – ${applicationId}`;
      const msg = `Dear ${savedApp.fullName}, your KECT INDIA application (${applicationId}) has been received with Pending Approval status and routed to ${savedApp.state} / ${savedApp.district}.`;

      const notifications = await sendAllChannelNotifications({
        applicationId,
        stage: 'Application Submitted',
        fullName: savedApp.fullName,
        whatsapp: savedApp.whatsapp,
        email: savedApp.email,
        mobile: savedApp.mobile,
        subject,
        messageBody: msg,
        trackingLink
      });

      const adminForwardLogs = await sendAllChannelNotifications({
        applicationId,
        stage: 'Received by Main Admin',
        fullName: savedApp.fullName,
        whatsapp: savedApp.whatsapp,
        email: savedApp.email,
        mobile: savedApp.mobile,
        subject: `KECT Main Admin Queue – ${applicationId}`,
        messageBody: `Application ${applicationId} forwarded to KECT Main Admin dashboard for verification.`,
        trackingLink
      });

      const callerIsMain = getAdminSession(req)?.role === 'main_admin';
      const allNotifs = [...notifications, ...adminForwardLogs].map((n) =>
        callerIsMain
          ? n
          : {
              ...n,
              recipient: n.channel === 'Email' ? maskEmail(n.recipient) : maskPhone(n.recipient),
              messageBody: maskFreeTextPii(n.messageBody),
              providerResponse: maskFreeTextPii(n.providerResponse)
            }
      );

      return res.status(201).json({
        application: maskKectApplication(savedApp, callerIsMain),
        notifications: allNotifs
      });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save application.' });
    }
  });

  // =========================================================================
  // ADMIN: GET APPLICATIONS (MAIN ADMIN ONLY)
  // =========================================================================
  app.get('/api/kect/applications', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Authorized KECT Main Admin login required to access Dashboard records.' });
    }
    const isMain = session.role === 'main_admin';
    const isPermittedMember =
      session.role === 'admin_member' && Boolean(parseSessionPermissions(session)?.canViewApplications);
    if (!isMain && !isPermittedMember) {
      return res.status(403).json({
        error: 'Forbidden: Only authenticated Main Admin (or permitted Administration Members) can access application records.'
      });
    }

    const rows = db.prepare('SELECT payload_json FROM applications ORDER BY submitted_at DESC').all() as Array<{ payload_json: string }>;
    const apps = rows.map((r) => maskKectApplication(JSON.parse(r.payload_json), isMain));

    const notifRows = db.prepare('SELECT * FROM notifications ORDER BY last_attempt_at DESC').all() as Array<Record<string, any>>;
    const maskedNotifs = isMain
      ? notifRows
      : notifRows.map((n) => ({
          ...n,
          recipient: String(n.channel || '').toLowerCase() === 'email' ? maskEmail(n.recipient) : maskPhone(n.recipient),
          message_body: maskFreeTextPii(n.message_body),
          provider_response: maskFreeTextPii(n.provider_response)
        }));
    const auditRows = db.prepare('SELECT timestamp, actor, entry FROM audit_logs ORDER BY id DESC LIMIT 200').all() as Array<{ timestamp: string; actor: string; entry: string }>;

    return res.json({
      applications: apps,
      notifications: maskedNotifs,
      auditLogs: auditRows.map((a) => `${a.timestamp} [${a.actor}] - ${isMain ? a.entry : maskFreeTextPii(a.entry)}`)
    });
  });

  // =========================================================================
  // APPLICANT PERSONAL STATUS & SECURE LOOKUP
  // =========================================================================
  app.post('/api/kect/applicant/lookup', (req, res) => {
    const { query, dob } = req.body || {};
    const q = String(query || '').trim().toLowerCase();
    if (!q) return res.status(400).json({ error: 'Enter Application ID or Registered Mobile Number.' });

    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';

    const rows = db.prepare('SELECT payload_json FROM applications ORDER BY submitted_at DESC').all() as Array<{ payload_json: string }>;
    const matches = rows
      .map((r) => JSON.parse(r.payload_json))
      .filter((app) => {
        const idMatch = app.applicationId.toLowerCase() === q;
        const mobMatch = app.mobile.trim().toLowerCase() === q;
        if (!idMatch && !mobMatch) return false;
        if (mobMatch && !idMatch && dob && app.dob && app.dob !== dob) return false;
        return true;
      });

    if (matches.length === 0) {
      return res.status(404).json({ error: 'No matching KECT application found for the provided credentials.' });
    }

    const appIds = matches.map((m) => m.applicationId);
    const notifRows = db
      .prepare(`SELECT * FROM notifications WHERE application_id IN (${appIds.map(() => '?').join(',')}) ORDER BY last_attempt_at DESC`)
      .all(...appIds) as Array<Record<string, any>>;

    const safeMatches = matches.map((m) => maskKectApplication(m, isMain));
    const safeNotifs = isMain
      ? notifRows
      : notifRows.map((n) => ({
          ...n,
          recipient: String(n.channel || '').toLowerCase() === 'email' ? maskEmail(n.recipient) : maskPhone(n.recipient),
          message_body: maskFreeTextPii(n.message_body),
          provider_response: maskFreeTextPii(n.provider_response)
        }));

    return res.json({ applications: safeMatches, notifications: safeNotifs });
  });

  // =========================================================================
  // APPLICANT OTP VERIFICATION FOR CONTACT UPDATES & CONFIDENTIAL DOCUMENTS
  // =========================================================================
  app.post('/api/kect/applicant/otp/request', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const otpLimit = authRateLimiter.checkAndRecord(`applicant-otp:${clientIp}`, 10, 15 * 60 * 1000);
    if (!otpLimit.allowed) {
      return res.status(429).json({
        error: `Too many OTP requests. Wait ${otpLimit.retryAfterSeconds}s before trying again.`
      });
    }

    const applicationId = String(req.body?.applicationId || '').trim();
    const mobileInput = String(req.body?.mobile || '').replace(/\D/g, '').slice(-10);
    if (!applicationId || !isValidIndianMobile(mobileInput)) {
      return res.status(400).json({ error: 'Application ID and valid 10-digit registered mobile number are required.' });
    }

    const row = db
      .prepare('SELECT payload_json FROM applications WHERE application_id = ?')
      .get(applicationId) as { payload_json: string } | undefined;
    if (!row) return res.status(404).json({ error: 'Application not found.' });

    const appObj = JSON.parse(row.payload_json);
    if (String(appObj.mobile || '').trim() !== mobileInput) {
      return res.status(403).json({ error: 'Mobile number does not match the registered application record.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const challengeId = `AOTP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
    const otpHash = hashPublicOtp(otp, mobileInput, `applicant:${applicationId}`);

    db.prepare(
      `INSERT INTO public_otp_challenges (id, mobile, purpose, otp_hash, attempts, verified, expires_at, created_at)
       VALUES (?, ?, ?, ?, 0, 0, ?, ?)`
    ).run(challengeId, mobileInput, `applicant:${applicationId}`, otpHash, expiresAt, now.toISOString());

    const smsResult = await dispatchHonestPublicNotification({
      preferredMethod: 'SMS',
      mobile: mobileInput,
      subject: `KECT INDIA Applicant Verification OTP (${applicationId})`,
      bodyText: `Your KECT INDIA verification OTP for ${applicationId} is ${otp}. Valid for 10 minutes.`
    });

    const smsDelivered = smsResult.status === 'Dispatched';
    const isStagingFallback = process.env.NODE_ENV !== 'production' && !smsDelivered;
    addAuditLog('APPLICANT-OTP', `Applicant OTP ${challengeId} issued for ${applicationId} -> ${smsResult.status}`);

    return res.json({
      challengeId,
      expiresAt,
      smsDelivered,
      smsStatus: smsResult.status,
      gatewayMessage: smsDelivered
        ? `6-digit verification OTP sent to +91 ${maskPhone(mobileInput)}.`
        : isStagingFallback
        ? `Staging OTP verification active (${smsResult.detail}). Use staging OTP below to complete verification.`
        : `OTP generated securely, but live SMS gateway is not configured (${smsResult.detail}).`,
      ...(isStagingFallback ? { stagingOtp: otp } : {})
    });
  });

  app.post('/api/kect/applicant/otp/verify', (req, res) => {
    const applicationId = String(req.body?.applicationId || '').trim();
    const challengeId = String(req.body?.challengeId || '').trim();
    const mobileInput = String(req.body?.mobile || '').replace(/\D/g, '').slice(-10);
    const cleanOtp = String(req.body?.otp || '').trim();

    if (!applicationId || !challengeId || !mobileInput || !/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ error: 'Application ID, Challenge ID, mobile number, and 6-digit OTP are required.' });
    }

    const row = db
      .prepare('SELECT * FROM public_otp_challenges WHERE id = ? AND purpose = ?')
      .get(challengeId, `applicant:${applicationId}`) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'OTP challenge not found. Request a new OTP.' });
    if (row.mobile !== mobileInput) return res.status(403).json({ error: 'Mobile verification mismatch.' });
    if (Date.now() > new Date(row.expires_at).getTime()) {
      return res.status(410).json({ error: 'OTP expired. Request a new verification OTP.' });
    }
    if (Number(row.attempts) >= 5) {
      return res.status(429).json({ error: 'Maximum verification attempts exceeded. Request a new OTP.' });
    }

    const candidateHash = hashPublicOtp(cleanOtp, mobileInput, `applicant:${applicationId}`);
    const matches = crypto.timingSafeEqual(Buffer.from(candidateHash, 'hex'), Buffer.from(row.otp_hash, 'hex'));
    if (!matches) {
      db.prepare('UPDATE public_otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(challengeId);
      return res.status(401).json({ error: 'Invalid 6-digit OTP code.' });
    }

    const verificationToken = crypto.randomBytes(24).toString('hex');
    const tokenExpiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare('UPDATE public_otp_challenges SET verified = 1, verification_token = ?, expires_at = ? WHERE id = ?').run(
      verificationToken,
      tokenExpiry,
      challengeId
    );

    return res.json({ verified: true, verificationToken, applicationId, expiresAt: tokenExpiry });
  });

  app.post('/api/kect/applicant/update-contact', (req, res) => {
    const { applicationId, verificationToken, whatsapp, email, residentialAddress } = req.body || {};
    const row = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(applicationId) as { payload_json: string } | undefined;
    if (!row) return res.status(404).json({ error: 'Application not found.' });

    const appObj = JSON.parse(row.payload_json);
    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';
    const tokenInput = String(req.headers['x-kect-applicant-verify'] || verificationToken || '').trim();
    const verifiedOtp = tokenInput
      ? (db
          .prepare(
            'SELECT * FROM public_otp_challenges WHERE verification_token = ? AND verified = 1 AND purpose = ?'
          )
          .get(tokenInput, `applicant:${applicationId}`) as Record<string, any> | undefined)
      : undefined;
    const isVerifiedOwner = Boolean(
      verifiedOtp &&
        verifiedOtp.mobile === appObj.mobile &&
        Date.now() <= new Date(verifiedOtp.expires_at).getTime()
    );

    if (!isMain && !isVerifiedOwner) {
      return res.status(401).json({
        error: 'Verified applicant OTP token (or Super Main Admin login) required to update contact details.',
        code: 'APPLICANT_OTP_REQUIRED'
      });
    }

    const now = new Date().toISOString();
    if (whatsapp) appObj.whatsapp = whatsapp;
    if (email) appObj.email = email;
    if (residentialAddress) appObj.residentialAddress = residentialAddress;
    appObj.updatedAt = now;
    appObj.history = [
      ...(appObj.history || []),
      { timestamp: now, actor: isMain ? session!.display_name : appObj.fullName, action: 'Permitted Contact Updated', note: 'OTP-verified contact update via Applicant Dashboard' }
    ];

    db.prepare('UPDATE applications SET payload_json = ? WHERE application_id = ?').run(JSON.stringify(appObj), applicationId);
    addAuditLog(isMain ? session!.display_name : appObj.fullName, `APPLICANT CONTACT UPDATED: ${applicationId}`);
    return res.json({ application: maskKectApplication(appObj, isMain) });
  });

  // =========================================================================
  // PROTECTED DOCUMENT ENDPOINT (Never Publicly Exposed)
  // =========================================================================
  app.get('/api/kect/documents/:docId', (req, res) => {
    const session = getAdminSession(req);
    const tokenInput = String(req.headers['x-kect-applicant-verify'] || req.query.token || '').trim();
    const row = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.docId) as
      | { id: string; application_id: string; label: string; file_name: string; mime_type: string; data_url: string; uploaded_at: string }
      | undefined;

    if (!row) return res.status(404).json({ error: 'Document not found.' });

    const appRow = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(row.application_id) as { payload_json: string } | undefined;
    if (!appRow) return res.status(404).json({ error: 'Parent application not found.' });
    const parentApp = JSON.parse(appRow.payload_json);

    const verifiedOtp = tokenInput
      ? (db
          .prepare(
            'SELECT * FROM public_otp_challenges WHERE verification_token = ? AND verified = 1 AND purpose = ?'
          )
          .get(tokenInput, `applicant:${row.application_id}`) as Record<string, any> | undefined)
      : undefined;
    const isOwner = Boolean(
      verifiedOtp &&
        verifiedOtp.mobile === parentApp.mobile &&
        Date.now() <= new Date(verifiedOtp.expires_at).getTime()
    );
    const isAdminAllowed = Boolean(session && session.role === 'main_admin');

    if (!isOwner && !isAdminAllowed) {
      return res.status(403).json({
        error: 'Forbidden: Confidential applicant document downloads require Super Main Admin login or OTP verification.',
        code: 'APPLICANT_OTP_REQUIRED'
      });
    }

    return res.json({
      id: row.id,
      applicationId: row.application_id,
      label: row.label,
      fileName: row.file_name,
      mimeType: row.mime_type,
      dataUrl: row.data_url,
      uploadedAt: row.uploaded_at
    });
  });

  // =========================================================================
  // MAIN ADMIN VERIFY / ALLOCATE TRAINING CENTRE / REQUEST DOCS
  // =========================================================================
  app.post('/api/kect/admin/verify', async (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can operate Dashboard verification actions.' });
    }

    const { applicationId, action, note, allocatedTrainingCentre } = req.body || {};
    const row = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(applicationId) as { payload_json: string } | undefined;
    if (!row) return res.status(404).json({ error: 'Application not found.' });

    const appObj = JSON.parse(row.payload_json);

    const now = new Date().toISOString();
    if (action === 'request_docs') {
      appObj.status = 'Additional Documents Requested';
      appObj.requestedDocsNote = note || 'Please upload clear identity/address verification document.';
    } else if (action === 'allocate_centre') {
      appObj.allocatedTrainingCentre = allocatedTrainingCentre || appObj.preferredTrainingCentre;
    } else {
      if (appObj.status === 'Pending Approval' || appObj.status === 'Additional Documents Requested') {
        appObj.status = 'Verified by Jurisdiction Admin';
      }
      appObj.verifiedByJurisdiction = session.display_name;
      appObj.jurisdictionNote = note || 'Documents scrutinized';
    }

    appObj.updatedAt = now;
    appObj.history = [
      ...(appObj.history || []),
      {
        timestamp: now,
        actor: session.display_name,
        action: action === 'request_docs' ? 'Additional Documents Requested' : action === 'allocate_centre' ? 'Training Centre Allocated' : 'Jurisdiction Verified',
        note: note || allocatedTrainingCentre || ''
      }
    ];

    db.prepare('UPDATE applications SET status = ?, payload_json = ? WHERE application_id = ?').run(
      appObj.status,
      JSON.stringify(appObj),
      applicationId
    );
    addAuditLog(session.display_name, `APPLICATION ${action.toUpperCase()}: ${applicationId}`);

    let newNotifs: unknown[] = [];
    if (action === 'request_docs') {
      newNotifs = await sendAllChannelNotifications({
        applicationId,
        stage: 'Additional Documents Requested',
        fullName: appObj.fullName,
        whatsapp: appObj.whatsapp,
        email: appObj.email,
        mobile: appObj.mobile,
        subject: `Action Needed: Additional Documents for ${applicationId}`,
        messageBody: appObj.requestedDocsNote || 'Additional verification documents requested.',
        trackingLink: appObj.trackingLink
      });
    }

    return res.json({ application: appObj, notifications: newNotifs });
  });

  // =========================================================================
  // MAIN ADMIN FINAL APPROVAL (Atomic COD + Card + Our Team + Notify)
  // =========================================================================
  app.post('/api/kect/admin/approve', async (req, res) => {
    const session = getAdminSession(req);
    if (!session || session.role !== 'main_admin') {
      return res.status(403).json({
        error: 'Only Main Admin holds final approval authority to issue official cards and publish to Our Team.'
      });
    }

    const { applicationId, note, allocatedTrainingCentre } = req.body || {};
    const row = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(applicationId) as { payload_json: string } | undefined;
    if (!row) return res.status(404).json({ error: 'Application not found.' });

    const appObj = JSON.parse(row.payload_json);
    const now = new Date().toISOString();
    if (!appObj.approvedAt) appObj.approvedAt = now;
    if (allocatedTrainingCentre) {
      appObj.allocatedTrainingCentre = allocatedTrainingCentre;
    }

    const baseOrigin = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL
      : `${req.protocol}://${req.get('host')}`;
    const cardDownloadLink = `${baseOrigin}/#kect-card-${appObj.applicationId}`;

    let codResult: { codNumber: string; cardNumber: string; alreadyIssued: boolean };
    try {
      codResult = issueCodAndCardAtomic({
        appObj,
        approverName: session.display_name,
        cardDownloadLink,
        note
      });
    } catch (err) {
      // Record failed card generation cleanly for Main Admin Retry
      const errMsg = err instanceof Error ? err.message : 'Atomic card generation failed.';
      db.prepare(
        `INSERT OR REPLACE INTO cod_records (
          cod_number, card_number, application_id, candidate_id, full_name, card_type, committee_level,
          state, district, mandal, village, approval_date, card_generation_date,
          generation_status, generation_error, card_status, verification_status, status_reason, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Failed', ?, 'Failed', 'Suspended', ?, ?)`
      ).run(
        `FAILED-${appObj.applicationId}`,
        appObj.issuedCardNumber || appObj.applicationId,
        appObj.applicationId,
        appObj.applicationId,
        appObj.fullName || '',
        appObj.type === 'welfare_card' ? 'Welfare Card' : appObj.type === 'skill_development' ? 'Skill Development ID Card' : 'Trust ID Card',
        appObj.committeeLevelLabel || appObj.skillName || 'Welfare',
        appObj.state || '',
        appObj.district || '',
        appObj.mandal || '',
        appObj.village || '',
        now,
        now,
        errMsg,
        errMsg,
        now
      );
      return res.status(500).json({ error: errMsg });
    }

    const { codNumber, cardNumber, alreadyIssued } = codResult;
    if (!alreadyIssued) {
      appObj.history = [
        ...(appObj.history || []),
        {
          timestamp: now,
          actor: session.display_name,
          action: 'Main Admin Approved & Official Card + COD Issued',
          note: note || `Issued Card No: ${cardNumber} | COD: ${codNumber}`
        }
      ];
      db.prepare('UPDATE applications SET payload_json = ? WHERE application_id = ?').run(
        JSON.stringify(appObj),
        applicationId
      );
    }

    // Automatically integrate Approved Skill Development & Committee records into Our Team!
    let teamEntry = null;
    if (appObj.type === 'committee' || appObj.type === 'skill_development') {
      const memberId = `TEAM-${cardNumber}`;
      const maskPhone = (p: string) => (p.length >= 4 ? `XXXXXX${p.slice(-4)}` : 'Verified');
      const maskEmail = (e: string) => {
        const [u, d] = (e || '').split('@');
        return d ? `${u.slice(0, 2)}***@${d}` : 'verified@kectindia.org';
      };

      teamEntry = {
        memberId,
        applicationId: appObj.applicationId,
        codNumber,
        cardNumber,
        cardStatus: appObj.cardStatus || 'Active',
        sourceType: appObj.type,
        fullName: appObj.fullName,
        photoUrl: appObj.photoUrl,
        designation:
          appObj.type === 'committee'
            ? appObj.committeeDesignation || appObj.committeeCategoryName || 'Committee Member'
            : `Skill Trainee – ${appObj.skillName}`,
        categoryOrSkill:
          appObj.type === 'committee'
            ? appObj.committeeCategoryName || appObj.committeeLevelLabel
            : `${appObj.skillCategoryName} / ${appObj.skillName}`,
        committeeLevel: appObj.committeeLevel,
        state: appObj.state,
        district: appObj.district,
        parliamentaryConstituency: appObj.parliamentaryConstituency,
        assemblyConstituency: appObj.assemblyConstituency,
        mandal: appObj.mandal,
        village: appObj.village,
        approvedAt: appObj.approvedAt || now,
        validTill: appObj.validTill,
        mobileMasked: maskPhone(appObj.mobile),
        emailMasked: maskEmail(appObj.email)
      };

      db.prepare(
        `INSERT OR REPLACE INTO team_members (member_id, application_id, source_type, state, district, mandal, village, payload_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        memberId,
        appObj.applicationId,
        appObj.type,
        appObj.state || '',
        appObj.district || '',
        appObj.mandal || '',
        appObj.village || '',
        JSON.stringify(teamEntry)
      );
    }

    if (!alreadyIssued) {
      addAuditLog(
        session.display_name,
        `MAIN ADMIN FINAL APPROVAL: ${applicationId} (${cardNumber} | COD: ${codNumber}) · Published to ${appObj.state} > ${appObj.district}`
      );
    }

    const cardLabel =
      appObj.type === 'welfare_card'
        ? 'Welfare Card'
        : appObj.type === 'skill_development'
        ? 'Skill Development ID Card'
        : 'Official Committee ID Card';

    const approvedNotifs = alreadyIssued
      ? []
      : await sendAllChannelNotifications({
          applicationId,
          stage: 'Application Approved',
          fullName: appObj.fullName,
          whatsapp: appObj.whatsapp,
          email: appObj.email,
          mobile: appObj.mobile,
          subject: `Approved: KECT INDIA ${cardLabel} (${codNumber})`,
          messageBody: `Congratulations ${appObj.fullName}! Your KECT INDIA application ${applicationId} is APPROVED. Card No: ${cardNumber} | COD No: ${codNumber}.`,
          trackingLink: cardDownloadLink
        });

    const cardReadyNotifs = alreadyIssued
      ? []
      : await sendAllChannelNotifications({
          applicationId,
          stage: 'Download Link Available',
          fullName: appObj.fullName,
          whatsapp: appObj.whatsapp,
          email: appObj.email,
          mobile: appObj.mobile,
          subject: `Your KECT INDIA ${cardLabel} PDF Is Ready (${codNumber})`,
          messageBody: `Download & print your official ${cardLabel} PDF anytime using your secure link.`,
          trackingLink: cardDownloadLink
        });

    return res.json({
      application: appObj,
      teamMember: teamEntry,
      codNumber,
      alreadyIssued,
      notifications: [...approvedNotifs, ...cardReadyNotifs]
    });
  });

  // =========================================================================
  // MAIN ADMIN REJECTION (With Mandatory Reason + Notifications)
  // =========================================================================
  app.post('/api/kect/admin/reject', async (req, res) => {
    const session = getAdminSession(req);
    if (!session || session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin holds final rejection authority.' });
    }

    const { applicationId, reason } = req.body || {};
    const row = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(applicationId) as { payload_json: string } | undefined;
    if (!row) return res.status(404).json({ error: 'Application not found.' });

    const appObj = JSON.parse(row.payload_json);
    const now = new Date().toISOString();
    appObj.status = 'Rejected';
    appObj.rejectionReason = reason || 'Application did not meet verification requirements.';
    appObj.updatedAt = now;
    appObj.history = [
      ...(appObj.history || []),
      { timestamp: now, actor: session.display_name, action: 'Application Rejected', note: appObj.rejectionReason }
    ];

    db.prepare('UPDATE applications SET status = ?, payload_json = ? WHERE application_id = ?').run(
      'Rejected',
      JSON.stringify(appObj),
      applicationId
    );
    // Ensure not in Our Team
    db.prepare('DELETE FROM team_members WHERE application_id = ?').run(applicationId);

    addAuditLog(session.display_name, `MAIN ADMIN REJECTED: ${applicationId} (${appObj.rejectionReason})`);

    const rejectNotifs = await sendAllChannelNotifications({
      applicationId,
      stage: 'Application Rejected',
      fullName: appObj.fullName,
      whatsapp: appObj.whatsapp,
      email: appObj.email,
      mobile: appObj.mobile,
      subject: `Update on KECT INDIA Application ${applicationId}`,
      messageBody: `Application ${applicationId} status: Rejected. Reason: ${appObj.rejectionReason}`,
      trackingLink: appObj.trackingLink
    });

    return res.json({ application: appObj, notifications: rejectNotifs });
  });

  // =========================================================================
  // NOTIFICATION RETRY (MAIN ADMIN ONLY)
  // =========================================================================
  app.post('/api/kect/notifications/retry', async (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can retry notifications.' });
    }
    const { notificationId } = req.body || {};
    const existing = db.prepare('SELECT * FROM notifications WHERE id = ?').get(notificationId) as
      | {
          id: string;
          application_id: string;
          stage: string;
          channel: 'WhatsApp' | 'Email' | 'SMS';
          recipient: string;
          attempts: number;
          subject: string;
          message_body: string;
          tracking_link: string;
        }
      | undefined;

    if (!existing) return res.status(404).json({ error: 'Notification log entry not found.' });

    const retried = await dispatchRealNotification({
      applicationId: existing.application_id,
      stage: existing.stage,
      channel: existing.channel,
      recipient: existing.recipient,
      subject: existing.subject,
      messageBody: existing.message_body,
      trackingLink: existing.tracking_link
    });

    // Update attempt count on original row for clean audit continuity
    const now = new Date().toISOString();
    db.prepare('UPDATE notifications SET status = ?, attempts = attempts + 1, last_attempt_at = ?, provider_response = ? WHERE id = ?').run(
      retried.status,
      now,
      retried.providerResponse,
      existing.id
    );
    db.prepare('DELETE FROM notifications WHERE id = ?').run(retried.id);

    addAuditLog('NOTIFICATION SERVICE', `RETRY ${existing.channel} (${existing.application_id}) -> ${retried.status}`);
    const updatedRow = db.prepare('SELECT * FROM notifications WHERE id = ?').get(existing.id);
    return res.json({ notification: updatedRow });
  });

  // =========================================================================
  // PUBLIC QR & COD VERIFICATION (Strict Public-Only Fields — No Private Docs!)
  // =========================================================================
  app.get('/api/kect/verify/:id', (req, res) => {
    const target = req.params.id.trim().toLowerCase();
    const codRow = db
      .prepare('SELECT * FROM cod_records WHERE LOWER(cod_number) = ? OR LOWER(card_number) = ? OR LOWER(application_id) = ?')
      .get(target, target, target) as Record<string, any> | undefined;

    const rows = db.prepare('SELECT payload_json FROM applications').all() as Array<{ payload_json: string }>;
    const found = rows
      .map((r) => JSON.parse(r.payload_json))
      .find(
        (a) =>
          a.applicationId.toLowerCase() === target ||
          (a.issuedCardNumber && a.issuedCardNumber.toLowerCase() === target) ||
          (a.codNumber && a.codNumber.toLowerCase() === target) ||
          (codRow && a.applicationId === codRow.application_id)
      );

    if (!found && !codRow) return res.status(404).json({ error: 'No KECT COD or Card record found for this ID.' });

    const effectiveCardStatus = codRow?.card_status || found?.cardStatus || (found?.status === 'Approved' ? 'Active' : found?.status || 'Pending');
    const isVerified = (found?.status === 'Approved' || codRow?.generation_status === 'Generated') && effectiveCardStatus === 'Active';

    const cardType =
      codRow?.card_type ||
      (found?.type === 'welfare_card'
        ? 'Welfare Card'
        : found?.type === 'skill_development'
        ? 'Skill Development ID Card'
        : 'Trust ID Card');

    const categoryOrLevel =
      codRow?.committee_level ||
      (found?.type === 'committee'
        ? `${found.committeeLevelLabel} – ${found.committeeDesignation || found.committeeCategoryName}`
        : found?.type === 'skill_development'
        ? `${found.skillCategoryName} – ${found.skillName}`
        : 'KECT Health & Social Welfare');

    const credRow = getMainAdminCreds();
    return res.json({
      verified: isVerified,
      codNumber: codRow?.cod_number || found?.codNumber || 'Pending Main Admin Approval',
      applicationId: found?.applicationId || codRow?.application_id,
      cardNumber: codRow?.card_number || found?.issuedCardNumber || 'Pending Main Admin Approval',
      cardType,
      type: found?.type || (cardType === 'Welfare Card' ? 'welfare_card' : 'committee'),
      status: found?.status || 'Approved',
      cardStatus: effectiveCardStatus,
      fullName: found?.fullName || codRow?.full_name,
      categoryOrLevel,
      issuingAuthority: 'KECTINDIA',
      trustRegistrationNumber: credRow.trust_reg_number || MAIN_ADMIN_TRUST_REG,
      designation:
        found?.type === 'committee'
          ? found.committeeDesignation || found.committeeCategoryName
          : found?.type === 'skill_development'
          ? found.skillName
          : 'Welfare Card Beneficiary',
      category: categoryOrLevel,
      state: found?.state || codRow?.state,
      district: found?.district || codRow?.district,
      mandal: found?.mandal || codRow?.mandal,
      village: found?.village || codRow?.village,
      issueDate: (codRow?.card_generation_date || found?.approvedAt || found?.submittedAt || '').slice(0, 10),
      registrationDate: found?.submittedAt ? found.submittedAt.slice(0, 10) : null,
      approvalDate: found?.approvedAt ? found.approvedAt.slice(0, 10) : null,
      validTill: found?.validTill || '2029-12-31'
    });
  });

  // =========================================================================
  // APPROVED-ONLY OUR TEAM FEED
  // =========================================================================
  app.get('/api/kect/team', (req, res) => {
    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';
    const rows = db.prepare('SELECT payload_json FROM team_members ORDER BY member_id DESC').all() as Array<{ payload_json: string }>;
    return res.json({
      members: rows.map((r) => {
        const parsed = JSON.parse(r.payload_json);
        return isMain
          ? parsed
          : {
              ...parsed,
              mobile: parsed.mobile ? maskPhone(parsed.mobile) : undefined,
              whatsapp: parsed.whatsapp ? maskPhone(parsed.whatsapp) : undefined,
              email: parsed.email ? maskEmail(parsed.email) : undefined
            };
      })
    });
  });

  // =========================================================================
  // STATES & PARLIAMENTARY CONSTITUENCY DIRECTORY RECORDS (RBAC)
  // =========================================================================
  app.get('/api/kect/state-records', (req, res) => {
    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';
    const rows = db.prepare('SELECT payload_json FROM state_pc_records ORDER BY pc_number ASC').all() as Array<{ payload_json: string }>;
    const records = rows
      .map((r) => JSON.parse(r.payload_json))
      .filter((r) => isMain || r.status === 'Approved')
      .map((r) => (isMain ? r : { ...r, coordinatorPhone: r.coordinatorPhone ? maskPhone(r.coordinatorPhone) : 'Official Desk' }));
    return res.json({ records });
  });

  app.post('/api/kect/state-records', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin login required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Super Main Admin can create or modify State/PC records.' });
    }
    const rec = req.body || {};
    const id = rec.id || `STPC-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date().toISOString();
    const status = rec.status || 'Approved';
    const fullRec = {
      ...rec,
      id,
      status,
      createdBy: session.display_name,
      createdAt: now
    };
    db.prepare(
      `INSERT OR REPLACE INTO state_pc_records (id, state_name, pc_name, pc_number, status, payload_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, fullRec.stateName, fullRec.pcName, Number(fullRec.pcNumber || 1), status, JSON.stringify(fullRec));

    addAuditLog(session.display_name, `STATE/PC RECORD SAVED: ${fullRec.stateName} > ${fullRec.pcName} (${status})`);
    return res.status(201).json({ record: fullRec });
  });

  app.delete('/api/kect/state-records/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session || session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: State and District Admins cannot delete records. Main Admin access required.' });
    }
    db.prepare('DELETE FROM state_pc_records WHERE id = ?').run(req.params.id);
    addAuditLog(session.display_name, `STATE/PC RECORD DELETED: ${req.params.id}`);
    return res.json({ deleted: true });
  });

  // =========================================================================
  // COD MANAGEMENT & CARD-GENERATION MONITORING (MAIN ADMIN ONLY)
  // =========================================================================
  app.get('/api/kect/admin/cod-records', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required for COD & Card Management.' });
    }
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Main Admin authorization required for COD & Card Management.' });
    }

    const codRows = db
      .prepare('SELECT * FROM cod_records ORDER BY card_generation_date DESC')
      .all() as Array<Record<string, any>>;

    const appStatusRows = db
      .prepare('SELECT type, status, COUNT(*) as cnt FROM applications GROUP BY type, status')
      .all() as Array<{ type: string; status: string; cnt: number }>;

    let totalApplications = 0;
    let pendingApplications = 0;
    let approvedApplications = 0;
    let rejectedApplications = 0;
    for (const r of appStatusRows) {
      totalApplications += r.cnt;
      if (r.status === 'Approved') approvedApplications += r.cnt;
      else if (r.status === 'Rejected') rejectedApplications += r.cnt;
      else pendingApplications += r.cnt;
    }

    const records = codRows.map((r) => ({
      codNumber: r.cod_number,
      cardNumber: r.card_number,
      applicationId: r.application_id,
      candidateId: r.candidate_id,
      fullName: r.full_name,
      cardType: r.card_type,
      committeeLevel: r.committee_level,
      state: r.state,
      district: r.district,
      mandal: r.mandal,
      village: r.village,
      approvalDate: r.approval_date,
      cardGenerationDate: r.card_generation_date,
      generationStatus: r.generation_status,
      generationError: r.generation_error,
      cardStatus: r.card_status,
      verificationStatus: r.verification_status,
      statusReason: r.status_reason,
      updatedAt: r.updated_at
    }));

    const generatedTrustIdCards = records.filter(
      (r) => r.generationStatus === 'Generated' && r.cardType !== 'Welfare Card'
    ).length;
    const generatedWelfareCards = records.filter(
      (r) => r.generationStatus === 'Generated' && r.cardType === 'Welfare Card'
    ).length;
    const failedCardGeneration = records.filter((r) => r.generationStatus === 'Failed').length;

    return res.json({
      records,
      summary: {
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        generatedTrustIdCards,
        generatedWelfareCards,
        failedCardGeneration
      }
    });
  });

  app.post('/api/kect/admin/cod-status', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required.' });
    }
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can Suspend, Revoke, or Reactivate COD / ID Cards.' });
    }
    const { codNumber, cardStatus, reason } = req.body || {};
    if (!codNumber || !['Active', 'Suspended', 'Revoked'].includes(cardStatus)) {
      return res.status(400).json({ error: 'Valid COD Number and cardStatus (Active/Suspended/Revoked) required.' });
    }
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ error: 'Audit reason is mandatory when updating card status.' });
    }

    const row = db.prepare('SELECT * FROM cod_records WHERE cod_number = ?').get(codNumber) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'COD record not found.' });

    const now = new Date().toISOString();
    const verificationStatus = cardStatus === 'Active' ? 'Verified' : cardStatus;

    db.prepare(
      'UPDATE cod_records SET card_status = ?, verification_status = ?, status_reason = ?, updated_at = ? WHERE cod_number = ?'
    ).run(cardStatus, verificationStatus, String(reason).trim(), now, codNumber);

    const appRow = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(row.application_id) as
      | { payload_json: string }
      | undefined;
    if (appRow) {
      const appObj = JSON.parse(appRow.payload_json);
      appObj.cardStatus = cardStatus;
      appObj.updatedAt = now;
      appObj.history = [
        ...(appObj.history || []),
        {
          timestamp: now,
          actor: session.display_name,
          action: `COD Card Status Changed -> ${cardStatus}`,
          note: String(reason).trim()
        }
      ];
      db.prepare('UPDATE applications SET payload_json = ? WHERE application_id = ?').run(
        JSON.stringify(appObj),
        row.application_id
      );
    }

    const teamRow = db.prepare('SELECT payload_json FROM team_members WHERE application_id = ?').get(row.application_id) as
      | { payload_json: string }
      | undefined;
    if (teamRow) {
      const tm = JSON.parse(teamRow.payload_json);
      tm.cardStatus = cardStatus;
      db.prepare('UPDATE team_members SET payload_json = ? WHERE application_id = ?').run(
        JSON.stringify(tm),
        row.application_id
      );
    }

    addAuditLog(session.display_name, `COD ${cardStatus.toUpperCase()}: ${codNumber} (${row.application_id}) — ${String(reason).trim()}`);

    const updated = db.prepare('SELECT * FROM cod_records WHERE cod_number = ?').get(codNumber) as Record<string, any>;
    return res.json({
      record: {
        codNumber: updated.cod_number,
        cardNumber: updated.card_number,
        applicationId: updated.application_id,
        candidateId: updated.candidate_id,
        fullName: updated.full_name,
        cardType: updated.card_type,
        committeeLevel: updated.committee_level,
        state: updated.state,
        district: updated.district,
        mandal: updated.mandal,
        village: updated.village,
        approvalDate: updated.approval_date,
        cardGenerationDate: updated.card_generation_date,
        generationStatus: updated.generation_status,
        generationError: updated.generation_error,
        cardStatus: updated.card_status,
        verificationStatus: updated.verification_status,
        statusReason: updated.status_reason,
        updatedAt: updated.updated_at
      }
    });
  });

  app.post('/api/kect/admin/cod-retry/:applicationId', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can retry failed card/COD generation.' });
    }
    const appRow = db
      .prepare('SELECT payload_json FROM applications WHERE application_id = ?')
      .get(req.params.applicationId) as { payload_json: string } | undefined;
    if (!appRow) return res.status(404).json({ error: 'Application not found.' });
    const appObj = JSON.parse(appRow.payload_json);
    if (appObj.status !== 'Approved') {
      return res.status(400).json({ error: 'Application must be Approved by Main Admin before card generation.' });
    }
    const baseOrigin = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL
      : `${req.protocol}://${req.get('host')}`;
    const issued = issueCodAndCardAtomic({
      appObj,
      approverName: session.display_name,
      cardDownloadLink: `${baseOrigin}/#kect-card-${appObj.applicationId}`,
      note: 'Main Admin Manual Retry Generation'
    });
    addAuditLog(session.display_name, `COD RETRY GENERATION: ${appObj.applicationId} -> ${issued.codNumber}`);
    return res.json({ ...issued, application: appObj });
  });

  app.post('/api/kect/admin/cod-backfill', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can execute COD backfill.' });
    }
    const count = backfillApprovedCodNumbers();
    addAuditLog(session.display_name, `COD BACKFILL EXECUTED: ${count} approved records assigned COD numbers.`);
    return res.json({ backfilledCount: count });
  });

  app.get('/api/kect/admin/cod-export', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Main Admin access required to export COD registry.' });
    }
    const rows = db.prepare('SELECT * FROM cod_records ORDER BY card_generation_date DESC').all();
    addAuditLog(session.display_name, `COD REGISTRY EXPORTED (${rows.length} records)`);
    return res.json({ exportedAt: new Date().toISOString(), count: rows.length, records: rows });
  });

  // =========================================================================
  // VILLAGE PROJECTS TRACKING & GEOGRAPHICAL DISCREPANCY AUDIT
  // =========================================================================
  app.get('/api/kect/village-projects', (req, res) => {
    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';
    const rows = db.prepare('SELECT payload_json FROM village_projects ORDER BY updated_at DESC').all() as Array<{ payload_json: string }>;
    const projects = rows
      .map((r) => JSON.parse(r.payload_json))
      .filter((p) => {
        if (session) {
          return isMain || isWithinJurisdiction(session, p.state, p.district, p.mandal, p.village);
        }
        return p.status === 'Approved' || p.status === 'Ongoing' || p.status === 'Completed';
      })
      .map((p) => (isMain ? p : maskStructuredPii(p, false)));
    return res.json({ projects });
  });

  app.post('/api/kect/village-projects', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required to register or modify village projects.' });
    }
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Super Main Admin can create or modify village projects.' });
    }
    const body = req.body || {};
    if (!body.state || !body.district || !body.mandal || !body.village || !body.category || !body.title) {
      return res.status(400).json({ error: 'State, District, Mandal, Village, Category and Project Title are required.' });
    }

    const now = new Date().toISOString();
    const id = body.id || `VPRJ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const allowedStatus = body.status || 'Approved';

    const proj = {
      id,
      state: String(body.state).trim(),
      district: String(body.district).trim(),
      parliamentaryConstituency: String(body.parliamentaryConstituency || '').trim(),
      assemblyConstituency: String(body.assemblyConstituency || '').trim(),
      mandal: String(body.mandal).trim(),
      village: String(body.village).trim(),
      category: body.category,
      title: String(body.title).trim(),
      description: String(body.description || '').trim(),
      status: allowedStatus,
      leadMemberName: String(body.leadMemberName || session.display_name).trim(),
      leadMemberId: body.leadMemberId || '',
      beneficiariesCount: Number(body.beneficiariesCount || 0),
      budgetOrNotes: String(body.budgetOrNotes || '').trim(),
      createdBy: session.display_name,
      createdAt: now,
      updatedAt: now
    };

    db.prepare(
      `INSERT OR REPLACE INTO village_projects (
        id, state, district, parliamentary_constituency, assembly_constituency,
        mandal, village, category, title, status, updated_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      proj.id,
      proj.state,
      proj.district,
      proj.parliamentaryConstituency,
      proj.assemblyConstituency,
      proj.mandal,
      proj.village,
      proj.category,
      proj.title,
      proj.status,
      proj.updatedAt,
      JSON.stringify(proj)
    );

    addAuditLog(session.display_name, `VILLAGE PROJECT SAVED: ${proj.id} (${proj.village}, ${proj.district}) -> ${proj.status}`);
    return res.status(201).json({ project: proj });
  });

  app.patch('/api/kect/village-projects/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Super Main Admin can edit village projects.' });
    }

    const row = db.prepare('SELECT payload_json FROM village_projects WHERE id = ?').get(req.params.id) as
      | { payload_json: string }
      | undefined;
    if (!row) return res.status(404).json({ error: 'Village project not found.' });

    const existing = JSON.parse(row.payload_json);
    const { status, description, beneficiariesCount, budgetOrNotes } = req.body || {};

    const now = new Date().toISOString();
    const updated = {
      ...existing,
      ...(status ? { status } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(beneficiariesCount !== undefined ? { beneficiariesCount: Number(beneficiariesCount) } : {}),
      ...(budgetOrNotes !== undefined ? { budgetOrNotes } : {}),
      updatedAt: now
    };

    db.prepare('UPDATE village_projects SET status = ?, updated_at = ?, payload_json = ? WHERE id = ?').run(
      updated.status,
      now,
      JSON.stringify(updated),
      existing.id
    );
    addAuditLog(session.display_name, `VILLAGE PROJECT UPDATED: ${existing.id} -> ${updated.status}`);
    return res.json({ project: updated });
  });

  app.get('/api/kect/admin/geo-audit', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can access geographical audit records.' });
    }

    const discrepancies: Array<{
      sourceTable: string;
      recordId: string;
      issue: string;
      state: string;
      district: string;
      mandal: string;
      village: string;
    }> = [];

    const checkRow = (
      sourceTable: string,
      recordId: string,
      state: string,
      district: string,
      mandal: string,
      village: string,
      requiredDepth: 'state' | 'district' | 'mandal' | 'village' = 'village'
    ) => {
      if (!state || !STATE_CODE_MAP[state]) {
        discrepancies.push({
          sourceTable,
          recordId,
          issue: !state ? 'Missing State / UT' : `Unrecognized State name "${state}"`,
          state: state || '',
          district: district || '',
          mandal: mandal || '',
          village: village || ''
        });
      }
      if (['district', 'mandal', 'village'].includes(requiredDepth) && !district) {
        discrepancies.push({
          sourceTable,
          recordId,
          issue: 'Missing District link under State',
          state: state || '',
          district: '',
          mandal: mandal || '',
          village: village || ''
        });
      }
      if (['mandal', 'village'].includes(requiredDepth) && !mandal) {
        discrepancies.push({
          sourceTable,
          recordId,
          issue: 'Missing Taluka / Block / Mandal parent link',
          state: state || '',
          district: district || '',
          mandal: '',
          village: village || ''
        });
      }
      if (requiredDepth === 'village' && !village) {
        discrepancies.push({
          sourceTable,
          recordId,
          issue: 'Missing Village / Gram Panchayat name',
          state: state || '',
          district: district || '',
          mandal: mandal || '',
          village: ''
        });
      }
    };

    const appRows = db.prepare('SELECT application_id, state, district, mandal, village FROM applications').all() as Array<Record<string, string>>;
    for (const r of appRows) {
      checkRow('applications', r.application_id, r.state, r.district, r.mandal, r.village, 'village');
    }

    const prjRows = db.prepare('SELECT id, state, district, mandal, village FROM village_projects').all() as Array<Record<string, string>>;
    for (const r of prjRows) {
      const depth: 'state' | 'district' | 'mandal' | 'village' = r.village
        ? 'village'
        : r.mandal
        ? 'mandal'
        : r.district
        ? 'district'
        : r.id.startsWith('VPRJ-')
        ? 'village'
        : 'state';
      checkRow('village_projects', r.id, r.state, r.district, r.mandal, r.village, depth);
    }

    const chairmanAuditRows = db
      .prepare('SELECT geo_id, level, state, district, mandal, village FROM geo_chairmen')
      .all() as Array<Record<string, string>>;
    for (const r of chairmanAuditRows) {
      const depth = (['state', 'district', 'mandal', 'village'].includes(r.level) ? r.level : 'state') as
        | 'state'
        | 'district'
        | 'mandal'
        | 'village';
      checkRow('state_pc_records', `CHAIRMAN:${r.geo_id}`, r.state, r.district, r.mandal, r.village, depth);
    }

    const committeeAuditRows = db
      .prepare('SELECT id, level, state, district, mandal, village FROM geo_committee_members')
      .all() as Array<Record<string, string>>;
    for (const r of committeeAuditRows) {
      const depth = (['state', 'district', 'mandal', 'village'].includes(r.level) ? r.level : 'state') as
        | 'state'
        | 'district'
        | 'mandal'
        | 'village';
      checkRow('team_members', `COMMITTEE:${r.id}`, r.state, r.district, r.mandal, r.village, depth);
    }

    return res.json({ discrepancies, auditedAt: new Date().toISOString() });
  });

  // =========================================================================
  // PUBLIC PRIVACY-SAFE GEOGRAPHICAL HIERARCHY FROM KECTINDIA DATABASE
  // =========================================================================
  app.get('/api/kect/geo/hierarchy', (req, res) => {
    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';

    type MandalNode = {
      name: string;
      villages: string[];
    };
    type DistrictNode = {
      name: string;
      mandals: Map<string, MandalNode>;
    };
    type StateNode = {
      name: string;
      districts: Map<string, DistrictNode>;
    };

    const stateMap = new Map<string, StateNode>();

    const registerLocation = (rawState?: string, rawDistrict?: string, rawMandal?: string, rawVillage?: string) => {
      const state = String(rawState || '').trim();
      const district = String(rawDistrict || '').trim();
      const mandal = String(rawMandal || '').trim();
      const village = String(rawVillage || '').trim();
      if (!state) return;

      const sKey = state.toLowerCase();
      let sNode = stateMap.get(sKey);
      if (!sNode) {
        sNode = { name: state, districts: new Map() };
        stateMap.set(sKey, sNode);
      }

      if (!district) return;
      const dKey = district.toLowerCase();
      let dNode = sNode.districts.get(dKey);
      if (!dNode) {
        dNode = { name: district, mandals: new Map() };
        sNode.districts.set(dKey, dNode);
      }

      if (!mandal) return;
      const mKey = mandal.toLowerCase();
      let mNode = dNode.mandals.get(mKey);
      if (!mNode) {
        mNode = { name: mandal, villages: [] };
        dNode.mandals.set(mKey, mNode);
      }

      if (village && !mNode.villages.some((v) => v.toLowerCase() === village.toLowerCase())) {
        mNode.villages.push(village);
      }
    };

    const teamRows = db
      .prepare('SELECT state, district, mandal, village FROM team_members')
      .all() as Array<{ state: string; district: string; mandal: string; village: string }>;
    for (const r of teamRows) {
      registerLocation(r.state, r.district, r.mandal, r.village);
    }

    const projRows = db
      .prepare('SELECT state, district, mandal, village, status FROM village_projects')
      .all() as Array<{ state: string; district: string; mandal: string; village: string; status: string }>;
    for (const r of projRows) {
      if (isMain || r.status === 'Approved' || r.status === 'Ongoing' || r.status === 'Completed') {
        registerLocation(r.state, r.district, r.mandal, r.village);
      }
    }

    const statePcRows = db
      .prepare('SELECT state_name, status, payload_json FROM state_pc_records')
      .all() as Array<{ state_name: string; status: string; payload_json: string }>;
    for (const r of statePcRows) {
      if (isMain || r.status === 'Approved') {
        try {
          const p = JSON.parse(r.payload_json);
          registerLocation(p.stateName || r.state_name, p.districtName, p.mandalName, p.villageName);
        } catch {
          // ignore malformed payload
        }
      }
    }

    const geoUnitRows = db
      .prepare('SELECT state, district, mandal, village FROM geo_units')
      .all() as Array<{ state: string; district: string; mandal: string; village: string }>;
    for (const r of geoUnitRows) {
      registerLocation(r.state, r.district, r.mandal, r.village);
    }

    const chairmanRows = db
      .prepare('SELECT state, district, mandal, village FROM geo_chairmen')
      .all() as Array<{ state: string; district: string; mandal: string; village: string }>;
    for (const r of chairmanRows) {
      registerLocation(r.state, r.district, r.mandal, r.village);
    }

    const states = Array.from(stateMap.values())
      .map((s) => ({
        name: s.name,
        districts: Array.from(s.districts.values())
          .map((d) => ({
            name: d.name,
            mandals: Array.from(d.mandals.values())
              .map((m) => ({
                name: m.name,
                villages: [...m.villages].sort((a, b) => a.localeCompare(b))
              }))
              .sort((a, b) => a.name.localeCompare(b.name))
          }))
          .sort((a, b) => a.name.localeCompare(b.name))
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return res.json({
      states,
      updatedAt: new Date().toISOString()
    });
  });

  // =========================================================================
  // 5-LEVEL REAL-TIME CHAT NETWORK + FILE TRANSFER + VILLAGE DIRECT ADMIN
  // (Supports Production DB OR Isolated Test Database via X-Kect-Test-Db: 1)
  // =========================================================================
  function isTestModeRequest(req: express.Request): boolean {
    return req.headers['x-kect-test-db'] === '1' || req.query.testDb === '1';
  }

  function resolveChatDb(isTest: boolean): DatabaseSync {
    return isTest ? testChatDb : db;
  }

  function getChatSession(targetDb: DatabaseSync, req: express.Request) {
    const token = String(req.headers['x-kect-chat-token'] || req.query.chatToken || '').trim();
    if (!token) return null;
    const row = targetDb.prepare('SELECT * FROM chat_sessions WHERE chat_token = ?').get(token) as
      | {
          chat_token: string;
          participant_id: string;
          full_name: string;
          designation: string;
          role_type: 'main_admin' | 'admin' | 'committee_member' | 'staff' | 'tech_support_staff' | 'public_tech_guest';
          level: 'national' | 'state' | 'district' | 'mandal' | 'village';
          state: string;
          district: string;
          mandal: string;
          village: string;
          cod_number: string | null;
          application_id: string | null;
        }
      | undefined;
    return row || null;
  }

  function normalizeChatMsgRow(r: Record<string, any>) {
    return {
      id: r.id,
      channelId: r.channel_id,
      channelType: r.channel_type,
      level: r.level,
      senderId: r.sender_id,
      senderName: r.sender_name,
      senderDesignation: r.sender_designation,
      senderLevel: r.sender_level,
      senderState: r.sender_state,
      senderDistrict: r.sender_district,
      senderMandal: r.sender_mandal,
      senderVillage: r.sender_village,
      recipientId: r.recipient_id || undefined,
      targetState: r.target_state || undefined,
      targetDistrict: r.target_district || undefined,
      targetMandal: r.target_mandal || undefined,
      targetVillage: r.target_village || undefined,
      content: r.content,
      mediaKind: r.media_kind,
      attachmentId: r.attachment_id || undefined,
      attachmentMeta: r.attachment_meta_json ? JSON.parse(r.attachment_meta_json) : null,
      replyToId: r.reply_to_id || undefined,
      replySnippet: r.reply_snippet || undefined,
      forwardedFromId: r.forwarded_from_id || undefined,
      directTopic: r.direct_topic || undefined,
      reviewStatus: r.review_status || undefined,
      actionTakenNote: r.action_taken_note || undefined,
      reviewedBy: r.reviewed_by || undefined,
      reviewedAt: r.reviewed_at || undefined,
      deliveryStatus: r.delivery_status,
      readBy: r.read_by_json ? JSON.parse(r.read_by_json) : [],
      createdAt: r.created_at
    };
  }

  function hashTechMobile(mobile: string): string {
    return crypto.createHash('sha256').update(`tech-mobile:${mobile.trim()}`).digest('hex');
  }

  function isTechParticipantBlocked(participantId?: string | null, mobileOrHash?: string | null): boolean {
    if (participantId) {
      const byPid = db
        .prepare('SELECT id FROM tech_support_blocked_users WHERE is_active = 1 AND participant_id = ?')
        .get(participantId) as { id: string } | undefined;
      if (byPid) return true;
    }
    if (mobileOrHash) {
      const clean = String(mobileOrHash).trim();
      const byMob = db
        .prepare('SELECT id FROM tech_support_blocked_users WHERE is_active = 1 AND mobile = ?')
        .get(clean) as { id: string } | undefined;
      if (byMob) return true;
      if (/^[a-f0-9]{64}$/i.test(clean)) {
        const activeRows = db
          .prepare('SELECT mobile FROM tech_support_blocked_users WHERE is_active = 1 AND mobile IS NOT NULL')
          .all() as Array<{ mobile: string }>;
        if (activeRows.some((r) => hashTechMobile(r.mobile) === clean)) {
          return true;
        }
      }
    }
    return false;
  }

  function canAccessMessage(sess: NonNullable<ReturnType<typeof getChatSession>>, msg: ReturnType<typeof normalizeChatMsgRow>): boolean {
    if (sess.role_type === 'public_tech_guest') {
      return (
        msg.channelType === 'tech_support_private' &&
        (msg.senderId === sess.participant_id || msg.recipientId === sess.participant_id)
      );
    }
    if (sess.role_type === 'tech_support_staff') {
      if (msg.channelType === 'tech_support_private') {
        return (
          msg.senderId === sess.participant_id ||
          msg.recipientId === sess.participant_id ||
          msg.recipientId === 'TECH-SUPPORT-DESK' ||
          msg.senderId.startsWith('TECH-GUEST-') ||
          (msg.recipientId || '').startsWith('TECH-GUEST-')
        );
      }
      if (msg.channelType === 'private') {
        return msg.senderId === sess.participant_id || msg.recipientId === sess.participant_id;
      }
      return false;
    }
    if (sess.role_type === 'main_admin') return true;
    if (msg.channelType === 'tech_support_private') {
      return msg.senderId === sess.participant_id || msg.recipientId === sess.participant_id;
    }
    if (msg.channelType === 'village_direct_admin') {
      return msg.senderId === sess.participant_id || msg.recipientId === sess.participant_id;
    }
    if (msg.channelType === 'private') {
      return msg.senderId === sess.participant_id || msg.recipientId === sess.participant_id;
    }
    if (msg.channelType === 'ho_broadcast') {
      if (msg.targetState && msg.targetState.toLowerCase() !== sess.state.toLowerCase()) return false;
      if (msg.targetDistrict && msg.targetDistrict.toLowerCase() !== sess.district.toLowerCase()) return false;
      if (msg.targetMandal && msg.targetMandal.toLowerCase() !== sess.mandal.toLowerCase()) return false;
      if (msg.targetVillage && msg.targetVillage.toLowerCase() !== sess.village.toLowerCase()) return false;
      return true;
    }
    return true;
  }

  // Track live WebSocket connections grouped by dbMode ('prod' | 'test')
  const wsClients = new Map<
    WebSocket,
    {
      dbMode: 'prod' | 'test';
      participantId: string;
      fullName: string;
      level: string;
      roleType: string;
      state: string;
      district: string;
      mandal: string;
      village: string;
    }
  >();

  function broadcastWs(dbMode: 'prod' | 'test', eventType: string, payload: any, filterFn?: (meta: any) => boolean) {
    const serialized = JSON.stringify({ type: eventType, payload });
    for (const [sock, meta] of wsClients.entries()) {
      if (sock.readyState !== WebSocket.OPEN) continue;
      if (meta.dbMode !== dbMode) continue;
      if (filterFn && !filterFn(meta)) continue;
      sock.send(serialized);
    }
  }

  const TEST_PERSONAS = [
    {
      participantId: 'MAIN-ADMIN-HO',
      fullName: 'Sri Kota Narasimha Murthy (Test HO)',
      designation: 'Main Admin & Managing Trustee',
      roleType: 'main_admin' as const,
      level: 'national' as const,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      mandal: 'Visakhapatnam Urban',
      village: 'Arilova',
      codNumber: 'KECT-COD-TEST-NAT-AP-VSP-000001'
    },
    {
      participantId: 'TEST-STATE-AP-01',
      fullName: 'Sri R. Venkat Rao (Test State Lead)',
      designation: 'State Committee Chairman',
      roleType: 'committee_member' as const,
      level: 'state' as const,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      mandal: 'Visakhapatnam Urban',
      village: 'Arilova',
      codNumber: 'KECT-COD-TEST-STA-AP-VSP-000002'
    },
    {
      participantId: 'TEST-DIST-VSP-01',
      fullName: 'Smt. K. Padmavathi (Test District Lead)',
      designation: 'District Committee Secretary',
      roleType: 'committee_member' as const,
      level: 'district' as const,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      mandal: 'Visakhapatnam Urban',
      village: 'Arilova',
      codNumber: 'KECT-COD-TEST-DIS-AP-VSP-000003'
    },
    {
      participantId: 'TEST-MND-VSP-01',
      fullName: 'Sri M. Srinivas (Test Mandal Staff)',
      designation: 'Mandal Coordinator & Skill Staff',
      roleType: 'staff' as const,
      level: 'mandal' as const,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      mandal: 'Visakhapatnam Urban',
      village: 'Arilova',
      codNumber: 'KECT-COD-TEST-MAN-AP-VSP-000004'
    },
    {
      participantId: 'TEST-VLG-ARILOVA-01',
      fullName: 'Smt. Lakshmi Devi (Test Village Member)',
      designation: 'Village Committee Secretary – Mini Departmental Stores',
      roleType: 'committee_member' as const,
      level: 'village' as const,
      state: 'Andhra Pradesh',
      district: 'Visakhapatnam',
      mandal: 'Visakhapatnam Urban',
      village: 'Arilova',
      codNumber: 'KECT-COD-TEST-VIL-AP-VSP-000005'
    }
  ];

  app.post('/api/kect/chat/auth', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const { adminToken, credential, mobile, testPersonaId } = req.body || {};

    let profile: {
      participantId: string;
      fullName: string;
      designation: string;
      roleType: 'main_admin' | 'admin' | 'committee_member' | 'staff';
      level: 'national' | 'state' | 'district' | 'mandal' | 'village';
      state: string;
      district: string;
      mandal: string;
      village: string;
      codNumber?: string;
      applicationId?: string;
    } | null = null;

    if (isTest && testPersonaId) {
      const tp = TEST_PERSONAS.find((p) => p.participantId === testPersonaId);
      if (!tp) return res.status(404).json({ error: 'Selected Test DB persona not found.' });
      profile = tp;
    } else if (adminToken) {
      const adminRow = securityDb
        .prepare(
          'SELECT role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village FROM admin_sessions WHERE token = ?'
        )
        .get(adminToken) as AdminSessionRow | undefined;
      if (!adminRow) {
        return res.status(401).json({ error: 'Invalid or expired Admin session token.' });
      }
      const level =
        adminRow.role === 'main_admin'
          ? 'national'
          : adminRow.role === 'state_admin'
          ? 'state'
          : adminRow.role === 'district_admin'
          ? 'district'
          : adminRow.role === 'mandal_admin'
          ? 'mandal'
          : 'village';
      profile = {
        participantId: adminRow.role === 'main_admin' ? 'MAIN-ADMIN-HO' : `ADM-${adminRow.role.toUpperCase()}-${(adminRow.assigned_state || 'IN').slice(0, 3).toUpperCase()}`,
        fullName: adminRow.display_name,
        designation: adminRow.role === 'main_admin' ? 'Main Admin & Managing Trustee' : adminRow.display_name,
        roleType: adminRow.role === 'main_admin' ? 'main_admin' : 'admin',
        level,
        state: adminRow.assigned_state || 'Andhra Pradesh',
        district: adminRow.assigned_district || 'Visakhapatnam',
        mandal: adminRow.assigned_mandal || 'Visakhapatnam Urban',
        village: adminRow.assigned_village || 'Arilova'
      };
    } else if (credential && mobile) {
      const q = String(credential).trim().toLowerCase();
      const mob = String(mobile).trim();
      const appRows = db.prepare('SELECT payload_json FROM applications').all() as Array<{ payload_json: string }>;
      const matched = appRows
        .map((r) => JSON.parse(r.payload_json))
        .find(
          (a) =>
            (a.applicationId.toLowerCase() === q ||
              (a.codNumber && a.codNumber.toLowerCase() === q) ||
              (a.issuedCardNumber && a.issuedCardNumber.toLowerCase() === q)) &&
            a.mobile === mob
        );

      if (!matched) {
        return res.status(404).json({ error: 'No matching KECT INDIA record found for the given ID/COD and Mobile.' });
      }
      if (matched.status !== 'Approved') {
        return res.status(403).json({
          error: `Chat Network access restricted: Application ${matched.applicationId} is currently "${matched.status}". Only Main Admin Approved members may access KECT Chat Network.`
        });
      }
      if (matched.cardStatus && matched.cardStatus !== 'Active') {
        return res.status(403).json({
          error: `Access denied: Your KECT card (${matched.codNumber || matched.issuedCardNumber}) is currently ${matched.cardStatus}.`
        });
      }

      const level: 'national' | 'state' | 'district' | 'mandal' | 'village' =
        matched.type === 'committee'
          ? (matched.committeeLevel || 'village')
          : 'village';

      profile = {
        participantId: `MEM-${matched.applicationId}`,
        fullName: matched.fullName,
        designation:
          matched.type === 'committee'
            ? matched.committeeDesignation || matched.committeeCategoryName || 'Committee Member'
            : matched.type === 'skill_development'
            ? `Skill Staff / Trainee (${matched.skillName})`
            : 'Welfare Approved Representative',
        roleType: matched.type === 'committee' ? 'committee_member' : 'staff',
        level,
        state: matched.state || '',
        district: matched.district || '',
        mandal: matched.mandal || '',
        village: matched.village || '',
        codNumber: matched.codNumber,
        applicationId: matched.applicationId
      };
    } else {
      return res.status(400).json({ error: 'Provide Admin Session or Approved Member COD/Application ID + Mobile.' });
    }

    const chatToken = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();
    targetDb
      .prepare(
        `INSERT INTO chat_sessions (
          chat_token, participant_id, full_name, designation, role_type, level,
          state, district, mandal, village, cod_number, application_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        chatToken,
        profile.participantId,
        profile.fullName,
        profile.designation,
        profile.roleType,
        profile.level,
        profile.state,
        profile.district,
        profile.mandal,
        profile.village,
        profile.codNumber || null,
        profile.applicationId || null,
        now
      );

    return res.json({
      session: {
        chatToken,
        ...profile,
        isTestDb: isTest
      }
    });
  });

  app.get('/api/kect/chat/directory', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Authenticated Chat Network session required.' });

    const onlineIds = new Set<string>();
    const mode = isTest ? 'test' : 'prod';
    for (const meta of wsClients.values()) {
      if (meta.dbMode === mode) onlineIds.add(meta.participantId);
    }

    const scope = String(req.query.scope || '').trim();
    if (sess.role_type === 'public_tech_guest' || sess.role_type === 'tech_support_staff' || (scope === 'tech_wing' && sess.role_type === 'main_admin')) {
      const staffRows = db
        .prepare('SELECT participant_id, full_name, designation, specialization, is_active FROM tech_support_staff WHERE is_active = 1 ORDER BY created_at ASC')
        .all() as Array<{ participant_id: string; full_name: string; designation: string; specialization: string; is_active: number }>;

      const supportTeam = [
        {
          participantId: 'MAIN-ADMIN-HO',
          fullName: 'Sri Kota Narasimha Murthy',
          designation: 'Main Admin & Technical Wing Head Office',
          roleType: 'main_admin',
          level: 'national',
          state: 'Andhra Pradesh',
          district: 'Visakhapatnam',
          mandal: 'Visakhapatnam Urban',
          village: 'Arilova',
          online: onlineIds.has('MAIN-ADMIN-HO')
        },
        ...staffRows.map((s) => ({
          participantId: s.participant_id,
          fullName: s.full_name,
          designation: `${s.designation} · ${s.specialization}`,
          roleType: 'tech_support_staff',
          level: 'national',
          state: 'All Circles',
          district: 'Technical Wing',
          mandal: 'Support Desk',
          village: 'Headquarters',
          online: onlineIds.has(s.participant_id)
        }))
      ];

      if (sess.role_type === 'public_tech_guest') {
        return res.json({ participants: supportTeam, isTestDb: isTest });
      }

      const guestSessions = targetDb
        .prepare(
          `SELECT participant_id, full_name, designation, state, district, MAX(created_at) as latest_at
           FROM chat_sessions
           WHERE role_type = 'public_tech_guest'
           GROUP BY participant_id
           ORDER BY latest_at DESC
           LIMIT 100`
        )
        .all() as Array<{ participant_id: string; full_name: string; designation: string; state: string; district: string; latest_at: string }>;

      const isMainCaller = sess.role_type === 'main_admin';
      const guestParticipants = guestSessions.map((g) => ({
        participantId: g.participant_id,
        fullName: g.full_name,
        designation: g.designation,
        roleType: 'public_tech_guest',
        level: 'national',
        state: g.state,
        district: isMainCaller ? g.district : maskPhone(g.district),
        mandal: '',
        village: '',
        online: onlineIds.has(g.participant_id)
      }));

      return res.json({ participants: [...supportTeam, ...guestParticipants], isTestDb: isTest });
    }

    const participants: Array<Record<string, any>> = isTest
      ? TEST_PERSONAS.map((p) => ({ ...p, online: onlineIds.has(p.participantId) }))
      : [
          {
            participantId: 'MAIN-ADMIN-HO',
            fullName: 'Sri Kota Narasimha Murthy',
            designation: 'Main Admin & Managing Trustee (HO)',
            roleType: 'main_admin',
            level: 'national',
            state: 'Andhra Pradesh',
            district: 'Visakhapatnam',
            mandal: 'Visakhapatnam Urban',
            village: 'Arilova',
            online: onlineIds.has('MAIN-ADMIN-HO')
          },
          ...(db.prepare('SELECT payload_json FROM team_members').all() as Array<{ payload_json: string }>).map((r) => {
            const m = JSON.parse(r.payload_json);
            const pid = `MEM-${m.applicationId}`;
            return {
              participantId: pid,
              fullName: m.fullName,
              designation: m.designation,
              roleType: m.sourceType === 'committee' ? 'committee_member' : 'staff',
              level: m.committeeLevel || 'village',
              state: m.state,
              district: m.district,
              mandal: m.mandal,
              village: m.village,
              codNumber: m.codNumber,
              online: onlineIds.has(pid)
            };
          })
        ];

    return res.json({ participants, isTestDb: isTest });
  });

  app.get('/api/kect/chat/messages', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Chat authentication required.' });

    const channelId = String(req.query.channelId || '').trim();
    const channelType = String(req.query.channelType || '').trim();
    const search = String(req.query.search || '').trim().toLowerCase();
    const villageDirectOnly = req.query.villageDirect === '1';

    let rows = targetDb.prepare('SELECT * FROM chat_messages ORDER BY created_at ASC').all() as Array<Record<string, any>>;
    let normalized = rows.map(normalizeChatMsgRow).filter((m) => canAccessMessage(sess, m));

    if (villageDirectOnly) {
      normalized = normalized.filter((m) => m.channelType === 'village_direct_admin');
    } else if (channelId) {
      normalized = normalized.filter((m) => m.channelId === channelId);
    }
    if (channelType) {
      normalized = normalized.filter((m) => m.channelType === channelType);
    }
    if (search) {
      normalized = normalized.filter(
        (m) =>
          m.content.toLowerCase().includes(search) ||
          m.senderName.toLowerCase().includes(search) ||
          m.senderVillage.toLowerCase().includes(search) ||
          m.senderDistrict.toLowerCase().includes(search) ||
          (m.attachmentMeta?.fileName || '').toLowerCase().includes(search)
      );
    }

    const isMainChat = sess.role_type === 'main_admin';
    if (!isMainChat) {
      normalized = normalized.map((m) => ({
        ...m,
        content: maskFreeTextPii(m.content),
        replySnippet: m.replySnippet ? maskFreeTextPii(m.replySnippet) : m.replySnippet
      }));
    }

    return res.json({ messages: normalized, isTestDb: isTest });
  });

  const techWingRateMap = new Map<string, number[]>();
  function checkTechWingRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const history = (techWingRateMap.get(key) || []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxRequests) {
      techWingRateMap.set(key, history);
      return false;
    }
    history.push(now);
    techWingRateMap.set(key, history);
    return true;
  }

  app.post('/api/kect/chat/messages', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Approved Chat Network session required.' });

    const body = req.body || {};
    const channelId = String(body.channelId || 'national-committee');
    const channelType = String(body.channelType || 'committee_group');
    const level = String(body.level || sess.level || 'national');
    const content = String(body.content || '').trim();
    const mediaKind = String(body.mediaKind || 'text');

    if (!content && !body.attachmentId) {
      return res.status(400).json({ error: 'Message content or file/media attachment is required.' });
    }
    if (content.length > 2000) {
      return res.status(400).json({ error: 'Message content cannot exceed 2,000 characters.' });
    }
    if (channelType === 'ho_broadcast' && sess.role_type !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin / Head Office can send Head Office Broadcasts.' });
    }

    if (sess.role_type === 'public_tech_guest') {
      if (isTechParticipantBlocked(sess.participant_id, sess.cod_number || sess.district)) {
        return res.status(403).json({ error: 'Access restricted: Your Technical Support account has been blocked by administration.' });
      }
      if (!checkTechWingRateLimit(`chat:${sess.participant_id}`, 25, 60 * 1000)) {
        return res.status(429).json({ error: 'Rate limit reached. Please wait a moment before sending more messages.' });
      }
      if (channelType !== 'tech_support_private') {
        return res.status(403).json({ error: 'Public Technical Wing guests can only send private technical support messages.' });
      }
      const targetRec = String(body.recipientId || 'TECH-SUPPORT-DESK').trim();
      const validStaff =
        targetRec === 'MAIN-ADMIN-HO' ||
        targetRec === 'TECH-SUPPORT-DESK' ||
        Boolean(
          db
            .prepare('SELECT id FROM tech_support_staff WHERE participant_id = ? AND is_active = 1')
            .get(targetRec)
        );
      if (!validStaff) {
        return res.status(403).json({ error: 'Invalid Technical Wing support recipient.' });
      }
    } else if (sess.role_type === 'tech_support_staff') {
      if (channelType !== 'tech_support_private' && channelType !== 'private') {
        return res.status(403).json({ error: 'Technical Support Staff can only post in Technical Wing support channels.' });
      }
    }

    let attachmentMeta = null;
    if (body.attachmentId) {
      const fRow = targetDb
        .prepare('SELECT id, file_name, mime_type, file_ext, size_bytes, uploaded_by, uploaded_by_participant_id, uploaded_at FROM chat_files WHERE id = ?')
        .get(body.attachmentId) as Record<string, any> | undefined;
      if (!fRow) return res.status(404).json({ error: 'Attached file not found.' });
      if (
        sess.role_type === 'public_tech_guest' &&
        fRow.uploaded_by_participant_id &&
        fRow.uploaded_by_participant_id !== sess.participant_id
      ) {
        return res.status(403).json({ error: 'Forbidden attachment reference.' });
      }
      attachmentMeta = {
        id: fRow.id,
        fileName: fRow.file_name,
        mimeType: fRow.mime_type,
        fileExt: fRow.file_ext,
        sizeBytes: fRow.size_bytes,
        uploadedBy: fRow.uploaded_by,
        uploadedAt: fRow.uploaded_at
      };
    }

    const id = `CMSG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const readBy = [sess.participant_id];
    const isVillageDirect = channelType === 'village_direct_admin';

    targetDb
      .prepare(
        `INSERT INTO chat_messages (
          id, channel_id, channel_type, level, sender_id, sender_name, sender_designation,
          sender_level, sender_state, sender_district, sender_mandal, sender_village,
          recipient_id, target_state, target_district, target_mandal, target_village,
          content, media_kind, attachment_id, attachment_meta_json, reply_to_id, reply_snippet,
          forwarded_from_id, direct_topic, review_status, delivery_status, read_by_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Delivered', ?, ?)`
      )
      .run(
        id,
        channelId,
        channelType,
        level,
        sess.participant_id,
        sess.full_name,
        sess.designation,
        sess.level,
        sess.state,
        sess.district,
        sess.mandal,
        sess.village,
        isVillageDirect ? body.recipientId || 'MAIN-ADMIN-HO' : body.recipientId || null,
        body.targetState || null,
        body.targetDistrict || null,
        body.targetMandal || null,
        body.targetVillage || null,
        content || (attachmentMeta ? `Shared ${attachmentMeta.fileName}` : ''),
        mediaKind,
        body.attachmentId || null,
        attachmentMeta ? JSON.stringify(attachmentMeta) : null,
        body.replyToId || null,
        body.replySnippet || null,
        body.forwardedFromId || null,
        isVillageDirect ? body.directTopic || 'General' : null,
        isVillageDirect ? 'Sent' : null,
        JSON.stringify(readBy),
        now
      );

    const savedRow = targetDb.prepare('SELECT * FROM chat_messages WHERE id = ?').get(id) as Record<string, any>;
    const normalized = normalizeChatMsgRow(savedRow);
    const maskedNormalized = {
      ...normalized,
      content: maskFreeTextPii(normalized.content),
      replySnippet: normalized.replySnippet ? maskFreeTextPii(normalized.replySnippet) : normalized.replySnippet
    };

    const dbMode = isTest ? 'test' : 'prod';
    const canReceiveChatMsg = (meta: { participantId: string; roleType: string; state: string; district: string; mandal: string; village: string }) => {
      if (normalized.channelType === 'tech_support_private') {
        return (
          meta.participantId === normalized.senderId ||
          meta.participantId === normalized.recipientId ||
          meta.roleType === 'main_admin' ||
          meta.roleType === 'tech_support_staff'
        );
      }
      if (meta.roleType === 'public_tech_guest' || meta.roleType === 'tech_support_staff') {
        if (normalized.channelType === 'private') {
          return meta.participantId === normalized.senderId || meta.participantId === normalized.recipientId;
        }
        return false;
      }
      if (meta.roleType === 'main_admin') return true;
      if (normalized.channelType === 'village_direct_admin') {
        return meta.participantId === normalized.senderId || meta.participantId === normalized.recipientId;
      }
      if (normalized.channelType === 'private') {
        return meta.participantId === normalized.senderId || meta.participantId === normalized.recipientId;
      }
      if (normalized.channelType === 'ho_broadcast') {
        if (normalized.targetState && normalized.targetState.toLowerCase() !== meta.state.toLowerCase()) return false;
        if (normalized.targetDistrict && normalized.targetDistrict.toLowerCase() !== meta.district.toLowerCase()) return false;
        if (normalized.targetMandal && normalized.targetMandal.toLowerCase() !== meta.mandal.toLowerCase()) return false;
        if (normalized.targetVillage && normalized.targetVillage.toLowerCase() !== meta.village.toLowerCase()) return false;
      }
      return true;
    };

    broadcastWs(dbMode, 'ws:message', normalized, (meta) => meta.roleType === 'main_admin' && canReceiveChatMsg(meta));
    broadcastWs(dbMode, 'ws:message', maskedNormalized, (meta) => meta.roleType !== 'main_admin' && canReceiveChatMsg(meta));

    if (!isTest) {
      addAuditLog(sess.full_name, `CHAT [${channelType}/${level}] ${id} sent`);
    }

    return res.status(201).json({ message: normalized });
  });

  app.post('/api/kect/chat/messages/:id/read', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Chat session required.' });

    const row = targetDb.prepare('SELECT id, channel_type, sender_id, recipient_id, read_by_json FROM chat_messages WHERE id = ?').get(req.params.id) as
      | { id: string; channel_type: string; sender_id: string; recipient_id: string | null; read_by_json: string }
      | undefined;
    if (!row) return res.status(404).json({ error: 'Message not found.' });

    if (sess.role_type === 'public_tech_guest' && row.sender_id !== sess.participant_id && row.recipient_id !== sess.participant_id) {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    const readBy: string[] = JSON.parse(row.read_by_json || '[]');
    if (!readBy.includes(sess.participant_id)) {
      readBy.push(sess.participant_id);
      targetDb
        .prepare(`UPDATE chat_messages SET delivery_status = 'Read', read_by_json = ? WHERE id = ?`)
        .run(JSON.stringify(readBy), row.id);
      broadcastWs(
        isTest ? 'test' : 'prod',
        'ws:read',
        {
          messageId: row.id,
          readBy,
          readerId: sess.participant_id
        },
        (meta) => {
          if (row.channel_type === 'tech_support_private') {
            return (
              meta.participantId === row.sender_id ||
              meta.participantId === row.recipient_id ||
              meta.roleType === 'main_admin' ||
              meta.roleType === 'tech_support_staff'
            );
          }
          return meta.roleType !== 'public_tech_guest';
        }
      );
    }
    return res.json({ messageId: row.id, readBy });
  });

  app.post('/api/kect/chat/messages/:id/review', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    const adminSess = getAdminSession(req);
    const isMain = (sess && sess.role_type === 'main_admin') || (adminSess && adminSess.role === 'main_admin');
    if (!isMain) {
      return res.status(403).json({ error: 'Only Main Admin can mark Village Direct Messages as Reviewed or Action Taken.' });
    }

    const { reviewStatus, actionTakenNote } = req.body || {};
    if (!['Reviewed', 'Action Taken'].includes(reviewStatus)) {
      return res.status(400).json({ error: 'reviewStatus must be Reviewed or Action Taken.' });
    }
    const now = new Date().toISOString();
    const reviewer = adminSess?.display_name || sess?.full_name || 'Main Admin';

    targetDb
      .prepare('UPDATE chat_messages SET review_status = ?, action_taken_note = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?')
      .run(reviewStatus, String(actionTakenNote || '').trim(), reviewer, now, req.params.id);

    const updated = targetDb.prepare('SELECT * FROM chat_messages WHERE id = ?').get(req.params.id) as Record<string, any> | undefined;
    if (!updated) return res.status(404).json({ error: 'Message not found.' });

    const normalized = normalizeChatMsgRow(updated);
    broadcastWs(isTest ? 'test' : 'prod', 'ws:review', normalized, (meta) => meta.roleType !== 'public_tech_guest');
    if (!isTest) addAuditLog(reviewer, `VILLAGE DIRECT MSG ${req.params.id} -> ${reviewStatus}`);
    return res.json({ message: normalized });
  });

  app.delete('/api/kect/chat/messages/:id', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    const adminSess = getAdminSession(req);
    const isMain = (sess && sess.role_type === 'main_admin') || adminSess?.role === 'main_admin';
    if (!isMain) {
      return res.status(403).json({ error: 'Forbidden: Only authenticated Main Admin holds statutory authority to delete chat records.' });
    }
    targetDb.prepare('DELETE FROM chat_messages WHERE id = ?').run(req.params.id);
    if (!isTest) addAuditLog(sess?.full_name || 'Main Admin', `CHAT RECORD DELETED: ${req.params.id}`);
    broadcastWs(isTest ? 'test' : 'prod', 'ws:deleted', { messageId: req.params.id }, (meta) => meta.roleType !== 'public_tech_guest');
    return res.json({ deleted: true });
  });

  const ALLOWED_CHAT_EXTS = new Set([
    'pdf', 'jpg', 'jpeg', 'png', 'psd', 'mp4', 'mov', 'mp3', 'wav',
    'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', 'webm', 'ogg'
  ]);
  const ALLOWED_TECH_GUEST_EXTS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx', 'txt']);

  app.post('/api/kect/chat/files', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Approved Chat Network authentication required to transfer files.' });

    const { fileName, mimeType, dataUrl, sizeBytes } = req.body || {};
    if (!fileName || !dataUrl) {
      return res.status(400).json({ error: 'fileName and base64 dataUrl are required.' });
    }
    const cleanDataUrl = String(dataUrl);
    if (!/^data:[a-zA-Z0-9.+\-\/]+;base64,[A-Za-z0-9+/=]+$/.test(cleanDataUrl)) {
      return res.status(400).json({ error: 'Invalid base64 data URL payload.' });
    }
    const ext = String(fileName).split('.').pop()?.toLowerCase() || '';
    if (sess.role_type === 'public_tech_guest') {
      if (isTechParticipantBlocked(sess.participant_id, sess.cod_number || sess.district)) {
        return res.status(403).json({ error: 'Access restricted by administration.' });
      }
      if (!checkTechWingRateLimit(`file:${sess.participant_id}`, 10, 60 * 1000)) {
        return res.status(429).json({ error: 'File upload rate limit exceeded. Try again shortly.' });
      }
      if (!ALLOWED_TECH_GUEST_EXTS.has(ext)) {
        return res.status(400).json({
          error: `Unsupported file type ".${ext}" for Technical Support. Allowed: PDF, JPG, JPEG, PNG, WEBP, DOC, DOCX, TXT.`
        });
      }
      if (Number(sizeBytes || cleanDataUrl.length) > 12 * 1024 * 1024) {
        return res.status(413).json({ error: 'File exceeds 10MB transfer limit per Technical Support attachment.' });
      }
    } else {
      if (!ALLOWED_CHAT_EXTS.has(ext)) {
        return res.status(400).json({
          error: `Unsupported file type ".${ext}". Allowed: PDF, JPG/PNG, PSD, MP4/MOV, MP3/WAV, DOC/DOCX, XLS/XLSX, PPT/PPTX, ZIP/RAR.`
        });
      }
      if (Number(sizeBytes || cleanDataUrl.length) > 18 * 1024 * 1024) {
        return res.status(413).json({ error: 'File exceeds 15MB transfer limit per attachment.' });
      }
    }

    const safeFileName = path.basename(String(fileName)).slice(0, 140) || `attachment.${ext}`;
    const id = `CFILE-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    targetDb
      .prepare(
        `INSERT INTO chat_files (id, file_name, mime_type, file_ext, size_bytes, data_url, uploaded_by, uploaded_by_participant_id, uploaded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        safeFileName,
        String(mimeType || 'application/octet-stream'),
        ext,
        Number(sizeBytes || cleanDataUrl.length),
        cleanDataUrl,
        sess.full_name,
        sess.participant_id,
        now
      );

    return res.status(201).json({
      file: {
        id,
        fileName: safeFileName,
        mimeType: String(mimeType || 'application/octet-stream'),
        fileExt: ext,
        sizeBytes: Number(sizeBytes || cleanDataUrl.length),
        uploadedBy: sess.full_name,
        uploadedAt: now
      }
    });
  });

  app.get('/api/kect/chat/files', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Chat authentication required.' });

    const search = String(req.query.search || '').trim().toLowerCase();
    const ext = String(req.query.ext || '').trim().toLowerCase();
    const rows = targetDb
      .prepare('SELECT id, file_name, mime_type, file_ext, size_bytes, uploaded_by, uploaded_by_participant_id, uploaded_at FROM chat_files ORDER BY uploaded_at DESC')
      .all() as Array<Record<string, any>>;

    let allowedAttachmentIds: Set<string> | null = null;
    if (sess.role_type === 'public_tech_guest' || sess.role_type === 'tech_support_staff') {
      const accessibleMsgs = (targetDb.prepare('SELECT * FROM chat_messages').all() as Array<Record<string, any>>)
        .map(normalizeChatMsgRow)
        .filter((m) => canAccessMessage(sess, m) && Boolean(m.attachmentId));
      allowedAttachmentIds = new Set(accessibleMsgs.map((m) => String(m.attachmentId)));
    }

    const files = rows
      .filter((r) => {
        if (sess.role_type === 'public_tech_guest') {
          const ownUpload = r.uploaded_by_participant_id === sess.participant_id;
          const inAllowedMsg = allowedAttachmentIds?.has(r.id) ?? false;
          if (!ownUpload && !inAllowedMsg) return false;
        } else if (sess.role_type === 'tech_support_staff') {
          const ownUpload = r.uploaded_by_participant_id === sess.participant_id;
          const inAllowedMsg = allowedAttachmentIds?.has(r.id) ?? false;
          if (!ownUpload && !inAllowedMsg) return false;
        }
        return (!search || r.file_name.toLowerCase().includes(search)) && (!ext || ext === 'all' || r.file_ext === ext);
      })
      .map((r) => ({
        id: r.id,
        fileName: r.file_name,
        mimeType: r.mime_type,
        fileExt: r.file_ext,
        sizeBytes: r.size_bytes,
        uploadedBy: r.uploaded_by,
        uploadedAt: r.uploaded_at
      }));
    return res.json({ files });
  });

  app.get('/api/kect/chat/files/:id', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const sess = getChatSession(targetDb, req);
    if (!sess) return res.status(401).json({ error: 'Authorized Chat session required to download files.' });

    const row = targetDb.prepare('SELECT * FROM chat_files WHERE id = ?').get(req.params.id) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'File not found.' });

    if (sess.role_type === 'public_tech_guest') {
      const ownUpload = row.uploaded_by_participant_id === sess.participant_id;
      const msgRows = targetDb
        .prepare('SELECT * FROM chat_messages WHERE attachment_id = ?')
        .all(row.id) as Array<Record<string, any>>;
      const msgAccessible = msgRows.map(normalizeChatMsgRow).some((m) => canAccessMessage(sess, m));
      if (!ownUpload && !msgAccessible) {
        return res.status(403).json({ error: 'Forbidden: File access is restricted to conversation participants.' });
      }
    } else if (sess.role_type === 'tech_support_staff') {
      const ownUpload = row.uploaded_by_participant_id === sess.participant_id;
      const msgRows = targetDb
        .prepare('SELECT * FROM chat_messages WHERE attachment_id = ?')
        .all(row.id) as Array<Record<string, any>>;
      const msgAccessible = msgRows.map(normalizeChatMsgRow).some((m) => canAccessMessage(sess, m));
      const inTickets = Boolean(
        db.prepare('SELECT ticket_id FROM tech_support_tickets WHERE attachment_file_id = ?').get(row.id)
      );
      if (!ownUpload && !msgAccessible && !inTickets) {
        return res.status(403).json({ error: 'Forbidden: File is outside Technical Wing scope.' });
      }
    }

    return res.json({
      id: row.id,
      fileName: row.file_name,
      mimeType: row.mime_type,
      fileExt: row.file_ext,
      sizeBytes: row.size_bytes,
      dataUrl: row.data_url,
      uploadedBy: row.uploaded_by,
      uploadedAt: row.uploaded_at
    });
  });

  // =========================================================================
  // PUBLIC SUGGESTIONS & COMPLAINTS (Inside Chat Network — Open Access + OTP + Direct Main Admin)
  // =========================================================================
  const ALLOWED_PUBLIC_EXTS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'mp3', 'mp4']);

  function isValidIndianMobile(mobile: string): boolean {
    return /^[6-9]\d{9}$/.test(String(mobile || '').trim());
  }

  function hashPublicOtp(otp: string, mobile: string, purpose: string): string {
    return crypto.createHash('sha256').update(`${otp}:${mobile}:${purpose}`).digest('hex');
  }

  function getVerifiedPublicOtpChallenge(targetDb: DatabaseSync, token: string, mobile?: string) {
    if (!token) return null;
    const row = targetDb
      .prepare('SELECT * FROM public_otp_challenges WHERE verification_token = ? AND verified = 1')
      .get(token) as
      | {
          id: string;
          mobile: string;
          purpose: string;
          expires_at: string;
        }
      | undefined;
    if (!row) return null;
    if (Date.now() > new Date(row.expires_at).getTime()) return null;
    if (mobile && row.mobile !== mobile.trim()) return null;
    return row;
  }

  function isMainAdminForPublicDesk(targetDb: DatabaseSync, req: express.Request): { allowed: boolean; actorName: string } {
    const adminSess = getAdminSession(req);
    if (adminSess && adminSess.role === 'main_admin') {
      return { allowed: true, actorName: adminSess.display_name };
    }
    const chatSess = getChatSession(targetDb, req);
    if (chatSess && chatSess.role_type === 'main_admin') {
      return { allowed: true, actorName: chatSess.full_name };
    }
    return { allowed: false, actorName: '' };
  }

  async function dispatchHonestPublicNotification(params: {
    preferredMethod: string;
    mobile: string;
    email?: string;
    subject: string;
    bodyText: string;
  }): Promise<{ channel: string; status: 'Dispatched' | 'Provider Config Required' | 'Failed' | 'Portal Thread Only'; detail: string }> {
    const method = params.preferredMethod || 'SMS';

    if (method === 'Email' && params.email) {
      const emailResult = await sendResendEmail({
        to: params.email,
        subject: params.subject,
        text: params.bodyText
      });
      if (emailResult.status === 'Provider Config Required') {
        return {
          channel: 'Email',
          status: 'Provider Config Required',
          detail: 'RESEND_API_KEY not configured; message recorded in secure portal thread only.'
        };
      }
      return {
        channel: 'Email',
        status: emailResult.status,
        detail: emailResult.detail
      };
    }

    if (method === 'WhatsApp') {
      const token = String(process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
      const phoneId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
      const apiVersion = String(process.env.WHATSAPP_API_VERSION || 'v21.0').trim() || 'v21.0';
      if (!token || !phoneId) {
        return {
          channel: 'WhatsApp',
          status: 'Provider Config Required',
          detail: 'WHATSAPP_CLOUD_TOKEN / WHATSAPP_PHONE_NUMBER_ID not configured; saved in secure portal thread only.'
        };
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const e164 = `91${params.mobile.replace(/[^0-9]/g, '').slice(-10)}`;
        const resp = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneId}/messages`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: e164,
            type: 'text',
            text: { body: `${params.subject}\n${params.bodyText}` }
          }),
          signal: controller.signal
        });
        if (resp.ok) {
          return { channel: 'WhatsApp', status: 'Dispatched', detail: `WhatsApp Cloud API (${apiVersion}) HTTP ${resp.status}` };
        }
        return { channel: 'WhatsApp', status: 'Failed', detail: `WhatsApp HTTP ${resp.status}: ${await resp.text()}` };
      } catch (err) {
        return { channel: 'WhatsApp', status: 'Failed', detail: err instanceof Error ? err.message : 'WhatsApp network error' };
      } finally {
        clearTimeout(timeout);
      }
    }

    if (method === 'SMS' || method === 'Phone Call') {
      const twilioSid = process.env.TWILIO_ACCOUNT_SID;
      const twilioToken = process.env.TWILIO_AUTH_TOKEN;
      const twilioFrom = process.env.TWILIO_FROM_NUMBER;
      if (!twilioSid || !twilioToken || !twilioFrom) {
        return {
          channel: method,
          status: 'Provider Config Required',
          detail: 'TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER not configured; saved in secure portal thread only.'
        };
      }
      try {
        const e164 = `+91${params.mobile.replace(/[^0-9]/g, '').slice(-10)}`;
        const form = new URLSearchParams({ To: e164, From: twilioFrom, Body: `${params.subject} - ${params.bodyText}` });
        const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
          method: 'POST',
          headers: {
            Authorization: 'Basic ' + Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64'),
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: form.toString()
        });
        if (resp.ok) {
          return { channel: 'SMS', status: 'Dispatched', detail: `Twilio SMS HTTP ${resp.status}` };
        }
        return { channel: 'SMS', status: 'Failed', detail: `Twilio HTTP ${resp.status}: ${await resp.text()}` };
      } catch (err) {
        return { channel: 'SMS', status: 'Failed', detail: err instanceof Error ? err.message : 'SMS network error' };
      }
    }

    return { channel: method, status: 'Portal Thread Only', detail: 'Recorded cleanly in portal conversation history.' };
  }

  function normalizePublicMessage(r: Record<string, any>) {
    return {
      id: r.id,
      communicationId: r.communication_id,
      senderRole: r.sender_role,
      senderName: r.sender_name,
      messageText: r.message_text,
      attachmentId: r.attachment_id || undefined,
      attachmentMeta: r.attachment_meta_json ? JSON.parse(r.attachment_meta_json) : null,
      deliveryChannel: r.delivery_channel || undefined,
      deliveryStatus: r.delivery_status || undefined,
      deliveryNote: r.delivery_note || undefined,
      createdAt: r.created_at
    };
  }

  function normalizePublicSubmission(r: Record<string, any>, messages?: Array<Record<string, any>>) {
    return {
      communicationId: r.communication_id,
      submissionType: r.submission_type,
      category: r.category,
      fullName: r.full_name,
      mobile: r.mobile,
      email: r.email || undefined,
      state: r.state,
      district: r.district,
      mandal: r.mandal,
      village: r.village,
      subject: r.subject,
      details: r.details,
      preferredMethod: r.preferred_method,
      status: r.status,
      assignedTo: r.assigned_to || undefined,
      adminRemarks: r.admin_remarks || undefined,
      privacyConsentAccepted: Boolean(r.privacy_consent_accepted),
      privacyConsentAt: r.privacy_consent_at,
      history: r.history_json ? JSON.parse(r.history_json) : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      ...(messages ? { messages: messages.map(normalizePublicMessage) } : {})
    };
  }

  app.post('/api/kect/public-chat/otp/request', async (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const { mobile, purpose = 'submit' } = req.body || {};
    const cleanMobile = String(mobile || '').trim();
    const cleanPurpose = purpose === 'track' ? 'track' : 'submit';

    if (!isValidIndianMobile(cleanMobile)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const challengeId = `OTP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
    const otpHash = hashPublicOtp(otp, cleanMobile, cleanPurpose);

    targetDb
      .prepare(
        `INSERT INTO public_otp_challenges (id, mobile, purpose, otp_hash, attempts, verified, expires_at, created_at)
         VALUES (?, ?, ?, ?, 0, 0, ?, ?)`
      )
      .run(challengeId, cleanMobile, cleanPurpose, otpHash, expiresAt, now.toISOString());

    const smsResult = await dispatchHonestPublicNotification({
      preferredMethod: 'SMS',
      mobile: cleanMobile,
      subject: 'KECT INDIA Public Desk OTP',
      bodyText: `Your OTP for KECTINDIA Public Suggestions & Complaints (${cleanPurpose}) is ${otp}. Valid for 10 minutes.`
    });

    const smsDelivered = smsResult.status === 'Dispatched';
    if (!isTest) {
      addAuditLog('PUBLIC-OTP', `OTP Challenge ${challengeId} created for ${cleanMobile.slice(0, 2)}******${cleanMobile.slice(-2)} -> ${smsResult.status}`);
    }

    return res.json({
      challengeId,
      expiresAt,
      smsDelivered,
      smsStatus: smsResult.status,
      gatewayMessage: smsDelivered
        ? `OTP dispatched via live SMS Gateway to +91 ${cleanMobile}.`
        : isTest
        ? `Test DB Sandbox Active (${smsResult.detail}). Use Sandbox OTP below to verify.`
        : `OTP generated securely in database, but live external SMS delivery could not complete (${smsResult.detail}). Do not treat as SMS delivered until Twilio credentials are connected.`,
      ...(isTest ? { sandboxOtp: otp } : {})
    });
  });

  app.post('/api/kect/public-chat/otp/verify', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const { challengeId, mobile, otp } = req.body || {};
    const cleanMobile = String(mobile || '').trim();
    const cleanOtp = String(otp || '').trim();

    if (!challengeId || !cleanMobile || !/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ error: 'Challenge ID, registered mobile number, and 6-digit OTP are required.' });
    }

    const row = targetDb.prepare('SELECT * FROM public_otp_challenges WHERE id = ?').get(challengeId) as
      | Record<string, any>
      | undefined;
    if (!row) return res.status(404).json({ error: 'OTP challenge not found. Request a fresh OTP.' });
    if (row.mobile !== cleanMobile) return res.status(403).json({ error: 'Mobile number mismatch for OTP challenge.' });
    if (Date.now() > new Date(row.expires_at).getTime()) {
      return res.status(410).json({ error: 'OTP expired (10-minute window exceeded). Request a new OTP.' });
    }
    if (Number(row.attempts) >= 5) {
      return res.status(429).json({ error: 'Maximum OTP verification attempts exceeded. Request a new OTP.' });
    }

    const candidateHash = hashPublicOtp(cleanOtp, cleanMobile, row.purpose);
    const matches = crypto.timingSafeEqual(Buffer.from(candidateHash, 'hex'), Buffer.from(row.otp_hash, 'hex'));

    if (!matches) {
      targetDb.prepare('UPDATE public_otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(challengeId);
      return res.status(401).json({ error: 'Invalid 6-digit OTP code. Please verify and try again.' });
    }

    const verificationToken = crypto.randomBytes(24).toString('hex');
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    targetDb
      .prepare('UPDATE public_otp_challenges SET verified = 1, verification_token = ?, expires_at = ? WHERE id = ?')
      .run(verificationToken, tokenExpiry, challengeId);

    return res.json({ verified: true, verificationToken, mobile: cleanMobile, purpose: row.purpose, expiresAt: tokenExpiry });
  });

  app.post('/api/kect/public-chat/files', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const verificationToken = String(req.headers['x-kect-public-verify'] || req.body?.verificationToken || '').trim();
    const verifiedChallenge = getVerifiedPublicOtpChallenge(targetDb, verificationToken);
    const adminCheck = isMainAdminForPublicDesk(targetDb, req);

    if (!verifiedChallenge && !adminCheck.allowed) {
      return res.status(401).json({ error: 'Mobile OTP verification (or Main Admin session) required to upload supporting files.' });
    }

    const { fileName, mimeType, dataUrl, sizeBytes, communicationId } = req.body || {};
    if (!fileName || !dataUrl) {
      return res.status(400).json({ error: 'File name and data content are required.' });
    }
    const ext = String(fileName).split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_PUBLIC_EXTS.has(ext)) {
      return res.status(400).json({
        error: `Unsupported file format ".${ext}". Allowed: PDF, JPG/JPEG/PNG, DOC/DOCX, MP3, MP4.`
      });
    }
    const byteSize = Number(sizeBytes || String(dataUrl).length);
    if (byteSize > 12 * 1024 * 1024) {
      return res.status(413).json({ error: 'Supporting file exceeds 10MB validation limit.' });
    }

    const id = `PFILE-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const uploader = adminCheck.allowed ? adminCheck.actorName : `Verified Public (+91 ${verifiedChallenge?.mobile})`;

    targetDb
      .prepare(
        `INSERT INTO public_submission_files (id, communication_id, file_name, mime_type, file_ext, size_bytes, data_url, uploaded_by, uploaded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, communicationId || null, String(fileName), String(mimeType || 'application/octet-stream'), ext, byteSize, String(dataUrl), uploader, now);

    return res.status(201).json({
      file: {
        id,
        fileName: String(fileName),
        mimeType: String(mimeType || 'application/octet-stream'),
        fileExt: ext,
        sizeBytes: byteSize,
        uploadedBy: uploader,
        uploadedAt: now
      }
    });
  });

  app.post('/api/kect/public-chat/submissions', async (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const body = req.body || {};
    const {
      verificationToken,
      submissionType,
      category,
      fullName,
      mobile,
      email,
      state,
      district,
      mandal,
      village,
      subject,
      details,
      preferredMethod,
      privacyConsentAccepted,
      attachmentId
    } = body;

    const cleanMobile = String(mobile || '').trim();
    if (!privacyConsentAccepted) {
      return res.status(400).json({ error: 'You must accept the KECTINDIA Public Communication Privacy Policy before submitting.' });
    }
    if (!fullName || !cleanMobile || !state || !district || !mandal || !village || !subject || !details || !preferredMethod) {
      return res.status(400).json({ error: 'All mandatory communication details (Name, Mobile, Location, Subject, Details, Preferred Method) are required.' });
    }
    const verifiedChallenge = getVerifiedPublicOtpChallenge(targetDb, String(verificationToken || '').trim(), cleanMobile);
    if (!verifiedChallenge) {
      return res.status(403).json({ error: 'Verified mobile OTP token is required before final submission.' });
    }

    const cleanType = submissionType === 'Complaint' ? 'Complaint' : 'Suggestion';
    const cleanCategory = ['Suggestion', 'Complaint', 'Feedback', 'General Enquiry'].includes(category)
      ? category
      : cleanType;
    const typeCode = cleanType === 'Complaint' ? 'CMP' : 'SUG';
    const now = new Date().toISOString();

    targetDb.exec('BEGIN IMMEDIATE');
    let communicationId = '';
    let attachmentMeta = null;
    try {
      const seqIns = targetDb.prepare('INSERT INTO public_comm_seq (created_at) VALUES (?)').run(now);
      const seqNum = String(Number(seqIns.lastInsertRowid)).padStart(6, '0');
      communicationId = `KECT-PUB-${typeCode}-${now.slice(0, 4)}-${seqNum}`;

      if (attachmentId) {
        const fRow = targetDb
          .prepare('SELECT id, file_name, mime_type, file_ext, size_bytes, uploaded_by, uploaded_at FROM public_submission_files WHERE id = ?')
          .get(attachmentId) as Record<string, any> | undefined;
        if (fRow) {
          targetDb.prepare('UPDATE public_submission_files SET communication_id = ? WHERE id = ?').run(communicationId, attachmentId);
          attachmentMeta = {
            id: fRow.id,
            fileName: fRow.file_name,
            mimeType: fRow.mime_type,
            fileExt: fRow.file_ext,
            sizeBytes: fRow.size_bytes,
            uploadedBy: fRow.uploaded_by,
            uploadedAt: fRow.uploaded_at
          };
        }
      }

      const history = [
        {
          timestamp: now,
          actor: String(fullName).trim(),
          action: `${cleanType} Submitted & Routed Directly to Main Admin`,
          note: `OTP Verified (+91 ${cleanMobile}) · Preferred Contact: ${preferredMethod}`
        }
      ];

      targetDb
        .prepare(
          `INSERT INTO public_submissions (
            communication_id, submission_type, category, full_name, mobile, email,
            state, district, mandal, village, subject, details, preferred_method,
            status, privacy_consent_accepted, privacy_consent_at, history_json, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', 1, ?, ?, ?, ?)`
        )
        .run(
          communicationId,
          cleanType,
          cleanCategory,
          String(fullName).trim(),
          cleanMobile,
          String(email || '').trim() || null,
          String(state).trim(),
          String(district).trim(),
          String(mandal).trim(),
          String(village).trim(),
          String(subject).trim(),
          String(details).trim(),
          String(preferredMethod).trim(),
          now,
          JSON.stringify(history),
          now,
          now
        );

      const firstMsgId = `PMSG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      targetDb
        .prepare(
          `INSERT INTO public_submission_messages (
            id, communication_id, sender_role, sender_name, message_text,
            attachment_id, attachment_meta_json, delivery_channel, delivery_status, delivery_note, created_at
          ) VALUES (?, ?, 'public', ?, ?, ?, ?, 'Portal Thread', 'Delivered to Main Admin', 'Direct submission bypassed intermediate admin layers', ?)`
        )
        .run(
          firstMsgId,
          communicationId,
          String(fullName).trim(),
          `[${cleanCategory}] ${String(subject).trim()}\n\n${String(details).trim()}`,
          attachmentId || null,
          attachmentMeta ? JSON.stringify(attachmentMeta) : null,
          now
        );

      targetDb.exec('COMMIT');
    } catch (err) {
      try {
        targetDb.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save public submission.' });
    }

    const notifResult = await dispatchHonestPublicNotification({
      preferredMethod: String(preferredMethod).trim(),
      mobile: cleanMobile,
      email: String(email || '').trim() || undefined,
      subject: `KECTINDIA Public Desk Receipt – ${communicationId}`,
      bodyText: `Dear ${String(fullName).trim()}, your ${cleanType} (${communicationId}) was registered and routed directly to KECTINDIA Main Admin.`
    });

    const savedRow = targetDb
      .prepare('SELECT * FROM public_submissions WHERE communication_id = ?')
      .get(communicationId) as Record<string, any>;
    const msgRows = targetDb
      .prepare('SELECT * FROM public_submission_messages WHERE communication_id = ? ORDER BY created_at ASC')
      .all(communicationId) as Array<Record<string, any>>;
    const normalized = normalizePublicSubmission(savedRow, msgRows);

    const dbMode = isTest ? 'test' : 'prod';
    broadcastWs(dbMode, 'ws:public_submission', normalized, (meta) => meta.roleType === 'main_admin');
    if (!isTest) {
      addAuditLog('PUBLIC-DESK', `NEW ${cleanType.toUpperCase()}: ${communicationId} (${state}/${district}) routed directly to Main Admin`);
    }

    return res.status(201).json({
      communicationId,
      submission: normalized,
      notificationResult: notifResult
    });
  });

  app.post('/api/kect/public-chat/track', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const { communicationId, mobile, verificationToken } = req.body || {};
    const cleanId = String(communicationId || '').trim();
    const cleanMobile = String(mobile || '').trim();

    if (!cleanId || !cleanMobile || !verificationToken) {
      return res.status(400).json({ error: 'Communication ID, verified Mobile Number, and OTP verification token are required.' });
    }
    const verifiedChallenge = getVerifiedPublicOtpChallenge(targetDb, String(verificationToken), cleanMobile);
    if (!verifiedChallenge) {
      return res.status(403).json({ error: 'OTP verification expired or invalid for this mobile number. Request a tracking OTP.' });
    }

    const row = targetDb
      .prepare('SELECT * FROM public_submissions WHERE LOWER(communication_id) = LOWER(?) AND mobile = ?')
      .get(cleanId, cleanMobile) as Record<string, any> | undefined;

    if (!row) {
      return res.status(404).json({ error: 'No submission matched that Communication ID and verified Mobile Number.' });
    }

    const msgRows = targetDb
      .prepare('SELECT * FROM public_submission_messages WHERE communication_id = ? ORDER BY created_at ASC')
      .all(row.communication_id) as Array<Record<string, any>>;

    return res.json({ submission: normalizePublicSubmission(row, msgRows) });
  });

  app.post('/api/kect/public-chat/track/reply', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const { communicationId, mobile, verificationToken, messageText, attachmentId } = req.body || {};
    const cleanMobile = String(mobile || '').trim();

    const verifiedChallenge = getVerifiedPublicOtpChallenge(targetDb, String(verificationToken || '').trim(), cleanMobile);
    if (!verifiedChallenge) {
      return res.status(403).json({ error: 'Valid OTP verification token required to send a follow-up message.' });
    }

    const row = targetDb
      .prepare('SELECT * FROM public_submissions WHERE LOWER(communication_id) = LOWER(?) AND mobile = ?')
      .get(String(communicationId || '').trim(), cleanMobile) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'Submission not found for this verified mobile number.' });
    if (!messageText && !attachmentId) {
      return res.status(400).json({ error: 'Message text or supporting attachment is required.' });
    }

    let attachmentMeta = null;
    if (attachmentId) {
      const fRow = targetDb
        .prepare('SELECT id, file_name, mime_type, file_ext, size_bytes, uploaded_by, uploaded_at FROM public_submission_files WHERE id = ?')
        .get(attachmentId) as Record<string, any> | undefined;
      if (fRow) {
        targetDb.prepare('UPDATE public_submission_files SET communication_id = ? WHERE id = ?').run(row.communication_id, attachmentId);
        attachmentMeta = {
          id: fRow.id,
          fileName: fRow.file_name,
          mimeType: fRow.mime_type,
          fileExt: fRow.file_ext,
          sizeBytes: fRow.size_bytes,
          uploadedBy: fRow.uploaded_by,
          uploadedAt: fRow.uploaded_at
        };
      }
    }

    const msgId = `PMSG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    targetDb
      .prepare(
        `INSERT INTO public_submission_messages (
          id, communication_id, sender_role, sender_name, message_text,
          attachment_id, attachment_meta_json, delivery_channel, delivery_status, delivery_note, created_at
        ) VALUES (?, ?, 'public', ?, ?, ?, ?, 'Portal Thread', 'Delivered to Main Admin', 'Public user follow-up reply', ?)`
      )
      .run(
        msgId,
        row.communication_id,
        row.full_name,
        String(messageText || (attachmentMeta ? `Uploaded ${attachmentMeta.fileName}` : '')).trim(),
        attachmentId || null,
        attachmentMeta ? JSON.stringify(attachmentMeta) : null,
        now
      );

    targetDb.prepare('UPDATE public_submissions SET updated_at = ? WHERE communication_id = ?').run(now, row.communication_id);
    const savedMsg = normalizePublicMessage(
      targetDb.prepare('SELECT * FROM public_submission_messages WHERE id = ?').get(msgId) as Record<string, any>
    );

    broadcastWs(isTest ? 'test' : 'prod', 'ws:public_message', savedMsg, (meta) => meta.roleType === 'main_admin');
    return res.status(201).json({ message: savedMsg });
  });

  app.get('/api/kect/public-chat/files/:fileId', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const adminCheck = isMainAdminForPublicDesk(targetDb, req);
    const verificationToken = String(req.headers['x-kect-public-verify'] || req.query.verifyToken || '').trim();

    const fileRow = targetDb
      .prepare('SELECT * FROM public_submission_files WHERE id = ?')
      .get(req.params.fileId) as Record<string, any> | undefined;
    if (!fileRow) return res.status(404).json({ error: 'Public attachment not found.' });

    if (!adminCheck.allowed) {
      const verifiedChallenge = getVerifiedPublicOtpChallenge(targetDb, verificationToken);
      if (!verifiedChallenge) {
        return res.status(403).json({ error: 'Protected document: Only Main Admin or OTP-verified submitter may download.' });
      }
      if (fileRow.communication_id) {
        const subRow = targetDb
          .prepare('SELECT mobile FROM public_submissions WHERE communication_id = ?')
          .get(fileRow.communication_id) as { mobile: string } | undefined;
        if (subRow && subRow.mobile !== verifiedChallenge.mobile) {
          return res.status(403).json({ error: 'Forbidden: Document belongs to another applicant.' });
        }
      }
    }

    return res.json({
      id: fileRow.id,
      fileName: fileRow.file_name,
      mimeType: fileRow.mime_type,
      fileExt: fileRow.file_ext,
      sizeBytes: fileRow.size_bytes,
      dataUrl: fileRow.data_url,
      uploadedBy: fileRow.uploaded_by,
      uploadedAt: fileRow.uploaded_at
    });
  });

  // =========================================================================
  // MAIN ADMIN PUBLIC SUGGESTIONS & COMPLAINTS DESK (Strictly Main Admin Only)
  // =========================================================================
  app.get('/api/kect/public-chat/admin/submissions', (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const adminCheck = isMainAdminForPublicDesk(targetDb, req);
    if (!adminCheck.allowed) {
      return res.status(403).json({
        error: 'Forbidden: Public Suggestions & Complaints go strictly to Main Admin. Other admin tiers & public users cannot access submissions.'
      });
    }

    const rows = targetDb.prepare('SELECT * FROM public_submissions ORDER BY created_at DESC').all() as Array<Record<string, any>>;
    const msgRows = targetDb.prepare('SELECT * FROM public_submission_messages ORDER BY created_at ASC').all() as Array<Record<string, any>>;
    const byComm = new Map<string, Array<Record<string, any>>>();
    for (const m of msgRows) {
      const arr = byComm.get(m.communication_id) || [];
      arr.push(m);
      byComm.set(m.communication_id, arr);
    }

    const submissions = rows.map((r) => normalizePublicSubmission(r, byComm.get(r.communication_id) || []));
    return res.json({ submissions, isTestDb: isTest });
  });

  app.post('/api/kect/public-chat/admin/submissions/:id/action', async (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const adminCheck = isMainAdminForPublicDesk(targetDb, req);
    if (!adminCheck.allowed) {
      return res.status(403).json({ error: 'Only Main Admin can update Public Suggestions & Complaints status or assign officers.' });
    }

    const row = targetDb.prepare('SELECT * FROM public_submissions WHERE communication_id = ?').get(req.params.id) as
      | Record<string, any>
      | undefined;
    if (!row) return res.status(404).json({ error: 'Public submission not found.' });

    const { status, assignedTo, adminRemarks } = req.body || {};
    const validStatuses = ['Submitted', 'Under Review', 'Assigned', 'Resolved', 'Closed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use Submitted, Under Review, Assigned, Resolved, or Closed.' });
    }

    const now = new Date().toISOString();
    const nextStatus = status || row.status;
    const nextAssigned = assignedTo !== undefined ? String(assignedTo).trim() : row.assigned_to;
    const nextRemarks = adminRemarks !== undefined ? String(adminRemarks).trim() : row.admin_remarks;

    const history = row.history_json ? JSON.parse(row.history_json) : [];
    history.push({
      timestamp: now,
      actor: adminCheck.actorName,
      action: `Status Updated -> ${nextStatus}${nextAssigned ? ` (Assigned: ${nextAssigned})` : ''}`,
      note: nextRemarks || 'Main Admin action recorded'
    });

    targetDb
      .prepare('UPDATE public_submissions SET status = ?, assigned_to = ?, admin_remarks = ?, history_json = ?, updated_at = ? WHERE communication_id = ?')
      .run(nextStatus, nextAssigned || null, nextRemarks || null, JSON.stringify(history), now, row.communication_id);

    const notifResult = await dispatchHonestPublicNotification({
      preferredMethod: row.preferred_method,
      mobile: row.mobile,
      email: row.email || undefined,
      subject: `KECTINDIA Update (${row.communication_id}) – Status: ${nextStatus}`,
      bodyText: `Your submission "${row.subject}" is now "${nextStatus}".${nextRemarks ? ` Note: ${nextRemarks}` : ''}`
    });

    const updatedRow = targetDb.prepare('SELECT * FROM public_submissions WHERE communication_id = ?').get(row.communication_id) as Record<string, any>;
    const msgRows = targetDb
      .prepare('SELECT * FROM public_submission_messages WHERE communication_id = ? ORDER BY created_at ASC')
      .all(row.communication_id) as Array<Record<string, any>>;
    const normalized = normalizePublicSubmission(updatedRow, msgRows);

    broadcastWs(isTest ? 'test' : 'prod', 'ws:public_updated', normalized, (meta) => meta.roleType === 'main_admin');
    if (!isTest) {
      addAuditLog(adminCheck.actorName, `PUBLIC SUBMISSION ${row.communication_id} -> ${nextStatus}`);
    }

    return res.json({ submission: normalized, notificationResult: notifResult });
  });

  app.post('/api/kect/public-chat/admin/submissions/:id/reply', async (req, res) => {
    const isTest = isTestModeRequest(req);
    const targetDb = resolveChatDb(isTest);
    const adminCheck = isMainAdminForPublicDesk(targetDb, req);
    if (!adminCheck.allowed) {
      return res.status(403).json({ error: 'Only Main Admin can reply directly to Public Suggestions & Complaints.' });
    }

    const row = targetDb.prepare('SELECT * FROM public_submissions WHERE communication_id = ?').get(req.params.id) as
      | Record<string, any>
      | undefined;
    if (!row) return res.status(404).json({ error: 'Public submission not found.' });

    const { messageText, attachmentId, dispatchExternal = true } = req.body || {};
    if (!messageText && !attachmentId) {
      return res.status(400).json({ error: 'Reply message text or file attachment is required.' });
    }

    let attachmentMeta = null;
    if (attachmentId) {
      const fRow = targetDb
        .prepare('SELECT id, file_name, mime_type, file_ext, size_bytes, uploaded_by, uploaded_at FROM public_submission_files WHERE id = ?')
        .get(attachmentId) as Record<string, any> | undefined;
      if (fRow) {
        targetDb.prepare('UPDATE public_submission_files SET communication_id = ? WHERE id = ?').run(row.communication_id, attachmentId);
        attachmentMeta = {
          id: fRow.id,
          fileName: fRow.file_name,
          mimeType: fRow.mime_type,
          fileExt: fRow.file_ext,
          sizeBytes: fRow.size_bytes,
          uploadedBy: fRow.uploaded_by,
          uploadedAt: fRow.uploaded_at
        };
      }
    }

    let deliveryResult: { channel: string; status: string; detail: string } = {
      channel: 'Portal Thread',
      status: 'Portal Thread Only',
      detail: 'Reply saved to secure submission thread.'
    };
    if (dispatchExternal) {
      deliveryResult = await dispatchHonestPublicNotification({
        preferredMethod: row.preferred_method,
        mobile: row.mobile,
        email: row.email || undefined,
        subject: `Reply from KECTINDIA Main Admin (${row.communication_id})`,
        bodyText: String(messageText || '').trim()
      });
    }

    const msgId = `PMSG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    targetDb
      .prepare(
        `INSERT INTO public_submission_messages (
          id, communication_id, sender_role, sender_name, message_text,
          attachment_id, attachment_meta_json, delivery_channel, delivery_status, delivery_note, created_at
        ) VALUES (?, ?, 'main_admin', ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        msgId,
        row.communication_id,
        adminCheck.actorName,
        String(messageText || (attachmentMeta ? `Shared ${attachmentMeta.fileName}` : '')).trim(),
        attachmentId || null,
        attachmentMeta ? JSON.stringify(attachmentMeta) : null,
        deliveryResult.channel,
        deliveryResult.status,
        deliveryResult.detail,
        now
      );

    const history = row.history_json ? JSON.parse(row.history_json) : [];
    history.push({
      timestamp: now,
      actor: adminCheck.actorName,
      action: `Main Admin Replied (${deliveryResult.channel}: ${deliveryResult.status})`,
      note: String(messageText || '').slice(0, 120)
    });
    targetDb
      .prepare('UPDATE public_submissions SET history_json = ?, updated_at = ? WHERE communication_id = ?')
      .run(JSON.stringify(history), now, row.communication_id);

    const savedMsg = normalizePublicMessage(
      targetDb.prepare('SELECT * FROM public_submission_messages WHERE id = ?').get(msgId) as Record<string, any>
    );
    broadcastWs(isTest ? 'test' : 'prod', 'ws:public_message', savedMsg, (meta) => meta.roleType === 'main_admin');

    return res.status(201).json({ message: savedMsg, deliveryResult });
  });

  // =========================================================================
  // KECTINDIA DATABASE ACCESS SECURITY (MAIN ADMIN ONLY, NO DEFAULT PASSWORD)
  // =========================================================================
  function hashDbPassword(password: string, salt?: string): { hash: string; salt: string } {
    const useSalt = salt || crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
    return { hash: derived, salt: useSalt };
  }

  function verifyDbPassword(password: string, expectedHash: string, salt: string): boolean {
    try {
      const derived = crypto.scryptSync(password, salt, 64);
      const expected = Buffer.from(expectedHash, 'hex');
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  function getDbConfigRow() {
    return securityDb
      .prepare('SELECT id, password_hash, salt, updated_at, updated_by FROM db_access_config WHERE id = ?')
      .get('primary') as
      | { id: string; password_hash: string | null; salt: string | null; updated_at: string; updated_by: string }
      | undefined;
  }

  function getDbAccessSessionTtlMinutes(): number {
    const parsed = Number(process.env.DB_ACCESS_SESSION_TTL_MINUTES || 120);
    if (!Number.isFinite(parsed) || parsed < 5) return 120;
    return Math.min(parsed, 1440);
  }

  function isDbAccessAuthorized(
    req: express.Request
  ): { authorized: boolean; session: AdminSessionRow | null; dbToken: string; expiresAt?: string | null } {
    const session = getAdminSession(req);
    const dbToken = String(req.headers['x-kect-db-token'] || '').trim();
    if (!session || session.role !== 'main_admin' || !dbToken) {
      return { authorized: false, session, dbToken };
    }
    const cfg = getDbConfigRow();
    if (!cfg || !cfg.password_hash || !cfg.salt) {
      return { authorized: false, session, dbToken };
    }
    const dbSess = securityDb
      .prepare('SELECT token, admin_token, created_at, expires_at FROM db_access_sessions WHERE token = ?')
      .get(dbToken) as
      | { token: string; admin_token: string; created_at: string; expires_at: string | null }
      | undefined;
    if (!dbSess || dbSess.admin_token !== session.token) {
      return { authorized: false, session, dbToken };
    }

    const nowMs = Date.now();
    let expMs = dbSess.expires_at ? Date.parse(dbSess.expires_at) : NaN;
    if (!Number.isFinite(expMs) && dbSess.created_at) {
      expMs = Date.parse(dbSess.created_at) + getDbAccessSessionTtlMinutes() * 60 * 1000;
    }
    if (!Number.isFinite(expMs) || expMs <= nowMs) {
      securityDb.prepare('DELETE FROM db_access_sessions WHERE token = ?').run(dbToken);
      return { authorized: false, session, dbToken, expiresAt: null };
    }

    return {
      authorized: true,
      session,
      dbToken,
      expiresAt: new Date(expMs).toISOString()
    };
  }

  app.get('/api/kect/db/status', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    const session = auth.session || getAdminSession(req);
    const isMainAdmin = Boolean(session && session.role === 'main_admin');
    if (!isMainAdmin) {
      return res.json({
        authorized: false,
        redacted: true,
        sessionTtlMinutes: getDbAccessSessionTtlMinutes()
      });
    }
    const cfg = getDbConfigRow();
    return res.json({
      configured: Boolean(cfg && cfg.password_hash && cfg.salt),
      updatedAt: cfg?.updated_at || null,
      authorized: auth.authorized,
      expiresAt: auth.authorized ? auth.expiresAt || null : null,
      sessionTtlMinutes: getDbAccessSessionTtlMinutes(),
      redacted: false
    });
  });

  // Main Admin creates, changes, or resets the Database Access Password (zero default password)
  app.post('/api/kect/admin/db-password', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Main Admin authentication required.' });
    }
    if (session.role !== 'main_admin') {
      addDualSecurityAuditLog(session.display_name, `BLOCKED DB PASSWORD ACTION: Unauthorized role (${session.role})`);
      return res.status(403).json({
        error: 'Forbidden: Only authenticated Main Admin users can create, change, or reset the Database Access Password.'
      });
    }

    const { action = 'set', newPassword } = req.body || {};
    const now = new Date().toISOString();

    if (action === 'reset') {
      securityDb.prepare('DELETE FROM db_access_config WHERE id = ?').run('primary');
      securityDb.prepare('DELETE FROM db_access_sessions').run();
      addDualSecurityAuditLog(session.display_name, 'DB ACCESS PASSWORD RESET: Password cleared; database locked until Main Admin sets a new password.');
      return res.json({
        configured: false,
        reset: true,
        updatedAt: now
      });
    }

    const pwd = typeof newPassword === 'string' ? newPassword : '';
    if (pwd.length < 8) {
      return res.status(400).json({ error: 'Database Access Password must be at least 8 characters long.' });
    }

    const { hash, salt } = hashDbPassword(pwd);
    securityDb.prepare(
      `INSERT OR REPLACE INTO db_access_config (id, password_hash, salt, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?)`
    ).run('primary', hash, salt, now, session.display_name);

    // Invalidate existing DB sessions so only callers who sign in with the new password gain access
    securityDb.prepare('DELETE FROM db_access_sessions').run();
    addDualSecurityAuditLog(session.display_name, 'DB ACCESS PASSWORD UPDATED by Main Admin.');

    return res.json({
      configured: true,
      updatedAt: now
    });
  });

  app.post('/api/kect/db/login', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const { mainAdminEmail, mainAdminPassword, dbPassword } = req.body || {};
    const existingSession = getAdminSession(req);

    // Strictly reject non-main-admin authenticated roles (e.g. State Admin / District Admin)
    if (existingSession && existingSession.role !== 'main_admin') {
      addAuditLog(existingSession.display_name, `BLOCKED DB ACCESS ATTEMPT by ${existingSession.role}`);
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${existingSession.role}:${existingSession.display_name}`,
        sourceIp: clientIp,
        userAgent,
        summary: `Non-Main-Admin role (${existingSession.role}) attempted to access protected KECTINDIA Database.`
      });
      return res.status(403).json({
        error: 'Access Denied: State Admins, District Admins, and Registered Members cannot access the KECTINDIA Database.'
      });
    }

    let mainAdminSession: AdminSessionRow | null = existingSession;
    if (!mainAdminSession) {
      const verification = verifyMainAdminCredentials(
        String(mainAdminEmail || ''),
        String(mainAdminPassword || '')
      );
      if (!verification.ok) {
        void securityAlerts.trackAuthFailure({
          scope: 'db_access',
          identifier: String(mainAdminEmail || '').trim() || 'empty-email',
          sourceIp: clientIp,
          userAgent,
          reason: verification.error || 'Failed Main Admin credentials on DB login',
          unauthorizedTarget: true
        });
        return res.status(verification.status).json({
          error: verification.error,
          code: verification.code
        });
      }
      if (verification.row.mfa_enabled === 1) {
        return res.status(401).json({
          error: 'Multi-Factor Authentication (MFA) is active. Sign in via Main Admin Login first.',
          code: 'MFA_REQUIRED'
        });
      }
      const token = crypto.randomBytes(32).toString('hex');
      const now = new Date().toISOString();
      const expiresAt = computeSessionExpiryIso(getMainAdminSessionTtlMinutes());
      securityDb.prepare(
        `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, username, created_at, expires_at, last_seen_at)
         VALUES (?, 'main_admin', ?, NULL, NULL, NULL, NULL, ?, ?, ?, ?)`
      ).run(token, verification.row.display_name, verification.row.email, now, expiresAt, now);
      mainAdminSession = {
        token,
        role: 'main_admin',
        display_name: verification.row.display_name,
        assigned_state: null,
        assigned_district: null,
        assigned_mandal: null,
        assigned_village: null,
        member_id: null,
        username: verification.row.email,
        permissions_json: null,
        created_at: now,
        expires_at: expiresAt,
        last_seen_at: now
      };
    }

    const activeMainAdmin: AdminSessionRow = mainAdminSession;

    const cfg = getDbConfigRow();
    if (!cfg || !cfg.password_hash || !cfg.salt) {
      return res.status(403).json({
        error: 'No Database Access Password is set yet. Main Admin must create a Database Access Password inside the Dashboard first.'
      });
    }

    const pwd = typeof dbPassword === 'string' ? dbPassword : '';
    if (!pwd || !verifyDbPassword(pwd, cfg.password_hash, cfg.salt)) {
      addDualSecurityAuditLog(activeMainAdmin.display_name, 'FAILED DB ACCESS LOGIN: Incorrect database access password');
      void securityAlerts.trackAuthFailure({
        scope: 'db_access',
        identifier: activeMainAdmin.username || activeMainAdmin.display_name,
        sourceIp: clientIp,
        userAgent,
        reason: 'Incorrect KECTINDIA Database access password',
        unauthorizedTarget: true
      });
      return res.status(401).json({ error: 'Invalid Database Access Password.' });
    }

    const dbToken = crypto.randomBytes(28).toString('hex');
    const now = new Date().toISOString();
    const dbSessionExpiresAt = new Date(Date.now() + getDbAccessSessionTtlMinutes() * 60 * 1000).toISOString();
    securityDb
      .prepare('DELETE FROM db_access_sessions WHERE expires_at IS NOT NULL AND expires_at <= ?')
      .run(now);
    securityDb
      .prepare('INSERT INTO db_access_sessions (token, admin_token, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(dbToken, activeMainAdmin.token, now, dbSessionExpiresAt);

    addDualSecurityAuditLog(activeMainAdmin.display_name, 'AUTHORIZED DB ACCESS SESSION STARTED');

    return res.json({
      dbToken,
      expiresAt: dbSessionExpiresAt,
      adminSession: {
        token: activeMainAdmin.token,
        role: 'main_admin',
        displayName: activeMainAdmin.display_name,
        authenticatedAt: now
      }
    });
  });

  app.post('/api/kect/db/logout', (req, res) => {
    const dbToken = String(req.headers['x-kect-db-token'] || '').trim();
    if (dbToken) {
      securityDb.prepare('DELETE FROM db_access_sessions WHERE token = ?').run(dbToken);
    }
    return res.json({ loggedOut: true });
  });

  const DB_SAFE_TABLES = new Set([
    'applications',
    'team_members',
    'cod_records',
    'village_projects',
    'state_pc_records',
    'notifications',
    'documents',
    'audit_logs',
    'geo_chairmen',
    'geo_committee_members',
    'geo_media_items',
    'geo_live_cameras',
    'geo_units',
    'admin_wing_members',
    'public_submissions'
  ]);

  const REDACTED_SECRET_COLUMNS = new Set([
    'password_hash',
    'password_salt',
    'salt',
    'recovery_secret_hash',
    'recovery_secret_salt',
    'mfa_secret',
    'mfa_pending_secret',
    'mfa_backup_hashes_json',
    'otp_hash',
    'otp_salt',
    'reset_token',
    'token',
    'admin_token',
    'chat_token',
    'secret'
  ]);

  function sanitizeDbTableRows(tableName: string, inputRows: Array<Record<string, unknown>>) {
    return inputRows.map((row) => {
      const clone: Record<string, unknown> = { ...row };
      for (const secretCol of REDACTED_SECRET_COLUMNS) {
        if (secretCol in clone) {
          clone[secretCol] = clone[secretCol] ? '[REDACTED_SECRET]' : null;
        }
      }
      if (
        (tableName === 'documents' ||
          tableName === 'chat_files' ||
          tableName === 'public_submission_files' ||
          tableName === 'kect_media_archive') &&
        'data_url' in clone
      ) {
        clone.data_url = '[BINARY_DATA_OMITTED]';
      }
      return clone;
    });
  }

  function listSafeTablesForDatabase(targetDb: DatabaseSync, dbKey: string): string[] {
    if (dbKey === 'kect_india') {
      return Array.from(DB_SAFE_TABLES);
    }
    const rows = targetDb
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")
      .all() as Array<{ name: string }>;
    return rows.map((r) => r.name);
  }

  function readSanitizedRowsForTable(targetDb: DatabaseSync, tableName: string, limit?: number): Array<Record<string, unknown>> {
    const limitClause = limit && limit > 0 ? ` LIMIT ${Math.floor(limit)}` : '';
    if (tableName === 'documents') {
      return targetDb
        .prepare(
          `SELECT id, application_id, doc_type, label, file_name, mime_type, size_bytes, uploaded_at FROM documents ORDER BY uploaded_at DESC${limitClause}`
        )
        .all() as Array<Record<string, unknown>>;
    }
    if (tableName === 'audit_logs' || tableName === 'central_audit_logs' || tableName === 'kota_group_audit_logs') {
      return targetDb
        .prepare(`SELECT id, timestamp, actor, entry FROM "${tableName}" ORDER BY id DESC${limitClause}`)
        .all() as Array<Record<string, unknown>>;
    }
    const raw = targetDb.prepare(`SELECT * FROM "${tableName}"${limitClause}`).all() as Array<Record<string, unknown>>;
    return sanitizeDbTableRows(tableName, raw);
  }

  app.get('/api/kect/db/databases', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    if (!auth.authorized || !auth.session) {
      return res.status(403).json({
        error: 'Forbidden: Multi-database list requires authenticated Main Admin + valid Database Access login.'
      });
    }

    const databases = dbRegistry.listDescriptors().map((desc) => {
      const targetDb = dbRegistry.getRawHandle(desc.key);
      const tables = listSafeTablesForDatabase(targetDb, desc.key);
      let rowCountTotal = 0;
      for (const tbl of tables) {
        try {
          const c = targetDb.prepare(`SELECT COUNT(*) AS cnt FROM "${tbl}"`).get() as { cnt?: number } | undefined;
          rowCountTotal += Number(c?.cnt || 0);
        } catch {
          // ignore
        }
      }
      return {
        dbKey: desc.key,
        label: desc.label,
        kind: desc.kind,
        dbFile: desc.relativePath,
        tableCount: tables.length,
        rowCountTotal,
        tables,
        writableInConsole: desc.key === 'kect_india'
      };
    });

    return res.json({
      databases,
      fetchedAt: new Date().toISOString()
    });
  });

  app.get('/api/kect/db/records', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    if (!auth.authorized || !auth.session) {
      return res.status(403).json({
        error: 'Forbidden: Protected database records require authenticated Main Admin + valid Database Access login.'
      });
    }

    const dbKey = String(req.query.dbKey || 'kect_india').trim();
    if (!dbRegistry.hasDatabase(dbKey)) {
      return res.status(404).json({ error: `Unknown database key "${dbKey}".` });
    }

    const targetDb = dbRegistry.getRawHandle(dbKey);
    const descriptor = dbRegistry.getDescriptor(dbKey);
    const allowedTables = listSafeTablesForDatabase(targetDb, dbKey);
    const requestedTable = req.query.table ? String(req.query.table).trim() : '';
    const table = requestedTable || allowedTables[0] || '';

    if (!table || !allowedTables.includes(table)) {
      return res.status(400).json({ error: `Invalid table "${table}" for database "${dbKey}".` });
    }

    const counts: Record<string, number> = {};
    for (const tbl of allowedTables) {
      try {
        const c = targetDb.prepare(`SELECT COUNT(*) as cnt FROM "${tbl}"`).get() as { cnt: number };
        counts[tbl] = c.cnt;
      } catch {
        counts[tbl] = 0;
      }
    }

    const rows = readSanitizedRowsForTable(targetDb, table, table === 'audit_logs' ? 300 : 500);

    return res.json({
      dbKey,
      dbLabel: descriptor?.label || dbKey,
      dbFile: descriptor?.relativePath || '',
      readOnlyInConsole: dbKey !== 'kect_india',
      tables: allowedTables,
      table,
      counts,
      rows,
      fetchedAt: new Date().toISOString()
    });
  });

  app.patch('/api/kect/db/records/:table/:id', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    if (!auth.authorized || !auth.session) {
      return res.status(403).json({ error: 'Forbidden: Only authenticated Main Admin Database Access can edit database records.' });
    }

    const { table, id } = req.params;
    const updates = req.body || {};
    const now = new Date().toISOString();

    if (table === 'applications') {
      const row = db.prepare('SELECT payload_json FROM applications WHERE application_id = ?').get(id) as
        | { payload_json: string }
        | undefined;
      if (!row) return res.status(404).json({ error: 'Application record not found.' });
      const obj = JSON.parse(row.payload_json);
      if (typeof updates.status === 'string') obj.status = updates.status;
      if (typeof updates.fullName === 'string') obj.fullName = updates.fullName;
      if (typeof updates.state === 'string') obj.state = updates.state;
      if (typeof updates.district === 'string') obj.district = updates.district;
      if (typeof updates.mandal === 'string') obj.mandal = updates.mandal;
      if (typeof updates.village === 'string') obj.village = updates.village;
      obj.updatedAt = now;
      db.prepare('UPDATE applications SET status = ?, state = ?, district = ?, mandal = ?, village = ?, payload_json = ? WHERE application_id = ?').run(
        obj.status,
        obj.state || '',
        obj.district || '',
        obj.mandal || '',
        obj.village || '',
        JSON.stringify(obj),
        id
      );
      addAuditLog(auth.session.display_name, `DB CONSOLE EDITED applications/${id}`);
      return res.json({ updated: true, row: obj });
    }

    if (table === 'village_projects') {
      const row = db.prepare('SELECT payload_json FROM village_projects WHERE id = ?').get(id) as
        | { payload_json: string }
        | undefined;
      if (!row) return res.status(404).json({ error: 'Project record not found.' });
      const obj = JSON.parse(row.payload_json);
      if (typeof updates.title === 'string') obj.title = updates.title;
      if (typeof updates.status === 'string') obj.status = updates.status;
      if (typeof updates.description === 'string') obj.description = updates.description;
      obj.updatedAt = now;
      db.prepare('UPDATE village_projects SET title = ?, status = ?, updated_at = ?, payload_json = ? WHERE id = ?').run(
        obj.title,
        obj.status,
        now,
        JSON.stringify(obj),
        id
      );
      addAuditLog(auth.session.display_name, `DB CONSOLE EDITED village_projects/${id}`);
      return res.json({ updated: true, row: obj });
    }

    if (table === 'geo_chairmen') {
      const row = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(id) as Record<string, any> | undefined;
      if (!row) return res.status(404).json({ error: 'Chairman record not found.' });
      const nextName = typeof updates.chairmanName === 'string' && updates.chairmanName.trim() ? updates.chairmanName.trim() : row.chairman_name;
      db.prepare('UPDATE geo_chairmen SET chairman_name = ?, updated_by = ?, updated_at = ? WHERE geo_id = ?').run(
        nextName,
        auth.session.display_name,
        now,
        id
      );
      addAuditLog(auth.session.display_name, `DB CONSOLE EDITED geo_chairmen/${id}`);
      return res.json({ updated: true });
    }

    return res.status(400).json({ error: `Direct DB edit not enabled for table "${table}".` });
  });

  app.delete('/api/kect/db/records/:table/:id', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    if (!auth.authorized || !auth.session) {
      return res.status(403).json({ error: 'Forbidden: Only authenticated Main Admin Database Access can delete database records.' });
    }

    const { table, id } = req.params;
    const pkMap: Record<string, string> = {
      applications: 'application_id',
      team_members: 'member_id',
      cod_records: 'cod_number',
      village_projects: 'id',
      state_pc_records: 'id',
      notifications: 'id',
      documents: 'id',
      geo_chairmen: 'geo_id',
      geo_committee_members: 'id',
      geo_media_items: 'id',
      geo_live_cameras: 'id',
      geo_units: 'geo_id',
      public_submissions: 'communication_id'
    };

    const pkCol = pkMap[table];
    if (!pkCol) {
      return res.status(400).json({ error: `Deletion not allowed on table "${table}".` });
    }

    const info = db.prepare(`DELETE FROM ${table} WHERE ${pkCol} = ?`).run(id);
    if (table === 'applications') {
      db.prepare('DELETE FROM team_members WHERE application_id = ?').run(id);
      db.prepare('DELETE FROM documents WHERE application_id = ?').run(id);
    }

    addAuditLog(auth.session.display_name, `DB CONSOLE DELETED ${table}/${id} (changes: ${info.changes})`);
    return res.json({ deleted: info.changes > 0 });
  });

  app.get('/api/kect/db/export', (req, res) => {
    const auth = isDbAccessAuthorized(req);
    if (!auth.authorized || !auth.session) {
      return res.status(403).json({
        error: 'Forbidden: Database download/export is strictly restricted to authenticated Main Admin Database Access.'
      });
    }

    const dbKey = String(req.query.dbKey || 'kect_india').trim();
    const requestedTable = String(req.query.table || 'all').trim();

    if (dbKey === 'all') {
      const databases: Record<string, unknown> = {};
      for (const desc of dbRegistry.listDescriptors()) {
        const targetDb = dbRegistry.getRawHandle(desc.key);
        const tables = listSafeTablesForDatabase(targetDb, desc.key);
        const tableData: Record<string, unknown> = {};
        for (const tbl of tables) {
          tableData[tbl] = readSanitizedRowsForTable(targetDb, tbl);
        }
        databases[desc.key] = {
          label: desc.label,
          kind: desc.kind,
          dbFile: desc.relativePath,
          tables: tableData
        };
      }
      addDualSecurityAuditLog(auth.session.display_name, 'MULTI-DB SANITIZED EXPORTED (all registered databases)');
      return res.json({
        exportedAt: new Date().toISOString(),
        exportedBy: auth.session.display_name,
        dbKey: 'all',
        databases
      });
    }

    if (!dbRegistry.hasDatabase(dbKey)) {
      return res.status(404).json({ error: `Unknown database key "${dbKey}".` });
    }

    const targetDb = dbRegistry.getRawHandle(dbKey);
    const descriptor = dbRegistry.getDescriptor(dbKey);
    const allowedTables = listSafeTablesForDatabase(targetDb, dbKey);

    const payload: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      exportedBy: auth.session.display_name,
      dbKey,
      dbLabel: descriptor?.label || dbKey,
      dbFile: descriptor?.relativePath || ''
    };

    if (requestedTable === 'all') {
      for (const tbl of allowedTables) {
        payload[tbl] = readSanitizedRowsForTable(targetDb, tbl);
      }
    } else if (allowedTables.includes(requestedTable)) {
      payload[requestedTable] = readSanitizedRowsForTable(targetDb, requestedTable);
    } else {
      return res.status(400).json({ error: 'Invalid table requested for export.' });
    }

    addDualSecurityAuditLog(auth.session.display_name, `DB CONSOLE EXPORTED (${dbKey}/${requestedTable})`);
    return res.json(payload);
  });

  // =========================================================================
  // GEOGRAPHICAL UNIT LAYOUT DATA (CHAIRMAN, COMMITTEE, PROJECTS, GALLERY, LIVE CAM)
  // =========================================================================
  function geoSlug(val?: string): string {
    return String(val || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function buildGeoId(level: string, state: string, district?: string, mandal?: string, village?: string): string {
    const l = (level || 'state').trim().toLowerCase();
    const parts = [l, geoSlug(state)];
    if (l === 'district' || l === 'mandal' || l === 'village') parts.push(geoSlug(district));
    if (l === 'mandal' || l === 'village') parts.push(geoSlug(mandal));
    if (l === 'village') parts.push(geoSlug(village));
    return parts.join(':');
  }

  function roleTitleForLevel(level: string): string {
    switch (level) {
      case 'state':
        return 'STATE COMMITTEE CHAIRMAN';
      case 'district':
        return 'DISTRICT COMMITTEE CHAIRMAN';
      case 'mandal':
        return 'TALUKA / BLOCK / MANDAL COMMITTEE CHAIRMAN';
      case 'village':
        return 'VILLAGE COMMITTEE';
      default:
        return 'STATE COMMITTEE CHAIRMAN';
    }
  }

  app.get('/api/kect/geo/layout-data', (req, res) => {
    const level = String(req.query.level || 'state').trim().toLowerCase();
    const state = String(req.query.state || '').trim();
    const district = String(req.query.district || '').trim();
    const mandal = String(req.query.mandal || '').trim();
    const village = String(req.query.village || '').trim();

    if (!state || !['state', 'district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid level (state/district/mandal/village) and state are required.' });
    }

    const session = getAdminSession(req);
    const isMain = session?.role === 'main_admin';
    const geoId = buildGeoId(level, state, district, mandal, village);

    const chRow = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(geoId) as Record<string, any> | undefined;
    const rawName = chRow?.chairman_name ? String(chRow.chairman_name).trim() : '';
    const isApprovedAndActive =
      Boolean(chRow) &&
      (chRow?.approval_status || 'Approved') === 'Approved' &&
      (chRow?.is_active ?? 1) === 1;
    const isAppointedName = Boolean(rawName) && rawName.toLowerCase() !== 'xxxxx';
    const visibleToPublic = isApprovedAndActive && isAppointedName;

    const chairman = {
      geoId,
      level,
      state,
      district: district || undefined,
      mandal: mandal || undefined,
      village: village || undefined,
      chairmanName: isMain
        ? isAppointedName
          ? rawName
          : 'XXXXX'
        : visibleToPublic
        ? rawName
        : 'XXXXX',
      roleTitle: chRow?.designation && (isMain || visibleToPublic) ? chRow.designation : roleTitleForLevel(level),
      designation: isMain || visibleToPublic ? chRow?.designation || roleTitleForLevel(level) : roleTitleForLevel(level),
      memberId: isMain || visibleToPublic ? chRow?.member_id || undefined : undefined,
      photoUrl: isMain ? chRow?.photo_url || undefined : visibleToPublic ? chRow?.photo_url || undefined : undefined,
      appointmentDate: isMain || visibleToPublic ? chRow?.appointment_date || undefined : undefined,
      approvalStatus: isMain ? chRow?.approval_status || 'Pending' : visibleToPublic ? 'Approved' : 'Pending',
      isActive: isMain ? (chRow?.is_active ?? 1) === 1 : visibleToPublic,
      updatedBy: isMain ? chRow?.updated_by || undefined : undefined,
      updatedAt: isMain ? chRow?.updated_at || undefined : undefined
    };

    const commRows = db
      .prepare('SELECT * FROM geo_committee_members WHERE geo_id = ? ORDER BY hierarchy_rank ASC, created_at ASC')
      .all(geoId) as Array<Record<string, any>>;

    const committeeMembers = commRows
      .filter((r) => isMain || r.is_approved === 1)
      .map((r) => ({
        id: r.id,
        geoId: r.geo_id,
        level: r.level,
        state: r.state,
        district: r.district || '',
        mandal: r.mandal || '',
        village: r.village || '',
        fullName: r.full_name,
        designation: r.designation,
        hierarchyRank: r.hierarchy_rank,
        photoUrl: r.photo_url || '',
        isApproved: r.is_approved === 1,
        createdBy: r.created_by,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }));

    const mediaRows = db
      .prepare('SELECT * FROM geo_media_items WHERE geo_id = ? ORDER BY created_at DESC')
      .all(geoId) as Array<Record<string, any>>;

    const mediaItems = mediaRows
      .filter((r) => isMain || r.is_public === 1)
      .map((r) => ({
        id: r.id,
        geoId: r.geo_id,
        level: r.level,
        state: r.state,
        district: r.district || '',
        mandal: r.mandal || '',
        village: r.village || '',
        projectCategory: r.project_category || undefined,
        mediaType: r.media_type,
        title: isMain ? r.title : maskFreeTextPii(r.title),
        mediaUrl: r.media_url,
        caption: isMain ? r.caption || '' : maskFreeTextPii(r.caption || ''),
        isPublic: r.is_public === 1,
        createdBy: r.created_by,
        createdAt: r.created_at
      }));

    const camRows = db
      .prepare('SELECT * FROM geo_live_cameras WHERE geo_id = ? ORDER BY updated_at DESC')
      .all(geoId) as Array<Record<string, any>>;

    const liveCameras = camRows
      .filter((r) => isMain || (r.is_authorized === 1 && r.is_public === 1 && Boolean(r.stream_url)))
      .map((r) => ({
        id: r.id,
        geoId: r.geo_id,
        level: r.level,
        state: r.state,
        district: r.district || '',
        mandal: r.mandal || '',
        village: r.village || '',
        title: r.title,
        streamUrl: r.stream_url || undefined,
        isAuthorized: r.is_authorized === 1,
        isPublic: r.is_public === 1,
        statusNote: r.status_note || undefined,
        updatedBy: r.updated_by || undefined,
        updatedAt: r.updated_at || undefined
      }));

    return res.json({
      geoId,
      level,
      chairman,
      committeeMembers,
      mediaItems,
      liveCameras
    });
  });

  app.put('/api/kect/geo/chairman', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can edit Committee Chairman names.' });
    }

    const { level, state, district = '', mandal = '', village = '', chairmanName, photoUrl, photoAction = 'keep' } = req.body || {};
    if (!level || !state || !String(chairmanName || '').trim()) {
      return res.status(400).json({ error: 'Level, State, and Chairman name are required.' });
    }

    const geoId = buildGeoId(level, state, district, mandal, village);
    const existing = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(geoId) as Record<string, any> | undefined;
    const now = new Date().toISOString();
    const cleanName = String(chairmanName).trim();

    let nextPhoto: string | null = existing?.photo_url || null;
    if (photoAction === 'remove') {
      if (existing?.photo_url) {
        archiveUploadedMedia('geo_chairman', geoId, existing.photo_url, session.display_name);
      }
      nextPhoto = null;
    } else if (photoAction === 'replace' || (typeof photoUrl === 'string' && photoUrl.trim().length > 0 && photoAction !== 'keep')) {
      const candidate = String(photoUrl || '').trim() || null;
      if (existing?.photo_url && candidate && existing.photo_url !== candidate) {
        archiveUploadedMedia('geo_chairman', geoId, existing.photo_url, session.display_name);
      }
      if (candidate) {
        archiveUploadedMedia('geo_chairman', geoId, candidate, session.display_name);
      }
      nextPhoto = candidate;
    } else if (typeof photoUrl === 'string' && photoUrl.trim().length > 0) {
      nextPhoto = photoUrl.trim();
    }

    db.prepare(
      `INSERT INTO geo_chairmen (
        geo_id, level, state, district, mandal, village, chairman_name, photo_url,
        designation, member_id, contact_details, email, appointment_date, approval_status, is_active,
        username, password_hash, password_salt, updated_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Approved', 1, ?, ?, ?, ?, ?)
      ON CONFLICT(geo_id) DO UPDATE SET
        chairman_name = excluded.chairman_name,
        photo_url = excluded.photo_url,
        approval_status = 'Approved',
        is_active = 1,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at`
    ).run(
      geoId,
      level,
      state,
      district,
      mandal,
      village,
      cleanName,
      nextPhoto,
      existing?.designation || roleTitleForLevel(level),
      existing?.member_id || null,
      existing?.contact_details || null,
      existing?.email || null,
      existing?.appointment_date || null,
      existing?.username || null,
      existing?.password_hash || null,
      existing?.password_salt || null,
      session.display_name,
      now
    );

    addAuditLog(session.display_name, `CHAIRMAN UPDATED: ${geoId} -> ${cleanName}`);

    return res.json({
      chairman: {
        geoId,
        level,
        state,
        district: district || undefined,
        mandal: mandal || undefined,
        village: village || undefined,
        chairmanName: cleanName,
        roleTitle: existing?.designation || roleTitleForLevel(level),
        designation: existing?.designation || roleTitleForLevel(level),
        memberId: existing?.member_id || undefined,
        photoUrl: nextPhoto || undefined,
        approvalStatus: 'Approved',
        isActive: true,
        updatedBy: session.display_name,
        updatedAt: now
      }
    });
  });

  app.post('/api/kect/geo/committee', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can add or update Committee team members.' });
    }

    const {
      id,
      level,
      state,
      district = '',
      mandal = '',
      village = '',
      fullName,
      designation,
      hierarchyRank = 10,
      photoUrl = '',
      isApproved = true
    } = req.body || {};

    if (!level || !state || !String(fullName || '').trim() || !String(designation || '').trim()) {
      return res.status(400).json({ error: 'Level, State, Member Name, and Designation are required.' });
    }

    const geoId = buildGeoId(level, state, district, mandal, village);
    const memberId = id || `GCM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT OR REPLACE INTO geo_committee_members (
        id, geo_id, level, state, district, mandal, village,
        full_name, designation, hierarchy_rank, photo_url, is_approved,
        created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT created_at FROM geo_committee_members WHERE id = ?), ?), ?)`
    ).run(
      memberId,
      geoId,
      level,
      state,
      district,
      mandal,
      village,
      String(fullName).trim(),
      String(designation).trim(),
      Number(hierarchyRank || 10),
      photoUrl || null,
      isApproved ? 1 : 0,
      session.display_name,
      memberId,
      now,
      now
    );

    addAuditLog(session.display_name, `GEO COMMITTEE MEMBER SAVED: ${fullName} (${designation}) @ ${geoId}`);

    return res.status(201).json({
      member: {
        id: memberId,
        geoId,
        level,
        state,
        district,
        mandal,
        village,
        fullName: String(fullName).trim(),
        designation: String(designation).trim(),
        hierarchyRank: Number(hierarchyRank || 10),
        photoUrl: photoUrl || '',
        isApproved: Boolean(isApproved),
        createdBy: session.display_name,
        createdAt: now,
        updatedAt: now
      }
    });
  });

  app.delete('/api/kect/geo/committee/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can remove Committee team members.' });
    }
    db.prepare('DELETE FROM geo_committee_members WHERE id = ?').run(req.params.id);
    addAuditLog(session.display_name, `GEO COMMITTEE MEMBER REMOVED: ${req.params.id}`);
    return res.json({ deleted: true });
  });

  app.post('/api/kect/geo/media', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({
        error: 'Forbidden: Only Super Main Admin can upload or manage State/District/Mandal/Village media.'
      });
    }

    const {
      level,
      state,
      district = '',
      mandal = '',
      village = '',
      projectCategory = '',
      mediaType,
      title,
      mediaUrl,
      caption = '',
      isPublic = true
    } = req.body || {};

    if (!level || !state || !['photo', 'video'].includes(mediaType) || !String(title || '').trim() || !String(mediaUrl || '').trim()) {
      return res.status(400).json({ error: 'Level, State, mediaType (photo/video), Title, and Media URL/File are required.' });
    }

    const geoId = buildGeoId(level, state, district, mandal, village);
    const id = `GMED-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO geo_media_items (
        id, geo_id, level, state, district, mandal, village,
        project_category, media_type, title, media_url, caption, is_public, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      geoId,
      level,
      state,
      district,
      mandal,
      village,
      projectCategory || null,
      mediaType,
      String(title).trim(),
      String(mediaUrl).trim(),
      String(caption || '').trim(),
      isPublic ? 1 : 0,
      session.display_name,
      now
    );

    addAuditLog(session.display_name, `GEO MEDIA ADDED (${mediaType}): ${title} @ ${geoId}`);

    return res.status(201).json({
      item: {
        id,
        geoId,
        level,
        state,
        district,
        mandal,
        village,
        projectCategory: projectCategory || undefined,
        mediaType,
        title: String(title).trim(),
        mediaUrl: String(mediaUrl).trim(),
        caption: String(caption || '').trim(),
        isPublic: Boolean(isPublic),
        createdBy: session.display_name,
        createdAt: now
      }
    });
  });

  app.delete('/api/kect/geo/media/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can delete gallery or project media.' });
    }
    db.prepare('DELETE FROM geo_media_items WHERE id = ?').run(req.params.id);
    addAuditLog(session.display_name, `GEO MEDIA DELETED: ${req.params.id}`);
    return res.json({ deleted: true });
  });

  app.put('/api/kect/geo/camera', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can configure Office Live Camera feeds.' });
    }

    const {
      level,
      state,
      district = '',
      mandal = '',
      village = '',
      title,
      streamUrl = '',
      isAuthorized = false,
      isPublic = false,
      statusNote = ''
    } = req.body || {};

    if (!level || !state) {
      return res.status(400).json({ error: 'Level and State are required.' });
    }

    const geoId = buildGeoId(level, state, district, mandal, village);
    const id = `CAM-${geoId}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT OR REPLACE INTO geo_live_cameras (
        id, geo_id, level, state, district, mandal, village,
        title, stream_url, is_authorized, is_public, status_note, updated_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      geoId,
      level,
      state,
      district,
      mandal,
      village,
      String(title || `${village || mandal || district || state} Office Live Camera`).trim(),
      String(streamUrl || '').trim() || null,
      isAuthorized ? 1 : 0,
      isPublic ? 1 : 0,
      String(statusNote || '').trim() || null,
      session.display_name,
      now
    );

    addAuditLog(session.display_name, `OFFICE LIVE CAMERA UPDATED: ${geoId} (auth=${Boolean(isAuthorized)}, public=${Boolean(isPublic)})`);

    return res.json({
      camera: {
        id,
        geoId,
        level,
        state,
        district,
        mandal,
        village,
        title: String(title || `${village || mandal || district || state} Office Live Camera`).trim(),
        streamUrl: String(streamUrl || '').trim() || undefined,
        isAuthorized: Boolean(isAuthorized),
        isPublic: Boolean(isPublic),
        statusNote: String(statusNote || '').trim() || undefined,
        updatedBy: session.display_name,
        updatedAt: now
      }
    });
  });

  app.post('/api/kect/geo/units', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can register new geographical units.' });
    }

    const { level, state, district = '', mandal = '', village = '' } = req.body || {};
    if (!level || !state || !['district', 'mandal', 'village'].includes(level)) {
      return res.status(400).json({ error: 'Valid level (district/mandal/village) and state are required.' });
    }
    if (level === 'district' && !district.trim()) {
      return res.status(400).json({ error: 'District name is required.' });
    }
    if (level === 'mandal' && (!district.trim() || !mandal.trim())) {
      return res.status(400).json({ error: 'District and Taluka / Block / Mandal names are required.' });
    }
    if (level === 'village' && (!district.trim() || !mandal.trim() || !village.trim())) {
      return res.status(400).json({ error: 'District, Taluka / Block / Mandal, and Village names are required.' });
    }

    const geoId = buildGeoId(level, state, district, mandal, village);
    const now = new Date().toISOString();

    db.prepare(
      `INSERT OR REPLACE INTO geo_units (geo_id, level, state, district, mandal, village, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(geoId, level, state.trim(), district.trim(), mandal.trim(), village.trim(), session.display_name, now);

    addAuditLog(session.display_name, `GEO UNIT REGISTERED: ${geoId}`);
    return res.status(201).json({ geoId, level, state, district, mandal, village });
  });

  // Also allow Main Admin to register Projects at ANY geographical level (State, District, Mandal, Village)
  app.post('/api/kect/geo/projects', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can register multi-level geographical projects.' });
    }

    const body = req.body || {};
    if (!body.state || !body.category || !body.title) {
      return res.status(400).json({ error: 'State, Project Category, and Project Title are required.' });
    }

    const now = new Date().toISOString();
    const id = body.id || `GPRJ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const proj = {
      id,
      state: String(body.state).trim(),
      district: String(body.district || '').trim(),
      parliamentaryConstituency: String(body.parliamentaryConstituency || '').trim(),
      assemblyConstituency: String(body.assemblyConstituency || '').trim(),
      mandal: String(body.mandal || '').trim(),
      village: String(body.village || '').trim(),
      category: String(body.category).trim(),
      title: String(body.title).trim(),
      description: String(body.description || '').trim(),
      status: body.status || 'Approved',
      leadMemberName: String(body.leadMemberName || session.display_name).trim(),
      leadMemberId: body.leadMemberId || '',
      beneficiariesCount: Number(body.beneficiariesCount || 0),
      budgetOrNotes: String(body.budgetOrNotes || '').trim(),
      createdBy: session.display_name,
      createdAt: now,
      updatedAt: now
    };

    db.prepare(
      `INSERT OR REPLACE INTO village_projects (
        id, state, district, parliamentary_constituency, assembly_constituency,
        mandal, village, category, title, status, updated_at, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      proj.id,
      proj.state,
      proj.district,
      proj.parliamentaryConstituency,
      proj.assemblyConstituency,
      proj.mandal,
      proj.village,
      proj.category,
      proj.title,
      proj.status,
      proj.updatedAt,
      JSON.stringify(proj)
    );

    addAuditLog(session.display_name, `GEO PROJECT SAVED: ${proj.id} (${proj.category} @ ${proj.state}/${proj.district || 'STATE'})`);
    return res.status(201).json({ project: proj });
  });

  app.delete('/api/kect/geo/projects/:id', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can delete projects.' });
    }
    db.prepare('DELETE FROM village_projects WHERE id = ?').run(req.params.id);
    addAuditLog(session.display_name, `GEO PROJECT DELETED: ${req.params.id}`);
    return res.json({ deleted: true });
  });

  // =========================================================================
  // ADMINISTRATION WING (10 MEMBERS) + STATE COMMITTEE CHAIRMEN (36 STATES/UTS)
  // + MEMBER / CHAIRMAN AUTHENTICATION & PASSWORD MANAGEMENT
  // =========================================================================
  const DEFAULT_WING_PERMISSIONS = {
    canViewStateChairmen: false,
    canManageGeoMedia: false,
    canViewApplications: false,
    canViewOwnAccount: true
  };

  function normalizeAdminWingPermissions(raw: unknown) {
    let parsed: Record<string, unknown> = {};
    if (typeof raw === 'string') {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = {};
      }
    } else if (raw && typeof raw === 'object') {
      parsed = raw as Record<string, unknown>;
    }
    return {
      canViewStateChairmen: Boolean(parsed.canViewStateChairmen),
      canManageGeoMedia: Boolean(parsed.canManageGeoMedia),
      canViewApplications: Boolean(parsed.canViewApplications),
      canViewOwnAccount: parsed.canViewOwnAccount !== false
    };
  }

  function serializeAdminWingRow(r: Record<string, any>, isMainAdmin = false) {
    return maskAdminWingRecord(
      {
        id: r.id,
        slotNumber: Number(r.slot_number),
        memberCode: r.member_code,
        fullName: r.full_name,
        designation: r.designation,
        department: r.department,
        state: r.state,
        district: r.district,
        contactDetails: r.contact_details,
        email: r.email,
        joiningDate: r.joining_date,
        photoUrl: r.photo_url || '',
        isActive: r.is_active === 1,
        username: r.username,
        hasPassword: Boolean(r.password_hash && r.password_salt),
        mustChangePassword: r.must_change_password === 1,
        permissions: normalizeAdminWingPermissions(r.permissions_json),
        createdBy: r.created_by,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      },
      isMainAdmin
    );
  }

  function serializeAdminWingPublicRow(r: Record<string, any>) {
    return {
      id: r.id,
      slotNumber: Number(r.slot_number),
      memberCode: r.member_code,
      fullName: r.full_name,
      designation: r.designation,
      department: r.department,
      state: r.state,
      district: r.district,
      joiningDate: r.joining_date,
      photoUrl: r.photo_url || '',
      isActive: true
    };
  }

  function serializeStateChairmanRow(r: Record<string, any>, includePrivate: boolean, isMainAdmin = true) {
    const rawName = r.chairman_name ? String(r.chairman_name).trim() : '';
    const isAppointed = Boolean(rawName) && rawName.toLowerCase() !== 'xxxxx';
    const approvalStatus = r.approval_status || 'Pending';
    const isActive = (r.is_active ?? 1) === 1;
    const isVisiblePublic = isAppointed && approvalStatus === 'Approved' && isActive;

    return {
      geoId: r.geo_id,
      level: 'state' as const,
      state: r.state,
      chairmanName: includePrivate ? (isAppointed ? rawName : 'XXXXX') : isVisiblePublic ? rawName : 'XXXXX',
      roleTitle: r.designation || 'STATE COMMITTEE CHAIRMAN',
      designation: r.designation || 'State Committee Chairman',
      memberId: includePrivate || isVisiblePublic ? r.member_id || undefined : undefined,
      photoUrl: includePrivate ? r.photo_url || undefined : isVisiblePublic ? r.photo_url || undefined : undefined,
      contactDetails: includePrivate
        ? r.contact_details
          ? isMainAdmin
            ? r.contact_details
            : maskPhone(r.contact_details)
          : undefined
        : undefined,
      email: includePrivate
        ? r.email
          ? isMainAdmin
            ? r.email
            : maskEmail(r.email)
          : undefined
        : undefined,
      appointmentDate: includePrivate || isVisiblePublic ? r.appointment_date || undefined : undefined,
      approvalStatus: approvalStatus as 'Pending' | 'Approved' | 'Rejected',
      isActive,
      hasCredentials: includePrivate ? Boolean(r.username && r.password_hash && r.password_salt) : undefined,
      username: includePrivate ? r.username || undefined : undefined,
      updatedBy: includePrivate ? r.updated_by || undefined : undefined,
      updatedAt: includePrivate ? r.updated_at || undefined : undefined
    };
  }

  function archiveUploadedMedia(entityType: string, entityKey: string, dataUrl: string | null | undefined, uploadedBy: string) {
    const clean = String(dataUrl || '').trim();
    if (!clean) return;
    const latest = db
      .prepare('SELECT version_num, data_url FROM kect_media_archive WHERE entity_type = ? AND entity_key = ? ORDER BY version_num DESC LIMIT 1')
      .get(entityType, entityKey) as { version_num: number; data_url: string } | undefined;
    if (latest && latest.data_url === clean) return;
    const nextVersion = (latest?.version_num || 0) + 1;
    const id = `MARC-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    db.prepare(
      `INSERT INTO kect_media_archive (id, entity_type, entity_key, version_num, data_url, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, entityType, entityKey, nextVersion, clean, uploadedBy, new Date().toISOString());
  }

  app.get('/api/kect/admin/media-archive', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can inspect archived media history.' });
    }
    const entityKey = typeof req.query.entityKey === 'string' ? req.query.entityKey.trim() : '';
    const rows = entityKey
      ? (db
          .prepare('SELECT * FROM kect_media_archive WHERE entity_key = ? ORDER BY version_num DESC, created_at DESC LIMIT 100')
          .all(entityKey) as Array<Record<string, any>>)
      : (db
          .prepare('SELECT * FROM kect_media_archive ORDER BY created_at DESC LIMIT 100')
          .all() as Array<Record<string, any>>);
    return res.json({
      archive: rows.map((r) => ({
        id: r.id,
        entityType: r.entity_type,
        entityKey: r.entity_key,
        versionNum: Number(r.version_num),
        dataUrl: r.data_url,
        uploadedBy: r.uploaded_by,
        createdAt: r.created_at
      }))
    });
  });

  // PUBLIC: Active Administration Wing Members ONLY (zero private contact, emails, or passwords)
  app.get('/api/kect/admin-wing/public', (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM admin_wing_members WHERE is_active = 1 ORDER BY slot_number ASC')
      .all() as Array<Record<string, any>>;
    return res.json({
      maxSlots: 10,
      members: rows.map(serializeAdminWingPublicRow)
    });
  });

  // AUTHORIZED: Full Administration Wing Dashboard (Main Admin = all up to 10; Admin Member = own row only)
  app.get('/api/kect/admin/admin-wing', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required to access Administration Wing accounts.' });
    }
    if (session.role === 'main_admin') {
      const rows = db
        .prepare('SELECT * FROM admin_wing_members ORDER BY slot_number ASC')
        .all() as Array<Record<string, any>>;
      return res.json({
        maxSlots: 10,
        members: rows.map((r) => serializeAdminWingRow(r, true))
      });
    }
    if (session.role === 'admin_member' && session.member_id) {
      const row = db
        .prepare('SELECT * FROM admin_wing_members WHERE id = ? AND is_active = 1')
        .get(session.member_id) as Record<string, any> | undefined;
      if (!row) {
        return res.status(403).json({ error: 'Your Administration Member account is inactive or removed.' });
      }
      return res.json({
        maxSlots: 10,
        members: [serializeAdminWingRow(row, false)]
      });
    }
    return res.status(403).json({
      error: 'Forbidden: Only Main Admin or an authenticated Administration Member can view Administration Wing management data.'
    });
  });

  // MAIN ADMIN: Add Administration Member (Strictly max 10 slots)
  app.post('/api/kect/admin/admin-wing', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can add Administration Wing members.' });
    }

    const body = req.body || {};
    const existingRows = db
      .prepare('SELECT slot_number, username, member_code FROM admin_wing_members')
      .all() as Array<{ slot_number: number; username: string; member_code: string }>;

    if (existingRows.length >= 10) {
      return res.status(400).json({ error: 'Administration Wing capacity reached: Maximum 10 Administration Members are allowed.' });
    }

    const fullName = String(body.fullName || '').trim();
    const designation = String(body.designation || '').trim();
    const department = String(body.department || '').trim();
    const memberCode = String(body.memberCode || '').trim().toUpperCase();
    const state = String(body.state || '').trim();
    const district = String(body.district || '').trim();
    const contactDetails = String(body.contactDetails || '').trim();
    const email = String(body.email || '').trim();
    const joiningDate = String(body.joiningDate || new Date().toISOString().slice(0, 10)).trim();
    const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
    const isActive = body.isActive !== false;
    const username = String(body.username || '').trim().toLowerCase();
    const tempPassword = typeof body.password === 'string' ? body.password : '';

    if (!fullName || !designation || !department || !memberCode || !state || !district || !contactDetails || !email || !username) {
      return res.status(400).json({
        error: 'Full Name, Designation, Department, Member ID, State, District, Contact, Email, and Username are required.'
      });
    }
    if (tempPassword.length < 8) {
      return res.status(400).json({ error: 'Temporary password must be at least 8 characters long.' });
    }

    const usedSlots = new Set(existingRows.map((r) => Number(r.slot_number)));
    let slotNumber = Number(body.slotNumber || 0);
    if (slotNumber < 1 || slotNumber > 10 || usedSlots.has(slotNumber)) {
      slotNumber = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((s) => !usedSlots.has(s)) || 0;
    }
    if (!slotNumber) {
      return res.status(400).json({ error: 'No free slot available out of 10 Administration Member slots.' });
    }

    if (existingRows.some((r) => r.username.toLowerCase() === username)) {
      return res.status(409).json({ error: `Username "${username}" is already assigned to another member.` });
    }
    if (existingRows.some((r) => r.member_code.toUpperCase() === memberCode)) {
      return res.status(409).json({ error: `Member ID "${memberCode}" is already assigned.` });
    }

    const { hash, salt } = hashDbPassword(tempPassword);
    const id = `ADM-WING-${String(slotNumber).padStart(2, '0')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const permissions = normalizeAdminWingPermissions(body.permissions || DEFAULT_WING_PERMISSIONS);

    db.prepare(
      `INSERT INTO admin_wing_members (
        id, slot_number, member_code, full_name, designation, department, state, district,
        contact_details, email, joining_date, photo_url, is_active, username,
        password_hash, password_salt, must_change_password, permissions_json,
        created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`
    ).run(
      id,
      slotNumber,
      memberCode,
      fullName,
      designation,
      department,
      state,
      district,
      contactDetails,
      email,
      joiningDate,
      photoUrl || null,
      isActive ? 1 : 0,
      username,
      hash,
      salt,
      JSON.stringify(permissions),
      session.display_name,
      now,
      now
    );

    if (photoUrl) {
      archiveUploadedMedia('admin_wing', id, photoUrl, session.display_name);
    }

    const saved = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(id) as Record<string, any>;
    addAuditLog(session.display_name, `ADMIN WING MEMBER ADDED: Slot #${slotNumber} ${fullName} (${memberCode})`);
    return res.status(201).json({ member: serializeAdminWingRow(saved, true) });
  });

  // AUTHORIZED: Update Administration Wing Member (Preserves existing photo unless photoAction is replace/remove)
  app.put('/api/kect/admin/admin-wing/:memberId', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Authentication required.' });

    const { memberId } = req.params;
    const isMain = session.role === 'main_admin';
    const isOwnAccount = session.role === 'admin_member' && session.member_id === memberId;

    if (!isMain && !isOwnAccount) {
      return res.status(403).json({
        error: 'Forbidden: You cannot edit another Administration Member profile.'
      });
    }

    const existing = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any> | undefined;
    if (!existing) {
      return res.status(404).json({ error: 'Administration Wing member not found.' });
    }

    const body = req.body || {};
    const now = new Date().toISOString();
    const photoAction = String(body.photoAction || 'keep').toLowerCase();
    let nextPhotoUrl: string | null = existing.photo_url || null;
    if (photoAction === 'remove') {
      if (existing.photo_url) {
        archiveUploadedMedia('admin_wing', memberId, existing.photo_url, session.display_name);
      }
      nextPhotoUrl = null;
    } else if (photoAction === 'replace' && typeof body.photoUrl === 'string' && body.photoUrl.trim()) {
      const candidate = body.photoUrl.trim();
      if (existing.photo_url && existing.photo_url !== candidate) {
        archiveUploadedMedia('admin_wing', memberId, existing.photo_url, session.display_name);
      }
      archiveUploadedMedia('admin_wing', memberId, candidate, session.display_name);
      nextPhotoUrl = candidate;
    }

    if (!isMain) {
      // Admin Member updating own permitted profile fields only
      const nextContact = String(body.contactDetails || existing.contact_details).trim();
      const nextEmail = String(body.email || existing.email).trim();
      db.prepare(
        `UPDATE admin_wing_members
         SET contact_details = ?, email = ?, photo_url = ?, updated_at = ?
         WHERE id = ?`
      ).run(nextContact, nextEmail, nextPhotoUrl, now, memberId);

      const updated = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any>;
      addAuditLog(session.display_name, `ADMIN WING SELF-PROFILE UPDATED: ${existing.member_code}`);
      return res.json({ member: serializeAdminWingRow(updated) });
    }

    const nextFullName = String(body.fullName ?? existing.full_name).trim();
    const nextDesignation = String(body.designation ?? existing.designation).trim();
    const nextDepartment = String(body.department ?? existing.department).trim();
    const nextMemberCode = String(body.memberCode ?? existing.member_code).trim().toUpperCase();
    const nextState = String(body.state ?? existing.state).trim();
    const nextDistrict = String(body.district ?? existing.district).trim();
    const nextContact = String(body.contactDetails ?? existing.contact_details).trim();
    const nextEmail = String(body.email ?? existing.email).trim();
    const nextJoiningDate = String(body.joiningDate ?? existing.joining_date).trim();
    const nextIsActive = typeof body.isActive === 'boolean' ? (body.isActive ? 1 : 0) : existing.is_active;
    const nextUsername = String(body.username ?? existing.username).trim().toLowerCase();
    const nextPermissions = body.permissions
      ? normalizeAdminWingPermissions(body.permissions)
      : normalizeAdminWingPermissions(existing.permissions_json);

    if (!nextFullName || !nextDesignation || !nextDepartment || !nextMemberCode || !nextUsername) {
      return res.status(400).json({ error: 'Name, Designation, Department, Member ID, and Username cannot be empty.' });
    }

    const conflict = db
      .prepare('SELECT id FROM admin_wing_members WHERE id != ? AND (LOWER(username) = ? OR UPPER(member_code) = ?)')
      .get(memberId, nextUsername, nextMemberCode) as { id: string } | undefined;
    if (conflict) {
      return res.status(409).json({ error: 'Username or Member ID conflicts with another Administration Member.' });
    }

    let nextHash = existing.password_hash;
    let nextSalt = existing.password_salt;
    let nextMustChange = existing.must_change_password;
    if (typeof body.password === 'string' && body.password.length > 0) {
      if (body.password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      }
      const hashed = hashDbPassword(body.password);
      nextHash = hashed.hash;
      nextSalt = hashed.salt;
      nextMustChange = 1;
    }

    db.prepare(
      `UPDATE admin_wing_members SET
        member_code = ?, full_name = ?, designation = ?, department = ?, state = ?, district = ?,
        contact_details = ?, email = ?, joining_date = ?, photo_url = ?, is_active = ?, username = ?,
        password_hash = ?, password_salt = ?, must_change_password = ?, permissions_json = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextMemberCode,
      nextFullName,
      nextDesignation,
      nextDepartment,
      nextState,
      nextDistrict,
      nextContact,
      nextEmail,
      nextJoiningDate,
      nextPhotoUrl,
      nextIsActive,
      nextUsername,
      nextHash,
      nextSalt,
      nextMustChange,
      JSON.stringify(nextPermissions),
      now,
      memberId
    );

    if (nextIsActive === 0) {
      securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(memberId);
    }

    const updated = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any>;
    addAuditLog(session.display_name, `ADMIN WING MEMBER UPDATED: ${nextFullName} (${nextMemberCode})`);
    return res.json({ member: serializeAdminWingRow(updated, true) });
  });

  app.patch('/api/kect/admin/admin-wing/:memberId/photo', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    const { memberId } = req.params;
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Super Main Admin can update Administration Wing photos.' });
    }
    const existing = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Member not found.' });

    const { photoUrl, photoAction = 'replace' } = req.body || {};
    const now = new Date().toISOString();
    const candidate = String(photoUrl || '').trim();
    if (photoAction === 'remove' && existing.photo_url) {
      archiveUploadedMedia('admin_wing', memberId, existing.photo_url, session.display_name);
    } else if (candidate && existing.photo_url && existing.photo_url !== candidate) {
      archiveUploadedMedia('admin_wing', memberId, existing.photo_url, session.display_name);
      archiveUploadedMedia('admin_wing', memberId, candidate, session.display_name);
    } else if (candidate) {
      archiveUploadedMedia('admin_wing', memberId, candidate, session.display_name);
    }
    const nextPhoto = photoAction === 'remove' ? null : candidate || existing.photo_url;
    db.prepare('UPDATE admin_wing_members SET photo_url = ?, updated_at = ? WHERE id = ?').run(nextPhoto, now, memberId);
    const updated = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any>;
    addAuditLog(session.display_name, `ADMIN WING PHOTO UPDATED: ${existing.member_code}`);
    return res.json({ member: serializeAdminWingRow(updated, true) });
  });

  app.patch('/api/kect/admin/admin-wing/:memberId/status', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can activate or deactivate Administration Members.' });
    }
    const { memberId } = req.params;
    const existing = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Member not found.' });

    const nextActive = Boolean(req.body?.isActive);
    const now = new Date().toISOString();
    db.prepare('UPDATE admin_wing_members SET is_active = ?, updated_at = ? WHERE id = ?').run(
      nextActive ? 1 : 0,
      now,
      memberId
    );
    if (!nextActive) {
      securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(memberId);
    }
    const updated = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any>;
    addAuditLog(session.display_name, `ADMIN WING STATUS: ${existing.member_code} -> ${nextActive ? 'ACTIVE' : 'INACTIVE'}`);
    return res.json({ member: serializeAdminWingRow(updated, true) });
  });

  app.post('/api/kect/admin/admin-wing/:memberId/reset-password', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can reset Administration Member temporary passwords.' });
    }
    const { memberId } = req.params;
    const existing = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(memberId) as Record<string, any> | undefined;
    if (!existing) return res.status(404).json({ error: 'Member not found.' });

    const tempPassword = typeof req.body?.tempPassword === 'string' ? req.body.tempPassword : '';
    if (tempPassword.length < 8) {
      return res.status(400).json({ error: 'Temporary password must be at least 8 characters long.' });
    }

    const { hash, salt } = hashDbPassword(tempPassword);
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE admin_wing_members SET password_hash = ?, password_salt = ?, must_change_password = 1, updated_at = ? WHERE id = ?'
    ).run(hash, salt, now, memberId);
    securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(memberId);

    addAuditLog(session.display_name, `ADMIN WING PASSWORD RESET BY MAIN ADMIN: ${existing.member_code}`);
    return res.json({ reset: true, memberId, updatedAt: now });
  });

  app.delete('/api/kect/admin/admin-wing/:memberId', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });
    if (session.role !== 'main_admin') {
      return res.status(403).json({ error: 'Forbidden: Only Main Admin can remove Administration Members.' });
    }
    const { memberId } = req.params;
    securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(memberId);
    const info = db.prepare('DELETE FROM admin_wing_members WHERE id = ?').run(memberId);
    addAuditLog(session.display_name, `ADMIN WING MEMBER REMOVED: ${memberId}`);
    return res.json({ deleted: info.changes > 0 });
  });

  // =========================================================================
  // ALL-INDIA STATE COMMITTEE CHAIRMEN (ALL 36 STATES & UNION TERRITORIES)
  // =========================================================================
  app.get('/api/kect/state-chairmen/public', (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' ORDER BY state ASC")
      .all() as Array<Record<string, any>>;

    const summaries = rows.map((r) => {
      const ser = serializeStateChairmanRow(r, false);
      const isAppointed =
        ser.chairmanName !== 'XXXXX' &&
        ser.approvalStatus === 'Approved' &&
        ser.isActive === true;
      return {
        geoId: ser.geoId,
        state: ser.state,
        chairmanName: ser.chairmanName,
        designation: ser.designation || 'STATE COMMITTEE CHAIRMAN',
        memberId: isAppointed ? ser.memberId : undefined,
        photoUrl: isAppointed ? ser.photoUrl : undefined,
        appointmentDate: isAppointed ? ser.appointmentDate : undefined,
        isAppointed
      };
    });

    return res.json({ chairmen: summaries });
  });

  app.get('/api/kect/admin/state-chairmen', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required to access State Committee Chairmen console.' });
    }

    if (session.role === 'main_admin') {
      const rows = db
        .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' ORDER BY state ASC")
        .all() as Array<Record<string, any>>;
      return res.json({ chairmen: rows.map((r) => serializeStateChairmanRow(r, true)) });
    }

    if (session.role === 'admin_member') {
      const perms = parseSessionPermissions(session);
      if (!perms?.canViewStateChairmen) {
        return res.status(403).json({
          error: 'Forbidden: Main Admin has not granted State Committee Chairmen access to your account.'
        });
      }
      const rows = db
        .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' ORDER BY state ASC")
        .all() as Array<Record<string, any>>;
      return res.json({ chairmen: rows.map((r) => serializeStateChairmanRow(r, true, false)) });
    }

    if (session.role === 'state_chairman' && session.assigned_state) {
      const geoId = buildGeoId('state', session.assigned_state);
      const row = db
        .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' AND geo_id = ?")
        .get(geoId) as Record<string, any> | undefined;
      return res.json({ chairmen: row ? [serializeStateChairmanRow(row, true, false)] : [] });
    }

    return res.status(403).json({ error: 'Forbidden: Unauthorized role for State Committee Chairmen console.' });
  });

  app.put('/api/kect/admin/state-chairmen/:stateName', (req, res) => {
    const session = getAdminSession(req);
    if (!session) return res.status(401).json({ error: 'Main Admin authentication required.' });

    const stateName = decodeURIComponent(req.params.stateName || '').trim();
    if (!stateName) return res.status(400).json({ error: 'State / Union Territory name is required.' });

    const geoId = buildGeoId('state', stateName);
    if (session.role !== 'main_admin') {
      return res.status(403).json({
        error: 'Forbidden: Only Super Main Admin can create, modify, or overwrite State Committee Chairman records.'
      });
    }

    const existing = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(geoId) as Record<string, any> | undefined;
    const body = req.body || {};
    const now = new Date().toISOString();

    const photoAction = String(body.photoAction || 'keep').toLowerCase();
    let nextPhoto: string | null = existing?.photo_url || null;
    if (photoAction === 'remove') {
      if (existing?.photo_url) {
        archiveUploadedMedia('state_chairman', geoId, existing.photo_url, session.display_name);
      }
      nextPhoto = null;
    } else if (photoAction === 'replace' && typeof body.photoUrl === 'string' && body.photoUrl.trim()) {
      const candidate = body.photoUrl.trim();
      if (existing?.photo_url && existing.photo_url !== candidate) {
        archiveUploadedMedia('state_chairman', geoId, existing.photo_url, session.display_name);
      }
      archiveUploadedMedia('state_chairman', geoId, candidate, session.display_name);
      nextPhoto = candidate;
    }

    const nextName = String(body.chairmanName ?? existing?.chairman_name ?? 'XXXXX').trim() || 'XXXXX';
    const nextDesig = String(body.designation ?? existing?.designation ?? 'State Committee Chairman').trim();
    const nextMemberId = String(body.memberId ?? existing?.member_id ?? '').trim().toUpperCase() || null;
    const nextContact = String(body.contactDetails ?? existing?.contact_details ?? '').trim() || null;
    const nextEmail = String(body.email ?? existing?.email ?? '').trim() || null;
    const nextAppointmentDate = String(body.appointmentDate ?? existing?.appointment_date ?? '').trim() || null;
    const nextApprovalStatus = ['Pending', 'Approved', 'Rejected'].includes(body.approvalStatus)
      ? body.approvalStatus
      : existing?.approval_status || 'Pending';
    const nextIsActive = typeof body.isActive === 'boolean' ? (body.isActive ? 1 : 0) : existing?.is_active ?? 1;
    const nextUsername = typeof body.username === 'string' && body.username.trim()
      ? body.username.trim().toLowerCase()
      : existing?.username || null;

    if (nextUsername) {
      const chConflict = db
        .prepare("SELECT geo_id FROM geo_chairmen WHERE geo_id != ? AND LOWER(COALESCE(username, '')) = ?")
        .get(geoId, nextUsername) as { geo_id: string } | undefined;
      const wingConflict = db
        .prepare('SELECT id FROM admin_wing_members WHERE LOWER(username) = ?')
        .get(nextUsername) as { id: string } | undefined;
      if (chConflict || wingConflict) {
        return res.status(409).json({ error: `Username "${nextUsername}" is already assigned to another account.` });
      }
    }

    let nextHash = existing?.password_hash || null;
    let nextSalt = existing?.password_salt || null;
    if (typeof body.password === 'string' && body.password.length > 0) {
      if (body.password.length < 8) {
        return res.status(400).json({ error: 'State Chairman password must be at least 8 characters long.' });
      }
      const hashed = hashDbPassword(body.password);
      nextHash = hashed.hash;
      nextSalt = hashed.salt;
    }

    db.prepare(
      `INSERT INTO geo_chairmen (
        geo_id, level, state, district, mandal, village, chairman_name, photo_url,
        designation, member_id, contact_details, email, appointment_date, approval_status, is_active,
        username, password_hash, password_salt, updated_by, updated_at
      ) VALUES (?, 'state', ?, '', '', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(geo_id) DO UPDATE SET
        state = excluded.state,
        chairman_name = excluded.chairman_name,
        photo_url = excluded.photo_url,
        designation = excluded.designation,
        member_id = excluded.member_id,
        contact_details = excluded.contact_details,
        email = excluded.email,
        appointment_date = excluded.appointment_date,
        approval_status = excluded.approval_status,
        is_active = excluded.is_active,
        username = excluded.username,
        password_hash = excluded.password_hash,
        password_salt = excluded.password_salt,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at`
    ).run(
      geoId,
      stateName,
      nextName,
      nextPhoto,
      nextDesig,
      nextMemberId,
      nextContact,
      nextEmail,
      nextAppointmentDate,
      nextApprovalStatus,
      nextIsActive,
      nextUsername,
      nextHash,
      nextSalt,
      session.display_name,
      now
    );

    if (nextIsActive === 0 || nextApprovalStatus !== 'Approved') {
      securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(geoId);
    }

    const updated = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(geoId) as Record<string, any>;
    addAuditLog(session.display_name, `STATE CHAIRMAN SAVED: ${stateName} -> ${nextName} (${nextApprovalStatus}, active=${nextIsActive === 1})`);
    return res.json({ chairman: serializeStateChairmanRow(updated, true) });
  });

  // =========================================================================
  // MEMBER & CHAIRMAN AUTHENTICATION, PASSWORD CHANGE & VERIFIED FORGOT-PASSWORD
  // =========================================================================
  app.post('/api/kect/member-auth/login', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const wingRow = db
      .prepare('SELECT * FROM admin_wing_members WHERE LOWER(username) = ?')
      .get(username) as Record<string, any> | undefined;

    if (wingRow) {
      if (wingRow.is_active !== 1) {
        void securityAlerts.trackAuthFailure({
          scope: 'admin_wing_member',
          identifier: username,
          sourceIp: clientIp,
          userAgent,
          reason: 'Deactivated Administration Wing member login attempt',
          unauthorizedTarget: true
        });
        return res.status(403).json({ error: 'This Administration Member account is currently deactivated by Main Admin.' });
      }
      if (!verifyDbPassword(password, wingRow.password_hash, wingRow.password_salt)) {
        void securityAlerts.trackAuthFailure({
          scope: 'admin_wing_member',
          identifier: username,
          sourceIp: clientIp,
          userAgent,
          reason: 'Invalid Administration Wing member password'
        });
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      const token = crypto.randomBytes(24).toString('hex');
      const now = new Date().toISOString();
      const permissions = normalizeAdminWingPermissions(wingRow.permissions_json);
      securityDb.prepare(
        `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, member_id, username, permissions_json, created_at)
         VALUES (?, 'admin_member', ?, ?, ?, NULL, NULL, ?, ?, ?, ?)`
      ).run(
        token,
        wingRow.full_name,
        wingRow.state,
        wingRow.district,
        wingRow.id,
        wingRow.username,
        JSON.stringify(permissions),
        now
      );

      addAuditLog(wingRow.full_name, `ADMIN WING MEMBER LOGIN (${wingRow.member_code})`);
      return res.json({
        token,
        role: 'admin_member',
        displayName: wingRow.full_name,
        assignedState: wingRow.state,
        assignedDistrict: wingRow.district,
        memberId: wingRow.id,
        username: wingRow.username,
        permissions,
        mustChangePassword: wingRow.must_change_password === 1,
        authenticatedAt: now
      });
    }

    const chRow = db
      .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' AND LOWER(COALESCE(username, '')) = ?")
      .get(username) as Record<string, any> | undefined;

    if (chRow) {
      if (chRow.is_active !== 1 || chRow.approval_status !== 'Approved') {
        void securityAlerts.trackAuthFailure({
          scope: 'state_chairman',
          identifier: username,
          sourceIp: clientIp,
          userAgent,
          reason: 'Inactive or unapproved State Chairman login attempt',
          unauthorizedTarget: true
        });
        return res.status(403).json({ error: 'This State Committee Chairman account is inactive or pending Main Admin approval.' });
      }
      if (!chRow.password_hash || !chRow.password_salt || !verifyDbPassword(password, chRow.password_hash, chRow.password_salt)) {
        void securityAlerts.trackAuthFailure({
          scope: 'state_chairman',
          identifier: username,
          sourceIp: clientIp,
          userAgent,
          reason: 'Invalid State Chairman password'
        });
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      const token = crypto.randomBytes(24).toString('hex');
      const now = new Date().toISOString();
      securityDb.prepare(
        `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, member_id, username, permissions_json, created_at)
         VALUES (?, 'state_chairman', ?, ?, NULL, NULL, NULL, ?, ?, NULL, ?)`
      ).run(
        token,
        chRow.chairman_name,
        chRow.state,
        chRow.geo_id,
        chRow.username,
        now
      );

      addAuditLog(chRow.chairman_name, `STATE CHAIRMAN LOGIN (${chRow.state})`);
      return res.json({
        token,
        role: 'state_chairman',
        displayName: chRow.chairman_name,
        assignedState: chRow.state,
        memberId: chRow.geo_id,
        username: chRow.username,
        mustChangePassword: false,
        authenticatedAt: now
      });
    }

    void securityAlerts.trackAuthFailure({
      scope: 'member_auth',
      identifier: username,
      sourceIp: clientIp,
      userAgent,
      reason: 'Unknown member/chairman username login attempt'
    });
    return res.status(401).json({ error: 'Invalid username or password.' });
  });

  app.post('/api/kect/member-auth/change-password', (req, res) => {
    const session = getAdminSession(req);
    if (session && ['state_admin', 'district_admin', 'mandal_admin', 'village_admin'].includes(session.role)) {
      addDualSecurityAuditLog(
        session.display_name,
        `BLOCKED REGIONAL PASSWORD CHANGE ATTEMPT by ${session.role}:${session.username || session.display_name}`
      );
      void securityAlerts.recordAndAlert({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.username || session.display_name}`,
        sourceIp: securityAlerts.getClientIp(req),
        userAgent: String(req.headers['user-agent'] || ''),
        summary: `Regional admin (${session.role}) attempted forbidden password change on member-auth endpoint.`
      });
      return res.status(403).json({
        error: 'Forbidden: State and District Admins do not have password-change permission. Contact Super Main Admin.'
      });
    }
    if (!session || !session.member_id || (session.role !== 'admin_member' && session.role !== 'state_chairman')) {
      return res.status(401).json({ error: 'Authenticated Member or State Chairman session required.' });
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'Current password and a new password of at least 8 characters are required.' });
    }

    const now = new Date().toISOString();
    if (session.role === 'admin_member') {
      const row = db.prepare('SELECT * FROM admin_wing_members WHERE id = ?').get(session.member_id) as Record<string, any> | undefined;
      if (!row || row.is_active !== 1) return res.status(403).json({ error: 'Account inactive.' });
      if (!verifyDbPassword(currentPassword, row.password_hash, row.password_salt)) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      const { hash, salt } = hashDbPassword(newPassword);
      db.prepare(
        'UPDATE admin_wing_members SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?'
      ).run(hash, salt, now, session.member_id);
      addAuditLog(session.display_name, `MEMBER CHANGED PASSWORD: ${row.member_code}`);
      return res.json({ changed: true, updatedAt: now });
    }

    const ch = db.prepare('SELECT * FROM geo_chairmen WHERE geo_id = ?').get(session.member_id) as Record<string, any> | undefined;
    if (!ch || ch.is_active !== 1 || !ch.password_hash || !ch.password_salt) {
      return res.status(403).json({ error: 'Chairman credentials not active.' });
    }
    if (!verifyDbPassword(currentPassword, ch.password_hash, ch.password_salt)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    const { hash, salt } = hashDbPassword(newPassword);
    db.prepare('UPDATE geo_chairmen SET password_hash = ?, password_salt = ?, updated_at = ? WHERE geo_id = ?').run(
      hash,
      salt,
      now,
      session.member_id
    );
    addAuditLog(session.display_name, `STATE CHAIRMAN CHANGED PASSWORD: ${ch.state}`);
    return res.json({ changed: true, updatedAt: now });
  });

  app.post('/api/kect/member-auth/forgot-password/verify', (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const memberCode = String(req.body?.memberCode || '').trim().toUpperCase();
    const contactOrEmail = String(req.body?.contactOrEmail || '').trim().toLowerCase();

    const regionalAccount = username
      ? (securityDb
          .prepare('SELECT id, role, username FROM regional_admin_accounts WHERE LOWER(username) = ?')
          .get(username) as { id: string; role: string; username: string } | undefined)
      : undefined;
    if (regionalAccount) {
      addDualSecurityAuditLog(
        'SECURITY',
        `BLOCKED REGIONAL FORGOT-PASSWORD ATTEMPT for ${regionalAccount.role}:${regionalAccount.username}`
      );
      return res.status(403).json({
        error: 'Forbidden: State and District Admin accounts do not have forgot-password access. Contact Super Main Admin.'
      });
    }

    if (!username || !memberCode || !contactOrEmail) {
      return res.status(400).json({ error: 'Username, Member ID, and registered Email/Contact are all required for verification.' });
    }

    const normContact = (v: string) => v.replace(/\s+/g, '').toLowerCase();
    const wing = db
      .prepare('SELECT * FROM admin_wing_members WHERE LOWER(username) = ? AND UPPER(member_code) = ?')
      .get(username, memberCode) as Record<string, any> | undefined;

    if (wing) {
      if (wing.is_active !== 1) {
        return res.status(403).json({ error: 'Account is deactivated. Contact Main Admin.' });
      }
      const matchEmail = normContact(wing.email || '') === normContact(contactOrEmail);
      const cleanPhone = String(wing.contact_details || '').replace(/[^0-9]/g, '');
      const suppliedPhone = contactOrEmail.replace(/[^0-9]/g, '');
      const matchPhone = cleanPhone.length >= 6 && (cleanPhone === suppliedPhone || (suppliedPhone.length === 10 && cleanPhone.endsWith(suppliedPhone)));
      if (!matchEmail && !matchPhone) {
        return res.status(401).json({ error: 'Registered contact details or email verification failed.' });
      }

      const token = crypto.randomBytes(20).toString('hex');
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
      securityDb.prepare(
        `INSERT INTO password_reset_tokens (token, account_type, account_id, username, expires_at, used, created_at)
         VALUES (?, 'admin_member', ?, ?, ?, 0, ?)`
      ).run(token, wing.id, wing.username, expiresAt, now.toISOString());

      addAuditLog(wing.full_name, `FORGOT-PASSWORD VERIFICATION GRANTED (${wing.member_code})`);
      return res.json({ verified: true, resetToken: token, expiresAt, fullName: wing.full_name });
    }

    const ch = db
      .prepare("SELECT * FROM geo_chairmen WHERE level = 'state' AND LOWER(COALESCE(username, '')) = ? AND UPPER(COALESCE(member_id, '')) = ?")
      .get(username, memberCode) as Record<string, any> | undefined;

    if (ch) {
      if (ch.is_active !== 1 || ch.approval_status !== 'Approved') {
        return res.status(403).json({ error: 'Chairman account inactive or pending approval.' });
      }
      const matchEmail = Boolean(ch.email) && normContact(ch.email) === normContact(contactOrEmail);
      const cleanPhone = String(ch.contact_details || '').replace(/[^0-9]/g, '');
      const suppliedPhone = contactOrEmail.replace(/[^0-9]/g, '');
      const matchPhone = cleanPhone.length >= 6 && (cleanPhone === suppliedPhone || (suppliedPhone.length === 10 && cleanPhone.endsWith(suppliedPhone)));
      if (!matchEmail && !matchPhone) {
        return res.status(401).json({ error: 'Registered contact details or email verification failed.' });
      }

      const token = crypto.randomBytes(20).toString('hex');
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
      securityDb.prepare(
        `INSERT INTO password_reset_tokens (token, account_type, account_id, username, expires_at, used, created_at)
         VALUES (?, 'state_chairman', ?, ?, ?, 0, ?)`
      ).run(token, ch.geo_id, ch.username, expiresAt, now.toISOString());

      addAuditLog(ch.chairman_name, `CHAIRMAN FORGOT-PASSWORD VERIFICATION GRANTED (${ch.state})`);
      return res.json({ verified: true, resetToken: token, expiresAt, fullName: ch.chairman_name });
    }

    return res.status(401).json({ error: 'Account identity verification failed. Check Username, Member ID, and registered Contact/Email.' });
  });

  app.post('/api/kect/member-auth/forgot-password/reset', (req, res) => {
    const resetToken = String(req.body?.resetToken || '').trim();
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!resetToken || newPassword.length < 8) {
      return res.status(400).json({ error: 'Valid reset token and new password (minimum 8 characters) are required.' });
    }

    const tok = securityDb.prepare('SELECT * FROM password_reset_tokens WHERE token = ?').get(resetToken) as
      | { token: string; account_type: string; account_id: string; username: string; expires_at: string; used: number }
      | undefined;

    if (!tok || tok.used === 1 || new Date(tok.expires_at).getTime() < Date.now()) {
      return res.status(401).json({ error: 'Password reset token is invalid, expired, or already used.' });
    }

    const { hash, salt } = hashDbPassword(newPassword);
    const now = new Date().toISOString();
    if (tok.account_type === 'admin_member') {
      db.prepare(
        'UPDATE admin_wing_members SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?'
      ).run(hash, salt, now, tok.account_id);
    } else if (tok.account_type === 'state_chairman') {
      db.prepare('UPDATE geo_chairmen SET password_hash = ?, password_salt = ?, updated_at = ? WHERE geo_id = ?').run(
        hash,
        salt,
        now,
        tok.account_id
      );
    }
    securityDb.prepare('UPDATE password_reset_tokens SET used = 1 WHERE token = ?').run(resetToken);
    securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(tok.account_id);

    addAuditLog(tok.username, `PASSWORD RESET COMPLETED (${tok.account_type})`);
    return res.json({ reset: true, updatedAt: now });
  });

  // Ensure any previously approved applications have COD Numbers automatically on boot
  const backfilled = backfillApprovedCodNumbers();
  if (backfilled > 0) {
    addAuditLog('SYSTEM', `Automatic COD Backfill assigned COD numbers to ${backfilled} existing approved record(s).`);
  }

  // INDIANS POWER Circle ONLY: Official YouTube Channel Feed (@shalemrajkota / UCL5yaeE3nKnYWhN4tazLmXg)
  const INDIANS_POWER_CHANNEL_ID = 'UCL5yaeE3nKnYWhN4tazLmXg';
  const INDIANS_POWER_CHANNEL_HANDLE = '@shalemrajkota';
  const INDIANS_POWER_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${INDIANS_POWER_CHANNEL_ID}`;
  const INDIANS_POWER_FEED_TTL_MS = 3 * 60 * 1000;

  let indiansPowerFeedCache: {
    data: {
      channelId: string;
      channelHandle: string;
      channelTitle: string;
      videos: Array<{
        videoId: string;
        title: string;
        publishedAt: string;
        updatedAt: string;
        thumbnailUrl: string;
        embedUrl: string;
      }>;
      fetchedAt: string;
    };
    cachedAtMs: number;
  } | null = null;

  const decodeXmlEntities = (value: string): string =>
    value
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&apos;/g, "'");

  const extractXmlTag = (block: string, tag: string): string => {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = block.match(new RegExp(`<${escaped}>([\\s\\S]*?)<\\/${escaped}>`, 'i'));
    return match ? decodeXmlEntities(match[1].trim()) : '';
  };

  app.get('/api/indians-power/youtube-feed', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    const nowMs = Date.now();

    if (
      !forceRefresh &&
      indiansPowerFeedCache &&
      nowMs - indiansPowerFeedCache.cachedAtMs < INDIANS_POWER_FEED_TTL_MS
    ) {
      res.setHeader('Cache-Control', 'public, max-age=180');
      return res.json(indiansPowerFeedCache.data);
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const rssResponse = await fetch(INDIANS_POWER_RSS_URL, {
        headers: {
          Accept: 'application/atom+xml, application/xml, text/xml',
          'User-Agent': 'KotaGroupIndia-IndiansPower/1.0'
        },
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (!rssResponse.ok) {
        throw new Error(`YouTube RSS returned status ${rssResponse.status}`);
      }

      const xml = await rssResponse.text();
      const feedChannelTitle =
        extractXmlTag(xml.split('<entry>')[0] || '', 'title') || 'Indians power';

      const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
      const videos: Array<{
        videoId: string;
        title: string;
        publishedAt: string;
        updatedAt: string;
        thumbnailUrl: string;
        embedUrl: string;
      }> = [];

      const seenVideoIds = new Set<string>();
      for (const entryXml of entryMatches) {
        const entryChannelId = extractXmlTag(entryXml, 'yt:channelId');
        const videoId = extractXmlTag(entryXml, 'yt:videoId');

        // Strictly verify this entry belongs ONLY to @shalemrajkota (UCL5yaeE3nKnYWhN4tazLmXg)
        if (entryChannelId !== INDIANS_POWER_CHANNEL_ID) continue;
        if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) continue;
        if (seenVideoIds.has(videoId)) continue;
        seenVideoIds.add(videoId);

        const title = extractXmlTag(entryXml, 'title') || 'Indians Power Video';
        const publishedAt = extractXmlTag(entryXml, 'published');
        const updatedAt = extractXmlTag(entryXml, 'updated');
        const thumbMatch = entryXml.match(/<media:thumbnail[^>]+url="([^"]+)"/i);
        const parsedThumb = thumbMatch ? decodeXmlEntities(thumbMatch[1]) : '';
        const thumbnailUrl = parsedThumb.startsWith('https://i')
          ? parsedThumb
          : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

        videos.push({
          videoId,
          title,
          publishedAt,
          updatedAt,
          thumbnailUrl,
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`
        });
      }

      const payload = {
        channelId: INDIANS_POWER_CHANNEL_ID,
        channelHandle: INDIANS_POWER_CHANNEL_HANDLE,
        channelTitle: feedChannelTitle,
        videos,
        fetchedAt: new Date().toISOString()
      };

      indiansPowerFeedCache = {
        data: payload,
        cachedAtMs: Date.now()
      };

      res.setHeader('Cache-Control', 'public, max-age=180');
      return res.json(payload);
    } catch (err) {
      if (indiansPowerFeedCache) {
        res.setHeader('Cache-Control', 'public, max-age=60');
        return res.json(indiansPowerFeedCache.data);
      }
      return res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load YouTube channel feed.'
      });
    }
  });

  // =========================================================================
  // KOTA GROUP INDIA – TECHNICAL WING (Connected to Existing KECT Chat Network)
  // =========================================================================
  const TECH_SUPPORT_CATEGORIES = new Set([
    'Mobile Application Support',
    'Website Support',
    'Login and Registration Problems',
    'Technical Errors',
    'Database and Server Problems',
    'Email and WhatsApp Integration',
    'Audio and Video Call Problems',
    'Other Technical Issues'
  ]);

  function getTechSupportAdminSession(req: express.Request): AdminSessionRow | null {
    const sess = getAdminSession(req);
    if (!sess) return null;
    if (sess.role === 'main_admin' || sess.role === 'tech_support_staff') return sess;
    return null;
  }

  function getLiveTechAvailability() {
    const onlineIds = new Set<string>();
    for (const meta of wsClients.values()) {
      if (meta.dbMode === 'prod' && (meta.roleType === 'main_admin' || meta.roleType === 'tech_support_staff')) {
        onlineIds.add(meta.participantId);
      }
    }
    const staffRows = db
      .prepare('SELECT id, participant_id, full_name, designation, specialization, is_active FROM tech_support_staff WHERE is_active = 1 ORDER BY created_at ASC')
      .all() as Array<{ id: string; participant_id: string; full_name: string; designation: string; specialization: string; is_active: number }>;

    const staffSummary = [
      {
        participantId: 'MAIN-ADMIN-HO',
        fullName: 'Sri Kota Narasimha Murthy',
        designation: 'Main Admin & Head Office Technical Authority',
        specialization: 'All Circles & Escalations',
        online: onlineIds.has('MAIN-ADMIN-HO')
      },
      ...staffRows.map((s) => ({
        participantId: s.participant_id,
        fullName: s.full_name,
        designation: s.designation,
        specialization: s.specialization,
        online: onlineIds.has(s.participant_id)
      }))
    ];

    const humanAgentsOnlineCount = staffSummary.filter((s) => s.online).length;
    const istNowStr = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour12: false });
    const istHour = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false })) || 0;
    const withinStandardHumanHours = istHour >= 9 && istHour < 21;

    return {
      humanSupportOnline: humanAgentsOnlineCount > 0,
      humanAgentsOnlineCount,
      automatedDeskActive: true,
      withinStandardHumanHours,
      standardHumanHoursLabel: '09:00 AM – 09:00 PM IST',
      serverTimeIst: istNowStr,
      staffSummary
    };
  }

  function serializeTechTicket(r: Record<string, any>, replies?: Array<Record<string, any>>, isMainAdmin = false) {
    const maskSenderId = (sid: unknown) => {
      const s = String(sid || '');
      if (isMainAdmin) return s;
      return s.replace(/TICKET-USER-(\d+)/g, (_, d) => `TICKET-USER-${maskPhone(d)}`);
    };
    const rawHistory = r.history_json ? JSON.parse(r.history_json) : [];
    const safeHistory = isMainAdmin
      ? rawHistory
      : rawHistory.map((h: any) => ({ ...h, note: h?.note ? maskFreeTextPii(h.note) : h?.note }));

    return {
      ticketId: r.ticket_id,
      circleId: r.circle_id,
      circleName: r.circle_name,
      category: r.category,
      fullName: r.full_name,
      mobile: isMainAdmin ? r.mobile : maskPhone(r.mobile),
      email: r.email ? (isMainAdmin ? r.email : maskEmail(r.email)) : undefined,
      piiMasked: !isMainAdmin,
      subject: isMainAdmin ? r.subject : maskFreeTextPii(r.subject),
      description: isMainAdmin ? r.description : maskFreeTextPii(r.description),
      status: r.status,
      assignedStaffId: r.assigned_staff_id || undefined,
      assignedStaffName: r.assigned_staff_name || undefined,
      attachmentFileId: r.attachment_file_id || undefined,
      attachmentMeta: r.attachment_meta_json ? JSON.parse(r.attachment_meta_json) : null,
      autoAcknowledged: Boolean(r.auto_acknowledged),
      autoAckNote: r.auto_ack_note || undefined,
      history: safeHistory,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      ...(replies
        ? {
            replies: replies.map((rep) => ({
              id: rep.id,
              ticketId: rep.ticket_id,
              senderRole: rep.sender_role,
              senderId: maskSenderId(rep.sender_id),
              senderName: rep.sender_name,
              messageText: isMainAdmin ? rep.message_text : maskFreeTextPii(rep.message_text),
              isAutomated: Boolean(rep.is_automated),
              attachmentFileId: rep.attachment_file_id || undefined,
              attachmentMeta: rep.attachment_meta_json ? JSON.parse(rep.attachment_meta_json) : null,
              createdAt: rep.created_at
            }))
          }
        : {})
    };
  }

  app.get('/api/tech-wing/availability', (_req, res) => {
    return res.json(getLiveTechAvailability());
  });

  app.post('/api/tech-wing/guest-auth', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkTechWingRateLimit(`guest-auth:${clientIp}`, 12, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many connection requests. Please wait a minute and try again.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const mobile = String(req.body?.mobile || '').trim();
    const circleName = String(req.body?.circleName || 'General Platform').trim() || 'General Platform';

    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Enter your full name (2–80 characters).' });
    }
    if (!isValidIndianMobile(mobile)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' });
    }
    if (isTechParticipantBlocked(null, mobile)) {
      return res.status(403).json({ error: 'This mobile number has been restricted from Technical Support live chat.' });
    }

    const participantId = `TECH-GUEST-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const chatToken = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();

    const maskedGuestPhone = maskPhone(mobile);
    const mobileContactHash = hashTechMobile(mobile);

    db.prepare(
      `INSERT INTO chat_sessions (
        chat_token, participant_id, full_name, designation, role_type, level,
        state, district, mandal, village, cod_number, application_id, created_at
      ) VALUES (?, ?, ?, ?, 'public_tech_guest', 'national', ?, ?, 'Technical Wing', 'Public Guest', ?, NULL, ?)`
    ).run(chatToken, participantId, fullName, `Public Support User (${circleName})`, circleName, maskedGuestPhone, mobileContactHash, now);

    addAuditLog(fullName, `TECHNICAL WING GUEST SESSION OPENED (${participantId})`);

    return res.status(201).json({
      session: {
        chatToken,
        participantId,
        fullName,
        designation: `Public Support User (${circleName})`,
        roleType: 'public_tech_guest',
        level: 'national',
        state: circleName,
        district: maskPhone(mobile),
        mandal: 'Technical Wing',
        village: 'Public Guest',
        isTestDb: false
      }
    });
  });

  app.post('/api/tech-wing/staff-login', (req, res) => {
    const clientIp = securityAlerts.getClientIp(req);
    const userAgent = String(req.headers['user-agent'] || '');
    if (!checkTechWingRateLimit(`staff-login:${clientIp}`, 10, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
    }

    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      return res.status(400).json({ error: 'Staff username and password are required.' });
    }

    const staff = db
      .prepare('SELECT * FROM tech_support_staff WHERE LOWER(username) = ?')
      .get(username) as Record<string, any> | undefined;

    if (!staff) {
      void securityAlerts.trackAuthFailure({
        scope: 'tech_support_staff',
        identifier: username,
        sourceIp: clientIp,
        userAgent,
        reason: 'Unknown Technical Support Staff username'
      });
      return res.status(401).json({ error: 'Invalid Technical Support Staff credentials.' });
    }
    if (staff.is_active !== 1) {
      void securityAlerts.trackAuthFailure({
        scope: 'tech_support_staff',
        identifier: username,
        sourceIp: clientIp,
        userAgent,
        reason: 'Deactivated Technical Support Staff login attempt',
        unauthorizedTarget: true
      });
      return res.status(403).json({ error: 'This Technical Support Staff account has been deactivated by Main Admin.' });
    }
    if (!verifySecretScrypt(password, staff.password_hash, staff.password_salt)) {
      void securityAlerts.trackAuthFailure({
        scope: 'tech_support_staff',
        identifier: username,
        sourceIp: clientIp,
        userAgent,
        reason: 'Invalid Technical Support Staff password'
      });
      return res.status(401).json({ error: 'Invalid Technical Support Staff credentials.' });
    }

    const adminToken = crypto.randomBytes(24).toString('hex');
    const chatToken = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();

    securityDb.prepare(
      `INSERT INTO admin_sessions (token, role, display_name, assigned_state, assigned_district, assigned_mandal, assigned_village, member_id, username, permissions_json, created_at)
       VALUES (?, 'tech_support_staff', ?, 'All Circles', 'Technical Wing', NULL, NULL, ?, ?, NULL, ?)`
    ).run(adminToken, staff.full_name, staff.participant_id, staff.username, now);

    db.prepare(
      `INSERT INTO chat_sessions (
        chat_token, participant_id, full_name, designation, role_type, level,
        state, district, mandal, village, cod_number, application_id, created_at
      ) VALUES (?, ?, ?, ?, 'tech_support_staff', 'national', 'All Circles', 'Technical Wing', 'Support Desk', 'Headquarters', NULL, NULL, ?)`
    ).run(chatToken, staff.participant_id, staff.full_name, `${staff.designation} · ${staff.specialization}`, now);

    addAuditLog(staff.full_name, `TECHNICAL SUPPORT STAFF LOGIN (${staff.participant_id})`);

    return res.json({
      token: adminToken,
      role: 'tech_support_staff',
      displayName: staff.full_name,
      participantId: staff.participant_id,
      designation: staff.designation,
      specialization: staff.specialization,
      chatSession: {
        chatToken,
        participantId: staff.participant_id,
        fullName: staff.full_name,
        designation: `${staff.designation} · ${staff.specialization}`,
        roleType: 'tech_support_staff',
        level: 'national',
        state: 'All Circles',
        district: 'Technical Wing',
        mandal: 'Support Desk',
        village: 'Headquarters',
        isTestDb: false
      }
    });
  });

  app.post('/api/tech-wing/staff-chat-connect', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) {
      return res.status(401).json({ error: 'Authenticated Main Admin or Technical Support Staff session required.' });
    }

    const isMain = adminSess.role === 'main_admin';
    const participantId = isMain ? 'MAIN-ADMIN-HO' : adminSess.member_id || `TECH-STAFF-${Date.now().toString(36).toUpperCase()}`;
    const designation = isMain ? 'Main Admin & Technical Wing Head Office' : 'Technical Support Staff';
    const roleType = isMain ? 'main_admin' : 'tech_support_staff';
    const chatToken = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO chat_sessions (
        chat_token, participant_id, full_name, designation, role_type, level,
        state, district, mandal, village, cod_number, application_id, created_at
      ) VALUES (?, ?, ?, ?, ?, 'national', 'Andhra Pradesh', 'Visakhapatnam', 'Technical Wing', 'Headquarters', NULL, NULL, ?)`
    ).run(chatToken, participantId, adminSess.display_name, designation, roleType, now);

    return res.json({
      session: {
        chatToken,
        participantId,
        fullName: adminSess.display_name,
        designation,
        roleType,
        level: 'national',
        state: 'Andhra Pradesh',
        district: 'Visakhapatnam',
        mandal: 'Technical Wing',
        village: 'Headquarters',
        isTestDb: false
      }
    });
  });

  app.post('/api/tech-wing/tickets', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkTechWingRateLimit(`ticket:${clientIp}`, 8, 60 * 1000)) {
      return res.status(429).json({ error: 'Rate limit reached for ticket submissions. Please wait a minute.' });
    }

    const body = req.body || {};
    const circleId = String(body.circleId || '').trim();
    const circleName = String(body.circleName || '').trim();
    const category = String(body.category || '').trim();
    const fullName = String(body.fullName || '').trim();
    const mobile = String(body.mobile || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const description = String(body.description || '').trim();

    if (!circleId || !circleName) {
      return res.status(400).json({ error: 'Select the KOTA GROUP INDIA Circle for technical support.' });
    }
    if (!TECH_SUPPORT_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Select a valid Technical Support Category.' });
    }
    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Enter a valid full name (2–80 characters).' });
    }
    if (!isValidIndianMobile(mobile)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address or leave email blank.' });
    }
    if (subject.length < 3 || subject.length > 150) {
      return res.status(400).json({ error: 'Ticket subject must be between 3 and 150 characters.' });
    }
    if (description.length < 10 || description.length > 3000) {
      return res.status(400).json({ error: 'Problem description must be between 10 and 3,000 characters.' });
    }
    if (isTechParticipantBlocked(null, mobile)) {
      return res.status(403).json({ error: 'Support submissions from this mobile number have been restricted.' });
    }

    const recentDup = db
      .prepare('SELECT ticket_id, created_at FROM tech_support_tickets WHERE mobile = ? AND LOWER(subject) = ? ORDER BY created_at DESC LIMIT 1')
      .get(mobile, subject.toLowerCase()) as { ticket_id: string; created_at: string } | undefined;
    if (recentDup && Date.now() - new Date(recentDup.created_at).getTime() < 2 * 60 * 1000) {
      return res.status(429).json({ error: `Duplicate request prevented. Existing ticket ${recentDup.ticket_id} was just logged.` });
    }

    let attachmentFileId: string | null = null;
    let attachmentMeta: Record<string, any> | null = null;
    if (body.attachment && body.attachment.fileName && body.attachment.dataUrl) {
      const cleanUrl = String(body.attachment.dataUrl);
      const ext = String(body.attachment.fileName).split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_TECH_GUEST_EXTS.has(ext) || !/^data:[a-zA-Z0-9.+\-\/]+;base64,[A-Za-z0-9+/=]+$/.test(cleanUrl)) {
        return res.status(400).json({ error: 'Invalid or unsupported attachment file format.' });
      }
      if (Number(body.attachment.sizeBytes || cleanUrl.length) > 12 * 1024 * 1024) {
        return res.status(413).json({ error: 'Attachment exceeds 10MB limit.' });
      }
      const safeFileName = path.basename(String(body.attachment.fileName)).slice(0, 140);
      const nowFile = new Date().toISOString();
      attachmentFileId = `CFILE-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      attachmentMeta = {
        id: attachmentFileId,
        fileName: safeFileName,
        mimeType: String(body.attachment.mimeType || 'application/octet-stream'),
        fileExt: ext,
        sizeBytes: Number(body.attachment.sizeBytes || cleanUrl.length),
        uploadedBy: fullName,
        uploadedAt: nowFile
      };
      db.prepare(
        `INSERT INTO chat_files (id, file_name, mime_type, file_ext, size_bytes, data_url, uploaded_by, uploaded_by_participant_id, uploaded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        attachmentFileId,
        safeFileName,
        attachmentMeta.mimeType,
        ext,
        attachmentMeta.sizeBytes,
        cleanUrl,
        fullName,
        `TICKET-MOBILE-${mobile}`,
        nowFile
      );
    }

    const now = new Date().toISOString();
    const seqRes = db.prepare('INSERT INTO tech_ticket_seq (created_at) VALUES (?)').run(now);
    const seqNum = String(Number(seqRes.lastInsertRowid)).padStart(6, '0');
    const year = now.slice(0, 4);
    const ticketId = `TECH-${year}-${seqNum}`;

    const availability = getLiveTechAvailability();
    const sendAutoAck = !availability.humanSupportOnline || !availability.withinStandardHumanHours;
    const autoAckNote = sendAutoAck
      ? availability.humanSupportOnline
        ? `Automated 24/7 Acknowledgement: Ticket ${ticketId} logged outside standard human desk hours (${availability.standardHumanHoursLabel}).`
        : `Automated 24/7 Acknowledgement: Ticket ${ticketId} has been received by the KOTA GROUP INDIA Technical Wing automated desk. All human support engineers are currently offline; your ticket is queued for priority review when an engineer comes online.`
      : `Ticket ${ticketId} logged while ${availability.humanAgentsOnlineCount} support agent(s) are online.`;

    const history = [
      {
        timestamp: now,
        action: 'Ticket Created',
        actor: fullName,
        status: 'Pending',
        note: `${circleName} · ${category}`
      }
    ];

    if (sendAutoAck) {
      history.push({
        timestamp: now,
        action: 'Automated Acknowledgement Sent',
        actor: 'Technical Wing 24/7 Automated Desk',
        status: 'Pending',
        note: autoAckNote
      });
    }

    db.prepare(
      `INSERT INTO tech_support_tickets (
        ticket_id, circle_id, circle_name, category, full_name, mobile, email,
        subject, description, status, attachment_file_id, attachment_meta_json,
        auto_acknowledged, auto_ack_note, history_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      ticketId,
      circleId,
      circleName,
      category,
      fullName,
      mobile,
      email || null,
      subject,
      description,
      attachmentFileId,
      attachmentMeta ? JSON.stringify(attachmentMeta) : null,
      sendAutoAck ? 1 : 0,
      autoAckNote,
      JSON.stringify(history),
      now,
      now
    );

    if (sendAutoAck) {
      const ackReplyId = `TREP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      db.prepare(
        `INSERT INTO tech_support_ticket_replies (
          id, ticket_id, sender_role, sender_id, sender_name, message_text, is_automated, created_at
        ) VALUES (?, ?, 'system_auto', 'TECH-AUTO-DESK', 'Technical Wing 24/7 Automated Desk', ?, 1, ?)`
      ).run(ackReplyId, ticketId, autoAckNote, now);
    }

    const row = db.prepare('SELECT * FROM tech_support_tickets WHERE ticket_id = ?').get(ticketId) as Record<string, any>;
    const replies = db.prepare('SELECT * FROM tech_support_ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC').all(ticketId) as Array<Record<string, any>>;
    const maskedTicket = serializeTechTicket(row, replies, false);
    const fullTicket = serializeTechTicket(row, replies, true);

    broadcastWs('prod', 'ws:tech_ticket', fullTicket, (meta) => meta.roleType === 'main_admin');
    broadcastWs('prod', 'ws:tech_ticket', maskedTicket, (meta) => meta.roleType === 'tech_support_staff');
    addAuditLog(fullName, `TECHNICAL TICKET CREATED: ${ticketId} (${circleName} / ${category})`);

    return res.status(201).json({ ticket: maskedTicket });
  });

  app.get('/api/tech-wing/tickets/track', (req, res) => {
    const ticketId = String(req.query.ticketId || '').trim().toUpperCase();
    const mobile = String(req.query.mobile || '').trim();
    const adminSess = getTechSupportAdminSession(req);
    const isMain = adminSess?.role === 'main_admin';

    if (!ticketId) {
      return res.status(400).json({ error: 'Ticket ID is required.' });
    }
    const row = db.prepare('SELECT * FROM tech_support_tickets WHERE UPPER(ticket_id) = ?').get(ticketId) as Record<string, any> | undefined;
    if (!row) {
      return res.status(404).json({ error: `No Technical Wing ticket found with ID "${ticketId}".` });
    }

    if (!adminSess) {
      if (!isValidIndianMobile(mobile) || row.mobile !== mobile) {
        return res.status(403).json({ error: 'Registered 10-digit mobile number verification failed for this Ticket ID.' });
      }
    }

    const replies = db
      .prepare('SELECT * FROM tech_support_ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC')
      .all(row.ticket_id) as Array<Record<string, any>>;

    return res.json({ ticket: serializeTechTicket(row, replies, isMain) });
  });

  app.get('/api/tech-wing/tickets/:ticketId/attachment', (req, res) => {
    const ticketId = String(req.params.ticketId || '').trim().toUpperCase();
    const mobile = String(req.query.mobile || '').trim();
    const adminSess = getTechSupportAdminSession(req);

    const row = db.prepare('SELECT ticket_id, mobile, attachment_file_id FROM tech_support_tickets WHERE UPPER(ticket_id) = ?').get(ticketId) as
      | { ticket_id: string; mobile: string; attachment_file_id: string | null }
      | undefined;
    if (!row) return res.status(404).json({ error: 'Ticket not found.' });
    if (!adminSess && (!isValidIndianMobile(mobile) || row.mobile !== mobile)) {
      return res.status(403).json({ error: 'Verification failed for ticket attachment download.' });
    }
    if (!row.attachment_file_id) return res.status(404).json({ error: 'No attachment on this ticket.' });

    const fileRow = db.prepare('SELECT * FROM chat_files WHERE id = ?').get(row.attachment_file_id) as Record<string, any> | undefined;
    if (!fileRow) return res.status(404).json({ error: 'Attachment file not found.' });

    return res.json({
      id: fileRow.id,
      fileName: fileRow.file_name,
      mimeType: fileRow.mime_type,
      fileExt: fileRow.file_ext,
      sizeBytes: fileRow.size_bytes,
      dataUrl: fileRow.data_url,
      uploadedBy: fileRow.uploaded_by,
      uploadedAt: fileRow.uploaded_at
    });
  });

  app.post('/api/tech-wing/tickets/:ticketId/reply', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkTechWingRateLimit(`ticket-reply:${clientIp}`, 15, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many ticket replies. Please wait a moment.' });
    }

    const ticketId = String(req.params.ticketId || '').trim().toUpperCase();
    const adminSess = getTechSupportAdminSession(req);
    const mobile = String(req.body?.mobile || '').trim();
    const messageText = String(req.body?.messageText || '').trim();

    if (messageText.length < 2 || messageText.length > 2500) {
      return res.status(400).json({ error: 'Reply message must be between 2 and 2,500 characters.' });
    }

    const row = db.prepare('SELECT * FROM tech_support_tickets WHERE UPPER(ticket_id) = ?').get(ticketId) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'Ticket not found.' });

    if (!adminSess) {
      if (!isValidIndianMobile(mobile) || row.mobile !== mobile) {
        return res.status(403).json({ error: 'Mobile number verification failed for replying to this ticket.' });
      }
      if (isTechParticipantBlocked(null, mobile)) {
        return res.status(403).json({ error: 'Blocked users cannot post replies.' });
      }
    }

    const now = new Date().toISOString();
    const replyId = `TREP-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const senderRole = adminSess ? (adminSess.role === 'main_admin' ? 'main_admin' : 'tech_support_staff') : 'public_user';
    const senderId = adminSess ? adminSess.member_id || 'MAIN-ADMIN-HO' : `TICKET-USER-${row.mobile}`;
    const senderName = adminSess ? adminSess.display_name : row.full_name;

    db.prepare(
      `INSERT INTO tech_support_ticket_replies (
        id, ticket_id, sender_role, sender_id, sender_name, message_text, is_automated, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    ).run(replyId, row.ticket_id, senderRole, senderId, senderName, messageText, now);

    const history = row.history_json ? JSON.parse(row.history_json) : [];
    history.push({
      timestamp: now,
      action: adminSess ? 'Support Response Posted' : 'User Follow-up Posted',
      actor: senderName,
      status: row.status,
      note: messageText.slice(0, 120)
    });

    db.prepare('UPDATE tech_support_tickets SET history_json = ?, updated_at = ? WHERE ticket_id = ?').run(
      JSON.stringify(history),
      now,
      row.ticket_id
    );

    const updatedRow = db.prepare('SELECT * FROM tech_support_tickets WHERE ticket_id = ?').get(row.ticket_id) as Record<string, any>;
    const replies = db.prepare('SELECT * FROM tech_support_ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC').all(row.ticket_id) as Array<Record<string, any>>;
    const isMainReply = adminSess?.role === 'main_admin';
    const fullSerialized = serializeTechTicket(updatedRow, replies, true);
    const maskedSerialized = serializeTechTicket(updatedRow, replies, false);

    broadcastWs('prod', 'ws:tech_ticket', fullSerialized, (meta) => meta.roleType === 'main_admin');
    broadcastWs('prod', 'ws:tech_ticket', maskedSerialized, (meta) => meta.roleType === 'tech_support_staff');
    return res.status(201).json({ ticket: isMainReply ? fullSerialized : maskedSerialized });
  });

  app.get('/api/tech-wing/admin/tickets', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) {
      return res.status(401).json({ error: 'Main Admin or Technical Support Staff authentication required.' });
    }
    const isMain = adminSess.role === 'main_admin';

    const statusFilter = String(req.query.status || '').trim();
    const circleFilter = String(req.query.circleId || '').trim();
    const categoryFilter = String(req.query.category || '').trim();
    const search = String(req.query.search || '').trim().toLowerCase();

    const rows = db.prepare('SELECT * FROM tech_support_tickets ORDER BY updated_at DESC').all() as Array<Record<string, any>>;
    const allReplies = db.prepare('SELECT * FROM tech_support_ticket_replies ORDER BY created_at ASC').all() as Array<Record<string, any>>;
    const repliesByTicket = new Map<string, Array<Record<string, any>>>();
    for (const rep of allReplies) {
      const list = repliesByTicket.get(rep.ticket_id) || [];
      list.push(rep);
      repliesByTicket.set(rep.ticket_id, list);
    }

    const filtered = rows
      .filter((r) => {
        if (statusFilter && statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (circleFilter && circleFilter !== 'all' && r.circle_id !== circleFilter) return false;
        if (categoryFilter && categoryFilter !== 'all' && r.category !== categoryFilter) return false;
        if (search) {
          const hay = `${r.ticket_id} ${r.circle_name} ${r.category} ${r.full_name} ${isMain ? r.mobile : maskPhone(r.mobile)} ${r.subject} ${r.description}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .map((r) => serializeTechTicket(r, repliesByTicket.get(r.ticket_id) || [], isMain));

    return res.json({ tickets: filtered });
  });

  app.patch('/api/tech-wing/admin/tickets/:ticketId', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) {
      return res.status(401).json({ error: 'Main Admin or Technical Support Staff authentication required.' });
    }

    const ticketId = String(req.params.ticketId || '').trim().toUpperCase();
    const row = db.prepare('SELECT * FROM tech_support_tickets WHERE UPPER(ticket_id) = ?').get(ticketId) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'Ticket not found.' });

    const body = req.body || {};
    const validStatuses = new Set(['Pending', 'Processing', 'Resolved', 'Closed']);
    const nextStatus = validStatuses.has(body.status) ? String(body.status) : row.status;

    let assignedStaffId: string | null = row.assigned_staff_id || null;
    let assignedStaffName: string | null = row.assigned_staff_name || null;
    if (body.assignedStaffId !== undefined) {
      const candidate = String(body.assignedStaffId || '').trim();
      if (!candidate) {
        assignedStaffId = null;
        assignedStaffName = null;
      } else if (candidate === 'MAIN-ADMIN-HO') {
        assignedStaffId = 'MAIN-ADMIN-HO';
        assignedStaffName = 'Sri Kota Narasimha Murthy (Main Admin)';
      } else {
        const staffRow = db
          .prepare('SELECT participant_id, full_name FROM tech_support_staff WHERE participant_id = ?')
          .get(candidate) as { participant_id: string; full_name: string } | undefined;
        if (!staffRow) return res.status(404).json({ error: 'Selected technical support staff member not found.' });
        assignedStaffId = staffRow.participant_id;
        assignedStaffName = staffRow.full_name;
      }
    }

    const now = new Date().toISOString();
    const history = row.history_json ? JSON.parse(row.history_json) : [];
    const changes: string[] = [];
    if (nextStatus !== row.status) changes.push(`Status: ${row.status} -> ${nextStatus}`);
    if (assignedStaffId !== (row.assigned_staff_id || null)) {
      changes.push(`Assigned: ${assignedStaffName || 'Unassigned'}`);
    }
    if (body.note) changes.push(String(body.note).trim());

    history.push({
      timestamp: now,
      action: 'Ticket Updated',
      actor: adminSess.display_name,
      status: nextStatus,
      note: changes.join(' · ') || 'Updated by Technical Wing Administration'
    });

    db.prepare(
      `UPDATE tech_support_tickets
       SET status = ?, assigned_staff_id = ?, assigned_staff_name = ?, history_json = ?, updated_at = ?
       WHERE ticket_id = ?`
    ).run(nextStatus, assignedStaffId, assignedStaffName, JSON.stringify(history), now, row.ticket_id);

    const updated = db.prepare('SELECT * FROM tech_support_tickets WHERE ticket_id = ?').get(row.ticket_id) as Record<string, any>;
    const replies = db.prepare('SELECT * FROM tech_support_ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC').all(row.ticket_id) as Array<Record<string, any>>;
    const isMainPatch = adminSess.role === 'main_admin';
    const fullSerialized = serializeTechTicket(updated, replies, true);
    const maskedSerialized = serializeTechTicket(updated, replies, false);

    broadcastWs('prod', 'ws:tech_ticket', fullSerialized, (meta) => meta.roleType === 'main_admin');
    broadcastWs('prod', 'ws:tech_ticket', maskedSerialized, (meta) => meta.roleType === 'tech_support_staff');
    addAuditLog(adminSess.display_name, `TECH TICKET UPDATED: ${row.ticket_id} -> ${nextStatus}`);
    return res.json({ ticket: isMainPatch ? fullSerialized : maskedSerialized });
  });

  app.get('/api/tech-wing/admin/staff', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) return res.status(401).json({ error: 'Technical Wing administration session required.' });

    const onlineIds = new Set<string>();
    for (const meta of wsClients.values()) {
      if (meta.dbMode === 'prod') onlineIds.add(meta.participantId);
    }

    const rows = db
      .prepare('SELECT id, participant_id, full_name, designation, specialization, username, is_active, created_by, created_at, updated_at FROM tech_support_staff ORDER BY created_at ASC')
      .all() as Array<Record<string, any>>;

    const staff = rows.map((s) => ({
      id: s.id,
      participantId: s.participant_id,
      fullName: s.full_name,
      designation: s.designation,
      specialization: s.specialization,
      username: s.username,
      isActive: s.is_active === 1,
      online: onlineIds.has(s.participant_id),
      createdBy: s.created_by,
      createdAt: s.created_at
    }));

    return res.json({ staff });
  });

  app.post('/api/tech-wing/admin/staff', (req, res) => {
    const adminSess = getAdminSession(req);
    if (!adminSess || adminSess.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can create or update Technical Support Staff accounts.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const designation = String(req.body?.designation || 'Technical Support Engineer').trim();
    const specialization = String(req.body?.specialization || 'All Circles & Chat Support').trim();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) return res.status(400).json({ error: 'Staff full name is required.' });
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return res.status(400).json({ error: 'Username must be 3–32 lowercase letters, numbers, dots, underscores, or hyphens.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const existing = db.prepare('SELECT id FROM tech_support_staff WHERE LOWER(username) = ?').get(username);
    if (existing) {
      return res.status(409).json({ error: `Username "${username}" is already assigned.` });
    }

    const id = `TSID-${Date.now().toString(36).toUpperCase()}`;
    const participantId = `TECH-STAFF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const { hash, salt } = hashSecretScrypt(password);
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO tech_support_staff (
        id, participant_id, full_name, designation, specialization, username,
        password_hash, password_salt, is_active, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    ).run(id, participantId, fullName, designation, specialization, username, hash, salt, adminSess.display_name, now, now);

    addAuditLog(adminSess.display_name, `CREATED TECH SUPPORT STAFF: ${fullName} (${participantId})`);

    return res.status(201).json({
      staff: {
        id,
        participantId,
        fullName,
        designation,
        specialization,
        username,
        isActive: true,
        online: false,
        createdBy: adminSess.display_name,
        createdAt: now
      }
    });
  });

  app.patch('/api/tech-wing/admin/staff/:id', (req, res) => {
    const adminSess = getAdminSession(req);
    if (!adminSess || adminSess.role !== 'main_admin') {
      return res.status(403).json({ error: 'Only Main Admin can activate or deactivate Technical Support Staff.' });
    }
    const row = db.prepare('SELECT * FROM tech_support_staff WHERE id = ?').get(req.params.id) as Record<string, any> | undefined;
    if (!row) return res.status(404).json({ error: 'Staff record not found.' });

    const nextActive = req.body?.isActive === false ? 0 : 1;
    const now = new Date().toISOString();
    db.prepare('UPDATE tech_support_staff SET is_active = ?, updated_at = ? WHERE id = ?').run(nextActive, now, row.id);

    if (nextActive === 0) {
      securityDb.prepare('DELETE FROM admin_sessions WHERE member_id = ?').run(row.participant_id);
      for (const [sock, meta] of wsClients.entries()) {
        if (meta.participantId === row.participant_id) {
          sock.close(4003, 'Staff account deactivated');
        }
      }
    }

    addAuditLog(adminSess.display_name, `TECH STAFF ${row.full_name} -> ${nextActive === 1 ? 'Active' : 'Deactivated'}`);
    return res.json({ id: row.id, isActive: nextActive === 1 });
  });

  app.post('/api/tech-wing/reports', (req, res) => {
    const chatSess = getChatSession(db, req);
    const adminSess = getTechSupportAdminSession(req);
    if (!chatSess && !adminSess) {
      return res.status(401).json({ error: 'Active Technical Wing session required to submit an abuse report.' });
    }
    const actorId = adminSess ? adminSess.member_id || 'MAIN-ADMIN-HO' : chatSess!.participant_id;
    const actorName = adminSess ? adminSess.display_name : chatSess!.full_name;

    if (!checkTechWingRateLimit(`report:${actorId}`, 5, 60 * 1000)) {
      return res.status(429).json({ error: 'Too many reports submitted recently.' });
    }

    const reason = String(req.body?.reason || '').trim();
    const details = String(req.body?.details || '').trim();
    const reportedParticipantId = String(req.body?.reportedParticipantId || '').trim() || null;
    const ticketId = String(req.body?.ticketId || '').trim() || null;

    if (reason.length < 3 || reason.length > 150) {
      return res.status(400).json({ error: 'Provide a clear reason (3–150 characters).' });
    }

    const id = `TREP-ABUSE-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO tech_support_reports (id, reporter_id, reporter_name, reported_participant_id, ticket_id, reason, details, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?)`
    ).run(id, actorId, actorName, reportedParticipantId, ticketId, reason, details || null, now);

    addAuditLog(actorName, `TECH WING ABUSE REPORT: ${id} (${reason})`);
    return res.status(201).json({ report: { id, reason, status: 'Open', createdAt: now } });
  });

  app.get('/api/tech-wing/admin/safety', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) return res.status(401).json({ error: 'Technical Wing administration session required.' });
    const isMain = adminSess.role === 'main_admin';

    const blockedRaw = db.prepare('SELECT * FROM tech_support_blocked_users WHERE is_active = 1 ORDER BY created_at DESC').all() as Array<Record<string, any>>;
    const reportsRaw = db.prepare('SELECT * FROM tech_support_reports ORDER BY created_at DESC LIMIT 100').all() as Array<Record<string, any>>;
    const blocked = isMain
      ? blockedRaw
      : blockedRaw.map((b) => ({ ...b, mobile: b.mobile ? maskPhone(b.mobile) : null }));
    const reports = isMain
      ? reportsRaw
      : reportsRaw.map((r) => ({ ...r, details: r.details ? maskFreeTextPii(r.details) : r.details }));
    return res.json({ blocked, reports });
  });

  app.post('/api/tech-wing/admin/block', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) return res.status(401).json({ error: 'Technical Wing administration session required.' });

    const participantId = String(req.body?.participantId || '').trim() || null;
    const mobile = String(req.body?.mobile || '').trim() || null;
    const reason = String(req.body?.reason || 'Abusive or spam activity').trim();

    if (!participantId && !mobile) {
      return res.status(400).json({ error: 'Provide participantId or mobile to block.' });
    }
    if (participantId === 'MAIN-ADMIN-HO') {
      return res.status(400).json({ error: 'Cannot block Head Office Main Admin.' });
    }

    const id = `TBLK-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO tech_support_blocked_users (id, participant_id, mobile, reason, blocked_by, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    ).run(id, participantId, mobile, reason, adminSess.display_name, now);

    if (participantId) {
      for (const [sock, meta] of wsClients.entries()) {
        if (meta.participantId === participantId) {
          sock.close(4003, 'Blocked by Technical Support Administration');
        }
      }
    }

    const isMain = adminSess.role === 'main_admin';
    addAuditLog(adminSess.display_name, `TECH WING BLOCKED USER: ${participantId || (mobile ? maskPhone(mobile) : 'unknown')} (${reason})`);
    return res.status(201).json({
      blocked: {
        id,
        participantId,
        mobile: mobile ? (isMain ? mobile : maskPhone(mobile)) : null,
        reason,
        blockedBy: adminSess.display_name,
        createdAt: now
      }
    });
  });

  app.post('/api/tech-wing/admin/unblock', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) return res.status(401).json({ error: 'Technical Wing administration session required.' });

    const id = String(req.body?.id || '').trim();
    if (!id) return res.status(400).json({ error: 'Block record ID required.' });

    db.prepare('UPDATE tech_support_blocked_users SET is_active = 0 WHERE id = ?').run(id);
    addAuditLog(adminSess.display_name, `TECH WING UNBLOCKED: ${id}`);
    return res.json({ unblocked: true, id });
  });

  app.patch('/api/tech-wing/admin/reports/:id', (req, res) => {
    const adminSess = getTechSupportAdminSession(req);
    if (!adminSess) return res.status(401).json({ error: 'Technical Wing administration session required.' });
    const status = ['Open', 'Reviewed', 'Dismissed'].includes(req.body?.status) ? req.body.status : 'Reviewed';
    db.prepare('UPDATE tech_support_reports SET status = ?, reviewed_by = ? WHERE id = ?').run(status, adminSess.display_name, req.params.id);
    return res.json({ id: req.params.id, status });
  });

  // Independent Circle Databases & Three-Level Approval Workflow (All eligible circles; excludes KECT INDIA & Indians Power)
  registerCircleGovernanceRoutes(app, {
    db,
    securityDb,
    dataDir: DATA_DIR,
    registry: dbRegistry,
    getAdminSession,
    getMainAdminCreds,
    verifyMainAdminCredentials,
    hashSecretScrypt,
    verifySecretScrypt,
    addAuditLog,
    securityAlerts
  });

  // Multilingual (All 22 Scheduled Languages + English) & Voice Accessibility Routes
  const translationsCacheDb = dbRegistry.registerDatabase({
    key: 'translations_cache',
    label: 'Multilingual Translation Cache DB',
    kind: 'support',
    filePath: path.join(DATA_DIR, 'translations_cache.db')
  });
  registerMultilingualVoiceRoutes(app, DATA_DIR, translationsCacheDb);

  // KOTA GROUP INDIA Official WhatsApp Chat & WhatsApp Business Platform API Notifications (Database 02)
  registerKotaWhatsAppRoutes(app, {
    db: kotaGroupDb,
    getAdminSession,
    addAuditLog: addDualSecurityAuditLog,
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });

  // KOTA IMPORT & EXPORT COMPANY (Managing Partner: Y. Kiranmayi) Independent Circle DB Routes
  registerImportExportCompanyRoutes(app, {
    db: kieDb,
    dataDir: DATA_DIR,
    getAdminSession,
    addAuditLog: addDualSecurityAuditLog,
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });

  // KOTA GROUP INDIA Public Gallery (Database 02), KECTINDIA Isolated Gallery (Database 01) & Isolated Per-Circle Galleries (.data/circles/<id>.db) via Cloudinary fk1xrlm7
  const galleryController = registerCloudinaryGalleryRoutes(app, {
    db: kotaGroupDb,
    kectDb: db,
    registry: dbRegistry,
    dataDir: DATA_DIR,
    getAdminSession,
    addAuditLog: addDualSecurityAuditLog,
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });
  galleryController.syncCirclesFromKotaConfigs();

  // Database 02 — KOTA GROUP INDIA Core Partner, Agreement, Tile & Circle Dataset APIs
  registerKotaGroupDbRoutes(app, {
    kotaGroupDb,
    vaultDb: securityDb,
    getCircleDb: (circleId: string) =>
      dbRegistry.getProxy(
        circleId === 'kota_import_export_company' ? 'kota_import_export_company' : `circle_${circleId}`
      ),
    getAdminSession,
    addCentralAuditLog,
    onAutoProvisionCircle: (circleId, circleName, actor, shortTag) => {
      galleryController.ensureRegisteredCircle(circleId, circleName, actor, shortTag, false);
    },
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });

  // KECTINDIA Sections 8-13: Random Non-Sequential 5-Level Committee IDs, 1-Page Official Sheets, Upward DB & Missing Report Register
  registerKectCommitteeReportingRoutes(app, {
    reportsDb,
    kectDb: db,
    getAdminSession,
    getStateCode,
    getDistrictCode,
    addAuditLog,
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });

  // Multi-Database Health Inventory, SHA-256 Verified Hot Backup & Guarded Restoration (Super Main Admin Only)
  registerBackupManagerRoutes(app, {
    registry: dbRegistry,
    getAdminSession,
    isDbAccessAuthorized,
    addCentralAuditLog,
    onSecurityEvent: (evt) => {
      void securityAlerts.recordAndAlert({
        eventType: evt.eventType,
        severity: evt.severity,
        targetAccount: evt.targetAccount,
        sourceIp: securityAlerts.getClientIp(evt.req),
        userAgent: String(evt.req.headers['user-agent'] || ''),
        summary: evt.summary
      });
    }
  });

  // Guarantee unmatched /api/* routes always return 404 JSON instead of SPA HTML
  app.use('/api', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    return res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
      code: 'API_NOT_FOUND',
      path: req.originalUrl,
      method: req.method
    });
  });

  // Guarantee /api/* middleware errors (invalid JSON, >25MB payload, unhandled route throws) always return JSON
  app.use('/api', (err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (res.headersSent) return;
    const status =
      err?.type === 'entity.too.large'
        ? 413
        : err?.type === 'entity.parse.failed' || err instanceof SyntaxError
        ? 400
        : Number(err?.status || err?.statusCode) >= 400 && Number(err?.status || err?.statusCode) < 600
        ? Number(err.status || err.statusCode)
        : 500;
    const message =
      status === 413
        ? 'Uploaded request payload exceeds the 25 MB limit.'
        : status === 400 && (err?.type === 'entity.parse.failed' || err instanceof SyntaxError)
        ? 'Malformed JSON request body.'
        : err instanceof Error && err.message
        ? err.message
        : 'Internal server error while processing API request.';
    console.error(`[API Error] ${req.method} ${req.originalUrl} -> HTTP ${status}:`, err?.message || err);
    res.setHeader('Content-Type', 'application/json');
    return res.status(status).json({
      error: message,
      code:
        err?.type === 'entity.too.large'
          ? 'PAYLOAD_TOO_LARGE'
          : err?.type === 'entity.parse.failed' || err instanceof SyntaxError
          ? 'INVALID_JSON_BODY'
          : 'API_INTERNAL_ERROR'
    });
  });

  // Mount Vite Dev Middleware or Static Production Build
  const distPath = path.resolve(process.cwd(), '../frontend/dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/') || req.path === '/api') {
        res.setHeader('Content-Type', 'application/json');
        return res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}`, code: 'API_NOT_FOUND' });
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/kect-chat' });

  wss.on('connection', (socket, req) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    const token = reqUrl.searchParams.get('chatToken') || '';
    const isTest = reqUrl.searchParams.get('testDb') === '1';
    const targetDb = resolveChatDb(isTest);

    const sessRow = targetDb.prepare('SELECT * FROM chat_sessions WHERE chat_token = ?').get(token) as
      | {
          participant_id: string;
          full_name: string;
          level: string;
          role_type: string;
          state: string;
          district: string;
          mandal: string;
          village: string;
          cod_number?: string | null;
        }
      | undefined;

    if (!sessRow) {
      socket.close(4001, 'Unauthorized chat token');
      return;
    }
    if (sessRow.role_type === 'public_tech_guest' && isTechParticipantBlocked(sessRow.participant_id, sessRow.cod_number || sessRow.district)) {
      socket.close(4003, 'Blocked from Technical Support live chat');
      return;
    }

    const dbMode = isTest ? 'test' : 'prod';
    wsClients.set(socket, {
      dbMode,
      participantId: sessRow.participant_id,
      fullName: sessRow.full_name,
      level: sessRow.level,
      roleType: sessRow.role_type,
      state: sessRow.state,
      district: sessRow.district,
      mandal: sessRow.mandal,
      village: sessRow.village
    });

    broadcastWs(
      dbMode,
      'ws:presence',
      {
        participantId: sessRow.participant_id,
        online: true
      },
      (meta) => {
        if (sessRow.role_type === 'public_tech_guest') {
          return meta.roleType === 'main_admin' || meta.roleType === 'tech_support_staff' || meta.participantId === sessRow.participant_id;
        }
        if (sessRow.role_type === 'main_admin' || sessRow.role_type === 'tech_support_staff') {
          return true;
        }
        return meta.roleType !== 'public_tech_guest' && meta.roleType !== 'tech_support_staff';
      }
    );

    socket.on('message', (raw) => {
      try {
        const evt = JSON.parse(raw.toString());
        if (
          evt &&
          typeof evt.type === 'string' &&
          evt.type.startsWith('webrtc:')
        ) {
          if (sessRow.role_type === 'public_tech_guest') {
            if (isTechParticipantBlocked(sessRow.participant_id, sessRow.cod_number || sessRow.district)) {
              socket.close(4003, 'Blocked');
              return;
            }
            const targetPid = String(evt.payload?.targetParticipantId || '').trim();
            const allowedTarget =
              targetPid === 'MAIN-ADMIN-HO' ||
              Boolean(
                db
                  .prepare('SELECT id FROM tech_support_staff WHERE participant_id = ? AND is_active = 1')
                  .get(targetPid)
              );
            if (!allowedTarget) return;
          }

          broadcastWs(
            dbMode,
            evt.type,
            {
              ...evt.payload,
              fromId: sessRow.participant_id,
              fromName: sessRow.full_name
            },
            (meta) => {
              if (evt.payload?.targetParticipantId) {
                return meta.participantId === evt.payload.targetParticipantId;
              }
              return meta.participantId !== sessRow.participant_id && meta.roleType !== 'public_tech_guest';
            }
          );
        }
      } catch {
        // ignore malformed frames
      }
    });

    socket.on('close', () => {
      const removed = wsClients.get(socket);
      wsClients.delete(socket);
      if (removed) {
        broadcastWs(
          dbMode,
          'ws:presence',
          {
            participantId: removed.participantId,
            online: false
          },
          (meta) => {
            if (removed.roleType === 'public_tech_guest') {
              return meta.roleType === 'main_admin' || meta.roleType === 'tech_support_staff';
            }
            if (removed.roleType === 'main_admin' || removed.roleType === 'tech_support_staff') {
              return true;
            }
            return meta.roleType !== 'public_tech_guest' && meta.roleType !== 'tech_support_staff';
          }
        );
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KECT INDIA + KOTA GROUP INDIA server + WebSocket running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
