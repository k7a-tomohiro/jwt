/**
 * ユーザー設定（言語・テーマ）の保存。
 * キー名は public/init.js（描画前に設定を適用する小さなスクリプト）と一致させること
 * （tests/i18n.test.ts で確認している）。
 */
export const STORAGE_KEYS = {
  locale: 'jwt-debugger:locale',
  theme: 'jwt-debugger:theme',
} as const;

export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value);
}

export function load(key: keyof typeof STORAGE_KEYS): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS[key]);
  } catch {
    return null; // ストレージが使えない環境（プライベートモード等）
  }
}

export function save(key: keyof typeof STORAGE_KEYS, value: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS[key], value);
  } catch {
    // 保存できなくても動作は続ける
  }
}

/** system は OS の設定に従う（data-theme を外す） */
export function applyTheme(theme: Theme): void {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}
