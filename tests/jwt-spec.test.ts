/**
 * Detects mismatches between the JWT spec page content (src/content/jwt-spec/<locale>.html) and the implementation.
 * Runs per locale, so tables or links missing from a translation are also caught.
 */
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../src/i18n';
import { en } from '../src/i18n/locales/en';
import { ALGORITHMS } from '../src/lib/algorithms';
import { decodeJwt } from '../src/lib/jwt';
import { REGISTERED_CLAIM_SECTIONS, rfc } from '../src/lib/lint';
import { parseUrlState } from '../src/lib/url-state';

const fragments = import.meta.glob<string>('../src/content/jwt-spec/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe.each(LOCALES.map((l) => l.code))('jwt-spec [%s]', (code) => {
  const html = fragments[`../src/content/jwt-spec/${code}.html`];

  it('exists', () => {
    expect(html).toBeDefined();
  });
  if (!html) return;

  it.each([...ALGORITHMS, 'none'])('explains the "%s" algorithm', (alg) => {
    expect(html).toContain(`<code>${alg}</code>`);
  });

  it.each(Object.entries(REGISTERED_CLAIM_SECTIONS))(
    'explains the "%s" claim with the same RFC section as the warnings (§%s)',
    (claim, section) => {
      expect(html).toContain(`<td><code>${claim}</code></td>`);
      expect(html).toContain(`href="${rfc(7519, section).url}"`);
    },
  );

  it.each(Object.keys(en.headerDescriptions))('explains the "%s" header parameter', (name) => {
    expect(html).toContain(`<code>${name}</code>`);
  });

  const exampleLinks = [...html.matchAll(/href="\.\/(#token=[^"]+)"/g)].map((m) => m[1]!);

  it('has example tokens', () => {
    expect(exampleLinks.length).toBeGreaterThan(0);
  });

  it.each(exampleLinks)('example %s opens a decodable token', (link) => {
    const url = new URL(link, 'https://example.com/');
    const { token } = parseUrlState(url.search, url.hash);
    expect(token).toBeDefined();
    expect(() => decodeJwt(token!)).not.toThrow();
  });
});
