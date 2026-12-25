import { describe, expect, it } from 'vitest';
import {
  Base64Error,
  Base64UrlError,
  decodeBase64Strict,
  decodeToBytes,
  decodeToString,
  encodeBytes,
  encodeString,
} from '../src/lib/base64url';

describe('base64url', () => {
  it('round-trips UTF-8 strings without padding', () => {
    const encoded = encodeString('こんにちは JWT ✓');
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeToString(encoded)).toBe('こんにちは JWT ✓');
  });

  it('uses URL-safe alphabet', () => {
    expect(encodeBytes(new Uint8Array([0xfb, 0xff, 0xfe]))).toBe('-__-');
  });

  it('rejects invalid characters and lengths', () => {
    expect(() => decodeToBytes('abc+')).toThrow(Base64UrlError);
    expect(() => decodeToBytes('abcde')).toThrow(Base64UrlError);
  });

  it('rejects invalid UTF-8', () => {
    expect(() => decodeToString(encodeBytes(new Uint8Array([0xff, 0xfe])))).toThrow();
  });
});

describe('decodeBase64Strict', () => {
  const reasonOf = (input: string) => {
    try {
      decodeBase64Strict(input);
    } catch (e) {
      return e instanceof Base64Error ? e.reason : 'other';
    }
    return 'ok';
  };

  it('decodes standard base64 and base64url, reporting the variant', () => {
    expect(decodeBase64Strict('+/+/')).toEqual({
      bytes: decodeToBytes('-_-_'),
      variant: 'base64',
    });
    expect(decodeBase64Strict('-_-_').variant).toBe('base64url');
    expect(decodeBase64Strict('YQ==').bytes).toEqual(new TextEncoder().encode('a'));
    expect(decodeBase64Strict('YQ').bytes).toEqual(new TextEncoder().encode('a'));
  });

  it('ignores surrounding whitespace and line wrapping', () => {
    expect(decodeBase64Strict('  YWJj\nZGVm\r\n').bytes).toEqual(
      new TextEncoder().encode('abcdef'),
    );
  });

  it.each([
    ['my secret key', 'invalid-char'],
    ['abc!', 'invalid-char'],
    ['あいう', 'invalid-char'],
    ['ab\tcd', 'invalid-char'],
    ['ab+c-d', 'mixed-alphabet'],
    ['hello', 'bad-length'],
    ['Y=Q=', 'bad-padding'],
    ['YQ=', 'bad-padding'],
    ['YQ===', 'bad-padding'],
    ['YWJj=', 'bad-padding'],
    ['YR', 'non-canonical'],
    ['YWJ', 'non-canonical'],
  ])('rejects %j (%s)', (input, reason) => {
    expect(reasonOf(input)).toBe(reason);
  });

  it('reports the offending character', () => {
    expect(() => decodeBase64Strict('ab cd')).toThrow(expect.objectContaining({ char: ' ' }));
  });
});
