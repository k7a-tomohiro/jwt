/**
 * Helpers that turn error codes and warnings from the lib/ layer into text in the current language.
 * The text itself lives in src/i18n/locales/*.ts.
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

/** Formats a key import error for display (shared by the decoder, encoder, and key panel) */
export function keyErrorMessage(error: KeyError): string {
  const { keyErrors, common } = m();
  const base = keyErrors[error.code];
  if (error.base64Error) return common.withReason(base, base64ErrorMessage(error.base64Error));
  return error.detail ? common.withDetail(base, error.detail) : base;
}

/** Text for spec warnings. renderWarnings in views.ts adds the reference (RFC section) as a link. */
export function specWarningMessage(warning: SpecWarning): string {
  const format = m().specWarnings[warning.code] as (w: SpecWarning) => string;
  return format(warning);
}
