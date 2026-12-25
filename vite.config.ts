/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import { localizedContent } from './build/localized-content.ts';
import { CONTENT_DIR, PAGES } from './site.config.ts';

/**
 * 本番ビルドにのみ CSP を埋め込む（開発サーバは HMR のためインラインスタイルを使うので除外）。
 * connect-src 'none' により、トークンや鍵が外部へ送信されないことをブラウザに強制させる。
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
  // 相対パスにすることで https://<user>.github.io/<repo>/ でもカスタムドメインでも動作する
  base: './',
  plugins: [localizedContent(CONTENT_DIR), contentSecurityPolicy()],
  build: {
    target: 'es2022',
    // ページ一覧は site.config.ts で管理する
    rollupOptions: {
      input: PAGES,
    },
    modulePreload: { polyfill: false },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
