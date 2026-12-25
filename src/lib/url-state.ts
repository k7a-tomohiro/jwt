/**
 * URL からの初期状態の読み込み / 共有 URL の組み立て。
 *
 * - デコーダ: token
 * - エンコーダ: header, payload（JSON 文字列 または その base64url）, alg
 * - 表示する画面: tab（decoder / encoder）
 *
 * クエリ (?a=b) とフラグメント (#a=b) のどちらでも指定でき、両方にあればフラグメントを優先する。
 * 共有リンクはサーバーに送信されないフラグメントで生成する。
 * 鍵・シークレットは URL に含めない（履歴やサーバーログに残るため）。
 *
 * 利用者向けの仕様は url-spec.html。パラメータを変更したらページも更新すること
 * （tests/url-spec.test.ts が記載漏れを検出する）。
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
  /** 明示的に指定された画面。省略時は token / encoder の有無で決める */
  tab?: Mode;
}

/** URL パラメータ名。公開仕様なので、既存の名前は変更・削除しないこと。 */
export const URL_PARAMS = {
  token: 'token',
  header: 'header',
  payload: 'payload',
  alg: 'alg',
  tab: 'tab',
} as const;

const BASE64URL_ONLY = /^[A-Za-z0-9_-]+$/;

/** JSON 文字列はそのまま、base64url なら復号した文字列を返す。復号できなければ元の値を返す。 */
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

/** 現在の URL のクエリ・フラグメントを置き換えて共有用 URL を作る。 */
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

/** JSON として正しければ空白を除いて短くする（不正ならそのまま） */
function compactJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text));
  } catch {
    return text;
  }
}
