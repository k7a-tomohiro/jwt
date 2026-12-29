/**
 * i18n checks. Missing translations in dictionaries are caught by types, so this covers what types cannot:
 * keys referenced from HTML / TS exist, documentation content exists, and the pre-render script is consistent.
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, LOCALES, lookup, type Messages } from '../src/i18n';
import { STORAGE_KEYS } from '../src/ui/preferences';
import initScript from '../public/init.js?raw';

const pages = import.meta.glob<string>('../*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const sources = import.meta.glob<string>('../src/ui/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const contentFiles = Object.keys(
  import.meta.glob('../src/content/*/*.html', { query: '?raw', eager: true }),
);

/** Collects data-i18n / data-i18n-attr keys from HTML and 'data-i18n' keys in TS */
function referencedKeys(): string[] {
  const keys = new Set<string>();
  for (const html of Object.values(pages)) {
    for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) keys.add(m[1]!);
    for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
      for (const pair of m[1]!.split(';')) keys.add(pair.split(':')[1]!.trim());
    }
  }
  for (const ts of Object.values(sources)) {
    for (const m of ts.matchAll(/'((?:site|docs|decoder|encoder|keyPanel)\.[\w.]+)'/g)) {
      keys.add(m[1]!);
    }
  }
  return [...keys].sort();
}

/** Lists all strings in a dictionary (to detect empty strings) */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
}

describe('locales', () => {
  it('has unique codes and starts with the default locale', () => {
    const codes = LOCALES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes[0]).toBe(DEFAULT_LOCALE);
  });

  const keys = referencedKeys();

  it('references some keys', () => {
    expect(keys.length).toBeGreaterThan(20);
  });

  describe.each(LOCALES.map((l) => [l.code, l.messages] as [string, Messages]))(
    '[%s]',
    (code, messages) => {
      it.each(keys)('has a string for "%s"', (key) => {
        expect(lookup(messages, key)).toEqual(expect.any(String));
      });

      it('has no empty strings', () => {
        expect(strings(messages).filter(([, v]) => v.trim() === '')).toEqual([]);
      });

      it.each(['jwt-spec', 'url-spec'])('has the %s page content', (page) => {
        expect(contentFiles).toContain(`../src/content/${page}/${code}.html`);
      });
    },
  );

  it('has no content files for unregistered locales', () => {
    const codes = new Set(LOCALES.map((l) => l.code));
    const orphans = contentFiles.filter(
      (f) => !codes.has(f.split('/').at(-1)!.replace('.html', '')),
    );
    expect(orphans).toEqual([]);
  });
});

describe('public/init.js', () => {
  it('uses the same storage keys as src/ui/preferences.ts', () => {
    for (const key of Object.values(STORAGE_KEYS)) expect(initScript).toContain(`'${key}'`);
  });
});
