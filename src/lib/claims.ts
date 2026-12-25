/** 登録済みクレーム（RFC 7519 §4.1）の時刻チェック。 */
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

/** exp / nbf を現在時刻（秒）と比較する。クレームがなければ false。 */
export function checkValidity(payload: unknown, nowSeconds: number): Validity {
  if (!isJsonObject(payload)) return { expired: false, notYetValid: false };
  const { exp, nbf } = payload;
  return {
    expired: isNumericDate(exp) && nowSeconds >= exp,
    notYetValid: isNumericDate(nbf) && nowSeconds < nbf,
  };
}

/** 生成するクレーム（iat / exp）用の現在時刻。NumericDate は整数秒で出力する。 */
export function nowInSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * 有効期限の判定用の現在時刻。NumericDate は小数も取りうる（RFC 7519 §2）ため切り捨てない。
 */
export function currentTimeSeconds(): number {
  return Date.now() / 1000;
}
