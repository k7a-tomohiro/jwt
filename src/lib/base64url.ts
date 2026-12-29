/** base64url encoding / decoding per RFC 4648 §5 (without padding). */

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]*$/;

export class Base64UrlError extends Error {
  override name = 'Base64UrlError';
}

export function encodeBytes(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodeString(text: string): string {
  return encodeBytes(new TextEncoder().encode(text));
}

export function decodeToBytes(input: string): Uint8Array {
  if (!BASE64URL_PATTERN.test(input) || input.length % 4 === 1) {
    throw new Base64UrlError('Invalid base64url string');
  }
  const base64 =
    input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export function decodeToString(input: string): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(decodeToBytes(input));
}

export type Base64ErrorReason =
  'invalid-char' | 'mixed-alphabet' | 'bad-length' | 'bad-padding' | 'non-canonical';

export class Base64Error extends Error {
  override name = 'Base64Error';
  constructor(
    readonly reason: Base64ErrorReason,
    /** The offending character when the code is invalid-char */
    readonly char?: string,
  ) {
    super(char === undefined ? reason : `${reason}: ${char}`);
  }
}

export interface DecodedBase64 {
  bytes: Uint8Array;
  /** base64 if it contains + or /, base64url if it contains - or _ (base64 if neither) */
  variant: 'base64' | 'base64url';
}

const BASE64_VALUE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/**
 * Strictly decodes a user-supplied base64 / base64url string (RFC 4648).
 * - Leading/trailing whitespace and line breaks are ignored. Inner spaces or tabs are errors
 * - Mixing standard base64 (+ /) and base64url (- _) characters is an error
 * - Padding (=) is optional. If present, it must be at the end and make the length a multiple of 4
 * - Non-zero unused bits in the last character (non-canonical) are an error (RFC 4648 §3.5)
 */
export function decodeBase64Strict(input: string): DecodedBase64 {
  const text = input.trim().replace(/\r?\n/g, '');

  const invalid = /[^A-Za-z0-9+/\-_=]/.exec(text);
  if (invalid) throw new Base64Error('invalid-char', invalid[0]);

  const isStandard = /[+/]/.test(text);
  const isUrl = /[-_]/.test(text);
  if (isStandard && isUrl) throw new Base64Error('mixed-alphabet');

  const match = /^([^=]*)(=*)$/.exec(text);
  if (!match) throw new Base64Error('bad-padding');
  const body = match[1] ?? '';
  const padding = match[2] ?? '';
  if (padding.length > 2 || (padding && (body.length + padding.length) % 4 !== 0)) {
    throw new Base64Error('bad-padding');
  }

  const remainder = body.length % 4;
  if (remainder === 1) throw new Base64Error('bad-length');

  const urlBody = body.replace(/\+/g, '-').replace(/\//g, '_');
  const last = BASE64_VALUE.indexOf(urlBody.at(-1) ?? 'A');
  if ((remainder === 2 && (last & 0x0f) !== 0) || (remainder === 3 && (last & 0x03) !== 0)) {
    throw new Base64Error('non-canonical');
  }

  return { bytes: decodeToBytes(urlBody), variant: isUrl ? 'base64url' : 'base64' };
}
