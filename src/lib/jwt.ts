/** JWT (JWS Compact Serialization) の分解・組み立て。暗号処理は jws.ts が担当する。 */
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
  /** 正規化済みトークン（空白・Bearer 接頭辞を除去） */
  token: string;
  segments: { header: string; payload: string; signature: string };
  header: JsonObject;
  /** JSON として解釈できればその値、できなければ文字列 */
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
    // JSON でなければ文字列のまま表示する（JWT としては不正なので lint が警告する。
    // UTF-8 として読めないペイロードは上で payload-encoding エラーになる）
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

/** alg: none 用の署名なしトークン（末尾ドット付き）を生成する。 */
export function createUnsecuredToken(header: JsonObject, payload: unknown): string {
  return `${encodeString(JSON.stringify(header))}.${encodeString(JSON.stringify(payload))}.`;
}

export type SegmentKind = 'header' | 'payload' | 'signature' | 'extra' | 'dot';
export interface TokenSegment {
  kind: SegmentKind;
  text: string;
}

/**
 * 入力文字列をそのまま（空白も含めて）色分け用に分割する。
 * 連結すると元の文字列と一致するので、textarea のオーバーレイ表示に使える。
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
