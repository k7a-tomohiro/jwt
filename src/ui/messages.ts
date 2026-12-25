/**
 * lib/ 層が返すエラーコード・警告を、現在の言語の文言に変換するヘルパー。
 * 文言そのものは src/i18n/locales/*.ts にある。
 */
import { m } from '../i18n';
import type { Base64Error } from '../lib/base64url';
import type { KeyError } from '../lib/keys';
import type { SpecWarning } from '../lib/lint';

export function base64ErrorMessage(error: Base64Error): string {
  const { base64Errors, common } = m();
  const reason = base64Errors[error.reason];
  return error.char === undefined
    ? reason
    : common.withReason(reason, common.describeChar(error.char));
}

/** 鍵の読み込みエラーを表示用の文字列にする（デコーダ・エンコーダ・鍵パネルで共通） */
export function keyErrorMessage(error: KeyError): string {
  const { keyErrors, common } = m();
  const base = keyErrors[error.code];
  if (error.base64Error) return common.withReason(base, base64ErrorMessage(error.base64Error));
  return error.detail ? common.withDetail(base, error.detail) : base;
}

/** 仕様上の警告の文言。根拠（RFC の節）は views.ts の renderWarnings がリンクとして付ける。 */
export function specWarningMessage(warning: SpecWarning): string {
  const format = m().specWarnings[warning.code] as (w: SpecWarning) => string;
  return format(warning);
}
