/** Time checks for registered claims (RFC 7519 §4.1). */
import { isJsonObject } from './json';

export const TIME_CLAIMS = ['exp', 'nbf', 'iat', 'auth_time', 'updated_at'] as const;

export function isTimeClaim(name: string): boolean {
  return (TIME_CLAIMS as readonly string[]).includes(name);
}

export function isNumericDate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export interface Validity {
  expired: boolean;
  notYetValid: boolean;
}

/** Compares exp / nbf with the current time (seconds). Returns false if the claim is absent. */
export function checkValidity(payload: unknown, nowSeconds: number): Validity {
  if (!isJsonObject(payload)) return { expired: false, notYetValid: false };
  const { exp, nbf } = payload;
  return {
    expired: isNumericDate(exp) && nowSeconds >= exp,
    notYetValid: isNumericDate(nbf) && nowSeconds < nbf,
  };
}

/** Current time for generated claims (iat / exp). NumericDate is emitted as whole seconds. */
export function nowInSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Current time for expiry checks. Not truncated, since NumericDate may be fractional (RFC 7519 §2).
 */
export function currentTimeSeconds(): number {
  return Date.now() / 1000;
}
