import { describe, expect, it } from 'vitest';
import { parseJsonObject, prettyJson, tokenizeJson } from '../src/lib/json';

describe('parseJsonObject', () => {
  it('accepts objects only', () => {
    expect(parseJsonObject('{"a":1}')).toEqual({ ok: true, value: { a: 1 } });
    expect(parseJsonObject('[1]').ok).toBe(false);
    expect(parseJsonObject('{').ok).toBe(false);
  });
});

describe('tokenizeJson', () => {
  const json = prettyJson({ s: 'x "y"', n: -1.5e3, b: true, z: null, a: [1, 'k'] });
  const tokens = tokenizeJson(json);

  it('reproduces the original text', () => {
    expect(tokens.map((t) => t.text).join('')).toBe(json);
  });

  it('classifies tokens', () => {
    const typeOf = (text: string) => tokens.find((t) => t.text === text)?.type;
    expect(typeOf('"s"')).toBe('key');
    expect(typeOf('"x \\"y\\""')).toBe('string');
    expect(typeOf('-1500')).toBe('number');
    expect(typeOf('true')).toBe('boolean');
    expect(typeOf('null')).toBe('null');
    expect(typeOf('"k"')).toBe('string');
  });
});
