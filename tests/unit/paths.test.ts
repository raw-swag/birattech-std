import { describe, expect, it } from 'vitest';
import { resolveAppPaths } from '@main/core/paths';

describe('resolveAppPaths', () => {
  it('resolves Windows-style paths cleanly', () => {
    const paths = resolveAppPaths({
      appDataDir: 'C:\\Users\\Biratech\\AppData\\Roaming',
      documentsDir: 'C:\\Users\\Biratech\\Documents',
      tempDir: 'C:\\Users\\Biratech\\AppData\\Local\\Temp',
      useWin32: true,
    });

    expect(paths.appDataDir).toBe('C:\\Users\\Biratech\\AppData\\Roaming\\Biratech Reel Studio');
    expect(paths.logsDir).toBe('C:\\Users\\Biratech\\AppData\\Roaming\\Biratech Reel Studio\\logs');
    expect(paths.workspaceDir).toBe('C:\\Users\\Biratech\\Documents\\Biratech Reel Studio');
    expect(paths.tempDir).toBe('C:\\Users\\Biratech\\AppData\\Local\\Temp\\biratech-reel-studio');
  });
});
