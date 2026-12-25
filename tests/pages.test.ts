/**
 * サイトのページ構成のチェック。ページを追加したときの登録漏れ・リンク漏れを検出する。
 */
import { describe, expect, it } from 'vitest';
import { MODES } from '../src/lib/url-state';
import { PAGES } from '../site.config';

const pages = import.meta.glob<string>('../*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const fileNames = Object.keys(pages).map((path) => path.replace('../', ''));
const docPages = fileNames.filter((f) => f !== 'index.html');

/** メインメニューの全リンク: ツールの各画面 + ドキュメントページ */
const menuHrefs = [...MODES.map((mode) => `./#tab=${mode}`), ...docPages.map((f) => `./${f}`)];

/** 各ページで「現在地」として強調するリンク。ツールは初期表示のデコーダ */
const currentHref = (file: string) => (file === 'index.html' ? './#tab=decoder' : `./${file}`);

function menuOf(html: string): string {
  const nav = /<nav class="main-menu"[\s\S]*?<\/nav>/.exec(html);
  if (!nav) throw new Error('main-menu not found');
  return nav[0];
}

describe('pages', () => {
  it('registers every HTML page as a build input', () => {
    expect(Object.values(PAGES).sort()).toEqual([...fileNames].sort());
  });

  describe.each(fileNames)('%s', (file) => {
    const html = pages[`../${file}`]!;
    const menu = menuOf(html);

    it('has the same main menu as the other pages', () => {
      const hrefs = [...menu.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      expect(hrefs).toEqual(menuHrefs);
    });

    it('marks only its own entry as current', () => {
      const current = [...menu.matchAll(/href="([^"]+)"[^>]*aria-current="page"/g)].map(
        (m) => m[1],
      );
      expect(current).toEqual([currentHref(file)]);
    });

    it('shows the privacy notice below the header', () => {
      expect(html).toMatch(/<\/header>\s*<div class="site-notice">/);
    });
  });

  it('links the tool modes to their panels', () => {
    const index = pages['../index.html']!;
    for (const mode of MODES) {
      expect(menuOf(index)).toContain(`data-mode="${mode}"`);
      expect(index).toContain(`id="panel-${mode}"`);
    }
  });
});

const svgs = import.meta.glob<string>('../public/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('svg assets', () => {
  it.each(Object.entries(svgs))('%s is well-formed XML', (_path, svg) => {
    // コメント内の "--" は XML として不正で、ファイル全体が描画されなくなる
    for (const [, body] of svg.matchAll(/<!--([\s\S]*?)-->/g)) {
      expect(body).not.toContain('--');
    }
    expect(svg.trimStart().startsWith('<svg')).toBe(true);
  });

  it('every page references the logo symbol that exists in public/logo.svg', () => {
    expect(svgs['../public/logo.svg']).toContain('<symbol id="logo"');
    for (const [file, html] of Object.entries(pages)) {
      expect(html, file).toContain('<use href="./logo.svg#logo" />');
    }
  });
});
