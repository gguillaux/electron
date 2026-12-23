import { session, shell, type BrowserWindow } from 'electron';

export function isAllowedExternalUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
    return false;
  }

  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildCspHeader(isDev: boolean): string {
  if (isDev) {
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self' ws: http://localhost:* http://127.0.0.1:*",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
  }

  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');
}

export function isAllowedNavigation(targetUrl: string, devServerUrl?: string): boolean {
  if (typeof targetUrl !== 'string' || targetUrl.trim().length === 0) {
    return false;
  }

  try {
    const parsed = new URL(targetUrl);

    if (devServerUrl) {
      const devOrigin = new URL(devServerUrl).origin;
      return parsed.origin === devOrigin;
    }

    return parsed.protocol === 'file:';
  } catch {
    return false;
  }
}

export function applySecurityHeaders(devServerUrl?: string): void {
  const csp = buildCspHeader(Boolean(devServerUrl));

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });
}

export function hardenWindowNavigation(win: BrowserWindow, devServerUrl?: string): void {
  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedNavigation(targetUrl, devServerUrl)) {
      event.preventDefault();
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}
