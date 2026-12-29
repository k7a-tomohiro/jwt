/**
 * Entry point for internationalization.
 *
 * To add a language:
 *   1. Copy locales/en.ts to locales/<code>.ts and translate the values (types catch missing keys)
 *   2. Add one line to LOCALES below
 *   3. Add src/content/<page>/<code>.html (documentation page bodies)
 *   (tests/i18n.test.ts detects missing HTML keys and page bodies)
 */
import { en, type Messages } from './locales/en';
import { de } from './locales/de';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { it } from './locales/it';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { pt } from './locales/pt';
import { ru } from './locales/ru';
import { zh } from './locales/zh';

export interface LocaleDefinition {
  /** Code used for stored preferences and content file names */
  code: string;
  /** Name shown in the language menu (in the language itself) */
  name: string;
  /** BCP 47 tag passed to <html lang> and Intl */
  tag: string;
  messages: Messages;
}

export const LOCALES: readonly LocaleDefinition[] = [
  { code: 'en', name: 'English', tag: 'en', messages: en },
  { code: 'ja', name: '日本語', tag: 'ja', messages: ja },
  { code: 'zh', name: '中文（简体）', tag: 'zh-CN', messages: zh },
  { code: 'es', name: 'Español', tag: 'es', messages: es },
  { code: 'fr', name: 'Français', tag: 'fr', messages: fr },
  { code: 'de', name: 'Deutsch', tag: 'de', messages: de },
  { code: 'pt', name: 'Português (Brasil)', tag: 'pt-BR', messages: pt },
  { code: 'it', name: 'Italiano', tag: 'it', messages: it },
  { code: 'ru', name: 'Русский', tag: 'ru', messages: ru },
  { code: 'ko', name: '한국어', tag: 'ko', messages: ko },
];

export const DEFAULT_LOCALE = 'en';

export type { Messages };

export function findLocale(code: string | null | undefined): LocaleDefinition | undefined {
  return LOCALES.find((l) => l.code === code);
}

let current: LocaleDefinition = findLocale(DEFAULT_LOCALE)!;
const listeners = new Set<() => void>();

/** Current locale */
export function locale(): LocaleDefinition {
  return current;
}

/** Messages for the current locale */
export function m(): Messages {
  return current.messages;
}

/** Switches the locale and calls registered listeners (e.g. view re-rendering) */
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

/** Looks up a message by a key like "site.menu.decoder". Returns undefined if not a string */
export function lookup(messages: Messages, key: string): string | undefined {
  let value: unknown = messages;
  for (const part of key.split('.')) {
    if (typeof value !== 'object' || value === null) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === 'string' ? value : undefined;
}
