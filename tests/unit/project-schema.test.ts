import { describe, expect, it } from 'vitest';
import { sanitizeProjectName } from '@main/features/projects/files';
import { migrateProject } from '@shared/schemas/project-migrations';

describe('project schema & migrations', () => {
  it('validates v1 project document', () => {
    const doc = migrateProject({
      schemaVersion: 1,
      id: 'proj-1',
      name: 'Launch Reel',
      revision: 0,
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [],
      assetsRef: [],
      markers: [],
      createdAt: 1000,
      updatedAt: 1000,
    });
    expect(doc.name).toBe('Launch Reel');
    expect(doc.settings.width).toBe(1080);
  });

  it('rejects unsupported schemaVersion', () => {
    expect(() => migrateProject({ schemaVersion: 99 })).toThrow(/Unsupported/);
  });

  it('sanitizes Windows reserved names and invalid characters', () => {
    expect(sanitizeProjectName('CON')).toMatch(/^project_/);
    expect(sanitizeProjectName('My:Reel*Test?')).toBe('My_Reel_Test_');
  });
});
