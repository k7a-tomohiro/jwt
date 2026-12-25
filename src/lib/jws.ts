/** JWS の署名・検証。jose (WebCrypto) の薄いラッパー。 */
import { CompactSign, compactVerify, errors, FlattenedSign } from 'jose';
import type { Algorithm } from './algorithms';
import type { JsonObject } from './json';
import type { SigningKey, VerificationKey } from './keys';

/**
 * 署名を検証する。署名不一致なら false、鍵とアルゴリズムの不整合などは例外を投げる。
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
 * 署名付きトークンを生成する。
 * ヘッダーに alg がない場合（RFC 7515 §4.1.1 違反）でも、引数の alg で署名する。
 * その際は alg を非保護ヘッダーで渡し、出力するヘッダーは入力のまま（alg なし）にする。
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
