import { describe, expect, it } from 'vitest';
import { collectDiagnosticReport } from '@shared/app/diagnostics';

describe('Diagnostics report', () => {
  it('collects non-sensitive system diagnostics', () => {
    const report = collectDiagnosticReport('0.1.0');
    expect(report.appName).toBe('Biratech Reel Studio');
    expect(report.version).toBe('0.1.0');
    expect(report.platform).toBeTruthy();
    expect(report.generatedAtIso).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
