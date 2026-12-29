/**
 * HTML translation. Rewrites elements with these attributes in the current locale:
 *   data-i18n="key"                         … textContent
 *   data-i18n-attr="placeholder:key;aria-label:key" … attributes
 *   data-locale="ja"                        … shown only in that locale (doc bodies)
 */
import { DEFAULT_LOCALE, locale, lookup, m } from './index';

export function translateDom(root: ParentNode = document): void {
  const messages = m();
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const value = lookup(messages, el.dataset.i18n!);
    if (value !== undefined) el.textContent = value;
  }
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr!.split(';')) {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      const value = attr && key ? lookup(messages, key) : undefined;
      if (attr && value !== undefined) el.setAttribute(attr, value);
    }
  }

  // Doc bodies: fall back to the default locale if the current one has no body
  const blocks = [...root.querySelectorAll<HTMLElement>('[data-locale]')];
  const available = new Set(blocks.map((b) => b.dataset.locale));
  const shown = available.has(locale().code) ? locale().code : DEFAULT_LOCALE;
  for (const block of blocks) block.hidden = block.dataset.locale !== shown;
}
