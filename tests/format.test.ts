import { describe, expect, it } from 'vitest';
import { formatNumericDate, formatRelative } from '../src/ui/format';

// 2026-12-25T11:24:59Z
const T = 1798197899;

describe('formatNumericDate', () => {
  it('shows local time with UTC offset and zone name, plus UTC', () => {
    expect(formatNumericDate(T, { timeZone: 'Asia/Tokyo', locale: 'ja' })).toEqual({
      local: '2026/12/25 20:24:59',
      offset: 'UTC+09:00',
      timeZone: 'Asia/Tokyo',
      utc: '2026/12/25 11:24:59',
      iso: '2026-12-25T11:24:59.000Z',
    });
  });

  it('reflects daylight saving time for the given date', () => {
    expect(formatNumericDate(T, { timeZone: 'America/New_York', locale: 'ja' })?.offset).toBe(
      'UTC-05:00',
    );
    // 2026-07-01T00:00:00Z (daylight saving time)
    expect(
      formatNumericDate(1782864000, { timeZone: 'America/New_York', locale: 'ja' })?.offset,
    ).toBe('UTC-04:00');
  });

  it('handles half-hour offsets and UTC itself', () => {
    expect(formatNumericDate(T, { timeZone: 'Asia/Kolkata', locale: 'ja' })?.offset).toBe(
      'UTC+05:30',
    );
    expect(formatNumericDate(T, { timeZone: 'UTC', locale: 'ja' })?.offset).toBe('UTC+00:00');
  });

  it('returns null for values outside the Date range', () => {
    expect(formatNumericDate(1e20, { timeZone: 'UTC', locale: 'ja' })).toBeNull();
  });
});

describe('formatRelative', () => {
  it('formats in the given locale', () => {
    expect(formatRelative(T + 3 * 3600, T, 'en')).toBe('in 3 hours');
    expect(formatRelative(T - 60, T, 'es')).toBe('hace 1 minuto');
    expect(formatRelative(T + 3 * 3600, T, 'ja')).toBe('3 時間後');
    expect(formatRelative(T, T, 'ja')).toBe('今');
  });
});
