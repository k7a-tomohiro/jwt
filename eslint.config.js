import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      // 未信頼データ（トークン）を扱うため innerHTML 系は禁止し、textContent で描画する
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'XSS 防止のため textContent / DOM API を使ってください' },
        { property: 'outerHTML', message: 'XSS 防止のため textContent / DOM API を使ってください' },
      ],
    },
  },
);
