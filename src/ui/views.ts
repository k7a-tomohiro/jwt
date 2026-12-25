/** トークン・JSON・クレーム表の描画。 */
import { isTimeClaim, isNumericDate } from '../lib/claims';
import { tokenizeJson, isJsonObject, type JsonObject } from '../lib/json';
import { segmentizeToken } from '../lib/jwt';
import type { SpecWarning } from '../lib/lint';
import { h } from './dom';
import { formatNumericDate, formatRelative } from './format';
import { specWarningMessage } from './messages';
import { locale, m } from '../i18n';

export function renderToken(target: HTMLElement, raw: string): void {
  target.replaceChildren(
    ...segmentizeToken(raw).map((seg) =>
      h('span', { className: `seg seg--${seg.kind}`, text: seg.text }),
    ),
  );
}

export function renderJson(target: HTMLElement, json: string): void {
  target.replaceChildren(
    ...tokenizeJson(json).map((t) => h('span', { className: `json-${t.type}`, text: t.text })),
  );
}

function formatValue(name: string, value: unknown, nowSeconds: number): (Node | string)[] {
  if (isTimeClaim(name) && isNumericDate(value)) {
    const raw = h('code', { text: String(value) });
    const formatted = formatNumericDate(value, { locale: locale().tag });
    if (!formatted)
      return [raw, h('span', { className: 'claims__date', text: m().common.dateOutOfRange })];
    const isUtc = formatted.offset === 'UTC+00:00' && /^(Etc\/)?UTC$/.test(formatted.timeZone);
    return [
      raw,
      h('span', { className: 'claims__date', attrs: { title: formatted.iso } }, [
        h('span', { className: 'claims__date-line' }, [
          `${formatted.local} `,
          h('span', {
            className: 'claims__tz',
            text: isUtc ? 'UTC' : `${formatted.offset} ${formatted.timeZone}`,
          }),
          h('span', {
            className: 'claims__relative',
            text: formatRelative(value, nowSeconds, locale().tag),
          }),
        ]),
        ...(isUtc
          ? []
          : [
              h('span', { className: 'claims__date-line' }, [
                `${formatted.utc} `,
                h('span', { className: 'claims__tz', text: 'UTC' }),
              ]),
            ]),
      ]),
    ];
  }
  return [h('code', { text: typeof value === 'string' ? value : JSON.stringify(value) })];
}

/** クレームの一覧表。descriptions にあるクレームには説明を付ける。 */
export function renderClaimsTable(
  target: HTMLElement,
  data: JsonObject | unknown,
  descriptions: Record<string, string>,
  nowSeconds: number,
): void {
  if (!isJsonObject(data) || Object.keys(data).length === 0) {
    target.replaceChildren();
    return;
  }
  const rows = Object.entries(data).map(([name, value]) =>
    h('tr', {}, [
      h('th', { attrs: { scope: 'row' } }, [h('code', { text: name })]),
      h('td', { className: 'claims__value' }, formatValue(name, value, nowSeconds)),
      h('td', { className: 'claims__desc', text: descriptions[name] ?? '' }),
    ]),
  );
  target.replaceChildren(h('table', { className: 'claims' }, [h('tbody', {}, rows)]));
}

/** 仕様上の警告を、根拠となる RFC へのリンク付きで一覧表示する。警告がなければ非表示にする。 */
export function renderWarnings(target: HTMLElement, warnings: SpecWarning[]): void {
  target.hidden = warnings.length === 0;
  target.replaceChildren(
    ...warnings.map((w) =>
      h('li', { className: 'warnings__item' }, [
        specWarningMessage(w),
        h('span', { className: 'warnings__spec' }, [
          m().common.specPrefix,
          h('a', {
            text: w.spec.label,
            attrs: { href: w.spec.url, target: '_blank', rel: 'noopener noreferrer' },
          }),
        ]),
      ]),
    ),
  );
}
