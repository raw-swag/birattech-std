import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync } from 'fs';
import { basename, dirname, join } from 'path';
import type { DatabaseSync } from 'node:sqlite';
import { withTransaction, type Db } from './client';

export interface MigrateOptions {
  sqlite: DatabaseSync;
  db: Db;
  dbPath: string;
  migrationsFolder: string;
  maxBackups?: number;
}

export function createPreMigrationBackup(dbPath: string, maxBackups = 5): string | null {
  if (!existsSync(dbPath)) return null;

  const backupDir = join(dirname(dbPath), 'backups');
  mkdirSync(backupDir, { recursive: true });

  const base = basename(dbPath, '.db');
  const backupPath = join(backupDir, `${base}-pre-migrate-${Date.now()}.db`);
  copyFileSync(dbPath, backupPath);

  const backups = readdirSync(backupDir)
    .filter((f) => f.startsWith(`${base}-pre-migrate-`) && f.endsWith('.db'))
    .sort();

  while (backups.length > maxBackups) {
    const oldest = backups.shift();
    if (oldest) {
      try {
        unlinkSync(join(backupDir, oldest));
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  return backupPath;
}

export function runMigrations(options: MigrateOptions): { backupPath: string | null } {
  const { sqlite, dbPath, migrationsFolder } = options;

  sqlite.exec(
    'CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);',
  );

  const appliedRows = sqlite.prepare('SELECT hash FROM __drizzle_migrations').all() as Array<{
    hash: string;
  }>;
  const applied = new Set(appliedRows.map((r) => r.hash));

  const sqlFiles = existsSync(migrationsFolder)
    ? readdirSync(migrationsFolder)
        .filter((f) => f.endsWith('.sql'))
        .sort()
    : [];

  const pending = sqlFiles.filter((f) => !applied.has(f));
  if (pending.length === 0) {
    return { backupPath: null };
  }

  const backupPath = createPreMigrationBackup(dbPath, options.maxBackups ?? 5);

  for (const file of pending) {
    const sql = readFileSync(join(migrationsFolder, file), 'utf8');
    const statements = sql
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean);

    withTransaction(sqlite, () => {
      for (const stmt of statements) {
        sqlite.exec(stmt);
      }
      sqlite
        .prepare('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)')
        .run(file, Date.now());
    });
  }

  return { backupPath };
}
