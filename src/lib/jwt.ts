/** Parsing and assembling JWTs (JWS Compact Serialization). Cryptography is handled by jws.ts. */
import { decodeToBytes, decodeToString, encodeString } from './base64url';
import { isJsonObject, type JsonObject } from './json';

export type DecodeErrorCode =
  | 'empty'
  | 'jwe'
  | 'segment-count'
  | 'header-encoding'
  | 'header-json'
  | 'header-not-object'
  | 'payload-encoding'
  | 'signature-encoding';

export class JwtDecodeError extends Error {
  override name = 'JwtDecodeError';
  constructor(readonly code: DecodeErrorCode) {
    super(code);
  }
}

export interface DecodedJwt {
  /** Normalized token (whitespace and Bearer prefix removed) */
  token: string;
  segments: { header: string; payload: string; signature: string };
  header: JsonObject;
  /** The parsed value if valid JSON, otherwise the raw string */
  payload: unknown;
  payloadIsJson: boolean;
}

export function normalizeToken(input: string): string {
  return input
    .trim()
    .replace(/^Bearer\s+/i, '')
    .replace(/\s+/g, '');
}

export function decodeJwt(input: string): DecodedJwt {
  const token = normalizeToken(input);
  if (!token) throw new JwtDecodeError('empty');

  const parts = token.split('.');
  if (parts.length === 5) throw new JwtDecodeError('jwe');
  if (parts.length !== 3) throw new JwtDecodeError('segment-count');
  const [headerSegment, payloadSegment, signatureSegment] = parts as [string, string, string];

  let headerText: string;
  try {
    headerText = decodeToString(headerSegment);
  } catch {
    throw new JwtDecodeError('header-encoding');
  }
  let header: unknown;
  try {
    header = JSON.parse(headerText);
  } catch {
    throw new JwtDecodeError('header-json');
  }
  if (!isJsonObject(header)) throw new JwtDecodeError('header-not-object');

  let payloadText: string;
  try {
    payloadText = decodeToString(payloadSegment);
  } catch {
    throw new JwtDecodeError('payload-encoding');
  }
  let payload: unknown = payloadText;
  let payloadIsJson = false;
  try {
    payload = JSON.parse(payloadText);
    payloadIsJson = true;
  } catch {
    // If not JSON, show it as a string (invalid for a JWT, so lint warns about it.
    // A payload that is not valid UTF-8 already fails above with payload-encoding)
  }

  try {
    decodeToBytes(signatureSegment);
  } catch {
    throw new JwtDecodeError('signature-encoding');
  }

  return {
    token,
    segments: { header: headerSegment, payload: payloadSegment, signature: signatureSegment },
    header,
    payload,
    payloadIsJson,
  };
}

/** Creates an unsigned token for alg: none (with a trailing dot). */
export function createUnsecuredToken(header: JsonObject, payload: unknown): string {
  return `${encodeString(JSON.stringify(header))}.${encodeString(JSON.stringify(payload))}.`;
}

export type SegmentKind = 'header' | 'payload' | 'signature' | 'extra' | 'dot';
export interface TokenSegment {
  kind: SegmentKind;
  text: string;
}

/**
 * Splits the input string as is (including whitespace) for color highlighting.
 * Concatenating the parts yields the original string, so it can be used for the textarea overlay.
 */
export function segmentizeToken(raw: string): TokenSegment[] {
  const kinds: SegmentKind[] = ['header', 'payload', 'signature'];
  const result: TokenSegment[] = [];
  for (const [i, part] of raw.split('.').entries()) {
    if (i > 0) result.push({ kind: 'dot', text: '.' });
    if (part) result.push({ kind: kinds[i] ?? 'extra', text: part });
  }
  return result;
}
