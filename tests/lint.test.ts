import { describe, expect, it } from 'vitest';
import { isNestedJwt, lintHeader, lintHmacKey, lintPayload, rfc } from '../src/lib/lint';

const now = 1_700_000_000;
const codes = (warnings: { code: string }[]) => warnings.map((w) => w.code);

describe('rfc', () => {
  it('builds a label and section URL', () => {
    expect(rfc(7519, '4.1.4')).toEqual({
      label: 'RFC 7519 §4.1.4',
      url: 'https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4',
    });
  });
});

describe('lintHeader', () => {
  it('warns about missing, non-string, and none alg with RFC references', () => {
    expect(lintHeader({ typ: 'JWT' })).toEqual([{ code: 'alg-missing', spec: rfc(7515, '4.1.1') }]);
    expect(codes(lintHeader({ alg: 256 }))).toEqual(['alg-invalid']);
    expect(lintHeader({ alg: 'none' })).toEqual([{ code: 'alg-none', spec: rfc(7518, '3.6') }]);
    expect(lintHeader({ alg: 'HS256' })).toEqual([]);
  });
});

describe('lintPayload', () => {
  const lint = (payload: unknown, isJson = true) =>
    lintPayload(payload, { isJson, nowSeconds: now });

  it('requires a JSON object', () => {
    expect(codes(lint('text', false))).toEqual(['payload-not-json']);
    expect(codes(lint([1, 2]))).toEqual(['payload-not-object']);
    expect(lint({})).toEqual([]);
  });

  it('checks registered claim types', () => {
    const warnings = lint({ exp: '2030', iat: 1, iss: 1, sub: 's', jti: null, aud: ['a', 1] });
    expect(warnings.map((w) => ('claim' in w ? `${w.code}:${w.claim}` : w.code))).toEqual([
      'claim-not-numeric-date:exp',
      'claim-not-string:iss',
      'claim-not-string:jti',
      'aud-invalid:aud',
    ]);
    expect(warnings[0]?.spec).toEqual(rfc(7519, '4.1.4'));
    expect(lint({ aud: 'x' })).toEqual([]);
    expect(lint({ aud: ['x', 'y'] })).toEqual([]);
  });

  it('reports expiration and not-before', () => {
    expect(lint({ exp: now - 1 })).toEqual([{ code: 'expired', spec: rfc(7519, '4.1.4') }]);
    expect(lint({ nbf: now + 1 })).toEqual([{ code: 'not-yet-valid', spec: rfc(7519, '4.1.5') }]);
  });
});

describe('lintHmacKey', () => {
  it('requires a key at least as long as the hash output', () => {
    expect(lintHmacKey('HS256', 31)).toEqual([
      { code: 'hmac-key-short', alg: 'HS256', bits: 248, required: 256, spec: rfc(7518, '3.2') },
    ]);
    expect(lintHmacKey('HS256', 32)).toEqual([]);
    expect(codes(lintHmacKey('HS512', 32))).toEqual(['hmac-key-short']);
    expect(lintHmacKey('RS256', 1)).toEqual([]);
  });
});

describe('RFC conformance edge cases', () => {
  it('warns when "alg": "none" has a non-empty signature (RFC 7518 §3.6)', () => {
    expect(codes(lintHeader({ alg: 'none' }, { signature: '' }))).toEqual(['alg-none']);
    expect(codes(lintHeader({ alg: 'none' }, { signature: 'abc' }))).toEqual([
      'alg-none',
      'none-with-signature',
    ]);
  });

  it('does not treat a nested JWT payload (cty: JWT) as a claims set (RFC 7519 §5.2)', () => {
    expect(isNestedJwt({ cty: 'JWT' })).toBe(true);
    expect(isNestedJwt({ cty: 'jwt' })).toBe(true);
    expect(isNestedJwt({ cty: 'json' })).toBe(false);
    expect(lintPayload('eyJ.eyJ.sig', { isJson: false, nowSeconds: 0, nested: true })).toEqual([]);
  });

  it('compares non-integer NumericDates without rounding (RFC 7519 §2)', () => {
    expect(codes(lintPayload({ exp: 100.5 }, { isJson: true, nowSeconds: 100.7 }))).toEqual([
      'expired',
    ]);
    expect(codes(lintPayload({ nbf: 100.5 }, { isJson: true, nowSeconds: 100.7 }))).toEqual([]);
  });
});
