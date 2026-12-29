/**
 * Detects mismatches between the URL parameter spec page content (src/content/url-spec/<locale>.html) and the implementation.
 */
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../src/i18n';
import { ALGORITHMS } from '../src/lib/algorithms';
import { parseUrlState, URL_PARAMS } from '../src/lib/url-state';

const fragments = import.meta.glob<string>('../src/content/url-spec/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const unescapeHtml = (s: string) => s.replace(/&amp;/g, '&');

describe.each(LOCALES.map((l) => l.code))('url-spec [%s]', (code) => {
  const html = fragments[`../src/content/url-spec/${code}.html`];

  it('exists', () => {
    expect(html).toBeDefined();
  });
  if (!html) return;

  it.each(Object.values(URL_PARAMS))('documents the "%s" parameter', (name) => {
    expect(html).toContain(`<td><code>${name}</code></td>`);
  });

  it.each([...ALGORITHMS, 'none'])('lists the "%s" algorithm', (alg) => {
    expect(html).toContain(`<code>${alg}</code>`);
  });

  const exampleLinks = [...html.matchAll(/href="\.\/([?#][^"]+)"/g)].map((m) =>
    unescapeHtml(m[1]!),
  );

  it('has example links', () => {
    expect(exampleLinks.length).toBeGreaterThan(0);
  });

  it.each(exampleLinks)('example %s is understood by the app', (link) => {
    const url = new URL(link, 'https://example.com/');
    const state = parseUrlState(url.search, url.hash);
    expect(state.token ?? state.encoder ?? state.tab).toBeDefined();
    for (const value of [state.encoder?.header, state.encoder?.payload]) {
      if (value !== undefined) expect(() => JSON.parse(value)).not.toThrow();
    }
  });
});
