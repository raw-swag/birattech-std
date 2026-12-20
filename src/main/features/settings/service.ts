import { accessSync, constants, mkdirSync } from 'fs';
import { AppError } from '@shared/errors';
import {
  AppSettingsMapSchema,
  type AppSettingsMap,
  type SettingKey,
} from '@shared/schemas/settings';
import type { Db } from '../../db/client';
import { SettingsRepository } from '../../db/repositories/settings';

export class SettingsService {
  private readonly repo: SettingsRepository;

  constructor(
    db: Db,
    private readonly defaultWorkspacePath: string,
  ) {
    this.repo = new SettingsRepository(db);
  }

  getAll(): AppSettingsMap {
    const rows = this.repo.list();
    const raw: Record<string, unknown> = {
      'general.workspacePath': this.defaultWorkspacePath,
    };
    for (const row of rows) {
      raw[row.key] = row.value;
    }
    return AppSettingsMapSchema.parse(raw);
  }

  set<K extends SettingKey>(key: K, value: unknown): AppSettingsMap[K] {
    const fieldSchema = AppSettingsMapSchema.shape[key];
    const parsed = fieldSchema.safeParse(value);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        `Invalid value for setting "${key}": ${parsed.error.issues[0]?.message ?? 'invalid'}`,
        key,
      );
    }

    if (key === 'general.workspacePath') {
      const target = parsed.data as string;
      try {
        mkdirSync(target, { recursive: true });
        accessSync(target, constants.W_OK);
      } catch (err) {
        throw new AppError(
          'VALIDATION_ERROR',
          `Workspace path is not writable: ${err instanceof Error ? err.message : String(err)}`,
          key,
        );
      }
    }

    this.repo.set(key, parsed.data, fieldSchema as never);
    return parsed.data as AppSettingsMap[K];
  }
}
