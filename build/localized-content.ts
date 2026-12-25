/**
 * ドキュメントページの言語別本文を埋め込む Vite プラグイン。
 *
 * HTML 中の `<!-- @content jwt-spec -->` を、src/content/jwt-spec/*.html の内容に置き換える。
 * 各本文は `<div data-locale="ja">` で囲み、既定言語 (en) 以外は hidden にする。
 * 表示する言語の切り替えは実行時に src/i18n/dom.ts が行う。
 * 言語を追加するときは、ファイルを置くだけでよい（このプラグインの変更は不要）。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const DEFAULT_LOCALE = 'en';
const PLACEHOLDER = /<!--\s*@content\s+([\w-]+)\s*-->/g;

export function renderLocalizedContent(contentDir: string, name: string): string {
  const dir = path.join(contentDir, name);
  if (!fs.existsSync(dir)) throw new Error(`[localized-content] ${dir} が見つかりません`);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.html'))
    .map((f) => f.slice(0, -'.html'.length))
    // 既定言語を先頭に（JS が動かない環境でもその本文が表示される）
    .sort(
      (a, b) => Number(b === DEFAULT_LOCALE) - Number(a === DEFAULT_LOCALE) || a.localeCompare(b),
    );
  if (!files.includes(DEFAULT_LOCALE)) {
    throw new Error(`[localized-content] ${dir}/${DEFAULT_LOCALE}.html が必要です`);
  }
  return files
    .map((locale) => {
      const body = fs.readFileSync(path.join(dir, `${locale}.html`), 'utf8');
      const hidden = locale === DEFAULT_LOCALE ? '' : ' hidden';
      return `<div class="doc__locale" data-locale="${locale}" lang="${locale}"${hidden}>\n${body}</div>`;
    })
    .join('\n');
}

export function localizedContent(contentDir: string): Plugin {
  const absoluteDir = path.resolve(contentDir);
  return {
    name: 'localized-content',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(PLACEHOLDER, (_, name: string) => renderLocalizedContent(absoluteDir, name)),
    },
    // 開発サーバ: 本文を編集したらページを再読み込みする
    handleHotUpdate({ file, server }) {
      if (file.startsWith(absoluteDir)) server.ws.send({ type: 'full-reload' });
    },
  };
}
