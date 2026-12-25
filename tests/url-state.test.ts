import { describe, expect, it } from 'vitest';
import { encodeString } from '../src/lib/base64url';
import {
  buildDecoderShareUrl,
  buildEncoderShareUrl,
  decodeJsonParam,
  parseUrlState,
} from '../src/lib/url-state';

const BASE = 'https://example.github.io/jwt/?old=1#old=2';

describe('decodeJsonParam', () => {
  it('accepts raw JSON and base64url JSON', () => {
    expect(decodeJsonParam('{"sub":"a"}')).toBe('{"sub":"a"}');
    expect(decodeJsonParam(encodeString('{"sub":"あ"}'))).toBe('{"sub":"あ"}');
  });

  it('returns the original value when it cannot be decoded', () => {
    expect(decodeJsonParam('abcde')).toBe('abcde');
  });
});

describe('parseUrlState', () => {
  it('reads decoder token', () => {
    expect(parseUrlState('?token=a.b.c', '')).toEqual({ token: 'a.b.c' });
    expect(parseUrlState('', '#token=a.b.c')).toEqual({ token: 'a.b.c' });
  });

  it('reads encoder parameters from the query', () => {
    const search = '?' + new URLSearchParams({ payload: '{"sub":"x"}', alg: 'RS256' }).toString();
    expect(parseUrlState(search, '')).toEqual({
      encoder: { payload: '{"sub":"x"}', alg: 'RS256' },
    });
  });

  it('prefers the fragment over the query', () => {
    expect(parseUrlState('?alg=HS256&token=q', '#alg=ES256')).toEqual({
      token: 'q',
      encoder: { alg: 'ES256' },
    });
  });

  it('reads the tab and ignores unknown values', () => {
    expect(parseUrlState('', '#tab=encoder')).toEqual({ tab: 'encoder' });
    expect(parseUrlState('?tab=decoder&token=t', '')).toEqual({ token: 't', tab: 'decoder' });
    expect(parseUrlState('?tab=settings', '')).toEqual({});
  });

  it('returns an empty state when nothing is specified', () => {
    expect(parseUrlState('?utm_source=x', '')).toEqual({});
  });
});

describe('share URLs', () => {
  it('puts the token in the fragment and drops old parameters', () => {
    expect(buildDecoderShareUrl(BASE, 'a.b.c')).toBe('https://example.github.io/jwt/#token=a.b.c');
  });

  it('round-trips encoder state', () => {
    const url = new URL(buildEncoderShareUrl(BASE, '{\n  "alg": "HS256"\n}', '{"sub":"あ"}'));
    expect(url.search).toBe('');
    expect(parseUrlState(url.search, url.hash)).toEqual({
      encoder: { header: '{"alg":"HS256"}', payload: '{"sub":"あ"}' },
    });
  });
});
