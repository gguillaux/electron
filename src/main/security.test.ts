import { describe, expect, it } from 'vitest';
import { buildCspHeader, isAllowedExternalUrl, isAllowedNavigation } from './security';

describe('isAllowedExternalUrl', () => {
  it('allows http and https URLs', () => {
    expect(isAllowedExternalUrl('https://electronjs.org')).toBe(true);
    expect(isAllowedExternalUrl('http://example.com/path?a=1')).toBe(true);
  });

  it('rejects unsafe or malformed URLs', () => {
    expect(isAllowedExternalUrl('file:///etc/passwd')).toBe(false);
    expect(isAllowedExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isAllowedExternalUrl('smb://server/share')).toBe(false);
    expect(isAllowedExternalUrl('not-a-url')).toBe(false);
    expect(isAllowedExternalUrl('')).toBe(false);
    expect(isAllowedExternalUrl('   ')).toBe(false);
  });
});

describe('buildCspHeader', () => {
  it('returns a strict CSP without unsafe-inline for production', () => {
    const csp = buildCspHeader(false);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it('allows local dev server HMR connections in development', () => {
    const csp = buildCspHeader(true);
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).toContain('ws:');
    expect(csp).toContain('http://localhost:*');
  });
});

describe('isAllowedNavigation', () => {
  it('allows only file URLs in production', () => {
    expect(isAllowedNavigation('file:///app/index.html')).toBe(true);
    expect(isAllowedNavigation('https://example.com')).toBe(false);
    expect(isAllowedNavigation('javascript:void(0)')).toBe(false);
    expect(isAllowedNavigation('')).toBe(false);
  });

  it('allows only matching dev server origin in development', () => {
    const devServer = 'http://localhost:5173';
    expect(isAllowedNavigation('http://localhost:5173/', devServer)).toBe(true);
    expect(isAllowedNavigation('http://localhost:5173/settings', devServer)).toBe(true);
    expect(isAllowedNavigation('http://localhost:9999/', devServer)).toBe(false);
    expect(isAllowedNavigation('https://evil.example.com/', devServer)).toBe(false);
    expect(isAllowedNavigation('file:///etc/passwd', devServer)).toBe(false);
  });
});
