/**
 * Spec compliance warnings. Does not stop processing; returns a list of warnings (with spec references).
 * Holds no message text; display is handled by specWarningMessage in ui/messages.ts.
 */
import { familyOf, type Algorithm } from './algorithms';
import { checkValidity, isNumericDate } from './claims';
import { isJsonObject, type JsonObject } from './json';

export interface SpecRef {
  /** Display label (e.g. "RFC 7519 §4.1.4") */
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

/** Section numbers of RFC 7519 §4.1 registered claims (checked against the jwt-spec.html table in tests) */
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
 * @param options.signature Signature part of the decoded token (base64url).
 *   Used to warn when "alg": "none" has a non-empty signature (omitted in the encoder).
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
    // An Unsecured JWS signature must be the empty octet sequence (RFC 7518 §3.6)
    if (options.signature) warnings.push({ code: 'none-with-signature', spec: rfc(7518, '3.6') });
    return warnings;
  }
  return [];
}

/** "cty": "JWT" indicates the payload is a nested JWT (RFC 7519 §5.2, case-insensitive) */
export function isNestedJwt(header: JsonObject): boolean {
  return typeof header.cty === 'string' && header.cty.toUpperCase() === 'JWT';
}

export function lintPayload(
  payload: unknown,
  options: { isJson: boolean; nowSeconds: number; nested?: boolean },
): SpecWarning[] {
  // A nested JWT (cty: JWT) payload is a JWT string, so it is not checked as a claim set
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

/** HMAC keys must be at least as long as the hash output (RFC 7518 §3.2). */
export function lintHmacKey(alg: Algorithm, keyBytes: number): SpecWarning[] {
  const required = HASH_BITS[alg];
  if (familyOf(alg) !== 'hmac' || required === undefined) return [];
  const bits = keyBytes * 8;
  if (bits >= required) return [];
  return [{ code: 'hmac-key-short', alg, bits, required, spec: rfc(7518, '3.2') }];
}
