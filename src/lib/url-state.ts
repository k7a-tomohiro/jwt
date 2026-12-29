/**
 * Reading initial state from the URL / building share URLs.
 *
 * - Decoder: token
 * - Encoder: header, payload (JSON string or its base64url), alg
 * - Active view: tab (decoder / encoder)
 *
 * Parameters may be given in the query (?a=b) or fragment (#a=b); the fragment wins if both are present.
 * Share links use the fragment, which is never sent to the server.
 * Keys and secrets are never put in the URL (they would remain in history and server logs).
 *
 * The user-facing spec is url-spec.html. Update that page when changing parameters
 * (tests/url-spec.test.ts detects missing entries).
 */
import { decodeToString, encodeString } from './base64url';

export interface EncoderUrlState {
  header?: string;
  payload?: string;
  alg?: string;
}

export const MODES = ['decoder', 'encoder'] as const;
export type Mode = (typeof MODES)[number];

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value);
}

export interface UrlState {
  token?: string;
  encoder?: EncoderUrlState;
  /** Explicitly requested view. If omitted, it is chosen based on token / encoder presence */
  tab?: Mode;
}

/** URL parameter names. These are a public spec: do not rename or remove existing ones. */
export const URL_PARAMS = {
  token: 'token',
  header: 'header',
  payload: 'payload',
  alg: 'alg',
  tab: 'tab',
} as const;

const BASE64URL_ONLY = /^[A-Za-z0-9_-]+$/;

/** Returns a JSON string as is, or decodes base64url. Returns the original value if decoding fails. */
export function decodeJsonParam(value: string): string {
  if (!BASE64URL_ONLY.test(value)) return value;
  try {
    return decodeToString(value);
  } catch {
    return value;
  }
}

export function parseUrlState(search: string, hash: string): UrlState {
  const params = new URLSearchParams(search);
  for (const [key, value] of new URLSearchParams(hash.replace(/^#/, ''))) params.set(key, value);

  const state: UrlState = {};
  const token = params.get(URL_PARAMS.token);
  if (token) state.token = token;

  const encoder: EncoderUrlState = {};
  const header = params.get(URL_PARAMS.header);
  const payload = params.get(URL_PARAMS.payload);
  const alg = params.get(URL_PARAMS.alg);
  if (header !== null) encoder.header = decodeJsonParam(header);
  if (payload !== null) encoder.payload = decodeJsonParam(payload);
  if (alg) encoder.alg = alg;
  if (Object.keys(encoder).length > 0) state.encoder = encoder;

  const tab = params.get(URL_PARAMS.tab);
  if (isMode(tab)) state.tab = tab;
  return state;
}

/** Builds a share URL by replacing the query and fragment of the current URL. */
function withFragment(baseUrl: string, params: Record<string, string>): string {
  const url = new URL(baseUrl);
  url.search = '';
  url.hash = new URLSearchParams(params).toString();
  return url.toString();
}

export function buildDecoderShareUrl(baseUrl: string, token: string): string {
  return withFragment(baseUrl, { [URL_PARAMS.token]: token });
}

export function buildEncoderShareUrl(baseUrl: string, header: string, payload: string): string {
  return withFragment(baseUrl, {
    [URL_PARAMS.header]: encodeString(compactJson(header)),
    [URL_PARAMS.payload]: encodeString(compactJson(payload)),
  });
}

/** Minifies valid JSON by removing whitespace (invalid JSON is left as is) */
function compactJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text));
  } catch {
    return text;
  }
}
