/** Supported JWS algorithms. When adding one, update this file and tests/. */

export const ALGORITHMS = [
  'HS256',
  'HS384',
  'HS512',
  'RS256',
  'RS384',
  'RS512',
  'PS256',
  'PS384',
  'PS512',
  'ES256',
  'ES384',
  'ES512',
  'EdDSA',
  'Ed25519',
  // ML-DSA (FIPS 204 post-quantum signatures). Not supported by every browser; check with isAlgorithmAvailable
  'ML-DSA-44',
  'ML-DSA-65',
  'ML-DSA-87',
] as const;

export type Algorithm = (typeof ALGORITHMS)[number];
export type AlgorithmFamily = 'hmac' | 'rsa' | 'rsa-pss' | 'ec' | 'okp' | 'ml-dsa';

export function isSupportedAlgorithm(value: unknown): value is Algorithm {
  return typeof value === 'string' && (ALGORITHMS as readonly string[]).includes(value);
}

export function familyOf(alg: Algorithm): AlgorithmFamily {
  if (alg.startsWith('HS')) return 'hmac';
  if (alg.startsWith('RS')) return 'rsa';
  if (alg.startsWith('PS')) return 'rsa-pss';
  if (alg.startsWith('ES')) return 'ec';
  if (alg.startsWith('ML-DSA')) return 'ml-dsa';
  return 'okp';
}

/**
 * Returns whether the runtime's (browser's) WebCrypto supports the algorithm.
 * HMAC / RSA / ECDSA are supported by all major browsers, so they are not checked.
 * Ed25519 and ML-DSA support varies by browser, so it is checked by actually generating a key.
 */
export function isAlgorithmAvailable(alg: Algorithm): Promise<boolean> {
  const family = familyOf(alg);
  if (family === 'okp') return probe('Ed25519');
  if (family === 'ml-dsa') return probe(alg);
  return Promise.resolve(true);
}

const probeCache = new Map<string, Promise<boolean>>();

function probe(webCryptoName: string): Promise<boolean> {
  let result = probeCache.get(webCryptoName);
  if (!result) {
    result = (async () => {
      try {
        await crypto.subtle.generateKey({ name: webCryptoName }, false, ['sign', 'verify']);
        return true;
      } catch {
        return false;
      }
    })();
    probeCache.set(webCryptoName, result);
  }
  return result;
}

export function isSymmetric(alg: Algorithm): boolean {
  return familyOf(alg) === 'hmac';
}
