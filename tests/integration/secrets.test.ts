import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { SecretsService, type SafeStorageAdapter } from '@main/core/secrets';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('SecretsService', () => {
  it('encrypts, stores, retrieves, and deletes secrets when safeStorage is available', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-secrets-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'secrets.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const mockStorage: SafeStorageAdapter = {
      isEncryptionAvailable: () => true,
      encryptString: (plain) => Buffer.from(`enc:${plain}`, 'utf8'),
      decryptString: (buf) => buf.toString('utf8').replace(/^enc:/, ''),
    };

    const service = new SecretsService(handle.db, mockStorage);
    service.set('ig_token', 'my-secret-token');
    expect(service.get('ig_token')).toBe('my-secret-token');

    service.delete('ig_token');
    expect(service.get('ig_token')).toBeNull();
    handle.close();
  });

  it('refuses to store secrets when safeStorage is unavailable', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-secrets-unavail-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'secrets.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const unavailableStorage: SafeStorageAdapter = {
      isEncryptionAvailable: () => false,
      encryptString: () => Buffer.alloc(0),
      decryptString: () => '',
    };

    const service = new SecretsService(handle.db, unavailableStorage);
    expect(() => service.set('ig_token', 'secret')).toThrow(/unavailable/i);
    handle.close();
  });
});
