/**
 * 全ページ共通の初期化: 保存済みの言語・テーマの適用、ヘッダーの設定メニュー、HTML の翻訳。
 */
import { DEFAULT_LOCALE, findLocale, LOCALES, locale, onLocaleChange, setLocale } from '../i18n';
import { translateDom } from '../i18n/dom';
import { applyTheme, isTheme, load, save, type Theme } from './preferences';

function applyLocaleToDocument(): void {
  document.documentElement.lang = locale().tag;
  translateDom(document);
  document.documentElement.classList.remove('i18n-pending');
}

export function initSite(): void {
  const savedLocale = load('locale');
  setLocale(findLocale(savedLocale)?.code ?? DEFAULT_LOCALE);
  const savedTheme = load('theme');
  const theme: Theme = isTheme(savedTheme) ? savedTheme : 'system';
  applyTheme(theme);

  const localeSelect = document.querySelector<HTMLSelectElement>('[data-setting="locale"]');
  if (localeSelect) {
    // 言語メニューは LOCALES から作るので、言語を追加すると自動で選択肢が増える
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

  // テーマはラジオボタン（システム / ライト / ダーク）で選ぶ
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
