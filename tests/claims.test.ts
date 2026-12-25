import { describe, expect, it } from 'vitest';
import { checkValidity, isTimeClaim } from '../src/lib/claims';

describe('checkValidity', () => {
  const now = 1_700_000_000;

  it('detects expiration (exp <= now)', () => {
    expect(checkValidity({ exp: now }, now).expired).toBe(true);
    expect(checkValidity({ exp: now + 1 }, now).expired).toBe(false);
  });

  it('detects not-before', () => {
    expect(checkValidity({ nbf: now + 1 }, now).notYetValid).toBe(true);
    expect(checkValidity({ nbf: now }, now).notYetValid).toBe(false);
  });

  it('ignores non-numeric and non-object input', () => {
    expect(checkValidity({ exp: '1' }, now)).toEqual({ expired: false, notYetValid: false });
    expect(checkValidity('text', now)).toEqual({ expired: false, notYetValid: false });
  });

  it('knows time claims', () => {
    expect(isTimeClaim('iat')).toBe(true);
    expect(isTimeClaim('sub')).toBe(false);
  });
});
