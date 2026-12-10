import type express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRegistry, ManagedDbKind } from './dbRegistry.ts';

export interface BackupManagerDeps {
  registry: DatabaseRegistry;
  getAdminSession: (req: express.Request) => {
    token: string;
    role: string;
    display_name: string;
    username: string | null;
  } | null;
  isDbAccessAuthorized: (req: express.Request) => { authorized: boolean };
  addCentralAuditLog: (actor: string, entry: string) => string;
  onSecurityEvent?: (evt: {
    eventType: 'PRIVILEGE_ESCALATION_ATTEMPT' | 'UNAUTHORIZED_LOGIN_ATTEMPT';
    severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
    targetAccount: string;
    req: express.Request;
    summary: string;
  }) => void;
}

export interface SnapshotFileManifestEntry {
  dbKey: string;
  label: string;
  kind: ManagedDbKind;
  relativeTarget: string;
  backupFilename: string;
  sizeBytes: number;
  sha256: string;
  rowCountTotal: number;
  integrityCheck: string;
}

export interface SnapshotAttachmentManifestEntry {
  scope: string;
  relativePath: string;
  sizeBytes: number;
  sha256: string;
}

export interface BackupSnapshotManifest {
  snapshotId: string;
  kind: 'manual' | 'scheduled' | 'pre_migration' | 'pre_restore';
  scope: string;
  reason: string;
  createdBy: string;
  createdAt: string;
  files: SnapshotFileManifestEntry[];
  attachments?: SnapshotAttachmentManifestEntry[];
}

function collectFilesRecursively(rootDir: string, currentDir = rootDir): string[] {
  if (!fs.existsSync(currentDir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const abs = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursively(rootDir, abs));
    } else if (entry.isFile()) {
      results.push(path.relative(rootDir, abs).replace(/\\/g, '/'));
    }
  }
  return results;
}

function sha256File(filePath: string): string {
  const hash = crypto.createHash('sha256');
  const buf = fs.readFileSync(filePath);
  hash.update(buf);
  return hash.digest('hex');
}

function inspectSqliteSnapshot(filePath: string): { integrityCheck: string; rowCountTotal: number; tableCount: number } {
  const ro = new DatabaseSync(filePath, { readOnly: true });
  try {
    const checkRow = ro.prepare('PRAGMA integrity_check').get() as { integrity_check?: string } | undefined;
    const integrityCheck = String(checkRow?.integrity_check || 'error');
    const tables = ro
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all() as Array<{ name: string }>;
    let rowCountTotal = 0;
    for (const t of tables) {
      try {
        const c = ro.prepare(`SELECT COUNT(*) AS cnt FROM "${t.name}"`).get() as { cnt?: number } | undefined;
        rowCountTotal += Number(c?.cnt || 0);
      } catch {
        // ignore unreadable virtual/system rows
      }
    }
    return {
      integrityCheck,
      rowCountTotal,
      tableCount: tables.length
    };
  } finally {
    ro.close();
  }
}

export class BackupManager {
  private readonly registry: DatabaseRegistry;
  private schedulerTimer: NodeJS.Timeout | null = null;

  constructor(registry: DatabaseRegistry) {
    this.registry = registry;
  }

  public getDatabaseHealthInventory() {
    const descriptors = this.registry.listDescriptors();
    return descriptors.map((desc) => {
      let sizeBytes = 0;
      let updatedAt: string | null = null;
      let integrityCheck = 'missing';
      let tableCount = 0;
      let rowCountTotal = 0;

      if (fs.existsSync(desc.filePath)) {
        const stat = fs.statSync(desc.filePath);
        sizeBytes = stat.size;
        updatedAt = stat.mtime.toISOString();
        try {
          const db = this.registry.getRawHandle(desc.key);
          const check = db.prepare('PRAGMA integrity_check').get() as { integrity_check?: string } | undefined;
          integrityCheck = String(check?.integrity_check || 'error');
          const tables = db
            .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
            .all() as Array<{ name: string }>;
          tableCount = tables.length;
          for (const t of tables) {
            const c = db.prepare(`SELECT COUNT(*) AS cnt FROM "${t.name}"`).get() as { cnt?: number } | undefined;
            rowCountTotal += Number(c?.cnt || 0);
          }
        } catch {
          integrityCheck = 'error';
        }
      }

      return {
        dbKey: desc.key,
        label: desc.label,
        kind: desc.kind,
        dbFile: desc.relativePath,
        sizeBytes,
        tableCount,
        rowCountTotal,
        integrityCheck,
        updatedAt
      };
    });
  }

  public createVerifiedBackup(params: {
    scope: string;
    kind: 'manual' | 'scheduled' | 'pre_migration' | 'pre_restore';
    reason: string;
    actor: string;
  }): BackupSnapshotManifest {
    const descriptors = this.registry.listDescriptors();
    const selected =
      params.scope === 'all'
        ? descriptors
        : descriptors.filter((d) => d.key === params.scope);

    if (selected.length === 0) {
      throw new Error(`Unknown backup scope "${params.scope}".`);
    }

    const now = new Date().toISOString();
    const safeScope = params.scope.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
    const snapshotId = `BKP-${now.slice(0, 10).replace(/-/g, '')}-${Date.now().toString(36).toUpperCase()}-${rand}`;
    const folderName = `${now.replace(/[:.]/g, '-')}_${params.kind}_${safeScope}_${rand}`;
    const snapshotDir = path.join(this.registry.backupsDir, folderName);
    fs.mkdirSync(snapshotDir, { recursive: true });

    const manifestFiles: SnapshotFileManifestEntry[] = [];
    let totalBytes = 0;

    for (const desc of selected) {
      const safeFileName = `${desc.key}.db`;
      const destFile = path.join(snapshotDir, safeFileName);
      this.registry.vacuumInto(desc.key, destFile);

      const stat = fs.statSync(destFile);
      const sha256 = sha256File(destFile);
      const inspected = inspectSqliteSnapshot(destFile);

      if (inspected.integrityCheck.toLowerCase() !== 'ok') {
        throw new Error(`Backup verification failed for ${desc.key}: ${inspected.integrityCheck}`);
      }

      totalBytes += stat.size;
      manifestFiles.push({
        dbKey: desc.key,
        label: desc.label,
        kind: desc.kind,
        relativeTarget: desc.relativePath,
        backupFilename: safeFileName,
        sizeBytes: stat.size,
        sha256,
        rowCountTotal: inspected.rowCountTotal,
        integrityCheck: inspected.integrityCheck
      });
    }

    const attachmentEntries: SnapshotAttachmentManifestEntry[] = [];
    if (params.scope === 'all') {
      const kieUploadsDir = path.join(this.registry.dataDir, 'kie_uploads');
      const relFiles = collectFilesRecursively(kieUploadsDir);
      for (const rel of relFiles) {
        const srcPath = path.resolve(kieUploadsDir, rel);
        if (!srcPath.startsWith(kieUploadsDir + path.sep)) continue;
        const backupRel = path.posix.join('attachments', 'kie_uploads', rel);
        const destPath = path.join(snapshotDir, backupRel);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.copyFileSync(srcPath, destPath);
        const stat = fs.statSync(destPath);
        const sha256 = sha256File(destPath);
        totalBytes += stat.size;
        attachmentEntries.push({
          scope: 'kie_uploads',
          relativePath: rel,
          sizeBytes: stat.size,
          sha256
        });
      }
    }

    const manifest: BackupSnapshotManifest = {
      snapshotId,
      kind: params.kind,
      scope: params.scope,
      reason: params.reason,
      createdBy: params.actor,
      createdAt: now,
      files: manifestFiles,
      ...(attachmentEntries.length > 0 ? { attachments: attachmentEntries } : {})
    };

    const manifestRaw = JSON.stringify(manifest, null, 2);
    fs.writeFileSync(path.join(snapshotDir, 'manifest.json'), manifestRaw, 'utf8');
    const manifestSha256 = crypto.createHash('sha256').update(manifestRaw).digest('hex');

    const vaultDb = this.registry.getRawHandle('master_security');
    vaultDb
      .prepare(
        `INSERT INTO backup_snapshots_registry (
          snapshot_id, kind, scope, reason, folder_name, db_count, total_bytes,
          manifest_sha256, integrity_verified, created_by, created_at, last_verified_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
      )
      .run(
        snapshotId,
        params.kind,
        params.scope,
        params.reason,
        folderName,
        manifestFiles.length,
        totalBytes,
        manifestSha256,
        params.actor,
        now,
        now
      );

    return manifest;
  }

  public listSnapshots(): Array<Record<string, unknown>> {
    const vaultDb = this.registry.getRawHandle('master_security');
    const rows = vaultDb
      .prepare('SELECT * FROM backup_snapshots_registry ORDER BY created_at DESC LIMIT 100')
      .all() as Array<Record<string, any>>;

    return rows.map((r) => {
      const folderPath = path.join(this.registry.backupsDir, String(r.folder_name || ''));
      const manifestPath = path.join(folderPath, 'manifest.json');
      let files: SnapshotFileManifestEntry[] = [];
      if (fs.existsSync(manifestPath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as BackupSnapshotManifest;
          files = parsed.files || [];
        } catch {
          files = [];
        }
      }
      return {
        snapshotId: r.snapshot_id,
        kind: r.kind,
        scope: r.scope,
        reason: r.reason,
        dbCount: r.db_count,
        totalBytes: r.total_bytes,
        manifestSha256: r.manifest_sha256,
        integrityVerified: r.integrity_verified === 1,
        createdBy: r.created_by,
        createdAt: r.created_at,
        lastVerifiedAt: r.last_verified_at,
        lastRestoredAt: r.last_restored_at,
        filesPresentOnDisk: fs.existsSync(manifestPath),
        files
      };
    });
  }

  public verifySnapshot(snapshotId: string): {
    verified: boolean;
    verifiedAt: string;
    manifest: BackupSnapshotManifest;
    results: Array<{ dbKey: string; exists: boolean; sha256Match: boolean; integrityCheck: string }>;
  } {
    const vaultDb = this.registry.getRawHandle('master_security');
    const row = vaultDb
      .prepare('SELECT * FROM backup_snapshots_registry WHERE snapshot_id = ?')
      .get(snapshotId) as Record<string, any> | undefined;
    if (!row) {
      throw new Error(`Backup snapshot "${snapshotId}" not found.`);
    }

    const folderPath = path.join(this.registry.backupsDir, String(row.folder_name));
    const manifestPath = path.join(folderPath, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      throw new Error(`Backup manifest missing on disk for "${snapshotId}".`);
    }

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as BackupSnapshotManifest;
    const results: Array<{ dbKey: string; exists: boolean; sha256Match: boolean; integrityCheck: string }> = [];
    let allOk = true;

    for (const fileEntry of manifest.files) {
      const targetFile = path.join(folderPath, path.basename(fileEntry.backupFilename));
      const exists = fs.existsSync(targetFile);
      if (!exists) {
        allOk = false;
        results.push({ dbKey: fileEntry.dbKey, exists: false, sha256Match: false, integrityCheck: 'missing' });
        continue;
      }
      const actualSha = sha256File(targetFile);
      const sha256Match = actualSha === fileEntry.sha256;
      const inspected = inspectSqliteSnapshot(targetFile);
      const intOk = inspected.integrityCheck.toLowerCase() === 'ok';
      if (!sha256Match || !intOk) {
        allOk = false;
      }
      results.push({
        dbKey: fileEntry.dbKey,
        exists: true,
        sha256Match,
        integrityCheck: inspected.integrityCheck
      });
    }

    for (const att of manifest.attachments || []) {
      const attRoot = path.join(folderPath, 'attachments', 'kie_uploads');
      const targetAtt = path.resolve(attRoot, att.relativePath);
      if (!targetAtt.startsWith(attRoot + path.sep) || !fs.existsSync(targetAtt)) {
        allOk = false;
        results.push({
          dbKey: `attachment:${att.relativePath}`,
          exists: false,
          sha256Match: false,
          integrityCheck: 'missing'
        });
        continue;
      }
      const actualSha = sha256File(targetAtt);
      const sha256Match = actualSha === att.sha256;
      if (!sha256Match) allOk = false;
      results.push({
        dbKey: `attachment:${att.relativePath}`,
        exists: true,
        sha256Match,
        integrityCheck: sha256Match ? 'ok' : 'sha_mismatch'
      });
    }

    const now = new Date().toISOString();
    vaultDb
      .prepare('UPDATE backup_snapshots_registry SET integrity_verified = ?, last_verified_at = ? WHERE snapshot_id = ?')
      .run(allOk ? 1 : 0, now, snapshotId);

    return { verified: allOk, verifiedAt: now, manifest, results };
  }

  public restoreSnapshot(params: {
    snapshotId: string;
    dbKeys?: string[];
    actor: string;
  }): {
    restoredAt: string;
    preRestoreRollbackSnapshotId: string;
    restoredDatabases: Array<{ dbKey: string; integrityOk: boolean }>;
  } {
    const verification = this.verifySnapshot(params.snapshotId);
    if (!verification.verified) {
      throw new Error(
        `Restore aborted: Backup snapshot "${params.snapshotId}" failed integrity or SHA-256 checksum verification.`
      );
    }

    const folderPath = path.join(
      this.registry.backupsDir,
      String(
        (
          this.registry
            .getRawHandle('master_security')
            .prepare('SELECT folder_name FROM backup_snapshots_registry WHERE snapshot_id = ?')
            .get(params.snapshotId) as { folder_name: string }
        ).folder_name
      )
    );

    const targetFiles =
      params.dbKeys && params.dbKeys.length > 0
        ? verification.manifest.files.filter((f) => params.dbKeys!.includes(f.dbKey))
        : verification.manifest.files;

    if (targetFiles.length === 0) {
      throw new Error('No matching database files selected in backup snapshot for restore.');
    }

    // Mandatory pre-restore safety snapshot before altering any live DB
    const preRestore = this.createVerifiedBackup({
      scope: targetFiles.length === 1 ? targetFiles[0].dbKey : 'all',
      kind: 'pre_restore',
      reason: `Automatic safety rollback before restoring ${params.snapshotId}`,
      actor: params.actor
    });

    const restoredDatabases: Array<{ dbKey: string; integrityOk: boolean }> = [];
    for (const fileEntry of targetFiles) {
      if (!this.registry.hasDatabase(fileEntry.dbKey)) continue;
      const srcFile = path.join(folderPath, path.basename(fileEntry.backupFilename));
      const result = this.registry.replaceDatabaseFile(fileEntry.dbKey, srcFile);
      if (!result.integrityOk) {
        throw new Error(`Post-restore SQLite integrity check failed for ${fileEntry.dbKey}.`);
      }
      restoredDatabases.push({ dbKey: fileEntry.dbKey, integrityOk: result.integrityOk });
    }

    if ((!params.dbKeys || params.dbKeys.length === 0) && Array.isArray(verification.manifest.attachments)) {
      const attSrcRoot = path.join(folderPath, 'attachments', 'kie_uploads');
      const attDstRoot = path.join(this.registry.dataDir, 'kie_uploads');
      for (const att of verification.manifest.attachments) {
        const srcAtt = path.resolve(attSrcRoot, att.relativePath);
        const dstAtt = path.resolve(attDstRoot, att.relativePath);
        if (!srcAtt.startsWith(attSrcRoot + path.sep) || !dstAtt.startsWith(attDstRoot + path.sep)) continue;
        if (!fs.existsSync(srcAtt)) continue;
        fs.mkdirSync(path.dirname(dstAtt), { recursive: true });
        fs.copyFileSync(srcAtt, dstAtt);
      }
    }

    const restoredAt = new Date().toISOString();
    this.registry
      .getRawHandle('master_security')
      .prepare('UPDATE backup_snapshots_registry SET last_restored_at = ? WHERE snapshot_id = ?')
      .run(restoredAt, params.snapshotId);

    return {
      restoredAt,
      preRestoreRollbackSnapshotId: preRestore.snapshotId,
      restoredDatabases
    };
  }

  public getSnapshotFileForDownload(snapshotId: string, dbKey: string): { filePath: string; fileName: string } | null {
    const verification = this.verifySnapshot(snapshotId);
    if (!verification.verified) return null;
    const fileEntry = verification.manifest.files.find((f) => f.dbKey === dbKey);
    if (!fileEntry) return null;
    const row = this.registry
      .getRawHandle('master_security')
      .prepare('SELECT folder_name FROM backup_snapshots_registry WHERE snapshot_id = ?')
      .get(snapshotId) as { folder_name: string } | undefined;
    if (!row) return null;
    const abs = path.join(this.registry.backupsDir, row.folder_name, path.basename(fileEntry.backupFilename));
    if (!fs.existsSync(abs)) return null;
    return {
      filePath: abs,
      fileName: `${snapshotId}_${path.basename(fileEntry.backupFilename)}`
    };
  }

  public startScheduledBackups(): void {
    if (this.schedulerTimer) return;
    // Create initial baseline backup if zero scheduled/manual snapshots exist yet
    try {
      const existing = this.listSnapshots().filter((s) => s.kind === 'scheduled' || s.kind === 'manual');
      if (existing.length === 0) {
        this.createVerifiedBackup({
          scope: 'all',
          kind: 'scheduled',
          reason: 'Stage 1 Initial Verified Multi-Database Snapshot',
          actor: 'SYSTEM_SCHEDULER'
        });
      }
    } catch (err) {
      console.error('Initial scheduled backup warning:', err);
    }

    // Run rolling automated verified backup once every 24 hours
    this.schedulerTimer = setInterval(() => {
      try {
        this.createVerifiedBackup({
          scope: 'all',
          kind: 'scheduled',
          reason: 'Automated Daily Multi-Database Snapshot',
          actor: 'SYSTEM_SCHEDULER'
        });
      } catch (err) {
        console.error('Scheduled backup failed:', err);
      }
    }, 24 * 60 * 60 * 1000);
    this.schedulerTimer.unref();
  }
}

export function registerBackupManagerRoutes(app: express.Express, deps: BackupManagerDeps): BackupManager {
  const { registry, getAdminSession, isDbAccessAuthorized, addCentralAuditLog, onSecurityEvent } = deps;
  const manager = new BackupManager(registry);

  function requireSuperMainAdmin(req: express.Request, res: express.Response, action: string) {
    const session = getAdminSession(req);
    if (!session) {
      res.status(401).json({
        error: 'Super Main Admin authentication required for Database Backups & Recovery.',
        code: 'UNAUTHENTICATED'
      });
      return null;
    }
    if (session.role !== 'main_admin') {
      addCentralAuditLog(session.display_name, `BLOCKED BACKUP ACTION (${action}) by ${session.role}`);
      onSecurityEvent?.({
        eventType: 'PRIVILEGE_ESCALATION_ATTEMPT',
        severity: 'CRITICAL',
        targetAccount: `${session.role}:${session.display_name}`,
        req,
        summary: `Non-Main-Admin role (${session.role}) attempted privileged Backup/Restore operation: ${action}.`
      });
      res.status(403).json({
        error: 'Forbidden: Only the Super Main Admin can view, create, download, or restore database backups.'
      });
      return null;
    }
    return session;
  }

  app.get('/api/admin/backups/inventory', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'INVENTORY');
    if (!session) return;
    return res.json({
      databases: manager.getDatabaseHealthInventory(),
      checkedAt: new Date().toISOString()
    });
  });

  app.get('/api/admin/backups', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'LIST_SNAPSHOTS');
    if (!session) return;
    return res.json({
      snapshots: manager.listSnapshots(),
      databases: manager.getDatabaseHealthInventory()
    });
  });

  app.post('/api/admin/backups/create', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'CREATE_BACKUP');
    if (!session) return;
    try {
      const scope = String(req.body?.scope || 'all').trim();
      const reason = String(req.body?.reason || 'Manual Super Main Admin Backup').trim().slice(0, 180);
      const manifest = manager.createVerifiedBackup({
        scope,
        kind: 'manual',
        reason,
        actor: session.display_name
      });
      addCentralAuditLog(
        session.display_name,
        `VERIFIED BACKUP CREATED: ${manifest.snapshotId} (scope=${scope}, dbs=${manifest.files.length})`
      );
      return res.status(201).json({
        created: true,
        manifest,
        snapshots: manager.listSnapshots()
      });
    } catch (err) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : 'Backup creation failed.'
      });
    }
  });

  app.post('/api/admin/backups/:snapshotId/verify', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'VERIFY_BACKUP');
    if (!session) return;
    try {
      const verification = manager.verifySnapshot(String(req.params.snapshotId || '').trim());
      addCentralAuditLog(
        session.display_name,
        `BACKUP VERIFIED: ${req.params.snapshotId} -> ${verification.verified ? 'PASS' : 'FAIL'}`
      );
      return res.json(verification);
    } catch (err) {
      return res.status(404).json({
        error: err instanceof Error ? err.message : 'Backup verification failed.'
      });
    }
  });

  app.post('/api/admin/backups/:snapshotId/restore', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'RESTORE_BACKUP');
    if (!session) return;
    const dbAuth = isDbAccessAuthorized(req);
    if (!dbAuth.authorized) {
      return res.status(403).json({
        error: 'Database Access Password unlock (X-Kect-Db-Token) is required alongside Super Main Admin login before restoring live databases.'
      });
    }
    const confirmPhrase = String(req.body?.confirmPhrase || '').trim();
    if (confirmPhrase !== 'RESTORE_VERIFIED_SNAPSHOT') {
      return res.status(400).json({
        error: 'Confirmation phrase "RESTORE_VERIFIED_SNAPSHOT" is required to perform database restoration.'
      });
    }

    try {
      const dbKeys = Array.isArray(req.body?.dbKeys)
        ? req.body.dbKeys.map((k: unknown) => String(k || '').trim()).filter(Boolean)
        : undefined;
      const result = manager.restoreSnapshot({
        snapshotId: String(req.params.snapshotId || '').trim(),
        dbKeys,
        actor: session.display_name
      });
      addCentralAuditLog(
        session.display_name,
        `DATABASE RESTORED FROM ${req.params.snapshotId} (rollback snapshot: ${result.preRestoreRollbackSnapshotId})`
      );
      return res.json({
        restored: true,
        ...result,
        databases: manager.getDatabaseHealthInventory(),
        snapshots: manager.listSnapshots()
      });
    } catch (err) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : 'Database restoration failed.'
      });
    }
  });

  app.get('/api/admin/backups/:snapshotId/download/:dbKey', (req, res) => {
    const session = requireSuperMainAdmin(req, res, 'DOWNLOAD_BACKUP');
    if (!session) return;
    const dbAuth = isDbAccessAuthorized(req);
    if (!dbAuth.authorized) {
      return res.status(403).json({
        error: 'Database Access Password unlock is required to download raw SQLite backup files.'
      });
    }
    try {
      const file = manager.getSnapshotFileForDownload(
        String(req.params.snapshotId || '').trim(),
        String(req.params.dbKey || '').trim()
      );
      if (!file) {
        return res.status(404).json({ error: 'Verified backup file not found.' });
      }
      addCentralAuditLog(session.display_name, `BACKUP FILE DOWNLOADED: ${file.fileName}`);
      return res.download(file.filePath, file.fileName);
    } catch (err) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to download backup file.'
      });
    }
  });

  app.delete('/api/admin/backups/*', (req, res) => {
    const session = getAdminSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    addCentralAuditLog(session.display_name, `BLOCKED BACKUP DELETE ATTEMPT by ${session.role}`);
    return res.status(403).json({
      error: 'Backup snapshots are protected and cannot be deleted via API.'
    });
  });

  manager.startScheduledBackups();
  return manager;
}
