/**
 * Date/time display formatting. DOM-independent, so it can be unit tested.
 * If timeZone / locale are omitted, the browser time zone and English are used (tests set them explicitly).
 */

export interface FormatOptions {
  timeZone?: string;
  /** BCP 47 language tag (e.g. "ja") */
  locale?: string;
}

export interface NumericDateText {
  /** e.g. "2026/12/25 20:24:59" */
  local: string;
  /** e.g. "UTC+09:00" */
  offset: string;
  /** e.g. "Asia/Tokyo" */
  timeZone: string;
  /** e.g. "2026/12/25 11:24:59" */
  utc: string;
  /** e.g. "2026-12-25T11:24:59.000Z" */
  iso: string;
}

function dateTimeFormatter(timeZone: string, locale: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
}

/** Converts "GMT+09:00" / "GMT" style offsets to "UTC+09:00" / "UTC+00:00" */
function utcOffset(date: Date, timeZone: string): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName')?.value;
  const offset = part?.replace(/^GMT/, '') ?? '';
  return `UTC${offset === '' ? '+00:00' : offset}`;
}

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Formats a NumericDate (seconds since 1970-01-01T00:00:00Z) in both the given time zone and UTC.
 * Returns null if the value is outside the range a Date can represent.
 */
export function formatNumericDate(
  seconds: number,
  { timeZone = browserTimeZone(), locale = 'en' }: FormatOptions = {},
): NumericDateText | null {
  const date = new Date(seconds * 1000);
  if (!Number.isFinite(date.getTime())) return null;
  return {
    local: dateTimeFormatter(timeZone, locale).format(date),
    offset: utcOffset(date, timeZone),
    timeZone,
    utc: dateTimeFormatter('UTC', locale).format(date),
    iso: date.toISOString(),
  };
}

export function formatRelative(seconds: number, nowSeconds: number, locale = 'en'): string {
  const relativeFormatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const diff = seconds - nowSeconds;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(diff) >= size) return relativeFormatter.format(Math.round(diff / size), unit);
  }
  return relativeFormatter.format(Math.round(diff), 'second');
}
