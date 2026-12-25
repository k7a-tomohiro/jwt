/**
 * 辞書（ロケールファイル）の型。en.ts の形がそのまま基準になる（Messages = typeof en）。
 * 他の言語は `export const xx: Messages = {...}` と宣言するので、訳し漏れ・余分なキーは型エラーになる。
 */
import type { SpecWarning } from '../lib/lint';

/** 仕様上の警告コードごとの文言関数 */
export type SpecWarningMessages = {
  [C in SpecWarning['code']]: (warning: SpecWarning & { code: C }) => string;
};
