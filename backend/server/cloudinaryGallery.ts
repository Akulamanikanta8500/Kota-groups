import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRegistry } from './dbRegistry.ts';

export type GallerySection = 'photos' | 'videos' | 'documents';
export type GalleryMediaKind = 'photo' | 'video' | 'document';
export type GalleryScope = 'kota_group' | 'kectindia' | 'business_circle';
export type GallerySectionKey =
  | 'kota_photos'
  | 'kota_videos'
  | 'kota_documents'
  | 'kect_photos'
  | 'kect_videos'
  | 'kect_documents'
  | 'business_circles';
export type GalleryApprovalStatus = 'Approved' | 'Pending Review' | 'Rejected';
export type GalleryVisibility = 'public' | 'private';

export interface CloudinaryGalleryDeps {
  db: DatabaseSync;
  kectDb?: DatabaseSync;
  registry?: DatabaseRegistry;
  dataDir?: string;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    username: string | null;
    member_id?: string | null;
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

export interface RegisteredBusinessCircle {
  id: string;
  name: string;
  shortTag: string;
  isCore: boolean;
  dbFile: string;
  createdBy: string;
  createdAt: string;
}

const FIXED_CLOUDINARY_ENV = 'fk1xrlm7';
const MAX_UPLOAD_BYTES = 18 * 1024 * 1024; // 18 MB safe cap for Free Plan + API payload
const CIRCLE_ID_REGEX = /^[a-z0-9_]{2,64}$/;
const RESERVED_NON_CIRCLE_SLUGS = new Set([
  'kota_education_and_charitable_trust',
  'kectindia',
  'kect',
  'kota_group_india',
  'kota_group',
  'all',
  'core',
  'master_security'
]);

export const CANONICAL_BUSINESS_CIRCLES = [
  { id: 'arian_trade_agency', name: 'ARIAN TRADE AGENCY', shortTag: 'Arian Trade' },
  { id: 'siona_pharmacy', name: 'SIONA PHARMACY', shortTag: 'Siona Pharmacy' },
  { id: 'kota_technology', name: 'KOTA TECHNOLOGIES', shortTag: 'Kota Tech' },
  { id: 'kota_fashion_design', name: 'KOTA FASHION DESIGNING', shortTag: 'Kota Fashion' },
  { id: 'kota_gems_and_jewellery', name: 'KOTA GEMS AND JEWELLERY', shortTag: 'Kota Gems' },
  { id: 'kota_leather_and_footwear', name: 'KOTA LEATHER AND FOOTWEAR', shortTag: 'Kota Leather' },
  { id: 'kota_food_court', name: 'KOTA FOOD COURT', shortTag: 'Kota Food' },
  { id: 'kota_movie_creations', name: 'KOTA MOVIE CREATIONS', shortTag: 'Kota Movies' },
  { id: 'indians_power', name: 'INDIANS POWER', shortTag: 'Indians Power' },
  { id: 'brick_industries', name: 'KOTA BRICK INDUSTRIES', shortTag: 'Brick Industries' },
  { id: 'kota_travel_agency', name: 'KOTA TRAVEL AGENCY', shortTag: 'Kota Travels' },
  { id: 'kota_courier_service', name: 'KOTA COURIER SERVICE', shortTag: 'Kota Courier' },
  { id: 'kota_manpower_and_security', name: 'KOTA MANPOWER AND SECURITY SERVICES', shortTag: 'Kota Manpower' },
  { id: 'kota_construction_and_infra', name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA', shortTag: 'Kota Infra' },
  { id: 'victoria_global_educational_society', name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY', shortTag: 'Victoria Global' },
  { id: 'kota_institute_of_health_and_medical_sciences', name: 'KOTA INSTITUTE OF HEALTH & MEDICAL RESEARCH', shortTag: 'Kota Medical' },
  { id: 'kota_manufacturing_units', name: 'KOTA MANUFACTURING UNITS', shortTag: 'Kota Mfg' },
  { id: 'kota_import_export_company', name: 'KOTA IMPORT & EXPORT COMPANY', shortTag: 'Kota Import & Export' },
  { id: 'nava_nidhi_multipurpose_ltd', name: 'NAVA NIDHI MULTIPURPOSE LIMITED', shortTag: 'Nava Nidhi' }
] as const;

// Backward-compatible export alias
export const BUSINESS_CIRCLE_GALLERY_OPTIONS = CANONICAL_BUSINESS_CIRCLES;

const ALLOWED_MIMES: Record<GallerySection, Set<string>> = {
  photos: new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']),
  videos: new Set(['video/mp4', 'video/webm', 'video/quicktime']),
  documents: new Set(['application/pdf'])
};

const VALID_SECTION_KEYS = new Set<GallerySectionKey>([
  'kota_photos',
  'kota_videos',
  'kota_documents',
  'kect_photos',
  'kect_videos',
  'kect_documents',
  'business_circles'
]);

const VALID_APPROVAL_STATUSES = new Set<GalleryApprovalStatus>([
  'Approved',
  'Pending Review',
  'Rejected'
]);

function cleanShort(val: unknown, fallback = '', maxLen = 180): string {
  const s = String(val || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return s || fallback;
}

function cleanLong(val: unknown, maxLen = 1200): string {
  return String(val || '').trim().slice(0, maxLen);
}

function normalizeCircleSlug(raw: unknown): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  if (cleaned === 'kota_import_and_export') {
    return 'kota_import_export_company';
  }
  return cleaned;
}

function sanitizePublicHttpUrl(raw: unknown): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (value.startsWith('./assets/')) return value.slice(1);
  if (value.startsWith('/assets/')) return value;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    if (host === '169.254.169.254' || host === 'metadata.google.internal') {
      return '';
    }
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (parsed.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1')) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function isSafeUpstreamPdfUrl(safeUrl: string): boolean {
  if (safeUrl.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.toLowerCase();
    if (
      host === '169.254.169.254' ||
      host === 'metadata.google.internal' ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1'));
  } catch {
    return false;
  }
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

function getCloudinaryServerConfig() {
  // Always lock to the existing Cloudinary environment fk1xrlm7 (Free Plan)
  const configuredCloud = String(process.env.CLOUDINARY_CLOUD_NAME || FIXED_CLOUDINARY_ENV).trim();
  const cloudName = configuredCloud === FIXED_CLOUDINARY_ENV ? configuredCloud : FIXED_CLOUDINARY_ENV;
  const apiKey = String(
    process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_CLOUD_KEY || ''
  ).trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || '').trim();
  const uploadFolder =
    String(process.env.CLOUDINARY_UPLOAD_FOLDER || 'kota-group-india').trim() || 'kota-group-india';

  const hasApiKey = Boolean(apiKey);
  const hasApiSecret = Boolean(apiSecret);
  const missingEnvVars: string[] = [];
  if (!hasApiKey) missingEnvVars.push('CLOUDINARY_API_KEY');
  if (!hasApiSecret) missingEnvVars.push('CLOUDINARY_API_SECRET');

  return {
    cloudName,
    plan: 'Free Plan',
    apiKey,
    apiSecret,
    uploadFolder,
    hasApiKey,
    hasApiSecret,
    readyForSignedUpload: hasApiKey && hasApiSecret,
    missingEnvVars
  };
}

function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const serialized = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${serialized}${apiSecret}`).digest('hex');
}

function parseDataUrl(dataUrl: string): { mimeType: string; buffer: Buffer } | null {
  const match = /^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  return { mimeType, buffer };
}

function hasImagePolyglotHeader(buf: Buffer): boolean {
  const head = buf.subarray(0, Math.min(buf.length, 2048)).toString('latin1').toLowerCase();
  return (
    head.includes('<svg') ||
    head.includes('<script') ||
    head.includes('<!doctype html') ||
    head.includes('<html')
  );
}

function verifyMagicBytes(mimeType: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 4).toString('ascii') === '%PDF';
  }
  if (mimeType === 'image/png') {
    if (buf.length < 24 || hasImagePolyglotHeader(buf)) return false;
    const pngSig =
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a;
    const ihdr = buf.subarray(12, 16).toString('ascii') === 'IHDR';
    return pngSig && ihdr;
  }
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    if (buf.length < 8 || hasImagePolyglotHeader(buf)) return false;
    const soi = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const m = buf[3];
    const validMarker =
      (m >= 0xe0 && m <= 0xef) || m === 0xdb || (m >= 0xc0 && m <= 0xcf) || m === 0xfe;
    return soi && validMarker;
  }
  if (mimeType === 'image/webp') {
    if (buf.length < 16 || hasImagePolyglotHeader(buf)) return false;
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP' &&
      buf.subarray(12, 15).toString('ascii') === 'VP8'
    );
  }
  if (mimeType === 'video/webm') {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  if (mimeType === 'video/mp4' || mimeType === 'video/quicktime') {
    return buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return false;
}

function ensureGalleryColumns(targetDb: DatabaseSync, tableName: string) {
  const cols = targetDb
    .prepare(`PRAGMA table_info(${tableName})`)
    .all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));

  const migrations: Array<{ col: string; ddl: string }> = [
    { col: 'scope', ddl: `ALTER TABLE ${tableName} ADD COLUMN scope TEXT NOT NULL DEFAULT 'kota_group'` },
    { col: 'section_key', ddl: `ALTER TABLE ${tableName} ADD COLUMN section_key TEXT NOT NULL DEFAULT 'kota_photos'` },
    { col: 'circle_id', ddl: `ALTER TABLE ${tableName} ADD COLUMN circle_id TEXT NOT NULL DEFAULT ''` },
    { col: 'circle_name', ddl: `ALTER TABLE ${tableName} ADD COLUMN circle_name TEXT NOT NULL DEFAULT ''` },
    { col: 'uploader_id', ddl: `ALTER TABLE ${tableName} ADD COLUMN uploader_id TEXT NOT NULL DEFAULT 'SUPER_MAIN_ADMIN'` },
    { col: 'approval_status', ddl: `ALTER TABLE ${tableName} ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'Approved'` },
    { col: 'rejection_reason', ddl: `ALTER TABLE ${tableName} ADD COLUMN rejection_reason TEXT NOT NULL DEFAULT ''` },
    { col: 'reviewed_by', ddl: `ALTER TABLE ${tableName} ADD COLUMN reviewed_by TEXT NOT NULL DEFAULT ''` },
    { col: 'reviewed_at', ddl: `ALTER TABLE ${tableName} ADD COLUMN reviewed_at TEXT NOT NULL DEFAULT ''` },
    { col: 'approved_at', ddl: `ALTER TABLE ${tableName} ADD COLUMN approved_at TEXT NOT NULL DEFAULT ''` },
    { col: 'visibility', ddl: `ALTER TABLE ${tableName} ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public'` }
  ];

  for (const m of migrations) {
    if (!existing.has(m.col)) {
      targetDb.exec(m.ddl);
    }
  }
}

function initGallerySchemaOnDb(
  targetDb: DatabaseSync,
  tableName: string,
  auditTableName: string,
  defaultScope: GalleryScope,
  lockedCircleId?: string
) {
  const defaultSectionKey =
    defaultScope === 'kectindia'
      ? 'kect_photos'
      : defaultScope === 'business_circle'
      ? 'business_circles'
      : 'kota_photos';

  targetDb.exec(`
    CREATE TABLE IF NOT EXISTS ${tableName} (
      id TEXT PRIMARY KEY,
      gallery_section TEXT NOT NULL CHECK (gallery_section IN ('photos', 'videos', 'documents')),
      media_kind TEXT NOT NULL CHECK (media_kind IN ('photo', 'video', 'document')),
      scope TEXT NOT NULL DEFAULT '${defaultScope}',
      section_key TEXT NOT NULL DEFAULT '${defaultSectionKey}',
      circle_id TEXT NOT NULL DEFAULT '${lockedCircleId || ''}',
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

    CREATE TABLE IF NOT EXISTS ${auditTableName} (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL,
      section_key TEXT NOT NULL DEFAULT '',
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      outcome TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  ensureGalleryColumns(targetDb, tableName);

  // Backfill section_key for any legacy rows migrated cleanly
  targetDb.exec(`
    UPDATE ${tableName}
    SET section_key = CASE
      WHEN scope = 'business_circle' THEN 'business_circles'
      WHEN scope = 'kectindia' AND gallery_section = 'documents' THEN 'kect_documents'
      WHEN scope = 'kectindia' AND gallery_section = 'videos' THEN 'kect_videos'
      WHEN scope = 'kectindia' THEN 'kect_photos'
      WHEN gallery_section = 'videos' THEN 'kota_videos'
      WHEN gallery_section = 'documents' THEN 'kota_documents'
      ELSE 'kota_photos'
    END
    WHERE section_key = ''
       OR (section_key = 'kota_photos' AND gallery_section != 'photos')
       OR (scope != 'kota_group' AND section_key LIKE 'kota_%');

    CREATE INDEX IF NOT EXISTS idx_${tableName}_section
      ON ${tableName}(gallery_section, is_published, sort_order, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_${tableName}_key_status
      ON ${tableName}(section_key, approval_status, visibility, is_published, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_${auditTableName}_created
      ON ${auditTableName}(created_at DESC);

    -- Database-level immutability on gallery audit logs
    CREATE TRIGGER IF NOT EXISTS trg_${auditTableName}_no_update
    BEFORE UPDATE ON ${auditTableName}
    BEGIN
      SELECT RAISE(ABORT, 'Gallery audit log entries are immutable and cannot be modified.');
    END;

    CREATE TRIGGER IF NOT EXISTS trg_${auditTableName}_no_delete
    BEFORE DELETE ON ${auditTableName}
    BEGIN
      SELECT RAISE(ABORT, 'Gallery audit log entries are permanent and cannot be deleted.');
    END;
  `);

  // Database-level cross-circle and cross-DB isolation guards
  if (defaultScope === 'business_circle' && lockedCircleId) {
    const safeCidSql = lockedCircleId.replace(/'/g, "''");
    targetDb.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_${tableName}_lock_circle_insert
      BEFORE INSERT ON ${tableName}
      WHEN NEW.circle_id != '${safeCidSql}' OR NEW.scope != 'business_circle' OR NEW.section_key != 'business_circles'
      BEGIN
        SELECT RAISE(ABORT, 'Database isolation violation: cross-circle gallery insertion blocked.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_${tableName}_lock_circle_update
      BEFORE UPDATE ON ${tableName}
      WHEN NEW.circle_id != '${safeCidSql}' OR NEW.scope != 'business_circle' OR NEW.section_key != 'business_circles'
      BEGIN
        SELECT RAISE(ABORT, 'Database isolation violation: cross-circle gallery update blocked.');
      END;
    `);
  } else if (defaultScope === 'kectindia') {
    targetDb.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_${tableName}_lock_kect_insert
      BEFORE INSERT ON ${tableName}
      WHEN NEW.scope != 'kectindia'
      BEGIN
        SELECT RAISE(ABORT, 'Database isolation violation: non-KECTINDIA gallery record blocked from kect_india.db.');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_${tableName}_lock_kect_update
      BEFORE UPDATE ON ${tableName}
      WHEN NEW.scope != 'kectindia'
      BEGIN
        SELECT RAISE(ABORT, 'Database isolation violation: non-KECTINDIA gallery record update blocked.');
      END;
    `);
  }
}

function resolveTargetFromSectionInput(input: {
  sectionKey?: unknown;
  section?: unknown;
  scope?: unknown;
  mediaKind?: unknown;
}): {
  ok: true;
  sectionKey: GallerySectionKey;
  scope: GalleryScope;
  gallerySection: GallerySection;
  mediaKind: GalleryMediaKind;
} | { ok: false; error: string } {
  const rawKey = cleanShort(input.sectionKey, '', 40).toLowerCase() as GallerySectionKey;
  const rawSec = cleanShort(input.section, '', 20).toLowerCase() as GallerySection;
  const rawScope = cleanShort(input.scope, '', 30).toLowerCase() as GalleryScope;
  const rawKind = cleanShort(input.mediaKind, '', 20).toLowerCase() as GalleryMediaKind;

  if (rawKey && VALID_SECTION_KEYS.has(rawKey)) {
    if (rawKey === 'kota_photos') {
      return { ok: true, sectionKey: 'kota_photos', scope: 'kota_group', gallerySection: 'photos', mediaKind: 'photo' };
    }
    if (rawKey === 'kota_videos') {
      return { ok: true, sectionKey: 'kota_videos', scope: 'kota_group', gallerySection: 'videos', mediaKind: 'video' };
    }
    if (rawKey === 'kota_documents') {
      return { ok: true, sectionKey: 'kota_documents', scope: 'kota_group', gallerySection: 'documents', mediaKind: 'document' };
    }
    if (rawKey === 'kect_photos') {
      return { ok: true, sectionKey: 'kect_photos', scope: 'kectindia', gallerySection: 'photos', mediaKind: 'photo' };
    }
    if (rawKey === 'kect_videos') {
      return { ok: true, sectionKey: 'kect_videos', scope: 'kectindia', gallerySection: 'videos', mediaKind: 'video' };
    }
    if (rawKey === 'kect_documents') {
      return { ok: true, sectionKey: 'kect_documents', scope: 'kectindia', gallerySection: 'documents', mediaKind: 'document' };
    }
    // business_circles allows photos, videos, or documents
    const sec: GallerySection =
      rawKind === 'video' || rawSec === 'videos'
        ? 'videos'
        : rawKind === 'document' || rawSec === 'documents'
        ? 'documents'
        : 'photos';
    const mk: GalleryMediaKind = sec === 'videos' ? 'video' : sec === 'documents' ? 'document' : 'photo';
    return { ok: true, sectionKey: 'business_circles', scope: 'business_circle', gallerySection: sec, mediaKind: mk };
  }

  // Backward-compatible 3-section fallback + optional scope
  if (['photos', 'videos', 'documents'].includes(rawSec)) {
    if (rawScope === 'business_circle') {
      const mk: GalleryMediaKind = rawSec === 'videos' ? 'video' : rawSec === 'documents' ? 'document' : 'photo';
      return { ok: true, sectionKey: 'business_circles', scope: 'business_circle', gallerySection: rawSec, mediaKind: mk };
    }
    if (rawScope === 'kectindia') {
      return {
        ok: true,
        sectionKey:
          rawSec === 'documents'
            ? 'kect_documents'
            : rawSec === 'videos'
            ? 'kect_videos'
            : 'kect_photos',
        scope: 'kectindia',
        gallerySection: rawSec,
        mediaKind: rawSec === 'documents' ? 'document' : rawSec === 'videos' ? 'video' : 'photo'
      };
    }
    return {
      ok: true,
      sectionKey: rawSec === 'videos' ? 'kota_videos' : rawSec === 'documents' ? 'kota_documents' : 'kota_photos',
      scope: 'kota_group',
      gallerySection: rawSec,
      mediaKind: rawSec === 'videos' ? 'video' : rawSec === 'documents' ? 'document' : 'photo'
    };
  }

  return {
    ok: false,
    error:
      'Valid sectionKey (kota_photos, kota_videos, kota_documents, kect_photos, kect_videos, kect_documents, business_circles) or section is required.'
  };
}

function inferCirclesDir(db: DatabaseSync, registry?: DatabaseRegistry, dataDir?: string): string {
  if (registry) {
    return registry.circlesDir;
  }
  if (dataDir) {
    const dir = path.join(path.resolve(dataDir), 'circles');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }
  try {
    const rows = db.prepare('PRAGMA database_list').all() as Array<{ name: string; file: string }>;
    const mainRow = rows.find((r) => r.name === 'main');
    if (mainRow && mainRow.file && mainRow.file !== ':memory:') {
      const dir = path.join(path.dirname(path.resolve(mainRow.file)), 'circles');
      fs.mkdirSync(dir, { recursive: true });
      return dir;
    }
  } catch {
    // ignore pragma inspection error
  }
  const fallback = fs.mkdtempSync(path.join(os.tmpdir(), 'kota-gallery-circles-'));
  return fallback;
}

export function registerCloudinaryGalleryRoutes(
  app: express.Express,
  deps: CloudinaryGalleryDeps
) {
  const { db, kectDb, registry, dataDir, getAdminSession, addAuditLog, onSecurityEvent } = deps;
  const kectGalleryDb = kectDb || db;
  const kectTableName = kectDb && kectDb !== db ? 'kect_public_gallery_items' : 'kota_public_gallery_items';
  const kectAuditTableName = kectDb && kectDb !== db ? 'kect_gallery_audit_logs' : 'kota_gallery_audit_logs';
  const circlesDir = path.resolve(inferCirclesDir(db, registry, dataDir));
  fs.mkdirSync(circlesDir, { recursive: true });

  // 1. Initialize Database 02 (KOTA GROUP INDIA) & Database 01 (KECTINDIA) schemas cleanly
  initGallerySchemaOnDb(db, 'kota_public_gallery_items', 'kota_gallery_audit_logs', 'kota_group');
  if (kectDb && kectDb !== db) {
    initGallerySchemaOnDb(kectDb, 'kect_public_gallery_items', 'kect_gallery_audit_logs', 'kectindia');
  }

  // Persistent Business Circle Gallery Registry inside Database 02 (kota_group_india.db)
  db.exec(`
    CREATE TABLE IF NOT EXISTS registered_gallery_circles (
      circle_id TEXT PRIMARY KEY,
      circle_name TEXT NOT NULL,
      short_tag TEXT NOT NULL DEFAULT '',
      is_core INTEGER NOT NULL DEFAULT 0,
      db_file TEXT NOT NULL,
      created_by TEXT NOT NULL DEFAULT 'System',
      created_at TEXT NOT NULL
    );
  `);

  // Pool of isolated per-circle SQLite DB handles (shared with DatabaseRegistry when available)
  const circleDbHandles = new Map<string, DatabaseSync>();

  function getCircleRegistryKey(circleId: string): string {
    return circleId === 'kota_import_export_company'
      ? 'kota_import_export_company'
      : `circle_${circleId}`;
  }

  function resolveConfinedCircleDbPath(circleId: string): string {
    if (!CIRCLE_ID_REGEX.test(circleId) || RESERVED_NON_CIRCLE_SLUGS.has(circleId)) {
      throw new Error(`Invalid Business Circle identifier: "${circleId}".`);
    }
    const dbPath = path.resolve(circlesDir, `${circleId}.db`);
    if (!dbPath.startsWith(circlesDir + path.sep)) {
      throw new Error('Blocked unsafe circle database path traversal.');
    }
    return dbPath;
  }

  function getOrProvisionCircleDb(circleId: string, circleName: string): DatabaseSync {
    const cleanId = normalizeCircleSlug(circleId);
    const existing = circleDbHandles.get(cleanId);
    if (existing) {
      return existing;
    }

    const dbPath = resolveConfinedCircleDbPath(cleanId);
    const onReopenSchema = (target: DatabaseSync) => {
      initGallerySchemaOnDb(
        target,
        'circle_gallery_items',
        'circle_gallery_audit_logs',
        'business_circle',
        cleanId
      );
    };

    let handle: DatabaseSync;
    if (registry) {
      handle = registry.registerDatabase(
        {
          key: getCircleRegistryKey(cleanId),
          label: `${circleName || cleanId} (Circle DB)`,
          kind: 'circle',
          filePath: dbPath
        },
        onReopenSchema
      );
    } else {
      handle = new DatabaseSync(dbPath);
      handle.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      onReopenSchema(handle);
    }

    circleDbHandles.set(cleanId, handle);
    return handle;
  }

  function ensureRegisteredCircle(
    rawCircleId: string,
    rawCircleName?: string,
    actor = 'System',
    rawShortTag?: string,
    isCore = false
  ): RegisteredBusinessCircle | null {
    const cleanId = normalizeCircleSlug(rawCircleId);
    if (!cleanId || !CIRCLE_ID_REGEX.test(cleanId) || RESERVED_NON_CIRCLE_SLUGS.has(cleanId)) {
      return null;
    }

    const canonical = CANONICAL_BUSINESS_CIRCLES.find((c) => c.id === cleanId);
    const circleName = cleanShort(
      rawCircleName,
      canonical?.name || cleanId.replace(/_/g, ' ').toUpperCase(),
      120
    );
    const shortTag = cleanShort(
      rawShortTag,
      canonical?.shortTag || circleName.slice(0, 28),
      40
    );
    const dbFile = `circles/${cleanId}.db`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO registered_gallery_circles (
        circle_id, circle_name, short_tag, is_core, db_file, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(circle_id) DO UPDATE SET
        circle_name = COALESCE(NULLIF(excluded.circle_name, ''), registered_gallery_circles.circle_name),
        short_tag = COALESCE(NULLIF(excluded.short_tag, ''), registered_gallery_circles.short_tag),
        is_core = MAX(registered_gallery_circles.is_core, excluded.is_core)`
    ).run(cleanId, circleName, shortTag, isCore || canonical ? 1 : 0, dbFile, cleanShort(actor, 'System', 100), now);

    // Ensure independent per-circle SQLite DB & schema exist immediately
    getOrProvisionCircleDb(cleanId, circleName);

    const row = db
      .prepare('SELECT * FROM registered_gallery_circles WHERE circle_id = ?')
      .get(cleanId) as Record<string, any> | undefined;

    if (!row) return null;
    return {
      id: String(row.circle_id),
      name: String(row.circle_name),
      shortTag: String(row.short_tag || row.circle_name),
      isCore: row.is_core === 1,
      dbFile: String(row.db_file),
      createdBy: String(row.created_by || 'System'),
      createdAt: String(row.created_at)
    };
  }

  function listRegisteredCircles(): RegisteredBusinessCircle[] {
    const rows = db
      .prepare('SELECT * FROM registered_gallery_circles ORDER BY is_core DESC, created_at ASC')
      .all() as Record<string, any>[];

    const canonicalOrder = new Map<string, number>();
    CANONICAL_BUSINESS_CIRCLES.forEach((c, idx) => canonicalOrder.set(c.id, idx));

    const mapped = rows
      .filter((r) => CIRCLE_ID_REGEX.test(String(r.circle_id)) && !RESERVED_NON_CIRCLE_SLUGS.has(String(r.circle_id)))
      .map((r) => ({
        id: String(r.circle_id),
        name: String(r.circle_name),
        shortTag: String(r.short_tag || r.circle_name),
        isCore: r.is_core === 1,
        dbFile: String(r.db_file),
        createdBy: String(r.created_by || 'System'),
        createdAt: String(r.created_at)
      }));

    mapped.sort((a, b) => {
      const ia = canonicalOrder.has(a.id) ? canonicalOrder.get(a.id)! : 9999;
      const ib = canonicalOrder.has(b.id) ? canonicalOrder.get(b.id)! : 9999;
      if (ia !== ib) return ia - ib;
      return a.createdAt.localeCompare(b.createdAt);
    });

    return mapped;
  }

  // Seed all 19 canonical Business Circles & ensure every independent circle DB is ready
  for (const c of CANONICAL_BUSINESS_CIRCLES) {
    ensureRegisteredCircle(c.id, c.name, 'System Seed', c.shortTag, true);
  }

  // Also ensure any previously registered dynamic circles have active DB handles on startup
  for (const existingCircle of listRegisteredCircles()) {
    getOrProvisionCircleDb(existingCircle.id, existingCircle.name);
  }

  // Sync future circles discovered inside DB 02 globalConfigs.tiles or companyConfigs
  function syncCirclesFromKotaConfigs() {
    try {
      const tileRow = db
        .prepare("SELECT payload_json FROM kota_tiles_banner_config WHERE config_key = 'tiles'")
        .get() as { payload_json?: string } | undefined;
      if (tileRow?.payload_json) {
        const tiles = JSON.parse(tileRow.payload_json);
        if (Array.isArray(tiles)) {
          for (const t of tiles) {
            if (!t || typeof t !== 'object') continue;
            if (t.actionType !== 'subportal') continue;
            const rawCid = normalizeCircleSlug(t.subPortalId || t.id);
            if (!rawCid || RESERVED_NON_CIRCLE_SLUGS.has(rawCid) || !CIRCLE_ID_REGEX.test(rawCid)) {
              continue;
            }
            ensureRegisteredCircle(rawCid, cleanShort(t.name, rawCid, 120), 'DB02 Tiles Sync');
          }
        }
      }
    } catch {
      // ignore if table empty or uninitialized in standalone unit tests
    }

    try {
      const compRows = db
        .prepare('SELECT company_id, payload_json FROM kota_company_configs')
        .all() as Array<{ company_id: string; payload_json: string }>;
      for (const row of compRows) {
        const rawCid = normalizeCircleSlug(row.company_id);
        if (!rawCid || RESERVED_NON_CIRCLE_SLUGS.has(rawCid) || !CIRCLE_ID_REGEX.test(rawCid)) {
          continue;
        }
        let parsedName = rawCid.replace(/_/g, ' ').toUpperCase();
        let shortTag = '';
        try {
          const obj = JSON.parse(row.payload_json);
          if (obj?.name) parsedName = cleanShort(obj.name, parsedName, 120);
          if (obj?.shortName) shortTag = cleanShort(obj.shortName, '', 40);
        } catch {
          // ignore parse error
        }
        ensureRegisteredCircle(rawCid, parsedName, 'DB02 Config Sync', shortTag);
      }
    } catch {
      // ignore if table absent in unit tests
    }
  }

  syncCirclesFromKotaConfigs();

  function recordGalleryAudit(params: {
    scope: GalleryScope;
    sectionKey: string;
    circleId?: string;
    itemId?: string;
    actorName: string;
    actorRole: string;
    action: string;
    outcome: 'SUCCESS' | 'DENIED' | 'FAILED';
    details: string;
  }) {
    let targetDb = db;
    let auditTable = 'kota_gallery_audit_logs';
    if (params.scope === 'kectindia') {
      targetDb = kectGalleryDb;
      auditTable = kectAuditTableName;
    } else if (params.scope === 'business_circle' && params.circleId) {
      const cleanCid = normalizeCircleSlug(params.circleId);
      if (cleanCid && CIRCLE_ID_REGEX.test(cleanCid) && !RESERVED_NON_CIRCLE_SLUGS.has(cleanCid)) {
        try {
          targetDb = getOrProvisionCircleDb(cleanCid, cleanCid);
          auditTable = 'circle_gallery_audit_logs';
        } catch {
          targetDb = db;
          auditTable = 'kota_gallery_audit_logs';
        }
      }
    }

    const auditId = `GAUD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    targetDb
      .prepare(
        `INSERT INTO ${auditTable} (
          id, item_id, scope, section_key, actor_name, actor_role, action, outcome, details, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        auditId,
        cleanShort(params.itemId, '', 80),
        params.scope,
        cleanShort(params.sectionKey, '', 40),
        cleanShort(params.actorName, 'System', 120),
        cleanShort(params.actorRole, 'unknown', 40),
        cleanShort(params.action, 'ACTION', 60),
        params.outcome,
        cleanLong(params.details, 600),
        now
      );
  }

  // Scoped APK + Web CORS for /api/gallery/*
  app.use('/api/gallery', (req, res, next) => {
    const allowedOrigin = isAllowedApkOrWebOrigin(req.headers.origin);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  function requireMainAdminForGallery(req: express.Request, res: express.Response, actionLabel: string) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Super Main Admin authentication required to manage gallery content.'
      });
      return null;
    }
    if (session.role !== 'main_admin') {
      const requestedCircle = normalizeCircleSlug(req.body?.circleId || req.params?.circleId || '');
      const requestedScope: GalleryScope = requestedCircle
        ? 'business_circle'
        : String(req.body?.sectionKey || '').startsWith('kect_')
        ? 'kectindia'
        : 'kota_group';
      recordGalleryAudit({
        scope: requestedScope,
        circleId: requestedCircle || undefined,
        sectionKey: cleanShort(req.body?.sectionKey || req.body?.section, 'unknown', 40),
        itemId: cleanShort(req.params?.id, '', 80),
        actorName: session.display_name,
        actorRole: session.role,
        action: actionLabel,
        outcome: 'DENIED',
        details: `Blocked non-Main Admin mutation: ${req.method} ${req.path}`
      });
      addAuditLog(
        session.display_name,
        `BLOCKED GALLERY ACTION (${actionLabel}) by ${session.role}: ${req.method} ${req.path}`
      );
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'HIGH',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main Admin role (${session.role}) attempted privileged gallery operation: ${req.method} ${req.path}`
      });
      res.status(403).json({
        error: 'Forbidden: Only the Super Main Admin can upload, edit, approve, reject, or delete gallery content. All other admins have View-Only access.'
      });
      return null;
    }
    return session;
  }

  function requireAuthenticatedAdminViewer(req: express.Request, res: express.Response) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Administrator authentication required to access the gallery panel.'
      });
      return null;
    }
    return session;
  }

  function mapPublicItem(row: Record<string, any>) {
    return {
      id: row.id,
      section: row.gallery_section as GallerySection,
      sectionKey: (row.section_key || 'kota_photos') as GallerySectionKey,
      scope: (row.scope || 'kota_group') as GalleryScope,
      circleId: row.circle_id || '',
      circleName: row.circle_name || '',
      mediaKind: row.media_kind as GalleryMediaKind,
      title: row.title,
      category: row.category,
      description: row.description || '',
      location: row.location || '',
      displayDate: row.display_date || '',
      duration: row.duration || '',
      storageProvider: row.storage_provider,
      cloudinaryEnv: row.cloudinary_cloud_name || FIXED_CLOUDINARY_ENV,
      mediaUrl: row.media_url,
      thumbnailUrl: row.thumbnail_url || '',
      fileName: row.file_name || '',
      mimeType: row.mime_type || '',
      fileSizeBytes: Number(row.file_size_bytes || 0),
      approvalStatus: (row.approval_status || 'Approved') as GalleryApprovalStatus,
      approvedAt: row.approved_at || row.reviewed_at || row.created_at,
      visibility: (row.visibility || 'public') as GalleryVisibility,
      createdAt: row.created_at
    };
  }

  function mapAdminItem(row: Record<string, any>, isMainAdmin: boolean) {
    const base = mapPublicItem(row);
    const databaseOrigin =
      base.scope === 'kectindia'
        ? 'kect_india.db'
        : base.scope === 'business_circle' && base.circleId
        ? `circles/${base.circleId}.db`
        : 'kota_group_india.db';
    return {
      ...base,
      cloudinaryPublicId: isMainAdmin ? row.cloudinary_public_id || null : null,
      cloudinaryResourceType: isMainAdmin ? row.cloudinary_resource_type || null : null,
      isPublished: row.is_published === 1,
      rejectionReason: row.rejection_reason || '',
      reviewedBy: row.reviewed_by || '',
      reviewedAt: row.reviewed_at || '',
      uploaderId: isMainAdmin ? row.uploader_id || row.created_by : undefined,
      sortOrder: Number(row.sort_order || 0),
      createdBy: row.created_by,
      updatedAt: row.updated_at,
      databaseOrigin
    };
  }

  function findItemAcrossDbs(id: string): {
    row: Record<string, any>;
    targetDb: DatabaseSync;
    tableName: string;
    scope: GalleryScope;
  } | null {
    const kotaRow = db
      .prepare('SELECT * FROM kota_public_gallery_items WHERE id = ?')
      .get(id) as Record<string, any> | undefined;
    if (kotaRow) {
      return {
        row: kotaRow,
        targetDb: db,
        tableName: 'kota_public_gallery_items',
        scope: (kotaRow.scope || 'kota_group') as GalleryScope
      };
    }

    if (kectGalleryDb !== db) {
      const kectRow = kectGalleryDb
        .prepare(`SELECT * FROM ${kectTableName} WHERE id = ?`)
        .get(id) as Record<string, any> | undefined;
      if (kectRow) {
        return {
          row: kectRow,
          targetDb: kectGalleryDb,
          tableName: kectTableName,
          scope: 'kectindia'
        };
      }
    }

    for (const circle of listRegisteredCircles()) {
      try {
        const cDb = getOrProvisionCircleDb(circle.id, circle.name);
        const cRow = cDb
          .prepare('SELECT * FROM circle_gallery_items WHERE id = ?')
          .get(id) as Record<string, any> | undefined;
        if (cRow) {
          return {
            row: cRow,
            targetDb: cDb,
            tableName: 'circle_gallery_items',
            scope: 'business_circle'
          };
        }
      } catch {
        // skip unavailable circle handle
      }
    }

    return null;
  }

  function readAllApprovedPublicRows(opts?: { circleId?: string }): Record<string, any>[] {
    const onlyCircleId = opts?.circleId ? normalizeCircleSlug(opts.circleId) : '';
    if (onlyCircleId) {
      const circles = listRegisteredCircles();
      const match = circles.find((c) => c.id === onlyCircleId);
      if (!match) return [];
      const cDb = getOrProvisionCircleDb(match.id, match.name);
      return cDb
        .prepare(
          `SELECT * FROM circle_gallery_items
           WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
           ORDER BY sort_order ASC, created_at DESC`
        )
        .all() as Record<string, any>[];
    }

    const kotaRows = db
      .prepare(
        `SELECT * FROM kota_public_gallery_items
         WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
         ORDER BY sort_order ASC, created_at DESC`
      )
      .all() as Record<string, any>[];

    const kectRows =
      kectGalleryDb !== db
        ? (kectGalleryDb
            .prepare(
              `SELECT * FROM ${kectTableName}
               WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
               ORDER BY sort_order ASC, created_at DESC`
            )
            .all() as Record<string, any>[])
        : [];

    const circleRows: Record<string, any>[] = [];
    for (const circle of listRegisteredCircles()) {
      try {
        const cDb = getOrProvisionCircleDb(circle.id, circle.name);
        const rows = cDb
          .prepare(
            `SELECT * FROM circle_gallery_items
             WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
             ORDER BY sort_order ASC, created_at DESC`
          )
          .all() as Record<string, any>[];
        circleRows.push(...rows);
      } catch {
        // ignore circle read error
      }
    }

    return [...kotaRows, ...kectRows, ...circleRows].sort((a, b) => {
      const sDiff = Number(a.sort_order || 0) - Number(b.sort_order || 0);
      if (sDiff !== 0) return sDiff;
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });
  }

  function getPublicCircleSummary(circle: RegisteredBusinessCircle) {
    let photos = 0;
    let videos = 0;
    let documents = 0;
    try {
      const cDb = getOrProvisionCircleDb(circle.id, circle.name);
      const rows = cDb
        .prepare(
          `SELECT gallery_section, COUNT(*) AS cnt
           FROM circle_gallery_items
           WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
           GROUP BY gallery_section`
        )
        .all() as Array<{ gallery_section: string; cnt: number }>;
      for (const r of rows) {
        if (r.gallery_section === 'photos') photos = Number(r.cnt || 0);
        else if (r.gallery_section === 'videos') videos = Number(r.cnt || 0);
        else if (r.gallery_section === 'documents') documents = Number(r.cnt || 0);
      }
    } catch {
      // default 0
    }
    return {
      ...circle,
      counts: {
        photos,
        videos,
        documents,
        total: photos + videos + documents
      }
    };
  }

  // 1. PUBLIC READ-ONLY GALLERY & DOCUMENTS ENDPOINT (ONLY Approved + Published + Public)
  app.get('/api/gallery/public', (req, res) => {
    const circleFilter = normalizeCircleSlug(req.query.circle);
    const allPublic = readAllApprovedPublicRows(
      circleFilter && circleFilter !== 'all' ? { circleId: circleFilter } : undefined
    ).map(mapPublicItem);

    const sectionKeyFilter = cleanShort(req.query.sectionKey, '', 40).toLowerCase();
    const categoryFilter = cleanShort(req.query.category, '', 80).toLowerCase();
    const rawCircleFilter = cleanShort(req.query.circle, '', 80).toLowerCase();
    const searchQuery = cleanShort(req.query.q, '', 120).toLowerCase();
    const dateFilter = cleanShort(req.query.date, '', 60).toLowerCase();
    const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
    const limitRaw = Number.parseInt(String(req.query.limit || '0'), 10);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(100, limitRaw) : 0;

    let filtered = allPublic;
    if (sectionKeyFilter && sectionKeyFilter !== 'all') {
      filtered = filtered.filter((i) => i.sectionKey === sectionKeyFilter);
    }
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter((i) => i.category.toLowerCase() === categoryFilter);
    }
    if (rawCircleFilter && rawCircleFilter !== 'all') {
      filtered = filtered.filter(
        (i) =>
          i.circleId.toLowerCase() === circleFilter ||
          i.circleName.toLowerCase().includes(rawCircleFilter)
      );
    }
    if (dateFilter) {
      filtered = filtered.filter(
        (i) =>
          i.displayDate.toLowerCase().includes(dateFilter) ||
          i.createdAt.toLowerCase().includes(dateFilter)
      );
    }
    if (searchQuery) {
      filtered = filtered.filter((i) => {
        const hay = `${i.title} ${i.category} ${i.displayDate} ${i.location} ${i.circleName} ${i.description}`.toLowerCase();
        return hay.includes(searchQuery);
      });
    }

    const totalFiltered = filtered.length;
    const pagedItems =
      limit > 0 ? filtered.slice((page - 1) * limit, (page - 1) * limit + limit) : filtered;

    const circles = listRegisteredCircles();

    return res.json({
      cloudinaryEnvironment: FIXED_CLOUDINARY_ENV,
      plan: 'Free Plan',
      readOnlyForPublic: true,
      // Backward-compatible top-level KOTA GROUP arrays + all public media
      photos: allPublic.filter((i) => i.sectionKey === 'kota_photos'),
      videos: allPublic.filter((i) => i.sectionKey === 'kota_videos'),
      documents: allPublic.filter((i) => i.sectionKey === 'kota_documents'),
      // Complete section partition (including isolated kect_documents & businessCircles)
      sections: {
        kotaPhotos: allPublic.filter((i) => i.sectionKey === 'kota_photos'),
        kotaVideos: allPublic.filter((i) => i.sectionKey === 'kota_videos'),
        kotaDocuments: allPublic.filter((i) => i.sectionKey === 'kota_documents'),
        kectPhotos: allPublic.filter((i) => i.sectionKey === 'kect_photos'),
        kectVideos: allPublic.filter((i) => i.sectionKey === 'kect_videos'),
        kectDocuments: allPublic.filter((i) => i.sectionKey === 'kect_documents'),
        businessCircles: allPublic.filter((i) => i.sectionKey === 'business_circles')
      },
      businessCircleOptions: circles.map((c) => ({ id: c.id, name: c.name, shortTag: c.shortTag, dbFile: c.dbFile })),
      items: pagedItems,
      pagination: {
        page,
        limit: limit || totalFiltered,
        totalItems: totalFiltered,
        totalPages: limit > 0 ? Math.max(1, Math.ceil(totalFiltered / limit)) : 1
      }
    });
  });

  // 1B. PUBLIC LIST OF ALL REGISTERED BUSINESS CIRCLES (WITH PER-CIRCLE INDEPENDENT GALLERY COUNTS)
  app.get('/api/gallery/circles', (_req, res) => {
    const circles = listRegisteredCircles().map(getPublicCircleSummary);
    return res.json({
      cloudinaryEnvironment: FIXED_CLOUDINARY_ENV,
      plan: 'Free Plan',
      totalCircles: circles.length,
      circles
    });
  });

  // 1C. PUBLIC INDEPENDENT GALLERY FOR ONE SPECIFIC BUSINESS CIRCLE (Photos / Videos / Documents)
  app.get('/api/gallery/circles/:circleId', (req, res) => {
    const cleanId = normalizeCircleSlug(req.params.circleId);
    if (!cleanId || !CIRCLE_ID_REGEX.test(cleanId) || RESERVED_NON_CIRCLE_SLUGS.has(cleanId)) {
      return res.status(400).json({ error: 'Invalid Business Circle identifier.' });
    }
    const circle = listRegisteredCircles().find((c) => c.id === cleanId);
    if (!circle) {
      return res.status(404).json({ error: 'Business Circle gallery not found.' });
    }

    const cDb = getOrProvisionCircleDb(circle.id, circle.name);
    const allRows = cDb
      .prepare(
        `SELECT * FROM circle_gallery_items
         WHERE is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'
         ORDER BY sort_order ASC, created_at DESC`
      )
      .all() as Record<string, any>[];

    const mappedAll = allRows.map(mapPublicItem);
    const mediaKindFilter = cleanShort(req.query.section || req.query.mediaKind, '', 20).toLowerCase();
    const categoryFilter = cleanShort(req.query.category, '', 80).toLowerCase();
    const dateFilter = cleanShort(req.query.date, '', 60).toLowerCase();
    const searchQuery = cleanShort(req.query.q, '', 120).toLowerCase();

    let filtered = mappedAll;
    if (mediaKindFilter === 'photos' || mediaKindFilter === 'photo') {
      filtered = filtered.filter((i) => i.mediaKind === 'photo');
    } else if (mediaKindFilter === 'videos' || mediaKindFilter === 'video') {
      filtered = filtered.filter((i) => i.mediaKind === 'video');
    } else if (mediaKindFilter === 'documents' || mediaKindFilter === 'document') {
      filtered = filtered.filter((i) => i.mediaKind === 'document');
    }
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter((i) => i.category.toLowerCase() === categoryFilter);
    }
    if (dateFilter) {
      filtered = filtered.filter(
        (i) =>
          i.displayDate.toLowerCase().includes(dateFilter) ||
          i.createdAt.toLowerCase().includes(dateFilter)
      );
    }
    if (searchQuery) {
      filtered = filtered.filter((i) => {
        const hay = `${i.title} ${i.category} ${i.displayDate} ${i.location} ${i.description}`.toLowerCase();
        return hay.includes(searchQuery);
      });
    }

    const photos = mappedAll.filter((i) => i.mediaKind === 'photo');
    const videos = mappedAll.filter((i) => i.mediaKind === 'video');
    const documents = mappedAll.filter((i) => i.mediaKind === 'document');

    return res.json({
      cloudinaryEnvironment: FIXED_CLOUDINARY_ENV,
      plan: 'Free Plan',
      readOnlyForPublic: true,
      circle: {
        id: circle.id,
        name: circle.name,
        shortTag: circle.shortTag,
        dbFile: circle.dbFile,
        isCore: circle.isCore
      },
      counts: {
        photos: photos.length,
        videos: videos.length,
        documents: documents.length,
        total: mappedAll.length
      },
      photos,
      videos,
      documents,
      items: filtered
    });
  });

  async function streamPdfResponse(
    doc: Record<string, any>,
    req: express.Request,
    res: express.Response,
    opts: { defaultMode: 'inline' | 'attachment'; noStore?: boolean; defaultName: string; errLabel: string }
  ) {
    const safeUrl = sanitizePublicHttpUrl(doc.media_url);
    if (!safeUrl || !isSafeUpstreamPdfUrl(safeUrl)) {
      return res.status(400).json({ error: 'Invalid document URL.' });
    }

    const rawMode = String(req.query.mode || '').toLowerCase();
    const mode =
      rawMode === 'view'
        ? 'inline'
        : rawMode === 'download'
        ? 'attachment'
        : opts.defaultMode;
    const baseName = cleanShort(doc.file_name || `${doc.title}.pdf`, opts.defaultName, 120)
      .replace(/[^a-zA-Z0-9._-]+/g, '-');
    const finalFileName = baseName.toLowerCase().endsWith('.pdf') ? baseName : `${baseName}.pdf`;

    if (safeUrl.startsWith('/assets/')) {
      return res.redirect(safeUrl);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const upstream = await fetch(safeUrl, { signal: controller.signal });
      if (!upstream.ok) {
        return res.status(502).json({ error: `Unable to retrieve ${opts.errLabel} (HTTP ${upstream.status}).` });
      }
      res.setHeader('Content-Type', doc.mime_type || upstream.headers.get('content-type') || 'application/pdf');
      res.setHeader('Content-Disposition', `${mode}; filename="${finalFileName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (opts.noStore) {
        res.setHeader('Cache-Control', 'no-store');
      }

      if (upstream.body) {
        const nodeStream = Readable.fromWeb(upstream.body as any);
        nodeStream.on('error', () => {
          if (!res.headersSent) {
            res.status(502).json({ error: `Could not stream ${opts.errLabel} from storage.` });
          } else {
            res.destroy();
          }
        });
        return nodeStream.pipe(res);
      }

      const buf = Buffer.from(await upstream.arrayBuffer());
      return res.send(buf);
    } catch {
      if (!res.headersSent) {
        return res.status(502).json({ error: `Could not stream ${opts.errLabel} from storage.` });
      }
      return res.end();
    } finally {
      clearTimeout(timeout);
    }
  }

  // 2. PUBLIC BROCHURE / PDF VIEW & DOWNLOAD ENDPOINT (Searches KOTA GROUP DB, KECT DB & All Isolated Circle DBs)
  app.get('/api/gallery/documents/:id/download', async (req, res) => {
    const id = cleanShort(req.params.id, '', 80);
    if (!id) return res.status(400).json({ error: 'Document ID is required.' });

    const found = findItemAcrossDbs(id);
    if (
      !found ||
      found.row.gallery_section !== 'documents' ||
      found.row.is_published !== 1 ||
      found.row.approval_status !== 'Approved' ||
      found.row.visibility !== 'public'
    ) {
      return res.status(404).json({ error: 'Public approved document not found.' });
    }

    return streamPdfResponse(found.row, req, res, {
      defaultMode: 'attachment',
      defaultName: 'kota-group-document.pdf',
      errLabel: 'public PDF'
    });
  });

  // 2A. CIRCLE-SCOPED PUBLIC DOCUMENT DOWNLOAD ENDPOINT (STRICT CROSS-CIRCLE ISOLATION)
  app.get('/api/gallery/circles/:circleId/documents/:id/download', async (req, res) => {
    const cleanCid = normalizeCircleSlug(req.params.circleId);
    const id = cleanShort(req.params.id, '', 80);
    if (!cleanCid || !CIRCLE_ID_REGEX.test(cleanCid) || !id) {
      return res.status(400).json({ error: 'Valid Business Circle and Document ID are required.' });
    }
    const circle = listRegisteredCircles().find((c) => c.id === cleanCid);
    if (!circle) {
      return res.status(404).json({ error: 'Business Circle not found.' });
    }

    const cDb = getOrProvisionCircleDb(circle.id, circle.name);
    const doc = cDb
      .prepare(
        `SELECT * FROM circle_gallery_items
         WHERE id = ? AND circle_id = ? AND gallery_section = 'documents'
           AND is_published = 1 AND approval_status = 'Approved' AND visibility = 'public'`
      )
      .get(id, circle.id) as Record<string, any> | undefined;

    if (!doc) {
      return res.status(404).json({ error: 'Public approved circle document not found.' });
    }
    return streamPdfResponse(doc, req, res, {
      defaultMode: 'attachment',
      defaultName: 'kota-group-document.pdf',
      errLabel: 'public PDF'
    });
  });

  // 2B. SUPER MAIN ADMIN PRIVATE / PENDING DOCUMENT STREAMING ENDPOINT
  app.get('/api/gallery/admin/documents/:id/download', async (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'VIEW_PRIVATE_DOCUMENT');
    if (!admin) return;

    const id = cleanShort(req.params.id, '', 80);
    const found = findItemAcrossDbs(id);
    if (!found || found.row.gallery_section !== 'documents') {
      return res.status(404).json({ error: 'Document not found.' });
    }

    return streamPdfResponse(found.row, req, res, {
      defaultMode: 'inline',
      noStore: true,
      defaultName: 'document.pdf',
      errLabel: 'PDF'
    });
  });

  // 3. ADMIN CLOUDINARY FREE-PLAN STATUS & OPTIONAL CONNECTIVITY PROBE
  app.get('/api/gallery/admin/cloudinary-status', async (req, res) => {
    const session = requireAuthenticatedAdminViewer(req, res);
    if (!session) return;

    const cfg = getCloudinaryServerConfig();
    const shouldProbe = String(req.query.probe || '').toLowerCase() === 'true';
    let probe: {
      checkedAt: string;
      endpoint: string;
      reachable: boolean;
      httpStatus: number | null;
      error?: string;
    } | null = null;

    if (shouldProbe) {
      const endpoint = `https://api.cloudinary.com/v1_1/${cfg.cloudName}/ping`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const resp = await fetch(endpoint, { method: 'GET', signal: controller.signal });
        probe = {
          checkedAt: new Date().toISOString(),
          endpoint,
          reachable: resp.status > 0 && resp.status < 500,
          httpStatus: resp.status
        };
      } catch (err) {
        probe = {
          checkedAt: new Date().toISOString(),
          endpoint,
          reachable: false,
          httpStatus: null,
          error: err instanceof Error ? err.message : 'Network probe failed'
        };
      } finally {
        clearTimeout(timeout);
      }
    }

    return res.json({
      cloudName: cfg.cloudName,
      plan: cfg.plan,
      uploadFolder: cfg.uploadFolder,
      hasApiKey: cfg.hasApiKey,
      hasApiSecret: cfg.hasApiSecret,
      readyForSignedUpload: cfg.readyForSignedUpload,
      missingEnvVars: cfg.missingEnvVars,
      maxUploadBytes: MAX_UPLOAD_BYTES,
      maxUploadMb: Math.round(MAX_UPLOAD_BYTES / (1024 * 1024)),
      viewerRole: session.role,
      canManage: session.role === 'main_admin',
      statusMessage: cfg.readyForSignedUpload
        ? `Server-signed uploads active for Cloudinary environment ${cfg.cloudName} (${cfg.plan}). Credentials stay exclusively on the backend.`
        : `Cloudinary environment ${cfg.cloudName} (${cfg.plan}) selected. Configure server-side ${cfg.missingEnvVars.join(' and ')} to enable direct signed file uploads.`,
      ...(probe ? { probe } : {})
    });
  });

  // 3A. ADMIN REGISTERED CIRCLES & PER-CIRCLE STATS INVENTORY
  app.get('/api/gallery/admin/circles', (req, res) => {
    const session = requireAuthenticatedAdminViewer(req, res);
    if (!session) return;

    const isMainAdmin = session.role === 'main_admin';
    const circles = listRegisteredCircles().map((circle) => {
      let photos = 0;
      let videos = 0;
      let documents = 0;
      let pendingReview = 0;
      let rejected = 0;
      let privateItems = 0;
      let totalItems = 0;

      try {
        const cDb = getOrProvisionCircleDb(circle.id, circle.name);
        const rows = (
          isMainAdmin
            ? cDb.prepare('SELECT gallery_section, approval_status, visibility FROM circle_gallery_items').all()
            : cDb
                .prepare(
                  `SELECT gallery_section, approval_status, visibility FROM circle_gallery_items
                   WHERE visibility = 'public' AND approval_status = 'Approved'`
                )
                .all()
        ) as Array<{ gallery_section: string; approval_status: string; visibility: string }>;

        for (const r of rows) {
          totalItems += 1;
          if (r.gallery_section === 'photos') photos += 1;
          else if (r.gallery_section === 'videos') videos += 1;
          else if (r.gallery_section === 'documents') documents += 1;
          if (r.approval_status === 'Pending Review') pendingReview += 1;
          else if (r.approval_status === 'Rejected') rejected += 1;
          if (r.visibility === 'private') privateItems += 1;
        }
      } catch {
        // default zeroes
      }

      return {
        ...circle,
        counts: {
          photos,
          videos,
          documents,
          pendingReview,
          rejected,
          privateItems: isMainAdmin ? privateItems : 0,
          total: totalItems
        }
      };
    });

    return res.json({
      canManage: isMainAdmin,
      viewOnly: !isMainAdmin,
      totalCircles: circles.length,
      circles
    });
  });

  // 3B. SUPER MAIN ADMIN REGISTER NEW / FUTURE BUSINESS CIRCLE GALLERY (AUTO-PROVISIONS ISOLATED DB)
  app.post('/api/gallery/admin/circles', (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'REGISTER_GALLERY_CIRCLE');
    if (!admin) return;

    const b = req.body || {};
    const rawName = cleanShort(b.circleName || b.name, '', 120);
    const rawIdInput = b.circleId || b.id || rawName;
    const cleanId = normalizeCircleSlug(rawIdInput);

    if (!rawName) {
      return res.status(400).json({ error: 'Business Circle name is required.' });
    }
    if (!cleanId || !CIRCLE_ID_REGEX.test(cleanId) || RESERVED_NON_CIRCLE_SLUGS.has(cleanId)) {
      return res.status(400).json({
        error:
          'Business Circle ID must be 2–64 lowercase alphanumeric/underscore characters and cannot reuse a reserved platform database name.'
      });
    }

    const already = listRegisteredCircles().some((c) => c.id === cleanId);
    const registered = ensureRegisteredCircle(
      cleanId,
      rawName,
      admin.display_name,
      cleanShort(b.shortTag, '', 40),
      false
    );
    if (!registered) {
      return res.status(400).json({ error: 'Could not provision Business Circle gallery.' });
    }

    recordGalleryAudit({
      scope: 'business_circle',
      circleId: registered.id,
      sectionKey: 'business_circles',
      actorName: admin.display_name,
      actorRole: admin.role,
      action: already ? 'UPDATE_GALLERY_CIRCLE' : 'CREATE_GALLERY_CIRCLE',
      outcome: 'SUCCESS',
      details: `${already ? 'Updated' : 'Provisioned independent gallery DB'} (${registered.dbFile}) for "${registered.name}"`
    });
    addAuditLog(
      admin.display_name,
      `GALLERY CIRCLE ${already ? 'UPDATED' : 'PROVISIONED'}: ${registered.name} (${registered.dbFile})`
    );

    return res.status(already ? 200 : 201).json({
      created: !already,
      circle: getPublicCircleSummary(registered)
    });
  });

  // 3C. ADMIN GALLERY LIST & AUDIT VISIBILITY (Super Main Admin = Full Management, Other Admins = STRICT VIEW-ONLY)
  app.get('/api/gallery/admin/items', (req, res) => {
    const session = requireAuthenticatedAdminViewer(req, res);
    if (!session) return;

    const isMainAdmin = session.role === 'main_admin';
    const cfg = getCloudinaryServerConfig();

    const section = cleanShort(req.query.section, '', 20).toLowerCase();
    const sectionKey = cleanShort(req.query.sectionKey, '', 40).toLowerCase();
    const scopeFilter = cleanShort(req.query.scope, '', 30).toLowerCase();
    const circleIdFilter = normalizeCircleSlug(req.query.circleId);
    const approvalFilter = cleanShort(req.query.approvalStatus, '', 30);
    const searchQuery = cleanShort(req.query.q, '', 120).toLowerCase();

    const registeredCircles = listRegisteredCircles();

    const kotaRows = db
      .prepare('SELECT * FROM kota_public_gallery_items ORDER BY sort_order ASC, created_at DESC')
      .all() as Record<string, any>[];
    const kectRows =
      kectGalleryDb !== db
        ? (kectGalleryDb
            .prepare(`SELECT * FROM ${kectTableName} ORDER BY sort_order ASC, created_at DESC`)
            .all() as Record<string, any>[])
        : [];

    const circleRows: Record<string, any>[] = [];
    for (const circle of registeredCircles) {
      if (circleIdFilter && circleIdFilter !== 'all' && circle.id !== circleIdFilter) {
        continue;
      }
      try {
        const cDb = getOrProvisionCircleDb(circle.id, circle.name);
        const rows = cDb
          .prepare('SELECT * FROM circle_gallery_items ORDER BY sort_order ASC, created_at DESC')
          .all() as Record<string, any>[];
        circleRows.push(...rows);
      } catch {
        // skip error
      }
    }

    let combined = [...kotaRows, ...kectRows, ...circleRows].sort((a, b) =>
      String(b.created_at || '').localeCompare(String(a.created_at || ''))
    );

    // Non-Main Admins NEVER see Private documents/items or unapproved drafts
    if (!isMainAdmin) {
      combined = combined.filter(
        (r) => String(r.visibility || 'public') === 'public' && String(r.approval_status || 'Approved') === 'Approved'
      );
    }

    if (scopeFilter && scopeFilter !== 'all') {
      combined = combined.filter((r) => String(r.scope || 'kota_group') === scopeFilter);
    }

    if (circleIdFilter && circleIdFilter !== 'all') {
      combined = combined.filter((r) => String(r.circle_id || '') === circleIdFilter);
    }

    if (sectionKey && VALID_SECTION_KEYS.has(sectionKey as GallerySectionKey)) {
      combined = combined.filter((r) => String(r.section_key || '') === sectionKey);
    }

    if (['photos', 'videos', 'documents'].includes(section)) {
      combined = combined.filter((r) => r.gallery_section === section);
    }

    if (approvalFilter && VALID_APPROVAL_STATUSES.has(approvalFilter as GalleryApprovalStatus)) {
      combined = combined.filter((r) => String(r.approval_status || 'Approved') === approvalFilter);
    }

    if (searchQuery) {
      combined = combined.filter((r) => {
        const hay = `${r.title} ${r.category} ${r.display_date} ${r.circle_name} ${r.location}`.toLowerCase();
        return hay.includes(searchQuery);
      });
    }

    return res.json({
      canManage: isMainAdmin,
      viewOnly: !isMainAdmin,
      viewerRole: session.role,
      databaseSeparation: {
        kotaGroupDb: 'kota_group_india.db',
        kectIndiaDb: kectDb && kectDb !== db ? 'kect_india.db (Isolated)' : 'logical_kect_scope',
        businessCirclesMode: `${registeredCircles.length} Isolated Per-Circle DBs (.data/circles/<circleId>.db)`
      },
      businessCircleOptions: registeredCircles.map((c) => ({
        id: c.id,
        name: c.name,
        shortTag: c.shortTag,
        dbFile: c.dbFile,
        isCore: c.isCore
      })),
      cloudinaryStatus: {
        cloudName: cfg.cloudName,
        plan: cfg.plan,
        uploadFolder: cfg.uploadFolder,
        hasApiKey: cfg.hasApiKey,
        hasApiSecret: cfg.hasApiSecret,
        readyForSignedUpload: cfg.readyForSignedUpload,
        missingEnvVars: cfg.missingEnvVars,
        statusMessage: cfg.readyForSignedUpload
          ? `Server-signed uploads active for Cloudinary environment ${cfg.cloudName} (${cfg.plan}). Credentials stay exclusively on the backend.`
          : `Cloudinary environment ${cfg.cloudName} (${cfg.plan}) selected. Configure server-side ${cfg.missingEnvVars.join(' and ')} to enable direct signed file uploads.`
      },
      items: combined.map((r) => mapAdminItem(r, isMainAdmin))
    });
  });

  // 3D. ADMIN GALLERY AUDIT LOGS (Super Main Admin full view, Other Admins View-Only)
  app.get('/api/gallery/admin/audit-logs', (req, res) => {
    const session = requireAuthenticatedAdminViewer(req, res);
    if (!session) return;

    const circleFilter = normalizeCircleSlug(req.query.circleId);
    const scopeFilter = cleanShort(req.query.scope, '', 30).toLowerCase();

    const kotaLogs =
      !scopeFilter || scopeFilter === 'all' || scopeFilter === 'kota_group'
        ? (db.prepare('SELECT * FROM kota_gallery_audit_logs ORDER BY created_at DESC LIMIT 60').all() as Record<
            string,
            any
          >[])
        : [];
    const kectLogs =
      (!scopeFilter || scopeFilter === 'all' || scopeFilter === 'kectindia') && kectGalleryDb !== db
        ? (kectGalleryDb
            .prepare(`SELECT * FROM ${kectAuditTableName} ORDER BY created_at DESC LIMIT 60`)
            .all() as Record<string, any>[])
        : [];

    const circleLogs: Record<string, any>[] = [];
    if (!scopeFilter || scopeFilter === 'all' || scopeFilter === 'business_circle') {
      for (const circle of listRegisteredCircles()) {
        if (circleFilter && circleFilter !== 'all' && circle.id !== circleFilter) continue;
        try {
          const cDb = getOrProvisionCircleDb(circle.id, circle.name);
          const rows = cDb
            .prepare('SELECT *, ? AS circle_id FROM circle_gallery_audit_logs ORDER BY created_at DESC LIMIT 25')
            .all(circle.id) as Record<string, any>[];
          circleLogs.push(...rows);
        } catch {
          // ignore
        }
      }
    }

    const logs = [...kotaLogs, ...kectLogs, ...circleLogs]
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
      .slice(0, 120);

    return res.json({
      canManage: session.role === 'main_admin',
      viewOnly: session.role !== 'main_admin',
      logs
    });
  });

  // 4. SUPER MAIN ADMIN UPLOAD OR REGISTER GALLERY / DOCUMENT ITEM (KOTA GROUP, KECTINDIA & ANY BUSINESS CIRCLE)
  app.post('/api/gallery/admin/items', async (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'CREATE_GALLERY_ITEM');
    if (!admin) return;

    const b = req.body || {};
    const resolved = resolveTargetFromSectionInput({
      sectionKey: b.sectionKey,
      section: b.section,
      scope: b.scope,
      mediaKind: b.mediaKind
    });
    if (!resolved.ok) {
      return res.status(400).json({ error: resolved.error });
    }

    const { sectionKey, scope, gallerySection, mediaKind } = resolved;
    const title = cleanShort(b.title, '', 160);
    if (!title) {
      return res.status(400).json({ error: 'Title is required.' });
    }

    let circleId = '';
    let circleName = '';
    let targetDb: DatabaseSync = scope === 'kectindia' ? kectGalleryDb : db;
    let targetTable = scope === 'kectindia' ? kectTableName : 'kota_public_gallery_items';

    if (scope === 'business_circle') {
      const requestedCircle = normalizeCircleSlug(b.circleId || b.businessCircleId);
      if (!requestedCircle || !CIRCLE_ID_REGEX.test(requestedCircle) || RESERVED_NON_CIRCLE_SLUGS.has(requestedCircle)) {
        return res.status(400).json({
          error: 'A valid Business Circle identifier (circleId) is required for Business Circle galleries.'
        });
      }
      const existingCircle = listRegisteredCircles().find((c) => c.id === requestedCircle);
      const provisioned =
        existingCircle ||
        ensureRegisteredCircle(
          requestedCircle,
          cleanShort(b.circleName, requestedCircle.replace(/_/g, ' ').toUpperCase(), 120),
          admin.display_name,
          '',
          false
        );
      if (!provisioned) {
        return res.status(400).json({ error: 'Unable to provision Business Circle database.' });
      }
      circleId = provisioned.id;
      circleName = provisioned.name;
      targetDb = getOrProvisionCircleDb(provisioned.id, provisioned.name);
      targetTable = 'circle_gallery_items';
    }

    const category = cleanShort(
      b.category,
      gallerySection === 'documents'
        ? 'Brochure & PDF'
        : scope === 'business_circle'
        ? circleName || 'Business Circle'
        : 'General',
      60
    );
    const description = cleanLong(b.description, 1000);
    const location = cleanShort(b.location, 'India', 120);
    const displayDate = cleanShort(
      b.displayDate,
      new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      50
    );
    const duration = cleanShort(b.duration, '', 20);
    const visibility: GalleryVisibility =
      cleanShort(b.visibility, 'public', 20).toLowerCase() === 'private' ? 'private' : 'public';

    const requestedApproval = cleanShort(b.approvalStatus, 'Approved', 30) as GalleryApprovalStatus;
    const approvalStatus: GalleryApprovalStatus = VALID_APPROVAL_STATUSES.has(requestedApproval)
      ? requestedApproval
      : 'Approved';
    const isPublished =
      approvalStatus === 'Approved'
        ? typeof b.isPublished === 'boolean'
          ? b.isPublished
            ? 1
            : 0
          : 1
        : 0;
    const sortOrder = Number.isFinite(Number(b.sortOrder)) ? Math.round(Number(b.sortOrder)) : 0;

    const cfg = getCloudinaryServerConfig();
    const fileDataUrl = typeof b.fileDataUrl === 'string' ? b.fileDataUrl.trim() : '';
    const externalUrlInput = typeof b.mediaUrl === 'string' ? b.mediaUrl.trim() : '';
    const thumbInput = sanitizePublicHttpUrl(b.thumbnailUrl);

    let storageProvider: 'cloudinary' | 'external_url' = 'external_url';
    let cloudinaryPublicId: string | null = null;
    let cloudinaryResourceType: string | null = null;
    let finalMediaUrl = '';
    let finalThumbUrl = thumbInput;
    let finalFileName = cleanShort(b.fileName, '', 150);
    let finalMimeType = cleanShort(b.mimeType, '', 80);
    let finalSizeBytes = 0;

    if (fileDataUrl) {
      if (!cfg.readyForSignedUpload) {
        return res.status(503).json({
          error: `Cloudinary signed upload requires server-side ${cfg.missingEnvVars.join(' and ')} for environment ${cfg.cloudName}. Secret keys are never accepted from the browser.`
        });
      }

      const parsed = parseDataUrl(fileDataUrl);
      if (!parsed) {
        return res.status(400).json({ error: 'Invalid uploaded file format.' });
      }
      if (!ALLOWED_MIMES[gallerySection].has(parsed.mimeType)) {
        return res.status(400).json({
          error:
            gallerySection === 'photos'
              ? 'Only JPEG, PNG, or WEBP photos are allowed.'
              : gallerySection === 'videos'
              ? 'Only MP4, WEBM, or MOV videos are allowed.'
              : 'Only PDF brochures/documents (application/pdf) are allowed.'
        });
      }
      if (parsed.buffer.length === 0 || parsed.buffer.length > MAX_UPLOAD_BYTES) {
        return res.status(400).json({
          error: `File size must be under ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB for Cloudinary Free Plan upload.`
        });
      }
      if (!verifyMagicBytes(parsed.mimeType, parsed.buffer)) {
        return res.status(400).json({
          error: 'File content signature does not match the declared file type.'
        });
      }

      const resourceType =
        gallerySection === 'photos' ? 'image' : gallerySection === 'videos' ? 'video' : 'raw';
      const folder =
        scope === 'business_circle' && circleId
          ? `${cfg.uploadFolder}/business_circle/${circleId}/${gallerySection}`
          : `${cfg.uploadFolder}/${scope}/${gallerySection}`;
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signCloudinaryParams({ folder, timestamp }, cfg.apiSecret);

      const ext =
        parsed.mimeType === 'application/pdf'
          ? 'pdf'
          : parsed.mimeType.split('/')[1] || 'bin';
      const uploadName =
        finalFileName || `${scope}-${circleId || 'core'}-${gallerySection}-${Date.now()}.${ext}`;

      const form = new FormData();
      form.append('file', new Blob([new Uint8Array(parsed.buffer)], { type: parsed.mimeType }), uploadName);
      form.append('api_key', cfg.apiKey);
      form.append('timestamp', String(timestamp));
      form.append('folder', folder);
      form.append('signature', signature);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const resp = await fetch(
          `https://api.cloudinary.com/v1_1/${cfg.cloudName}/${resourceType}/upload`,
          {
            method: 'POST',
            body: form,
            signal: controller.signal
          }
        );
        const body = (await resp.json().catch(() => null)) as Record<string, any> | null;
        if (!resp.ok || !body?.secure_url) {
          return res.status(502).json({
            error: `Cloudinary upload failed: ${body?.error?.message || `HTTP ${resp.status}`}`
          });
        }
        storageProvider = 'cloudinary';
        cloudinaryPublicId = String(body.public_id || '');
        cloudinaryResourceType = String(body.resource_type || resourceType);
        finalMediaUrl = String(body.secure_url);
        finalSizeBytes = Number(body.bytes || parsed.buffer.length);
        finalMimeType = parsed.mimeType;
        finalFileName = uploadName;
        if (gallerySection === 'photos' && !finalThumbUrl) {
          finalThumbUrl = finalMediaUrl;
        }
      } catch (err) {
        return res.status(502).json({
          error:
            err instanceof Error
              ? `Cloudinary upload network error: ${err.message}`
              : 'Cloudinary upload failed.'
        });
      } finally {
        clearTimeout(timeout);
      }
    } else {
      const safeExternal = sanitizePublicHttpUrl(externalUrlInput);
      if (!safeExternal) {
        return res.status(400).json({
          error: 'Either upload a valid file or provide a valid public HTTPS URL.'
        });
      }
      if (gallerySection === 'photos' && /\.svg(\?|#|$)/i.test(safeExternal)) {
        return res.status(400).json({
          error: 'SVG URLs are blocked for photo uploads. Use JPEG, PNG, or WEBP.'
        });
      }
      finalMediaUrl = safeExternal;
      storageProvider = safeExternal.includes(`res.cloudinary.com/${cfg.cloudName}/`)
        ? 'cloudinary'
        : 'external_url';
      if (gallerySection === 'documents' && !finalMimeType) {
        finalMimeType = 'application/pdf';
      }
    }

    const prefix = scope === 'kectindia' ? 'KGAL' : scope === 'business_circle' ? 'BGAL' : 'GAL';
    const id = `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
    const now = new Date().toISOString();
    const uploaderId = cleanShort(admin.username || admin.member_id || admin.display_name, 'SUPER_MAIN_ADMIN', 120);

    targetDb
      .prepare(
        `INSERT INTO ${targetTable} (
          id, gallery_section, media_kind, scope, section_key, circle_id, circle_name,
          title, category, description, location, display_date, duration,
          storage_provider, cloudinary_cloud_name, cloudinary_public_id, cloudinary_resource_type,
          media_url, thumbnail_url, file_name, mime_type, file_size_bytes,
          is_published, approval_status, rejection_reason, reviewed_by, reviewed_at, approved_at,
          visibility, sort_order, uploader_id, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        gallerySection,
        mediaKind,
        scope,
        sectionKey,
        circleId,
        circleName,
        title,
        category,
        description,
        location,
        displayDate,
        duration,
        storageProvider,
        cfg.cloudName,
        cloudinaryPublicId,
        cloudinaryResourceType,
        finalMediaUrl,
        finalThumbUrl || '',
        finalFileName || '',
        finalMimeType || '',
        finalSizeBytes,
        isPublished,
        approvalStatus,
        approvalStatus === 'Approved' ? admin.display_name : '',
        approvalStatus === 'Approved' ? now : '',
        approvalStatus === 'Approved' ? now : '',
        visibility,
        sortOrder,
        uploaderId,
        admin.display_name,
        now,
        now
      );

    recordGalleryAudit({
      scope,
      circleId: circleId || undefined,
      sectionKey,
      itemId: id,
      actorName: admin.display_name,
      actorRole: admin.role,
      action: storageProvider === 'cloudinary' ? 'UPLOAD_TO_CLOUDINARY' : 'CREATE_GALLERY_ITEM',
      outcome: 'SUCCESS',
      details: `[${sectionKey}${circleId ? `:${circleId}` : ''}] "${title}" (${visibility}, ${approvalStatus})`
    });
    addAuditLog(
      admin.display_name,
      `GALLERY ITEM ADDED (${sectionKey}${circleId ? `/${circleId}` : ''}): ${title} (${id})`
    );

    const created = targetDb
      .prepare(`SELECT * FROM ${targetTable} WHERE id = ?`)
      .get(id) as Record<string, any>;

    return res.status(201).json({
      item: mapAdminItem(created, true)
    });
  });

  // 5. SUPER MAIN ADMIN UPDATE GALLERY / DOCUMENT METADATA OR APPROVAL
  app.put('/api/gallery/admin/items/:id', (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'UPDATE_GALLERY_ITEM');
    if (!admin) return;

    const id = cleanShort(req.params.id, '', 80);
    const found = findItemAcrossDbs(id);
    if (!found) {
      return res.status(404).json({ error: 'Gallery item not found.' });
    }

    const { row: existing, targetDb, tableName, scope } = found;
    const b = req.body || {};
    const title = b.title !== undefined ? cleanShort(b.title, existing.title, 160) : existing.title;
    const category = b.category !== undefined ? cleanShort(b.category, existing.category, 60) : existing.category;
    const description = b.description !== undefined ? cleanLong(b.description, 1000) : existing.description;
    const location = b.location !== undefined ? cleanShort(b.location, '', 120) : existing.location;
    const displayDate = b.displayDate !== undefined ? cleanShort(b.displayDate, '', 50) : existing.display_date;
    const duration = b.duration !== undefined ? cleanShort(b.duration, '', 20) : existing.duration;
    const visibility: GalleryVisibility =
      b.visibility !== undefined
        ? cleanShort(b.visibility, 'public', 20).toLowerCase() === 'private'
          ? 'private'
          : 'public'
        : (existing.visibility as GalleryVisibility) || 'public';

    // Never allow cross-circle mutation on isolated per-circle DB items
    const circleId = existing.circle_id || '';
    const circleName = existing.circle_name || '';

    let approvalStatus: GalleryApprovalStatus =
      (existing.approval_status as GalleryApprovalStatus) || 'Approved';
    if (b.approvalStatus !== undefined && VALID_APPROVAL_STATUSES.has(b.approvalStatus)) {
      approvalStatus = b.approvalStatus;
    }
    const rejectionReason =
      b.rejectionReason !== undefined
        ? cleanShort(b.rejectionReason, '', 300)
        : existing.rejection_reason || '';

    const isPublished =
      approvalStatus === 'Rejected'
        ? 0
        : typeof b.isPublished === 'boolean'
        ? b.isPublished
          ? 1
          : 0
        : existing.is_published;
    const sortOrder =
      b.sortOrder !== undefined && Number.isFinite(Number(b.sortOrder))
        ? Math.round(Number(b.sortOrder))
        : existing.sort_order;
    const thumbnailUrl =
      b.thumbnailUrl !== undefined
        ? sanitizePublicHttpUrl(b.thumbnailUrl)
        : existing.thumbnail_url;
    let mediaUrl = existing.media_url;
    if (b.mediaUrl !== undefined && String(b.mediaUrl).trim() !== existing.media_url) {
      const safe = sanitizePublicHttpUrl(b.mediaUrl);
      if (!safe) {
        return res.status(400).json({ error: 'Invalid media URL.' });
      }
      mediaUrl = safe;
    }

    const now = new Date().toISOString();
    const approvedAt =
      approvalStatus === 'Approved'
        ? existing.approved_at || now
        : approvalStatus === 'Pending Review'
        ? ''
        : existing.approved_at || '';

    targetDb
      .prepare(
        `UPDATE ${tableName}
         SET title = ?, category = ?, description = ?, location = ?, display_date = ?,
             duration = ?, circle_id = ?, circle_name = ?, thumbnail_url = ?, media_url = ?,
             is_published = ?, approval_status = ?, rejection_reason = ?, visibility = ?,
             approved_at = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        title,
        category,
        description,
        location,
        displayDate,
        duration,
        circleId,
        circleName,
        thumbnailUrl || '',
        mediaUrl,
        isPublished,
        approvalStatus,
        rejectionReason,
        visibility,
        approvedAt,
        sortOrder,
        now,
        id
      );

    recordGalleryAudit({
      scope,
      circleId: circleId || undefined,
      sectionKey: existing.section_key || 'kota_photos',
      itemId: id,
      actorName: admin.display_name,
      actorRole: admin.role,
      action: 'UPDATE_GALLERY_ITEM',
      outcome: 'SUCCESS',
      details: `Updated "${title}" (published=${Boolean(isPublished)}, visibility=${visibility}, status=${approvalStatus})`
    });
    addAuditLog(admin.display_name, `GALLERY ITEM UPDATED: ${title} (${id})`);

    const updated = targetDb
      .prepare(`SELECT * FROM ${tableName} WHERE id = ?`)
      .get(id) as Record<string, any>;

    return res.json({
      item: mapAdminItem(updated, true)
    });
  });

  // 5B. SUPER MAIN ADMIN APPROVE / REJECT GALLERY WORKFLOW ENDPOINT
  app.post('/api/gallery/admin/items/:id/decision', (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'GALLERY_APPROVAL_DECISION');
    if (!admin) return;

    const id = cleanShort(req.params.id, '', 80);
    const found = findItemAcrossDbs(id);
    if (!found) {
      return res.status(404).json({ error: 'Gallery item not found.' });
    }

    const { row: existing, targetDb, tableName, scope } = found;
    const rawDecision = cleanShort(req.body?.decision || req.body?.approvalStatus, '', 30);
    let nextStatus: GalleryApprovalStatus;
    if (rawDecision === 'Approved' || rawDecision.toLowerCase() === 'approve') {
      nextStatus = 'Approved';
    } else if (rawDecision === 'Rejected' || rawDecision.toLowerCase() === 'reject') {
      nextStatus = 'Rejected';
    } else if (rawDecision === 'Pending Review' || rawDecision.toLowerCase() === 'pending') {
      nextStatus = 'Pending Review';
    } else {
      return res.status(400).json({ error: 'Decision must be Approved, Rejected, or Pending Review.' });
    }

    const rejectionReason =
      nextStatus === 'Rejected'
        ? cleanShort(req.body?.reason || req.body?.rejectionReason, 'Rejected during Super Main Admin review.', 300)
        : '';

    const isPublished =
      nextStatus === 'Approved'
        ? typeof req.body?.isPublished === 'boolean'
          ? req.body.isPublished
            ? 1
            : 0
          : 1
        : 0;

    const now = new Date().toISOString();
    const approvedAt = nextStatus === 'Approved' ? now : existing.approved_at || '';

    targetDb
      .prepare(
        `UPDATE ${tableName}
         SET approval_status = ?, rejection_reason = ?, reviewed_by = ?, reviewed_at = ?,
             approved_at = ?, is_published = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        nextStatus,
        rejectionReason,
        admin.display_name,
        now,
        approvedAt,
        isPublished,
        now,
        id
      );

    recordGalleryAudit({
      scope,
      circleId: existing.circle_id || undefined,
      sectionKey: existing.section_key || 'kota_photos',
      itemId: id,
      actorName: admin.display_name,
      actorRole: admin.role,
      action:
        nextStatus === 'Approved'
          ? 'APPROVE_GALLERY_ITEM'
          : nextStatus === 'Rejected'
          ? 'REJECT_GALLERY_ITEM'
          : 'RESET_PENDING_REVIEW',
      outcome: 'SUCCESS',
      details: `${nextStatus}: "${existing.title}"${rejectionReason ? ` (Reason: ${rejectionReason})` : ''}`
    });
    addAuditLog(admin.display_name, `GALLERY ${nextStatus.toUpperCase()}: ${existing.title} (${id})`);

    const updated = targetDb
      .prepare(`SELECT * FROM ${tableName} WHERE id = ?`)
      .get(id) as Record<string, any>;

    return res.json({
      decision: nextStatus,
      item: mapAdminItem(updated, true)
    });
  });

  // 6. SUPER MAIN ADMIN DELETE GALLERY / DOCUMENT ITEM
  app.delete('/api/gallery/admin/items/:id', async (req, res) => {
    const admin = requireMainAdminForGallery(req, res, 'DELETE_GALLERY_ITEM');
    if (!admin) return;

    const id = cleanShort(req.params.id, '', 80);
    const found = findItemAcrossDbs(id);
    if (!found) {
      return res.status(404).json({ error: 'Gallery item not found.' });
    }

    const { row: existing, targetDb, tableName, scope } = found;
    let cloudinaryDeleted = false;
    const cfg = getCloudinaryServerConfig();
    if (
      existing.storage_provider === 'cloudinary' &&
      existing.cloudinary_public_id &&
      cfg.readyForSignedUpload
    ) {
      const resourceType = existing.cloudinary_resource_type || 'image';
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signCloudinaryParams(
        {
          public_id: existing.cloudinary_public_id,
          timestamp
        },
        cfg.apiSecret
      );
      const form = new FormData();
      form.append('public_id', String(existing.cloudinary_public_id));
      form.append('api_key', cfg.apiKey);
      form.append('timestamp', String(timestamp));
      form.append('signature', signature);

      try {
        const resp = await fetch(
          `https://api.cloudinary.com/v1_1/${cfg.cloudName}/${resourceType}/destroy`,
          { method: 'POST', body: form }
        );
        if (resp.ok) cloudinaryDeleted = true;
      } catch {
        // Proceed with DB deletion even if remote Cloudinary destroy fails transiently
      }
    }

    targetDb.prepare(`DELETE FROM ${tableName} WHERE id = ?`).run(id);
    recordGalleryAudit({
      scope,
      circleId: existing.circle_id || undefined,
      sectionKey: existing.section_key || 'kota_photos',
      itemId: id,
      actorName: admin.display_name,
      actorRole: admin.role,
      action: 'DELETE_GALLERY_ITEM',
      outcome: 'SUCCESS',
      details: `Deleted "${existing.title}"${cloudinaryDeleted ? ' [Cloudinary asset purged]' : ''}`
    });
    addAuditLog(
      admin.display_name,
      `GALLERY ITEM DELETED: ${existing.title} (${id})${cloudinaryDeleted ? ' [Cloudinary purged]' : ''}`
    );

    return res.json({
      deleted: true,
      id,
      cloudinaryDeleted
    });
  });

  return {
    ensureRegisteredCircle,
    syncCirclesFromKotaConfigs,
    listRegisteredCircles
  };
}
