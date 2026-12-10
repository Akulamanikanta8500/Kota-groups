import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type ManagedDbKind = 'vault' | 'kect' | 'kota_group' | 'circle' | 'support';

export interface ManagedDbDescriptor {
  key: string;
  label: string;
  kind: ManagedDbKind;
  filePath: string;
  relativePath: string;
}

interface ManagedDbEntry {
  descriptor: ManagedDbDescriptor;
  handle: DatabaseSync | null;
  proxy: DatabaseSync;
  onReopenHooks: Array<(db: DatabaseSync) => void>;
}

function createDbProxy(entryGetter: () => DatabaseSync): DatabaseSync {
  return new Proxy({} as DatabaseSync, {
    get(_target, prop) {
      const db = entryGetter();
      const value = Reflect.get(db, prop, db);
      return typeof value === 'function' ? value.bind(db) : value;
    }
  });
}

export class DatabaseRegistry {
  public readonly dataDir: string;
  public readonly circlesDir: string;
  public readonly backupsDir: string;
  private readonly entries = new Map<string, ManagedDbEntry>();

  constructor(dataDir: string) {
    this.dataDir = path.resolve(dataDir);
    this.circlesDir = path.join(this.dataDir, 'circles');
    this.backupsDir = path.join(this.dataDir, 'backups');

    fs.mkdirSync(this.dataDir, { recursive: true });
    fs.mkdirSync(this.circlesDir, { recursive: true });
    fs.mkdirSync(this.backupsDir, { recursive: true });
  }

  public registerDatabase(
    descriptor: Omit<ManagedDbDescriptor, 'relativePath'>,
    onReopen?: (db: DatabaseSync) => void
  ): DatabaseSync {
    const absPath = path.resolve(descriptor.filePath);
    const relativePath = path.relative(this.dataDir, absPath).replace(/\\/g, '/');
    fs.mkdirSync(path.dirname(absPath), { recursive: true });

    let existing = this.entries.get(descriptor.key);
    if (existing) {
      if (onReopen) {
        existing.onReopenHooks.push(onReopen);
        if (existing.handle) {
          onReopen(existing.handle);
        }
      }
      return existing.proxy;
    }

    const handle = new DatabaseSync(absPath);
    handle.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    const entry: ManagedDbEntry = {
      descriptor: {
        ...descriptor,
        filePath: absPath,
        relativePath
      },
      handle,
      onReopenHooks: onReopen ? [onReopen] : [],
      proxy: createDbProxy(() => {
        const current = this.entries.get(descriptor.key);
        if (!current || !current.handle) {
          throw new Error(`Database "${descriptor.key}" is currently unavailable.`);
        }
        return current.handle;
      })
    };

    this.entries.set(descriptor.key, entry);
    if (onReopen) {
      onReopen(handle);
    }
    return entry.proxy;
  }

  public getProxy(key: string): DatabaseSync {
    const entry = this.entries.get(key);
    if (!entry) {
      throw new Error(`Database "${key}" is not registered.`);
    }
    return entry.proxy;
  }

  public getRawHandle(key: string): DatabaseSync {
    const entry = this.entries.get(key);
    if (!entry || !entry.handle) {
      throw new Error(`Database "${key}" handle is not active.`);
    }
    return entry.handle;
  }

  public hasDatabase(key: string): boolean {
    return this.entries.has(key);
  }

  public listDescriptors(): ManagedDbDescriptor[] {
    return Array.from(this.entries.values()).map((e) => ({ ...e.descriptor }));
  }

  public getDescriptor(key: string): ManagedDbDescriptor | null {
    const entry = this.entries.get(key);
    return entry ? { ...entry.descriptor } : null;
  }

  public checkpointAll(): void {
    for (const entry of this.entries.values()) {
      if (!entry.handle) continue;
      try {
        entry.handle.exec('PRAGMA wal_checkpoint(PASSIVE);');
      } catch {
        // ignore read-only or busy checkpoint
      }
    }
  }

  public vacuumInto(key: string, destFilePath: string): void {
    const entry = this.entries.get(key);
    if (!entry || !entry.handle) {
      throw new Error(`Database "${key}" is not active for backup.`);
    }
    const cleanDest = path.resolve(destFilePath);
    fs.mkdirSync(path.dirname(cleanDest), { recursive: true });
    if (fs.existsSync(cleanDest)) {
      fs.unlinkSync(cleanDest);
    }
    const escaped = cleanDest.replace(/'/g, "''");
    entry.handle.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    entry.handle.exec(`VACUUM INTO '${escaped}'`);
  }

  public replaceDatabaseFile(key: string, verifiedSourcePath: string): { integrityOk: boolean } {
    const entry = this.entries.get(key);
    if (!entry) {
      throw new Error(`Database "${key}" is not registered.`);
    }

    const targetPath = entry.descriptor.filePath;
    const tempSwapPath = `${targetPath}.restore_tmp_${Date.now()}`;

    // 1. Copy verified snapshot into staging file on same filesystem before closing live handle
    fs.copyFileSync(verifiedSourcePath, tempSwapPath);

    // 2. Close active SQLite handle cleanly
    if (entry.handle) {
      try {
        entry.handle.exec('PRAGMA wal_checkpoint(TRUNCATE);');
      } catch {
        // ignore checkpoint failure prior to close
      }
      try {
        entry.handle.close();
      } catch {
        // ignore close errors
      }
      entry.handle = null;
    }

    try {
      // 3. Remove stale WAL / SHM sidecars
      for (const suffix of ['-wal', '-shm']) {
        const sidecar = `${targetPath}${suffix}`;
        if (fs.existsSync(sidecar)) {
          fs.unlinkSync(sidecar);
        }
      }

      // 4. Atomically swap verified file into place
      fs.renameSync(tempSwapPath, targetPath);

      // 5. Reopen fresh SQLite handle & re-run schema/trigger hooks
      const reopened = new DatabaseSync(targetPath);
      reopened.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      const checkRow = reopened.prepare('PRAGMA integrity_check').get() as { integrity_check?: string } | undefined;
      const integrityOk = String(checkRow?.integrity_check || '').toLowerCase() === 'ok';
      entry.handle = reopened;
      for (const hook of entry.onReopenHooks) {
        hook(reopened);
      }
      return { integrityOk };
    } catch (err) {
      if (fs.existsSync(tempSwapPath)) {
        try {
          fs.unlinkSync(tempSwapPath);
        } catch {
          // ignore cleanup failure
        }
      }
      if (!entry.handle && fs.existsSync(targetPath)) {
        try {
          const recovered = new DatabaseSync(targetPath);
          recovered.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
          entry.handle = recovered;
        } catch {
          // handle remains null
        }
      }
      throw err;
    }
  }
}
