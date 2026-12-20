import { DatabaseSync } from 'node:sqlite';

export type Db = DatabaseSync;

export interface DatabaseHandle {
  sqlite: DatabaseSync;
  db: Db;
  close: () => void;
}

export function openDatabase(dbPath: string): DatabaseHandle {
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA journal_mode = WAL;');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec('PRAGMA busy_timeout = 5000;');

  const row = sqlite.prepare('PRAGMA quick_check;').get() as { quick_check?: string } | undefined;
  const integrity = row?.quick_check ?? 'unknown';
  if (integrity !== 'ok') {
    sqlite.close();
    throw new Error(`SQLite integrity check failed: ${integrity}`);
  }

  return {
    sqlite,
    db: sqlite,
    close: () => sqlite.close(),
  };
}

export function withTransaction<T>(sqlite: DatabaseSync, fn: () => T): T {
  sqlite.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    sqlite.exec('COMMIT;');
    return result;
  } catch (error) {
    sqlite.exec('ROLLBACK;');
    throw error;
  }
}
