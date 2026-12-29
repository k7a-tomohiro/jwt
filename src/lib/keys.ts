/** Loading key material (HMAC secret / PEM / JWK / JWKS) and generating sample keys. */
import {
  createLocalJWKSet,
  exportJWK,
  exportPKCS8,
  exportSPKI,
  generateKeyPair,
  importJWK,
  importPKCS8,
  importSPKI,
  importX509,
  type CompactVerifyGetKey,
  type CryptoKey,
  type JWK,
  type JSONWebKeySet,
} from 'jose';
import type { Algorithm } from './algorithms';
import { Base64Error, decodeBase64Strict } from './base64url';
import { isJsonObject } from './json';

export type KeyErrorCode =
  'empty' | 'base64' | 'unsupported-pem' | 'unknown-format' | 'jwk-not-private' | 'import-failed';

export class KeyError extends Error {
  override name = 'KeyError';
  constructor(
    readonly code: KeyErrorCode,
    readonly detail?: string,
    /** Detailed reason when code is 'base64' */
    readonly base64Error?: Base64Error,
  ) {
    super(detail ? `${code}: ${detail}` : code);
  }
}

export type VerificationKey = CryptoKey | Uint8Array | CompactVerifyGetKey;
export type SigningKey = CryptoKey | Uint8Array;

// ML-DSA (kty: "AKP") private keys are stored in "priv"
const PRIVATE_JWK_MEMBERS = ['d', 'p', 'q', 'dp', 'dq', 'qi', 'oth', 'k', 'priv'] as const;

function hasPrivateMember(jwk: Record<string, unknown>): boolean {
  return typeof jwk.d === 'string' || typeof jwk.priv === 'string';
}

export function hmacSecret(value: string, base64Encoded: boolean): Uint8Array {
  if (value === '') throw new KeyError('empty');
  if (!base64Encoded) return new TextEncoder().encode(value);
  let bytes: Uint8Array;
  try {
    bytes = decodeBase64Strict(value).bytes;
  } catch (e) {
    throw new KeyError('base64', undefined, e instanceof Base64Error ? e : undefined);
  }
  if (bytes.length === 0) throw new KeyError('empty');
  return bytes;
}

function pemLabel(text: string): string | undefined {
  return /-----BEGIN ([A-Z0-9 ]+)-----/.exec(text)?.[1];
}

/** Whether this looks like a signing private key (PEM private key, or JWK with "d"). Does not validate the format */
export function isPrivateKeyText(text: string): boolean {
  const input = text.trim();
  const label = pemLabel(input);
  if (label) return label.endsWith('PRIVATE KEY');
  const json = parseJson(input);
  return isJsonObject(json) && hasPrivateMember(json);
}

async function wrapImport<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof KeyError) throw e;
    throw new KeyError('import-failed', e instanceof Error ? e.message : String(e));
  }
}

function toPublicJwk(jwk: JWK): JWK {
  const copy: Record<string, unknown> = { ...jwk };
  for (const member of PRIVATE_JWK_MEMBERS) delete copy[member];
  delete copy.key_ops;
  return copy as JWK;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Loads a verification key. Supports public key PEM (SPKI) / X.509 certificate / private key PEM (PKCS#8) / JWK / JWKS.
 * If a private key is given, only its public components are used.
 */
export async function importVerificationKey(
  text: string,
  alg: Algorithm,
): Promise<VerificationKey> {
  const input = text.trim();
  if (!input) throw new KeyError('empty');

  const label = pemLabel(input);
  if (label) {
    return wrapImport(async () => {
      switch (label) {
        case 'PUBLIC KEY':
          return importSPKI(input, alg);
        case 'CERTIFICATE':
          return importX509(input, alg);
        case 'PRIVATE KEY': {
          const priv = await importPKCS8(input, alg, { extractable: true });
          return importJWK(toPublicJwk(await exportJWK(priv)), alg);
        }
        default:
          throw new KeyError('unsupported-pem', label);
      }
    });
  }

  const json = parseJson(input);
  if (isJsonObject(json)) {
    return wrapImport(async () => {
      if (Array.isArray(json.keys)) {
        const jwks = json as unknown as JSONWebKeySet;
        return createLocalJWKSet({ keys: jwks.keys.map(toPublicJwk) });
      }
      return importJWK(toPublicJwk(json as JWK), alg);
    });
  }

  throw new KeyError('unknown-format');
}

/** Loads a signing private key. Supports private key PEM (PKCS#8) / private JWK. */
export async function importSigningKey(text: string, alg: Algorithm): Promise<SigningKey> {
  const input = text.trim();
  if (!input) throw new KeyError('empty');

  const label = pemLabel(input);
  if (label) {
    if (label !== 'PRIVATE KEY') throw new KeyError('unsupported-pem', label);
    return wrapImport(() => importPKCS8(input, alg));
  }

  const json = parseJson(input);
  if (isJsonObject(json)) {
    if (!hasPrivateMember(json)) throw new KeyError('jwk-not-private');
    return wrapImport(() => importJWK(json as JWK, alg));
  }

  throw new KeyError('unknown-format');
}

export interface PemKeyPair {
  publicKeyPem: string;
  privateKeyPem: string;
}

/** Generates a key pair in the browser for trying things out. */
export async function generateSampleKeyPair(
  alg: Exclude<Algorithm, `HS${string}`>,
): Promise<PemKeyPair> {
  const { publicKey, privateKey } = await generateKeyPair(alg, { extractable: true });
  return {
    publicKeyPem: await exportSPKI(publicKey),
    privateKeyPem: await exportPKCS8(privateKey),
  };
}
