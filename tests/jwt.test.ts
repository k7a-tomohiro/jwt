import { describe, expect, it } from 'vitest';
import { encodeString } from '../src/lib/base64url';
import {
  createUnsecuredToken,
  decodeJwt,
  JwtDecodeError,
  normalizeToken,
  segmentizeToken,
} from '../src/lib/jwt';

// Sample from jwt.io (HS256, secret: "a-string-secret-at-least-256-bits-long")
const SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';

function codeOf(fn: () => unknown) {
  try {
    fn();
  } catch (e) {
    return e instanceof JwtDecodeError ? e.code : 'other';
  }
  return 'none';
}

describe('decodeJwt', () => {
  it('decodes header and payload', () => {
    const decoded = decodeJwt(SAMPLE);
    expect(decoded.header).toEqual({ alg: 'HS256', typ: 'JWT' });
    expect(decoded.payload).toMatchObject({ sub: '1234567890', admin: true });
    expect(decoded.payloadIsJson).toBe(true);
  });

  it('ignores whitespace and Bearer prefix', () => {
    const wrapped = `Bearer ${SAMPLE.slice(0, 20)}\n  ${SAMPLE.slice(20)}  `;
    expect(normalizeToken(wrapped)).toBe(SAMPLE);
    expect(decodeJwt(wrapped).token).toBe(SAMPLE);
  });

  it('treats non-JSON payload as a string', () => {
    const token = `${encodeString('{"alg":"HS256"}')}.${encodeString('hello')}.`;
    const decoded = decodeJwt(token);
    expect(decoded.payload).toBe('hello');
    expect(decoded.payloadIsJson).toBe(false);
  });

  it.each([
    ['', 'empty'],
    ['a.b', 'segment-count'],
    ['a.b.c.d.e', 'jwe'],
    ['!!.e30.', 'header-encoding'],
    [`${encodeString('not json')}.e30.`, 'header-json'],
    [`${encodeString('[1]')}.e30.`, 'header-not-object'],
    ['e30.!!.', 'payload-encoding'],
    ['e30.e30.!!', 'signature-encoding'],
  ])('reports %j as %s', (input, code) => {
    expect(codeOf(() => decodeJwt(input))).toBe(code);
  });
});

describe('createUnsecuredToken', () => {
  it('creates a token with an empty signature', () => {
    const token = createUnsecuredToken({ alg: 'none' }, { sub: 'x' });
    expect(token.endsWith('.')).toBe(true);
    expect(decodeJwt(token).payload).toEqual({ sub: 'x' });
  });
});

describe('segmentizeToken', () => {
  it('preserves the raw text and labels segments', () => {
    const raw = 'aa.bb\n.cc.dd';
    const segments = segmentizeToken(raw);
    expect(segments.map((s) => s.text).join('')).toBe(raw);
    expect(segments.map((s) => s.kind)).toEqual([
      'header',
      'dot',
      'payload',
      'dot',
      'signature',
      'dot',
      'extra',
    ]);
  });
});
