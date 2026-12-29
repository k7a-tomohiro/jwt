/**
 * Shared initialization for all pages: apply saved language/theme, header settings menu, HTML translation.
 */
import { DEFAULT_LOCALE, findLocale, LOCALES, locale, onLocaleChange, setLocale } from '../i18n';
import { translateDom } from '../i18n/dom';
import { initAnalytics } from './analytics';
import { applyTheme, isTheme, load, save, type Theme } from './preferences';

function applyLocaleToDocument(): void {
  document.documentElement.lang = locale().tag;
  translateDom(document);
  document.documentElement.classList.remove('i18n-pending');
}

export function initSite(): void {
  initAnalytics();
  const savedLocale = load('locale');
  setLocale(findLocale(savedLocale)?.code ?? DEFAULT_LOCALE);
  const savedTheme = load('theme');
  const theme: Theme = isTheme(savedTheme) ? savedTheme : 'system';
  applyTheme(theme);

  const localeSelect = document.querySelector<HTMLSelectElement>('[data-setting="locale"]');
  if (localeSelect) {
    // The language menu is built from LOCALES, so adding a language adds an option automatically
    localeSelect.replaceChildren(
      ...LOCALES.map((l) => {
        const option = document.createElement('option');
        option.value = l.code;
        option.lang = l.tag;
        option.textContent = l.name;
        return option;
      }),
    );
    localeSelect.value = locale().code;
    localeSelect.addEventListener('change', () => {
      save('locale', localeSelect.value);
      setLocale(localeSelect.value);
    });
  }

  // Theme is chosen with radio buttons (system / light / dark)
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[data-setting="theme"]')) {
    radio.checked = radio.value === theme;
    radio.addEventListener('change', () => {
      if (!radio.checked || !isTheme(radio.value)) return;
      save('theme', radio.value);
      applyTheme(radio.value);
    });
  }

  onLocaleChange(applyLocaleToDocument);
  applyLocaleToDocument();
}
