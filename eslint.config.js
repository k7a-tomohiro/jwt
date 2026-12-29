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
      // We handle untrusted data (tokens), so innerHTML and friends are banned; render with textContent
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'Use textContent / DOM APIs to prevent XSS' },
        { property: 'outerHTML', message: 'Use textContent / DOM APIs to prevent XSS' },
      ],
    },
  },
);
