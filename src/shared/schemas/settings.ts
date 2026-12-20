import { z } from 'zod';

export function isValidTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const TimezoneSchema = z
  .string()
  .min(1)
  .refine(isValidTimezone, { message: 'Invalid IANA timezone' });

export const AppSettingsMapSchema = z.object({
  'general.timezone': TimezoneSchema.default('Asia/Kolkata'),
  'general.workspacePath': z.string().min(1),
  'tools.ffmpegPath': z.string().default('ffmpeg'),
  'tools.ffprobePath': z.string().default('ffprobe'),
  'ui.railCollapsed': z.boolean().default(false),
  'shortcuts.overrides': z.record(z.string(), z.string()).default({}),
  'onboarding.completed': z.boolean().default(false),
  'onboarding.step': z.number().int().min(0).max(3).default(0),
});

export type AppSettingsMap = z.infer<typeof AppSettingsMapSchema>;
export type SettingKey = keyof AppSettingsMap;
