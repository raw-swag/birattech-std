import { describe, expect, it } from 'vitest';
import { evaluateReleaseReadiness } from '@shared/app/releaseChecklist';

describe('Release readiness checklist', () => {
  it('reports ready only when all gates pass', () => {
    expect(
      evaluateReleaseReadiness([
        { id: 'typecheck', label: 'Typecheck', passed: true },
        { id: 'tests', label: 'Unit & Integration Tests', passed: true },
      ]),
    ).toEqual({ ready: true, failedGates: [] });

    expect(
      evaluateReleaseReadiness([
        { id: 'typecheck', label: 'Typecheck', passed: true },
        { id: 'build', label: 'Electron Build', passed: false },
      ]),
    ).toEqual({ ready: false, failedGates: ['build'] });
  });
});
