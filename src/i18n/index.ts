/**
 * 多言語対応の入口。
 *
 * 言語を追加する手順:
 *   1. locales/en.ts をコピーして locales/<code>.ts を作り、値を翻訳する（型が訳し漏れを検出する）
 *   2. 下の LOCALES に 1 行追加する
 *   3. src/content/<page>/<code>.html（ドキュメントページの本文）を追加する
 *   （tests/i18n.test.ts が HTML 側のキーや本文の不足を検出する）
 */
import { en, type Messages } from './locales/en';
import { es } from './locales/es';
import { ja } from './locales/ja';
import { zh } from './locales/zh';

export interface LocaleDefinition {
  /** 保存値・本文ファイル名に使うコード */
  code: string;
  /** 言語メニューに表示する名前（その言語自身での表記） */
  name: string;
  /** <html lang> と Intl に渡す BCP 47 タグ */
  tag: string;
  messages: Messages;
}

export const LOCALES: readonly LocaleDefinition[] = [
  { code: 'en', name: 'English', tag: 'en', messages: en },
  { code: 'ja', name: '日本語', tag: 'ja', messages: ja },
  { code: 'zh', name: '中文（简体）', tag: 'zh-CN', messages: zh },
  { code: 'es', name: 'Español', tag: 'es', messages: es },
];

export const DEFAULT_LOCALE = 'en';

export type { Messages };

export function findLocale(code: string | null | undefined): LocaleDefinition | undefined {
  return LOCALES.find((l) => l.code === code);
}

let current: LocaleDefinition = findLocale(DEFAULT_LOCALE)!;
const listeners = new Set<() => void>();

/** 現在の言語 */
export function locale(): LocaleDefinition {
  return current;
}

/** 現在の言語の辞書 */
export function m(): Messages {
  return current.messages;
}

/** 言語を切り替える。登録済みのリスナー（画面の再描画など）を呼ぶ */
export function setLocale(code: string): void {
  const next = findLocale(code);
  if (!next || next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

export function onLocaleChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "site.menu.decoder" のようなキーで辞書の文字列を引く。文字列でなければ undefined */
export function lookup(messages: Messages, key: string): string | undefined {
  let value: unknown = messages;
  for (const part of key.split('.')) {
    if (typeof value !== 'object' || value === null) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === 'string' ? value : undefined;
}
