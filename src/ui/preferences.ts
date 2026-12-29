/**
 * Persistence of user preferences (language, theme).
 * Key names must match public/init.js (a small script that applies preferences before rendering)
 * (checked by tests/i18n.test.ts).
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
    return null; // Storage unavailable (e.g. private mode)
  }
}

export function save(key: keyof typeof STORAGE_KEYS, value: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS[key], value);
  } catch {
    // Keep working even if saving fails
  }
}

/** system follows the OS setting (removes data-theme) */
export function applyTheme(theme: Theme): void {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}
