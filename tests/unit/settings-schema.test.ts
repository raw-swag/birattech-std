import { describe, expect, it } from 'vitest';
import { AppSettingsMapSchema, isValidTimezone, TimezoneSchema } from '@shared/schemas/settings';

describe('settings schema', () => {
  it('validates IANA timezones with Intl', () => {
    expect(isValidTimezone('Asia/Kolkata')).toBe(true);
    expect(isValidTimezone('UTC')).toBe(true);
    expect(isValidTimezone('Invalid/Zone_999')).toBe(false);
    expect(TimezoneSchema.safeParse('Invalid/Zone_999').success).toBe(false);
  });

  it('applies defaults for AppSettingsMapSchema', () => {
    const parsed = AppSettingsMapSchema.parse({
      'general.workspacePath': 'C:\\Users\\Biratech\\Documents\\Biratech Reel Studio',
    });
    expect(parsed['general.timezone']).toBe('Asia/Kolkata');
    expect(parsed['tools.ffmpegPath']).toBe('ffmpeg');
    expect(parsed['onboarding.completed']).toBe(false);
  });
});
