import { createId } from '@shared/ids';
import type { Db } from '../db/client';

export interface SafeStorageAdapter {
  isEncryptionAvailable(): boolean;
  encryptString(plainText: string): Buffer;
  decryptString(encrypted: Buffer): string;
}

export class SecretsService {
  constructor(
    private readonly db: Db,
    private readonly storage: SafeStorageAdapter,
  ) {}

  private assertAvailable(): void {
    if (!this.storage.isEncryptionAvailable()) {
      throw new Error(
        'OS-backed secret encryption (safeStorage) is unavailable; refusing to store secrets in plaintext.',
      );
    }
  }

  set(name: string, value: string): void {
    this.assertAvailable();
    const ciphertext = this.storage.encryptString(value);
    const now = Date.now();
    this.db
      .prepare(
        `INSERT INTO secrets (id, name, ciphertext, created_at, updated_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(name) DO UPDATE SET ciphertext = excluded.ciphertext, updated_at = excluded.updated_at`,
      )
      .run(createId(), name, ciphertext, now, now);
  }

  get(name: string): string | null {
    const row = this.db
      .prepare('SELECT ciphertext FROM secrets WHERE name = ?')
      .get(name) as { ciphertext: Uint8Array } | undefined;
    if (!row) return null;
    this.assertAvailable();
    return this.storage.decryptString(Buffer.from(row.ciphertext));
  }

  delete(name: string): void {
    this.db.prepare('DELETE FROM secrets WHERE name = ?').run(name);
  }
}
