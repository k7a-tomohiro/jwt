/**
 * 日時の表示用フォーマット。DOM に依存しないので単体テストできる。
 * timeZone / locale を省略するとブラウザのタイムゾーンと英語を使う（テストでは明示的に指定する）。
 */

export interface FormatOptions {
  timeZone?: string;
  /** BCP 47 の言語タグ（例: "ja"） */
  locale?: string;
}

export interface NumericDateText {
  /** 例: "2026/12/25 20:24:59" */
  local: string;
  /** 例: "UTC+09:00" */
  offset: string;
  /** 例: "Asia/Tokyo" */
  timeZone: string;
  /** 例: "2026/12/25 11:24:59" */
  utc: string;
  /** 例: "2026-12-25T11:24:59.000Z" */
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

/** "GMT+09:00" / "GMT" 形式のオフセットを "UTC+09:00" / "UTC+00:00" にする */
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
 * NumericDate（1970-01-01T00:00:00Z からの秒数）を、指定タイムゾーンと UTC の両方の表記にする。
 * Date で表せない範囲の値なら null を返す。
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
