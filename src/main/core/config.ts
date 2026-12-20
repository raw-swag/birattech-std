import { z } from 'zod';

export const LogLevelSchema = z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']);
export type LogLevel = z.infer<typeof LogLevelSchema>;

export const AppConfigSchema = z.object({
  logLevel: LogLevelSchema.default('info'),
  maxLogFileBytes: z.number().int().positive().default(5 * 1024 * 1024),
  timezone: z.string().min(1).default('Asia/Kolkata'),
  isDev: z.boolean().default(false),
});

export type AppConfig = z.infer<typeof AppConfigSchema>;

export function loadAppConfig(
  env: Record<string, string | undefined> = process.env,
  isDev = false,
): AppConfig {
  const parsed = AppConfigSchema.safeParse({
    logLevel: env['BRS_LOG_LEVEL'] ?? (isDev ? 'debug' : 'info'),
    maxLogFileBytes: env['BRS_MAX_LOG_BYTES'] ? Number(env['BRS_MAX_LOG_BYTES']) : undefined,
    timezone: env['BRS_TIMEZONE'],
    isDev,
  });

  if (!parsed.success) {
    return AppConfigSchema.parse({ isDev });
  }
  return parsed.data;
}
