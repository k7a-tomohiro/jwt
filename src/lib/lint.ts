/**
 * 仕様上の警告チェック。処理は止めずに、警告の一覧（根拠となる仕様の参照付き）を返す。
 * 文言は持たず、表示は ui/messages.ts の specWarningMessage が担当する。
 */
import { familyOf, type Algorithm } from './algorithms';
import { checkValidity, isNumericDate } from './claims';
import { isJsonObject, type JsonObject } from './json';

export interface SpecRef {
  /** 表示用ラベル（例: "RFC 7519 §4.1.4"） */
  label: string;
  url: string;
}

export function rfc(number: number, section: string): SpecRef {
  return {
    label: `RFC ${number} §${section}`,
    url: `https://www.rfc-editor.org/rfc/rfc${number}#section-${section}`,
  };
}

export type SpecWarning =
  | {
      code:
        | 'alg-missing'
        | 'alg-invalid'
        | 'alg-none'
        | 'none-with-signature'
        | 'payload-not-json'
        | 'payload-not-object'
        | 'expired'
        | 'not-yet-valid';
      spec: SpecRef;
    }
  | {
      code: 'claim-not-numeric-date' | 'claim-not-string' | 'aud-invalid';
      claim: string;
      spec: SpecRef;
    }
  | { code: 'hmac-key-short'; alg: Algorithm; bits: number; required: number; spec: SpecRef };

/** RFC 7519 §4.1 登録済みクレームの節番号（jwt-spec.html の表とテストで突き合わせる） */
export const REGISTERED_CLAIM_SECTIONS = {
  iss: '4.1.1',
  sub: '4.1.2',
  aud: '4.1.3',
  exp: '4.1.4',
  nbf: '4.1.5',
  iat: '4.1.6',
  jti: '4.1.7',
} as const;

const NUMERIC_DATE_CLAIMS = ['exp', 'nbf', 'iat'] as const;
const STRING_CLAIMS = ['iss', 'sub', 'jti'] as const;

/**
 * @param options.signature デコードしたトークンの署名部（base64url）。
 *   "alg": "none" なのに署名が空でない場合の警告に使う（エンコーダでは省略）。
 */
export function lintHeader(
  header: JsonObject,
  options: { signature?: string } = {},
): SpecWarning[] {
  const { alg } = header;
  if (alg === undefined) return [{ code: 'alg-missing', spec: rfc(7515, '4.1.1') }];
  if (typeof alg !== 'string') return [{ code: 'alg-invalid', spec: rfc(7515, '4.1.1') }];
  if (alg === 'none') {
    const warnings: SpecWarning[] = [{ code: 'alg-none', spec: rfc(7518, '3.6') }];
    // Unsecured JWS の署名は空のオクテット列でなければならない（RFC 7518 §3.6）
    if (options.signature) warnings.push({ code: 'none-with-signature', spec: rfc(7518, '3.6') });
    return warnings;
  }
  return [];
}

/** "cty": "JWT" はペイロードが入れ子の JWT であることを示す（RFC 7519 §5.2。大文字小文字は区別しない） */
export function isNestedJwt(header: JsonObject): boolean {
  return typeof header.cty === 'string' && header.cty.toUpperCase() === 'JWT';
}

export function lintPayload(
  payload: unknown,
  options: { isJson: boolean; nowSeconds: number; nested?: boolean },
): SpecWarning[] {
  // 入れ子の JWT（cty: JWT）のペイロードは JWT 文字列なので、クレームセットとしては検査しない
  if (options.nested) return [];
  if (!options.isJson) return [{ code: 'payload-not-json', spec: rfc(7519, '7.2') }];
  if (!isJsonObject(payload)) return [{ code: 'payload-not-object', spec: rfc(7519, '7.2') }];

  const warnings: SpecWarning[] = [];
  for (const claim of NUMERIC_DATE_CLAIMS) {
    if (claim in payload && !isNumericDate(payload[claim])) {
      warnings.push({
        code: 'claim-not-numeric-date',
        claim,
        spec: rfc(7519, REGISTERED_CLAIM_SECTIONS[claim]),
      });
    }
  }
  for (const claim of STRING_CLAIMS) {
    if (claim in payload && typeof payload[claim] !== 'string') {
      warnings.push({
        code: 'claim-not-string',
        claim,
        spec: rfc(7519, REGISTERED_CLAIM_SECTIONS[claim]),
      });
    }
  }
  if ('aud' in payload) {
    const { aud } = payload;
    const valid =
      typeof aud === 'string' || (Array.isArray(aud) && aud.every((a) => typeof a === 'string'));
    if (!valid) warnings.push({ code: 'aud-invalid', claim: 'aud', spec: rfc(7519, '4.1.3') });
  }

  const validity = checkValidity(payload, options.nowSeconds);
  if (validity.expired) warnings.push({ code: 'expired', spec: rfc(7519, '4.1.4') });
  if (validity.notYetValid) warnings.push({ code: 'not-yet-valid', spec: rfc(7519, '4.1.5') });
  return warnings;
}

const HASH_BITS: Partial<Record<Algorithm, number>> = { HS256: 256, HS384: 384, HS512: 512 };

/** HMAC 鍵はハッシュ出力長以上でなければならない（RFC 7518 §3.2）。 */
export function lintHmacKey(alg: Algorithm, keyBytes: number): SpecWarning[] {
  const required = HASH_BITS[alg];
  if (familyOf(alg) !== 'hmac' || required === undefined) return [];
  const bits = keyBytes * 8;
  if (bits >= required) return [];
  return [{ code: 'hmac-key-short', alg, bits, required, spec: rfc(7518, '3.2') }];
}
