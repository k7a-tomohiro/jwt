/** JWS signing and verification. A thin wrapper around jose (WebCrypto). */
import { CompactSign, compactVerify, errors, FlattenedSign } from 'jose';
import type { Algorithm } from './algorithms';
import type { JsonObject } from './json';
import type { SigningKey, VerificationKey } from './keys';

/**
 * Verifies the signature. Returns false on mismatch; throws on errors such as a key/algorithm mismatch.
 */
export async function verifySignature(
  token: string,
  key: VerificationKey,
  alg: Algorithm,
): Promise<boolean> {
  try {
    await compactVerify(token, key, { algorithms: [alg] });
    return true;
  } catch (e) {
    if (e instanceof errors.JWSSignatureVerificationFailed) return false;
    throw e;
  }
}

/**
 * Creates a signed token.
 * Signs with the given alg even if the header has no alg (violating RFC 7515 §4.1.1).
 * In that case alg is passed in the unprotected header, and the output header is kept as is (without alg).
 */
export async function signToken(
  header: JsonObject,
  payload: unknown,
  key: SigningKey,
  alg: Algorithm,
): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  if (header.alg !== undefined) {
    return new CompactSign(bytes).setProtectedHeader(header as { alg: string }).sign(key);
  }
  const jws = await new FlattenedSign(bytes)
    .setProtectedHeader(header)
    .setUnprotectedHeader({ alg })
    .sign(key);
  return `${jws.protected ?? ''}.${jws.payload}.${jws.signature}`;
}
