import { describe, expect, it } from 'vitest';
import { ALGORITHMS, familyOf, type Algorithm } from '../src/lib/algorithms';
import { encodeBytes } from '../src/lib/base64url';
import { decodeJwt } from '../src/lib/jwt';
import { signToken, verifySignature } from '../src/lib/jws';
import {
  generateSampleKeyPair,
  hmacSecret,
  importSigningKey,
  importVerificationKey,
  isPrivateKeyText,
  KeyError,
} from '../src/lib/keys';
import { exportJWK, importPKCS8 } from 'jose';

const SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30';
const SAMPLE_SECRET = 'a-string-secret-at-least-256-bits-long';

const asymmetric = ALGORITHMS.filter((a) => familyOf(a) !== 'hmac') as Exclude<
  Algorithm,
  `HS${string}`
>[];

describe('HMAC', () => {
  it('verifies the jwt.io sample', async () => {
    expect(await verifySignature(SAMPLE, hmacSecret(SAMPLE_SECRET, false), 'HS256')).toBe(true);
    expect(await verifySignature(SAMPLE, hmacSecret('wrong', false), 'HS256')).toBe(false);
  });

  it('supports base64 encoded secrets', async () => {
    const b64 = btoa(SAMPLE_SECRET);
    expect(await verifySignature(SAMPLE, hmacSecret(b64, true), 'HS256')).toBe(true);
  });

  it('rejects empty and malformed secrets', () => {
    expect(() => hmacSecret('', false)).toThrow(KeyError);
    expect(() => hmacSecret('***', true)).toThrow(KeyError);
  });

  it.each(['HS256', 'HS384', 'HS512'] as const)('signs and verifies %s', async (alg) => {
    const key = hmacSecret('secret', false);
    const token = await signToken({ alg, typ: 'JWT' }, { sub: 'a' }, key, alg);
    expect(decodeJwt(token).header).toEqual({ alg, typ: 'JWT' });
    expect(await verifySignature(token, key, alg)).toBe(true);
  });

  it('signs with the given alg even when the header has no alg', async () => {
    const key = hmacSecret('secret', false);
    const token = await signToken({ typ: 'JWT' }, { sub: 'a' }, key, 'HS256');
    const [h, p, s] = token.split('.') as [string, string, string];
    expect(decodeJwt(token).header).toEqual({ typ: 'JWT' });

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(key),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const expected = await crypto.subtle.sign(
      'HMAC',
      cryptoKey,
      new TextEncoder().encode(`${h}.${p}`),
    );
    expect(s).toBe(encodeBytes(new Uint8Array(expected)));
  });

  it('accepts non-object payloads', async () => {
    const key = hmacSecret('secret', false);
    const token = await signToken({ alg: 'HS256' }, [1, 2], key, 'HS256');
    expect(decodeJwt(token).payload).toEqual([1, 2]);
    expect(await verifySignature(token, key, 'HS256')).toBe(true);
  });

  it('throws when the algorithm does not match the header', async () => {
    await expect(verifySignature(SAMPLE, hmacSecret('x', false), 'HS512')).rejects.toThrow();
  });
});

describe.each(asymmetric)('%s', (alg) => {
  it('signs with PKCS#8 and verifies with SPKI / private key / JWK / JWKS', async () => {
    const { publicKeyPem, privateKeyPem } = await generateSampleKeyPair(alg);
    const token = await signToken(
      { alg },
      { sub: 'a' },
      await importSigningKey(privateKeyPem, alg),
      alg,
    );

    expect(await verifySignature(token, await importVerificationKey(publicKeyPem, alg), alg)).toBe(
      true,
    );
    // A private key in the verification field still verifies via its public components
    expect(await verifySignature(token, await importVerificationKey(privateKeyPem, alg), alg)).toBe(
      true,
    );

    const privateJwk = await exportJWK(
      await importPKCS8(privateKeyPem, alg, { extractable: true }),
    );
    const jwkText = JSON.stringify(privateJwk);
    expect(await verifySignature(token, await importVerificationKey(jwkText, alg), alg)).toBe(true);
    const jwksText = JSON.stringify({ keys: [privateJwk] });
    expect(await verifySignature(token, await importVerificationKey(jwksText, alg), alg)).toBe(
      true,
    );
    // Signing also works with a private JWK
    const token2 = await signToken(
      { alg },
      { sub: 'b' },
      await importSigningKey(jwkText, alg),
      alg,
    );
    expect(await verifySignature(token2, await importVerificationKey(publicKeyPem, alg), alg)).toBe(
      true,
    );
  });

  it('detects a tampered payload', async () => {
    const { publicKeyPem, privateKeyPem } = await generateSampleKeyPair(alg);
    const token = await signToken(
      { alg },
      { sub: 'a' },
      await importSigningKey(privateKeyPem, alg),
      alg,
    );
    const [h, , s] = token.split('.');
    const tampered = `${h}.${btoa('{"sub":"b"}').replace(/=+$/, '')}.${s}`;
    const key = await importVerificationKey(publicKeyPem, alg);
    expect(await verifySignature(tampered, key, alg)).toBe(false);
  });
});

describe('key format errors', () => {
  const codeOf = async (p: Promise<unknown>) => {
    try {
      await p;
    } catch (e) {
      return e instanceof KeyError ? e.code : 'other';
    }
    return 'none';
  };

  it('reports helpful error codes', async () => {
    expect(await codeOf(importVerificationKey('  ', 'RS256'))).toBe('empty');
    expect(await codeOf(importVerificationKey('garbage', 'RS256'))).toBe('unknown-format');
    expect(
      await codeOf(
        importVerificationKey(
          '-----BEGIN RSA PUBLIC KEY-----\nAA==\n-----END RSA PUBLIC KEY-----',
          'RS256',
        ),
      ),
    ).toBe('unsupported-pem');
    expect(
      await codeOf(
        importVerificationKey(
          '-----BEGIN PUBLIC KEY-----\nAA==\n-----END PUBLIC KEY-----',
          'RS256',
        ),
      ),
    ).toBe('import-failed');
    expect(
      await codeOf(importSigningKey('{"kty":"EC","x":"a","y":"b","crv":"P-256"}', 'ES256')),
    ).toBe('jwk-not-private');
  });
});

describe('isPrivateKeyText', () => {
  it('detects private keys in PEM and JWK form', async () => {
    const { publicKeyPem, privateKeyPem } = await generateSampleKeyPair('ES256');
    expect(isPrivateKeyText(privateKeyPem)).toBe(true);
    expect(
      isPrivateKeyText('-----BEGIN RSA PRIVATE KEY-----\nAA\n-----END RSA PRIVATE KEY-----'),
    ).toBe(true);
    expect(isPrivateKeyText(publicKeyPem)).toBe(false);
    expect(isPrivateKeyText('{"kty":"EC","d":"x"}')).toBe(true);
    expect(isPrivateKeyText('{"kty":"EC","x":"x"}')).toBe(false);
    expect(isPrivateKeyText('')).toBe(false);
  });
});
