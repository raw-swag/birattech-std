export interface DiagnosticReport {
  appName: string;
  version: string;
  platform: string;
  arch: string;
  nodeVersion: string;
  generatedAtIso: string;
}

export function collectDiagnosticReport(
  version = '0.1.0',
  env: { platform?: string; arch?: string; nodeVersion?: string } = {},
): DiagnosticReport {
  return {
    appName: 'Biratech Reel Studio',
    version,
    platform: env.platform ?? 'win32',
    arch: env.arch ?? 'x64',
    nodeVersion: env.nodeVersion ?? 'unknown',
    generatedAtIso: new Date().toISOString(),
  };
}
