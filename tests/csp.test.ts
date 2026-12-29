import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy, parseMeasurementId } from '../build/csp';
import { stripUrl } from '../src/ui/analytics';

describe('parseMeasurementId', () => {
  it('treats empty or unset values as disabled', () => {
    expect(parseMeasurementId(undefined)).toBeUndefined();
    expect(parseMeasurementId('')).toBeUndefined();
    expect(parseMeasurementId('  ')).toBeUndefined();
  });

  it('accepts a GA4 measurement ID', () => {
    expect(parseMeasurementId(' G-ABC123XYZ9 ')).toBe('G-ABC123XYZ9');
  });

  it.each(['UA-12345-1', 'G-', 'g-abc123', "G-ABC123'; script-src *"])('rejects "%s"', (id) => {
    expect(() => parseMeasurementId(id)).toThrow(/VITE_GA_MEASUREMENT_ID/);
  });
});

describe('buildContentSecurityPolicy', () => {
  it('blocks all network requests without analytics', () => {
    const policy = buildContentSecurityPolicy({ analytics: false });
    expect(policy).toContain("connect-src 'none'");
    expect(policy).toContain("script-src 'self';");
    expect(policy).not.toContain('google');
  });

  it('allows only the Google Analytics hosts with analytics', () => {
    const policy = buildContentSecurityPolicy({ analytics: true });
    expect(policy).not.toContain("connect-src 'none'");
    expect(policy).toMatch(/script-src 'self' https:\/\/\*\.googletagmanager\.com;/);
    expect(policy).toMatch(/connect-src https:\/\/\*\.google-analytics\.com /);
    expect(policy).not.toMatch(/\s\*[;\s]|'unsafe-inline'/);
  });
});

describe('stripUrl', () => {
  it('removes the query string and fragment, which may contain tokens', () => {
    expect(stripUrl('https://example.com/jwt/?token=eyJ.a.b&alg=HS256#token=eyJ.c.d')).toBe(
      'https://example.com/jwt/',
    );
  });

  it('returns an empty string for empty or invalid input', () => {
    expect(stripUrl('')).toBe('');
    expect(stripUrl('not a url')).toBe('');
  });
});
