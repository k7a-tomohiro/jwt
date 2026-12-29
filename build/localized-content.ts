/**
 * Vite plugin that embeds per-locale content into documentation pages.
 *
 * Replaces `<!-- @content jwt-spec -->` in HTML with the contents of src/content/jwt-spec/*.html.
 * Each body is wrapped in `<div data-locale="ja">`; all but the default locale (en) are hidden.
 * src/i18n/dom.ts switches the visible locale at runtime.
 * To add a locale, just add the file (no changes to this plugin are needed).
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const DEFAULT_LOCALE = 'en';
const PLACEHOLDER = /<!--\s*@content\s+([\w-]+)\s*-->/g;

export function renderLocalizedContent(contentDir: string, name: string): string {
  const dir = path.join(contentDir, name);
  if (!fs.existsSync(dir)) throw new Error(`[localized-content] ${dir} not found`);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.html'))
    .map((f) => f.slice(0, -'.html'.length))
    // Put the default locale first (its content shows even without JS)
    .sort(
      (a, b) => Number(b === DEFAULT_LOCALE) - Number(a === DEFAULT_LOCALE) || a.localeCompare(b),
    );
  if (!files.includes(DEFAULT_LOCALE)) {
    throw new Error(`[localized-content] ${dir}/${DEFAULT_LOCALE}.html is required`);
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
    // Dev server: reload the page when content is edited
    handleHotUpdate({ file, server }) {
      if (file.startsWith(absoluteDir)) server.ws.send({ type: 'full-reload' });
    },
  };
}
