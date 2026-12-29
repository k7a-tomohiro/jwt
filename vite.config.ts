/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import { localizedContent } from './build/localized-content.ts';
import { CONTENT_DIR, PAGES } from './site.config.ts';

/**
 * Embeds the CSP in production builds only (the dev server is excluded since HMR uses inline styles).
 * connect-src 'none' makes the browser enforce that tokens and keys are never sent anywhere.
 */
function contentSecurityPolicy(): Plugin {
  const policy = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig({
  // A relative base works both at https://<user>.github.io/<repo>/ and on a custom domain
  base: './',
  plugins: [localizedContent(CONTENT_DIR), contentSecurityPolicy()],
  build: {
    target: 'es2022',
    // The page list is managed in site.config.ts
    rollupOptions: {
      input: PAGES,
    },
    modulePreload: { polyfill: false },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
