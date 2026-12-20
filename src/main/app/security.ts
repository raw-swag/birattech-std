import { shell, type Session, type WebContents } from 'electron';

function buildCsp(devServerUrl?: string): string {
  const devOrigin = devServerUrl ? new URL(devServerUrl).origin : null;
  const devWs = devOrigin ? devOrigin.replace(/^http/, 'ws') : null;

  const scriptSrc = devOrigin ? `'self' ${devOrigin}` : `'self'`;
  const connectSrc = devOrigin && devWs ? `'self' ${devOrigin} ${devWs}` : `'self'`;

  return [
    `default-src 'self'`,
    `script-src ${scriptSrc}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: rrs-media:`,
    `media-src 'self' rrs-media:`,
    `font-src 'self' data:`,
    `connect-src ${connectSrc}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `frame-ancestors 'none'`,
  ].join('; ');
}

export function applySecurityHeaders(ses: Session, devServerUrl?: string): void {
  const csp = buildCsp(devServerUrl);

  ses.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });
}

export function setupPermissionDenyAll(ses: Session): void {
  ses.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
}

export function isAllowedNavigationUrl(targetUrl: string, devServerUrl?: string): boolean {
  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol === 'file:') {
      return !devServerUrl;
    }
    if (devServerUrl) {
      return parsed.origin === new URL(devServerUrl).origin;
    }
    return false;
  } catch {
    return false;
  }
}

export function hardenWebContents(contents: WebContents, devServerUrl?: string): void {
  contents.on('will-navigate', (event, navigationUrl) => {
    if (!isAllowedNavigationUrl(navigationUrl, devServerUrl)) {
      event.preventDefault();
    }
  });

  contents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:') {
        void shell.openExternal(parsed.toString());
      }
    } catch {
      // Ignore malformed URLs
    }
    return { action: 'deny' };
  });
}
